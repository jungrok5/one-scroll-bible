// render.mjs — the 「그만하고 싶은가요」 music video picture, part by part (S1–S6 = mv/film.json scenes), joined to the whole song.
//   node motion/films/love/mv/render.mjs h|v                  → render the parts that are missing or older than their sources, then join
//                                                              all six → motion/out/love-song/<h|v>-r01.mp4 (picture only, 30 fps,
//                                                              6299 frames = the 30 fps grid's nearest to the song's 209.96 s)
//   node motion/films/love/mv/render.mjs h S2 S3              → re-render S2 and S3 (always), then join
//   node motion/films/love/mv/render.mjs v --preview S2       → render S2 and write motion/out/love-song/preview-v-S2.mp4 with the song's
//                                                              audio for that range (for listening against the lyrics); no join
//   --stills 3,12 (with one part)                             → still PNGs of that part at local seconds (parts/out/still-…), no video
//   --workers 4
//   --ver en                                                  → another sung version's clock (sound/theme/versions/en/clock.json, clock.js): the same picture
//                                                              re-timed, joined to motion/out/love-song/<h|v>-r01-en.mp4; the original's files stay
// Parts render through motion-skills canvas-film scripts/render.mjs (Playwright + ffmpeg) with a work root of
// motion/out/love-song/parts/ (so nothing is written next to the sources). A part whose page is missing renders as an empty
// black gate in the theatre, so the join always works. build.mjs then burns in the lyrics (motion/films/song/build.mjs love).
// $MOTION_SKILLS = the motion-skills checkout (default C:/Project/motion-skills); $FONTS_DIR default motion/out/fonts.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import './clock.js';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../../../..');
const FILM = JSON.parse(readFileSync(join(HERE, 'film.json'), 'utf8'));
const SKILL = process.env.MOTION_SKILLS || 'C:/Project/motion-skills';
const RENDER = join(SKILL, 'canvas-film/scripts/render.mjs');
const FPS = 30, args = process.argv.slice(2), ori = args[0], VER = args.includes('--ver') ? args[args.indexOf('--ver') + 1] : null;
const VD = VER && join(ROOT, 'motion/films/love/sound/theme/versions', VER), CLOCK = VD && JSON.parse(readFileSync(join(VD, 'clock.json'), 'utf8'));
const OUT = join(ROOT, 'motion/out/love-song'), WORK = join(OUT, VER ? `parts-${VER}` : 'parts');
if (CLOCK) { const { toNew } = SongClock(CLOCK.pts), at = s => Math.round(toNew(s) * FPS) / FPS;   // parts meet on the frame grid
  for (const s of FILM.scenes) { const a = at(s.t0), b = at(s.t0 + s.dur); Object.assign(s, { o0: s.t0, odur: s.dur, t0: a, dur: +(b - a).toFixed(6) }); } }
const AUDIO = join(ROOT, CLOCK ? JSON.parse(readFileSync(join(VD, 'version.json'), 'utf8')).audio : FILM.song.audio), SONG = CLOCK ? CLOCK.duration : FILM.song.duration;
if (!/^[hv]$/.test(ori || '')) { console.error('usage: node motion/films/love/mv/render.mjs h|v [S1 S2 …] [--preview S2] [--stills t1,t2] [--workers 4]'); process.exit(1); }
const opt = k => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : null; };
const flagVals = new Set(['--preview', '--stills', '--workers', '--ver'].flatMap(f => { const i = args.indexOf(f); return i > 0 ? [args[i + 1]] : []; }));
const named = args.slice(1).filter(a => !a.startsWith('--') && !flagVals.has(a)).map(a => a.toLowerCase());
const preview = opt('preview')?.toLowerCase(), stills = opt('stills'), workers = opt('workers') || '4';
const scene = id => { const s = FILM.scenes.find(x => x.id === id); if (!s) { console.error(`no part ${id} — film.json has ${FILM.scenes.map(x => x.id).join(' ')}`); process.exit(1); } return s; };
[...named, preview].filter(Boolean).forEach(scene);
if (!existsSync(RENDER)) { console.error(`motion-skills renderer not found: ${RENDER} (set MOTION_SKILLS)`); process.exit(1); }

