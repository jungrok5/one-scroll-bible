// Record motion/index.html to MP4, frame by frame (deterministic: every frame is seek(t) + screenshot).
//   node motion/render.mjs h            → motion/out/one-scroll-bible-h.mp4 (1920×1080)
//   node motion/render.mjs v            → motion/out/one-scroll-bible-v.mp4 (1080×1920)
//   node motion/render.mjs h --stills 3,20,95   → PNG stills at those seconds (for checking)
//   node motion/render.mjs v --page films/<film>/film.html --stateless auto   → does each frame draw the same after any other frame?
//   node motion/render.mjs h --page pilot/cross.html   → motion/out/cross-h.mp4 (any page exposing seek/DURATION/__ready);
//        a sibling sound file (pilot/cross.wav) is muxed in automatically
// Options: --fps 30 --workers 4 --from 0 --to <sec>
// Needs: Playwright (Chromium) + ffmpeg, and the Noto Sans KR / Noto Serif KR fonts installed locally
// (the Google Fonts link is blocked while recording so the output never depends on the network).
import { createRequire } from 'node:module';
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { freemem } from 'node:os';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(join(execSync('npm root -g').toString().trim(), 'playwright'))); }

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const ori = args[0] === 'v' ? 'v' : 'h';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? args[i + 1] : d; };
const fps = +opt('fps', 30), want = +opt('workers', 4);
// each worker is a Chrome page drawing 1440p — with too little free memory Windows killed the whole render (「kingdom」 2026-12-17,
// 6 workers). Cap by free memory (~3 GB a worker) and say so; --workers still sets the most.
const workers = Math.max(1, Math.min(want, Math.floor(freemem() / 3e9)));
if (workers < want) console.log(`메모리 여유 ${(freemem() / 1e9).toFixed(1)} GB — workers ${want} → ${workers}`);
const cap = opt('cap', 'canvas');   // canvas: read the scene's canvas in the same task as the draw (pixel-identical to a screenshot, ~3× faster); shot: page screenshot
// Output is the upload format itself (assemble.py joins clips as they are — no second encode): closed GOP, a keyframe every
// 2 s, no B-frames (video sites re-encode in keyframe chunks; open GOPs made scene starts jump on some phones).
//   x264 (default): H.264 faster, CRF 18, ≤ 12 Mbps — YouTube's recommended range; measured on the busiest scene: 39.6 dB,
//                   half the CPU of x265 (the old 3.6 Mbps HEVC cap, chosen for a 400 MB transfer limit, held it to 36 dB)
//   x265: HEVC fast, CRF 20, ≤ 3.6 Mbps (smaller files)        x264master: the old H.264 master (medium, CRF 18, open GOP)
const venc = opt('venc', 'x264');
const VENC = {
  x264: ['-c:v', 'libx264', '-preset', 'faster', '-crf', '18', '-maxrate', '12M', '-bufsize', '24M', '-g', '60', '-keyint_min', '60', '-sc_threshold', '0', '-bf', '0', '-metadata', 'comment=osb-upload'],
  x265: ['-c:v', 'libx265', '-preset', 'fast', '-x265-params', 'crf=20:bframes=0:open-gop=0:keyint=60:min-keyint=60:vbv-maxrate=3600:vbv-bufsize=7200:log-level=error', '-tag:v', 'hvc1', '-metadata', 'comment=osb-upload'],
  x264master: ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18'],
}[venc];
if (!VENC) { console.error('unknown --venc', venc); process.exit(1); }
// A scene can cache its most expensive, language-independent layer (creation's WebGL cosmos: 0.6 s a frame on a CPU):
// the page exposes __glFrame() (that layer as a PNG) and __prepare(t) (load the cached frame before seek). The cache
// lives in out/glcache/<scene>-<h|v>-<hash of the scene file>/ and is built automatically the first time (--glcache off|auto|build).
const glmode = opt('glcache', 'auto');
const [W, H] = ori === 'h' ? [1920, 1080] : [1080, 1920];
const out = join(here, 'out'); mkdirSync(out, { recursive: true });
const pageRel = opt('page', 'index.html');
const lang = opt('lang', 'ko');
const name = (pageRel === 'index.html' ? 'one-scroll-bible' : pageRel.replace(/^.*\//, '').replace(/\.html$/, '')) + (lang === 'ko' ? '' : '-' + lang);
let url = pathToFileURL(join(here, pageRel)).href + `?render=1&o=${ori}` + (lang === 'ko' ? '' : `&lang=${lang}`) + (process.env.RENDER_QUERY ? '&' + process.env.RENDER_QUERY : '');   // e.g. RENDER_QUERY=clean=1 (a page may hide its captions — thumbnail frames)
const pageSrc = readFileSync(join(here, pageRel), 'utf8');
const glAble = glmode !== 'off' && /__glFrame/.test(pageSrc);
let glDir = null, glReady = false;   // set after the probe page: the scene may name its own cache key (__glFrame.key)
const wav = join(here, pageRel.replace(/\.html$/, '.wav'));

// The Google Fonts stylesheet is answered from local files instead of the network when motion/out/fonts/ has them
// (NotoSerifKR.ttf / NotoSansKR.ttf, the variable fonts from github.com/google/fonts). Without this, a machine that has no
// Noto Serif KR installed silently draws the film in its default serif (Windows: Batang, faux bold) — that is what happened
// to 「침묵의 400년」 up to 2026-10-31. With neither the files nor an installed font, the render stops.
const FONT_DIR = join(here, 'out', 'fonts');
const LOCAL_FONTS = [['Noto Serif KR', 'NotoSerifKR.ttf'], ['Noto Sans KR', 'NotoSansKR.ttf']].filter(([, f]) => existsSync(join(FONT_DIR, f)));
const FONT_CSS = LOCAL_FONTS.map(([fam, f]) => `@font-face{font-family:'${fam}';src:url('${pathToFileURL(join(FONT_DIR, f)).href}');font-weight:100 900;}`).join('\n');
async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.route(/fonts\.googleapis\.com/, r => FONT_CSS ? r.fulfill({ status: 200, contentType: 'text/css', body: FONT_CSS }) : r.abort());
  await page.route(/fonts\.gstatic\.com/, r => r.abort());
  // a script error (2026-12-11: a '//' note dropped into the middle of a code line commented out its end) leaves __ready unset and
  // the render used to wait 3 min and say only "Timeout" — now the first page error stops it at once and says what it is
  let perr = null, fail = null; const failed = new Promise((_, rej) => { fail = rej; }); failed.catch(() => {});
  page.on('pageerror', e => { if (!perr) { perr = e; fail(new Error('page error: ' + e.message)); } });
  await page.goto(url);
  await Promise.race([page.waitForFunction(() => window.__ready === true, null, { timeout: 180000, polling: 500 }), failed]);   // heavy scene builds (fresco plates, pastel) can take > 30 s per worker
  // load every weight before the first frame is drawn (a canvas does not wait for a font)
  const fonts = await page.evaluate(async () => { const want = ["400 40px 'Noto Serif KR'", "600 40px 'Noto Serif KR'", "900 40px 'Noto Serif KR'", "300 40px 'Noto Sans KR'", "400 40px 'Noto Sans KR'", "700 40px 'Noto Sans KR'"];
    await Promise.all(want.map(f => document.fonts.load(f, '가나다 ABC 123')));
    // document.fonts.check() is true for a family nobody declared, so compare against a font that cannot exist
    const c = document.createElement('canvas').getContext('2d'), w = f => { c.font = f; return c.measureText('하나님이 말씀하셨습니다').width; };
    return [w("600 40px 'Noto Serif KR'") !== w("600 40px 'NoSuchFont-osb'")];
  });
  if (!fonts[0]) throw new Error("Noto Serif KR is not available — put NotoSerifKR.ttf in motion/out/fonts/ (see the comment above openPage)");
  return page;
}

// WebGL scenes (creation's cosmos, cinematic-3d shots): ANGLE on Direct3D 11 = the GPU on Windows (without it headless Chromium
// draws WebGL on the CPU in SwiftShader — 「메시아」 partRise 9 s took 8 min); elsewhere the flag is ignored and SwiftShader is the fallback
const launch = () => chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text', '--allow-file-access-from-files', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--enable-gpu-rasterization', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
const browser = await launch();
const probe = await openPage(browser);
const DUR = await probe.evaluate(() => window.DURATION);
if (glAble) {
  const key = (await probe.evaluate(() => window.__glFrame && window.__glFrame.key || null)) || createHash('sha1').update(pageSrc).digest('hex').slice(0, 8);
  glDir = join(out, 'glcache', `${pageRel.replace(/^.*\//, '').replace(/\.html$/, '')}-${ori}-${key}`); glReady = existsSync(join(glDir, 'done'));
  if (glReady && glmode !== 'build') url += '&glcache=' + encodeURIComponent(pathToFileURL(glDir).href + '/');
}
await probe.close();

if (glAble && !glReady) {   // build the scene's cached layer first (all frames at the 30 fps grid), then use it
  const n = Math.round(DUR * fps), per = Math.ceil(n / workers); mkdirSync(glDir, { recursive: true });
  console.log(`building ${glDir.replace(/^.*\//, '')}: ${n} frames (once per orientation; every language reuses it)`);
  let done = 0;
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const a = w * per, b = Math.min(n, a + per); const page = await openPage(browser);
    for (let f = a; f < b; f++) {
      const file = join(glDir, String(f).padStart(5, '0') + '.png'); if (existsSync(file)) { done++; continue; }
      const d = await page.evaluate(f => { window.seek(f / 30); return window.__glFrame(); }, f);
      if (d) writeFileSync(file, Buffer.from(d.split(',')[1], 'base64'));
      if (++done % 100 === 0) console.log(`  ${done}/${n}`);
    }
    await page.close();
  }));
  writeFileSync(join(glDir, 'done'), new Date().toISOString());
  if (glmode === 'build') { await browser.close(); process.exit(0); }
  url += '&glcache=' + encodeURIComponent(pathToFileURL(glDir).href + '/');
}

