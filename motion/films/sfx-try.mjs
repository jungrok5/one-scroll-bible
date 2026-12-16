// A listening test for effect candidates on the film's own picture — one event per candidate (관리자 2026-12-09 「kingdom」 #208
// "방금 테스트 영상도 소리가 여러번 겹쳐서 나와": a VARCO / ElevenLabs file of 3–5 s holds 2–4 takes of the action, and the stool test
// played 4 s of each — the owner heard the chair dragged three times where the picture moves it once).
//   node motion/films/sfx-try.mjs <film> <from> <to> <at> <out.mp4> <file|label=file …> [--now "label"] [--ori h|v] [--max 1.6] [--whole]
//     from/to  film seconds of picture to show; at = film second where the action starts (the event's onset is put there)
//     --now    first segment = the film's current mix (motion/out/<film>-<ori>-narr.mp4) with this label
//   Each candidate is split into events (gaps ≥ 120 ms more than 30 dB under the file's peak); the strongest event is kept, cut to
//   --max seconds with a short fade, loudness-matched (−20 LUFS), and placed alone on the picture with its number and name.
//     --whole  keep the whole sound (first event start → last event end) instead of the strongest event — for an action made of
//              several small parts (a stuttering breath; 관리자 아내 2026-12-14 #291)
//   Prints per candidate: events found, which was kept, sfx-audit's click metrics on the kept cut, and 목소리 = the share of loud
//   10 ms… frames that are voiced (pitched, 60–500 Hz). A human sound that should be breath only must read 목소리 0%: the #291 sobs
//   read 100% at 106/162 Hz and the owner's wife heard "소 울음" (a cow lowing) in Peter's weeping.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ratchet } from './sfx-audit.mjs';

const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); if (i < 0) return null; const v = a[i + 1]; a.splice(i, 2); return v; };
const whole = a.includes('--whole') ? (a.splice(a.indexOf('--whole'), 1), true) : false;
const now = opt('--now'), ori = opt('--ori') || 'h', MAX = +(opt('--max') || 1.6);
const [film, from, to, at, out, ...cands] = a;
if (!cands.length) { console.error('sfx-try.mjs <film> <from> <to> <at> <out.mp4> <file|label=file …> [--now "label"] [--ori h|v] [--max 1.6] [--whole]'); process.exit(1); }
const ROOT = resolve(import.meta.dirname, '../..'), vid = join(ROOT, 'motion/out', `${film}-${ori}-narr.mp4`);
const W = join(tmpdir(), `sfx-try-${process.pid}`); mkdirSync(W, { recursive: true });
// W holds only this run's intermediates (the result is <out.mp4>); a new run never reads them (pid-named) — remove on any exit
// (2026-12-17: 8 left-over sfx-try-* folders in %TEMP%)
process.on('exit', () => rmSync(W, { recursive: true, force: true }));
copyFileSync('C:/Windows/Fonts/malgunbd.ttf', join(W, 'f.ttf'));
const ff = args => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { cwd: W, encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); };
const len = +to - +from, lead = +at - +from;

// events: 10 ms RMS, a gap = ≥ 12 frames under peak − 30 dB
function events(f) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }), b = r.stdout;
  const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), H = 80, e = [];
  for (let i = 0; i + H <= x.length; i += H) { let s = 0; for (let j = i; j < i + H; j++) s += x[j] * x[j]; e.push(10 * Math.log10(s / H + 1e-12)); }
  const pk = Math.max(...e), on = e.map(d => d > pk - 30), ev = [];
  for (let i = 0; i < e.length; i++) { if (!on[i]) continue; let j = i, gap = 0; while (j < e.length && gap < 12) { gap = on[j] ? 0 : gap + 1; j++; }
    const end = j - gap; let en = 0; for (let k = i; k < end; k++) en += 10 ** (e[k] / 10); ev.push({ a: i / 100, b: end / 100, en }); i = j; }
  return ev;
}