mkdirSync(join(WORK, 'out'), { recursive: true });
copyFileSync(join(HERE, 'film.json'), join(WORK, 'film.json'));   // the renderer reads fonts from <root>/film.json
const env = { ...process.env, FONTS_DIR: process.env.FONTS_DIR || join(ROOT, 'motion/out/fonts') };
const partFile = id => join(WORK, 'out', `${id}-${ori}.mp4`);

// a part with no page yet → an empty-gate stand-in page in the work dir (absolute script URLs)
function pageOf(s) {
  const p = join(HERE, `${s.id}.html`);
  if (existsSync(p) && CLOCK) {   // the same page with absolute script URLs and this version's clock in front
    const q = join(WORK, `${s.id}.html`), html = readFileSync(p, 'utf8').replace(/<script src="([^"]+)"/g, (_, f) => `<script src="${pathToFileURL(join(HERE, f)).href}"`)
      .replace('<script src=', () => `<script>window.MV_CLOCK = ${JSON.stringify({ pts: CLOCK.pts, t0: s.t0, dur: s.dur })};</script>\n<script src="${pathToFileURL(join(HERE, 'clock.js')).href}"></script>\n<script src=`);
    if (!existsSync(q) || readFileSync(q, 'utf8') !== html) writeFileSync(q, html);
    return q;
  }
  if (existsSync(p)) return p;
  const q = join(WORK, `${s.id}.html`), src = f => pathToFileURL(join(HERE, f)).href;
  writeFileSync(q, `<!doctype html><html><head><meta charset="utf-8"></head><body>${['lib.js', 'kit-shadowstage.js', 'frame.js', 'cast.js'].map(f => `<script src="${src(f)}"></script>`).join('')}
<script>Frame.run({ T0: ${s.t0}, dur: ${s.dur} });</script></body></html>`);
  console.log(`${s.id}: no ${s.id}.html yet — an empty gate stands in`);
  return q;
}
const stale = s => { const f = partFile(s.id); if (!existsSync(f)) return true; const t = statSync(f).mtimeMs;
  const page = pageOf(s), deps = [...readFileSync(page, 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1].startsWith('file:') ? fileURLToPath(m[1]) : join(dirname(page), m[1]));
  return [page, ...deps].some(p => statSync(p).mtimeMs > t); };   // the page or any script it loads is newer
function render(s, extra = []) {
  const r = spawnSync(process.execPath, [RENDER, ori, '--root', WORK, '--page', pageOf(s), '--fps', String(FPS), '--workers', workers, ...extra], { stdio: 'inherit', env });
  if (r.status) { console.error(`${s.id} ${ori}: render failed`); process.exit(1); }
}
const ff = a => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { encoding: 'utf8' }); if (r.status) { console.error(r.stderr); process.exit(1); } };
const dur = f => +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim();

if (stills) {
  if (named.length !== 1 && !preview) { console.error('--stills needs exactly one part'); process.exit(1); }
  render(scene(named[0] || preview), ['--stills', stills]); process.exit(0);
}
if (preview) {
  const s = scene(preview); if (stale(s)) render(s); else console.log(`${s.id} ${ori}: up to date`);
  const o = join(OUT, `preview-${ori}-${s.id.toUpperCase()}${VER ? '-' + VER : ''}.mp4`);
  ff(['-i', partFile(s.id), '-ss', String(s.t0), '-t', String(s.dur), '-i', AUDIO, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
    '-af', `afade=t=in:d=0.3,afade=t=out:st=${(s.dur - .8).toFixed(2)}:d=0.8`, '-shortest', '-movflags', '+faststart', o]);
  console.log(`${o}  (${dur(o).toFixed(2)} s, song ${s.t0}–${(s.t0 + s.dur).toFixed(2)})`); process.exit(0);
}
for (const s of FILM.scenes) if (named.includes(s.id) || stale(s)) render(s); else console.log(`${s.id} ${ori}: up to date`);
const list = join(WORK, `concat-${ori}.txt`);
writeFileSync(list, FILM.scenes.map(s => `file '${partFile(s.id).replace(/\\/g, '/')}'`).join('\n') + '\n');
const o = join(OUT, `${ori}-${CLOCK ? CLOCK.work : 'r01'}.mp4`);
ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', o]);
const d = dur(o);
console.log(`${o}  ${d.toFixed(3)} s (song ${SONG} s)`);
if (Math.abs(d - SONG) > 1.5 / FPS) { console.error(`length off by ${(d - SONG).toFixed(3)} s — check the parts' durations against film.json`); process.exit(1); }
