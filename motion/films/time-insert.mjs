// Insert picture time before given lines — every film-time number after the point moves together, in every file that holds one.
//   node motion/films/time-insert.mjs <film> <spec.json> [--write]
// spec: { "inserts": [ { "before": "<lineId>", "sec": 5, "why": "…" }, … ], "dur": <new dur, optional> }
// A time t moves by the sum of every insert whose line starts at or before t + EPS (EPS 0.6 s: a cut sound or a cue placed just ahead
// of the line's words goes with the line). Prints every moved number that sits within 2 s before an insert point, to check by hand.
// Files: script.json (at, dur; the line before the point gets `hold` += sec so a later script-retime keeps the gap),
// sound/place.json (at, dur), sound/words-ko.json (start/end), sound/sync-ko.json (cuts, hlAt), sound/cues.json (sfx/music at,
// ducks, bus.music_ceiling points, dur), sound/sfx-plan.json (items/beds t), sound/plan-score*.json (cue at, gives_way, edit.stop_at,
// near_silence, echo_out.to, deepest_quiet.at, alternative.at, silences), film.html `DUR = N`.
// Anchored by line id, so film.html's CLIPS (A('id')) follow on their own; actions.json is rebuilt from the page (actions.mjs).
// Why: 「kingdom」 #197 (2026-12-07) — "전부 추천대로": empty road +1.5 s (N25), Q132 +5 s (L110) after the music plan v2.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { splitMusic } from './music-insert.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), write = args.includes('--write');
const [film, specF] = args.filter(a => !a.startsWith('--'));
if (!film || !specF) { console.error('usage: time-insert.mjs <film> <spec.json> [--write]'); process.exit(1); }
const D = join(HERE, film), S = join(D, 'sound'), EPS = 0.6;
const rd = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const spec = rd(specF), script = rd(join(D, 'script.json')), byId = Object.fromEntries(script.lines.map(l => [l.id, l]));
const pts = spec.inserts.map(x => { const l = byId[x.before]; if (!l) throw new Error('no line ' + x.before); return { ...x, t: l.at }; }).sort((a, b) => a.t - b.t);
const near = [];
const f = (t, where) => { if (typeof t !== 'number') return t; let d = 0; for (const p of pts) { if (t >= p.t - EPS) d += p.sec; else if (t >= p.t - 2) near.push(`${where} ${t} (${p.before} ${p.t}) 그대로`); } if (d && t < pts[0].t) near.push(`${where} ${t} → ${t + d} (앞당겨 붙음)`); return +(t + d).toFixed(3); };
const total = pts.reduce((a, p) => a + p.sec, 0), dur0 = script.dur, dur = spec.dur ?? +(dur0 + total).toFixed(1);
const out = {};
// script.json
{ const sorted = [...script.lines].sort((a, b) => a.at - b.at);
  for (const p of pts) { const prev = sorted.filter(l => l.at < p.t - .01).pop(); if (prev) prev.hold = +((prev.hold || 0) + p.sec).toFixed(2); }
  for (const l of script.lines) l.at = +f(l.at, 'script ' + l.id).toFixed(2);
  script.dur = dur; out[join(D, 'script.json')] = JSON.stringify(script, null, 1) + '\n'; }
