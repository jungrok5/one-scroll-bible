// The YouTube upload copy: the rendered film with its sound (motion/out/<film>-<h|v>-narr.mp4, 1080p) scaled to 1440p.
// YouTube gives a 1440p upload the better encodes (VP9/AV1 at a higher bitrate) for every viewer — also those watching at
// 1080p — and a 1080p upload only the low-bitrate ones, where this channel's dark, grainy, vignetted pictures band and
// smear (관리자 2026-12-07 「kingdom」 #186 "1440으로해줘").
// Same stream shape as render.mjs osb-upload (the first film's lesson — scene starts jumped on some phones): closed GOP,
// a keyframe every 2 s, no B-frames, yuv420p; BT.709 tagged; sound copied as it is; faststart.
//   node motion/films/upload-copy.mjs <film> [h|v …]      (default: h v) → motion/out/<film>-<ori>-1440.mp4
//   --res 2160   for a 4K copy instead (not needed so far)
//   node motion/films/upload-copy.mjs <파일.mp4> …          → 그 옆에 <파일>-1440.mp4 (주제곡 영상 등 — 가로/세로는 파일 크기로; 관리자 2026-12-17
//   「본편은 1440P로 올리고 있지 않나」 — 주제곡 영상도 유튜브엔 1440p)
import { existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out'), args = process.argv.slice(2);
const ri = args.indexOf('--res'), RES = ri > -1 ? +args.splice(ri, 2)[1] : 1440;
const [film, ...oris] = args; if (!film) { console.error('usage: upload-copy.mjs <film> [h|v …] [--res 1440]'); process.exit(2); }
// YouTube's recommended SDR 30 fps bitrates: 1440p 16 Mbps, 2160p 35–45 Mbps — CRF 18 under a cap a little above them
const CAP = RES >= 2160 ? '45M' : '20M';
// default: the cuts that go up — a long film's long portrait cut is not uploaded unless the owner said so (stages.mjs finalKeys/skipV)
const files = film.endsWith('.mp4') ? [film, ...oris].map(f => { const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', f], { encoding: 'utf8' })).streams[0];
  return { o: p.width > p.height ? 'h' : 'v', src: f, dst: f.replace(/\.mp4$/, `-${RES}.mp4`) }; })
  : (oris.length ? oris : await import('./pipeline/stages.mjs').then(S => S.finalKeys(S.ctx(film))).catch(() => ['h', 'v'])).map(o => ({ o, src: join(OUT, `${film}-${o}-narr.mp4`), dst: join(OUT, `${film}-${o}-${RES}.mp4`) }));
for (const { o, src, dst } of files) {
  if (!existsSync(src)) { console.error(`${src} 없음 — film.mjs run ${film} picture`); process.exitCode = 1; continue; }
  if (existsSync(dst) && statSync(dst).mtimeMs > statSync(src).mtimeMs) { console.log('up to date', dst); continue; }
  const [W, H] = o === 'h' ? [Math.round(RES * 16 / 9), RES] : [RES, Math.round(RES * 16 / 9)];
  const t0 = Date.now();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-map', '0:v', '-map', '0:a?',
    '-vf', `scale=${W}:${H}:flags=lanczos,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'faster', '-crf', '18', '-maxrate', CAP, '-bufsize', String(parseInt(CAP) * 2) + 'M',
    '-g', '60', '-keyint_min', '60', '-sc_threshold', '0', '-bf', '0',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'copy', '-movflags', '+faststart', '-metadata', 'comment=osb-upload', dst], { stdio: 'inherit' });
  // check the shape: size, no B-frames, keyframes 2 s apart
  const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,has_b_frames,r_frame_rate:format=duration,size,bit_rate', '-of', 'json', dst], { encoding: 'utf8' }));
  const s = p.streams[0], f = p.format;
  console.log(`→ ${dst}  ${s.width}×${s.height} · B-frames ${s.has_b_frames} · ${(+f.duration).toFixed(1)} s · ${(f.size / 2 ** 20).toFixed(0)} MB · ${(f.bit_rate / 1e6).toFixed(1)} Mbps · ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  if (s.width !== W || s.height !== H || +s.has_b_frames) { console.error('형식이 다르다'); process.exitCode = 1; }
}
