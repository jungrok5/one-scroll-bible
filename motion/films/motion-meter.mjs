// motion-meter.mjs — the animation-principles meter for a film or pilot page (관리자 2026-12-04 motion-skills 검토 제안 승인).
// It reads what the page DRAWS for chosen bodies, frame by frame, and says per body which principles pass or fail, with film times —
// so a pilot is checked before the owner sees it:
//   glide      a figure that moves across the ground without walking legs ("billiard-ball" crowds; a pushed body)
//   slide      the contact foot slides while the body walks (the foot on the ground must stay put)
//   planted    a standing figure's feet drift
//   ease/arcs  speed jumps (no slow-in / slow-out) and kinks on the root and head (lib-principles.js audit)
//   teleport   the body jumps in one frame (inside a shot)
//   blend      a body drawn as two poses at once (a cross-faded pose: ghost layers)
//   pop        a body appears or vanishes in the middle of the frame, inside a shot
//   frozen     a visible body that does not move at all for 3 s or more
//   reach      an action (grip, reach, spread arms …) whose hand travel is too small to read on a phone, and its anticipation
//   node motion/films/motion-meter.mjs films/kingdom/<page>.html [--from s --to s] [--fps 30] [--workers 4] [--ori v|h] [--json out.json] [--strict] [--dump <body id>]
//   (--from/--to are block seconds, as render.mjs; the report prints film times when the page gives t0)
//
// HOW A PAGE OPTS IN (cheap: nothing runs unless the meter asks)
//   1. the page:   window.__principles = { fps: 30, t0: <film seconds at u = 0>, bodies: ['peter', 'jesus', …] }
//   2. the module: where it draws a tracked body, it records it — only when the meter has set window.__probeFrame:
//        const f = window.__probeFrame; if (f) f[id] = { x, y,           // ground point under the body (px, screen)
//          h,                                                            // body height on screen (px)
//          head: [x, y], feet: [[x, y], [x, y]], hands: [[x, y], …],     // as drawn (optional, but feet are needed for glide/slide)
//          walk,                                                         // gait amount 0…1 if the module has one (optional)
//          shot,                                                         // the shot/mode name (cuts are where it changes)
//          act,                                                          // the action this frame belongs to ('grip', 'reach' …) or null
//          layers,                                                       // how many poses of this body are drawn this frame (1)
//          cam: [ox, oy, z] };                                           // the camera: screen = world·z + (ox, oy). With it, motion is
//      measured on the ground (a camera push is not a walking body); without it, in screen px (then a moving camera reads as motion).
//      The meter sets window.__probeFrame = {} before each window.seek(u) and reads it back. A page may instead give its own
//      __principles.track(from, to, fps) → { fps, frames: [{ u, bodies: { id: {…} } }] }.
//   Thresholds are from the principle-pass meter (lib-principles.js, copied from C:/Project/motion-skills/principle-pass) and
//   references/ANIMATION-PRINCIPLES.md there; the glide/slide/reach/blend/pop numbers are ours (below, THRESH).
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
process.removeAllListeners('warning');
const { audit } = await import('./lib-principles.js');

const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(join(execSync('npm root -g').toString().trim(), 'playwright'))); }
const here = dirname(fileURLToPath(import.meta.url)), motion = join(here, '..'), out = join(motion, 'out');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const pageRel = args.find((a, i) => !a.startsWith('--') && !(i && args[i - 1].startsWith('--') && !['--strict'].includes(args[i - 1])));
if (!pageRel) { console.error('usage: node motion/films/motion-meter.mjs films/<film>/<page>.html [--from s --to s] [--fps 30] [--workers 4] [--json out.json] [--strict]'); process.exit(1); }
const ori = opt('ori', 'v'), [W, H] = ori === 'h' ? [1920, 1080] : [1080, 1920], workers = +opt('workers', 4);
const THRESH = {
  moving: .15,      // body heights / s: the root is "moving" above this
  still: .04,       // body heights / s: "standing" below this
  glideWalk: .12,   // gait amount below this while moving = no steps
  slide: .45,       // the contact (slower) foot moves at more than this share of the root's speed while walking = sliding
  run: .3,          // s: shortest glide / slide run reported
  planted: 1.5,     // px drift of a standing figure's feet (stands ≥ 0.7 s, the 0.2 s landing/lift-off at each end excluded)
  teleport: .2,     // body heights in one 60 fps frame
  frozen: 3,        // s with < 1 px of motion anywhere on a visible body (screen px at the current zoom, the camera's own move taken out)
  reachFrame: .03,  // hand travel ≥ 3 % of the frame height …
  reachBody: .25,   // … and ≥ 0.25 body heights, or the action is too small to read on a phone
  edge: .04,        // a body entering/leaving within 4 % of the frame edge is not a pop
};

