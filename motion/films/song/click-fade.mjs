// 고른 곡 원본에 든 「틱·딱」 잡음(Suno가 구간을 이은 자리 등)을 짧게 눌러 없앤다 — 마스터 단계.
//   node motion/films/song/click-fade.mjs <film>[:<곡>] <from 초> <to 초> [--out 0.06] [--said "관리자: …"]
// from 앞 --out 초 동안 소리를 0으로 내리고, from–to 사이를 코사인으로 다시 올린다(잡음은 이 오름 구간의 앞쪽에 둔다).
// 읽는 것: motion/out/<film>/theme/<곡>-song.wav(공식 다운로드 원본 — 고치지 않는다)
// 쓰는 것: motion/out/<film>/theme/<곡>-song-fixed.wav — section-gain.mjs는 이 파일이 있으면 원본 대신 쓴다.
// 여러 자리를 고치려면 --add 로 이어 붙인다(이미 고친 fixed 위에 한 번 더).
// 찾기: 2차 차분이 주변 중앙값의 8배를 넘는 2 ms 칸 중 외따로 튄 것(6 ms 이하) → click-fade.mjs <film> --find <from> <to>
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { song, J, W, OUT } from './lib.mjs';

const [ref, a1, a2, ...rest] = process.argv.slice(2);
const opt = k => { const i = rest.indexOf('--' + k); return i >= 0 ? rest[i + 1] : null; };
if (!ref || !a1) { console.error('쓰기: click-fade.mjs <film> <from> <to> [--out 0.06] [--add] [--said "…"] | --find <from> <to>'); process.exit(1); }
const C = song(ref), film = ref.split(':')[0], base = C.S.work?.replace(/-song$/, '') || film;
const dir = join(OUT, film, 'theme'), src = join(dir, `${base}-song.wav`), fixed = join(dir, `${base}-song-fixed.wav`);
if (!existsSync(src)) { console.error(`원본 WAV 없음: ${src}`); process.exit(1); }

// 2 ms 칸마다 2차 차분 최대값 / 주변 0.2 s 중앙값 — 8 이상이면 잡음 후보
function find(f, s, e) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(s), '-t', String(e - s), '-i', f, '-ac', '1', '-f', 'f32le', '-ar', '48000', '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2), w = 96, n = Math.floor((x.length - 2) / w), m = [];
  for (let i = 0; i < n; i++) { let v = 0; for (let j = i * w; j < i * w + w; j++) v = Math.max(v, Math.abs(x[j + 2] - 2 * x[j + 1] + x[j])); m.push(v); }
  const out = [];
  for (let i = 0; i < n; i++) { const nb = m.slice(Math.max(0, i - 50), i + 50).sort((p, q) => p - q), med = nb[nb.length >> 1] + 1e-6; if (m[i] / med >= 8) out.push({ t: +(s + i * w / 48000).toFixed(3), ratio: +(m[i] / med).toFixed(1) }); }
  // 북·심벌은 여러 칸이 이어진다 — 6 ms(3칸) 이하로 외따로 튄 것만 잡음 후보
  const g = []; for (const o of out) { const l = g[g.length - 1]; if (l && o.t - l.end <= 0.0021) { l.end = o.t; l.ratio = Math.max(l.ratio, o.ratio); } else g.push({ t: o.t, end: o.t, ratio: o.ratio }); }
  return g.filter(x => x.end - x.t <= 0.0041).map(x => ({ t: x.t, ratio: x.ratio }));
}
if (a1 === '--find') { console.log(JSON.stringify(find(existsSync(fixed) ? fixed : src, +a2, +rest[0]))); process.exit(0); }

const from = +a1, to = +a2, fo = +(opt('out') ?? 0.06), a = from - fo;
const inF = rest.includes('--add') && existsSync(fixed) ? fixed : src;
const tmp = fixed.replace(/\.wav$/, '.tmp.wav');
// 1 → 0 (a..from, 코사인) → 0 → 1 (from..to, 코사인). asetnsamples 64 = 1.3 ms마다 다시 계산해 계단이 들리지 않게.
const g = `if(lt(t,${a}),1,if(lt(t,${from}),0.5+0.5*cos(PI*(t-${a})/${fo}),if(lt(t,${to}),0.5-0.5*cos(PI*(t-${from})/${to - from}),1)))`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', inF, '-af', `asetnsamples=n=64,volume='${g}':eval=frame`, '-c:a', 'pcm_s16le', tmp]);
execFileSync(process.platform === 'win32' ? 'cmd' : 'mv', process.platform === 'win32' ? ['/c', 'move', '/y', tmp, fixed] : [tmp, fixed]);
const left = find(fixed, from - 0.3, to + 0.3);
const M = J(C.path('make.json')); M.master = M.master || {};
(M.master.repair = M.master.repair || []).push({ at: new Date().toISOString(), kind: 'click-fade', from, to, fade_out_s: fo, said: opt('said') || '', left });
W(C.path('make.json'), M);
console.log(`고침: ${from}–${to} s → ${fixed}\n남은 후보(±0.3 s): ${JSON.stringify(left)}\n다음: node motion/films/song/section-gain.mjs ${ref} <구간> <dB> 로 마스터를 다시 만든다.`);
