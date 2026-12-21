// Hear one scene with narration + music + every effect — and effect swaps — without remixing or re-rendering the film
// (관리자 2026-12-14 「kingdom」 #291: "나래이션이랑 배경이랑 같이 들어볼끼" — after picking sob candidates alone in sfx-try, the owner
// wanted them in the mix; and "전체 렌더링은 다시 하지 마 … 다 보고 나면 한번에").
//   node motion/films/sound-scene.mjs <film> <from> <to> <out.mp4> [--ori h|v] "label" ["label|ID=file,ID=file …" …]
//     each variant = one segment of the film from <from> to <to> s; "label" alone = the mix as it is now (no swaps)
//     ID=file replaces that cue's file; its level is matched to the old file's (LUFS of the part that played), so a swap
//     changes the sound, not the loudness. ID=- mutes the cue. ID=file@7 plays 7 s of it (default: no longer than the old cue —
//     a new sound for a longer action needs its own length; 「kingdom」 #293).
//     +AT=file[@len]~L adds a new cue at film second AT, set to L LUFS (its loudness on its own, before the mix; spot effects sit near
//     −30, quiet ones −34 — sfx-cues' targets).
//     music=A-B:dB lifts (or lowers) the music between film seconds A and B, 0.6 s ramps — to let the score carry a moment
//     instead of an effect (「kingdom」 #293: the light filling the earth in the narration's silence). Re-placing an action = mute the old cue(s) with ID=- and add the new ones.
// sidechaincompress ends 0–0.9 s early at random (its two inputs reach EOF in either order) — the music dropped out where the voice
// paused (a 0.35 s hole at 17:46 in some variants, found by the sound-director pass 2026-12-14): music and voice are padded 1 s past
// the segment and the sum is cut at its end.
// Uses the last full mix's stems (motion/out/<film>-voice.wav, <film>-sound-work/music-bus.f32, cues.json) and the same chain as
// sound.mjs (music ducked by the voice in 1.2–4.5 kHz; effects never ducked), then the final loudness gain of that mix
// (= <film>-narr.wav ÷ pre-narr.wav over the segment — loudnorm there is linear). Prints how close the "now" variant is to the
// real mix (should be ≈ 0 dB, corr ≈ 1) — if it isn't, the stems are stale: run sound.mjs first.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); if (i < 0) return null; const v = a[i + 1]; a.splice(i, 2); return v; };
const ori = opt('--ori') || 'h';
const [film, F, T0, out, ...vars] = a, from = +F, to = +T0, len = to - from;
if (!vars.length) { console.error('sound-scene.mjs <film> <from> <to> <out.mp4> [--ori h|v] "label" ["label|ID=file,…" …]'); process.exit(1); }
const ROOT = resolve(import.meta.dirname, '../..'), OUT = join(ROOT, 'motion/out'), S = join(ROOT, 'motion/films', film, 'sound');
const C = JSON.parse(readFileSync(join(S, 'cues.json'), 'utf8').replace(/^\uFEFF/, ''));
const W = join(tmpdir(), `sound-scene-${process.pid}`); mkdirSync(W, { recursive: true });
// W holds only this run's intermediates (the result is <out.mp4>); a new run never reads them (pid-named) — remove on any exit
// (2026-12-17: 16 left-over sound-scene-* folders, 0.5 GB, in %TEMP%)
process.on('exit', () => rmSync(W, { recursive: true, force: true }));
copyFileSync('C:/Windows/Fonts/malgunbd.ttf', join(W, 'f.ttf'));
const ff = args => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { cwd: W, encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status) throw new Error(r.stderr); };
const pcm = (f, extra = []) => { const b = execFileSync('ffmpeg', ['-v', 'error', ...extra, '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = x => { let s = 0; for (const v of x) s += v * v; return 10 * Math.log10(s / Math.max(1, x.length) + 1e-12); };
// active RMS: 20 ms frames within 30 dB of the loudest — the level of the sound itself, not of its silences
const activeDb = (f, off = 0, l = 0) => { const x = pcm(f, ['-ss', String(off), ...(l ? ['-t', String(l)] : [])]), N = 320, e = [];
  for (let i = 0; i + N <= x.length; i += N) e.push(rms(x.subarray(i, i + N)));
  const pk = Math.max(...e), on = e.filter(d => d > pk - 30); return 10 * Math.log10(on.reduce((s, d) => s + 10 ** (d / 10), 0) / on.length); };
// loudness (EBU R128 integrated, K-weighted — what the ear hears: a low voiced moan and a breath of equal RMS do not sound equally
// loud; sfx-cues sets cues by LUFS too); under 0.4 s it falls back to active RMS
const lufs = (f, off = 0, l = 0) => { const e = spawnSync('ffmpeg', ['-hide_banner', '-ss', String(off), ...(l ? ['-t', String(l)] : []), '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const m = [...e.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), v = m ? +m[1] : -70; return v > -69 ? v : activeDb(f, off, l); };
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' });
const fileOf = c => c.file ? join(ROOT, c.file) : join(S, 'audio', c.id + '.mp3');

const voice = join(OUT, `${film}-voice.wav`), mbus = join(OUT, `${film}-sound-work`, 'music-bus.f32');
const pre = join(OUT, `${film}-sound-work`, 'pre-narr.wav'), fin = join(OUT, `${film}-narr.wav`);
for (const f of [voice, mbus, pre, fin]) if (!existsSync(f)) { console.error('✗ no ' + f + ' — run sound.mjs once'); process.exit(1); }
const vid = [join(OUT, `${film}-${ori}-narr.mp4`), join(OUT, `film-${ori}.mp4`)].find(existsSync);
// final loudness gain of the last mix over this segment
const gain = rms(pcm(fin, ['-ss', F, '-t', String(len)])) - rms(pcm(pre, ['-ss', F, '-t', String(len)]));

// cues that sound inside the segment (a cue without len plays its whole file)
const inSeg = C.sfx.map(c => ({ ...c, L: c.len || Math.max(0, dur(fileOf(c)) - (c.off || 0)) })).filter(c => c.at < to && c.at + c.L > from);
const B = C.bus || {};
ff(['-ss', F, '-t', String(len), '-i', vid, '-vf', ori === 'h' ? 'scale=1280:720' : 'scale=720:1280', '-an', '-c:v', 'libx264', '-crf', '23', '-preset', 'veryfast', 'pic.mp4']);
const segs = [];
vars.forEach((v, n) => {
  const [label, sw = ''] = v.split('|'), swaps = Object.fromEntries(sw.split(',').filter(Boolean).map(s => s.split('=')));
  const mu = swaps.music && swaps.music.match(/^([\d.]+)-([\d.]+):([-+]?[\d.]+)$/), mA = mu ? +mu[1] - from : 0, mB = mu ? +mu[2] - from : 0, mG = mu ? 10 ** (+mu[3] / 20) - 1 : 0;
  const mvol = mu ? `,volume='1+${mG.toFixed(4)}*clip((t-${mA})/0.6,0,1)*clip((${mB}-t)/0.6,0,1)':eval=frame` : '';
  if (mu) console.log(`  ${label}: music ${mu[3]} dB ${mu[1]}–${mu[2]}`);
  delete swaps.music;
  const added = Object.entries(swaps).filter(([k]) => k.startsWith('+')).map(([k, v], j) => { const [fl, Lt] = v.split('~'), [f, fl2] = fl.split('@'), nf = resolve(ROOT, f), L = fl2 ? Math.min(+fl2, dur(nf)) : dur(nf);
    const db = +Lt - lufs(nf, 0, L); console.log(`  ${label}: + ${(+k.slice(1)).toFixed(2)} ${f.split('/').pop()} ${L.toFixed(2)}s → ${Lt} LUFS (${db.toFixed(1)} dB)`);
    return { id: 'NEW' + j, at: +k.slice(1), path: nf, off: 0, len: L, L, db, fout: fl2 ? .6 : 0 }; });
  const cues = [...added, ...inSeg.flatMap(c => {
    if (!(c.id in swaps)) return [c];
    if (swaps[c.id] === '-') return [];
    const [sf, sl] = swaps[c.id].split('@'), nf = resolve(ROOT, sf), L = Math.min(sl ? +sl : c.L, dur(nf));
    const db = c.db + lufs(fileOf(c), c.off || 0, c.L) - lufs(nf, 0, L), fo = sl ? Math.min(1.2, L / 3) : c.fout;
    console.log(`  ${label}: ${c.id} ${c.file?.split('/').pop()} → ${sf.split('/').pop()}${sl ? ' ' + L.toFixed(1) + 's' : ''} (${c.db} → ${db.toFixed(1)} dB)`);
    return [{ ...c, file: null, path: nf, off: 0, len: L, L, db, fout: fo }];
  })];
  const inputs = ['-ss', F, '-t', String(len), '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', mbus, '-ss', F, '-t', String(len), '-i', voice], parts = [];
  cues.forEach((c, k) => { const i = k + 2, f = c.path || fileOf(c);
    // a cue that began before the segment: skip into it
    const skip = Math.max(0, from - c.at), st = (c.off || 0) + skip, l = c.L - skip;
    inputs.push('-i', f);
    const fi = c.fin && !skip ? `afade=t=in:d=${c.fin},` : '', fo = c.fout ? `areverse,afade=t=in:d=${c.fout},areverse,` : '';
    const dk = (C.ducks || []).filter(d => c.at < d.from).map(d => `(1-${(1 - 10 ** (d.db / 20)).toFixed(4)}*clip((t-${d.from - from})/${d.ramp || .3},0,1)*lt(t,${d.to - from}))`);
    const lp = c.lp ?? B.sfx_lp, g = c.db + (B.sfx_db || 0);
    parts.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start=${st}:duration=${l},asetpts=PTS-STARTPTS,${fi}${fo}${lp ? `lowpass=f=${lp},` : ''}volume=${g}dB,adelay=${Math.round(Math.max(0, c.at - from) * 1000)}:all=1${dk.length ? `,volume='${dk.join('*')}':eval=frame` : ''}[c${k}]`);
  });
  const fx = parts.length ? `${parts.map((_, k) => `[c${k}]`).join('')}amix=inputs=${parts.length}:normalize=0:dropout_transition=0,apad=whole_dur=${len}[fd]` : `anullsrc=r=48000:cl=stereo,atrim=end=${len}[fd]`;
  const fc = [...parts, fx, `[0:a]apad=whole_dur=${len + 1}${mvol}[md]`, `[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${len + 1},asplit=3[v][k1][k2]`,
    `[md]acrossover=split=1200 4500[lo][mid][hi]`, `[lo][hi]amix=inputs=2:normalize=0[lh]`,
    `[mid][k1]sidechaincompress=threshold=0.02:ratio=4:attack=25:release=450:makeup=1[midd]`,
    `[lh][k2]sidechaincompress=threshold=0.03:ratio=1.6:attack=40:release=600:makeup=1[lhd]`,
    `[midd][lhd][fd][v]amix=inputs=4:normalize=0:dropout_transition=0,atrim=end=${len},volume=${gain.toFixed(2)}dB[narr]`].join(';\n');
  writeFileSync(join(W, `fc${n}.txt`), fc);
  ff([...inputs, '-filter_complex_threads', '1', '-filter_complex_script', `fc${n}.txt`, '-map', '[narr]', '-ar', '48000', '-ac', '2', '-t', String(len), `a${n}.wav`]);
  if (!sw) { // check against the real mix
    const x = pcm(join(W, `a${n}.wav`)), y = pcm(fin, ['-ss', F, '-t', String(len)]), m = Math.min(x.length, y.length);
    let xy = 0, xx = 0, yy = 0; for (let i = 0; i < m; i++) { xy += x[i] * y[i]; xx += x[i] * x[i]; yy += y[i] * y[i]; }
    console.log(`  ${label}: vs the real mix ${(rms(x) - rms(y)).toFixed(2)} dB · corr ${(xy / Math.sqrt(xx * yy)).toFixed(3)}`);
  }
  writeFileSync(join(W, `l${n}.txt`), label);
  ff(['-i', 'pic.mp4', '-i', `a${n}.wav`, '-vf', `drawtext=fontfile=f.ttf:textfile=l${n}.txt:x=40:y=40:fontsize=34:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=12`,
    '-c:v', 'libx264', '-crf', '23', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k', '-shortest', `s${n}.mp4`]);
  segs.push(`s${n}.mp4`);
});
writeFileSync(join(W, 'list.txt'), segs.map(s => `file '${s}'`).join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', resolve(out)]);
console.log('→ ' + resolve(out));
