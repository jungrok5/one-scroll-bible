#!/usr/bin/env node
// render-diff.mjs — what changed between two renders/mixes of a film, start to end, picture and sound.
//   node motion/films/render-diff.mjs <old.mp4> <new.mp4> [--step 0.5] [--expect "105-111,528-533"] [--pic 2] [--snd -40] [--json out.json]
// Picture: every <step> s both videos are decoded to a 256×144 (or 144×256) grey frame; the worst 8×8 block's mean |old − new| (0–255)
// above the bar counts as a change (a whole-frame mean missed a changed subtitle line — 「kingdom」 2026-12-15 N106/K03/E1). Sound: the same <step> windows, mono 16 kHz; the level of (old − new) relative to the old window's level (dB) above
// --snd (default −12 dB), or the window's level moved more than --lvl dB (default 0.5), counts as a change. Below that is the mix's own
// wobble: the final loudnorm and the AAC encoder make every sample after a changed line differ a little (「kingdom」 2026-12-15: −17 to
// −30 dB residue all film long after N106, level change median 0.009 dB, 99 % 0.06 dB — inaudible). Changed samples are joined into ranges and split into EXPECTED (inside an --expect range) and UNEXPECTED.
// Both files must be on the same clock (same film, same length); a length difference is reported first.
// Why: 관리자 2026-12-14 「kingdom」 — "작업 끝나면 검수한번해봐 지난번처럼 잘 해놓은 부분들까지 의도치않게 수정되고 그러진 않았는지"
// (rules nothing-changed-silently · ask-again-when-risky). A round's report needs a full-length "요청 외에 바뀐 것" list, measured.
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? args.splice(i, 2)[1] : d; };
const STEP = +opt('step', 0.5), PIC = +opt('pic', 2), SND = +opt('snd', -12), LVL = +opt('lvl', 0.5), JSONOUT = opt('json', null);
const EXP = (opt('expect', '') || '').split(',').filter(Boolean).map(r => r.split('-').map(Number));
const [A, B] = args;
if (!A || !B) { console.error('usage: render-diff.mjs <old.mp4> <new.mp4> [--step 0.5] [--expect "a-b,…"] [--pic 2] [--snd -40] [--json f]'); process.exit(1); }

const probe = f => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', f], { encoding: 'utf8' }));
const pa = probe(A), pb = probe(B), da = +pa.format.duration, db = +pb.format.duration, D = Math.min(da, db);
const portrait = pa.streams[0].height > pa.streams[0].width, FW = portrait ? 144 : 256, FH = portrait ? 256 : 144, FS = FW * FH, BK = 8;

// read a whole ffmpeg raw stream into one Buffer
const raw = (f, a) => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-v', 'error', '-i', f, ...a, '-'], { stdio: ['ignore', 'pipe', 'inherit'] }), ch = [];
  p.stdout.on('data', c => ch.push(c)); p.on('close', c => c === 0 ? ok(Buffer.concat(ch)) : no(new Error('ffmpeg ' + c))); });
const vid = f => raw(f, ['-t', String(D), '-vf', `fps=1/${STEP}:round=near,scale=${FW}:${FH}:flags=area,format=gray`, '-f', 'rawvideo']);
const aud = f => raw(f, ['-t', String(D), '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le']);

const [va, vb, aa, ab] = await Promise.all([vid(A), vid(B), aud(A), aud(B)]);
const n = Math.floor(Math.min(va.length, vb.length) / FS), pic = [];
for (let i = 0; i < n; i++) { let worst = 0; const o = i * FS;
  for (let by = 0; by + BK <= FH; by += BK) for (let bx = 0; bx + BK <= FW; bx += BK) { let s = 0;
    for (let y = by; y < by + BK; y++) for (let x = bx; x < bx + BK; x++) s += Math.abs(va[o + y * FW + x] - vb[o + y * FW + x]);
    if (s > worst) worst = s; }
  pic.push(+(worst / (BK * BK)).toFixed(2)); }
const W = Math.round(16000 * STEP), m = Math.floor(Math.min(aa.length, ab.length) / 2 / W), snd = [];
const lvl = [];
for (let i = 0; i < m; i++) { let e = 0, d = 0, f = 0; for (let k = 0; k < W; k++) { const o = aa.readInt16LE((i * W + k) * 2), x = ab.readInt16LE((i * W + k) * 2); e += o * o; f += x * x; d += (o - x) ** 2; }
  snd.push(d === 0 ? -120 : e === 0 ? 0 : +(10 * Math.log10(d / e)).toFixed(1)); lvl.push(e < 1e3 * W || f < 1e3 * W ? 0 : +(10 * Math.log10(f / e)).toFixed(2)); }

// encoder noise: two encodes of the same picture differ a little everywhere (1440p copy vs narr mp4: median ~1–2, max 4.4/255) — the
// picture bar is the larger of --pic and 2.5 × the median difference + 1, so a different encode does not light up the whole film
const srt = [...pic].sort((x, y) => x - y), q = f => srt[Math.min(srt.length - 1, Math.floor(f * srt.length))] ?? 0, PICBAR = Math.max(PIC, +(2.5 * q(.5) + 1).toFixed(2));
const t = i => +(i * STEP).toFixed(2), inExp = (a, b) => EXP.some(([x, y]) => a >= x - STEP && b <= y + STEP);
const ranges = (vals, bad, what) => { const out = []; let cur = null;
  vals.forEach((v, i) => { if (bad(v)) { if (cur && i - cur.last <= 2) { cur.last = i; cur.max = Math.max(cur.max, v); } else { cur && out.push(cur); cur = { first: i, last: i, max: v }; } } });
  cur && out.push(cur);
  return out.map(r => ({ what, from: t(r.first), to: t(r.last + 1), max: r.max, expected: inExp(t(r.first), t(r.last + 1)) })); };
const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const P = ranges(pic, v => v > PICBAR, 'picture'), S = ranges(snd.map((v, i) => v > SND || Math.abs(lvl[i]) > LVL ? Math.max(v, Math.abs(lvl[i])) : -120), v => v > -120, 'sound'), all = [...P, ...S].sort((x, y) => x.from - y.from);

console.log(`${A}\n→ ${B}\n길이 ${da.toFixed(2)} → ${db.toFixed(2)} s${Math.abs(da - db) > 0.05 ? '  ⚠ 길이가 다르다 — 시계가 밀렸으면 그 뒤는 전부 다르게 나온다' : ''} · ${STEP} s마다 그림 ${n}장 · 소리 ${m}칸`);
console.log(`그림 차이 중앙값 ${q(.5)} · 95% ${q(.95)} · 최대 ${srt[srt.length - 1]} /255 → 기준 ${PICBAR}`);
const show = (title, xs) => { console.log(`\n${title} ${xs.length}곳`); for (const r of xs) console.log(`  ${r.what === 'picture' ? '그림' : '소리'} ${fmt(r.from)}–${fmt(r.to)} (${r.from}–${r.to} s) 최대 ${r.max}${r.what === 'picture' ? '/255' : ' dB'}`); };
show('의도한 곳(--expect) 안의 차이', all.filter(r => r.expected));
show('⚠ 의도 밖의 차이', all.filter(r => !r.expected));
if (JSONOUT) writeFileSync(JSONOUT, JSON.stringify({ old: A, new: B, step: STEP, pic_thresh: PICBAR, snd_thresh: SND, expect: EXP, dur: [da, db], ranges: all }, null, 1) + '\n');