// the page, as render.mjs loads it (local fonts answer the Google Fonts link; the page must reach __ready)
const FONT_DIR = join(out, 'fonts'), LOCAL_FONTS = [['Noto Serif KR', 'NotoSerifKR.ttf'], ['Noto Sans KR', 'NotoSansKR.ttf']].filter(([, f]) => existsSync(join(FONT_DIR, f)));
const FONT_CSS = LOCAL_FONTS.map(([fam, f]) => `@font-face{font-family:'${fam}';src:url('${pathToFileURL(join(FONT_DIR, f)).href}');font-weight:100 900;}`).join('\n');
const url = pathToFileURL(join(motion, pageRel)).href + `?render=1&o=${ori}`;
if (!existsSync(join(motion, pageRel))) { console.error('no such page: motion/' + pageRel); process.exit(1); }
const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
async function openPage() {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.route(/fonts\.googleapis\.com/, r => FONT_CSS ? r.fulfill({ status: 200, contentType: 'text/css', body: FONT_CSS }) : r.abort());
  await page.route(/fonts\.gstatic\.com/, r => r.abort());
  await page.goto(url); await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  return page;
}
const first = await openPage();
const info = await first.evaluate(() => ({ dur: window.DURATION, P: window.__principles ? { fps: window.__principles.fps, t0: window.__principles.t0, bodies: window.__principles.bodies, own: typeof window.__principles.track === 'function' } : null }));
if (!info.P) { console.error(`${pageRel} does not opt in: set window.__principles = { fps, t0, bodies } and record bodies into window.__probeFrame (see this file's header)`); await browser.close(); process.exit(1); }
const fps = +opt('fps', info.P.fps || 30), t0 = info.P.t0 || 0, from = +opt('from', 0), to = Math.min(info.dur, +opt('to', info.dur)), n = Math.round((to - from) * fps);
console.log(`${pageRel}: ${(to - from).toFixed(1)} s · ${n} frames at ${fps} fps · bodies ${(info.P.bodies || []).join(', ') || '(any recorded)'}${t0 ? ` · film ${(t0 + from).toFixed(1)}–${(t0 + to).toFixed(1)}` : ''}`);

// sample: each worker seeks its own range inside the page (one evaluate per chunk, not per frame)
const per = Math.ceil(n / workers), pages = [first]; for (let w = 1; w < Math.min(workers, n); w++) pages.push(await openPage());
const chunks = await Promise.all(pages.map(async (page, w) => { const a = w * per, b = Math.min(n, a + per), res = [];
  for (let s = a; s < b; s += 60) res.push(...await page.evaluate(([s0, s1, from, fps]) => {
    const P = window.__principles, r = [];
    if (P.track) { const tr = P.track(from + s0 / fps, from + s1 / fps, fps); return tr.frames.map(f => ({ i: Math.round((f.u - from) * fps), b: f.bodies })); }
    for (let i = s0; i < s1; i++) { window.__probeFrame = {}; window.seek(from + i / fps); const f = window.__probeFrame; window.__probeFrame = null;
      r.push({ i, b: JSON.parse(JSON.stringify(f)) }); }
    return r; }, [s, Math.min(b, s + 60), from, fps]));
  return res; }));
