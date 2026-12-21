// Effects for a long film from its action sheet — reuse what we own, make only what is new (「kingdom」 2026-12-06 관리자 #182:
// 「효과음 첫 영상 수준(분당 약 10개)으로, 선 긋는 소리는 첫 영상 것, 재활용할 것은 재활용 — 잘 맞는 선에서」).
//   node motion/films/sfx-cues.mjs select <film> [--n 200] [--gap 2]   → sound/sfx-plan.json (actions chosen, sounds empty)
//        every spot action marked must, then nice ones with a sound hint "(…)" in their text, then other nice ones, never two
//        within --gap s; existing sound choices in sfx-plan.json are kept (by action time + kind)
//   node motion/films/sfx-cues.mjs new <film>       → the prompts still to generate (sound.new, no sound/audio/<id>.mp3 yet)
//   node motion/films/sfx-cues.mjs pick <film> [id=a|b …]  → sound/audio/<id>.mp3 from sound/takes-sfx/<id>-a|b.mp3: the take that is
//        not near-silent, starts sooner, is less harsh above 5 kHz and peaks lower (sfx-plan.json picks{} records each choice with
//        its numbers; id=a|b on the command line overrides — the owner's ear wins)
//   node motion/films/sfx-cues.mjs build <film> [--accept] [--drop id,…]  → cues.json sfx: every chosen action that has a sound, plus the
//        hand cues already there (GF-*, remap copies); lists every change against the old cues.json and stops on a loss / big move until --accept
// sfx-plan.json  { target: { spot: LUFS, soft: LUFS }, rotate: { gold: [file…], cut: [file…], … }, items: [ { t, len, kind, what, p,
//   sound: { file | new: { id, prompt, dur } , off?, len?, soft?, db?, lp?, lead? } | { mute: "why" } } ] } — a kind listed in rotate gets its files
//   ("path" or { file, lp, … }) in turn
//   when the item has no sound of its own. Level: db = target − the LUFS of the part of the file used (soft → target.soft), but never
//   so loud that its sample peak passes target.peak (−12 dBFS; soft −16). beds: [{ id, t, len, what, sound }] — sounds no action asks
//   for (low air under a dead-silent hole in the music before a big entry, rule sound-soft-warm); select keeps them.
import { readFileSync, writeFileSync, existsSync, readdirSync, copyFileSync, mkdirSync, statSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ratchet, lintPrompt, REPEATS } from './sfx-audit.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..');
const [cmd, film, ...rest] = process.argv.slice(2), opt = (k, d) => { const i = rest.indexOf('--' + k); return i >= 0 ? +rest[i + 1] : d; };
if (!cmd || !film) { console.error('usage: sfx-cues.mjs select|new|build <film>'); process.exit(2); }
const S = join(HERE, film, 'sound'), PF = join(S, 'sfx-plan.json'), json = f => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const r2 = v => Math.round(v * 100) / 100;

