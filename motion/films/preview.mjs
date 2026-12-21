#!/usr/bin/env node
// preview.mjs <film> [h|v] [--from S --to S] — a small copy of the current render (picture + sound) to send to the owner.
// The masters are ~1.4 GB (CRF for upload); the owner watches on a phone or a laptop, so 720p (landscape) / 720×1280 (portrait)
// at CRF 27 + AAC 128k is plenty (2026-12-11: the 20-min 「kingdom」 preview was made by hand — now one command).
// --send: pieces of ≤ 5 min at 960×540 / 540×960 and a bitrate that keeps each under 28 MB — the chat file limit is 30 MiB
// (the whole 20-min film at 720p was 108 MB and could not be sent).
// Refuses when the render is not the current picture code (the stamp), so an old cut is never sent by mistake.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { ctx, stampOk } from './pipeline/stages.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out');
const [film, o = 'h'] = process.argv.slice(2).filter(a => !a.startsWith('--') && !/^\d/.test(a));
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (!film) { console.error('usage: node motion/films/preview.mjs <film> [h|v] [--from S --to S] [--send]'); process.exit(1); }
const src = join(OUT, `${film}-${o}-sound.mp4`), stamp = join(OUT, `${film}-${o}-narr.mp4.src.json`);
if (!existsSync(src)) { console.error(`✗ ${src} 없음 — film.mjs run ${film} picture (또는 sound.mjs ${film} ${o})`); process.exit(1); }
const st = existsSync(stamp) ? JSON.parse(readFileSync(stamp, 'utf8')) : null;
if (!stampOk(st, ctx(film))) { console.error(`✗ ${o} 렌더가 지금 그림 코드가 아니다(지문 다름) — 다시 렌더한 뒤 미리보기를 만든다`); process.exit(1); }
if (statSync(src).mtimeMs < statSync(join(OUT, `${film}-${o}-narr.mp4`)).mtimeMs) { console.error(`✗ 소리 입힌 판이 그림보다 오래됐다 — node motion/films/sound.mjs ${film} ${o}`); process.exit(1); }
const from = arg('--from'), to = arg('--to'), dir = join(OUT, 'preview'); mkdirSync(dir, { recursive: true });
// --clips "a-b=label;a-b=label…": only the moments a question is about, in one small file, each with its label on screen (관리자 2026-12-11
// 「물어본 부분만 모아서 줘」 — the whole film was sent and the questions pointed at six spots in it)
if (arg('--clips')) {
  const spec = arg('--clips').split(';').map(x => x.trim()).filter(Boolean).map(x => { const [r, ...l] = x.split('='); const [a1, b1] = r.split('-').map(Number); return { a: a1, b: b1, label: l.join('=') }; });
  // the clips, labels and list are intermediates (the result is <film>-<o>-clips-<hash>.mp4): a folder of this run's own, removed on
  // any exit (2026-12-17: preview/_clips was never removed, and one shared folder would mix two runs)
  const tmp = mkdtempSync(join(dir, '_clips-')), parts = []; process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
  // each clip: the label in its own band above the picture (over it, it hid the film's own chapter label)
  spec.forEach((c, i) => { const lf = join(tmp, `l${i}.txt`); writeFileSync(lf, c.label);
    const rel = p => p.replace(/\\/g, '/').replace(/^([A-Za-z]):/, '$1\\:'), f = join(tmp, `c${i}.mp4`);
    const font = rel(join(OUT, 'fonts', 'NotoSansKR.ttf')), sc = o === 'h' ? 'scale=1280:-2' : 'scale=720:-2';
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(c.a), '-i', src, '-t', String(c.b - c.a), '-vf',
      `${sc},pad=iw:ih+64:0:64:black,drawtext=fontfile='${font}':textfile='${rel(lf)}':x=20:y=16:fontsize=${o === 'h' ? 30 : 26}:fontcolor=white`,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2', f], { stdio: 'inherit' }); parts.push(f); });
  const list = join(tmp, 'list.txt'); writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
  const out = join(dir, `${film}-${o}-clips-${st.hash.slice(0, 8)}.mp4`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log(`✓ ${out} (${(statSync(out).size / 1048576).toFixed(1)} MB, ${spec.length} clips)`); process.exit(0); }
if (process.argv.includes('--send')) {
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).toString().trim(), a0 = +(from || 0), a1 = +(to || dur);
  const n = Math.ceil((a1 - a0) / 300), len = (a1 - a0) / n, vk = Math.floor(28 * 8 * 1024 / len - 96) ;   // kbit/s for picture, 96k sound
  for (let i = 0; i < n; i++) { const s0 = a0 + i * len, f = join(dir, `${film}-${o}-${st.hash.slice(0, 8)}-part${i + 1}of${n}.mp4`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', s0.toFixed(2), '-i', src, '-t', len.toFixed(2), '-vf', o === 'h' ? 'scale=960:-2:flags=lanczos' : 'scale=540:-2:flags=lanczos',
      '-c:v', 'libx264', '-preset', 'slow', '-b:v', vk + 'k', '-maxrate', Math.round(vk * 1.3) + 'k', '-bufsize', vk * 2 + 'k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', f], { stdio: 'inherit' });
    const mb = statSync(f).size / 1048576; console.log(`${mb > 29.5 ? '✗' : '✓'} ${f} (${mb.toFixed(1)} MB, ${Math.floor(s0 / 60)}:${String(Math.floor(s0 % 60)).padStart(2, '0')}–)`); }
  process.exit(0); }
const out = join(dir, `${film}-${o}${from ? `-${from}-${to}` : ''}-${st.hash.slice(0, 8)}.mp4`);
execFileSync('ffmpeg', ['-y', '-v', 'error', ...(from ? ['-ss', from] : []), '-i', src, ...(to ? ['-t', String(+to - +(from || 0))] : []),
  '-vf', o === 'h' ? 'scale=1280:-2:flags=lanczos' : 'scale=720:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out], { stdio: 'inherit' });
console.log(`✓ ${out} (${(statSync(out).size / 1048576).toFixed(0)} MB)`);
