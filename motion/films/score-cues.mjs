// Music cue sheet from a scene-by-scene score plan (「kingdom」 2026-12-07, 관리자 #195/#197 — plan-score.v2.json, ElevenLabs 2 takes a cue).
//   node motion/films/score-cues.mjs <film> [--plan sound/plan-score.v2.json] [--takes takes-music-v2] [--pick K04=b,…] [--dry]
// 1. Measures every take of every generated cue (0.5 s RMS envelope) and picks one per cue by what the plan asks of it:
//    it must still sound at the cue's end (a take that dies early leaves a hole), it gives way where the plan says (gives_way,
//    near_silence quieter than the rest), and no sudden burst the prompt never asked for. Picks + numbers → plan.picks
//    (a pick made by ear, --pick K04=b, is kept as "manual" and never re-picked).
// 2. Writes sound/cues.json music (sfx, ducks, bus kept): draft = a recorded passage (PT-A/B/C), reuse = a passage of another
//    cue's picked take (the only way ElevenLabs can repeat the same notes), layer = on top of another cue. edit.stop_at = a hard
//    stop (0.05 s), edit.silence = a real hole in the music, hard cuts from plan.silences.hard. Overlapping neighbours cross-fade
//    over their overlap. Level: db = target LUFS − the passage's own LUFS (plan.mix: under narration, windows, layers, per cue).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
const HERE = dirname(fileURLToPath(import.meta.url)), REPO = join(HERE, '..', '..');
const args = process.argv.slice(2), film = args[0], opt = k => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : null; };
if (!film) { console.error('usage: score-cues.mjs <film> [--plan …] [--takes …] [--pick K04=b,…] [--dry]'); process.exit(2); }
const F = join(HERE, film), S = join(F, 'sound'), planF = join(F, opt('--plan') || 'sound/plan-score.v2.json');
const TK = opt('--takes') || 'takes-music-v2', dry = args.includes('--dry');
const plan = JSON.parse(readFileSync(planF, 'utf8')), cues = plan.cues;
const mix = plan.mix ||= { under_lufs: -25, layer_lufs: -29, window_lufs: { W1: -22.5, W2a: -22.5, W2b: -22.5, W3: -16.5, W4a: -16.5, W4b: -20, W5a: -16, W5b: -20 },
  cue_lufs: { K01a: -27, K21b: -28 }, xfade_max: 2.5, fout_alone: 1.5, fin_alone: 0.3,
  note: 'under_lufs = 해설(줄마다 −18.5) 밑 6.5 LU(music-plan.json과 같음). K01a·K21b는 해설보다 ≥8 dB 아래(검토 N8·S8). W1 −22.5는 W4a −16.5보다 6 dB 작게(S9). W4b·W5b는 PT-A 밑 바닥이라 4 dB 낮게. 덕 없음(#43·#48)' };
const picks = plan.picks ||= {};
for (const kv of (opt('--pick') || '').split(',').filter(Boolean)) { const [id, t] = kv.split('='); picks[id] = { take: t, manual: true }; }

// ---- measuring -------------------------------------------------------------------------------------------------------------
const rel = p => p.replace(/\\/g, '/').replace(REPO.replace(/\\/g, '/') + '/', '');
const envCache = {};
function env(file) {   // 0.5 s RMS (dB) over the whole file
  if (envCache[file]) return envCache[file];
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'aresample=44100,pan=mono|c0=0.5*c0+0.5*c1,asetnsamples=22050,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 64e6 }), out = (r.stderr || '') + (r.stdout || '');
  const v = [...out.matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map(m => m[1] === '-inf' ? -120 : +m[1]);
  return envCache[file] = v;
}
const pw = db => Math.pow(10, db / 10), dbOf = p => 10 * Math.log10(Math.max(p, 1e-12));
const mean = (e, t0, t1) => { const a = Math.max(0, Math.floor(t0 * 2)), b = Math.min(e.length, Math.ceil(t1 * 2)); if (b <= a) return -120; let s = 0; for (let i = a; i < b; i++) s += pw(e[i]); return dbOf(s / (b - a)); };
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] ?? -120; };

function I(file, off, len) {   // integrated LUFS via ffmpeg ebur128 summary (stderr)
  const r = ebur(file, off, len); const m = r.match(/Integrated loudness:\s*\n\s*I:\s*(-?[\d.]+) LUFS/); return m ? +m[1] : null;
}
function ebur(file, off, len) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(off), '-t', String(len), '-i', file, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 64e6 });
  return (r.stderr || '') + (r.stdout || '');
}

