// 내보낼 음원 하나 만들기 — 영상·유튜브·음원 유통이 모두 이 파일을 쓴다(곡마다 따로 손대지 않게).
//   node motion/films/song/finish.mjs <곡>                         → motion/out/<film>/<theme>/<base>-final.wav + 곡 폴더 audio/<base>-final.mp3 · song.json audio·finish
//   node motion/films/song/finish.mjs <곡> --ver=<판> --in=<wav>    → …/<base>-<판>-final.wav + mp3 (기타판·다른 언어 판; 그 파일을 version.mjs와 release tracks[].audio에)
//   [--lufs=-12] [--eq="2300:1.5:0.6"] [--tail=2.5|0]
// 왜: 「그만하고」는 영상을 -15 LUFS로 올린 뒤 관리자가 「소리가 작다」 → 앨범용을 따로 만들고 → 음색 변형 → 끝 「쌱」 → 기타판 크기까지 네 번 더 고쳤다(2026-12-22~23).
//   영상을 만들기 전에 크기(-12 LUFS · -2 dBTP) · 끝소리 · 기타판 크기(-13.5)를 한 번에 끝낸다. 유튜브는 큰 소리를 스스로 -14로 낮추므로 같은 파일을 써도 된다.
// 들어가는 소리(원곡) = section-gain.mjs의 <base>-master.wav → 없으면 click-fade/repair의 <base>-song-fixed.wav → 없으면 받은 <base>-song.wav
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { song, W, ROOT } from './lib.mjs';
import { PY, dirs, hashFile, runQc, open } from './qc.mjs';

const ref = process.argv[2], FL = Object.fromEntries(process.argv.slice(3).filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=')]; }));
if (!ref || ref.startsWith('--')) { console.error('사용: finish.mjs <곡> [--ver=<판> --in=<wav>] [--lufs=] [--eq=] [--tail=]'); process.exit(1); }
const C = song(ref), { out, base } = dirs(C), ver = FL.ver || 'main', main = ver === 'main', p = n => join(out, `${base}-${n}.wav`), rel = f => relative(ROOT, f).replaceAll('\\', '/');
const chain = [p('master'), p('song-fixed'), p('song')], src = FL.in ? (existsSync(FL.in) ? FL.in : C.path(FL.in)) : main ? chain.find(existsSync) : null;
if (!src || !existsSync(src)) { console.error(`원본 WAV 없음 — ${main ? chain.at(-1) + ' (Suno 공식 다운로드, 관리자 OK)' : '--in=<wav>'}`); process.exit(1); }
if (main && !FL.in) { const newer = chain.slice(chain.indexOf(src) + 1).filter(f => existsSync(f) && statSync(f).mtimeMs > statSync(src).mtimeMs); if (newer.length) { console.error(`${rel(newer[0])}가 ${rel(src)}보다 새것 — section-gain.mjs를 다시 돌린 뒤`); process.exit(1); } }
const old = (main ? C.S.finish : C.S.finish_versions?.[ver]) || {}, eq = FL.eq ?? old.eq ?? '', up = eq.split(',').filter(Boolean).map(b => +b.split(':')[1]);
if (up.filter(d => d > 0).reduce((a, b) => a + b, 0) > 3 || up.some(d => d < -3)) { console.error('EQ는 올리는 것을 모두 더해 3 dB 안쪽 — +11 dB 판을 관리자가 「목소리가 변형된 느낌」이라 했다(2026-12-23). 안 되면 곡을 다시 뽑는다'); process.exit(1); }
const lufs = +(FL.lufs || old.lufs || (/guitar/.test(ver) ? -13.5 : -12)), dst = p(main ? 'final' : `${ver}-final`), mp3 = C.path(`audio/${base}${main ? '' : '-' + ver}-final.mp3`); mkdirSync(out, { recursive: true }); mkdirSync(C.path('audio'), { recursive: true });
console.log(`── 받은 그대로: ${rel(src)}`);
const raw = runQc(C, src, { ver, stage: 'raw', align: FL.align }).raw, tail = FL.tail != null ? +FL.tail : raw.findings.some(f => f.kind === 'end') ? 2.5 : old.from_hash === raw.hash ? old.tail || 0 : 0;
const run = (c, a) => { const r = spawnSync(c, a, { encoding: 'utf8' }); if (r.status) { console.error(r.stderr); process.exit(1); } return r.stdout.trim(); };
console.log(`── 마무리: ${lufs} LUFS · -2 dBTP${tail ? ` · 끝 ${tail}초 서서히` : ''}${eq ? ` · EQ ${eq}` : ''}`);
console.log(run(PY, ['-I', join(ROOT, 'motion/films/song/album_master.py'), src, dst, '--lufs', String(lufs), '--tp', '-2', ...(eq ? ['--eq', eq] : []), ...(tail ? ['--tail', String(tail)] : [])]));
run('ffmpeg', ['-v', 'error', '-y', '-i', dst, '-c:a', 'libmp3lame', '-b:a', '320k', mp3]);
console.log(`── 내보낼 파일: ${rel(dst)}`);
const Q = runQc(C, dst, { ver, stage: 'final', align: FL.align });
const rec = { wav: rel(dst), mp3: rel(mp3), from: rel(src), from_hash: raw.hash, hash: hashFile(dst), lufs, tp: -2, eq, tail, at: Q.final.at };
if (main) Object.assign(C.S, { audio: rec.mp3, finish: rec, duration: Q.final.info.sec }); else C.S.finish_versions = { ...(C.S.finish_versions || {}), [ver]: rec };
W(C.path('song.json'), C.S);
const left = open(Q); console.log(left.length ? `\n남은 자리 ${left.length}개 — 고치거나(repair.py · click-fade.mjs · section-gain.mjs 뒤 finish 다시), 귀로 듣고 괜찮으면 song.mjs verdict ${ref}${main ? '' : '@' + ver} <번호> "<누가: 한 말>"` : '\n✓ 남은 자리 없음 — 처음부터 끝까지 한 번 듣고 관리자에게');
