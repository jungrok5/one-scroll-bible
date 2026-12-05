// How a film looks over time — the numbers behind "비주얼이 심심하다" (2026-11-03: 「메시아」 round 1 against the first film's Shorts,
// README 7절 "장면마다 다른 화풍"). For each file: average brightness, share of dark frames, share of near-still frames, and the
// stillest / darkest 5-second stretches, so the scenes to redraw can be named.
//   node motion/films/look-check.mjs <film.mp4 …> [--fps 2] [--json]   (--json: one machine-readable line, for film.mjs gates)
// Landscape files also get side bands (관리자 2026-12-05 #154 "세로로 만든 장면이 가로에서 너무 작고 늘어져 보임", rules.json
// both-orientations): once a second, the outer 12 % left and right above the captions (top 72 %) against the middle.
//   pillar = both bands near-black and flat while the middle is lit — a portrait picture pillarboxed (gate: none allowed)
//   empty  = bands mostly dark or flat, or far darker than the middle — named for the look review (dark nave or night sky can be meant)
// First film's Shorts (release-narr): brightness 78–123/255 · dark 1–11 % · still 0–1 % (20 % in kingdom, which holds pictures) · motion median 1.7–6.
// 「메시아」 round 1 (2026-11-03): 49 · 58 % · 24 % · 1.5.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i > -1 ? args.splice(i, 2)[1] : null; };
const filmName = opt('film'), fps = +(opt('fps') || 2), DARK = 40, STILL = 0.6, JSONOUT = args.includes('--json') ? (args.splice(args.indexOf('--json'), 1), []) : null;
const yavg = (f, vf) => [...spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-vf', `fps=${fps},scale=135:240,${vf}signalstats,metadata=print:key=lavfi.signalstats.YAVG`, '-f', 'null', '-'],
  { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr.matchAll(/YAVG=([\d.]+)/g)].map(m => +m[1]);
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const win = (a, n = 5 * fps) => { const o = []; for (let i = 0; i + n <= a.length; i += n) o.push([i / fps, a.slice(i, i + n).reduce((s, v) => s + v, 0) / n]); return o; };
// side bands of a landscape file, one gray 192×108 frame a second (one decode, cheap)
const sides = f => { const W = 192, H = 108, r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', f, '-vf', `fps=1,scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { maxBuffer: 1 << 30 });
  const b = r.stdout, n = Math.floor(b.length / (W * H)), e = Math.round(W * .12), h = Math.round(H * .72), pillar = [], empty = [];
  for (let i = 0; i < n; i++) { const o = i * W * H; let sd = 0, sum = 0, sum2 = 0, cnt = 0, mid = 0, mc = 0, flat = 0, bandDark = [0, 0];
    for (let x = 0; x < W; x++) { const side = x < e || x >= W - e; let cs = 0, cs2 = 0;
      for (let y = 0; y < h; y++) { const v = b[o + y * W + x]; if (side) { cs += v; cs2 += v * v; if (v < 22) { sd++; bandDark[x < e ? 0 : 1]++; } } else { mid += v; mc++; } }
      if (side) { sum += cs; cnt += h; if (Math.sqrt(Math.max(0, cs2 / h - (cs / h) ** 2)) < 5) flat++; } }
    const dark = sd / cnt, fl = flat / (2 * e), sm = sum / cnt, mm = mid / mc, both = bandDark.every(d => d / (e * h) > .97);
    if (both && fl > .9 && mm > 35) pillar.push(i); else if (dark > .35 || fl > .5 || (mm > 40 && sm < mm * .45)) empty.push(i); }
  const runs = a => a.reduce((o, t) => { const l = o[o.length - 1]; if (l && t === l[1] + 1) l[1] = t; else o.push([t, t]); return o; }, []);
  return { seconds: n, pillar: runs(pillar), empty: runs(empty).filter(([a, z]) => z - a >= 2), emptyShare: +(empty.length / Math.max(1, n)).toFixed(3) }; };
const isLand = f => { const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], { encoding: 'utf8' }); const [w, h] = (r.stdout || '').trim().split(',').map(Number); return w > h; };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
for (const f of args) {
  const y = yavg(f, ''), m0 = yavg(f, 'tblend=all_mode=difference,');
  // --film <name>: the film's planned holds (QA_HOLD in film.html, e.g. a reading card) are left out of the still share
  let holds = []; if (filmName) { try { const mm = readFileSync(`motion/films/${filmName}/film.html`, 'utf8').match(/const QA_HOLD = \[([\s\S]*?)\];/); if (mm) holds = [...mm[1].matchAll(/\[\s*([\d.]+)\s*,\s*([\d.]+)/g)].map(r => [+r[1], +r[2]]); } catch {} }
  const m = m0.filter((v, i) => !holds.some(([a, b]) => i / fps >= a && i / fps <= b));
  const avg = y.reduce((s, v) => s + v, 0) / y.length, dark = y.filter(v => v < DARK).length / y.length, still = m.filter(v => v < STILL).length / m.length;
  if (JSONOUT) { JSONOUT.push({ file: f, seconds: y.length / fps, brightness: +avg.toFixed(1), dark: +dark.toFixed(3), still: +still.toFixed(3), motion: +med(m).toFixed(2), stillest: win(m).sort((a, b) => a[1] - b[1]).slice(0, 6), darkest: win(y).sort((a, b) => a[1] - b[1]).slice(0, 6), ...(isLand(f) ? { sides: sides(f) } : {}) }); continue; }
  console.log(`\n${f.split(/[\\/]/).pop()}  (${(y.length / fps).toFixed(0)} s)`);
  console.log(`  brightness ${avg.toFixed(0)}/255 · dark (<${DARK}) ${(dark * 100).toFixed(0)}% · near-still ${(still * 100).toFixed(0)}% · motion median ${med(m).toFixed(2)}`);
  console.log(`  stillest 5 s: ${win(m).sort((a, b) => a[1] - b[1]).slice(0, 6).map(([t, v]) => `${mmss(t)}(${v.toFixed(1)})`).join(' ')}`);
  console.log(`  darkest 5 s:  ${win(y).sort((a, b) => a[1] - b[1]).slice(0, 6).map(([t, v]) => `${mmss(t)}(${v.toFixed(0)})`).join(' ')}`);
  if (isLand(f)) { const S = sides(f), sp = ([a, z]) => `${mmss(a)}–${mmss(z + 1)}`;
    console.log(`  side bands:   pillarbox ${S.pillar.length ? S.pillar.map(sp).join(' ') : 'none'} · empty ${(S.emptyShare * 100).toFixed(0)}% — ${S.empty.map(sp).join(' ') || 'none'}`); }
}
if (JSONOUT) console.log(JSON.stringify(JSONOUT));