const stills = opt('stills');
if (stills) {
  const page = await openPage(browser);
  for (const t of stills.split(',').map(Number)) {
    await page.evaluate(async t => { if (window.__prepare) await window.__prepare(t); window.seek(t); }, t);
    const f = join(out, `still-${name}-${ori}-${String(t).replace('.', '_')}.png`);
    await page.screenshot({ path: f }); console.log(f);
  }
  await browser.close(); process.exit(0);
}

// --stateless <t,t,…|auto>: a frame must look the same whatever was drawn before it — render workers start anywhere, rerender
// splices, stills and previews all assume it. For each t it draws t after the frame before (as in a render), then after the frame 5 s
// earlier and after one far away (another shot, another camera), and compares 24-cell-wide luminance. auto = the middle and the start of every shot in
// out/<film>-shots-sync.json. (「kingdom」 #236, 2026-12-11: galilee computed the sun's view direction from the PREVIOUS render's
// camera matrix — the lake glare was bright in a sequence, dim after another scene, and dropped in one frame at 0:17.)
const sless = opt('stateless');
if (sless) {
  let ts;
  if (sless === 'auto') { const film = pageRel.replace(/^films\/([^/]+)\/.*$/, '$1'), sf = join(out, `${film}-shots-sync.json`);
    if (!existsSync(sf)) { console.error(`no ${sf} — run shot-sync first or give times`); process.exit(2); }
    ts = JSON.parse(readFileSync(sf, 'utf8')).shots.flatMap(s => [s.from + .5, (s.from + s.to) / 2, s.to - .5]).filter(t => t < DUR); }   // + the end of each shot: a lag that grows through a shot (「kingdom」 pastel 2026-12-12: clean at the middle, Δ40 near the end)
  else ts = sless.split(',').map(Number);
  const page = await openPage(browser), N = 24;
  const grab = async t => page.evaluate(async ([t, N]) => { if (window.__prepare) await window.__prepare(t); window.seek(t);
    const c = document.querySelector('canvas'), s = document.createElement('canvas'); s.width = N; s.height = Math.round(N * c.height / c.width);
    const x = s.getContext('2d'); x.drawImage(c, 0, 0, s.width, s.height); const d = x.getImageData(0, 0, s.width, s.height).data, L = [];
    for (let i = 0; i < d.length; i += 4) L.push(.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]); return L; }, [t, N]);
  let bad = 0;
  for (const t of ts) {
    await grab(t - 1 / fps); const a = await grab(t);
    let worst = 0, at = 0;
    // before it: 5 s earlier (most often the same module, another shot and camera — what the galilee bug needed) and far away
    for (const p of [Math.max(0, t - 5), (t + DUR / 2) % DUR]) { await grab(p); const b = await grab(t);
      a.forEach((v, i) => { const d = Math.abs(v - b[i]); if (d > worst) { worst = d; at = i; } }); }
    const flag = worst > 6; if (flag) bad++;
    console.log(`${flag ? '✗' : '✓'} ${t.toFixed(2)}s  worst cell Δ${worst.toFixed(1)}` + (flag ? `  (cell ${at % N},${(at / N) | 0} of ${N}×${a.length / N}) — this frame depends on what was drawn before it` : ''));
  }
  await browser.close();
  console.log(bad ? `✗ ${bad}/${ts.length} frames depend on the previous draw — look for state kept between draws (a camera matrix read before updateMatrixWorld, a cache key, a lazily set uniform)` : `✓ ${ts.length} frames: each draws the same after any other frame`);
  process.exit(bad ? 1 : 0);
}