await browser.close();
const frames = chunks.flat().sort((a, b) => a.i - b.i);
// camera out: every point back to the world (ground) when the page gives cam; the screen size is kept for readability (reach)
for (const f of frames) for (const s of Object.values(f.b)) { s.sh = s.h; s.shands = s.hands; s.sx = s.x; s.sy = s.y; if (!s.cam) continue; const [ox, oy, z] = s.cam, w = p => p && [(p[0] - ox) / z, (p[1] - oy) / z];
  [s.x, s.y] = w([s.x, s.y]); s.h /= z; s.head = w(s.head); s.feet = s.feet && s.feet.map(w); s.hands = s.hands && s.hands.map(w); }
if (opt('dump', null)) for (const id of String(opt('dump')).split(',')) writeFileSync(join(out, 'motion-meter', 'dump-' + id + '.json'), JSON.stringify(frames.map(f => [f.i, f.b[id] || null])));   // --dump <id>[,<id>…]: the raw track of each body (after the camera is taken out)
const ids = [...new Set(frames.flatMap(f => Object.keys(f.b)))].filter(id => !info.P.bodies || info.P.bodies.includes(id));
const tF = i => +(t0 + from + i / fps).toFixed(2), span = (a, b) => `${tF(a)}–${tF(b)}`;
const d2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// runs of frames where cond holds, at least `min` s long → [[a, b], …]
function runs(N, cond, min) { const r = []; let a = -1; for (let i = 0; i <= N; i++) { if (i < N && cond(i)) { if (a < 0) a = i; } else if (a >= 0) { if ((i - a) / fps >= min) r.push([a, i - 1]); a = -1; } } return r; }
const report = {};
for (const id of ids) {
  const seq = frames.map(f => f.b[id] ? { ...f.b[id], i: f.i } : null), rows = [], R = (check, pass, value, where = '') => rows.push({ check, pass, value, where });
  // segments: contiguous frames where the body is drawn, inside one shot
  const segs = []; let cur = null;
  seq.forEach((s, i) => { if (s && cur && s.shot === cur.shot) cur.f.push(s); else { if (cur) segs.push(cur); cur = s ? { shot: s.shot, f: [s] } : null; } }); if (cur) segs.push(cur);
  const fails = { glide: [], slide: [], planted: [], teleport: [], blend: [], pop: [], frozen: [], reach: [], antic: [], ease: [], arcs: [] };
  let worstPlant = 0, worstTele = 0, worstEase = 0, worstArc = 0, glideS = 0, slideS = 0, movingS = 0;
  for (const g of segs) { const F = g.f, N = F.length, hm = F.map(s => s.h).sort((a, b) => a - b)[N >> 1] || 100;
    const sp = F.map((s, k) => k ? d2([s.x, s.y], [F[k - 1].x, F[k - 1].y]) * fps / hm : 0);   // body heights / s
    const smooth = sp.map((_, k) => { let a = 0, c = 0; for (let j = Math.max(1, k - 3); j <= Math.min(N - 1, k + 3); j++) { a += sp[j]; c++; } return c ? a / c : 0; });
    const moving = k => smooth[k] > THRESH.moving, standing = k => smooth[k] < THRESH.still;
    movingS += F.filter((_, k) => moving(k)).length / fps;
    // glide: moving with no gait (walk amount, or the feet keep the same spread)
    const gait = k => { const s = F[k]; if (s.walk != null) return s.walk; if (!s.feet || s.feet.length < 2) return 1; let mn = 1e9, mx = -1e9; for (let j = Math.max(0, k - 8); j <= Math.min(N - 1, k + 8); j++) { const q = F[j]; if (!q.feet) continue; const dx = (q.feet[0][0] - q.feet[1][0]) / hm; mn = Math.min(mn, dx); mx = Math.max(mx, dx); } return (mx - mn) * 2; };
    for (const [a, b] of runs(N, k => moving(k) && gait(k) < THRESH.glideWalk, THRESH.run)) { fails.glide.push(span(F[a].i, F[b].i)); glideS += (b - a + 1) / fps; }
    // slide: walking, but the slower foot (the one on the ground) still moves with the body
    if (F.every(s => s.feet && s.feet.length >= 2)) {
      const fsp = (k, j) => k ? d2(F[k].feet[j], F[k - 1].feet[j]) * fps / hm : 0;
      for (const [a, b] of runs(N, k => k > 0 && moving(k) && gait(k) >= THRESH.glideWalk && Math.min(fsp(k, 0), fsp(k, 1)) > THRESH.slide * sp[k], THRESH.run)) { fails.slide.push(span(F[a].i, F[b].i)); slideS += (b - a + 1) / fps; }
      // planted: standing ≥ 0.3 s, the feet stay put
      // (the first and last 0.2 s of a stand are the landing and the lift-off of the last/next step — not drift)
      for (const [a0, b0] of runs(N, standing, .7)) { const a = a0 + Math.round(.2 * fps), b = b0 - Math.round(.2 * fps); let m = 0; for (let k = a; k <= b; k++) for (let j = 0; j < 2; j++) m = Math.max(m, d2(F[k].feet[j], F[a].feet[j])); if (m > worstPlant) worstPlant = m; if (m > THRESH.planted) fails.planted.push(`${span(F[a].i, F[b].i)} (${m.toFixed(1)} px)`); } }
    // teleport (per 60 fps frame)
    sp.forEach((v, k) => { const j = v / fps * (fps / 60); if (j > worstTele) worstTele = j; if (j > THRESH.teleport) fails.teleport.push(`${tF(F[k].i)} (${j.toFixed(2)} h)`); });
    // pose blend
    for (const [a, b] of runs(N, k => (F[k].layers || 1) > 1, 0)) fails.blend.push(span(F[a].i, F[b].i));
    // frozen
    for (const [a, b] of runs(N, k => { const j0 = Math.max(0, k - Math.round(fps * THRESH.frozen) + 1); if (k - j0 + 1 < fps * THRESH.frozen) return false; let m = 0; const pts = s => [[s.x, s.y], s.head, ...(s.hands || []), ...(s.feet || [])].filter(Boolean); const p0 = pts(F[j0]); for (let j = j0; j <= k; j++) pts(F[j]).forEach((p, q) => { if (p0[q]) m = Math.max(m, d2(p, p0[q]) * (F[j].cam ? F[j].cam[2] : 1)); }); return m < 1; }, 0)) fails.frozen.push(span(F[Math.max(0, a - Math.round(fps * THRESH.frozen) + 1)].i, F[b].i));
    // ease / arcs on the root and the head (lib-principles audit, impacts excused nowhere)
    { const pts = { root: F.map(s => [s.x, s.y]) }; if (F.every(s => s.head)) pts.head = F.map(s => s.head);
      if (N > 3) { const r = audit({ fps, scale: hm, points: pts, root: 'root' }), e = r.results.find(x => x.id === 'ease'), c = r.results.find(x => x.id === 'arcs');
        const at = note => { const m = /@ ([\d.]+) s/.exec(note || ''); return m ? tF(F[0].i + Math.round(+m[1] * fps)) : ''; };
        if (e && e.value > worstEase) worstEase = e.value; if (e && !e.pass) fails.ease.push(`${at(e.note)} (${e.value.toFixed(0)} %)`);
        if (c && c.value > worstArc) worstArc = c.value; if (c && !c.pass) fails.arcs.push(`${at(c.note)} (${c.value.toFixed(0)}°)`); } }
    // actions: the hand's travel (relative to the body) and its anticipation
    for (const lab of [...new Set(F.map(q => q.act).filter(Boolean))]) for (const [a, b] of runs(N, k => F[k].act === lab, .1)) { const act = lab, a0 = Math.max(0, a - Math.round(.6 * fps));
      if (!F[a].hands || !F[a].hands.length) continue;
      let best = 0, bj = 0; for (let j = 0; j < F[a].hands.length; j++) { const rel = k => [F[k].shands[j][0] - F[k].sx, F[k].shands[j][1] - F[k].sy]; let m = 0; for (let k = a0; k <= b; k++) m = Math.max(m, d2(rel(k), rel(a0))); if (m > best) { best = m; bj = j; } }
      const hs = F[a].sh || hm, ok = best >= THRESH.reachFrame * H && best >= THRESH.reachBody * hs, note = `${act} ${span(F[a].i, F[b].i)}: hand ${best.toFixed(0)} px = ${(best / H * 100).toFixed(1)} % of frame, ${(best / hs).toFixed(2)} h`;
      (ok ? (fails.reachOk ||= []) : fails.reach).push(note);
      const pts = { hand: F.slice(a0, b + 1).map(s => [s.hands[bj][0] - s.x, s.hands[bj][1] - s.y]) };
      const r = audit({ fps, scale: hm, points: pts, root: 'hand', beats: [{ name: act, t0: 0, t1: (b - a0) / fps, big: true, point: 'hand' }] }), an = r.results.find(x => x.id === 'anticipation');
      if (an && !an.pass) fails.antic.push(`${act} ${span(F[a].i, F[b].i)} (${an.value.toFixed(1)} %)`); }
  }
  // pop: appears or vanishes inside a shot, away from the frame edges
  for (let k = 1; k < seq.length; k++) { const a = seq[k - 1], b = seq[k], s = a || b; if (!!a === !!b || !s) continue;
    const sameShot = frames.slice(Math.max(0, k - 2), k + 2).every(f => Object.values(f.b)[0]?.shot === s.shot);
    const inside = s.x > W * THRESH.edge && s.x < W * (1 - THRESH.edge); if (sameShot && inside) fails.pop.push(`${tF(frames[k].i)} (${a ? 'vanishes' : 'appears'})`); }
  R('glide (moves without steps)', !fails.glide.length, `${glideS.toFixed(1)} s of ${movingS.toFixed(1)} s moving`, fails.glide.join(' · '));
  R('slide (contact foot slides)', !fails.slide.length, `${slideS.toFixed(1)} s`, fails.slide.join(' · '));
  R('planted (standing feet drift)', !fails.planted.length, `${worstPlant.toFixed(1)} px`, fails.planted.join(' · '));
  R('ease (slow in / slow out)', !fails.ease.length, `${worstEase.toFixed(0)} % speed jump`, fails.ease.join(' · '));
  R('arcs', !fails.arcs.length, `${worstArc.toFixed(0)}° kink`, fails.arcs.join(' · '));
  R('teleport', !fails.teleport.length, `${worstTele.toFixed(2)} h / frame`, fails.teleport.slice(0, 6).join(' · '));
  R('pose blend (two poses at once)', !fails.blend.length, `${fails.blend.length} run(s)`, fails.blend.join(' · '));
  R('pop (appears/vanishes mid-frame)', !fails.pop.length, `${fails.pop.length}`, fails.pop.join(' · '));
  R('frozen (still ≥ 3 s)', !fails.frozen.length, `${fails.frozen.length} run(s)`, fails.frozen.join(' · '));
  if (fails.reach.length || fails.reachOk) R('reach (action readable on a phone)', !fails.reach.length, `${(fails.reach.length + (fails.reachOk || []).length)} action(s)`, [...fails.reach, ...(fails.reachOk || [])].join(' · '));
  if (fails.reach.length || fails.reachOk) R('anticipation (actions)', !fails.antic.length, `${fails.antic.length} without`, fails.antic.join(' · '));
  report[id] = { shots: [...new Set(segs.map(s => s.shot))], rows };
}
let failN = 0;
for (const [id, r] of Object.entries(report)) { console.log(`\n■ ${id}  (shots: ${r.shots.join(', ')})`);
  for (const x of r.rows) { if (!x.pass) failN++; console.log(`  ${x.pass ? 'ok  ' : 'FAIL'}  ${x.check.padEnd(36)} ${String(x.value).padEnd(26)} ${x.where ? '· ' + x.where : ''}`); } }
console.log(`\n${failN ? failN + ' fail(s)' : 'all pass'} — not measured: staging, appeal, solid drawing (judge on stills; rules.json motion-meter-pilot)`);
const jf = opt('json', null) || join(out, 'motion-meter', pageRel.replace(/^.*\//, '').replace(/\.html$/, '') + '.json'); mkdirSync(dirname(jf), { recursive: true });
writeFileSync(jf, JSON.stringify({ page: pageRel, fps, t0, from, to, thresholds: THRESH, report }, null, 1)); console.log('→ ' + jf);
process.exit(opt('strict', false) && failN ? 1 : 0);
