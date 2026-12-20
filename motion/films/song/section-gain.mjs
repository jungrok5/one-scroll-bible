// 고른 곡의 한 구간만 크기를 바꾼다 — 마스터 단계(곡의 정점을 마지막 후렴으로 옮길 때 등).
//   node motion/films/song/section-gain.mjs <film>[:<곡>] <구간 이름> <dB> [--ramp 1.0] [--tail 2.3] [--said "관리자: …"]
// 읽는 것: theme-song.json sections(구간 시각) · click-fade.mjs가 고친 <곡>-song-fixed.wav가 있으면 그것, 없으면 원본 WAV motion/out/<film>/theme/<곡>-song.wav(Suno 공식 다운로드).
// 쓰는 것: motion/out/<film>/theme/<곡>-master.wav(커밋 안 함) + 곡 폴더 audio/<곡>-master.mp3(커밋) — 원본은 건드리지 않는다.
// 이득은 구간 시작 --ramp 초 앞에서 서서히 오르고, 구간 끝에서 --tail 초 동안 서서히 내려간다(이음매가 들리지 않게).
// 끝나면 구간별 크기(LUFS)를 다시 재 theme-song.json master에, 한 일은 make.json master.gain에 남긴다.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { song, J, W, OUT } from './lib.mjs';

const [ref, name, dbArg, ...rest] = process.argv.slice(2);
const opt = k => { const i = rest.indexOf('--' + k); return i >= 0 ? rest[i + 1] : null; };
if (!ref || !name || !dbArg) { console.error('쓰기: section-gain.mjs <film> <구간> <dB> [--ramp 1] [--tail 2.3] [--said "…"]'); process.exit(1); }
const C = song(ref), TS = J(C.path('theme-song.json'));
const sec = TS?.sections?.find(s => s.name === name);
if (!sec) { console.error(`theme-song.json에 구간 ${name} 없음`); process.exit(1); }
const film = ref.split(':')[0], base = C.S.work?.replace(/-song$/, '') || film;
const dir = join(OUT, film, 'theme'), fx = join(dir, `${base}-song-fixed.wav`), src = existsSync(fx) ? fx : join(dir, `${base}-song.wav`), out = join(dir, `${base}-master.wav`);
if (!existsSync(src)) { console.error(`원본 WAV 없음: ${src} — Suno 공식 다운로드(관리자 OK)`); process.exit(1); }
const db = +dbArg, ramp = +(opt('ramp') ?? 1), tail = +(opt('tail') ?? 2.3);
const a = sec.start - ramp, b = sec.start, c = sec.end, d = sec.end + tail;
// 구간 이득(dB)을 시간 t의 조각 직선으로 — volume 필터는 프레임마다 다시 계산한다.
const g = `if(lt(t,${a}),0,if(lt(t,${b}),${db}*(t-${a})/${ramp},if(lt(t,${c}),${db},if(lt(t,${d}),${db}*(${d}-t)/${tail},0))))`;
mkdirSync(dir, { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-af', `asetnsamples=n=64,volume='pow(10,(${g})/20)':eval=frame`, '-c:a', 'pcm_s16le', out]);
const mp3 = C.path(join('audio', `${base}-master.mp3`));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-c:a', 'libmp3lame', '-b:a', '320k', mp3]);

// ebur128 결과는 stderr로 나온다.
const run = (f, s, e) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(s), '-to', String(e), '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const pick = (txt, re) => { const m = [...txt.matchAll(re)].pop(); return m ? +m[1] : null; };
const per = {};
for (const s of TS.sections) per[s.name] = pick(run(out, s.start, s.end), /^\s+I:\s+(-?[\d.]+) LUFS/gm);
const all = run(out, 0, TS.duration_s);
TS.master = { file: `${base}-master.wav · audio/${base}-master.mp3`, gain: { section: name, db, ramp_in_s: ramp, ramp_out_s: tail },
  integrated_lufs: pick(all, /^\s+I:\s+(-?[\d.]+) LUFS/gm), true_peak_dbfs: pick(all, /^\s+Peak:\s+(-?[\d.]+) dBFS/gm), sections_lufs: per };
W(C.path('theme-song.json'), TS);
const M = J(C.path('make.json')); M.master = M.master || {};
(M.master.gain = M.master.gain || []).push({ at: new Date().toISOString(), section: name, db, said: opt('said') || '', file: `audio/${base}-master.mp3` });
W(C.path('make.json'), M);
console.log(JSON.stringify(TS.master, null, 1));