const t0 = +opt('from', 0), t1 = Math.min(DUR, +opt('to', DUR));
const total = Math.round((t1 - t0) * fps);
console.log(`${ori}: ${W}×${H}, ${(t1 - t0).toFixed(1)}s, ${total} frames, ${workers} workers`);
// worker segments start on the 2-second keyframe grid (whole GOPs of 2 × fps frames): each segment's keyframes count from its own
// first frame, so a boundary off the grid put every later key off it (「kingdom」 2026-12-11: keys at 337.667 … — rerender.mjs could not
// splice there and refused, squashed frames). With whole-GOP segments every key of a full render sits on the grid.
// Chromium's GPU process keeps the textures of every scene it has drawn: one browser for the whole 21-min 「kingdom」 grew 3.5 → 14 GB
// with 2 workers (2026-12-22; 4 and 6 workers were stopped for low memory). So the film is cut into short segments (--chunk frames,
// default 3000), `workers` at a time, each in its own browser that closes when the segment is done.
const GOPF = 2 * fps, per = Math.ceil(Math.min(total / workers, +opt('chunk', 3000)) / GOPF) * GOPF, nseg = Math.ceil(total / per);
await browser.close();   // the probe's
let done = 0;
// the worker segments and the concat list are this run's intermediates (the result is <name>-<ori>.mp4; a re-run renders them anew) —
// removed on any exit, a failed render too (2026-12-17: seg-film-en-h-0…5.mp4 were left in motion/out by a render that stopped)
const segPath = w => join(out, `seg-${name}-${ori}-${w}.mp4`), list = join(out, `list-${name}-${ori}.txt`);
process.on('exit', () => { for (const f of [...Array.from({ length: nseg }, (_, w) => segPath(w)), list]) try { rmSync(f, { force: true }); } catch {} });
const renderSeg = async w => {
  const a = w * per, b = Math.min(total, a + per), browser = await launch();
  const seg = segPath(w);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    ...VENC, '-pix_fmt', 'yuv420p', '-r', String(fps), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  const page = await openPage(browser);
  for (let f = a; f < b; f++) {
    let buf;
    if (cap === 'canvas') buf = Buffer.from((await page.evaluate(async t => { if (window.__prepare) await window.__prepare(t); window.seek(t); return document.querySelector('canvas').toDataURL('image/jpeg', .95); }, t0 + f / fps)).split(',')[1], 'base64');
    else { await page.evaluate(async t => { if (window.__prepare) await window.__prepare(t); window.seek(t); }, t0 + f / fps); buf = await page.screenshot({ type: 'jpeg', quality: 95 }); }
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (++done % 300 === 0) console.log(`  ${done}/${total}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  return seg;
};
const segs = []; let next = 0;
await Promise.all(Array.from({ length: Math.min(workers, nseg) }, async () => { while (next < nseg) { const w = next++; segs[w] = await renderSeg(w); } }));

writeFileSync(list, segs.filter(Boolean).map(s => `file '${s}'`).join('\n'));
const final = join(out, `${name}-${ori}.mp4`);
const audioIn = existsSync(wav) ? `-i "${wav}" -map 0:v -map 1:a -c:a aac -b:a 192k -shortest` : '';
const tag = venc === 'x264master' ? '' : '-metadata comment=osb-upload';   // marks the upload format for assemble.py (the concat mux drops the segments' tags)
execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i "${list}" ${audioIn} -c:v copy ${tag} -movflags +faststart "${final}"`);
segs.filter(Boolean).forEach(s => rmSync(s)); rmSync(list);
console.log('→', final);