// place.json
const pf = join(S, 'place.json'); if (existsSync(pf)) { const p = rd(pf); for (const k in p.at) p.at[k] = +f(p.at[k], 'place ' + k).toFixed(2); p.dur = dur; out[pf] = JSON.stringify(p, null, 1) + '\n'; }
// words / sync (any language)
for (const fn of existsSync(S) ? readdirSync(S) : []) {
  if (/^words-.+\.json$/.test(fn)) { const w = rd(join(S, fn)); for (const x of w.words) { x.start = f(x.start, fn); x.end = f(x.end, fn); } out[join(S, fn)] = JSON.stringify(w).replace(/\},\{"text"/g, '},\n{"text"') + '\n'; }   // words.mjs: one word per line
  if (/^sync-.+\.json$/.test(fn)) { const y = rd(join(S, fn)); for (const k in y) { if (k === '_') continue; const v = y[k]; if (v.cuts) v.cuts = v.cuts.map(c => f(c, fn + ' ' + k)); if (v.hlAt != null) v.hlAt = f(v.hlAt, fn + ' ' + k); } out[join(S, fn)] = JSON.stringify(y).replace(/,"/g, ',\n"') + '\n'; }   // word-sync.mjs layout
}
// cues.json
const cf = join(S, 'cues.json'); if (existsSync(cf)) { const c = rd(cf);
  for (const x of c.sfx || []) x.at = f(x.at, `cues.sfx ${x.id}`);
  // music: a cue that spans an insert is cut there and resumes after it (music-insert.mjs) — the holes it opens are printed to fill
  if (c.music) { const r = splitMusic(c.music, pts); c.music = r.music; for (const h of r.holes) console.log(`음악 구멍: ${h.cue}가 ${h.before} 앞에서 끊김 — ${h.from}부터 ${h.sec}s 비어 있음 (채우거나 숨으로 둘 것)`); }
  if (Array.isArray(c.ducks)) c.ducks = c.ducks.map(d => Array.isArray(d) ? d.map((v, i) => i < 2 ? f(v, 'duck') : v) : { ...d, at: f(d.at, 'duck'), from: f(d.from, 'duck'), to: f(d.to, 'duck') });
  if (c.bus?.music_ceiling) c.bus.music_ceiling = c.bus.music_ceiling.map(([t, v]) => [f(t, 'ceiling'), v]);
  c.dur = dur; out[cf] = JSON.stringify(c, null, 1) + '\n'; }
// sfx-plan.json
const sp = join(S, 'sfx-plan.json'); if (existsSync(sp)) { const p = rd(sp); for (const k of ['items', 'beds']) for (const x of p[k] || []) x.t = f(x.t, `sfx-plan.${k} ${x.what?.slice(0, 30)}`); out[sp] = JSON.stringify(p, null, 1) + '\n'; }
// plan-score*.json
for (const fn of existsSync(S) ? readdirSync(S).filter(n => /^plan-score.*\.json$/.test(n)) : []) { const p = rd(join(S, fn));
  const span = a => Array.isArray(a) ? a.map(v => typeof v === 'number' ? f(v, fn) : v) : a;
  for (const c of p.cues || []) { c.at = f(c.at, `${fn} ${c.id}`);
    if (c.gives_way) c.gives_way = c.gives_way.map(span); if (c.near_silence) c.near_silence = span(c.near_silence);
    if (c.edit?.stop_at != null) c.edit.stop_at = f(c.edit.stop_at, fn); if (c.echo_out?.to != null) c.echo_out.to = f(c.echo_out.to, fn);
    if (c.deepest_quiet?.at) c.deepest_quiet.at = span(c.deepest_quiet.at); if (c.alternative?.at != null) c.alternative.at = f(c.alternative.at, fn); }
  if (p.silences) for (const k of ['hard', 'near']) if (p.silences[k]) p.silences[k] = p.silences[k].map(span);
  p.time_inserts = [...(p.time_inserts || []), ...pts.map(({ before, sec, t, why }) => ({ before, sec, at_before: t, why }))];
  out[join(S, fn)] = JSON.stringify(p, null, 1) + '\n'; }
// film.html DUR
// + QA_PLANNED [from, to, why] film seconds (「kingdom」 #250, 2026-12-12: they were left behind by +47 s and frame-qa relisted every cut;
// film.html's other film-second tables, e.g. PUSH, are anchored by line id instead — keep it that way)
const fh = join(D, 'film.html'); if (existsSync(fh)) { let h = readFileSync(fh, 'utf8'); const m = h.match(/DUR = (\d+(?:\.\d+)?)/); if (m) h = h.replace(m[0], `DUR = ${dur}`);
  h = h.replace(/(const QA_PLANNED = \[)([\s\S]*?)(\n\];)/, (_, a, body, z) => a + body.replace(/\[(\d+(?:\.\d+)?), (\d+(?:\.\d+)?),/g,
    (_, x, y) => `[${+f(+x, 'QA_PLANNED').toFixed(2)}, ${+f(+y, 'QA_PLANNED').toFixed(2)},`) + z);
  out[fh] = h; }

for (const p of pts) console.log(`+${p.sec}s 앞: ${p.before} (${p.t}) — ${p.why || ''}`);
console.log(`길이 ${dur0} → ${dur}`);
for (const n of near) console.log('  확인: ' + n);
console.log(Object.keys(out).map(k => '  ' + k.replace(HERE, 'motion/films')).join('\n'));
if (write) { for (const [k, v] of Object.entries(out)) writeFileSync(k, v); console.log('저장함'); } else console.log('(--write 없으면 미리보기)');
