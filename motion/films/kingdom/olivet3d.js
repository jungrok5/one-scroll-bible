// olivet3d.js — 「kingdom」 6부 「땅 끝까지」 (film 655.4–700.3: N15c · Q6 · N15d · N28c · Q6a · N28b): one continuous camera.
// Round 2 (2026-11-19, after the review of round 1: "a choir in a row", "flat light, a city of cardboard boxes", "the rise is too
// dark", "abstract map lines"):
//   * The Mount of Olives in the world of the liked part-2 village (heal-village.js): a low sun IN the frame, a thick warm haze
//     with the sun's glow in it (film.lamp in-scatter), dust in the light, long shadows, small figures as silhouettes with rim
//     light (「아웃 오브 아프리카」 low golden light, 「반지의 제왕」 aerial haze in layers). We open INTO the sun from the city side,
//     then the camera follows the pointing arm round the group (one slow arc, rising) until the city stands far off in the haze at
//     the end of their long shadows: the Temple's white and gold mass, the walls and towers, the Antonia's small red banners.
//   * The eleven are an irregular knot, not a row: three sit on rocks, mixed head cloths, turbans and bare heads, earth-tone
//     mantles, everyone breathing and shifting on his own phase; one points at the city and the heads turn after his arm one by
//     one; one asks with an open hand; at N28c the pointing hand eases down and one man (his back to us) turns from the walls to
//     the far horizon, and the camera goes round with him.
//   * Q6a: the light runs out from under their feet along the real roads ON the terrain — warm light in the dust of the tracks
//     (emissive road masks in the terrain shader, after motion-skills map-dive's night-glow layer), down to Jerusalem (the city's
//     lamps), out over Judea, north to Samaria, and village lamps light at each road's end, village after village (part 1's
//     lakeside lamps; 「반지의 제왕」 beacons). One camera: a crane up off the hill that keeps rising (log-altitude, eased) into a
//     pull-back to the top of the air. Only beyond the terrain patch (200 km) do the roads become soft lines of light on the globe.
//   * The earth up there is luminous, after the first film's 「교회」: lifted blue night land, a thick blue-hour rim, cloud glow, warm
//     city lights, and the dawn terminator — a warm gold line — coming across the planet from the east (earth-night.js eShade).
// Craft sources (copied, never edited at the source): heal-village.js (sun lamp, dust, palette) · people3d.js robeMan/walk/idle +
// round-2 headwear/rockSit/rock · motion/pilot/church.html (night earth, rim, first dawn on the limb, lights spreading from
// Jerusalem) · motion-skills map-dive land.js (roads painted into a blurred glow layer = emissive on the terrain at night),
// lineage-glow (a hot head running ahead along the lines), cinematic-3d (lib3d/cine.js), cinecode camera-moves.md ("crane /
// pedestal up — scale, a reveal", "arc", "pull-back reveal").
// Rules kept: Jesus never by face — small, from behind or against the light, never in the sun's axis (no halo); men in head cloths
// or short hair, beards; walking with planted feet; no words in the art; one camera, no cut; every time from script.json.
//
// API: const OL = await (await import('./olivet3d.js')).build(W, H);  OL.draw(ctx, t, B)   t = FILM seconds,
//      B = line times from script.json { N15c, Q6, N15d, N28c, Q6a, N28b, N29 } + B.cuts (the times Q6a's 2nd and 3rd pieces
//      come on screen). Every beat comes from B in beats(). Pure in t.
import { Film, THREE, V, col, rng } from '../lib3d/cine.js';
import * as K from '../lib3d/kit.js';
import * as P from './people3d.js';
import * as E from './earth-night.js';
import LANDP from './data/land-50m.js';   // round 13: Natural Earth 1:50m (owner OK 2026-11-21) — finer coasts on the globe and the region screen

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const sine = x => .5 - .5 * Math.cos(Math.PI * clamp(x));
const D2R = Math.PI / 180;
const hd = deg => V(Math.sin(deg * D2R), 0, -Math.cos(deg * D2R));   // heading: 0 = toward the walls (−z, west), 90 = +x (north), 180 east
const yawOf = deg => -deg * D2R;                                       // the rotation.y that turns a figure (facing −z) to a heading
const headingTo = (x0, z0, x1, z1) => Math.atan2(x1 - x0, -(z1 - z0)) / D2R;
const keys = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return lerp(va, vb, sine((t - a) / (b - a))); } return K[K.length - 1][1]; };
// monotone cubic (Fritsch–Carlson) through [t, v] keys: smooth speed, no overshoot — the crane's log-altitude and the light's front
function mono(K) { const n = K.length, x = K.map(k => k[0]), y = K.map(k => k[1]), d = [], m = new Array(n).fill(0);
  for (let i = 0; i + 1 < n; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  m[0] = d[0] * .5; m[n - 1] = d[n - 2] * .5; for (let i = 1; i + 1 < n; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (x[i + 1] - x[i - 1]) / ((2 * x[i + 1] - x[i] - x[i - 1]) / d[i - 1] + (x[i + 1] + x[i] - 2 * x[i - 1]) / d[i]);
  m[0] = 0; m[n - 1] = 0;
  return t => { if (t <= x[0]) return y[0]; if (t >= x[n - 1]) return y[n - 1]; let i = 0; while (t > x[i + 1]) i++; const h = x[i + 1] - x[i], s = (t - x[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * y[i + 1] + (s3 - s2) * h * m[i + 1]; }; }

// ---------------------------------------------------------------- noise (deterministic)
const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, o = 4) { let s = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x * f + i * 17.3, y * f - i * 9.1); n += a; a *= .5; f *= 2.03; } return s / n; }

// ---------------------------------------------------------------- the land (metres; y relative to the crest, ≈ 810 m above the sea)
const CREST = 810, PATCH = 200000;
const tab = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const k = (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return lerp(T[i - 1][1], T[i][1], k); } return T[T.length - 1][1]; };
const SPINE_Z = [[-250, -60], [-120, -30], [-60, -18], [-28, -12], [0, -1.5], [30, -1], [60, 2], [100, 5], [160, 10], [250, 20]];
const SPINE_H = [[-250, 600], [-120, 500], [-60, 850], [-28, 950], [0, 800], [30, 850], [55, 520], [80, 450], [100, 520], [130, 800], [160, 1200], [250, 1500]];
const RIFT_Z = [[-250, -20], [-120, 15], [-60, 22], [-30, 24], [0, 25], [50, 29], [100, 31], [116, 33], [160, 34], [250, 36]];
// the Mediterranean shore in this plane (km), from earth-night.js's Levant coast; the sea is everything west of it
const COAST = E.LEVANT_COAST.map(([lo, la]) => E.llToLocal(lo, la).map(v => v / 1000));
const SEA_POLY = [...COAST, [COAST[COAST.length - 1][0] + 200, -400], [-400, -400]];
const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { if (((p[i][0] > x) !== (p[j][0] > x)) && (y < (p[j][1] - p[i][1]) * (x - p[i][0]) / (p[j][0] - p[i][0]) + p[i][1])) c = !c; } return c; };
function coastDist(x, z) { let m = 1e9; for (let i = 0; i + 1 < COAST.length; i++) { const [ax, az] = COAST[i], [bx, bz] = COAST[i + 1], dx = bx - ax, dz = bz - az, k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(x - ax - dx * k, z - az - dz * k)); } return m; }
const GAL = E.llToLocal(35.59, 32.82).map(v => v / 1000);
let WATER = 0, LAKESD = -50;
function regional(x, z) {   // km → metres above the sea; sets WATER (0 land, 1 sea, 2 lake)
  WATER = 0; LAKESD = -50;
  if (inPoly(x, z, SEA_POLY)) { WATER = 1; return -40; }
  const dc = coastDist(x, z), S = tab(SPINE_H, x), zs = tab(SPINE_Z, x), zj = tab(RIFT_Z, x);
  let m, hilly;
  if (z < zs) { const k = clamp((dc - 14) / Math.max(4, (zs - z) + dc - 14)); m = lerp(Math.min(70, 4 + dc * 4.5), S, Math.pow(ss(0, 1, k), .85)); hilly = ss(.05, .5, k); }
  else if (z < zj - 6) { const k = (z - zs) / (zj - 6 - zs); m = lerp(S, -280, Math.pow(ss(0, 1, k), 1.15)); hilly = 1 - .6 * ss(.7, 1, k); }
  else if (z < zj + 5) { m = -300 - 90 * (1 - Math.abs(z - zj) / 11); hilly = .12; }
  else { m = lerp(-300, 900, ss(zj + 5, zj + 16, z)); hilly = .8; }
  m += ((fbm(x / 7, z / 7, 4) - .5) * 260 + (fbm(x / 1.6, z / 1.6, 3) - .5) * 80 + (fbm(x / .4, z / .4, 2) - .5) * 22) * (.18 + .82 * hilly);
  // the Dead Sea (−430) and the Sea of Galilee (−212)
  if (x > -60 && x < -1) { const w = 7.2 * Math.pow(Math.sin(Math.PI * (x + 60) / 59), .45), c = zj - 1.2 + 1.5 * Math.sin(x / 9); LAKESD = w - Math.abs(z - c); if (LAKESD > 0) { WATER = 2; return -430; } m = Math.max(m, -425 + 18 * clamp(Math.abs(z - c) - w)); }
  { const ex = (x - GAL[0]) / 9.5, ez = (z - GAL[1]) / 5.6, q = ex * ex + ez * ez; LAKESD = Math.max(LAKESD, (1 - Math.sqrt(q)) * 5.6); if (q < 1) { WATER = 2; return -212; } }
  if (m < 3) m = 3 + (m - 3) * .05;
  return m;
}
const KZ = x => -560 + 40 * Math.sin(x / 380);
function nearH(x, z) {   // the crest shelf, the west face down to the Kidron, the city's shelf rising west; the gentle east side
  const kz = KZ(x); let y;
  if (z <= 0) y = .04 * Math.max(z, -48) - 103 * Math.pow(ss(-48, kz, z), 1.12) + 55 * ss(kz - 15, kz - 110, z) + 32 * ss(kz - 110, kz - 1250, z);
  else y = -36 * ss(28, 430, z) - 30 * ss(430, 2200, z);
  y += 6 * Math.sin(x / 300 + .7) * ss(60, 260, Math.abs(x));
  const r = Math.hypot(x, z), m = .12 + .88 * ss(25, 140, r);
  y += (fbm(x / 650 + 7, z / 650 - 2, 3) - .5) * 70 * ss(160, 700, r) * (1 - ss(-60, -260, z));   // rolling hills along the ridge, away from the city side
  return y + ((fbm(x / 140 + 3, z / 140, 3) - .5) * 9 + (fbm(x / 22, z / 22 + 5, 2) - .5) * 1.6) * m;
}
// y (metres, relative to the crest) of the land at (x north, z east); sets WATER
function H(x, z) {
  const r = Math.hypot(x, z), wN = 1 - ss(2600, 7000, r); let y = 0, w = 0;
  if (wN < 1) { y = regional(x / 1000, z / 1000) - CREST; w = WATER; }
  if (wN > 0) { y = lerp(y, nearH(x, z), wN); if (wN > .5) w = 0; }
  const e = ss(PATCH - 45000, PATCH - 2000, r); if (e > 0) y = lerp(y, w === 1 ? -CREST : -CREST + 6, e);
  if (w === 1) y = -CREST;
  WATER = w; return y;
}


// ---------------------------------------------------------------- the one table: beats from the line times
export function beats(B) {
  const a = B.N15c, b = B.Q6, c = B.N15d, d = B.N28c, e = B.Q6a, f = B.N28b, g = B.N29;
  const c1 = (B.cuts && B.cuts[0]) || e + 4.8, c2 = (B.cuts && B.cuts[1]) || e + 10.0;   // Q6a: "예루살렘과 …" and "내 증인이 되리라" come on
  return { start: a, end: g, a, b, c, d, e, f, g, c1, c2,
    arc: [a + 1.1, b + 5.6],                        // N15c→Q6: from into the sun, round the group (through the south) to behind them
    point: [a + 3.2, a + 4.6], relax: [b + 3.4, b + 4.8], again: [c + .9, c + 2.1], lower: [d + .4, d + 1.9],   // Peter's arm
    look1: a + 3.5,                                // heads turn after his arm, one after another
    ask: [b + .25, b + 1.35], askOff: [c + .4, c + 1.5],   // Q6: an open hand toward the man in the middle
    look2: c + .3, push: [c + .1, c + 5.8], rackW: [c + .5, c + 2.3], gust: c + 1.0,   // N15d: the lens closes on the banners
    rackG: [d + .05, d + 1.1], look3: d + .45, open: [d + .9, d + 2.5],               // N28c: they turn to him; his hand opens to the horizon
    turn: [d + 2.2, d + 4.9], look4: d + 3.4, pan: [d + 3.9, d + 7.6], widen: [d + 1.0, d + 7.6],
    crane: e + .5, walk: e + 1.4 };
}

// The shot's actions for the sound sheet (motion/films/actions.mjs, SOUND.md 만드는 방법 1): every time from beats(B) above (B = the
// page's line times, t = its own seconds). Spans that live inline in build() use the same numbers (named at each line — keep in step).
// Not listed (internal to build(), no line time of their own): when Korea's lines leave (KG0, from the relay's hub chain).
export function actions(B) {
  if (!B || B.N15c == null || B.Q6a == null || B.N28b == null || B.N29 == null) return [];
  const T = beats(B), sp = ([a, b]) => ({ t: a, len: b - a }), L0 = T.c1 + .51;   // L0: build()'s relay start (the twelve, the hub swell B9)
  return [
    { ...sp(T.arc), kind: 'act', what: 'the camera arcs slowly round the group through the south, rising, until the city stands far off in the haze' },
    { ...sp(T.point), kind: 'act', what: "Peter's arm comes up, pointing at the city (mantle)" },
    { t: T.look1, len: .95, kind: 'act', what: 'heads turn after his arm, one after another' },
    { ...sp(T.ask), kind: 'act', what: 'a disciple asks with an open hand toward the man in the middle' },
    { ...sp(T.relax), kind: 'act', what: "Peter's arm eases down a little" },
    { ...sp(T.push), kind: 'act', what: "the lens closes on the Antonia's banners (slow zoom in)" },
    { ...sp(T.rackW), kind: 'act', what: 'rack focus out to the city walls' },
    // banU.uGust: a gust centred on T.gust + 0.8, width 1.1
    { t: T.gust - .3, len: 2.2, kind: 'act', what: "a gust of wind lifts the Antonia's small red banners (cloth flapping, far off)" },
    { ...sp(T.again), kind: 'act', what: "Peter's arm points again" },
    { ...sp(T.rackG), kind: 'act', what: 'rack focus back to the group' },
    { ...sp(T.lower), kind: 'act', what: "Peter's pointing arm comes down" },
    { t: T.look3, len: .8, kind: 'act', what: 'they turn to him' },
    { ...sp(T.open), kind: 'act', what: 'his hand opens toward the far horizon' },
    // the King's turnSteps run from open[0] to turn[1] (people(): tk = (t − open[0]) / (turn[1] − open[0]))
    { t: T.open[0], len: T.turn[1] - T.open[0], kind: 'act', what: 'he turns toward the horizon in small planted steps (feet on dry stony ground)' },
    { ...sp(T.turn), kind: 'act', what: 'one man (his back to us) turns from the walls to the far horizon in steps' },
    { ...sp(T.widen), kind: 'act', what: 'the lens widens again' },
    { ...sp(T.pan), kind: 'act', what: 'the camera goes round with him to the horizon (pan)' },
    { t: T.look4, len: 1.1, kind: 'act', what: 'all heads turn to the horizon' },
    // terrU.uFeet = ss(T.crane − .3, T.crane + 1.0)
    { t: T.crane - .3, len: 1.3, kind: 'light', what: 'a pool of light opens at their feet' },
    // camAt(): the tilt (TT 1.5 s) then one pull-up that eases into a slow drift at T.c1 + 3.4
    { t: T.crane, len: T.c1 + 3.4 - T.crane, kind: 'act', what: 'the crane: the camera swings up over them and pulls straight up into the sky, to the whole earth' },
    // WALKERS (4): each from T.walk + i·0.45 turns to his road, then walks (P.walk T 1.12) — the four starts + one stride cycle
    { t: T.walk, len: 3 * .45 + 1.12, kind: 'act', what: 'four of the men turn to their roads and walk out, one after another (footsteps on dry earth)' },
    // cloudU.uK = ss(T.crane + 2.0, T.crane + 2.8)
    { t: T.crane + 2.0, len: .8, kind: 'act', what: 'the camera rises through the thin cloud deck' },
    // GL.au.uNight = ss(T.c1 − 1.6, T.c1 + 1.0)
    { t: T.c1 - 1.6, len: 2.6, kind: 'light', what: 'the sun goes under: the whole disc of the earth turns to night' },
    // the twelve hub lines: gen 1, t0 = L0 + 0.1 i (i < 12), each ≥ 1.1 s on its way (1.1 + 1.6 √(d / 4e6))
    { t: L0, len: 1.1 + 1.1, kind: 'line', what: 'twelve lines of light leave Jerusalem one by one (0.1 s apart) and arc out over the globe' },
    // HUB: af = ss(B9, B9 + 1.5), B9 = L0
    { t: L0, len: 1.5, kind: 'light', what: "Jerusalem's point of light swells to a city-sized light" },
    // the relay's launch curve RK: from L0, peaking L0 + 4 … L0 + 5.3, still sending at the end (T.g)
    { t: L0, len: T.g - L0, kind: 'light', what: 'the light relays city to city across the night earth (a swell of lines and lights, peak 4–5 s in)' },
    // ROTB (the default version b): a = T.c1 + 1.0 … z = T.c2 + 6.4
    { t: T.c1 + 1.0, len: T.c2 + 6.4 - (T.c1 + 1.0), kind: 'act', what: 'the globe turns east from over Jerusalem to over Korea' },
    // GL.u.uNM: ss(T.c2 − .9, T.c2 + 1.2)
    { t: T.c2 - .9, len: 2.1, kind: 'light', what: 'the dawn comes in at the far limb of the earth (a warm gold line)' },
  ];
}
// the sun: heading 145 (from the east-north-east, behind the group as seen from the city — their shadows run down toward the
// walls' south-east corner); low and golden on the hill, below the horizon while the lamps come on, then the dawn line comes back
// across the earth from the east as the camera reaches the top of the air
// below the horizon its bearing comes round (unseen) to where the camera will look from the top of the air, so that in the last
// seconds the dawn line comes across the planet toward Jerusalem, ahead of the camera
const sunHead = T => t => keys([[T.a, 145], [T.c1 + 1.0, 145], [T.c2 + .8, 40], [T.g, 40]], t);
const sunElev = T => t => keys([[T.a, 7.4], [T.c, 6.7], [T.d, 6.2], [T.e, 5.8], [T.e + 2.2, 3.6], [T.c1, 1.2], [T.c1 + 2.2, -3.0], [T.c2, -8.5], [T.f, -19], [T.f + 1.4, -20.5], [T.g, -9.5]], t);
const GC = V(.2, 0, -.6);   // the group's centre (the camera works round it)

