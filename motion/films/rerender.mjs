// Re-render only what changed: the given time ranges of a film's finished render, spliced into it without re-encoding the rest
// (관리자 2026-12-07 #187 "지금 렌더링을 다시하는 이유도 뭔가 고려를 못해서 … 다음 영상에선 그렇지않게" — a 20-minute film takes
// ~1.5 h per orientation to render whole; join2–6 of 「kingdom」 did this splice by hand).
//   node motion/films/rerender.mjs <film> <h|v> <from-to|BLOCK>[,…] [--check 8] [--dry]   (BLOCK = every shot of that edit-table block)
// Works because every render has the same stream shape (render.mjs osb-upload: closed GOP, a keyframe every 2 s from 0, no B-frames):
// a range is widened to whole 2-second GOPs and the new GOPs replace the old ones by stream copy.
// Safety first — a change can reach outside the ranges you name (lib-film.js, sync-ko.json, a shared look): before splicing, N frames
// OUTSIDE the ranges are drawn again from the current code and compared with the old render (8×8-block difference on a 270-px-wide grey
// copy). If any differs by more than encoding noise, it stops and says where: then the change is wider — name more ranges or render whole.
// After the splice: out/film-<ori>.mp4 (the master sound.mjs muxes) → sound.mjs <film> <ori> → <film>-<ori>-narr.mp4, stamped with the
// picture fingerprint v2 (+ the ranges, the frames checked).
import { readFileSync, existsSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ctx, srcHash } from './pipeline/stages.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out'), MOT = join(HERE, '..'), args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? args.splice(i, 2)[1] : d; };
// ranges may come comma- or space-separated (2026-12-11: "0-12 338-380 846-851" rendered only 0–12, dropped the rest silently and
// stamped the master as current — the fixes in the dropped ranges were missing under a 'current' stamp)
// a token may also be a block name of the edit table (WOOD, P1 …): every shot that block draws (out/<film>-shots-sync.json). Use it when a
// MODULE changed — 2026-12-12: the woodcut's followers were fixed and only 370–379.1 re-rendered, but the change reached back to 367 s
// (the check refused the next splice; an earlier one had passed with 8 samples, none of them in 338–370)
const NCHK = +opt('check', 8), DRY = args.includes('--dry'), [film, ori, ...rest0] = args.filter(a => !a.startsWith('--'));
const blkR = n => { const f = join(OUT, `${film}-shots-sync.json`); if (!existsSync(f)) { console.error(`✗ ${f} 없음 — shot-sync.mjs ${film} 먼저`); process.exit(2); }
  const s = JSON.parse(readFileSync(f, 'utf8')).shots.filter(x => x.blk === n); if (!s.length) { console.error(`✗ 편집표에 블록 ${n} 없음`); process.exit(2); }
  return s.map(x => `${x.from}-${x.to}`).join(','); };