if (cmd === 'select') {
  const A = json(join(S, 'actions.json')).actions.filter(x => x.as === 'spot'), N = opt('n', 200), GAP = opt('gap', 2);
  const old = existsSync(PF) ? json(PF) : { target: { spot: -30, soft: -34 }, rotate: {}, items: [] };
  const keep = new Map(old.items.map(x => [`${x.t}|${x.kind}`, x.sound]));
  const out = [], near = t => out.some(c => Math.abs(c.t - t) < GAP);
  const pools = [A.filter(x => x.priority === 'must'), A.filter(x => x.priority === 'nice' && /\(/.test(x.what)), A.filter(x => x.priority === 'nice')];
  for (const [pi, pool] of pools.entries()) for (const x of [...pool].sort((a, b) => a.t - b.t)) {
    if (out.length >= N) break; if (out.includes(x) || (pi > 0 && near(x.t))) continue; out.push(x); }
  old.items = out.sort((a, b) => a.t - b.t).map(x => ({ t: x.t, len: x.len, kind: x.kind, p: x.priority[0], what: x.what.replace(/^P\w+ /, ''), ...(keep.get(`${x.t}|${x.kind}`) ? { sound: keep.get(`${x.t}|${x.kind}`) } : {}) }));
  writeFileSync(PF, JSON.stringify(old, null, 1) + '\n');
  const k = {}; for (const x of old.items) k[x.kind] = (k[x.kind] || 0) + 1;
  console.log(`→ ${PF}: ${old.items.length} actions`, k); process.exit(0);
}

const P = json(PF), turn = {};
const soundOf = x => { if (x.sound) return x.sound; const R = P.rotate[x.kind]; if (!R?.length) return null; turn[x.kind] = (turn[x.kind] ?? -1) + 1; const r = R[turn[x.kind] % R.length]; return typeof r === 'string' ? { file: r } : { ...r }; };
const fileOf = s => s.file ? join(ROOT, s.file) : join(S, 'audio', s.new.id + '.mp3');
if (cmd === 'new') {
  const seen = new Set(); let secs = 0;
  for (const x of P.items) { const s = x.sound; if (!s?.new || seen.has(s.new.id)) continue; seen.add(s.new.id);
    // a picked take under −45 LUFS is near-silence (the prompt asked for "quiet" — the mix sets the level, the prompt never does):
    // it counts as not made yet, so the gate stays red until the prompt is rewritten under a new id and generated again
    const pk = P.picks?.[s.new.id], tk = pk?.[pk.take];
    if (existsSync(fileOf(s)) && !(tk && tk.I < -45)) continue; secs += s.new.dur;
    // the prompt rules (ElevenLabs guide + 「kingdom」 #206): one sound per prompt, name the sound and its transient, enough seconds,
    // no tension/creak words, never name the sound you do not want ("not squeaky")
    const lint = lintPrompt(s.new.prompt, s.new.dur);
    console.log(`${s.new.id}\t${s.new.dur}\t${tk && tk.I < -45 ? `TOO QUIET (${tk.I} LUFS) — rewrite without "quiet"/"soft" (SOUND.md 12), new id\t` : ''}${lint.length ? `PROMPT: ${lint.join(' · ')}\t` : ''}${s.new.prompt}`); }
  console.error(`${seen.size} new sounds in the plan; ${secs.toFixed(1)} s still to generate`); process.exit(0);
}
if (cmd === 'pick') {
  const T = join(S, 'takes-sfx'), A = join(S, 'audio'); mkdirSync(A, { recursive: true });
  const force = Object.fromEntries(rest.filter(a => /^\w+=[ab]$/.test(a)).map(a => a.split('=')));
  const meas = f => { const run = af => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', af, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    const e = run('ebur128=peak=true:framelog=quiet'), s = e.slice(e.lastIndexOf('Summary'));
    const I = +(s.match(/I:\s+(-?[\d.]+) LUFS/)?.[1] ?? -70), peak = +(s.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1] ?? 0);
    const h = run('highpass=f=5000,ebur128=framelog=quiet'), H = +(h.slice(h.lastIndexOf('Summary')).match(/I:\s+(-?[\d.]+) LUFS/)?.[1] ?? -70);
    const sd = run('silencedetect=noise=-38dB:d=0.05'), m = sd.match(/silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)/);
    const onset = m && +m[1] <= 0.01 ? +m[2] : 0;
    const au = ratchet(f);
    return { I: r2(I), hf: r2(H - I), peak: r2(peak), onset: r2(onset), ...(au.ratchet_n ? { ratchet: au.ratchet_n } : {}), ...(au.repeat_n ? { repeat: au.repeat_n } : {}) }; };
  // what each id was asked to be — a run of even hits is a fault only when the prompt/action asked for one action
  const asked = id => { const x = [...P.items, ...(P.beds || [])].find(x => x.sound?.new?.id === id); return x ? `${x.sound.new.prompt} ${x.what || ''}` : ''; };
  const fault = (x, id) => !!x.ratchet || (!!x.repeat && !REPEATS.test(asked(id)));
  // a take that ticks like a reel/clockwork or repeats one hit evenly when one action was asked (sfx-audit.mjs) loses to any take that does not
  const ids = [...new Set(readdirSync(T).filter(f => /-[ab]\.mp3$/.test(f)).map(f => f.replace(/-[ab]\.mp3$/, '')))].sort();
  // does it sound like what was asked (관리자 2026-12-09 #213 "AI가 제대로 잘 듣네 — 이상하다고 한 거 이상함"): sfx-clap.py (CLAP) scores each
  // take against its prompt and against the sounds it is mistaken for; a SUSPECT take loses to one that is not, then the wider margin wins.
  // Cached in takes-sfx/clap.json by file + size (the model over every take costs minutes). Skipped when the CLAP venv is absent.
  const CPY = join(homedir(), '.venvs', 'clap', 'Scripts', 'python.exe'), CF = join(T, 'clap.json'), clap = existsSync(CF) ? json(CF) : {};
  const keyOf = (id, t) => { const fp = join(T, `${id}-${t}.mp3`); return existsSync(fp) ? `${id}-${t}:${statSync(fp).size}` : null; };
  if (existsSync(CPY)) { const need = [];
    for (const id of ids) { const pr = [...P.items, ...(P.beds || [])].find(x => x.sound?.new?.id === id)?.sound.new.prompt; if (!pr) continue;
      for (const t of 'ab') { const k = keyOf(id, t); if (k && !clap[k]) need.push({ id: k, file: join(T, `${id}-${t}.mp3`), want: pr }); } }
    if (need.length) { const lf = join(T, '.clap-in.json'); writeFileSync(lf, JSON.stringify(need));
      const r = spawnSync(CPY, [join(HERE, 'sfx-clap.py'), lf, '--json'], { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }); rmSync(lf, { force: true });   // temp input — gone once read (2026-12-18)
      try { for (const x of JSON.parse(r.stdout.trim().split('\n').pop())) clap[x.id] = { want: x.want, wrong: x.wrong, wrong_s: x.wrong_s, suspect: x.suspect };
        writeFileSync(CF, JSON.stringify(clap, null, 1) + '\n'); } catch { console.log('  sfx-clap.py 실패 — ' + (r.stderr || '').slice(-200)); } } }
  const score = (x, id) => (x.I < -45 ? 100 : 0) + (fault(x, id) ? 200 : 0) + (x.clap?.suspect ? 150 : 0) - (x.clap ? (x.clap.want - x.clap.wrong_s) * 20 : 0)
    + x.onset * 6 + Math.max(0, x.hf + 12) * .5 + Math.max(0, x.peak + 3) * .5;
  P.picks ??= {};
  for (const id of ids) { const a = meas(join(T, id + '-a.mp3')), b = existsSync(join(T, id + '-b.mp3')) ? meas(join(T, id + '-b.mp3')) : null;
    for (const [t, x] of [['a', a], ['b', b]]) if (x && clap[keyOf(id, t)]) x.clap = clap[keyOf(id, t)];
    if (!force[id] && P.picks[id]?.why !== 'owner' && [a, b].filter(Boolean).every(x => x.clap?.suspect)) console.log(`  ${id}: REMAKE — every take sounds more like "${a.clap.wrong}" than its prompt (sfx-clap.py)`);
    // the owner's ear wins and stays won: a take the owner chose earlier is kept on later runs (before 2026-12-09 a plain re-run re-measured it away)
    // a take chosen outside pick (copied by hand after the owner listened — R27 b, #220 「2번이 좋네」) has no picks record: keep the file that
    // is already there when it is one of the takes byte for byte (2026-12-13: a plain re-run measured R27 back to a)
    const same = (x, y) => existsSync(x) && existsSync(y) && readFileSync(x).equals(readFileSync(y));
    const kept = !force[id] && !P.picks[id] ? ['a', 'b'].find(t => same(join(A, id + '.mp3'), join(T, `${id}-${t}.mp3`))) : null;
    const k = force[id] || (P.picks[id]?.why === 'owner' ? P.picks[id].take : null) || kept || (!b || score(a, id) <= score(b, id) ? 'a' : 'b');
    if (!force[id] && asked(id) && fault(k === 'a' ? a : b, id)) console.log(`  ${id}: REMAKE — every take ${(k === 'a' ? a : b).ratchet ? 'ticks like a reel (딸깍 반복)' : 'repeats one hit evenly'}; rewrite the prompt (one sound, its transient, enough seconds) and generate under a new id`);
    copyFileSync(join(T, `${id}-${k}.mp3`), join(A, id + '.mp3'));
    P.picks[id] = { take: k, why: force[id] || P.picks[id]?.why === 'owner' && P.picks[id].take === k || kept === k ? 'owner' : 'measured', a, ...(b ? { b } : {}) };
    console.log(id, k, 'a', JSON.stringify(a), b ? 'b ' + JSON.stringify(b) : ''); }
  writeFileSync(PF, JSON.stringify(P, null, 1) + '\n'); process.exit(0);
}
if (cmd === 'build') {
  const lufsCache = {}, lufs = (f, off, len) => { const k = `${f}|${off}|${len}`; if (k in lufsCache) return lufsCache[k];
    const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(off || 0), ...(len ? ['-t', String(Math.max(.4, len))] : []), '-i', f, '-af', 'apad=pad_dur=0.5,ebur128=peak=sample:framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' });
    const s = r.stderr.slice(r.stderr.lastIndexOf('Summary')), m = s.match(/I:\s+(-?[\d.]+) LUFS/), p = s.match(/Peak:\s+(-?[\d.]+) dBFS/);
    return lufsCache[k] = { I: m ? +m[1] : -70, peak: p ? +p[1] : 0 }; };
  // peak ceiling: loudness alone over-boosts a short transient (a sleeve grip measured +15 dB over the music, 「kingdom」 2026-12-06 sfx-stick)
  const PEAK = P.target.peak ?? -12, SOFTPEAK = P.target.soft_peak ?? PEAK - 4;
  // the picture moved (word-sync.mjs turned caption pieces and gold words on the voice, a scene was retimed): each item follows its own
  // action — same kind and words in actions.json at a new time — when that match is unique, within 8 s, and nothing of its kind stands at the
  // old time. Items that match nothing are listed (stale: re-run select, or move them by hand)
  // STALE GUARD (「kingdom」 v8, 2026-12-14): actions.json is a reading of the picture at one moment. After time-insert.mjs moved everything
  // past an inserted line (+1.9 s at 1011.7) the old actions.json still had the old times, and following it pulled ~30 effects back 1.9 s
  // early — silently. Follow only an actions.json newer than script.json and film.html (else say so and keep the plan's times).
  let planMoved = false;
  { const AF = join(S, 'actions.json'), src = ['script.json', 'film.html'].map(f => join(HERE, film, f)).filter(existsSync), newest = Math.max(0, ...src.map(f => statSync(f).mtimeMs));
    if (existsSync(AF) && statSync(AF).mtimeMs < newest) console.log('actions.json is older than script.json / film.html — the picture may have moved since: NOT following it (run actions.mjs first to follow the picture)');
    else if (existsSync(AF)) { const A = json(AF).actions || [], key = (k, w) => `${k}|${w.replace(/^P\w+ /, '')}`, by = new Map(), here = new Set(A.map(a => `${a.t}|${a.kind}`));
      for (const a of A) { const k = key(a.kind, a.what); by.set(k, by.has(k) ? null : a); }
      const moved = [], lost = [];
      for (const x of P.items) { if (here.has(`${x.t}|${x.kind}`)) continue; const a = by.get(key(x.kind, x.what));
        if (a && Math.abs(a.t - x.t) <= 8) { moved.push(`${x.t}→${a.t}`); x.t = a.t; x.len = a.len; } else lost.push(`${x.t} ${x.kind} ${x.what.slice(0, 50)}`); }
      if (moved.length) { P.items.sort((a, b) => a.t - b.t); planMoved = true; console.log(`followed the picture: ${moved.length} item(s) moved (${moved.join(' ')})`); }
      if (lost.length) console.log(`${lost.length} item(s) match no action now — select again or move by hand:\n  ` + lost.join('\n  ')); } }
  const C = json(join(S, 'cues.json')), sfx = [], miss = [];
  // beds: sounds that no action asks for — low air under a hole in the music etc. (same shape as items, kept by select)
  [...P.items, ...(P.beds || []).map(b => ({ ...b, bed: true }))].forEach((x, i) => { const s = soundOf(x); if (!s || s.mute) return; const f = fileOf(s); if (!existsSync(f)) { miss.push(s.new?.id || s.file); return; }
    const len = r2(s.len ?? Math.max(.6, Math.min(x.len + .8, (s.new?.dur ?? 30)))), { I: L, peak: Pk } = lufs(f, s.off, len), soft = s.soft || x.p === 'n';
    const target = soft ? P.target.soft : P.target.spot, db0 = s.db ?? r2(Math.max(-30, Math.min(12, target - L, (soft ? SOFTPEAK : PEAK) - Pk)));
    // x.fit (dB) = what sfx-heard.mjs --fit found the effect needs to be heard over music + voice at that moment (「kingdom」 #202),
    // never past target.fit_peak (−3 dBFS sample peak before the master loudness)
    const db = x.fit ? r2(Math.min(db0 + x.fit, (P.target.fit_peak ?? -3) - Pk)) : db0;
    // a new take that measured hissy (energy above 5 kHz within 3 dB of the whole) gets lp 6 kHz unless the plan says otherwise (rule sound-soft-warm);
    // lp: 0 = never — sounds whose brightness IS the action (coins clinking, crackling coals) lose themselves under a 6 kHz lowpass (「kingdom」 #205)
    const pk = P.picks?.[(s.new?.id) || f.replace(/\\/g, '/').split('/').pop().replace(/(-[ab])?\.mp3$/, '')], hf = pk?.[pk.take]?.hf;
    if (s.lp === undefined && hf > -3) s.lp = 6000;
    sfx.push({ id: x.bed ? x.id : `X${String(i).padStart(3, '0')}`, ...(s.file ? { file: s.file } : { file: `motion/films/${film}/sound/audio/${s.new.id}.mp3` }),
      at: r2(Math.max(0, x.t - (s.lead ?? .05))), ...(s.off ? { off: s.off } : {}), len, fin: s.fin ?? .03, fout: s.fout ?? Math.min(.6, len / 3), db, ...(s.lp ? { lp: s.lp } : {}), what: x.what.slice(0, 80), ...(x.ko ? { ko: x.ko } : {}) }); });
  // the effects bus lives in the plan too (sfx-plan.json bus: { sfx_db, sfx_lp, … }), so theme-cues.mjs rewriting cues.json cannot lose it
  // HAND CUES are kept (「kingdom」 v8, 2026-12-14): cues that no plan item makes — glass-foley.mjs GF-*, sound-edit remap copies (X021k,
  // X216s …), anything laid by hand — were dropped by every rebuild (the #252 glass foley vanished from v8 unnoticed). A cue whose id is
  // not X### and not a bed id is carried over as it is; --drop <id,id…> removes one on purpose.
  const bedIds = new Set((P.beds || []).map(b => b.id)), di = rest.indexOf('--drop'), dropIds = new Set(di >= 0 ? rest[di + 1].split(',') : []);
  const prev = C.sfx || [], hand = prev.filter(q => !/^X\d{3}$/.test(q.id) && !bedIds.has(q.id) && !dropIds.has(q.id) && !sfx.some(x => x.id === q.id));
  if (hand.length) console.log(`kept ${hand.length} hand cue(s) no plan item makes: ${hand.map(q => `${q.id}@${q.at}`).join(' ')}`);
  sfx.push(...hand); sfx.sort((a, b) => a.at - b.at);
  // NOTHING SILENT: every cue lost, new, moved > 0.1 s, re-levelled > 1 dB or re-filed against the cues.json it replaces is listed. A loss,
  // a move > 0.5 s or a level change > 3 dB stops the build until it is looked at: re-run with --accept and tell the owner what changed.
  // pairs by content first (same file within 0.06 s — ids are item indexes and shift when an item is added), then by id
  { const pair = new Map(), used = new Set();
    for (const q of prev) { const n = sfx.find(x => !used.has(x) && x.file === q.file && Math.abs(x.at - q.at) < .06); if (n) { pair.set(q, n); used.add(n); } }
    for (const q of prev) if (!pair.has(q)) { const n = sfx.find(x => !used.has(x) && x.id === q.id); if (n) { pair.set(q, n); used.add(n); } }
    const rows = [], big = [];
    for (const q of prev) { const n = pair.get(q); if (!n) { rows.push(`  LOST  ${q.id}@${q.at} ${q.file.split('/').pop()} ${q.ko || q.what || ''}`.slice(0, 160)); big.push(q.id); continue; }
      const d = []; if (Math.abs(n.at - q.at) > .1) d.push(`at ${q.at}→${n.at}`); if (Math.abs(n.db - q.db) > 1) d.push(`db ${q.db}→${n.db}`); if (n.file !== q.file) d.push(`file ${q.file.split('/').pop()}→${n.file.split('/').pop()}`);
      if (d.length) { rows.push(`  CHG   ${q.id}${n.id !== q.id ? '→' + n.id : ''} ${d.join(' · ')} ${(n.ko || n.what || '').slice(0, 40)}`); if (Math.abs(n.at - q.at) > .5 || Math.abs(n.db - q.db) > 3 || n.file !== q.file) big.push(q.id); } }
    for (const n of sfx) if (!used.has(n)) rows.push(`  NEW   ${n.id}@${n.at} ${n.file.split('/').pop()} ${(n.ko || n.what || '').slice(0, 40)}`);
    if (rows.length) console.log(`against the cues.json it replaces (${rows.length}):\n` + rows.join('\n'));
    if (big.length && !rest.includes('--accept')) { console.log(`\n✗ not written: ${big.length} cue(s) lost, moved > 0.5 s, re-levelled > 3 dB or re-filed (${big.slice(0, 20).join(' ')}${big.length > 20 ? ' …' : ''}). Look at each; if every one is meant, re-run with --accept and tell the owner what changed.`); process.exit(1); } }
  if (planMoved) writeFileSync(PF, JSON.stringify(P, null, 1) + '\n');
  C.sfx = sfx; if (P.bus) C.bus = { ...C.bus, ...P.bus }; writeFileSync(join(S, 'cues.json'), JSON.stringify(C, null, 1) + '\n');
  console.log(`→ cues.json sfx: ${sfx.length} (${(sfx.length / (C.dur / 60)).toFixed(1)}/min)${miss.length ? ` · missing files: ${[...new Set(miss)].join(' ')}` : ''}`);
}
