// Music cue sheet from a scene-by-scene score plan (「kingdom」 2026-12-07, 관리자 #195/#197 — plan-score.v2.json, ElevenLabs 2 takes a cue).
//   node motion/films/score-cues.mjs <film> [--plan sound/plan-score.v2.json] [--takes takes-music-v3,takes-music-v2] [--pick K04=b,…] [--dry]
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
// --takes a,b: several take folders, the first that has the file wins (a pilot's new takes over the rest of the film's, 「kingdom」 #203)
const TKS = (opt('--takes') || 'takes-music-v2').split(','), dry = args.includes('--dry');
const tk = n => TKS.map(d => join(S, d, n)).find(existsSync) || join(S, TKS[0], n);
const plan = JSON.parse(readFileSync(planF, 'utf8')), cues = plan.cues;
// default levels for a new plan: music about 3.5 LU under a line of narration (−18.5) — the voice band is carved in sound.mjs, so the music
// need not be pulled down as a whole (#203 "나래이션을 나중에 넣으면서 배경음악이 너무 줄어든 것"; was −25 = 6.5 LU under, plus a ceiling)
const mix = plan.mix ||= { under_lufs: -22, layer_lufs: -26, window_lufs: {}, cue_lufs: {}, xfade_max: 2.5, fout_alone: 1.5, fin_alone: 0.3,
  note: 'under_lufs −22 = 해설(줄마다 −18.5) 밑 3.5 LU — 목소리 음역은 sound.mjs가 비켜 준다(#203). 장면 큐(window_lufs)는 소리판에서 귀로 정한다' };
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
  const takes = 'abcd'.slice(0, c.takes).split('').map(t => ({ t, f: tk(`${c.id}-${t}.mp3`) })).filter(x => existsSync(x.f));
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
    // no penalty for a take that swells or hits (#201/#203: picking the calmest take every time made the whole score a slow lament —
    // energy is what a scene may want); this score only catches takes that are too short, die early or start empty. Mood is judged by ear
    // (rules.json sound-listen-small) — mark a pick by ear with --pick K04=b
    if (m.head < -30) sc -= 5;                                       // nothing for the first 1.5 s
    if (m.give != null) sc += Math.max(-3, Math.min(3, -m.give));    // a little quieter under the word, if the plan asks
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
const fileOf = c => c.draft ? join(F, c.draft) : tk(`${c.id}-${picks[c.id]?.take || 'a'}.mp3`);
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
// the ceiling (music-bus.mjs) only when the plan asks for one (plan.mix.ceiling) — no default any more: 관리자 2026-12-08 #204 "그리스도 때
// 피드백 빼자" (the ceiling came from 「그리스도」 #51 and pressed every swell of 「kingdom」 down)
delete out.bus.music_ceiling; delete out.bus.music_ceiling_note; writeFileSync(cuesF, JSON.stringify(out, null, 1) + '\n');
const cl = mix.ceiling; if (!cl) { writeFileSync(planF, JSON.stringify(plan, null, 1) + '\n'); console.log('no music ceiling (plan.mix.ceiling not set)'); process.exit(0); }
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