// voiced share: 1024-sample frames at 16 kHz louder than peak − 20 dB; voiced = autocorrelation peak in 60–500 Hz ≥ 0.5 of energy
function voiced(f) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }), b = r.stdout;
  const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), N = 1024, fr = [];
  for (let i = 0; i + N <= x.length; i += 512) { let e = 0; for (let j = 0; j < N; j++) e += x[i + j] * x[i + j]; fr.push([i, e]); }
  const pk = Math.max(...fr.map(q => q[1])); let n = 0, v = 0; const f0 = [];
  for (const [i, e] of fr) { if (e < pk * 0.01) continue; n++; let best = 0, bk = 0;
    for (let k = 32; k <= 266; k++) { let c = 0; for (let j = 0; j + k < N; j++) c += x[i + j] * x[i + j + k]; if (c > best) { best = c; bk = k; } }
    if (best >= 0.5 * e) { v++; f0.push(16000 / bk); } }
  f0.sort((p, q) => p - q);
  return { pct: n ? Math.round(100 * v / n) : 0, f0: f0.length ? Math.round(f0[f0.length >> 1]) : 0 };
}

ff(['-ss', from, '-t', String(len), '-i', vid, '-vf', ori === 'h' ? 'scale=1280:720' : 'scale=720:1280', '-an', '-c:v', 'libx264', '-crf', '24', '-preset', 'veryfast', 'pic.mp4']);
const segs = [];
const label = (i, t) => { writeFileSync(join(W, `l${i}.txt`), t); return `drawtext=fontfile=f.ttf:textfile=l${i}.txt:x=40:y=40:fontsize=36:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=14`; };
if (now) { ff(['-ss', from, '-t', String(len), '-i', vid, '-vf', `${ori === 'h' ? 'scale=1280:720' : 'scale=720:1280'},${label(0, `0) ${now}`)}`, '-c:v', 'libx264', '-crf', '24', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', 's0.mp4']); segs.push('s0.mp4'); }
cands.forEach((c, k) => {
  const n = k + 1, [lab, f] = c.includes('=') ? c.split('=') : [basename(c), c], ev = events(f);
  const best = whole ? { a: ev[0].a, b: ev[ev.length - 1].b } : ev.reduce((p, q) => (q.en > p.en ? q : p)), s = Math.max(0, best.a - .03), d = Math.min(MAX, best.b - s + .05);
  ff(['-i', resolve(f), '-af', `atrim=${s}:${s + d},asetpts=N/SR/TB,afade=t=out:st=${Math.max(0, d - .25).toFixed(3)}:d=0.25,loudnorm=I=-20:TP=-2`, '-ar', '48000', `c${n}.wav`]);
  const m = ratchet(join(W, `c${n}.wav`)), vo = voiced(join(W, `c${n}.wav`));
  console.log(`${n}) ${lab}: 소리 ${ev.length}번 (${ev.map(e => `${e.a.toFixed(2)}–${e.b.toFixed(2)}`).join(' ')}) → ${best.a.toFixed(2)}–${best.b.toFixed(2)} 하나, ${d.toFixed(2)}s · 딸깍 ${m.clicks}·0.5초 최대 ${m.dense}${m.ratchet_n ? ' · 고른 딸깍 ' + m.ratchet_n : ''} · 목소리 ${vo.pct}%${vo.f0 ? ' ' + vo.f0 + 'Hz' : ''}`);
  const ms = Math.round(lead * 1000);
  ff(['-i', 'pic.mp4', '-i', `c${n}.wav`, '-filter_complex', `[1:a]adelay=${ms}|${ms},apad=whole_dur=${len},aformat=channel_layouts=stereo[a];[0:v]${label(n, `${n}) ${lab}`)}[v]`, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '24', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k', '-t', String(len), `s${n}.mp4`]);
  segs.push(`s${n}.mp4`);
});
writeFileSync(join(W, 'list.txt'), segs.map(s => `file '${s}'`).join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', resolve(out)]);
console.log('→ ' + resolve(out));
