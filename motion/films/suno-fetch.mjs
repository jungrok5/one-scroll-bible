#!/usr/bin/env node
// Suno 다운로드 링크(audio-download가 준 url)를 받아 작업용 wav와 보관용 mp3로 저장하고 길이·크기(LUFS)를 잰다.
// 다운로드 크레딧은 audio-download(confirm:true)에서 이미 쓰였다 — 이 도구는 받은 링크를 내려받기만 한다.
//   node motion/films/suno-fetch.mjs <film> <spec.json>
//   spec.json = { "<이름>": "<url>", … }   → motion/out/<film>/theme/<이름>.wav (작업용, 커밋 안 함)
//                                           → motion/films/<film>/sound/theme/audio/<prefix><이름>.mp3 (보관용 192k, 커밋)
// 결과 표를 출력하고 spec 옆에 <spec>.out.json으로도 남긴다. 링크는 약 1시간 뒤 만료된다.
import fs from 'fs';
import path from 'path';
import { execFileSync, spawnSync } from 'child_process';

const [film, specPath, ...rest] = process.argv.slice(2);
if (!film || !specPath) { console.error('usage: suno-fetch.mjs <film> <spec.json> [--prefix name-]'); process.exit(2); }
const pi = rest.indexOf('--prefix');
const prefix = pi >= 0 ? rest[pi + 1] : '';
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const work = path.join('motion/out', film, 'theme');
const keep = path.join('motion/films', film, 'sound/theme/audio');
fs.mkdirSync(work, { recursive: true });
fs.mkdirSync(keep, { recursive: true });

const out = {};
for (const [name, url] of Object.entries(spec)) {
  const wav = path.join(work, `${name}.wav`);
  execFileSync('curl', ['-s', '-L', '--fail', '-o', wav, url], { stdio: 'inherit' });
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString().trim();
  // ffmpeg은 ebur128 요약을 stderr에 쓴다 — spawnSync로 받는다
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', wav, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = (r.stderr || '').match(/I:\s+(-?[\d.]+) LUFS/g);
  const lufs = m ? +m[m.length - 1].match(/-?[\d.]+/)[0] : null;
  const mp3 = path.join(keep, `${prefix}${name}.mp3`);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '192k', mp3]);
  out[name] = { wav, mp3, duration_s: +dur.toFixed(2), lufs };
  console.log(`${name}\t${dur.toFixed(2)} s\t${lufs} LUFS\t${mp3}`);
}
fs.writeFileSync(specPath.replace(/\.json$/, '') + '.out.json', JSON.stringify(out, null, 1) + '\n');