const rest = rest0.flatMap(r => r.split(',')).map(r => /^[A-Za-z][\w]*$/.test(r) ? blkR(r) : r), spec = rest.join(',');
if (rest.some(r => !/^[\d.]+-[\d.]+(,[\d.]+-[\d.]+)*$/.test(r))) { console.error(`✗ 구간은 <초>-<초> 형식 또는 블록 이름: ${rest0.join(' ')}`); process.exit(2); }
if (!film || !/^[hv]$/.test(ori || '') || !spec) { console.error('usage: rerender.mjs <film> <h|v> <from-to>[,<from-to>…] [--check 8] [--dry]'); process.exit(2); }
const GOP = 2, FPS = 30, TOL = 6;   // TOL: max mean |difference| of an 8×8 block (0–255), fresh still vs the encoded render. Calibrated 2026-12-07 on 「kingdom」 v, code unchanged since the render: 8 frames 0.8–2.1 → 6 ≈ 3× the noise
const base = join(OUT, `${film}-${ori}-narr.mp4`), page = `films/${film}/film.html`;
if (!existsSync(base)) { console.error(`${base} 없음 — 처음 한 번은 통째로: film.mjs run ${film} picture`); process.exit(1); }
const probe = (f, e) => execFileSync('ffprobe', ['-v', 'error', ...e, '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim();
const dur = +probe(base, ['-show_entries', 'format=duration']);
// the old render must have the splice-able shape
const keys = probe(base, ['-select_streams', 'v:0', '-skip_frame', 'nokey', '-show_entries', 'frame=pts_time']).split(/\s+/).filter(Boolean).slice(0, 4).map(Number);
if (keys.some((t, i) => Math.abs(t - i * GOP) > .02) || +probe(base, ['-select_streams', 'v:0', '-show_entries', 'stream=has_b_frames'])) { console.error('이 렌더는 2초 닫힌 GOP 형식이 아니다(render.mjs osb-upload) — 통째로 렌더'); process.exit(1); }
// ranges → whole GOPs of THIS render, merged. Snap to its real keyframes, not to a 2 s grid: an earlier splice can leave them off the
// grid (「kingdom」 2026-12-07: keys at 246.5, 248.5 … after join7 — a range ending at 246 made the concat start the old part at the
// key before (244.5) and 45 frames were squashed into 3 ms at 245.97 s, both orientations)
const allKeys = probe(base, ['-select_streams', 'v:0', '-skip_frame', 'nokey', '-show_entries', 'frame=pts_time']).split(/[\s,]+/).filter(Boolean).map(Number).sort((p, q) => p - q);
const keyAtOrBefore = t => allKeys.filter(k => k <= t + .02).pop() ?? 0, keyAtOrAfter = t => allKeys.find(k => k >= t - .02) ?? Math.ceil(dur * FPS) / FPS;
let R = spec.split(',').map(s => s.split('-').map(Number)).map(([a, b]) => [Math.max(0, keyAtOrBefore(a)), Math.min(Math.ceil(dur * FPS) / FPS, keyAtOrAfter(b))]).map(([a, b]) => [+a.toFixed(3), +b.toFixed(3)]).sort((p, q) => p[0] - q[0]);
R = R.reduce((m, r) => { const l = m[m.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else m.push([...r]); return m; }, []);
// the film got longer or shorter (time-insert.mjs, 2026-12-07 #197): everything from the first moved second to the end is new — the
// last range must reach the old end, and it runs to the page's new DUR
const DUR = +(readFileSync(join(MOT, page), 'utf8').match(/\bDUR\s*=\s*([\d.]+)/) || [])[1] || dur;
if (Math.abs(DUR - dur) > .5) { const l = R[R.length - 1];
  if (l[1] < Math.ceil(dur * FPS) / FPS - GOP) { console.error(`✗ the film is now ${DUR} s (render ${dur.toFixed(1)} s) — the last range must run to the end (…-${Math.ceil(DUR)})`); process.exit(1); }
  l[1] = DUR; }
const inR = t => R.some(([a, b]) => t > a - 1 && t < b + 1), total = R.reduce((s, [a, b]) => s + b - a, 0);
console.log(`${film} ${ori}: ${R.map(([a, b]) => `${a}–${b}`).join(', ')} s → ${total.toFixed(0)} of ${dur.toFixed(0)} s (${(100 * total / dur).toFixed(1)} %)`);
const h0 = srcHash(ctx(film), { v: 2 });   // the picture as it is NOW, before rendering (an edit made meanwhile is not stamped)
const render = (...extra) => { const p = spawnSync(process.execPath, [join(MOT, 'render.mjs'), ori, '--page', page, '--workers', '6', ...extra], { stdio: 'inherit' }); if (p.status) { console.error('render.mjs 실패'); process.exit(1); } };

// 1. outside the ranges, does the current code still draw what the old render shows?
const pool = []; for (let t = 1; t < dur - 1; t += 1) if (!inR(t)) pool.push(t);
const at = Array.from({ length: Math.min(NCHK, pool.length) }, (_, i) => pool[Math.floor((i + .5) * pool.length / Math.min(NCHK, pool.length))]);
// …and right at the edges of every range (2026-12-15, 관리자 "25초에 자막이 뭔가 바뀌는디 나래이션이랑 다르게"): review14 re-rendered
// 104–112 for N106 but the h caption stays on screen to 112.9 — 0.7 s of the OLD text was left after the splice. The spread samples keep
// 1 s away from a range, so none saw it, and render-diff (old ↔ new) can't either: there the two are the same. A changed line usually
// lingers or fades just past where you cut, so look 0.1 / 0.5 / 1 s outside both ends.
for (const [a, b] of R) for (const d of [.1, .5, 1]) for (const t of [a - d, b + d]) if (t > 0 && t < dur - .1 && !R.some(([p, q]) => t >= p && t < q)) at.push(+t.toFixed(2));
at.sort((p, q) => p - q);
const grey = (f, ss) => execFileSync('ffmpeg', ['-v', 'error', ...(ss != null ? ['-ss', String(ss)] : []), '-i', f, '-frames:v', '1', '-vf', 'scale=270:-2:flags=area,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 26 });
const W = 270, H = ori === 'h' ? 152 : 480;
const worst = (a, b) => { let m = 0, mx = 0, my = 0; for (let y = 0; y + 8 <= H; y += 8) for (let x = 0; x + 8 <= W; x += 8) { let s = 0;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) s += Math.abs(a[(y + j) * W + x + i] - b[(y + j) * W + x + i]); s /= 64; if (s > m) { m = s; mx = x; my = y; } } return [m, mx / W, my / H]; };
if (at.length) {
  render('--stills', at.join(','));
  let bad = 0;
  for (const t of at) { const png = join(OUT, `still-film-${ori}-${String(t).replace('.', '_')}.png`);
    const [m, x, y] = worst(grey(png), grey(base, t)); rmSync(png, { force: true });
    console.log(`  check ${t}s: worst block ${m.toFixed(1)}${m > TOL ? `  ✗ differs (${Math.round(x * 100)}% across, ${Math.round(y * 100)}% down)` : ''}`); if (m > TOL) bad++; }
  if (bad) { console.error(`✗ ${bad}/${at.length} frames outside the ranges changed — the change is wider than the ranges: name them or render whole (film.mjs run ${film} picture)`); process.exit(1); }
}
if (DRY) { console.log('--dry: checked only'); process.exit(0); }

// 2. render each range alone (render.mjs writes out/film-<ori>.mp4 — moved aside at once)
const parts = [];
for (const [a, b] of R) { render('--from', String(a), '--to', String(b)); const p = join(OUT, `${film}-${ori}-part-${a}-${b}.mp4`); renameSync(join(OUT, `film-${ori}.mp4`), p); parts.push([a, b, p]); }
// 3. splice by stream copy: old GOPs before, the new part, old GOPs after …
const list = join(OUT, `${film}-${ori}-splice.txt`), q = f => `file '${f.replace(/\\/g, '/')}'`, L = []; let t = 0;
// (2026-12-11: cutting a quarter frame inside off-grid keys (844.6667) made concat drop the key — every later old part came 1–3 frames
// early in 「kingdom」 h, frame count unchanged. Reverted: off-grid keys end in the squashed-frame refusal below, and the result is
// compared with the old render outside the ranges before anything is replaced.)
for (const [a, b, p] of parts) { if (a > t) L.push(q(base), `inpoint ${t}`, `outpoint ${a}`); L.push(q(p)); t = b; }
if (t < Math.min(dur, DUR) - .01) L.push(q(base), `inpoint ${t}`);
writeFileSync(list, L.join('\n') + '\n');
const master = join(OUT, `film-${ori}.mp4`), tmp = master.replace(/\.mp4$/, '.splice.mp4');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-map', '0:v', '-c', 'copy', '-metadata', 'comment=osb-upload', '-movflags', '+faststart', tmp]);
const n = parseInt(probe(tmp, ['-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets']), 10), want = Math.round(DUR * FPS);
// frames squashed into one instant (non-increasing time) = the concat began a part before its keyframe — the picture would stutter there
const pts = probe(tmp, ['-select_streams', 'v:0', '-show_entries', 'packet=pts_time']).split(/[\s,]+/).filter(Boolean).map(Number).sort((p, q) => p - q);
const squashed = pts.filter((t, i) => i && t - pts[i - 1] < .5 / FPS).length;
if (squashed) { console.error(`✗ splice has ${squashed} squashed frames (first near ${pts.find((t, i) => i && t - pts[i - 1] < .5 / FPS)} s) — not replacing anything`); process.exit(1); }
// outside the ranges the spliced master must show the very frames of the old render (a shifted or dropped key moves everything after it)
{ let off = 0; for (const tt of at) { const [m] = worst(grey(tmp, tt), grey(base, tt)); if (m > 2) { console.error(`  ✗ ${tt}s: the spliced master differs from the old render (${m.toFixed(1)})`); off++; } }
  if (off) { console.error(`✗ splice shifted the old parts (${off}/${at.length}) — not replacing anything: render whole (film.mjs run ${film} picture)`); rmSync(tmp, { force: true }); process.exit(1); } }
if (!Number.isFinite(n) || Math.abs(n - want) > 1) { console.error(`✗ splice has ${n} frames, the film ${want} — not replacing anything`); process.exit(1); }
renameSync(tmp, master); rmSync(list); parts.forEach(([, , p]) => rmSync(p));
// 4. sound back on, and the stamp
const s = spawnSync(process.execPath, [join(HERE, 'sound.mjs'), film, ori], { stdio: 'inherit' }); if (s.status) process.exit(s.status);
writeFileSync(base + '.src.json', JSON.stringify({ hash: h0, v: 2, at: new Date().toISOString(), spliced: R, checked: at }) + '\n');
if (srcHash(ctx(film), { v: 2 }) !== h0) console.error(`⚠ the picture code changed WHILE this ran — the render has the code from the start, the gate will call it stale: name the edited range(s) and run rerender again (never edit film code during a render)`);
console.log(`✓ ${base} — ${R.length} range(s) re-rendered, ${n} frames; next: frame-sheets.py ${film}${ori === 'h' ? ' --ori h' : ''} · upload-copy.mjs ${film} ${ori}`);
