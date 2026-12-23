// 자막·글자 없는 화면 뽑기 — 노래 영상의 재료 (RENDER_QUERY=clean=1, lib-film.js F.clean)
//   node motion/films/song/render.mjs <film> h|v [rNN…]   → motion/out/<work>/<h|v>-rNN.mp4 (mv-edit.json renders: [이름, 본편 from, to])
// film.html로 바로 뽑으면 motion/out/film-<ori>.mp4(본편 그림 원본)를 덮어쓰므로 페이지 복사본 mvclean.html로 뽑고 지운다.
// 이미 있는 파일은 건너뛴다(--force로 다시).
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { song, MOTION, OUT } from './lib.mjs';

const [film, ori, ...only] = process.argv.slice(2).filter(a => a !== '--force'), force = process.argv.includes('--force');
if (!['h', 'v'].includes(ori)) { console.error('usage: render.mjs <film> h|v [rNN…]'); process.exit(1); }
const C = song(film), page = join(MOTION, 'films', C.film, 'mvclean.html'); mkdirSync(C.work, { recursive: true });
copyFileSync(join(MOTION, 'films', C.film, 'film.html'), page);
try {
  for (const [name, from, to] of C.edit.renders) {
    if (only.length && !only.includes(name)) continue;
    const dst = join(C.work, `${ori}-${name}.mp4`); if (existsSync(dst) && !force) { console.log(`${name}: 있음`); continue; }
    const r = spawnSync('node', ['motion/render.mjs', ori, '--page', `films/${C.film}/mvclean.html`, '--from', String(from), '--to', String(to), '--workers', '6'],
      { cwd: join(MOTION, '..'), env: { ...process.env, RENDER_QUERY: 'clean=1' }, stdio: ['ignore', 'ignore', 'inherit'] });
    if (r.status) { console.error(`${name}: 렌더 실패`); process.exit(1); }
    renameSync(join(OUT, `mvclean-${ori}.mp4`), dst); console.log(`${name}: ${from}–${to} → ${dst}`);
  }
} finally { rmSync(page, { force: true }); }