// ---- picking ---------------------------------------------------------------------------------------------------------------
const gen = cues.filter(c => c.takes > 0);
const table = [];
for (const c of gen) {
  const takes = 'abcd'.slice(0, c.takes).split('').map(t => ({ t, f: join(S, TK, `${c.id}-${t}.mp3`) })).filter(x => existsSync(x.f));
  if (!takes.length) { console.log('no takes', c.id); continue; }
  const end = c.edit?.stop_at ? c.edit.stop_at - c.at : c.len;
  // the prompt itself asks the music to thin or fade at its end → a quiet tail is right, not a hole
  // the last sentence that names a time, and what follows it ("It resolves softly at about 41 seconds." — the marker can end the sentence)
  const sents = (c.prompt || '').split(/(?<=\.)\s+/), li = sents.map(s => /at about \d/i.test(s)).lastIndexOf(true);
  const lastTurn = sents.slice(Math.max(0, li)).join(' ').replace(/No [^.]*\./g, '').replace(/without (fading|thinning)|never (fades?|thins?)|not fade/gi, '');
  const quietEnd = /fade|thin|silence|dying|\bhum\b|almost nothing|softly|settl/i.test(lastTurn);
  for (const x of takes) {
    const e = env(x.f), dur = e.length / 2, med = median(e.slice(0, Math.ceil(end * 2)).filter(v => v > -90));
    const m = { dur, med: +med.toFixed(1) };
    m.tail = +(mean(e, Math.max(0, end - 3), end) - med).toFixed(1);           // still sounding at the cue's end
    m.head = +(mean(e, 0, 1.5) - med).toFixed(1);
    let burst = 0; for (let i = 0; i < Math.min(e.length, end * 2); i++) burst = Math.max(burst, e[i] - med); m.burst = +burst.toFixed(1);
    const win = [...(c.gives_way || []).map(g => [g[0] - c.at, g[1] - c.at]), ...(c.near_silence ? [[c.near_silence[0] - c.at, c.near_silence[1] - c.at]] : [])].filter(w => w[1] > 0 && w[0] < end);
    m.give = win.length ? +(win.reduce((s, w) => s + mean(e, w[0], w[1]), 0) / win.length - med).toFixed(1) : null;
    let sc = 0;
    if (dur < end - 0.3) sc -= 50;                                   // too short to cover the cue
    if (!quietEnd && m.tail < -12) sc -= (-12 - m.tail) * 2;         // dies before the end → a hole
    if (!quietEnd) sc -= 0.1 * Math.abs(m.tail); else sc -= 0.1 * Math.max(0, m.tail);
    sc -= 0.1 * m.burst;
    if (m.head < -30) sc -= 5;                                       // nothing for the first 1.5 s
    if (m.burst > 14) sc -= (m.burst - 14) * 1.5;                    // a jump the prompt never asked for
    if (m.give != null) sc += Math.max(-6, Math.min(6, -m.give));    // quieter under the word
    m.score = +sc.toFixed(1); m.quietEnd = quietEnd; x.m = m;
  }
  const best = takes.reduce((a, b) => (b.m.score > a.m.score ? b : a));
  const keep = picks[c.id]?.manual ? picks[c.id] : null;
  picks[c.id] = keep || { take: best.t, auto: true, m: Object.fromEntries(takes.map(x => [x.t, x.m])) };
  if (keep) keep.m = Object.fromEntries(takes.map(x => [x.t, x.m]));
  table.push([c.id, picks[c.id].take + (keep ? '*' : ''), ...takes.map(x => `${x.t}:${x.m.score}(tail${x.m.tail} give${x.m.give ?? '-'} burst${x.m.burst})`)].join('  '));
}
console.log(table.join('\n'));

