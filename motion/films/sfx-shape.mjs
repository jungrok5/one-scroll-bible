// Shape an effect to the picture: cut one event out of a take, and/or give it a loudness curve that follows what the picture does
// (관리자 2026-12-14 「kingdom」 #293 17:38 "다 이상해 일단 영상에 어울리게 배치부터 다시해": the light that spreads over the earth
// grows 5× in the 2 s after the narration stops, but the cue was 12 glassy whooshes stacked in the first 2.6 s, while the voice was
// still reading, and nothing where the light filled the earth. A generated take has its own swell in its own place; the picture's
// curve has to be put on it.)
//   node motion/films/sfx-shape.mjs <in> <out.mp3> [--event k] [--env "t:db,t:db,…"] [--flat] [--flat] [--len s] [--follow <film> <from> <to> [--ori h|v] [--floor db]]
//     --event k   keep only the k-th event (1-based; events = sounds separated by ≥ 120 ms more than 30 dB under the peak, as sfx-try)
//     --env       a gain curve in dB at times (s, from the start of the output), straight lines between points, held at the ends
//     --follow    the curve from the picture itself: the amount of bright warm light (gold) per frame of motion/out/<film>-<ori>-narr.mp4
//                 between <from> and <to>, as dB relative to its own maximum (floor --floor, default −24 dB) — "the sound grows as the light grows"
//     --flat      first even out the take's own swell (250 ms RMS, at most +18 dB) so the curve put on it is the only shape —
//                 a generated swell peaks where it likes (G06d-1 at 2 s), which fights the picture's curve
//     --len       output length (default: the input / the event / to − from)
//   Prints the curve it used (½-second steps) so it can go in the spec.
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); if (i < 0) return null; const v = a[i + 1]; a.splice(i, 2); return v; };
const fi = a.indexOf('--follow'), follow = fi < 0 ? null : a.splice(fi, 4).slice(1);
const flat = a.includes('--flat') ? (a.splice(a.indexOf('--flat'), 1), true) : false;
const ev = opt('--event'), env = opt('--env'), lenO = opt('--len'), ori = opt('--ori') || 'h', floor = +(opt('--floor') || -24);
const [inp, out] = a;
if (!out) { console.error('sfx-shape.mjs <in> <out.mp3> [--event k] [--env "t:db,…"] [--len s] [--follow <film> <from> <to> [--ori h|v] [--floor db]]'); process.exit(1); }
const ROOT = resolve(import.meta.dirname, '../..'), SR = 48000;
const run = (args, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', ...args], { input, maxBuffer: 1 << 30 }); if (r.status) throw new Error(String(r.stderr)); return r.stdout; };
const f32 = b => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));

let x = f32(run(['-i', resolve(inp), '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-']));   // interleaved stereo
let start = 0;
if (ev) {   // events on a 10 ms RMS envelope (same rule as sfx-try)
  const H = SR / 100, e = []; for (let i = 0; i + 2 * H <= x.length; i += 2 * H) { let s = 0; for (let j = i; j < i + 2 * H; j++) s += x[j] * x[j]; e.push(10 * Math.log10(s / (2 * H) + 1e-12)); }
  const pk = Math.max(...e), on = e.map(d => d > pk - 30), E = [];
  for (let i = 0; i < e.length; i++) { if (!on[i]) continue; let j = i, gap = 0; while (j < e.length && gap < 12) { gap = on[j] ? 0 : gap + 1; j++; } E.push([i / 100, (j - gap) / 100]); i = j; }
  const k = +ev - 1; if (!E[k]) { console.error(`✗ only ${E.length} events: ${E.map(q => q.map(v => v.toFixed(2)).join('–')).join(' ')}`); process.exit(1); }
  start = Math.max(0, E[k][0] - .02); const end = E[k][1] + .08;
  console.log(`event ${ev}/${E.length}: ${E[k][0].toFixed(2)}–${E[k][1].toFixed(2)} s`);
  x = x.slice(Math.round(start * SR) * 2, Math.round(end * SR) * 2);
}
if (flat) {   // divide by the smoothed RMS envelope (250 ms), relative to its loudest, boost capped at +18 dB
  const N = x.length / 2, Wn = Math.round(.25 * SR), cs = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) cs[i + 1] = cs[i] + (x[2 * i] ** 2 + x[2 * i + 1] ** 2) / 2;
  const r = i => { const a0 = Math.max(0, i - (Wn >> 1)), b0 = Math.min(N, i + (Wn >> 1)); return Math.sqrt((cs[b0] - cs[a0]) / (b0 - a0) + 1e-12); };
  let mx = 0; for (let i = 0; i < N; i += 240) mx = Math.max(mx, r(i));
  for (let i = 0; i < N; i++) { const k = Math.min(10 ** (18 / 20), mx / r(i)); x[2 * i] *= k; x[2 * i + 1] *= k; }
}
let L = lenO ? +lenO : follow ? +follow[2] - +follow[1] : x.length / 2 / SR;
if (x.length < L * SR * 2) { const y = new Float32Array(Math.round(L * SR) * 2); y.set(x); x = y; } else x = x.slice(0, Math.round(L * SR) * 2);

let pts = null;
if (env) pts = env.split(',').map(p => p.split(':').map(Number));
if (follow) {
  const [film, from, to] = follow, W = 240, H = 135, fps = 20;
  const b = run(['-ss', from, '-t', String(+to - +from), '-i', `${ROOT}/motion/out/${film}-${ori}-narr.mp4`, '-vf', `fps=${fps},scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  const n = Math.floor(b.length / (W * H * 3)), g = [];
  for (let f = 0; f < n; f++) { let c = 0; for (let p = f * W * H * 3; p < (f + 1) * W * H * 3; p += 3) { const r = b[p], gg = b[p + 1], bl = b[p + 2]; if (r > 170 && gg > 120 && bl < 140 && r > bl + 60) c++; } g.push(c); }
  const sm = g.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 3); j <= Math.min(g.length - 1, i + 3); j++) { s += g[j]; k++; } return s / k; }), mx = Math.max(...sm, 1);
  pts = sm.map((v, i) => [i / fps, Math.max(floor, 20 * Math.log10(v / mx + 1e-9))]);
}
if (pts) {
  const gain = t => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, d0] = pts[i - 1], [t1, d1] = pts[i]; return d0 + (d1 - d0) * (t - t0) / (t1 - t0 || 1); } return pts[pts.length - 1][1]; };
  for (let i = 0; i < x.length; i += 2) { const k = 10 ** (gain(i / 2 / SR) / 20); x[i] *= k; x[i + 1] *= k; }
  const steps = []; for (let t = 0; t <= L + 1e-6; t += .5) steps.push(`${t.toFixed(1)}:${gain(t).toFixed(0)}`); console.log('curve (s:dB) ' + steps.join(' '));
}
// 20 ms fade at both ends so a cut never clicks
const F = Math.round(.02 * SR); for (let i = 0; i < F; i++) { const k = i / F; x[2 * i] *= k; x[2 * i + 1] *= k; const j = x.length / 2 - 1 - i; x[2 * j] *= k; x[2 * j + 1] *= k; }
run(['-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', resolve(out)], Buffer.from(x.buffer));
console.log(`→ ${out} ${L.toFixed(2)} s${start ? ` (from ${start.toFixed(2)} s of the take)` : ''}`);
