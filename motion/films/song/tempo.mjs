#!/usr/bin/env node
// 받은 곡을 음높이는 그대로 두고 빠르기만 바꾼다 (Suno 커버로는 빠르기가 안 바뀐다 — tasks/guitar.md).
//   node motion/films/song/tempo.mjs <film> <audio/원본.wav> <원본 bpm> <목표 bpm> [<목표 bpm> …]
//   → audio/<원본이름>-<목표>bpm.mp3 (+ .wav), 각 파일의 실제 길이·배율을 출력
// ffmpeg rubberband(포먼트 보존 — 목소리 결이 안 바뀜, 스테레오 함께, 기타 어택은 crisp).
// 8 % 안팎까지는 귀로 거의 티가 안 난다; 15 % 넘으면 목소리 끝이 떨린다 — 사람 귀로 확인.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const [film, src, from, ...tos] = process.argv.slice(2);
if (!film || !src || !from || !tos.length) { console.error('사용: tempo.mjs <film> <audio/원본> <원본 bpm> <목표 bpm>…'); process.exit(2); }
const dir = path.join('motion/films', film, 'sound/theme');
const inp = existsSync(src) ? src : path.join(dir, src);
if (!existsSync(inp)) { console.error('없음:', inp); process.exit(1); }
const base = inp.replace(/\.(wav|mp3)$/i, '');
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
const d0 = dur(inp);
for (const to of tos) {
  const r = +to / +from;
  if (r > 1.15 || r < 0.87) console.warn(`! ${to} bpm = ×${r.toFixed(3)} — 15 % 넘게 바꾸면 목소리가 떨린다`);
  const wav = `${base}-${to}bpm.wav`, mp3 = `${base}-${to}bpm.mp3`;
  const af = `rubberband=tempo=${r.toFixed(5)}:pitch=1:formant=preserved:channels=together:transients=crisp:pitchq=quality,alimiter=limit=0.97`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', inp, '-af', af, '-ar', '48000', wav]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-b:a', '256k', mp3]);
  console.log(JSON.stringify({ bpm: +to, ratio: +r.toFixed(4), sec: +dur(wav).toFixed(2), was: +d0.toFixed(2), mp3 }));
}
