// One review video of a sound pilot: each pilot window of the film twice — first as heard with the narration, then sound only (music +
// effects) — labelled, with the film's own timecode burned in so a remark can name the second. 관리자 2026-12-08 「kingdom」 #203/#204
// "제작 공정 자체를 먼저 손본 뒤 검토를 해줘봐" → pilot 2–3 scenes, the owner listens, OK, then the rest (pipeline/tasks/sound.md).
//   node motion/films/pilot-reel.mjs <film> [--plan sound/plan-score.v3.json] [--ori h|v] [--pad 2]
// Windows and labels come from the plan: pilot.windows { A: [from, to], … } and pilot.labels { A: "…" }.
// Needs motion/out/<film>-<ori>-narr.mp4 and -sound.mp4 (sound.mjs <film> <ori>). → motion/out/<film>-pilot-<ori>.mp4
// Upload like any review copy: motion/youtube/studio-review.js → yt-api.mjs privacy unlisted <id>.
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out'), args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? args.splice(i, 2)[1] : d; };
const map = args.includes('--map') && args.splice(args.indexOf('--map'), 1);
const planRel = opt('plan', 'sound/plan-score.v3.json'), ori = opt('ori', 'h'), pad = +opt('pad', 2), [film] = args;
if (!film) { console.error('usage: pilot-reel.mjs <film> [--plan sound/plan-score.v3.json] [--ori h|v] [--pad 2] [--map]'); process.exit(2); }
const plan = JSON.parse(readFileSync(join(HERE, film, planRel), 'utf8')), P = plan.pilot;
if (!P?.windows) { console.error(`${planRel}: pilot.windows 없음`); process.exit(1); }
const src = k => join(OUT, `${film}-${ori}-${k}.mp4`);
for (const k of ['narr', 'sound']) if (!existsSync(src(k))) { console.error(`${src(k)} 없음 — sound.mjs ${film} ${ori}`); process.exit(1); }
const [W, H] = ori === 'h' ? [1920, 1080] : [1080, 1920], font = 'C\\:/Windows/Fonts/malgun.ttf', fs2 = Math.round(H / 34);
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/%/g, '\\%').replace(/,/g, '\\,');
const tmp = mkdtempSync(join(tmpdir(), 'pilot-')), parts = [], t0 = Date.now();
const C = JSON.parse(readFileSync(join(HERE, film, 'sound', 'cues.json'), 'utf8')), byId = new Map(plan.cues.map(c => [c.id, c]));
const uses = {}; for (const x of C.sfx) uses[x.file] = (uses[x.file] || 0) + 1;
const fromOf = f => { const m = f.match(/films\/([\w-]+)\//); return f.includes('motion/pilot/') ? '첫 영상 소리' : m && m[1] !== film ? `「${({ messiah: "메시아", christ: "그리스도", silence400: "침묵의 400년" })[m[1]] || m[1]}」 소리` : '새로 만든 소리'; };
const cut = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
let tf = 0; const txt = (t) => { const f = join(tmp, `t${tf++}.txt`); writeFileSync(f, t); return f.replace(/\\/g, '/').replace(/:/g, '\\:'); };
function mapText(s, e, y0, fz, row, tag) {
  const out = [], dt = (t, y, a, b, col) => out.push(`drawtext=fontfile='${font}':textfile='${txt(t)}':fontsize=${fz}:fontcolor=${col}:x=${Math.round(fz * .8)}:y=${y}:enable='between(t+${s},${a},${b})'`);
  for (const m of C.music) { const a = m.at, b = m.at + (m.len || 0); if (b < s || a > e) continue; const p = byId.get(m.id) || {};
    const what = p.reuse ? `${p.family || ''} (${p.reuse.cue}의 녹음 다시)` : `${p.family || ''} — ${p.role || p.does || ''}`;
    dt(cut(`음악 ${m.id}${m.layer ? ' (겹침)' : ''} · ${what}`, 72), y0 + (m.layer ? row : 0), a, b, m.layer ? '0xc9b98f' : '0xf0d9a0'); }
  let last = [-1, -1];
  for (const x of C.sfx) { const a = x.at, b = x.at + Math.max(1.8, x.len || 0); if (b < s || a > e) continue;
    const r = last[0] <= a ? 0 : 1; last[r] = b;
    dt(cut(`효과음 · ${x.ko || x.what} · ${fromOf(x.file)}${uses[x.file] > 1 ? ` (이 영화에서 ${uses[x.file]}번)` : ''}`, 72), y0 + row * (2 + r), a, b, '0x9fd3e0'); }
  return out.join(',') + ','; }
try {
  for (const [id, [a, b]] of Object.entries(P.windows)) for (const k of ['narr', 'sound']) {
    const s = Math.max(0, a - pad), e = b + pad, d = +(e - s).toFixed(2), f = join(tmp, `${id}-${k}.mp4`);
    const label = `${id} · ${P.labels?.[id] || ''}  —  ${k === 'narr' ? '해설과 함께' : '해설 없이 (음악 · 효과음만)'}`;
    const tc = `%{eif\\:floor((t+${s})/60)\\:d\\:2}\\:%{eif\\:mod(floor(t+${s})\\,60)\\:d\\:2}`;
    // the picture shrinks under a label band so the label never covers the film's own top line (chapter title) or captions
    // --map: a band under the picture says what is playing — the music cue (its plan words) and each effect (its label, where it came from)
    const band = Math.round(H / 15 / 2) * 2, fs3 = Math.round(H / 42), row = Math.round(fs3 * 1.35), low = map ? Math.round((row * 4 + fs3 * .6) / 2) * 2 : 0;
    const ph = H - band - low, pw = Math.round(ph * W / H / 2) * 2;
    const vf = `scale=${pw}:${ph}:flags=lanczos,setsar=1,pad=${W}:${H}:(ow-iw)/2:${band}:color=0x0b0b0d,` + (map ? mapText(s, e, H - low + Math.round(fs3 * .3), fs3, row, id + k) : '') +
      `drawtext=fontfile='${font}':text='${esc(label)}':fontsize=${fs2}:fontcolor=0xe8e2d4:x=${Math.round(fs2 * .8)}:y=(${band}-text_h)/2,` +
      `drawtext=fontfile='${font}':text='${tc}':fontsize=${fs2}:fontcolor=0xe8e2d4:x=w-text_w-${Math.round(fs2 * .8)}:y=(${band}-text_h)/2,format=yuv420p`;
    const gf = join(tmp, `${id}-${k}.vf`); writeFileSync(gf, vf);
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(s), '-t', String(d), '-i', src(k), '-/vf', gf,
      '-af', `afade=t=in:d=0.3,afade=t=out:st=${(d - .5).toFixed(2)}:d=0.5`, '-r', '30', '-c:v', 'libx264', '-preset', 'faster', '-crf', '20',
      '-g', '60', '-bf', '0', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', f], { stdio: 'inherit' });
    if (r.status) throw new Error(`ffmpeg ${id}-${k} failed`);
    parts.push(f); console.log(`${id} ${k}: ${s}–${e} s`);
  }
  const list = join(tmp, 'list.txt'); writeFileSync(list, parts.map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
  const dst = join(OUT, `${film}-pilot-${ori}${map ? '-map' : ''}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', '-metadata', 'comment=osb-review-pilot', dst]);
  const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', dst], { encoding: 'utf8' }));
  console.log(`→ ${dst}  ${(+p.format.duration).toFixed(1)} s · ${(p.format.size / 2 ** 20).toFixed(0)} MB · ${((Date.now() - t0) / 60000).toFixed(1)} min`);
} finally { rmSync(tmp, { recursive: true, force: true }); }