// ---- the cue sheet ---------------------------------------------------------------------------------------------------------
const fileOf = c => c.draft ? join(F, c.draft) : join(S, TK, `${c.id}-${picks[c.id]?.take || 'a'}.mp3`);
const hard = (plan.silences?.hard || []).map(h => h[0]);
const isHard = t => hard.some(h => Math.abs(h - t) < 0.35);
const byId = Object.fromEntries(cues.map(c => [c.id, c]));
const music = [];
mix.min_overlap ??= 1;
const base = cues.filter(c => !c.layer).sort((a, b) => a.at - b.at);
for (const c of cues) {
  let file, off;
  if (c.reuse) { const r = byId[c.reuse.cue]; file = fileOf(r); off = c.reuse.from_s; }
  else if (c.draft) { file = join(F, c.draft); off = c.src?.[0] || 0; }
  else { file = fileOf(c); off = 0; }
  const stop = c.edit?.stop_at; let len = +(stop ? stop - c.at : c.len).toFixed(2);
  // a joint, not a cut: the next cue on the same track comes in under this one for at least min_overlap s (stages gate, SOUND.md)
  if (!c.layer && !stop) { const nx = base[base.indexOf(c) + 1], end = c.at + len;
    if (nx && !isHard(nx.at) && nx.at < end + mix.min_overlap && end - nx.at < mix.min_overlap) len = +(nx.at + mix.min_overlap + .05 - c.at).toFixed(2); }
  // neighbours on the same track (not layers): cross-fade over the overlap
  let fin = c.fin, fout = c.fout;
  if (!c.layer) {
    const i = base.indexOf(c), prev = base[i - 1], next = base[i + 1];
    const end = c.at + len, pEnd = prev ? prev.at + (prev.edit?.stop_at ? prev.edit.stop_at - prev.at : prev.len) : -1;
    if (fin == null) fin = isHard(c.at) || (prev?.edit?.stop_at && Math.abs(prev.edit.stop_at - c.at) < .35) ? 0.05 : prev && pEnd > c.at ? Math.min(mix.xfade_max, +(pEnd - c.at).toFixed(2)) : mix.fin_alone;
    if (fout == null) fout = stop || isHard(end) ? 0.05 : next && end > next.at ? Math.min(mix.xfade_max, +(end - next.at).toFixed(2)) : mix.fout_alone;
  } else { fin ??= 0.5; fout ??= 1; }
  if (stop) fout = 0.05;
  const target = mix.cue_lufs?.[c.id] ?? mix.window_lufs?.[c.id] ?? (c.layer ? mix.layer_lufs : mix.under_lufs);
  const pieces = c.edit?.silence ? [[0, c.edit.silence[0] - c.at, fin, 0.15], [c.edit.silence[1] - c.at, len, 0.2, fout]] : [[0, len, fin, fout]];
  pieces.forEach(([a, b, fi, fo], k) => {
    const L = +(b - a).toFixed(2), I0 = I(file, off + a, L);
    music.push({ id: c.id + (pieces.length > 1 ? '.' + (k + 1) : ''), file: rel(file), at: +(c.at + a).toFixed(2), off: +(off + a).toFixed(2), len: L,
      fin: +(+fi).toFixed(2), fout: +(+fo).toFixed(2), db: I0 == null ? 0 : +(target - I0).toFixed(1), part: c.part,
      src: c.reuse ? 'reuse ' + c.reuse.cue : c.draft ? c.draft.split('/').pop().replace('.mp3', '') : 'take ' + (picks[c.id]?.take || 'a'),
      ...(c.window ? { window: true } : {}), ...(c.layer ? { layer: true } : {}), ...(c.intro_s && !k ? { intro_s: c.intro_s } : {}) });
  });
}
music.sort((a, b) => a.at - b.at);
const cuesF = join(S, 'cues.json'), old = JSON.parse(readFileSync(cuesF, 'utf8'));
const out = { ...old, music, note: `score-cues.mjs ← ${rel(planF)} (${music.length} pieces, picks in plan.picks)` };
console.log(`${music.length} music pieces; levels: ${music.map(m => m.id + ' ' + m.db).join(' · ')}`);
if (dry) process.exit(0);
// the ceiling (music-bus.mjs): only the planned climaxes — cues with "swell" — may stand above the rest (targets music_swells_max,
// 「그리스도」 #51). p50 is measured on this score without a ceiling; then cues.json bus.music_ceiling = p50 + above_p50 outside them
const cl = mix.ceiling ||= { above_p50: 5, climax_above_p50: 8.5, ramp_s: 1.5, note: '세 큰 고조(swell: W3 휘장 · W4a 해돋이 · W5a 끝)만 천장 없음, 나머지는 가운데값 + 5 dB까지 — 그 위로 솟는 곳은 music-bus가 천천히(≤6 dB/s) 내린다' };
delete out.bus.music_ceiling; delete out.bus.music_ceiling_note; writeFileSync(cuesF, JSON.stringify(out, null, 1) + '\n');
const arc = JSON.parse(execFileSync(process.execPath, [join(HERE, 'music-arc.mjs'), film, '--json'], { encoding: 'utf8', maxBuffer: 64e6 }).trim().split('\n').pop());
const C = +(arc.p50 + cl.above_p50).toFixed(1), CX = cl.climax_above_p50 != null ? +(arc.p50 + cl.climax_above_p50).toFixed(1) : 0, D = out.dur || 0, pts = [[0, C]];
const win = cues.filter(c => c.swell).map(c => [c.at, cues.filter(x => x.layer && x.at >= c.at && x.at < c.at + c.len).reduce((e, x) => Math.max(e, x.at + x.len), c.at + c.len)]).sort((a, b) => a[0] - b[0]);
for (const [a, b] of win) { pts.push([+(a - cl.ramp_s).toFixed(2), C], [a, CX]); if (b < D - .1) pts.push([+b.toFixed(2), CX], [+(b + cl.ramp_s).toFixed(2), C]); }
pts.push([D, pts[pts.length - 1][1]]);
out.bus.music_ceiling = pts;
out.bus.music_ceiling_note = `score-cues.mjs: p50 ${arc.p50} + ${cl.above_p50} = ${C} dB, 큰 고조(천장 ${CX} dB) ${win.map(w => w.map(Math.round).join('–')).join(' · ')} s만 열림`;
console.log('ceiling:', out.bus.music_ceiling_note, `(without it: ${arc.swells} swells, contrast ${arc.contrast})`);
writeFileSync(cuesF, JSON.stringify(out, null, 1) + '\n');
writeFileSync(planF, JSON.stringify(plan, null, 1) + '\n');
console.log('wrote', rel(cuesF), '+ picks →', rel(planF));
