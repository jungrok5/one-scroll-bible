// One review video with both versions side by side — landscape (left) and portrait (right) on one 4K frame, playing in sync, with a
// large timecode under the landscape picture so a remark can name the second (관리자 2026-12-08 「kingdom」 #200 "가로세로 둘다 정확히 같은
// 타이밍에 소리가 들린다면 한번에 검토하게 가로세로 나란히 보여주고 검토할 영상을 만들어서 유튜브에 올려줘").
// Review only, never published: the portrait picture is shown at ~half its phone size, so judge phone legibility on the portrait upload.
// First it checks that the two mixes really are the same (per-second difference); it refuses when they are not (sound.mjs per ori drifted).
//   node motion/films/side-by-side.mjs <film> [--res 2160|1440]  → motion/out/<film>-hv-<res>.mp4   (sound = the landscape mix)
// Upload like any review copy: motion/youtube/studio-review.js → yt-api.mjs privacy unlisted <id>.
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out'), args = process.argv.slice(2);
const ri = args.indexOf('--res'), RES = ri > -1 ? +args.splice(ri, 2)[1] : 2160;
const [film] = args; if (!film) { console.error('usage: side-by-side.mjs <film> [--res 2160|1440]'); process.exit(2); }
const src = o => join(OUT, `${film}-${o}-narr.mp4`), dst = join(OUT, `${film}-hv-${RES}.mp4`);
for (const o of ['h', 'v']) if (!existsSync(src(o))) { console.error(`${src(o)} 없음 — film.mjs run ${film} picture`); process.exit(1); }

// 1 · same sound? mono 8 kHz PCM of both, per-second difference relative to level
const tmp = mkdtempSync(join(tmpdir(), 'sbs-'));
const pcm = o => { const f = join(tmp, o + '.raw'); execFileSync('ffmpeg', ['-v', 'error', '-i', src(o), '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', '-y', f]); const b = readFileSync(f); return new Int16Array(b.buffer, b.byteOffset, b.length >> 1); };
const A = pcm('h'), B = pcm('v'); rmSync(tmp, { recursive: true, force: true });
const n = Math.min(A.length, B.length), bad = [];
if (Math.abs(A.length - B.length) > 8000) { console.error(`길이가 다르다 h ${A.length / 8000}s · v ${B.length / 8000}s`); process.exit(1); }
for (let s = 0; s + 1 < n / 8000 - 1; s++) { let d = 0, e = 0; for (let i = s * 8000; i < (s + 1) * 8000; i++) { d += (A[i] - B[i]) ** 2; e += A[i] ** 2 + B[i] ** 2; } if (e && 10 * Math.log10(d / (e / 2)) > -30) bad.push(s); }
if (bad.length) { console.error(`가로·세로 소리가 다른 초 ${bad.length}개: ${bad.slice(0, 20).join(', ')} — 나란히 보기 무의미, sound.mjs 다시`); process.exit(1); }
console.log(`소리 같음 (${(n / 8000).toFixed(0)} s, 마지막 1초 제외 매 초 차이 -30 dB 아래)`);

// 2 · layout: portrait full height on the right, landscape filling the rest, timecode under it
const H = RES, W = Math.round(H * 16 / 9), gap = Math.round(H / 144);
const vw = Math.round(H * 9 / 16 / 2) * 2, hw = W - vw - gap, hh = Math.round(hw * 9 / 16 / 2) * 2, hy = Math.round((H - hh) / 2 / 2) * 2;
const font = 'C\\:/Windows/Fonts/malgun.ttf', fs1 = Math.round(H / 14), fs2 = Math.round(H / 40);
const graph = [
  `color=c=0x0b0b0d:s=${W}x${H}:r=30[bg]`,
  `[0:v]scale=${hw}:${hh}:flags=lanczos,setsar=1[h]`,
  `[1:v]scale=${vw}:${H}:flags=lanczos,setsar=1[v]`,
  `[bg][h]overlay=0:${hy}:shortest=1[a]`,
  `[a][v]overlay=${hw + gap}:0:shortest=1,` +
  `drawtext=fontfile='${font}':text='%{eif\\:floor(t/60)\\:d\\:2}\\:%{eif\\:mod(floor(t)\\,60)\\:d\\:2}':fontsize=${fs1}:fontcolor=0xd8d2c4:x=(${hw}-text_w)/2:y=${hy + hh}+(${H - hy - hh}-text_h)/2,` +
  `drawtext=fontfile='${font}':text='확인용 — 가로 · 세로 같은 소리':fontsize=${fs2}:fontcolor=0x8a857a:x=(${hw}-text_w)/2:y=(${hy}-text_h)/2,format=yuv420p[out]`,
].join(';\n');
const gfile = join(OUT, `.${film}-hv.filter`); writeFileSync(gfile, graph);
const CAP = RES >= 2160 ? '45M' : '20M', t0 = Date.now();
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src('h'), '-i', src('v'), '-/filter_complex', gfile, '-map', '[out]', '-map', '0:a',
  '-c:v', 'libx264', '-preset', 'faster', '-crf', '20', '-maxrate', CAP, '-bufsize', String(parseInt(CAP) * 2) + 'M',
  '-g', '60', '-keyint_min', '60', '-sc_threshold', '0', '-bf', '0', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
  '-c:a', 'copy', '-movflags', '+faststart', '-metadata', 'comment=osb-review-hv', ...(process.env.SBS_T ? ['-t', process.env.SBS_T] : []), dst], { stdio: 'inherit' });
rmSync(gfile, { force: true });
if (r.status) process.exit(r.status);
const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration,size', '-of', 'json', dst], { encoding: 'utf8' }));
console.log(`→ ${dst}  ${p.streams[0].width}×${p.streams[0].height} · ${(+p.format.duration).toFixed(1)} s · ${(p.format.size / 2 ** 20).toFixed(0)} MB · ${((Date.now() - t0) / 60000).toFixed(1)} min`);