export async function build(W, H_, B0 = null) {
  const T0B = beats(B0);   // round 3: the arcs' launch times are laid out once at build, from the same line times
  const Hh = H_, vert = Hh > W;
  const film = new Film({
    W, H: Hh, dur: 1e4, fov: 40, near: .3, far: 3.5e5,
    atmos: { density: 9e-4, falloff: 1.3e-3, base: -60, start: 5, color: col('#d6ad7c', .72), colorUp: col('#c8b69a', .64), max: 3e5, scatter: 1, anisotropy: .8, phaseMix: .9 },
    bloom: { strength: .07, radius: 1.1, tint: col('#ffe2b8') },
    dof: { focus: 20, aperture: 2, maxCoc: 14 },
    look: { exposure: 1.05, contrast: 1.04, saturation: 1.03, lift: col('#0c0906'), shadowTint: col('#d8d0e8'), highTint: col('#fff0d8'), vignette: .3, grain: .03, ca: .3 },
  });
  film.canvas.style.display = 'none';
  const S = film.scene, cam = film.camera, R = film.renderer;
  let T = null, SUNE = null, SUNH = null, SUNF = null, OFFS = [];

  // ---------------------------------------------------------------- light
  const sunL = new THREE.DirectionalLight(col('#ffd39a'), 3.0); S.add(sunL, sunL.target);
  const maxT = R.capabilities.maxTextureSize, smW = Math.min(8192, maxT), smH = Math.min(4096, maxT);
  sunL.castShadow = true; sunL.shadow.mapSize.set(smW, smH); sunL.shadow.bias = -.0002; sunL.shadow.normalBias = .05;
  const hemi = new THREE.HemisphereLight(col('#a6b4cc'), col('#7a5a3a'), .55); S.add(hemi);
  const twi = new THREE.DirectionalLight(col('#8a9ad8'), 0); S.add(twi, twi.target);   // the bright side of the twilight sky: shape on the hills after sunset
  // the sun's glow in the haze (heal-village: film.lamp in-scatter) — kept on the sun's line a few km off, every frame
  const sunLamp = film.lamp(V(0, 400, 3000), '#ffcf90', { power: 0, size: 220, fog: 1 });
  const SHADOW_BOX = [V(-600, -150, -1800), V(420, 90, 260)];
  const lightView = new THREE.Matrix4(), tmp = V();
  function fitShadow(dir) {   // an orthographic shadow box round the hill, the slope and the near city, aligned to the sun
    const tg = V(0, -40, -480); sunL.target.position.copy(tg); sunL.position.copy(tg).addScaledVector(dir, 3000);
    lightView.lookAt(sunL.position, tg, V(0, 1, 0)); lightView.setPosition(sunL.position); const inv = lightView.clone().invert();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; const [A, Bx] = SHADOW_BOX;
    for (let i = 0; i < 8; i++) { tmp.set(i & 1 ? Bx.x : A.x, i & 2 ? Bx.y : A.y, i & 4 ? Bx.z : A.z).applyMatrix4(inv); x0 = Math.min(x0, tmp.x); x1 = Math.max(x1, tmp.x); y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y); z0 = Math.min(z0, tmp.z); z1 = Math.max(z1, tmp.z); }
    Object.assign(sunL.shadow.camera, { left: x0, right: x1, bottom: y0, top: y1, near: Math.max(1, -z1 - 50), far: -z0 + 50 }); sunL.shadow.camera.updateProjectionMatrix();
  }
  // a second, tight shadow for the group itself (the big box is too coarse for 1.7 m figures: their shadows must be crisp and long)
  const sunN = new THREE.DirectionalLight(col('#ffd39a'), 0); S.add(sunN, sunN.target);
  sunN.castShadow = true; sunN.shadow.mapSize.set(2048, 2048); sunN.shadow.bias = -.0004; sunN.shadow.normalBias = .03;
  Object.assign(sunN.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 400 });

  // ---------------------------------------------------------------- the sky (golden haze → blue hour → the black above the air)
  const skyU = { uUp: { value: V(0, 1, 0) }, uSun: { value: V(0, 1, 0) }, uE: { value: 9 }, uDip: { value: 0 }, uSpace: { value: 0 }, uGlow: { value: 0 }, uGlowDir: { value: hd(50) }, uStars: { value: 0 } };
  { const m = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position, 0.)).xyz); vec4 p = projectionMatrix * viewMatrix * vec4((modelMatrix * vec4(position,1.)).xyz, 1.); gl_Position = p.xyww; }`,
      fragmentShader: `varying vec3 vD; uniform vec3 uSun, uGlowDir, uUp; uniform float uE, uDip, uSpace, uGlow, uStars;
        float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(h12(i), h12(i + vec2(1, 0)), u.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), u.x), u.y); }
        void main(){ vec3 d = normalize(vD); float y = dot(d, uUp) + uDip;   // relative to the true horizon (up = away from the earth's centre)
          vec3 hz3 = normalize(d - uUp * dot(d, uUp) + 1e-5), hs3 = normalize(uSun - uUp * dot(uSun, uUp) + 1e-5); float sd = dot(hz3, hs3); vec2 hz = hz3.xz;
          float day = smoothstep(-1., 12., uE), dk = smoothstep(-12., -.5, uE);
          vec3 Z = mix(mix(vec3(.03, .05, .13), vec3(.11, .17, .36), dk), vec3(.25, .36, .58), day);
          vec3 Ha = mix(mix(vec3(.1, .12, .24), vec3(.5, .38, .46), dk), vec3(.92, .74, .54), day);
          vec3 Hs = mix(mix(vec3(.22, .14, .16), vec3(1.25, .55, .24), dk), vec3(1.55, 1.0, .58), day);
          vec3 Hc = mix(Ha, Hs, pow(sd * .5 + .5, 2.4));
          float esTop = clamp(-uE * .018, 0., .12);                                    // the earth's shadow rising opposite the sun
          Hc = mix(Hc, vec3(.16, .19, .34) * (.5 + .5 * dk), (1. - smoothstep(0., esTop + .001, y)) * smoothstep(.1, -.6, sd) * step(.0, esTop - .0001) * .7);
          vec3 c = mix(Hc, Z, pow(smoothstep(-.01, .55, y), .7));
          if (y < 0.) c = mix(Hc * .6, vec3(.03, .04, .08), smoothstep(0., -.25, y));
          // high thin cloud: a few streaks catching the low light (heal-village's sky had them)
          if (y > .01) { vec2 p = d.xz / (y + .08); float n = vn(p * 1.1 + 3.) * .6 + vn(p * 3.3) * .3 + vn(p * 9.) * .1; float m = smoothstep(.6, .82, n) * smoothstep(.01, .12, y) * (1. - smoothstep(.35, .7, y));
            vec3 cc = mix(Ha * .9, Hs * 1.15, pow(sd * .5 + .5, 3.)) * (.55 + .5 * day) + vec3(1., .6, .35) * smoothstep(-9., -1., uE) * (1. - day) * .5; c = mix(c, cc, m * .55 * (1. - uSpace)); }
          float s = max(dot(d, uSun), 0.);
          c += vec3(1., .66, .32) * (pow(s, 6.) * .55 + pow(s, 40.) * 1.2 + pow(s, 400.) * 3.) * smoothstep(-6., 1., uE) + vec3(1., .92, .75) * 34. * smoothstep(.99962, .9998, s) * smoothstep(-1., .5, uE);
          c += vec3(1., .7, .38) * uGlow * exp(-abs(y) / .025) * pow(max(dot(hz, normalize(uGlowDir.xz)), 0.), 2.);   // the light gone beyond the horizon
          float ys = dot(uSun, uUp) + uDip;   // the sun against the camera's own horizon (the limb)
          vec3 sp = vec3(.003, .005, .012) + vec3(.04, .08, .2) * exp(-abs(y) / .0015) + (vec3(1., .64, .32) * exp(-abs(y) / .0012) * .9 + vec3(1., .7, .42) * exp(-abs(y) / .005) * .06) * pow(max(sd, 0.), 6.) * smoothstep(-.4, .0, ys) * smoothstep(-.92, -.55, dot(uSun, uUp));   // round 5: near-black navy; a thin rim, the dawn glow only on the far limb   // above the air: the blue rim; the dawn on the limb toward the sun
          c = uSpace > .999 ? sp : mix(c, sp, uSpace); if (any(isnan(c))) c = sp;
          if (uStars > 0. && y > .02){ vec3 gg = d * 640., g = floor(gg); vec2 k = g.xy + g.z * 17.31; float st = step(.9991, h12(k)) * (1. - smoothstep(.05, .32, length(fract(gg) - .5))); c += vec3(st * uStars * (.3 + .7 * h12(k + 3.))) * smoothstep(.02, .12, y); }
          gl_FragColor = vec4(c, 0.); }` });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), m); sky.frustumCulled = false; sky.renderOrder = -10;
    sky.onBeforeRender = (r, s, c) => { sky.position.setFromMatrixPosition(c.matrixWorld); sky.updateMatrixWorld(); }; S.add(sky); }

  // ---------------------------------------------------------------- the roads (dirt tracks) and their glow: masks painted for the terrain shader
  // near: the paths off the crest (6 km square, 1.5 m/px): R = the track, G = a wide soft halo (the glow in the dust round it)
  // regional: the roads to the towns of Judea and Samaria (420 km square, 100 m/px): R = road, G = halo, B = the towns' glow
  const ROADR = 3000, RT = 4096, REGR = 210000, RG = 4096;
  const mkCv = n => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.lineCap = x.lineJoin = 'round'; return [c, x]; };
  const [roadCv, rx] = mkCv(RT), [roadHCv, rhx] = mkCv(RT >> 1), [regCv, gx] = mkCv(RG), [regHCv, ghx] = mkCv(RG >> 1);
  const toRT = (x, z, n = RT) => [(x + ROADR) / (2 * ROADR) * n, (z + ROADR) / (2 * ROADR) * n];
  const toRG = (x, z, n = RG) => [(x + REGR) / (2 * REGR) * n, (z + REGR) / (2 * REGR) * n];
  // local paths off the crest (metres, [x north, z east]); they fan out from the group's feet in every direction
  const PATHS = {
    W: [[0, 0], [-3, -30], [4, -95], [-12, -190], [6, -300], [-8, -420], [8, -540], [40, -650], [60, -705], [40, -900], [-30, -1250], [-60, -1730], [-90, -2400], [-150, -2950]],   // down to the Kidron, the Temple's east gate, through the city and out west
    NW: [[0, 0], [22, -24], [120, -140], [240, -330], [300, -560], [330, -760], [300, -1000], [300, -1360], [420, -2100], [560, -2950]],   // across the Kidron's head to the north gate
    N: [[0, 0], [30, 4], [160, 0], [420, -20], [800, -60], [1400, -120], [2300, -180], [2950, -230]],                      // along the ridge, north
    NE: [[0, 0], [24, 26], [180, 160], [520, 420], [1100, 900], [1900, 1500], [2400, 2000]],                              // down the back toward Anathoth
    E: [[0, 0], [-6, 30], [-60, 220], [-260, 700], [-560, 1250], [-820, 1700], [-1100, 2300], [-1300, 2950]],              // down to Bethany and on toward Jericho
    S: [[0, 0], [-30, 6], [-200, -20], [-520, -90], [-1000, -170], [-1700, -330], [-2400, -480], [-2950, -560]],           // south along the ridge toward Bethlehem
  };
  for (const k in PATHS) { const p = PATHS[k], r = rng(k.length * 31 + k.charCodeAt(0)), out = [p[0]];   // tracks wander with the ground (no ruler-straight spokes)
    for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 25)), nx = -(bz - az) / L, nz = (bx - ax) / L, ph = r() * 6.3;
      for (let j = 1; j <= n; j++) { const kk = j / n, w = (j < n ? 1 : 0) * Math.sin(kk * Math.PI) * Math.sin(kk * 5.1 + ph) * Math.min(L * .05, 30) * Math.min(1, Math.hypot(ax, az) / 40 + .2); out.push([lerp(ax, bx, kk) + nx * w, lerp(az, bz, kk) + nz * w]); } }
    PATHS[k] = out; }
  const strokeP = (x, map, n, p, w) => { x.lineWidth = w; x.beginPath(); p.forEach(([a, b], i) => { const [u, v] = map(a, b, n); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.stroke(); };
  rx.strokeStyle = '#fff'; rhx.strokeStyle = '#0f0';
  for (const k in PATHS) { const p = PATHS[k];
    for (const [w, a] of [[5, .25], [3, .6], [1.8, 1]]) { rx.globalAlpha = a; strokeP(rx, toRT, RT, p, w / (2 * ROADR) * RT); }
    rhx.globalAlpha = 1; rhx.filter = 'blur(3px)'; strokeP(rhx, toRT, RT >> 1, p, 4 / (2 * ROADR) * (RT >> 1)); rhx.filter = 'none'; }
  rx.globalAlpha = 1;
  // regional roads (lon, lat), from the path ends and town to town (the same chains as round 1)
  const LL = (lo, la) => E.llToLocal(lo, la);
  const pathEnds = {}; for (const k in PATHS) pathEnds[k] = PATHS[k][PATHS[k].length - 1];
  const TOWN = { EMM: [34.99, 31.84], LYD: [34.89, 31.95], JOP: [34.75, 32.05], APO: [34.81, 32.2], CAE: [34.89, 32.5], BET: [35.2, 31.705], HEB: [35.1, 31.53], BSH: [34.79, 31.25],
    BGU: [34.9, 31.6], ASK: [34.55, 31.67], GAZ: [34.45, 31.5], JRC: [35.44, 31.87], JFD: [35.55, 31.84], AMM: [35.93, 31.95], GIB: [35.23, 31.82], RAM: [35.23, 31.85], BTL: [35.22, 31.93],
    SHI: [35.29, 32.06], SHE: [35.28, 32.21], SAM: [35.19, 32.28], JEN: [35.3, 32.46], NAI: [35.35, 32.63], NAZ: [35.3, 32.7], CAN: [35.34, 32.75], CAP: [35.57, 32.88], CPH: [35.69, 33.25],
    DAM: [36.3, 33.51], ANA: [35.26, 31.81], MIC: [35.28, 31.87], EPH: [35.3, 31.95], JV1: [35.5, 32.1], JV2: [35.55, 32.4], SCY: [35.5, 32.5], GAD: [35.68, 32.65], GBN: [35.18, 31.85], BHR: [35.1, 31.88],
    ARI: [33.8, 31.13], PEL: [32.55, 31.04], TYR: [35.2, 33.27], SID: [35.37, 33.56], PTO: [35.08, 32.92], TIB: [35.53, 32.79], MAS: [35.35, 31.31], TEK: [35.21, 31.64], AZO: [34.65, 31.75] };
  const REG = [['@W', 'EMM', 'LYD', 'JOP', 'APO', 'CAE'], ['@S', 'BET', 'HEB', 'BSH'], ['BET', 'BGU', 'ASK', 'GAZ', 'ARI', 'PEL'], ['@E', 'JRC', 'JFD', 'AMM'],
    ['@N', 'GIB', 'RAM', 'BTL', 'SHI', 'SHE', 'SAM', 'JEN', 'NAI', 'NAZ', 'CAN', 'CAP', 'CPH', 'DAM'], ['@NE', 'ANA', 'MIC', 'EPH', 'JV1', 'JV2', 'SCY', 'GAD'], ['@NW', 'GBN', 'BHR', 'LYD'],
    ['JOP', 'AZO', 'ASK'], ['CAE', 'PTO', 'TYR', 'SID'], ['NAZ', 'TIB', 'CAP'], ['BET', 'TEK', 'MAS'], ['JRC', 'MAS']];
  const TP = {}; for (const k in TOWN) TP[k] = LL(...TOWN[k]);
  // a road is not a ruler line: each leg wanders a little (seeded), as tracks follow the ground
  const wander = (poly, seed) => { const r = rng(seed), out = []; for (let i = 0; i + 1 < poly.length; i++) { const [ax, az] = poly[i], [bx, bz] = poly[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.ceil(L / 2500)), nx = -(bz - az) / L, nz = (bx - ax) / L, ph = r() * 6.28, amp = Math.min(1800, L * .06);
      for (let j = 0; j < n; j++) { const k = j / n, w = Math.sin(k * Math.PI) * (Math.sin(k * 7.3 + ph) * .7 + Math.sin(k * 17.1 + ph * 2) * .3) * amp; out.push([lerp(ax, bx, k) + nx * w, lerp(az, bz, k) + nz * w]); } }
    out.push(poly[poly.length - 1]); return out; };
  const REGP = REG.map((ch, i) => wander(ch.map(k => k[0] === '@' ? pathEnds[k.slice(1)] : TP[k]), 91 + i));
  gx.strokeStyle = '#f00'; ghx.strokeStyle = '#0f0';
  for (const p of REGP) { gx.globalAlpha = 1; gx.filter = 'blur(.8px)'; strokeP(gx, toRG, RG, p, 2.2); gx.filter = 'none'; ghx.filter = 'blur(5px)'; strokeP(ghx, toRG, RG >> 1, p, 4); ghx.filter = 'none'; }
  const TOWNS = Object.keys(TOWN).map(k => [TP[k], k === 'DAM' || k === 'GAZ' || k === 'CAE' || k === 'JOP' ? 2.2 : 1]);
  for (const [[x, z], sz] of TOWNS) { const [u, v] = toRG(x, z, RG >> 1); const g = ghx.createRadialGradient(u, v, 0, u, v, 3 * sz); g.addColorStop(0, 'rgba(0,0,255,1)'); g.addColorStop(1, 'rgba(0,0,255,0)'); ghx.globalCompositeOperation = 'lighter'; ghx.fillStyle = g; ghx.fillRect(u - 8 * sz, v - 8 * sz, 16 * sz, 16 * sz); ghx.globalCompositeOperation = 'source-over'; }
  const MIDR = 60000, MG = 4096, [midCv, mx] = mkCv(MG), toMG = (x, z, n = MG) => [(x + MIDR) / (2 * MIDR) * n, (z + MIDR) / (2 * MIDR) * n];
  { const fine = (p, seed) => { const r = rng(seed), out = []; for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 220)), nx = -(bz - az) / L, nz = (bx - ax) / L, ph = r() * 6.3;
        for (let j = 0; j < n; j++) { const k = j / n, w = (Math.sin(k * L / 700 + ph) * .6 + Math.sin(k * L / 260 + ph * 3) * .4) * Math.min(70, L * .05) * (j ? 1 : 0); out.push([lerp(ax, bx, k) + nx * w, lerp(az, bz, k) + nz * w]); } }
      out.push(p[p.length - 1]); return out; };
    mx.globalCompositeOperation = 'lighter';
    REGP.forEach((p0, i) => { const p = fine(p0, 300 + i); mx.strokeStyle = '#0f0'; mx.filter = 'blur(4px)'; strokeP(mx, toMG, MG, p, 5); mx.strokeStyle = '#f00'; mx.filter = 'blur(.6px)'; strokeP(mx, toMG, MG, p, 1.5); mx.filter = 'none'; }); }
  const texOf = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t; };
  const roadTex = texOf(roadCv), roadHTex = texOf(roadHCv), regTex = texOf(regCv), regHTex = texOf(regHCv), midTex = texOf(midCv);

  // ---------------------------------------------------------------- the terrain: one polar mesh round the hill out to 200 km, on the sphere
  const hashGLSL = `float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), u.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), u.x), u.y); }
    float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }`;
  const terrU = { tRoad: { value: roadTex }, tRoadH: { value: roadHTex }, tReg: { value: regTex }, tRegH: { value: regHTex }, uRoadR: { value: ROADR }, uRegR: { value: REGR }, tMid: { value: midTex }, uMidR: { value: MIDR },
    uSkyW: { value: new THREE.Color(.4, .35, .3) }, uDetail: { value: 1 }, uGK: { value: 0 }, uSunW: { value: V(0, 1, 0) }, uF: { value: 0 }, uGlow: { value: 0 }, uHeadW: { value: 50 }, uFeet: { value: 0 }, uDeep: { value: 0 }, uRoadK: { value: 1 } };
  {
    const NR = 452, NA = 768, r0 = .6, kR = Math.log(PATCH / r0) / (NR - 2);
    const nV = 1 + (NR - 1) * NA, pos = new Float32Array(nV * 3), colr = new Float32Array(nV * 3), wet = new Float32Array(nV), coast = new Float32Array(nV);
    const cLake = [.06, .08, .1];
    const setC = (i, x, z, y, w) => {
      let c; const xk0 = x / 1000, zk0 = z / 1000, rr0 = Math.hypot(x, z); coast[i] = rr0 < 2000 ? -50 : (inPoly(xk0, zk0, SEA_POLY) ? 1 : -1) * coastDist(xk0, zk0);
      if (w === 2) c = cLake;
      else { const xk = x / 1000, zk = z / 1000, msl = y + CREST, zs = tab(SPINE_Z, xk), zj = tab(RIFT_Z, xk), dc = coastDist(xk, zk);
        const desert = ss(zs + 2, zs + 9, zk) * (1 - ss(zj + 4, zj + 9, zk)) * (1 - ss(60, 110, xk)), plain = 1 - ss(10, 22, dc), green = ss(60, 120, xk) * (1 - desert);
        const n = fbm(x / 900, z / 900, 3);
        c = [.62 + .1 * n, .52 + .08 * n, .38 + .05 * n];                                     // limestone and dry grass
        c = c.map((v, k) => lerp(v, [.74, .62, .44][k], desert * .8));                       // the wilderness of Judea, paler
        c = c.map((v, k) => lerp(v, [.5, .5, .33][k], plain * .7 + green * .6));             // plains and Galilee, a little green
        if (msl < -300) c = c.map((v, k) => lerp(v, [.66, .58, .46][k], .7)); }
      colr.set(c, i * 3); wet[i] = LSD; };
    const v0 = V(); let i = 0, LSD = -50;
    { const y = H(0, 0); localToW(0, 0, y, v0); pos.set([v0.x, v0.y, v0.z], 0); setC(0, 0, 0, y, WATER); i = 1; }
    for (let ri = 1; ri < NR; ri++) { const r = r0 * Math.exp((ri - 1) * kR);
      for (let ai = 0; ai < NA; ai++, i++) { const a = ai / NA * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, y = H(x, z), w = WATER; LSD = r > 2600 ? LAKESD : -50; localToW(x, z, y, v0); pos.set([v0.x, v0.y, v0.z], i * 3); setC(i, x, z, y, w); } }
    const idx = new Uint32Array(NA * 3 + (NR - 2) * NA * 6); let k = 0;
    for (let ai = 0; ai < NA; ai++) { idx[k++] = 0; idx[k++] = 1 + (ai + 1) % NA; idx[k++] = 1 + ai; }
    for (let ri = 1; ri < NR - 1; ri++) for (let ai = 0; ai < NA; ai++) { const a0 = 1 + (ri - 1) * NA, a1 = a0 + NA, p = a0 + ai, q = a0 + (ai + 1) % NA, p2 = a1 + ai, q2 = a1 + (ai + 1) % NA; idx[k++] = p; idx[k++] = q; idx[k++] = p2; idx[k++] = q; idx[k++] = q2; idx[k++] = p2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.setAttribute('aWet', new THREE.BufferAttribute(wet, 1)); g.setAttribute('aCoast', new THREE.BufferAttribute(coast, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 1, metalness: 0 });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, terrU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWet, aCoast; varying float vWet, vCoast; varying vec3 vWP; varying vec3 vWN;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvWet = aWet; vCoast = aCoast; vWP = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          uniform sampler2D tRoad, tRoadH, tReg, tRegH, tLand, tMid; uniform float uMidR, uNM; uniform vec3 uN0, uU0, uE0; uniform float uHazeL; uniform float uRoadR, uRegR, uDetail, uGK, uF, uGlow, uHeadW, uFeet, uRoadK; uniform vec3 uSkyW, uSunW; varying float vWet, vCoast; varying vec3 vWP; varying vec3 vWN;
          float wetF(){ return max(smoothstep(-.2, .2, vWet), smoothstep(-.25, .25, vCoast)); }
          ${hashGLSL}
          ${E.SHADE_GLSL}
          // the light along the roads: dark until the front reaches the point (distance from the hill × 1.15 ≈ along the road),
          // a brighter head at the front, the track itself bright, the dust round it glowing, the towns' lamps a soft pool
          vec3 roadGlow(){
            if (uGlow <= 0.) return vec3(0.);
            vec2 q = vWP.xz; float r = length(q), dd = r * 1.15, bh = uF - dd;
            float on = smoothstep(0., max(4., dd * .05), bh); if (on <= 0.) return vec3(0.);
            float head = exp(-bh / max(uHeadW, 1.));
            vec2 ru = (q + uRoadR) / (2. * uRoadR), gu = (q + uRegR) / (2. * uRegR);
            float core = 0., halo = 0.;
            if (ru.x > 0. && ru.x < 1. && ru.y > 0. && ru.y < 1.) { core = smoothstep(.8, 1., texture2D(tRoad, ru).r); halo = texture2D(tRoadH, ru).g; }
            float wN = smoothstep(2300., 2900., r), cd = length(cameraPosition - vWP);
            vec4 rg = texture2D(tReg, gu), rh = texture2D(tRegH, gu);
            vec2 mu2 = (q + uMidR) / (2. * uMidR); vec4 mg = texture2D(tMid, mu2); float wR = smoothstep(50000., 58000., r);
            float coreF = mix(smoothstep(.3, .9, mg.r) * smoothstep(1200., 4000., cd), smoothstep(.25, .85, rg.r) * (1. - .7 * smoothstep(3e4, 2e5, cd)), wR);
            float haloF = mix(mg.g * .7 * smoothstep(3e3, 3e4, cd), rh.g * smoothstep(4e3, 4e4, cd), wR);
            core = mix(core, coreF, wN); halo = mix(halo * .6, haloF, wN); float town = rh.b * wN;
            float far = smoothstep(3000., 40000., r);                                      // far roads are seen from high up: broader light
            town *= smoothstep(2500., 25000., cd);
            return vec3(1., .64, .3) * (core * mix(.2, .75, far) * mix(.6, 1., smoothstep(30., 400., cd)) + halo * mix(.05, .6, far) + town * .0) * on * (.55 + .6 * head) * uGlow;
          }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          { vec2 q = vWP.xz; float dist = length(vWP - cameraPosition);
            float det = uDetail * (1. - smoothstep(600., 4000., dist));                  // fine detail only near (no far shimmer)
            float slope = 1. - clamp(vWN.y, 0., 1.);
            vec3 c = diffuseColor.rgb;
            if (vWet < .5) {
              float n = fb(q * .045), f = fb(q * .7), g = fb(q * 3.1);
              c *= mix(1., mix(.86, 1.1, n) * mix(.93, 1.05, f), det);
              c = mix(c, c * vec3(.62, .68, .5), smoothstep(.55, .75, fb(q * .9 + 4.)) * det * .55);               // dry grass, darker patches
              c = mix(c, vec3(.82, .76, .66), smoothstep(.05, .35, slope) * smoothstep(.55, .7, fb(q * .35 + 9.)) * .45); // limestone outcrops on the slopes
              float grove = smoothstep(.62, .7, vn(q * .16 + 2.3)) * smoothstep(.35, .8, fb(q * .012 + 1.)) * (1. - smoothstep(1800., 6000., length(vWP.xz)));
              c = mix(c, vec3(.27, .29, .2), grove * .6 * smoothstep(.3, .85, vn(q * .9)));                      // olive groves seen from far: dark dots
              c = mix(c, c * vec3(1.12, 1.06, .96) + .03, smoothstep(.62, .78, fb(q * 1.6 + 2.)) * .18 * det);      // pale stony ground
              c = mix(c, vec3(.4, .36, .3), smoothstep(.74, .8, fb(q * 2.4 + 7.)) * det * .5);                      // scattered stones
              vec2 ru = (vWP.xz + uRoadR) / (2. * uRoadR);
              if (ru.x > 0. && ru.x < 1. && ru.y > 0. && ru.y < 1.) { float rd = texture2D(tRoad, ru).r; c = mix(c, vec3(.8, .7, .54) * (.9 + .15 * g), rd * .8 * uRoadK); }
            } else c *= .9 + .1 * vn(q * .002);
            c = mix(c, vec3(.05, .075, .1) * (.9 + .1 * vn(q * .002)), wetF());
            diffuseColor.rgb = c; }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { float wf = wetF(); vec3 v = normalize(cameraPosition - vWP); float fr = pow(1. - clamp(v.y, 0., 1.), 4.); totalEmissiveRadiance += uSkyW * (.015 + .1 * fr) * wf; }`)
        .replace('#include <fog_fragment>', `if (uGK > 0.) { vec3 n = normalize(vWP - vec3(0., -${E.R_E.toFixed(1)}, 0.)), v = normalize(cameraPosition - vWP); float mu = max(dot(n, v), 0.), ms = min(dot(n, uSunW), uNM);
            vec3 pp = n.x * uN0 + n.y * uU0 + n.z * uE0; float lat = asin(clamp(pp.z, -1., 1.)), lon = atan(pp.y, pp.x);
            vec2 uv = vec2((lon + 3.14159265) / 6.2831853, (lat + 1.5707963) / 3.14159265);
            float land = smoothstep(.38, .62, texture2D(tLand, uv).r), rel = vn(uv * vec2(900., 450.)) * .6 + vn(uv * vec2(2400., 1200.)) * .4;
            float latd = abs(lat) * 57.3, grn = clamp(smoothstep(38., 52., latd) + (1. - smoothstep(8., 18., latd)) * .9, 0., 1.) * (.6 + .4 * vn(uv * vec2(60., 30.)));
            vec3 gc = eShade(ms, min(land, 1. - wetF()), rel, grn, 0.) * (.3 + 1.5 * max(dot(normalize(vWN), normalize(vec3(.55, .5, -.67))), 0.)) / 1.05;   // round 14: a lower moon, the Judean hills and the rift in relief   // round 10: moonlight on the real relief (flat ground = the globe's own shade, so the patch edge never shows)   // (the patch is tiny against the terminator: no warm terminator line flashing over it)
            float hz = 1. - exp(-length(cameraPosition - vWP) / uHazeL); gc = mix(gc, eHaze(ms), clamp(hz * .12 + pow(1. - mu, 9.) * .6, 0., 1.));
            gl_FragColor.rgb = mix(gl_FragColor.rgb, gc, uGK); }
          gl_FragColor.rgb += roadGlow() + vec3(1., .7, .38) * uFeet * exp(-length(vWP.xz - vec2(.6, .4)) / 2.6) * .9;
          #include <fog_fragment>`); };
    m.customProgramCacheKey = () => 'ol-terrain-r2';
    const terr = new THREE.Mesh(g, m); terr.receiveShadow = terr.castShadow = true; terr.frustumCulled = false; S.add(terr);
  }
  function localToW(x, z, y, out) { return E.localToWorld(x, z, y, out); }

  // ---------------------------------------------------------------- materials
  const wallM = (base, key, { win = 0 } = {}) => { const m = new THREE.MeshStandardMaterial({ color: base, roughness: .92 });
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp4 = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwp4 = instanceMatrix * wp4;\n#endif\nvWP = (modelMatrix * wp4).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;\n' + hashGLSL)
        .replace('#include <map_fragment>', `#include <map_fragment>
          { vec3 N = normalize(vWN); vec2 q = abs(N.y) > .7 ? vWP.xz : (abs(N.x) > abs(N.z) ? vWP.zy : vWP.xy);
            float big = fb(q * .08 + 3.1), fine = fb(q * .9), course = smoothstep(.42, .5, fract(q.y * 1.1 + floor(q.x * .55) * .37)) * (1. - abs(N.y));
            vec3 c = diffuseColor.rgb * mix(.84, 1.1, big) * mix(.93, 1.05, fine) * (1. - course * .06);
            c *= mix(1., .84, smoothstep(.62, .8, fb(vec2(q.x * 1.2, q.y * .15))) * (1. - abs(N.y)));
            ${win ? `{ float side = 1. - abs(N.y); vec2 cell = vec2(q.x * .32, q.y * .3); vec2 f = fract(cell), ci = floor(cell);
              vec2 fw = max(fwidth(cell), vec2(1e-4)); float aa = clamp(max(fw.x, fw.y) * 3.5, 0., 1.);
              float hx = smoothstep(.38 - fw.x, .38 + fw.x, f.x) * (1. - smoothstep(.62 - fw.x, .62 + fw.x, f.x)), hy = smoothstep(.35 - fw.y, .35 + fw.y, f.y) * (1. - smoothstep(.7 - fw.y, .7 + fw.y, f.y));
              float hole = mix(hx * hy * step(.55, hh(ci + 7.)), .038, aa) * side;   // small dark openings: doors and windows (filtered, no shimmer far off)
              c *= 1. - hole * .72; }` : ''}
            diffuseColor.rgb = c; }`); };
    m.customProgramCacheKey = () => 'ol-wall-' + key; return m; };
  const M = { stone: wallM('#dcc8a2', 'a'), stone2: wallM('#c9b08a', 'b'), pale: wallM('#efe6d2', 'c'), house: wallM('#d4be98', 'h', { win: 1 }), house2: wallM('#c4a47e', 'h2', { win: 1 }),
    dark: K.std('#1c140e', { roughness: 1 }), shade: K.std('#3a2e24', { roughness: 1 }), roof: K.std('#9c8a6c', { roughness: .95 }), gold: K.std('#d2a650', { roughness: .4, metalness: .45 }),
    wood: K.std('#5a4028', { roughness: .9 }), leaf: K.std('#6c7458', { roughness: .9 }), leafD: K.std('#565e46', { roughness: .9 }), trunk: K.std('#4a3a2a', { roughness: .95 }), rock: wallM('#a89a84', 'r') };
  const place = (o, x, z, dy = 0) => { o.position.set(x, H(x, z) + dy, z); S.add(o); return o; };
  const box = (w, h, d, x, z, mat, { y = null, ry = 0, cast = true } = {}) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, (y ?? H(x, z)) + h / 2, z); b.rotation.y = ry; b.castShadow = cast; b.receiveShadow = true; S.add(b); return b; };

  const nBeforeCity = S.children.length;
  // ---------------------------------------------------------------- Jerusalem (from the Mount: the east wall over the Kidron, the Temple, the Antonia)
  const CITY = [[330, -700], [120, -705], [-150, -700], [-420, -690], [-560, -1150], [-430, -1650], [60, -1750], [300, -1350]];   // x north, z east
  const TMB = { x0: -150, x1: 170, z0: -985, z1: -705, top: -30 };   // the Temple Mount's platform
  const inCity = (x, z) => inPoly(x, z, CITY);
  // walls with towers and a toothed top
  { const crenG = new THREE.BoxGeometry(1.3, 1.5, 1.3), cren = []; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    for (let i = 0; i < CITY.length; i++) { const [ax, az] = CITY[i], [bx, bz] = CITY[(i + 1) % CITY.length], L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az);
      const n = Math.ceil(L / 30);
      for (let j = 0; j < n; j++) { const k0 = j / n, k1 = (j + 1) / n, x = lerp(ax, bx, (k0 + k1) / 2), z = lerp(az, bz, (k0 + k1) / 2), y = Math.min(H(lerp(ax, bx, k0), lerp(az, bz, k0)), H(lerp(ax, bx, k1), lerp(az, bz, k1))) - 3;
        const wl = L / n + .5, wh = 16 + (x > -160 && x < 175 && az > -720 ? 8 : 0); const w = box(3.6, wh, wl, x, z, M.stone2, { y }); w.rotation.y = ry;
        for (let c = 0; c < wl / 2.6; c++) { const kk = (c + .5) / (wl / 2.6) - .5; cren.push(m4.compose(V(x + Math.sin(ry) * kk * wl, y + wh + .7, z + Math.cos(ry) * kk * wl), q4.setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1)).clone()); } }
      for (let j = 0; j <= Math.floor(L / 75); j++) { const k = j / Math.max(1, Math.floor(L / 75)), x = lerp(ax, bx, k), z = lerp(az, bz, k), y = H(x, z) - 3;
        box(9, 26, 9, x, z, M.stone, { y }).rotation.y = ry; box(10.4, 1.4, 10.4, x, z, M.stone2, { y: y + 26 }).rotation.y = ry;   // a tower and its cornice
        for (const [dx, dz] of [[-4, -4], [4, -4], [-4, 4], [4, 4], [0, -4], [0, 4], [-4, 0], [4, 0]]) cren.push(m4.compose(V(x + dx * Math.cos(ry) + dz * Math.sin(ry), y + 28.1, z - dx * Math.sin(ry) + dz * Math.cos(ry)), q4.setFromEuler(new THREE.Euler(0, ry, 0)), V(1.1, 1.4, 1.1)).clone()); } }
    const inst = new THREE.InstancedMesh(crenG, M.stone2, cren.length); cren.forEach((mm, i) => inst.setMatrixAt(i, mm)); inst.castShadow = inst.receiveShadow = true; S.add(inst); }
  // the Temple Mount: retaining walls, the paved court, the porticoes (Solomon's Porch along the east side, facing us: a deep shade
  // under a long roof), the Royal Stoa on the south side, the inner courts, the white and gold sanctuary facing east
  { const { x0, x1, z0, z1, top } = TMB, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = -56;
    box(x1 - x0, top - base, z1 - z0, cx, cz, M.stone, { y: base });
    box(26, 20, z1 - z0 - 10, x0 + 13, cz, M.pale, { y: top });  box(20, 7, z1 - z0 - 14, x0 + 12, cz, M.dark, { y: top + 2, cast: false }).position.x = x0 + 25.6;   // the Royal Stoa and its shaded colonnade
    box(x1 - x0 - 30, 1.6, 14, cx + 6, z1 - 9, M.pale, { y: top + 11 }); box(x1 - x0 - 32, 10.5, 9, cx + 6, z1 - 10, M.shade, { y: top, cast: false });   // Solomon's Porch: roof and shade
    for (let i = 0; i < 26; i++) box(1.2, 10.6, 1.2, x0 + 22 + i * ((x1 - x0 - 34) / 25), z1 - 4.6, M.pale, { y: top });                                  // its front columns
    box(14, 1.6, z1 - z0 - 40, x1 - 8, cz, M.pale, { y: top + 10 });                                                                                   // the north portico
    for (const [w, d, x, z] of [[104, 4, cx + 10, -800], [104, 4, cx + 10, -930], [4, 130, cx - 42, -865], [4, 130, cx + 62, -865]]) box(w, 13, d, x, z, M.pale, { y: top });   // the inner courts' walls
    box(30, 40, 64, cx + 10, -885, M.pale, { y: top });                 // the sanctuary
    box(46, 38, 12, cx + 10, -850, M.pale, { y: top });                 // the porch, facing east (toward the Mount) …
    box(60, 14, 12, cx + 10, -850, M.pale, { y: top + 38 });            // … wider above, as Herod's porch was
    box(61, 1.3, 12.8, cx + 10, -850, M.stone2, { y: top + 37.4 });     // the cornice between
    box(12, 26, .6, cx + 10, -843.7, M.dark, { y: top + 6, cast: false });   // its open doorway
    box(18, 2.4, .5, cx + 10, -843.6, M.gold, { y: top + 33, cast: false }); // the golden vine over the door
    for (const s of [-17, -10.5, 10.5, 17]) box(1.8, 33, .9, cx + 10 + s, -843.6, M.stone, { y: top + 1 });   // engaged columns
    box(61, 1.0, 12.6, cx + 10, -850, M.gold, { y: top + 52 }); box(31, .8, 64.4, cx + 10, -885, M.gold, { y: top + 40 });
    for (let i = 0; i < 9; i++) box(.5, 1.8, .5, cx + 10 - 28 + i * 7, -850, M.gold, { y: top + 53, cast: false });   // the golden spikes on the roof line
    box(9, 4, 9, cx + 10, -800, M.stone2, { y: top }); }                // the altar in the court (a dark square of stone)
  // the Antonia at the Temple Mount's north-west corner: a block with four towers, the south-east one taller; the Roman banners
  const AN = { x: 210, z: -960 };
  { box(64, 26, 46, AN.x, AN.z, M.stone, { y: -40 });
    for (const [dx, dz, h] of [[-30, 21, 52], [30, 21, 40], [-30, -21, 40], [30, -21, 40]]) { box(14, h, 14, AN.x + dx, AN.z + dz, M.stone2, { y: -40 }); box(15.6, 1.4, 15.6, AN.x + dx, AN.z + dz, M.stone, { y: -40 + h }); } }
  // banners: deep red cloth with a gold edge, rippling in the wind (vertex wave, pure in t); hung on the Antonia's east face and towers
  const banU = { uT: { value: 0 }, uGust: { value: 0 } };
  const banM = new THREE.MeshStandardMaterial({ color: '#a01e16', roughness: .75, side: THREE.DoubleSide, emissive: new THREE.Color('#3a0805') });
  banM.onBeforeCompile = sh => { Object.assign(sh.uniforms, banU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uGust; varying vec2 vUv2;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vUv2 = uv; float hang = 1. - uv.y; float ph = position.x * .9 + modelMatrix[3][0] * .13;
        transformed.z += (sin(hang * 4.2 - uT * 2.3 + ph) * .35 + sin(hang * 9. - uT * 3.7 + ph * 1.7) * .12) * hang * (1. + 1.6 * uGust);
        transformed.x += sin(hang * 3. - uT * 1.7 + ph) * .12 * hang * (1. + uGust);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vUv2;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float edge = step(vUv2.x, .09) + step(.91, vUv2.x) + step(vUv2.y, .05) + step(.93, vUv2.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.85, .6, .22), clamp(edge, 0., 1.) * .9); }`); };
  banM.customProgramCacheKey = () => 'ol-banner';
  const banners = [];
  const banner = (w, h, x, y, z, ry = 0) => { const g = new THREE.PlaneGeometry(w, h, 6, 20); g.translate(0, -h / 2, 0); const b = new THREE.Mesh(g, banM); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = true; S.add(b); banners.push(b); return b; };
  banner(6, 17, AN.x - 12, -15, AN.z + 23.4); banner(6, 17, AN.x + 8, -15, AN.z + 23.4); banner(6.5, 22, AN.x - 30, 10, AN.z + 28.4);
  { const onWall = (x, ai, extra) => { const [ax, az] = CITY[ai], [bx, bz] = CITY[ai + 1], k = (x - ax) / (bx - ax), z = lerp(az, bz, k), y = Math.min(H(ax, az), H(bx, bz)) - 3 + 16 + extra;
      return [x, Math.min(y, H(x, z) - 3 + 16 + extra) - .4, z + 2.0]; };
    banner(5, 12, ...onWall(250, 0, 0)); banner(5, 14, ...onWall(-20, 1, 8)); banner(5, 14, ...onWall(80, 1, 8)); }
  // the standards on the towers: a pole, a crossbar, a square red cloth and a gold disc above
  for (const [x, y, z] of [[AN.x - 30, 13.4, AN.z + 21], [AN.x + 30, 1.4, AN.z + 21], [AN.x - 30, 1.4, AN.z - 21], [AN.x + 30, 1.4, AN.z - 21]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 13, 6), M.wood); pole.position.set(x, y + 6.5, z); S.add(pole);
    const disc = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), M.gold); disc.position.set(x, y + 13.6, z); S.add(disc);
    banner(4.2, 4.4, x, y + 12, z + .3); }
  // the houses: flat-roofed blocks of two stones, packed, rising west; upper rooms, parapets, small dark openings; instanced
  { const r = rng(808), hg = new THREE.BoxGeometry(1, 1, 1), A = [[], []], C = [[], []], up = [], par = []; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    let n = 0; while (A[0].length + A[1].length < 3600 && n++ < 50000) { const x = -560 + r() * 880, z = -700 - r() * 1060; if (!inCity(x, z)) continue;
      if (x > TMB.x0 - 6 && x < TMB.x1 + 6 && z < TMB.z1 + 6 && z > TMB.z0 - 6) continue; if (Math.hypot(x - AN.x, z - AN.z) < 50) continue;
      if (Math.abs(z + 700) < 12 || Math.abs(z + 1750 - (x + 430) * .2) < 10) continue;
      const w = 6 + r() * 7, d = 6 + r() * 7, h = 4.5 + r() * 4.5 + (r() < .14 ? 4.5 : 0), y = H(x, z) - 1.5, ry = .08 * (r() - .5), q = q4.setFromEuler(new THREE.Euler(0, ry, 0)).clone(), k = r() < .62 ? 0 : 1;
      A[k].push(m4.compose(V(x, y + h / 2, z), q, V(w, h, d)).clone()); const b = .84 + r() * .24; C[k].push(new THREE.Color(b, b * (.95 + r() * .06), b * (.88 + r() * .1)));
      if (r() < .3) { const uw = w * (.35 + r() * .2), ud = d * (.35 + r() * .2); up.push(m4.compose(V(x + (r() - .5) * w * .3, y + h + 1.6, z + (r() - .5) * d * .3), q, V(uw, 3.2, ud)).clone()); }
      if (r() < .55) par.push(m4.compose(V(x, y + h + .35, z), q, V(w + .3, .7, d + .3)).clone()); }
    A.forEach((L, k) => { const inst = new THREE.InstancedMesh(hg, k ? M.house2 : M.house, L.length); L.forEach((mm, i) => { inst.setMatrixAt(i, mm); inst.setColorAt(i, C[k][i]); }); inst.castShadow = inst.receiveShadow = true; S.add(inst); });
    for (const [L, m] of [[up, M.house], [par, M.stone2]]) { const inst = new THREE.InstancedMesh(hg, m, L.length); L.forEach((mm, i) => inst.setMatrixAt(i, mm)); inst.castShadow = inst.receiveShadow = true; S.add(inst); } }
  // Herod's palace towers on the west wall
  for (const [x, z, h] of [[40, -1735, 42], [10, -1730, 36], [-20, -1726, 32]]) { box(13, h, 13, x, z, M.stone); box(14.6, 1.4, 14.6, x, z, M.stone2, { y: H(x, z) + h }); }

  const CITYOBJ = S.children.slice(nBeforeCity);   // round 5: faded out from the air (a grey slab from above); the lamps carry the city
  const CITYMAT = [...new Set(CITYOBJ.map(o => o.material).filter(Boolean))]; CITYMAT.forEach(m => { m.transparent = true; });
  // ---------------------------------------------------------------- olive trees on the Mount (near ones in 3D; far groves are dots in the terrain)
  // ---------------------------------------------------------------- olive trees on the Mount (near ones in 3D; far groves are dots in the terrain)
  const olive = (x, z, h, seed) => { const tr = K.tree({ seed, height: h, trunk: .22, depth: 4, spread: .75, up: .2, twig: 0, mat: M.trunk, layer: 0 }); tr.position.set(x, H(x, z) - .1, z); S.add(tr);
    const r = rng(seed), n = 420, geo = new THREE.IcosahedronGeometry(.2, 1), inst = new THREE.InstancedMesh(geo, r() < .5 ? M.leaf : M.leafD, n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = r() * 6.283, rr = Math.pow(r(), .7) * h * .5, y = H(x, z) + h * (.48 + r() * .4) - rr * .25; m4.compose(V(x + Math.cos(a) * rr, y, z + Math.sin(a) * rr), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * .6, r() * 3, r() * .6)), V(1.4, .55, 1).multiplyScalar(.55 + r() * .8)); inst.setMatrixAt(i, m4); }
    inst.castShadow = true; inst.receiveShadow = true; S.add(inst); };
  // (kept off the skyline behind the group in the first view (north, 60–125°) and off the far horizon after the turn (≈ 40–58°))
  for (const [hdg, dist, h] of [[-38, 30, 5.2], [-27, 52, 6], [-55, 22, 4.6], [27, 30, 5.4], [64, 46, 5.6], [-80, 38, 5.6], [205, 34, 5], [240, 28, 4.8], [-110, 48, 5.8], [-20, 95, 6.2], [34, 64, 6]]) {
    const hh = ((hdg % 360) + 360) % 360; if (hh > 170 && hh < 350 && dist < 44) continue;   // round 2: the arc passes south of the group
    const p = hd(hdg).multiplyScalar(dist); olive(p.x, p.z, h, (hdg * 7 + dist) | 0); }
  // groves down the west face and along the ridge (instanced clumps: a dark crown on a short trunk), kept off the paths
  { const r = rng(4411), geo = new THREE.IcosahedronGeometry(1, 1), items = []; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    const nearPath = (x, z) => { for (const k in PATHS) { const p = PATHS[k]; for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], dx = bx - ax, dz = bz - az, kk = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz + 1e-6)); if (Math.hypot(x - ax - dx * kk, z - az - dz * kk) < 9) return true; } } return false; };
    let n = 0; while (items.length < 700 && n++ < 60000) { const a = r() * 6.283, d = 70 + Math.pow(r(), 1.4) * 1900, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (inCity(x, z) || nearPath(x, z) || vnoise(x * .012 + 3, z * .012) < .45) continue;
      { const hdg = Math.atan2(x, -z) / D2R; if (hdg > 32 || hdg < -75 || d > 900) continue; }   // open skyline behind the group (north) and toward the far horizon
      const s = 1.6 + r() * 1.1, y = H(x, z); items.push(m4.compose(V(x, y + s * .9, z), q4.setFromEuler(new THREE.Euler(0, r() * 6, 0)), V(s, s * .72, s)).clone()); }
    const inst = new THREE.InstancedMesh(geo, M.leaf, items.length); items.forEach((mm, i) => inst.setMatrixAt(i, mm)); inst.castShadow = true; inst.receiveShadow = true; S.add(inst); }
  // Bethany behind the hill: a few houses (seen as the camera rises)
  { const r = rng(77); for (let i = 0; i < 26; i++) { const x = -820 + (r() - .5) * 180, z = 1700 + (r() - .5) * 160; box(6 + r() * 4, 4 + r() * 3, 6 + r() * 4, x, z, M.house, { y: H(x, z) - 1 }); } }

  // ---------------------------------------------------------------- the people: the eleven round the one man — a knot, not a row
  const skinM = K.std('#7a5236', { roughness: .8 }), hairM = K.std('#1e150f', { roughness: 1 });
  const mat = c => K.std(c, { roughness: .95, side: THREE.DoubleSide });
  const JX = 1.1, JZ = .7;
  const kingM = mat('#b9a88a'), kingC = mat('#8c7a5e');     // the same plain undyed robe and darker head cloth as in part 2 — no mark, no glow
  const king = P.robeMan({ h: 1.76, mat: kingM, cloth: kingC, skin: skinM, head: 'cloth' }); P.headwear(king, 'cloth', { dark: hairM }); place(king, JX, JZ); king.userData.ph = .37;
  // [x north, z east, 'stand'|'rock', head, height, broad, robe, mantle, facing ('J' him | 'C' the Antonia | heading), seat height]
  const CAST = [
    [2.9, -2.6, 'stand', 'cloth', 1.76, 1.07, '#6e5a44', '#4a3e30', 0],          // 0 Peter: points at the city
    [2.1, -.9, 'stand', 'turban', 1.72, 1.0, '#5e5a48', '#8a7454', 'J'],          // 1 asks (Q6) with an open hand
    [3.05, 1.05, 'rock', 'hood', 1.7, 1.02, '#7c6650', '#5a4a3a', 'J', .46],      // 2 sits on a rock
    [-2.35, .45, 'rock', 'bare', 1.74, 1.04, '#4e5258', '#6a5844', 'J', .42],     // 3 sits, bare-headed
    [-1.7, -3.55, 'rock', 'cloth', 1.68, .98, '#7d5a3e', '#4c4440', 'C', .36],    // 4 sits low, forearms on his knees, toward the city
    [-3.05, -.95, 'stand', 'hood', 1.78, 1.05, '#665848', '#3e3a36', 'J'],        // 5 leans on a staff
    [.95, -3.25, 'stand', 'turban', 1.7, .96, '#8a7356', '#55606a', 'C'],         // 6
    [3.65, -2.45, 'stand', 'cloth', 1.75, 1.03, '#5d4c3c', '#746450', 'C'],       // 7 his hand on his chest
    [-.55, -4.95, 'stand', 'bare', 1.69, .97, '#6a5a4a', '#5f503e', 'C'],         // 8 hands clasped behind his back
    [2.55, 2.75, 'stand', 'hood', 1.73, 1.0, '#806c52', '#4a4440', 'J'],          // 9
    [-.9, 4.6, 'stand', 'cloth', 1.78, 1.06, '#5a5048', '#6a5a46', 'C'],          // 10 turns from the walls to the far horizon (N28c)
  ];
  const AN0 = { x: 210, z: -960 };
  for (const c of CAST) { c[0] *= .88; c[1] *= .84; }   // a knot
  const men = CAST.map(([x, z, kind, head, h, b, robe, mant, face, seat], i) => {
    const g = P.robeMan({ h, broad: b, mat: mat(robe), cloth: mat(mant), skin: skinM, head: head === 'hood' ? 'hood' : 'cloth' });
    P.headwear(g, head === 'turban' || head === 'bare' ? head : 'cloth', { mat: mat(mant), dark: hairM });
    const h0 = face === 'J' ? headingTo(x, z, JX, JZ) : face === 'C' ? headingTo(x, z, AN0.x, AN0.z) : face;
    place(g, x, z); g.rotation.y = yawOf(h0);
    const U = g.userData; Object.assign(U, { ph: (i * .618 + .13) % 1, h0, x0: x, z0: z, kind, seat: seat || 0, i });
    if (kind === 'rock') { const bk = hd(h0).multiplyScalar(-.06), rk = P.rock(M.rock, { w: .78, d: .62, top: seat, seed: i * 3 + 1 }); rk.position.set(x + bk.x, H(x, z), z + bk.z); rk.rotation.y = i * 1.7; S.add(rk); }
    U.arms.forEach(A => A.fo.scale.set(.74, 1, .74));
    return g; });
  // the order heads turn after Peter's arm: by distance from him, with a little of each man's own hesitation
  men.forEach((g, i) => { const U = g.userData; U.dl = i === 0 ? 0 : .25 + Math.hypot(U.x0 - CAST[0][0], U.z0 - CAST[0][1]) * .2 + ((i * .37) % .3); });
  // 5's staff: planted a little forward of his right foot, his right hand round it (BODY-CHECK §4: the hand at the grip)
  { const g = men[5], U = g.userData, s = U.s, B0 = V(.36 * s, 0, -.34 * s), G0 = V(.3 * s, 1.08 * s, -.2 * s), dir = G0.clone().sub(B0).normalize();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.018, .024, 1.9, 7), M.wood); st.position.copy(B0).addScaledVector(dir, .95); st.quaternion.setFromUnitVectors(V(0, 1, 0), dir); st.castShadow = true; g.add(st); U.grip = G0; }
  // who walks out along which road when the light runs (Q6a): [man, heading of his road]
  const WALKERS = [[6, 355], [8, 276], [1, 92], [9, 140]];
  const wrapD = a => ((a + 540) % 360) - 180;
  const blendH = (a, b, k) => a + wrapD(b - a) * k;
  const shoulder = (g, sd) => { const U = g.userData; return V(sd * .235 * U.s, U.hipY + U.torsoH - .04 * U.s, 0); };
  const restHand = (g, sd) => { const U = g.userData, Sh = shoulder(g, sd), r = (U.la + U.lb) * .96; return Sh.add(V(sd * Math.sin(.1) * r, -Math.cos(.1) * r, -.04)); };
  const toRoot = (g, w) => w.clone().applyAxisAngle(V(0, 1, 0), -g.rotation.y);
  // turning in place: small steps (one foot lifts, then the other) under the robe — the feet never slide
  const stepFeet = (g, k01) => { const U = g.userData, u = clamp(k01), l0 = Math.max(0, Math.sin(clamp(u * 2) * Math.PI)), l1 = Math.max(0, Math.sin(clamp(u * 2 - 1) * Math.PI));
    return [{ u: .09 * U.s, lift: .04 * l0 }, { u: -.07 * U.s, lift: .04 * l1 }]; };
  const HORIZON = 78;   // the far horizon he turns to (north-north-west: Samaria, and on to the ends of the earth)
  // round 8 (2026-11-20, owner: "사람 회전이 이상한 게 있어, 팔 한쪽도 반대로 꺾이고") — body check of every figure every 0.2 s found:
  //   * the one man spun 310° (lerp(328, 18) went the long way round) and his right hand's target swung behind his back → the elbow
  //     pointed into his chest; the men walking out spun on the spot (up to 18°/frame) with their planted feet sliding 15–18 cm a frame;
  //   * head-and-torso turns flipped 39° in one frame when the thing they looked at passed behind them (wrapD jumps at ±180°).
  // turnSteps: a turn in place as n real steps — each step one foot lifts and swings while the body pivots on the other, planted
  // foot (its world position held), so no foot slides. Pure function of k (0..1). Returns { h (heading), pos (root, world), feet }.
  const FOOT = (U, i, u) => V((i ? 1 : -1) * .1 * U.s, 0, -u);   // a foot's place in the root frame (as pose() puts the ankle)
  function turnSteps(g, P0, h0, h1, k, dur) {
    const U = g.userData, s = U.s, D = wrapD(h1 - h0), n = Math.max(1, Math.ceil(Math.abs(D) / 50), Math.round(dur / .8)), u0 = [.09 * s, -.07 * s];
    let h = h0, pos = P0.clone(); const kk = clamp(k) * n, j = Math.min(n - 1, Math.floor(kk)), f = kk - j;
    const rotT = (v, hh) => v.clone().applyAxisAngle(V(0, 1, 0), yawOf(hh));
    for (let q = 0; q <= j; q++) { const piv = q % 2 ? 0 : 1, a = q < j ? 1 : ss(0, 1, f), hq = h0 + D * q / n, hn = hq + D / n * a;   // even steps pivot on the right foot (the left lifts)
      const Fp = pos.clone().add(rotT(FOOT(U, piv, u0[piv]), hq)); pos = Fp.sub(rotT(FOOT(U, piv, u0[piv]), hn)); h = hn; }
    const lift = .04 * Math.sin(Math.PI * clamp(f)), lifted = j % 2 ? 1 : 0;
    return { h, pos, feet: [{ u: u0[0], lift: lifted === 0 ? lift : 0 }, { u: u0[1], lift: lifted === 1 ? lift : 0 }] }; }
  // a head/torso turn toward heading hw from body heading `body`: shortest way, but fading to straight ahead as the target passes
  // behind (|rel| 120°→175°), so the turn is continuous through ±180° instead of flipping sides
  const relLook = (hw, body) => { const r = wrapD(hw - body); return r * (1 - ss(120, 175, Math.abs(r))) * D2R; };
  function people(t) {
    const tT = T, k = (t0, U, d = .95) => ss(t0 + U.dl, t0 + U.dl + d, t);
    // the one man: alive, still; he listens (head to whoever speaks), and at N28c his right hand opens toward the far horizon
    { const U = king.userData, s = U.s, tk = (t - tT.open[0]) / (tT.turn[1] - tT.open[0]);
      const ts = turnSteps(king, V(JX, H(JX, JZ), JZ), 328, 378, eio(tk), tT.turn[1] - tT.open[0]), body = ts.h;   // round 8: 328 → 378 (= 18), not back round through 0
      king.rotation.y = yawOf(body); king.position.copy(ts.pos); king.position.y = H(ts.pos.x, ts.pos.z);
      const id = P.idle(t, U.ph, { s }), gk = eio((t - tT.open[0]) / (tT.open[1] - tT.open[0])) * (1 - eio((t - tT.crane - 1.2) / 1.8));
      let hw = blendH(blendH(headingTo(JX, JZ, CAST[0][0], CAST[0][1]), headingTo(JX, JZ, CAST[1][0], CAST[1][1]), ss(tT.ask[0], tT.ask[1], t)), HORIZON, ss(tT.open[0], tT.open[1] + .5, t));
      const hy = clamp(relLook(hw, body), -1.1, 1.1);
      const Sh = shoulder(king, 1), dirR = toRoot(king, hd(body + clamp(wrapD(HORIZON - body), -62, 62))),   /* round 8: the open hand stays in front of his shoulder (it reached 110° round behind him before he had turned) */ hand = Sh.clone().addScaledVector(dirR, (U.la + U.lb) * .78).add(V(0, -.16 * s, 0));
      P.pose(king, { ...id, feet: ts.feet, head: [-.03 + .02 * Math.sin(t * .4), hy * .8], twist: id.twist + hy * .15, hands: [null, restHand(king, 1).lerp(hand, gk)] }); }
    const ant = V(AN0.x - 12, -10, AN0.z + 20);
    men.forEach((g, i) => { const U = g.userData, s = U.s;
      const wk = WALKERS.find(w => w[0] === i), wi = WALKERS.findIndex(w => w[0] === i); let turning = null;
      if (wk && t > tT.walk + wi * .45) {   // walks out along his road: turns toward it in steps, then walks (planted feet throughout)
        const t0 = tT.walk + wi * .45, Dg = Math.abs(wrapD(wk[1] - U.h0)), Td = .6 + Dg / 120, P0 = V(U.x0, 0, U.z0);   // round 8: ≤ ~2.2°/frame, was 18
        if (!U.turnEnd) U.turnEnd = turnSteps(g, P0, U.h0, wk[1], 1, Td);
        if (t < t0 + Td) turning = { ts: turnSteps(g, P0, U.h0, wk[1], (t - t0) / Td, Td), k: ss(0, .7, t - t0) };   // turning: the standing pose below, with its look and hands easing off
        else {
        // the first stride eases in (amt 0 → 1 over 0.8 s, feet blended from where they stood), the distance integrates the same ease
        const e = t - t0 - Td, ea = clamp(e / .8), amt = ea * ea * (3 - 2 * ea), w = P.walk(g, t, t0 + Td, { T: 1.12, L: .5, amt }), dir = hd(wk[1]);
        const dist = (.5 / .56) * (e < .8 ? .8 * (Math.pow(ea, 3) - Math.pow(ea, 4) / 2) : .4 + (e - .8)), B = U.turnEnd.pos;
        if (amt < 1) w.feet = w.feet.map((f, j) => ({ ...f, u: lerp(U.turnEnd.feet[j].u, f.u, amt) }));
        g.rotation.y = yawOf(U.turnEnd.h); g.position.set(B.x + dir.x * dist, 0, B.z + dir.z * dist); g.position.y = H(g.position.x, g.position.z);
        P.pose(g, { ...w, breath: .5, head: [0, 0] }); return; } }
      g.position.set(U.x0, H(U.x0, U.z0), U.z0);
      if (turning) g.position.set(turning.ts.pos.x, H(turning.ts.pos.x, turning.ts.pos.z), turning.ts.pos.z);
      // the body: 10 turns to the far horizon at N28c (eased, small steps); the rest stay where they are
      const tk = (t - tT.turn[0]) / (tT.turn[1] - tT.turn[0]), ts10 = i === 10 ? turnSteps(g, V(U.x0, 0, U.z0), U.h0, HORIZON, eio(tk), tT.turn[1] - tT.turn[0]) : null, body = turning ? turning.ts.h : ts10 ? ts10.h : U.h0; g.rotation.y = yawOf(body);
      if (ts10) g.position.set(ts10.pos.x, H(ts10.pos.x, ts10.pos.z), ts10.pos.z);
      const sit = U.kind === 'rock', id = P.idle(t, U.ph, { s });
      const base = sit ? { ...id, ...P.rockSit(U.seat, s, { lean: i === 4 ? -.3 : -.08 }), side: id.side * .4 } : id;
      if (i === 10) base.feet = ts10.feet;
      if (turning) base.feet = turning.ts.feet;
      // where the head looks: him (they were talking) → the walls after Peter's arm, one after another → (some) back to him at the
      // question → the walls and banners → him as he speaks → the far horizon, one after another
      const pos = g.position, hJ = headingTo(pos.x, pos.z, JX, JZ), hC = headingTo(pos.x, pos.z, ant.x, ant.z);
      let hw = hJ + 8 * Math.sin(t * .23 + U.ph * 7);
      hw = blendH(hw, hC, k(tT.look1, U));
      if (i === 1 || i === 2 || i === 9 || i === 3) hw = blendH(hw, hJ, k(tT.ask[0] + .15, U) * (1 - k(tT.look2, U)));
      hw = blendH(hw, hC, k(tT.look2, U)); hw = blendH(hw, hJ, k(tT.look3, U, .8)); hw = blendH(hw, HORIZON, k(tT.look4, U, 1.1));
      if (i === 10) hw = blendH(hw, HORIZON, ss(tT.turn[0] - .3, tT.turn[0] + .6, t));   // his head leads the turn
      const rel = relLook(hw, body), tw = clamp(rel * .3, sit ? -.2 : -.34, sit ? .2 : .34), hy = clamp(rel - tw, -1.15, 1.15);
      const ex = { ...base, head: [(sit ? .02 : -.04) + .03 * Math.sin(t * .37 + U.ph * 5), hy + .04 * Math.sin(t * .31 + U.ph * 9)], twist: base.twist + tw };
      if (sit) ex.hands = i === 4 ? [V(-.1 * s, U.hipY + base.bob + .02 * s, -.5 * s), V(.12 * s, U.hipY + base.bob + .04 * s, -.48 * s)] : [P.kneeHand(g, -1, base), P.kneeHand(g, 1, base)];
      if (i === 0) {   // Peter: the arm comes up and points across the valley at the Antonia; half down while they talk; up again; down at N28c
        const up = eio((t - tT.point[0]) / (tT.point[1] - tT.point[0])), rel2 = 1 - .42 * eio((t - tT.relax[0]) / (tT.relax[1] - tT.relax[0])) * (1 - eio((t - tT.again[0]) / (tT.again[1] - tT.again[0])));
        const kk = up * rel2 * (1 - eio((t - tT.lower[0]) / (tT.lower[1] - tT.lower[0])));
        const Sh = shoulder(g, 1), dirW = ant.clone().sub(g.position.clone().add(V(0, 1.45, 0))).normalize(), dirR = toRoot(g, dirW), tip = Sh.clone().addScaledVector(dirR.clone().add(V(0, .32, 0)).normalize(), (U.la + U.lb) * .97);
        ex.hands = [null, restHand(g, 1).lerp(tip, kk)]; ex.twist += .1 * kk;
        const hW = relLook(hC, body); ex.head = [ex.head[0] + .02 * kk, lerp(ex.head[1], clamp(hW, -1, 1), clamp(kk * 1.3, 0, 1))]; }
      if (i === 1) { const kq = ss(tT.ask[0], tT.ask[1], t) * (1 - ss(tT.askOff[0], tT.askOff[1], t));   // the question: an open hand toward him
        const Sh = shoulder(g, -1), dirR = toRoot(g, V(JX - pos.x, 0, JZ - pos.z).normalize()), palm = Sh.clone().add(V(0, -.36 * s, 0)).addScaledVector(dirR, .38 * s);
        ex.hands = [restHand(g, -1).lerp(palm, kq), null]; ex.twist += .1 * kq; ex.lean = (ex.lean || 0) - .05 * kq; }
      if (i === 5) ex.hands = [null, U.grip.clone()];
      if (i === 7) ex.hands = [null, V(.06 * s, U.hipY + U.torsoH - .16 * s, -.2 * s)];
      if (i === 8) ex.hands = [V(-.03 * s, U.hipY + .07 * s, .22 * s), V(.03 * s, U.hipY + .09 * s, .225 * s)];   // round 8: behind the back, not inside it
      if (turning) { const kt = turning.k; ex.head = [ex.head[0] * (1 - kt), ex.head[1] * (1 - kt)]; ex.twist = (ex.twist || 0) * (1 - kt);
        if (ex.hands) { ex.handsW = ex.hands.map(h => h ? 1 - kt : 0); } }
      P.pose(g, ex); });
  }

  // ---------------------------------------------------------------- dust in the low sun round the group (tens, slow closed drifts — no wrap, no popping)
  const dustU = { uT: { value: 0 }, uA: { value: 0 }, uPx: { value: Hh / 1920 } };
  { const n = 120, Rr = rng(57), p = new Float32Array(n * 3), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = Rr() * 6.283, d = 2 + Rr() * 16; p[i * 3] = GC.x + Math.cos(a) * d; p[i * 3 + 1] = .3 + Rr() * 3.6; p[i * 3 + 2] = GC.z + Math.sin(a) * d; sd[i] = Rr(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sd, 1));
    const m = new THREE.ShaderMaterial({ uniforms: dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aS; uniform float uT, uPx; varying float vA;
        void main(){ vec3 q = position; q.y += sin(uT * (.11 + .1 * aS) + aS * 40.) * .5; q.x += sin(uT * .23 + aS * 30.) * .6; q.z += cos(uT * .19 + aS * 17.) * .6;
          vec4 mv = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv; float d = -mv.z;
          gl_PointSize = clamp(uPx * (2. + 4. * aS) * 14. / d, 1., 10.); vA = clamp(1.3 - d / 30., 0., 1.) * (.35 + .65 * aS) * (.6 + .4 * sin(uT * .7 + aS * 21.)); }`,
      fragmentShader: `uniform float uA; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c, c) * 14.); gl_FragColor = vec4(vec3(1., .84, .58) * 1.5, a * vA * uA); }` });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; S.add(pts); }

  // ---------------------------------------------------------------- the light: lamps in Jerusalem, in the villages of Judea and Samaria, and the world's roads
  // every lamp's moment is its distance from the hill (× 1.15, ≈ along the roads) — the same front the terrain's road glow uses
  const lamps = [], far = [];
  const RD = (x, z) => Math.hypot(x, z) * 1.15;
  { const r = rng(901);
    let n = 0; while (lamps.length < 2400 && n++ < 60000) { const x = -560 + r() * 880, z = -700 - r() * 1060; if (!inCity(x, z)) continue;
      const y = H(x, z) + 3 + r() * 6; lamps.push({ p: localToW(x, z, y, V()), d: RD(x, z) + r() * 260, b: .35 + r() * .6, s: .6 + r() * .6, f: 220 }); }
    for (let i = 0; i < 40; i++) { const x = TMB.x0 + 20 + r() * 280, z = TMB.z1 - 10 - r() * 260; lamps.push({ p: localToW(x, z, TMB.top + 3, V()), d: RD(x, z) + r() * 120, b: 1.2, s: 1.2, f: 200 }); }   // torches on the Temple courts
  }
  { const r = rng(515);
    const hamlets = []; let n = 0; while (hamlets.length < 300 && n++ < 9000) { const a = r() * 6.283, d = 2500 + Math.pow(r(), 1.3) * 150000, x = Math.cos(a) * d, z = Math.sin(a) * d; H(x, z); if (WATER) continue; if (inCity(x, z)) continue; hamlets.push([[x, z], .5 + r() * .6]); }
    hamlets.push([[-820, 1700], 1.2], [[-200, 600], .5], [[900, 250], .6], [[1500, -900], .7], [[-1600, 900], .6]);
    for (const [[x, z], sz] of [...TOWNS.map(([p, s]) => [p, s * 1.4]), ...hamlets]) { const d0 = RD(x, z), nl = Math.round(6 + sz * 22), rad = 120 + sz * 260;
      for (let i = 0; i < nl; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * rad, xx = x + Math.cos(a) * rr, zz = z + Math.sin(a) * rr; const y = H(xx, zz); if (WATER) continue;
        lamps.push({ p: localToW(xx, zz, y + 3.5, V()), d: d0 + rr * 1.2 + r() * rad * 1.5, b: .45 + r() * .7, s: .75 + r() * .5, f: Math.max(260, d0 * .03) }); } } }
  // round 7: one line from the disciples' feet to every lamp (earth-night burstLines); a lamp lights when its line's head arrives —
  // d = the front value at that moment (line length ÷ the line's speed share lam). The road glow keeps running along the roads.
  const R_E0 = E.R_E, OX = .6, OZ = .4, OY = H(OX, OZ) + .15;   // the origin: between their feet (the terrain's feet glow is centred here)
  const lineLen = P => Math.atan2(Math.hypot(P.x, P.z), P.y + R_E0) * R_E0;   // great-circle metres from the origin, as burstLines measures
  const cellH = (x, z, k) => { const h = Math.sin(Math.round(x / 3000) * 127.1 + Math.round(z / 3000) * 311.7 + k) * 43758.5453; return h - Math.floor(h); };
  // round 8: each lamp's line on its own clock (burstLines late mode), and the lamp lights when that line lands — the city's lamps on
  // 「예루살렘과」 (by 250 m quarter, a pulse each), then the villages of Judea and Samaria by distance, a pulse per village (3 km cell);
  // all landed by c1 + 2.4, so the near ring never stands as a ball in the air at 34–37. Fast off, slowing in (1 − (1 − q)³).
  const rL = rng(1208), LOC = lamps.map((L, i) => { const d = lineLen(L.p), city = i < 2440;
    const ta = city ? T0B.c1 - .45 + .9 * clamp(d / 2600) + .7 * cellH(L.p.x * 12, L.p.z * 12, 2) - .2 + .15 * rL()
                    : T0B.c1 + .35 + 2.0 * Math.pow(clamp(d / 1.5e5), .5) + .55 * cellH(L.p.x, L.p.z, 1) - .25 + .12 * rL();
    const Tl = city ? .38 + .25 * rL() : .4 + .85 * Math.sqrt(clamp(d / 1.5e5)) * (.8 + .4 * rL()), t0 = Math.max(T0B.crane + .3, ta - Tl);
    L.d = (t0 + Tl) * 1000; L.f = 200;   // the lamp's moment = its line's landing (ms of film time; the lamp meshes run on t × 1000)
    return { P: L.p, late: { t0, T: t0 + Tl - t0 }, k: city ? .5 : .85, rest: .05 + .06 * rL(), rho: d * .4 * rL(), hTop: clamp(d * .02, 6, 1500) }; });
  // round 5: the city's own lamps (the first 2,440) in a mesh of their own — from high up they would draw the walls' outline as a
  // textured slab, so they give way to one soft warm glow over Jerusalem as the camera climbs
  const CLAMPS = E.lampPoints(lamps.slice(0, 2440), { px: 5.0, minPx: 1.4 }); CLAMPS.u.uRef.value = 900; S.add(CLAMPS.pts);
  const LAMPS = E.lampPoints(lamps.slice(2440), { px: 5.0, minPx: 1.4 }); LAMPS.u.uRef.value = 900; S.add(LAMPS.pts);
  const JGLOW = E.lampPoints([{ p: localToW(60, -1200, 200, V()), d: 0, b: 1.0, s: 4.2, f: 1 }], { px: 6, minPx: 1 }); JGLOW.u.uRef.value = 1e12; S.add(JGLOW.pts);
  // ---------------------------------------------------------------- the globe (round 3: Natural Earth 1:110m land, data/land-110m.js)
  const GL = E.buildGlobe({ polys: LANDP, texW: 8192 }); S.add(GL.mesh, GL.atm);
  Object.assign(terrU, { tLand: GL.u.tLand, uN0: GL.u.uN0, uU0: GL.u.uU0, uE0: GL.u.uE0, uHazeL: GL.u.uHazeL, uNM: GL.u.uNM });   // before the first render compiles the terrain

  // ---------------------------------------------------------------- round 7 (2026-11-20, owner: "지구로 가면서 밝은 점들이 먼저 나오고 나중에서야 선들이
  // 나오잖아. 제자들 위치에서부터 밝은 점들이 번져 나가며 생기고, lineage-glow 스킬처럼 가는 선들이 밝은 점으로 쏴아악 퍼져서 지구 전체로 번지듯 —
  // 지금 밝은 점 숫자만큼 위치마다 … 그냥 제자들 위치부터"). Rounds 3–6 had a tree of arcs (Jerusalem → 12 hubs → onward), a dim city layer
  // on from the start and a separate wave lighting the world. Now: ONE origin (the spot where the group stood), one thin line to every light —
  // the city's and the villages' lamps above and the same 16,000 lights of the world — and no light before its line's head arrives. The heads
  // ride one front (front(t), shared with the road glow): the city on "예루살렘과", Judea, Samaria, the Mediterranean, the continents, the far
  // side by the end of "내 증인이 되리라". Under N28b a few last lines keep arriving on their own clocks and their lights bloom.
  const JER = [E.LL0[0], E.LL0[1]], v3 = (lo, la) => E.llToWorld(lo, la, 0, V()).sub(V(0, -R_E0, 0)).normalize();   // (the camera's frame)
  const LINEK = .4, LINEDENS = .55;   // round 7: the world's lines — brightness, and how many lines per screen pixel round the hub before they thin out
  const DEEP = a => ss(Math.log(5e3), Math.log(1.5e5), Math.log(Math.max(a, 1))),   /* round 10: night shading from just above the deck (was 4,000–16,000 km) */ CGLOW = .16, SPACEBLOOM = .16, LIFT0 = film.look.lift.clone(), LIFTN = col('#020307');   // round 6 strengths
  const CWARM = [1, .66, .34];
  const CL = E.cityLights({ count: 16000, isLand: GL.isLand, skipWithin: 90000 });
  const GLN = [], lateL = [], D2Rr = Math.PI / 180;
  // round 13, two versions for the owner to compare (?v=a | ?v=b, default b) — one code path, identical up to u 32 (the first lines):
  //   A  the wow pass: one organic wave from Jerusalem (round 12's rhythm), the globe turning on east past Asia and the Pacific, the
  //      Americas lit by the end, the earth richly covered in gold;
  //   B  the witness relay: the twelve, generations of senders, the turn stopping on Korea, Korea's lines leaving on 「지금도」, dark left.
  const VER = new URLSearchParams(location.search).get('v') === 'a' ? 'a' : 'b';
  // ---------------------------------------------------------------- round 13: the relay (owner 2026-11-21: "사람들이 이거 보고 … '그래 나도 전 세계에
  // 사명을 전하는 한 사람이 되자'고 결심들 하게"). The lines are witnesses (Acts 1:8): the twelve leave Jerusalem one by one, then the near
  // region; every city they reach becomes a sender in its turn (a short beat after it lights), and the light hops on — Antioch, Asia, Greece
  // and Rome, Egypt and Africa, Persia and India; then Europe, the steppe and the Silk Road; then the Americas over the Atlantic, China;
  // then Korea. On 「지금도」 the newest generation leaves Korea — a little warmer — toward the parts still dark (Central Asia, Mongolia,
  // Arabia, the Sahel, the far side of the Pacific), still flying at the cut. Impressionistic, roughly the shape of the history; no labels.
  const ND = E.NODE, uv3 = (lo, la) => v3(lo, la).toArray();
  const HUBDEF = [   // [key, [lon, lat], parent, generation]
    ['ANT', ND.ANT, 'JER', 1], ['DAM', ND.DAM, 'JER', 1], ['ALX', ND.ALX, 'JER', 1], ['EPH', ND.EPH, 'JER', 1], ['COR', ND.COR, 'JER', 1], ['ROM', ND.ROM, 'JER', 1],
    ['CYR', ND.CYR, 'JER', 1], ['AXU', ND.AXU, 'JER', 1], ['BAB', ND.BAB, 'JER', 1], ['ARM', [44.5, 40.2], 'JER', 1], ['PER', ND.PER, 'JER', 1], ['ADE', [45.0, 12.8], 'JER', 1],
    ['CON', ND.CON, 'EPH', 2], ['THE', ND.THE, 'COR', 2], ['LYO', ND.LYO, 'ROM', 2], ['MAD', ND.MAD, 'ROM', 2], ['CAR', ND.CAR, 'CYR', 2], ['MER', ND.MER, 'ALX', 2],
    ['ADD', ND.ADD, 'AXU', 2], ['KER', ND.KER, 'ADE', 2], ['EDE', ND.EDE, 'ANT', 2], ['SAMK', ND.SAMK, 'PER', 2],
    ['PAR', ND.PAR, 'LYO', 3], ['LON', ND.LON, 'LYO', 3], ['BER', ND.BER, 'LYO', 3], ['LIS', ND.LIS, 'MAD', 3], ['MOS', ND.MOS, 'CON', 3], ['VIE', ND.VIE, 'THE', 3],
    ['NAI', ND.NAI, 'ADD', 3], ['DEL', ND.DEL, 'KER', 3], ['XIA', ND.XIA, 'SAMK', 3], ['LAG', ND.LAG, 'CAR', 3],
    ['NYC', ND.NYC, 'LON', 4], ['RIO', ND.RIO, 'LIS', 4], ['MEX', ND.MEX, 'LIS', 4], ['KIN', ND.KIN, 'NAI', 4], ['CAP', ND.CAP, 'NAI', 4], ['BEI', ND.BEI, 'XIA', 4],
    ['SIN', ND.SIN, 'KER', 4], ['STO', ND.STO, 'BER', 4],
    ['SEO', ND.SEO, 'BEI', 5], ['TOK', ND.TOK, 'BEI', 5], ['MAN', ND.MAN, 'SIN', 5], ['SYD', ND.SYD, 'SIN', 5], ['BUE', ND.BUE, 'RIO', 5], ['CHI', ND.CHI, 'NYC', 5],
  ];
  const L0 = T0B.c1 + .51, B9 = L0, BEAT = .3, RH = { JER: { ll: [JER[0], JER[1]], ta: L0 - .25, gen: 0, kids: 0 } };
  const gc = (a, b) => Math.acos(clamp(v3(...a).dot(v3(...b)), -1, 1)) * R_E0, hubT = d => .55 + 1.1 * Math.sqrt(d / 1e7);
  const LINES = [];   // the hub lines (the relay's spine)
  { let i12 = 0; for (const [k, ll, par, gen] of HUBDEF) { const P0 = RH[par], d = gc(P0.ll, ll);
      let t0, T; if (gen === 1) { t0 = L0 + .1 * i12; T = 1.1 + 1.6 * Math.sqrt(d / 4e6); i12++; }   // round 14: one by one, 0.1 s apart   // the twelve: one by one, slow enough to count
      else { t0 = P0.ta + (gen >= 3 ? .15 : BEAT) + .12 * (P0.kids++); T = hubT(d) * (gen >= 3 ? .7 : 1); }   // round 15: from the third generation the hops quicken — Korea is lit just before 「지금도」
      RH[k] = { ll, ta: t0 + T, gen, kids: 0 }; LINES.push({ src: par, dst: k, ll, t0, T, gen, d }); } }
  // the dark that remains (work still to do): reserved for Korea's generation (some reached at the end, the rest still dark)
  const RESV = (lo, la) => (lo > 46 && lo < 90 && la > 36 && la < 55) || (lo > 90 && lo < 120 && la > 42 && la < 52) || (lo > 38 && lo < 58 && la > 15 && la < 28) ||
    (lo > -15 && lo < 35 && la > 9 && la < 19) || (lo > -126 && lo < -96 && la > 15 && la < 55);
  const HK = Object.keys(RH), SEO = RH.SEO, KG0 = SEO.ta + .25;   // Korea's generation leaves on 「지금도」
  // round 14: Korea's targets balanced by bearing — up to 34 per 30° sector, dark regions first, then lit cities (they flare again); the
  // Americas over the Pacific thinned to a few
  const KT = new Set(), KX = [];
  { const kv = v3(...SEO.ll), NPw = E.llToWorld(0, 90, 0, V()).sub(V(0, -R_E0, 0)).normalize(), kN = NPw.clone().sub(kv.clone().multiplyScalar(NPw.dot(kv))).normalize(), kE = kN.clone().cross(kv), bins = Array.from({ length: 12 }, () => []), rK = rng(4242);
    for (const c of CL) { if (gc(SEO.ll, [c.lon, c.lat]) < 6e5) continue; const w = v3(c.lon, c.lat), b = Math.atan2(w.dot(kE), w.dot(kN)), bi = Math.floor(((b / Math.PI + 1) * 6)) % 12;
      const am = c.lon < -95 && c.lon > -126; bins[bi].push({ c, pri: (RESV(c.lon, c.lat) ? 0 : 1) + (am ? .6 : 0) + rK() * .5 }); }
    for (const B of bins) { B.sort((a, b) => a.pri - b.pri); B.slice(0, 34).forEach(x => { if (RESV(x.c.lon, x.c.lat)) KT.add(x.c); else KX.push(x.c); }); } }
  const rC = rng(1313), rampT = (win, r) => { for (let q = 0; q < 40; q++) { const x = rC() * win; if (x >= r || rC() < x / r) return x; } return r; };   // a sender's launch times: rising over r s, then even
  // round 15 (owner 2026-11-21: "단계별로 딱 쉬고 그다음 딱 가고 하는 게 어색해" — motion-continuity): each city still takes its sender
  // from the relay and never launches before that sender is lit (e = sender lit + a beat), but WHEN it launches comes from one scheduler
  // that releases the waiting lines at the rate of a single smooth curve, earliest-natural first: no lull after the twelve, no surge
  // when a generation starts sending, and Korea's lines (served first once they are due) swelling in on 「지금도」 while older ones still send.
  const QB = [];
  if (VER === 'b') for (const c of CL) { c.pp = E.popAt(c.lon, c.lat); c.b *= .45 + .75 * Math.pow(c.pp, .6);
    const P = E.llToWorld(c.lon, c.lat, 700, V()), ll = [c.lon, c.lat], resv = RESV(c.lon, c.lat), rest = .01 + .02 * rC();
    let best = null;
    if (resv) { if (KT.has(c)) { const d = gc(SEO.ll, ll), e = KG0 + rampT(T0B.g - KG0 - .3, 1.0); best = { k: 'SEO', d, e, key: e, T: .8 + 1.9 * Math.sqrt(d / 1e7) }; } }
    else for (const k of HK) { if (k === 'SEO') continue; const H0 = RH[k], d = gc(H0.ll, ll); if (d > (H0.gen === 0 ? 9e5 : H0.gen <= 2 ? 3.0e6 : 4.5e6)) continue;   // each sender reaches its own region (Jerusalem the near one)
      const T = (.32 + 1.0 * Math.sqrt(d / 1e7)) * (.85 + .3 * rC()), win = k === 'JER' ? 1.9 : H0.gen === 1 ? 1.8 : 1.4, e = H0.ta + BEAT + (k === 'JER' ? .2 : 0), key = e + rampT(win, .45) + (k === 'JER' ? .6 : 0);
      if (!best || key + T < best.key + best.T) best = { k, d, e, key, T }; }
    if (!best) { c.dark = true; continue; }   // stays dark
    QB.push({ c, P, rest, ...best, kor: best.k === 'SEO' }); }
  if (VER === 'b') for (const c of KX) { const P = E.llToWorld(c.lon, c.lat, 760, V()), d = gc(SEO.ll, [c.lon, c.lat]), e = KG0 + rampT(T0B.g - KG0 - .3, 1.0);
    QB.push({ c, P, d, e, key: e, T: .8 + 1.9 * Math.sqrt(d / 1e7), k: 'SEO', kor: true, kx: true }); }
  if (VER === 'b') {
    // the curve: launches per 0.25 s (the hub lines counted in) — a monotone cubic through log-rate keys: one rise from the twelve to the
    // peak while the light covers the near world, a long ease down, a small swell as Korea joins, still sending at the cut; scaled to carry every line
    const RK = [[0, 2.5], [.5, 5], [1, 14], [1.5, 40], [2, 105], [2.5, 230], [3, 400], [3.5, 530], [4, 590], [5.3, 590], [6.2, 420], [6.9, 270], [7.5, 190], [8.4, 175], [10, 135], [T0B.g - L0, 100]],
      RC = mono(RK.map(([x, r]) => [L0 + x, Math.log(r)])), dt = 1 / 240, tE = T0B.g - .05;
    let S = 0; for (let t = L0; t < tE; t += dt) S += Math.exp(RC(t)) * dt / .25; const sc = (QB.length + LINES.length) / S;
    const hubT0 = LINES.map(L => L.t0).sort((a, b) => a - b), H = [], lt = (a, b) => (a.kor !== b.kor ? a.kor : a.key < b.key);
    const hpush = q => { H.push(q); let i = H.length - 1; while (i) { const j = (i - 1) >> 1; if (!lt(H[i], H[j])) break; [H[i], H[j]] = [H[j], H[i]]; i = j; } };
    const hpop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && lt(H[l], H[m])) m = l; if (r < H.length && lt(H[r], H[m])) m = r; if (m === i) break; [H[i], H[m]] = [H[m], H[i]]; i = m; } } return top; };
    QB.sort((a, b) => a.e - b.e); let qi = 0, hj = 0, bud = 0;
    for (let t = L0; t < tE; t += dt) { while (qi < QB.length && QB[qi].e <= t) hpush(QB[qi++]);
      bud += sc * Math.exp(RC(t)) * dt / .25; while (hj < hubT0.length && hubT0[hj] < t + dt) { bud -= 1; hj++; }   // a hub line counts against the curve
      while (bud >= 1 && H.length) { hpop().t0 = t + rC() * dt; bud -= 1; }
      if (!H.length) bud = Math.min(bud, 1); }   // nothing due: no backlog of budget (it would come out as a surge)
    for (const q of QB) { const c = q.c;
      if (q.t0 === undefined) { if (!q.kx) c.dark = true; continue; }   // not reached by the cut: stays dark
      if (q.kx) { far.push({ p: q.P, d: (q.t0 + q.T) * 1000, b: .9, s: 1.2, f: 200 });
        GLN.push({ P: q.P, A: uv3(...SEO.ll), B: q.P.clone().sub(V(0, -R_E0, 0)).normalize().toArray(), hA: 900, hB: 760, hTop: clamp(q.d * .01, 600, 9e4), curl: (.15 + .45 * rC()) * (rC() < .5 ? 1 : -1) * ss(2e5, 1.5e6, q.d),
          t0: q.t0, T: q.T, k: 1.7 * (.8 + .4 * c.b) * (.5 + 1.6 * rC() ** 3), rest: .05, warm: 1, src: 'SEO' }); continue; }
      c.ta = q.t0 + q.T; RH[q.k].sent = (RH[q.k].sent || 0) + 1;
      far.push({ p: q.P, d: c.ta * 1000, b: c.b * .8, s: 1, f: 200 });
      GLN.push({ P: q.P, A: uv3(...RH[q.k].ll), B: q.P.clone().sub(V(0, -R_E0, 0)).normalize().toArray(), hA: 900, hB: 700, hTop: clamp(q.d * .01, 600, 9e4),
        curl: (q.kor ? .15 + .45 * rC() : .12 + .24 * rC()) * (rC() < .55 ? 1 : -1) * ss(2e5, 1.5e6, q.d), t0: q.t0, T: q.T, k: (.8 + .4 * c.b) * (.35 + 2.4 * rC() ** 4) * (q.kor ? 1.9 : 1),
        rest: q.kor ? .05 : q.rest, warm: q.kor ? 1 : 0, src: q.k }); }   // round 14: Korea's lines leave a faint gold trace
    window.__SCHED = { sc, left: QB.filter(q => q.t0 === undefined).length, n: QB.length }; }
  // A: one wave from Jerusalem. Leads (the brightest light per 12° of bearing beyond 800 km) one by one from u 32.0; the rest ordered near
  // to far (ragged) on round 12's smooth rate curve; a city on the side the turn brings round lands as it comes onto the disc.
  if (VER === 'a') {
    const up0v = V(0, 1, 0), NP = E.llToWorld(0, 90, 0, V()).sub(V(0, -R_E0, 0)).normalize(), lead = new Map(), items = [];
    const brgA = P => (Math.atan2(P.z, P.x) / D2Rr + 360) % 360;
    for (const c of CL) { c.pp = E.popAt(c.lon, c.lat); c.b *= .45 + .75 * Math.pow(c.pp, .6);
      const P = E.llToWorld(c.lon, c.lat, 700, V()), dv = P.clone().sub(V(0, -R_E0, 0)).normalize(), d = Math.acos(clamp(dv.y, -1, 1)) * R_E0;
      const it = { c, P, dv, d, key: d * (.75 + .5 * rC()) }; items.push(it);
      if (d > 8e5) { const bk = Math.floor(brgA(P) / 12), sc = c.b * (.5 + c.pp); if (!lead.has(bk) || lead.get(bk).sc < sc) lead.set(bk, { it, sc }); } }
    const LEADA = [...lead.values()].map(v => v.it); LEADA.forEach((it, i) => { it.lead = true; it.t0 = L0 + 1.3 * Math.pow((i * 7 % LEADA.length + .5) / LEADA.length, 1.3); it.T = (1.0 + 1.6 * Math.sqrt(it.d / 4e6)); });
    const sw = items.filter(it => !it.lead).sort((a, b) => a.key - b.key), mu = T0B.c1 + 3.1, sg = .8, ta0 = L0 + .25, CT = []; let acc = 0;
    for (let t = ta0; t <= T0B.g; t += .002) { acc += Math.exp(-(((t - mu) / sg) ** 2) / 2) * ss(ta0, ta0 + .9, t); CT.push([t, acc]); }
    let j = 0; sw.forEach((it, i) => { const q = (i + .5) / sw.length * acc; while (j < CT.length - 1 && CT[j][1] < q) j++; it.t0 = CT[j][0]; it.T = (.32 + 1.05 * Math.sqrt(it.d / 2e7)) * (.8 + .4 * rC()); });
    // the side the turn brings round: land as it comes on (within 62° of the view's centre), spread over a second
    const view = t => up0v.clone().applyAxisAngle(NP, ROTA_A(t));
    for (const it of items) { if (it.lead) continue; let tv = null; for (let t = T0B.c2 - 1.0; t <= T0B.g; t += .05) if (view(t).dot(it.dv) > Math.cos(62 * D2Rr)) { tv = t; break; }
      if (tv !== null && it.t0 + it.T < tv + .2) continue; const late = tv !== null ? tv + .2 + rC() * 1.1 : null; if (late !== null) { it.T = .7 + 1.2 * Math.sqrt(it.d / 2e7); it.t0 = Math.max(it.t0, late - it.T); } }
    for (const it of items) { const c = it.c; c.ta = it.t0 + it.T; far.push({ p: it.P, d: c.ta * 1000, b: c.b * .8 * (it.lead ? 1.6 : 1), s: it.lead ? 1.6 : 1, f: 200 });
      GLN.push({ P: it.P, A: uv3(JER[0], JER[1]), B: it.dv.toArray(), hA: 900, hB: 700, hTop: clamp(it.d * .01, 600, 9e4), curl: (.14 + .26 * rC()) * (rC() < .55 ? 1 : -1) * ss(2e5, 1.5e6, it.d),
        t0: it.t0, T: it.T, k: (.8 + .4 * c.b) * (it.lead ? 3.2 : (.35 + 2.4 * rC() ** 4)), rest: it.lead ? .05 : .012 + .022 * rC(), warm: 0, src: 'JER', hub: !!it.lead }); }
    { const n = GLN.filter(L => !L.hub).length; for (const L of GLN) if (!L.hub) L.k *= clamp(Math.sqrt(4000 / n) * 1.4, .2, 1); } }
  // the hub lines and the hub lights (senders: a little larger); the twelve brighter, countable threads
  if (VER === 'b') for (const L of LINES) { const H1 = RH[L.dst], P = E.llToWorld(L.ll[0], L.ll[1], 900, V());
    far.push({ p: P, d: H1.ta * 1000, b: L.gen === 5 && L.dst === 'SEO' ? 1.5 : 1.2, s: L.dst === 'SEO' ? 2.2 : 1.7, f: 220 });
    GLN.push({ P, A: uv3(...RH[L.src].ll), B: P.clone().sub(V(0, -R_E0, 0)).normalize().toArray(), hA: 900, hB: 900, hTop: clamp(L.d * .012, 2e3, 1e5),
      curl: (L.gen === 1 ? .1 : .18) * (LINES.indexOf(L) % 2 ? 1 : -1), t0: L.t0, T: L.T, k: L.gen === 1 ? 4.2 : 2.2, rest: L.gen === 1 ? .16 : .05, warm: 0, src: L.src, hub: true }); }
  // density: a sender's crowd of lines is each dimmer, so a busy hub glows like the rest
  if (VER === 'b') { const cnt = {}; for (const L of GLN) if (!L.hub) cnt[L.src] = (cnt[L.src] || 0) + 1; for (const L of GLN) if (!L.hub) L.k *= clamp(Math.sqrt(220 / cnt[L.src]), .16, 1); }
  window.__RELAY = { RH, LINES, gens: HUBDEF.map(h => [h[0], h[3], h[2]]) };
  const CITIES = E.lampPoints(far, { px: 6.2, minPx: 1.8, color: CWARM }); CITIES.u.uRef.value = 4e6; CITIES.u.uBurst.value = 1; S.add(CITIES.pts);
  const LATEP = E.lampPoints([{ p: V(0, 0, 0), d: 1e12, b: 0, s: 1, f: 1 }], { px: 4.0, minPx: 1.4, color: CWARM }); LATEP.u.uRef.value = 4e6; LATEP.pts.visible = false; S.add(LATEP.pts);
  const GLOFF = T0B.c1 - 2;   // the glow texture's clock: (film t − GOFF + 30) fits its 30–46 s range
  GL.u.tGlow.value = E.cityGlowTexTimed(CL.filter(c => !c.dark).map(c => ({ lon: c.lon, lat: c.lat, b: c.b, ta: c.ta - GLOFF + 30 }))); GL.u.uPre.value = 0;   // each region's glow on its own lines' clock
  // lines crowding one bearing (most of the world's lights lie toward Europe and Asia) are each dimmer, so a crowded sector glows like the rest
  for (const Ls of [LOC]) { const bins = new Float32Array(180), bOf = L => Math.floor(((Math.atan2(L.P.z - OZ, L.P.x - OX) / Math.PI + 1) * 90) % 180); Ls.forEach(L => { bins[bOf(L)]++; });
    const sm = bins.map((_, i) => (bins[(i + 179) % 180] + 2 * bins[i] + bins[(i + 1) % 180]) / 4), avg = Ls.length / 180; Ls.forEach(L => { L.k *= clamp(Math.sqrt(avg / Math.max(1, sm[bOf(L)])), .18, 1.3); }); }
  const LCITY = E.burstLines(LOC.slice(0, 2440), { px: 1.4 }), LLOC = E.burstLines(LOC.slice(2440), { px: 1.4 }), LGLB = E.relayLines(GLN, { px: 1.5 }); S.add(LGLB.mesh);
  CLAMPS.pts.visible = LAMPS.pts.visible = false;   // round 9 (owner: the rise must stay clean): no lamps, lines or road glow on the ground — only the light at their feet   // the city's lines fade with the city's lamps
  for (const L of [LCITY, LLOC]) L.u.uO.value.set(OX, OY, OZ);
  LLOC.u.uNv.value = LOC.length - 2440; LLOC.u.uRmax.value = 1.5e5; LCITY.u.uNv.value = 2440; LCITY.u.uRmax.value = 3000;
  // the origin: a radiant hub at their feet, seen from the air (on the ground the terrain's feet glow is the light)
  // round 9: the cloud deck the crane punches through — 2.15–2.85 km up. Two parts: (1) the deck itself, broad FLAT sheets lying in the
  // layer (seen from above they read as a stratocumulus deck, not as balls), soft fbm cells, fading out toward 40 km so the field has no
  // edge, with an opening 1.3 km round the hill (the line of sight to the light at their feet drops through it once the camera is above);
  // (2) camera-facing wisps only along the crane's path, so the lens passes through mist for a moment. Warm on top in the last of the sun,
  // blue-grey beneath; it fades out as the earth rounds (the globe's own clouds take over).
  const cloudU = { uK: { value: 0 }, uLit: { value: new THREE.Color() }, uDark: { value: new THREE.Color() }, uO: { value: V(OX, 0, OZ) } };
  const CLOUD_FS = `uniform float uK; uniform vec3 uLit, uDark, uO; varying vec2 vU; varying float vSd, vD, vR, vFlat, vH, vY;
    float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 w = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), w.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), w.x), w.y); }
    void main(){ vec2 q = vU * (vFlat > .5 ? 3.2 : 2.2) + vSd * 37.; float n = vn(q) * .5 + vn(q * 2.03) * .28 + vn(q * 4.1) * .14 + vn(q * 8.3) * .08;
      float edge = length(vU), a;
      if (vFlat > .5) a = smoothstep(.5, .74, n + (1. - edge) * .28) * smoothstep(1., .55, edge) * .3 * (1. - smoothstep(.75, 1., vR / max(9000., vY * 6.))) * smoothstep(.02, 2.2, vH / vY) * (1. - smoothstep(2.6, 7.5, vH / vY));   // only the sheets just below show: texture rushing by, never a uniform fog   // round 10: no opening; a sheet fades in as it falls away below the camera (relative to its height)   // a sheet the camera rises through comes in as it falls away below (no one-frame cover)
      else a = smoothstep(1., .2, edge + (n - .5) * .8) * .32 * smoothstep(18., 900., vD);   // (a wisp crossing the near plane would pop: it comes in from far enough away)
      a *= uK; if (a < .003) discard;
      float lit = clamp(.25 + 1.5 * (n - .4) + (vFlat > .5 ? .15 : .45 * vU.y), 0., 1.);
      gl_FragColor = vec4(mix(uDark, uLit, lit) * a, a); }`;
  const cloudMesh = (n, flat, seed, place) => { const r = rng(seed), Cc = new Float32Array(n * 3), Sz = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const [x, y, z, sz] = place(r); Cc.set([x, y, z], i * 3); Sz.set([sz, r(), r() * 6.283], i * 3); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aC', new THREE.InstancedBufferAttribute(Cc, 3)); g.setAttribute('aSz', new THREE.InstancedBufferAttribute(Sz, 3)); g.instanceCount = n;
    const vs = flat
      ? `attribute vec3 aC, aSz; uniform vec3 uO; varying vec2 vU; varying float vSd, vD, vR, vFlat, vH, vY;
         void main(){ float c = cos(aSz.z), s = sin(aSz.z); vec2 o = mat2(c, -s, s, c) * position.xy * aSz.x * vec2(1., .7); vec3 w = aC + vec3(o.x, 0., o.y);
           vec4 mv = viewMatrix * vec4(w, 1.); vU = position.xy; vSd = aSz.y; vD = -mv.z; vR = length(w.xz - uO.xz); vFlat = 1.; vH = abs(cameraPosition.y - w.y); vY = aC.y; gl_Position = projectionMatrix * mv; }`
      : `attribute vec3 aC, aSz; varying vec2 vU; varying float vSd, vD, vR, vFlat, vH, vY;
         void main(){ vec4 mv = viewMatrix * vec4(aC, 1.); mv.xy += position.xy * aSz.x * vec2(1.3, .7); vU = position.xy; vSd = aSz.y; vD = -mv.z; vR = 0.; vFlat = 0.; vH = 1e4; vY = 1.; gl_Position = projectionMatrix * mv; }`;
    const m = new THREE.ShaderMaterial({ uniforms: cloudU, transparent: true, depthWrite: false, depthTest: true, fog: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: vs, fragmentShader: CLOUD_FS });
    const ms = new THREE.Mesh(g, m); ms.frustumCulled = false; ms.renderOrder = 3; S.add(ms); return ms; };
  // the deck: 3 sub-layers of broad sheets (1.5–5 km), denser near the hill
  const CDECK = cloudMesh(2800, true, 4242, r => { const y = 2000 * Math.pow(6, (Math.floor(r() * 12) + r() * .6) / 12), a = r() * 6.283, d = Math.sqrt(r()) * Math.max(9000, y * 6); return [OX + Math.cos(a) * d, y, OZ + Math.sin(a) * d, y * (.45 + r() * .9)]; });   // round 10: 1.5–6 km, eight log-spaced sub-layers, sheets ∝ height, no opening
  // the wisps along the crane's path (the camera crosses the layer 2.5–4 km south-west of the hill)
  let CWISP = null; { CWISP = cloudMesh(160, false, 4343, r => { const y = 1200 * Math.pow(10, r()), a = r() * 6.283, d = Math.pow(r(), .7) * y * .5; return [OX + Math.cos(a) * d, y, OZ + Math.sin(a) * d, y * (.12 + r() * .25)]; }); }   // round 10: round the vertical path
  const HUB = E.lampPoints([{ p: V(OX, OY + 1.2, OZ), d: 0, b: .95, s: 3.2, f: 1 }], { px: 7, minPx: 2 }); HUB.u.uRef.value = 1e12; HUB.pts.material.depthTest = true;   /* round 13: hidden when Jerusalem turns behind the earth */ S.add(HUB.pts);

  // ---------------------------------------------------------------- the camera: one move (see beats)
  function groundCam(t) {
    const tT = T;
    // N15c: low on the city side, INTO the sun — the knot of men on the crest against the low sun and the glowing haze (the sun to
    // the left of them, never behind him). Then one slow arc round them through the south, rising (cinecode "arc", 11 s, eased),
    // following Peter's arm until the city stands far off in the haze at the end of their long shadows (Q6). N15d: the lens
    // closes on the banners. N28c: the camera goes round with the man who turns to the far horizon (pan, 5 s).
    const yaw = keys([[tT.a, 136], [tT.arc[0], 135.6], [tT.arc[1], 3], [tT.push[0], 3.1], [tT.push[1], 6], [tT.pan[0], 6], [tT.pan[1], 60]], t);
    const dist = keys([[tT.a, 21], [tT.arc[0], 20.8], [tT.arc[1], 27], [tT.pan[0], 26.5], [tT.pan[1], 23.5]], t);
    const hgt = keys([[tT.a, 1.3], [tT.arc[0] + 1.6, 2.0], [tT.arc[0] + 5.0, 5.2], [tT.arc[1], 7.6], [tT.c + 5.8, 7.0], [tT.pan[1], 5.6], [tT.crane, 5.6]], t);
    const pitch = keys([[tT.a, 2.2], [tT.arc[0] + 1.6, .5], [tT.arc[0] + 5.0, -8.5], [tT.arc[1], -12.5], [tT.c + .4, -12.8], [tT.c + 5.8, -11.6], [tT.pan[0], -11.8], [tT.pan[1], -11.5]], t);
    const fov = keys([[tT.a, 40], [tT.push[0], 40], [tT.push[1], 33], [tT.widen[0], 33], [tT.widen[1], 40]], t);
    const x = GC.x - hd(yaw).x * dist, z = GC.z - hd(yaw).z * dist, y = H(x, z) + hgt;
    const focus = lerp(lerp(dist + .3, 980, eio((t - tT.rackW[0]) / (tT.rackW[1] - tT.rackW[0]))), dist + .3, eio((t - tT.rackG[0]) / (tT.rackG[1] - tT.rackG[0])));
    return { pos: V(x, y, z), yaw, pd: -pitch, fov, focus, aperture: 2.0, dist, alt: y };
  }
  // Q6a → N29: the crane up off the hill that becomes the pull-back to the top of the air. Log-altitude through keys on a monotone
  // cubic (one smooth speed curve: slow off the ground, fastest while the light runs over Judea and Samaria, slowing as the earth
  // rounds), on the real sphere: the camera stays behind the hill on its great circle and looks down at it, the limb coming in at the top.
  let crane0 = null, LNA = null, GOFF = null;
  const R_E = E.R_E, up0 = V(0, 1, 0), NPOLE = E.llToWorld(0, 90, 0, V()).sub(V(0, -E.R_E, 0)).normalize();
  function thetaFor(h, delta) {   // the arc (rad) behind the hill from which the hill is seen `delta` degrees below the horizontal
    const dip = Math.acos(R_E / (R_E + h)) / D2R; delta = Math.max(delta, dip + .4); let lo = 1e-12, hi = Math.acos(R_E / (R_E + h));
    for (let i = 0; i < 60; i++) { const th = (lo + hi) / 2, dl = Math.atan2(R_E + h - R_E * Math.cos(th), R_E * Math.sin(th)) / D2R; if (dl > delta) lo = th; else hi = th; }
    return (lo + hi) / 2; }
  // round 10 (2026-11-20, owner: "그 위치를 중심으로 그냥 하늘로 쭉 올라가서 지구 보이면 되는 거 아니야?" — the spot slid up, down and round the
  // frame in round 9): (1) the tilt: in 1.5 s (eased) the camera swings up over the disciples on a sphere round their spot — from the
  // oblique ground view (13° above) to straight down, 45 m above them — looking at the spot all the while (its screen place settles to the
  // exact centre within the first 0.8 s as the look target and heading come round); (2) one vertical pull-up along the spot's own up axis,
  // looking straight down, orientation fixed (screen-up = the direction the camera faced), the spot on the centre pixel every frame, through
  // the cloud deck to the whole globe seen from directly above Jerusalem. Log-altitude rises at one constant speed (≈ 2.9/s) between a
  // 0.4 s ease-in and a 1 s ease-out into a slow drift (no bumps); the whole earth at u 33.0, then held to the burst.
  const R1 = 45, H2 = 3.0e7, TT = 1.5, DK = E.llToWorld(E.NODE.SEO[0], E.NODE.SEO[1] - 2.5, 0, V()).sub(V(0, -E.R_E, 0)).normalize(), ROTX = V(0, 1, 0).cross(DK).normalize(), ROTA = Math.acos(clamp(DK.y, -1, 1));
  // A's turn: eastward about the earth's axis from u 35.6 to the end
  function ROTA_A(t) { const t0 = T0B.c2 - 1.0; return 100 * D2R * ss(t0, t0 + 8.2, t); }   // eased in and out, ≤ 18.3°/s, ≈ 100° east — East Asia filling the disc at the end
  // round 15 (owner: "36초에서 회전하기 시작하는데 그 전부터 자연스럽게"): B's turn begins while the camera is still easing out of the rise
  // (u 32.5), very slowly (speed ∝ smoothstep^1.6 up to u 38.2), so the globe is already drifting as the light spreads; it travels, then
  // eases out ((1−u)³(1+3u) from u 39.6) onto Korea by u 43.0
  let RBT = null;
  function ROTB(t) { if (!RBT) { const a = T.c1 + 1.0, p = T.c2 + 1.6, q = T.c2 + 3.0, z = T.c2 + 6.4, g = u => u <= 0 ? 1 : u >= 1 ? 0 : (1 - u) ** 3 * (1 + 3 * u), w = x => Math.pow(ss(a, p, x), 1.6) * g((x - q) / (z - q)), n = 1000, ar = [0];
      for (let i = 1; i <= n; i++) ar.push(ar[i - 1] + w(a + (z - a) * (i - .5) / n)); RBT = { a, z, n, ar }; }
    const { a, z, n, ar } = RBT; if (t <= a) return 0; if (t >= z) return ROTA; const f = (t - a) / (z - a) * n, i = Math.floor(f); return ROTA * (ar[i] + (ar[i + 1] - ar[i]) * (f - i)) / ar[n]; }
  let LH = null;
  function camAt(t) {
    const tT = T;
    if (t < tT.crane) return groundCam(t);
    const k = tT.crane, org = V(OX, OY, OZ);
    if (!crane0) { const c0 = crane0 = groundCam(k), rel = c0.pos.clone().sub(org), hz = Math.hypot(rel.x, rel.z);
      c0.hc = V(rel.x / hz, 0, rel.z / hz); c0.d0 = rel.length(); c0.el0 = Math.atan2(rel.y, hz); c0.fwd = c0.hc.clone().negate();
      const pr = c0.pd * D2R, dh = hd(c0.yaw); c0.look = c0.pos.clone().add(V(dh.x * Math.cos(pr), -Math.sin(pr), dh.z * Math.cos(pr)).multiplyScalar(c0.dist)); c0.dh = dh;
      // round 15 (owner: "딱 기다렸다가 쑤욱 올라가는데" — motion-continuity): ONE log-altitude speed curve from the crane's first frame, no
      // hold: it ramps up (smoothstep, 0.6 s) while the camera swings up over them, runs at one speed, and eases out over 3.4 s
      // ((1−u)³(1+3u): no step) into a slow drift, landing at H2 at u ≈ 34.9. During the tilt the swing itself lifts the camera, so the
      // pull-away from their spot (log r) takes only what the swing does not give (never negative): the altitude rises smoothly either way.
      const aR = .6, aO = 3.4, vE = .006, t2 = tT.c1 + 3.4, X = t2 - k, tc = X - aO, LC0 = Math.log(c0.d0), N = 3000, dx = X / N;
      const lsE = y => Math.log(Math.sin(lerp(c0.el0, Math.PI / 2 - 1e-4, eio(y / TT)))), elT = x => x >= TT ? 0 : (lsE(Math.min(TT, x + 1e-3)) - lsE(Math.max(0, x - 1e-3))) / (Math.min(TT, x + 1e-3) - Math.max(0, x - 1e-3));
      const vA = (x, V0) => x < aR ? V0 * (x / aR) ** 2 * (3 - 2 * x / aR) : x < tc ? V0 : x < X ? vE + (V0 - vE) * (1 - (x - tc) / aO) ** 3 * (1 + 3 * (x - tc) / aO) : vE;
      let V0 = 3, tab = null; const fill = () => { tab = new Float64Array(N + 1); tab[0] = LC0; for (let i = 1; i <= N; i++) { const x = (i - .5) * dx; tab[i] = tab[i - 1] + Math.max(vA(x, V0) - elT(x), 0) * dx; } };
      for (let it = 0; it < 6; it++) { fill(); V0 *= (Math.log(H2) - LC0) / (tab[N] - LC0); } fill(); c0.V0 = V0;
      LH = tt => { const x = tt - k; if (x <= 0) return LC0; if (x >= X) return tab[N] + vE * (x - X); const f = x / dx, i = Math.min(N - 1, Math.floor(f)); return tab[i] + (tab[i + 1] - tab[i]) * (f - i); }; }
    const c0 = crane0;
    let pos, tC, pd, h;
    if (t < k + TT) { const q = eio((t - k) / TT), q2 = eio((t - k) / .8), el = lerp(c0.el0, Math.PI / 2 - 1e-4, q), r = Math.exp(LH(t));
      pos = org.clone().addScaledVector(c0.hc, Math.cos(el) * r).add(V(0, Math.sin(el) * r, 0)); h = pos.y - OY;
      const tg = c0.look.clone().lerp(org, q2), v = tg.clone().sub(pos).normalize();
      tC = c0.dh.clone().lerp(c0.fwd, q2).normalize(); pd = Math.asin(clamp(-v.y, -1, 1)) / D2R; }
    else { h = Math.exp(LH(t)); pos = V(OX, OY + h, OZ); tC = c0.fwd.clone(); pd = 90; }
    // round 13: as the light fills the side we see, the globe turns east — the camera carried round the earth's centre on the great
    // circle from over Jerusalem to over Korea (eased in and out, ≤ ~21°/s), and stops there for 「지금도」. Lines and lights are on the
    // globe, so they turn with it.
    let uCv = V(0, 1, 0); { const a = VER === 'a' ? ROTA_A(t) : ROTB(t), AX = VER === 'a' ? NPOLE : ROTX; if (a > 1e-6) { const E0 = V(0, -R_E, 0), rel = pos.clone().sub(E0).applyAxisAngle(AX, a); pos = E0.add(rel); tC.applyAxisAngle(AX, a); uCv = rel.normalize(); } }
    const alt = OY + h;
    // #234 (관리자 2026-12-11 「가로판은 지구 모습 좀 더 크게」): landscape only — after the rise, as the light spreads, a slow lens push
    // 39° → 29° (the disc ≈ 52% → 70% of the frame height); portrait already fills its width
    // re-check 2026-12-11: at 29 the night earth's rim measured 66 % of the frame height, short of #234 — after block 694.4 s (the night
    // earth, film.html P6A N28b) the push goes on to 23 (≈ 80 %); the Acts 1:8 globe before it stays at 29, under its three-line verse
    const fovE = vert ? 39 : lerp(39, lerp(29, 23, ss(694.4, 696.6, t)), ss(tT.c1 + .6, tT.c1 + 4.6, t));
    return { pos, yaw: 0, pd, fov: lerp(c0.fov, fovE, ss(k, k + TT, t)), focus: lerp(c0.focus, Math.max(20, h * 1.4), ss(k, k + 1.6, t)), aperture: 2.0 * (1 - ss(k, k + 2.2, t)), dist: 0, alt, uC: uCv, tC };
  }
  // how far the light has run (metres, compared with distance-from-the-hill × 1.15): from their feet down to the city as Q6a
  // begins, Jerusalem's lamps on "예루살렘과", out over Judea, north to Samaria, then beyond the terrain along the world's roads
  let FR = null;
  function front(t) { if (t < T.crane - .3) return 0;
    if (!FR) FR = mono([[T.crane - .3, Math.log(30)], [T.crane + 1.8, Math.log(30 + 60)], [T.c1 - .3, Math.log(30 + 900)], [T.c1 + .9, Math.log(30 + 2600)], [T.c1 + 2.3, Math.log(4e4)], [T.c1 + 3.4, Math.log(8e4)], [T.c2, Math.log(4e5)], [T.c2 + .8, Math.log(2.2e6)], [T.c2 + 1.5, Math.log(7e6)], [T.f, Math.log(1.4e7)], [T.f + 1, Math.log(1.9e7)], [T.g, Math.log(2.6e7)]]);   // round 7: the rush — the globe full by the end of 「내 증인이 되리라」
    return Math.max(0, Math.exp(FR(t)) - 30); }

  // ---------------------------------------------------------------- one frame
  function setView(t) {
    const c = camAt(t), pdr = c.pd * D2R;
    let dir, up;
    if (c.uC) { dir = c.tC.clone().multiplyScalar(Math.cos(pdr)).addScaledVector(c.uC, -Math.sin(pdr)); up = c.tC.clone().multiplyScalar(Math.sin(pdr)).addScaledVector(c.uC, Math.cos(pdr)); }
    else { const dirH = hd(c.yaw); dir = dirH.clone().multiplyScalar(Math.cos(pdr)).add(V(0, -Math.sin(pdr), 0)); up = dirH.clone().multiplyScalar(Math.sin(pdr)).add(V(0, Math.cos(pdr), 0)); }
    cam.position.copy(c.pos); cam.up.copy(up); cam.lookAt(c.pos.clone().add(dir));
    cam.fov = c.fov; const altG = c.alt - (c.alt < 50 ? H(c.pos.x, c.pos.z) : 0);
    cam.near = c.alt < 30 ? .3 : Math.max(.3, lerp(.008, .2, ss(6000, 2e4, c.alt)) * altG); cam.far = Math.max(3.5e5, Math.sqrt((R_E + c.alt) ** 2 - R_E ** 2) * 1.2 + 3e5);   // round 9: near close enough for the cloud wisps
    return c;
  }
  function frame(t) {
    const c = setView(t), e0 = SUNE(t), sh0 = SUNH(t), sunDir = V(Math.sin(sh0 * D2R) * Math.cos(e0 * D2R), Math.sin(e0 * D2R), -Math.cos(sh0 * D2R) * Math.cos(e0 * D2R));
    { const w = ss(T.c1 - 2.0, T.c1 - .1, t); if (w > 0) { SUNF = (c.uC || V(0, 1, 0)).clone().negate(); sunDir.lerp(SUNF, w).normalize(); } }   // round 10: the sun goes under Jerusalem as the camera leaves the air — the whole disc is night, the rim even (round 9's sunlit limb read as a white veil)
    const e = Math.asin(clamp(sunDir.y, -1, 1)) / D2R, sh = Math.atan2(sunDir.x, -sunDir.z) / D2R, night = ss(-.5, -7, e);
    const alt = c.alt, lss = (a, b) => ss(Math.log(a), Math.log(b), Math.log(Math.max(alt, 1))), space = lss(6e3, 1e5), lowA = 1 - ss(300, 3000, alt);   // round 10/11: ramps in log altitude
    // sun, its glow in the haze, sky light
    const sk = ss(-.8, 3.5, e); sunL.intensity = 3.2 * sk; sunL.color.copy(col('#ffd7a0')).lerp(col('#ff9a52'), 1 - ss(1, 8, e)); sunL.castShadow = sk > .01 && alt < 4000; if (sunL.castShadow) fitShadow(sunDir);
    sunLamp.pos.copy(cam.position).addScaledVector(sunDir, 3500); sunLamp.power = 1.3e6 * ss(-1.5, 2.5, e) * lowA;
    { const tw = ss(1, -3, e) * (1 - ss(-12, -17, e)); twi.intensity = .75 * tw; twi.color.copy(col('#9aa4d0')).lerp(col('#6c80c8'), ss(-1, -7, e)); twi.target.position.copy(cam.position); twi.position.copy(cam.position).add(V(Math.sin(sh * D2R) * 100, 32, -Math.cos(sh * D2R) * 100)); }
    hemi.color.copy(col('#a6b4cc')).lerp(col('#6a80bc'), ss(4, -2, e)).lerp(col('#4c62a6'), night); hemi.groundColor.copy(col('#7a5a3a')).lerp(col('#2c2836'), night); hemi.intensity = lerp(.55, .62, ss(3, -3, e));
    skyU.uUp.value.copy(c.uC || up0); skyU.uSun.value.copy(sunDir); skyU.uE.value = e; skyU.uDip.value = Math.sin(Math.acos(R_E / (R_E + Math.max(0, alt)))); skyU.uSpace.value = space; skyU.uStars.value = ss(-3, -10, e) * (1 - space) * .5 + space * .9;   // round 13: a fine, sparse starfield in space
    skyU.uGlow.value = 0;
    // haze: warm gold by day, violet-blue at the blue hour; thinner as the camera climbs, gone above the air
    const A = film.atmos, fogDay = col('#d6ad7c', .72), fogDusk = col('#4a5a88', .28), fogNight = col('#1e2c56', .2);
    const fc = fogDay.clone().lerp(fogDusk, ss(5, -1.5, e)).lerp(fogNight, night); A.color.copy(fc); A.colorUp = fc.clone().multiplyScalar(.9);
    A.density = 9e-4 * lerp(1, .12, ss(120, 2000, alt)) * (1 - lss(4e3, 2.5e4)); A.falloff = alt > 2.5e4 ? 1e-9 : 1.3e-3;
    terrU.uSkyW.value.copy(fc).multiplyScalar(.9 + .4 * (1 - night)); terrU.uDetail.value = 1;
    // the look: exposure rides up into the blue hour so the land never goes black; bloom for the lamps
    const L = film.look; L.exposure = lerp(1.05, 1.5, ss(3, -5, e)) * lerp(1, .92, space) * lerp(1, 1.55, lss(8e3, 1.5e5)) * lerp(1, 1.12, lss(1e5, 6e5) * (1 - lss(6e6, 2e7)));   // a little more light on the night globe
    film.bloomCfg.strength = lerp(.07, .17, ss(1, -5, e)) * lerp(1, .3, lss(2e3, 2.5e4)) + SPACEBLOOM * lss(3e6, 1.2e7); L.grain = .03;
    L.lift.copy(LIFT0).lerp(LIFTN, DEEP(alt));   // round 6: from orbit the warm lift greyed the night (blue-black instead); the hill keeps its lift   // (from the air the whole lamp field would bloom into a veil)
    const Df = film.dofCfg; Df.focus = c.focus; Df.aperture = c.aperture; Df.maxCoc = 14;
    // the light along the roads (terrain), the lamps, the world's lines
    const F = front(t), glowOn = ss(T.crane - .2, T.crane + 1.4, t);
    terrU.uF.value = F; terrU.uGlow.value = 0 * glowOn * lerp(.8, 1.3, ss(2, -4, e)) * lerp(1, .3, ss(6e4, 6e5, alt)); terrU.uHeadW.value = Math.max(18, F * .12);
    terrU.uFeet.value = .7 * ss(T.crane - .3, T.crane + 1.0, t) * (1 - ss(8, 60, alt)); terrU.uRoadK.value = 1 - .45 * ss(12, 150, alt);   // round 10: no glow pool at their feet once the camera leaves them; the pale tracks (read as light spokes from above) step back   // round 9: the one light, all the way up (the hub point takes it over from the air)
        CLAMPS.u.uBurst.value = LAMPS.u.uBurst.value = 1; CLAMPS.u.uF.value = t * 1000; CLAMPS.u.uK.value = lerp(.5, 1.15, ss(2, -4, e)) * (1 - ss(1100, 3800, alt)); CLAMPS.u.uPull.value = .003; CLAMPS.u.uScale.value = film.scale;
        JGLOW.u.uF.value = 1; JGLOW.u.uK.value = 0; JGLOW.u.uPull.value = .0005; JGLOW.u.uScale.value = film.scale;
        LAMPS.u.uF.value = t * 1000; LAMPS.u.uK.value = lerp(.5, 1.15, ss(2, -4, e)) * (1 - ss(2.5e5, 1.6e6, alt)); LAMPS.u.uPull.value = alt < 4e4 ? .003 : .0005; LAMPS.u.uScale.value = film.scale;   // (from orbit the lamps would pile into one blob: the globe's own lights take over)
    CITIES.u.uLimb.value = LATEP.u.uLimb.value = lss(5e4, 5e5); CITIES.u.uF.value = t * 1000; CITIES.u.uK.value = (1.2 + 4.0 * DEEP(alt)) * (VER === 'a' ? 1.6 : 1 + .5 * ss(KG0 - 4, KG0 + .6, t));   /* round 14: the lit world warms as Korea sends (fewer Korean lines) */ CITIES.u.uPull.value = .0004; CITIES.u.uScale.value = film.scale;
    LATEP.u.uF.value = t * 1000; LATEP.u.uK.value = 1.2 + 1.4 * DEEP(alt); LATEP.u.uPull.value = .0004; LATEP.u.uScale.value = film.scale;
    { const pin = ss(Math.log(4e6), Math.log(2e7), Math.log(alt)), fl = 0, af = ss(B9, B9 + 1.5, t);   /* round 12: no flare, no swell */   // round 10: no orb — a pin-point once the globe shows, a flare where the lines leave, then a city-sized light
      HUB.u.uLimb.value = lss(5e4, 5e5); HUB.u.uF.value = 1; HUB.u.uK.value = (.22 * pin * (1 - af) + .5 * af + 1.1 * fl) * pin; HUB.u.uPx.value = 2.2 + 1.2 * af + 3.5 * fl; HUB.u.uPull.value = .0004; HUB.u.uScale.value = film.scale; }
    // round 7: the lines — the local ones fade with their lamps as the camera leaves the region; the world's lines thin out where they crowd the hub
    for (const L of [LCITY, LLOC, LGLB]) { L.u.uF.value = F; L.u.uT.value = t; L.u.uRes.value.set(film.w, film.h); L.u.uBandY.value = .38; L.u.uLimb.value = ss(5e3, 6e4, alt); }   // the disc test only from the air (on the hill it would cut lines at eye level)
    LLOC.u.uPx.value = 1.4 * film.scale; LLOC.u.uK.value = lerp(.6, 1.1, ss(2, -4, e)) * (1 - ss(3e5, 2e6, alt)); LLOC.u.uDens.value = LINEDENS; LLOC.u.uK.value *= .55; LLOC.u.uTrail.value = .32;   // round 8: the villages' lines lighter (they blanketed the lower frame at 33.5–34.5)
    LCITY.u.uPx.value = 1.4 * film.scale; LCITY.u.uK.value = lerp(.6, 1.1, ss(2, -4, e)) * (1 - ss(1100, 3800, alt)); LCITY.u.uDens.value = LINEDENS; LCITY.u.uTrail.value = .36;
    LGLB.u.uPx.value = 1.5 * film.scale; LGLB.u.uK.value = LINEK * lerp(.7, 1, ss(2e4, 2e6, alt)); LGLB.u.uDens.value = LINEDENS; LGLB.u.uTrail.value = .3;
    cloudU.uK.value = ss(T.crane + 2.0, T.crane + 2.8, t) * (1 - ss(Math.log(9e3), Math.log(1.8e5), Math.log(alt)));   /* round 10: gone before the deck's edge (≥ 9 km round the spot, 6× height) could enter the frame */ if (OFFS.includes('cloud')) cloudU.uK.value = 0; CDECK.visible = !OFFS.includes('deck'); CWISP.visible = false;   /* round 10: the wisps round the vertical path piled into a flat white-out and a bright blob — the deck's sheets carry the punch */   // (fades out by time: above the deck the climb is too fast for an altitude fade)   // round 9: the deck (none in the ground shots before the crane)
    cloudU.uLit.value.copy(col('#646f92')).lerp(col('#b88a7e'), ss(-3, 2, e)); cloudU.uDark.value.copy(col('#2e3652')).lerp(col('#5a5462'), ss(-3, 2, e) * .5);   // round 10/11: dusk-lit, then moonlit cloud tops as the sun goes (uDark had been lost behind a comment)
    // the globe (only once the camera is high enough for it to show past the terrain) and its air seen from outside
    { const op = 1 - ss(Math.log(4e3), Math.log(1e4), Math.log(alt)); CITYMAT.forEach(m => { m.opacity = op; }); CITYOBJ.forEach(o => { o.visible = op > .002; }); }
    GL.mesh.visible = alt > 1500 && !OFFS.includes('globe'); GL.atm.visible = alt > 3e4 && !OFFS.includes("atm"); GL.au.uK.value = lss(4e4, 6e5); GL.au.uNight.value = ss(T.c1 - 1.6, T.c1 + 1.0, t); GL.au.uSoft.value = ss(T.c1 - 1.0, T.c1 + 1.2, t); GL.au.uSun.value.copy(sunDir); GL.u.uSun.value.copy(sunDir);
    GL.u.uHazeL.value = lerp(2.5e5, 8e6, lss(1e4, 2e6)); GL.u.uWF.value = 0; GL.u.uGT.value = t - GLOFF + 30;   /* round 13: the glow on each region's own clock (cityGlowTexTimed) */ GL.u.uCG.value = CGLOW * lss(3e5, 2e6) * (VER === 'a' ? 1.7 : 1 + 1.2 * ss(KG0 - 4, KG0 + .6, t));   /* round 7: .8 F = behind the slowest heads (lam ≥ .8) */ GL.u.uDeep.value = terrU.uDeep.value = DEEP(alt);   // the region view keeps its round-5 night; the globe goes blue-black as the camera leaves the air   // round 6: the cities' glow (from the air down, it would sit over the terrain's own lamps)
    terrU.uGK.value = OFFS.includes("gk") ? 0 : lss(7e3, 9e4); GL.u.uNM.value = lerp(-.22, 1.2, ss(T.c2 - .9, T.c2 + 1.2, t)); terrU.uSunW.value.copy(sunDir);   // uNM: the night holds over the land as the globe look comes in; then the dawn comes in at the far limb
    // banners, dust
    banU.uT.value = t; banU.uGust.value = Math.exp(-Math.pow((t - T.gust - .8) / 1.1, 2)) * .9;
    dustU.uT.value = t; dustU.uA.value = ss(-1, 3, e) * (1 - ss(T.crane, T.crane + 2, t));
    people(t);
    film.render(t);
  }
  function blit(ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(film.canvas, 0, 0, W, Hh); ctx.restore(); }
  function draw(ctx, t, B) {
    if (!T) { T = beats(B); SUNE = sunElev(T); SUNH = sunHead(T); }
    frame(clamp(t, T.a, T.g)); blit(ctx);
  }
  { const off = (new URLSearchParams(location.search).get('off') || '').split(','); if (off.includes('lines')) { LCITY.mesh.visible = LLOC.mesh.visible = LGLB.mesh.visible = false; } if (off.includes('hub')) HUB.pts.visible = false; if (off.includes('city')) { CITIES.pts.visible = LATEP.pts.visible = false; } if (off.includes('lamp')) LAMPS.pts.visible = false; if (off.includes('atm')) GL.atm.visible = false; OFFS = off; }
  return { film, draw, beats: () => T, camAt: t => (T ? camAt(t) : null), front: t => (T ? front(t) : 0), people: { king, men }, burst: { origin: [OX, OY, OZ], lines: [...LOC, ...GLN], lights: [...lamps, ...far, ...lateL] } };   // burst: the lines and their lights in the same order, for the checks (round 7)   // arcGeo: the arcs' points, for the off-limb check (round 6)
}
