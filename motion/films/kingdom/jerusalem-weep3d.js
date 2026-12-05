// jerusalem-weep3d.js — 「kingdom」 4부 「예루살렘을 보시고 우심」, 10-3 test cut of the four-person plan (rounds/r10-pilot/council/test-brief.md §B,
// plan.md, bold.md; owner 2026-11-28 "이대로 시험컷 만들어봐"). Back to 3D: the world, people and light of fix 1 (3365dae9) with the 9e9fa17f
// long lens and haze; the 2D panorama of fix 2 is gone. film 496.1 (N133) → 554.1 (C13). All times from script.json through beats().
// The test covers three shots (the full scene comes later; N135b and N137 are placeholders that only continue the camera before them):
//   JA N133 → N134b     「그림자의 강」: hundreds of long crowd and palm shadows flowing toward the city, cast by bodies that are NOT drawn
//                       (layer 3: the sun's shadow camera only — the pentecost3d layer-3 method); the procession's head far down the road as
//                       4–8 px dots. The camera cranes down from 30 m to 1 m along the river. On 「그런데」 one shadow stops — his.   crane down
//   JB N134b → N135b    His small back (≤ 8 % of the frame height), backlit, opaque, behind the haze, the horizon (the city's base line) above
//                       his shoulder, a rim only on the TOP of the head cloth and shoulders (rimTop); the golden city beyond, the Temple a
//                       silhouette in haze, the sun right of it. Push in + truck (parallax), easing to a hold on Q108b.
//                       Q108b: the SAME camera, fixed — the sun off, an ash-grey sky, the Temple pulled down to a heap and three stubs,
//                       the walls broken, the houses stumps, three smoke columns (the same scene graph, setRuin). On 「보살핌 받는 날을」 a
//                       clean cut back to the golden city with his small figure in frame; the push resumes.
//   J6 N136             「산 그림자가 성을 덮다」 (stage director): the sun sinks behind the Mount of Olives behind the camera; the Mount's shadow
//                       edge crosses the Kidron in time-lapse, climbs the walls and swallows the city; the gold on the Temple top goes out
//                       last. Locked camera; only the sun's azimuth and elevation move. No bodies, no close buildings.
//                       (The Mount's summit is a shadow-only ridge east of the camera, layer 3.)
// v12 (owner 2026-12-03): from 29 s ONE camera to the end — JB dollies past his shoulder into the smoke bank, the bank is locked to the lens
// while the camera crosses into the city (JC), the camera turns at roof height to the Mount and closes in: N135b the gold slope over the
// dark roofs (people at evening tasks), N136 the gold goes, doors open on lamps one by one, a man goes in at one; N137 he comes down the
// hill. (The J6/JN/JE notes above are history; their code is gone.)
// v13 (blind check + producer review of v12, 13 items): the near smoke thickens in place (no wipe); one live smoke layer over the frame
// (smokeOver, after the pastel pass) covers ~0.6 s while the world changes; JC is now a set of its own (layer 6, the main world layer 5):
// the upper-city roof, staggered roofs with rooms/parapets/domes/stairs/ovens and people at tasks, the east wall with battlements and the
// gate, the Mount in olive terraces; the turn ends on him by 33.5 s; the shade climbs the Mount at a steady rate (shadeLine); N137 he
// comes down the road into the light of the gate lamps while the lens closes in (≈3 % → 6–7 % of the frame).
// Rules: Jesus never by face or profile, never large or central, no halo, no light behind his head (the sun ≥ 300 px from it); men in a tied
// head cloth with a level top ending at the shoulder (tidyCloth), broad level shoulders; no waist light; words never on art.
// API: const M = await import('./jerusalem-weep3d.js'); const T = M.beats(B); const JW = await M.build(W, H); JW.draw(ctx, t, T)
//      t = FILM seconds; B = line times + B.pc (Film.pieces second-piece times). JW.probe(t, T) · JW.proj(t, T) for the checks.
// Code copied with a note (never edited there): crowd-evening3d.js (rimSun, ground, tufts, motes, shimmer, godRays), olivet3d.js (wallM, the
// Temple and walls), pastel-children.js (pastel pass, famTau stop); people3d.js imported.
import { Film, THREE, V, col, rng, noise1 } from '../lib3d/cine.js';
import * as K from '../lib3d/kit.js';
import * as P from './people3d.js';

const { clamp, lerp, ss } = P;
const sine = x => (1 - Math.cos(Math.PI * clamp(x))) / 2;
const rampI = u => u * u * u - u * u * u * u / 2;   // ∫₀ᵘ smoothstep
const D2R = Math.PI / 180;
const face = (dx, dz) => Math.atan2(-dx, -dz);       // the rotation.y that turns a figure (facing −z) toward (dx, dz)
const NOPASS = typeof location !== 'undefined' && /[?&]nopass=1/.test(location.search);

// ---------------------------------------------------------------- the one table: every visual time from the line times
export function beats(B) {
  const pc = B.pc || {}, P = (id, i, d) => (pc[id] ? pc[id][i] : d);
  const T = { t0: B.N133, end: B.C13 };
  T.n134b = P('N134', 1, B.N134 + 1.6);      // 「그 성을 보며」
  T.q44b = P('Q108b', 1, B.Q108b + 4.2);      // 「이는 네가 …」
  // v12 (owner 2026-12-03, script.json N135b/N136/N137): JA, JB, then ONE camera from 29 s to the end (no cut): JB dollies past his shoulder
  // into the smoke bank (T.fly); under full cover the bank is locked to the lens while the camera crosses the Kidron (T.lock — JC starts
  // here, nothing of the world is seen); the bank is left in the city and rolls off while the camera, at roof height, turns to the Mount
  // (T.turn) and the lens closes in on the gold slope where he stands (T.zin). N136: the gold leaves the Mount (T.gold), doors light one by
  // one (T.door0 + n·T.doorDt), a man in the dark walks into a lit door (T.walker). N137: he comes down the hill toward the city (T.jWalk).
  // v13 (blind check + producer review of v12): the bank rolls in over the burning city as in v11d; the near smoke thickens in place (no
  // lateral wipe); one smoke layer over the whole frame (T.sw ± .2 s, alive) hides the change of world; the city set (layer 6) is revealed
  // with the camera already turning; the turn ends on him on the slope by 33.5 s; N136 the shade climbs the Mount over 3 s; N137 he comes
  // down the road into the light of the gate while the lens closes in.
  T.n135b = B.N135b; T.n136 = B.N136; T.n137 = B.N137;
  T.fly = [B.N135b - 2.5, B.N135b - 1.15];
  T.sw = B.N135b - 1.15;                       // the change of world, under the full cover
  // v14: the turn starts at T.sw under the full cover (T.turnH s, unseen), then decelerates from ≤ 20°/s as the smoke opens (ends T.turn[1])
  T.turn = [T.sw, T.sw + 6.87]; T.turnH = .12;
  T.gold = [B.N136, B.N136 + 3.0];
  T.door0 = B.N136 + 1.2; T.doorDt = 1.25;
  T.walker = [B.N136 + 5.0, B.N136 + 8.4];
  // v16 (owner #120: v14 back, two fixes): He stands on the slope beside the gate (not in its arch); He sets off as N136 ends (「나라였습니다」),
  // so on N137 He comes down the road, through the gate and into the lamp-lit street toward us before the end's dark
  T.jWalk = B.N137 - 1.8;
  T.cuts = [B.N133, T.n134b, T.sw];
  T.names = ['JA', 'JB', 'JC'];
  T.crane = [B.N133, B.N134 + .1];          // JA: the crane lands as his shadow stops
  T.jStop = B.N134 + .1;                     // on 「그런데」 his last step lands — one shadow stops, the others flow on
  T.jDec = 1.6;                              // he slows over two steps
  T.bow = [B.N134 + .7, B.N134 + 2.5];       // a slight bow of the head (read in his shadow, then his small back)
  T.drop = B.N134 + 2.0;                     // the shoulders drop once
  T.hold = B.Q108b;                          // JB: the push eases to a creep here — the ruin is the same frame
  // v8 (owner 2026-11-29 "무너진 상태에서 30초까지"): the ruin stays to the end of Q108b; the return just before N135b, behind a smoke bank
  T.ret = [B.N135b - 3.2, B.N135b + .7];      // v11b: the bank rolls in from the left from 28.8 s (whole by 30.6) … and rolls on off to the right by 32.7 s
  T.swap = B.N135b + 4;                      // v13: the ruin burns on behind the bank until the world changes (T.sw) — never swapped in view
  T.ruin = [B.Q108b, T.swap];
  T.dark = [B.C13 - 2.0, B.C13];
  return T;
}

// ---- the sound sheet (motion/films/actions.mjs, SOUND.md): every on-screen action in the draw's clock (film s). B = the beats table
// draw() is handed (film.html: TBJ = beats(B)); [] for anything else. Times from the beats above (inline constants copied from the draw
// code, marked); each kept to the shot that shows it: JA [t0, n134b) · JB [n134b, sw) · JC [sw, end) (shotOf / T.cuts).
export function actions(B) {
  if (!B || !Array.isArray(B.crane) || typeof B.door0 !== 'number' || typeof B.sw !== 'number' || !Array.isArray(B.cuts)) return [];
  const T = B, sp = ([a, b]) => ({ t: a, len: b - a });
  const WIN = { JA: [T.t0, T.n134b], JB: [T.n134b, T.sw], JAB: [T.t0, T.sw], JC: [T.sw, T.end] };
  const L = [
    // JA — the river of shadows; the crane down
    ['JA', { ...sp(T.crane), kind: 'act', what: 'the camera cranes down from high over the road to ground level along the river of shadows' }],
    ['JA', { t: T.t0, len: T.n134b - T.t0, kind: 'act', what: "the procession's long shadows of people and palm branches flow down the road toward the city (many feet, palm fronds)" }],
    ['JA', { t: T.jStop - T.jDec, len: T.jDec, kind: 'act', what: 'one shadow slows over two steps and stops — his — while the others flow on (his last footfalls on the road)' }],
    ['JAB', { ...sp(T.bow), kind: 'act', what: 'he bows his head slightly (cloth)' }],
    ['JAB', { t: T.drop - .7, len: 1.65, kind: 'act', what: 'his shoulders rise on a breath and drop once (a sigh)' }],   // same as inh/drop in his pose (drop − .7 … drop + .95) — keep in step
    // JB — his small back before the golden city; the ruin; the smoke bank; the dolly into it
    ['JB', { t: T.n134b, len: T.hold - T.n134b, kind: 'act', what: 'the camera pushes in and rises behind his small back toward the golden city' }],   // jbK / craneK
    ['JB', { t: T.ruin[0], len: 1.6, kind: 'act', what: 'in the same frame the city falls to ruin — the sun goes out, the Temple a heap, the walls broken (a deep collapse, rumble)' }],   // same as f = ss(.1, 1.6, x) in the ruin — keep in step
    ['JB', { t: T.ruin[0] + .6, len: 4.2, kind: 'act', what: 'three smoke columns spread into a pall over the ash-grey sky (fire roar, distant)' }],   // same as pall = ss(r0 + .6, r0 + 4.8)
    ['JB', { ...sp(T.ret), kind: 'act', what: 'a bank of smoke rolls in from the left over the burning city' }],
    ['JB', { ...sp(T.fly), kind: 'act', what: 'the camera dollies past his shoulder into the smoke bank' }],
    // JC — one camera: the turn to the Mount, the roofs at evening, the gold going, the doors lit, him coming down
    ['JC', { ...sp(T.turn), kind: 'act', what: 'the smoke clears as the camera turns at roof height to the Mount of Olives' }],
    ...[1.9, 5.3, 8.7, 12.1].map((d, i) => ['JC', { t: T.sw + .2 + d, len: 3.1, kind: 'act', what: `a woman on a roof takes washing cloth ${i + 1} of 4 down from the line and lays it in her basket (cloth)` }]),   // same as roofPeopleAt's laundry (T0 = sw + .2, per 3.1) — keep in step
    ['JC', { t: T.n135b + 1.5, len: 5, kind: 'act', what: 'a man walks across his roof holding a small clay lamp before him (steps on plaster)' }],   // same as roofPeopleAt's lamp (tA … tB) — keep in step
    ['JC', { t: T.n135b + 7.0, len: 1.6, kind: 'act', what: 'he stops and turns round with the lamp' }],   // tC = tB + .5 … tD
    ['JC', { t: T.n135b + 8.9, len: 5, kind: 'act', what: 'he walks back across the roof with the lamp (steps on plaster)' }],   // tE … tF
    ['JC', { t: T.sw, len: T.end - T.sw, kind: 'act', what: 'a child runs round and round a rooftop room (light quick bare footsteps; hidden behind it a third of the time)' }],
    ['JC', { ...sp(T.gold), kind: 'light', what: "the last gold light leaves the Mount as the shade climbs it (the light going out)" }],
    ...[0, 1, 2, 3].flatMap(n => { const a = T.door0 + n * T.doorDt;   // same as doorsAt (four rooms, ROOMSJ) — keep in step
      return [['JC', { t: a, len: .9, kind: 'act', what: `door ${n + 1} of 4 swings open on a dark roof room (wood creak)` }],
        ['JC', { t: a + .45, len: .7, kind: 'light', what: `the lamp inside door ${n + 1} is lit, warm light in the doorway` }]]; }),
    ['JC', { ...sp(T.walker), kind: 'act', what: 'a man waiting in the dark walks round to a lit door and goes in (steps on plaster)' }],
    ['JC', { t: T.jWalk, len: T.end - T.jWalk, kind: 'act', what: 'Jesus sets off down the road from the slope, through the gate into the lamp-lit street, while the lens closes in (sandals on stone)' }],
  ];
  return L.flatMap(([s, a]) => { const [w0, w1] = WIN[s], t0 = Math.max(a.t, w0), t1 = Math.min(a.t + a.len, w1);
    return t1 > t0 ? [{ ...a, t: t0, len: t1 - t0 }] : []; });
}

// ---------------------------------------------------------------- the land: the Mount's west slope, the Kidron, the city's shelf
// x: north (+) / south (−); z: east (+) / west (−); the camera mostly looks west, toward the city. Metres.
const RD = [[95, 120], [62, 78], [30, 40], [11.5, 6], [11, -36], [12, -80], [9, -122], [3, -168], [-10, -214], [-15, -258], [-8, -302], [3, -336], [12, -372], [17, -410], [18, -452]];
const RL = [0]; for (let i = 1; i < RD.length; i++) RL.push(RL[i - 1] + Math.hypot(RD[i][0] - RD[i - 1][0], RD[i][1] - RD[i - 1][1]));
const ROADLEN = RL[RL.length - 1];
function roadAt(s) {   // point + unit tangent (downhill) at arclength s
  s = clamp(s, 0, ROADLEN - 1e-3); let i = 1; while (RL[i] < s) i++;
  const k = (s - RL[i - 1]) / (RL[i] - RL[i - 1]), [ax, az] = RD[i - 1], [bx, bz] = RD[i], L = RL[i] - RL[i - 1];
  // a soft corner: blend the tangent with the next/previous segment's near the joints
  let tx = (bx - ax) / L, tz = (bz - az) / L;
  const nb = (j, w) => { if (j < 1 || j >= RD.length) return; const L2 = RL[j] - RL[j - 1]; tx = lerp(tx, (RD[j][0] - RD[j - 1][0]) / L2, w); tz = lerp(tz, (RD[j][1] - RD[j - 1][1]) / L2, w); };
  if (k > .7) nb(i + 1, ss(.7, 1, k) * .5); if (k < .3) nb(i - 1, ss(.3, 0, k) * .5);
  const n = Math.hypot(tx, tz); return { x: lerp(ax, bx, k), z: lerp(az, bz, k), tx: tx / n, tz: tz / n };
}
function roadNear(x, z) {
  let best = 1e9, bs = 0, bx = 0, bz = 0;
  for (let i = 1; i < RD.length; i++) { const [ax, az] = RD[i - 1], [cx, cz] = RD[i], dx = cx - ax, dz = cz - az, L2 = dx * dx + dz * dz;
    const k = clamp(((x - ax) * dx + (z - az) * dz) / L2), px = ax + dx * k, pz = az + dz * k, d = Math.hypot(x - px, z - pz);
    if (d < best) { best = d; bs = RL[i - 1] + k * Math.sqrt(L2); bx = px; bz = pz; } }
  return { d: best, s: bs, px: bx, pz: bz };
}
function hBase(x, z) {
  const zz = z + 22 * Math.sin(x / 260 + .6) * ss(-70, -170, z), city = ss(-430, -470, z);
  // a level shoulder (z +80 … −40) where the road crests and the city comes into view, then the steep fall to the Kidron
  let y = 10 + 8 * ss(60, 240, zz) - 4 * ss(80, -40, zz) - 76 * ss(-40, -330, zz) + 38 * ss(-345, -445, zz) + 44 * ss(-470, -1050, zz);
  y += 16 * ss(160, 700, Math.abs(x)) * ss(-280, 60, zz);   // the Mount's shoulders rise north and south of the saddle the road crosses
  y += 46 * ss(130, 620, z);   // v12: the Mount climbs on east of the crest (behind every JA/JB camera; seen from the city above his small figure)
  const flat = 1 - .85 * ss(150, 90, z) * ss(-120, -75, z) * (1 - ss(60, 140, Math.abs(x - 12)));
  y += (3.2 * noise1(x * .013 + z * .007, 3) * flat + 1.4 * noise1(x * .041 - z * .029, 7) * (.4 + .6 * flat) + .5 * noise1(x * .11 + z * .13, 11)) * (1 - .75 * city);
  return y;
}
export function hT(x, z) { const r = roadNear(x, z); if (r.d > 9) return hBase(x, z); const yr = hBase(r.px, r.pz) - .12; return lerp(yr, hBase(x, z), ss(2.6, 9, r.d)); }
const CITYZ = -452;   // the east wall's line

export async function build(W, H) {
  const vert = H > W;
  const film = new Film({
    W, H, dur: 1e4, fov: 30, near: .3, far: 6000,
    atmos: { density: .0016, falloff: .011, base: -70, start: 4, color: col('#d49c6c', .6), colorUp: col('#b8a08e', .52), max: 3500, scatter: 1, anisotropy: .8, phaseMix: .85 },
    bloom: { strength: .08, radius: 1.1, tint: col('#ffd8b0') },
    dof: { focus: 40, aperture: 1.2, maxCoc: 22 },
    look: { exposure: 1.0, contrast: 1.0, saturation: 1.0, lift: col('#1a1420'), shadowTint: col('#cfc6e2'), highTint: col('#fff0d8'), vignette: .3, grain: 0, ca: .2 },
  });
  film.canvas.style.display = 'none';
  Object.defineProperty(film, 'frame', { get: () => 0, set: () => {} });   // fixed dither: no per-frame shimmer (owner: no flicker)
  const S = film.scene, cam = film.camera, R = film.renderer;
  const hashGLSL = `float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), u.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), u.x), u.y); }
    float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }`;

  // ---------------------------------------------------------------- light (crowd-evening3d.js setSun, copied)
  const sky = K.sky(film, { top: col('#56688c', .5), mid: col('#d49c72', .9), horizon: col('#ffc080', 1.6), sunDir: V(0, .1, -1).normalize(), sunColor: col('#fff0cc', 18), sunGlow: col('#ffb070', 1.5), clouds: .3, cloudColor: col('#ffd2a0', 1.0), cloudShade: col('#a07a7a', .6) });
  const SKY = sky.u;
  const hemi = new THREE.HemisphereLight(col('#b4a8b8'), col('#6e5236'), .55); S.add(hemi);
  const sunL = new THREE.DirectionalLight(col('#ffc890'), 3.0); sunL.castShadow = true; sunL.shadow.mapSize.set(4096, 4096);
  Object.assign(sunL.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 2500 }); sunL.shadow.bias = -.0005; sunL.shadow.normalBias = .06;
  S.add(sunL, sunL.target);
  const sunLamp = film.lamp(V(0, 30, -900), '#ffc890', { power: 2000, size: 80, fog: 1 });
  let SUN = V(0, .1, -1).normalize();
  // dirSeen: where the sun is in the sky (the disc, the glow); elevLight: the light's own elevation (a little higher for clean shadows)
  function setSun(dirSeen, elevLight, focus, box, power = 3.0) {
    SUN = dirSeen.clone().normalize(); SKY.sunDir.value.copy(SUN);
    const L = V(SUN.x, 0, SUN.z).normalize(); L.y = Math.tan(elevLight * D2R); L.normalize();
    sunL.target.position.copy(focus); sunL.position.copy(focus).addScaledVector(L, 1200); sunL.intensity = power;
    const c = sunL.shadow.camera; if (c.right !== box) { Object.assign(c, { left: -box, right: box, top: box, bottom: -box }); c.updateProjectionMatrix(); }
    sunLamp.pos.copy(cam.position).addScaledVector(SUN, 1400);
  }
  const sunDirFrom = (view, yawDeg, elevDeg) => { const h = V(view.x, 0, view.z).normalize().applyAxisAngle(V(0, 1, 0), yawDeg * D2R); return V(h.x * Math.cos(elevDeg * D2R), Math.sin(elevDeg * D2R), h.z * Math.cos(elevDeg * D2R)).normalize(); };

  // ---------------------------------------------------------------- the ground (crowd-evening3d.js groundM, copied; the road painted from the polyline)
  const CRIM = { value: col('#ffd58a', .9) }, WINK = { value: 1 };   // the gold edge on the city's sunward rims
  const GU = { uShK: { value: 0 }, uShD: { value: 0 }, uShO: { value: new THREE.Vector2() }, uShDir: { value: new THREE.Vector2(0, -1) }, uSunG: { value: V(0, .05, -1) }, uSheen: { value: .2 }, uRd: { value: RD.map(([x, z]) => new THREE.Vector2(x, z)) }, uRoadGlow: { value: 0 }, uJp: { value: new THREE.Vector2(0, 1e4) }, uJd: { value: new THREE.Vector2(0, -1) }, uDusk: { value: new THREE.Color(0, 0, 0) } };
  const groundM = key => { const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(.44, .36, .25), roughness: 1 });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, GU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform vec3 uSunG; uniform float uSheen, uShK, uShD, uRoadGlow; uniform vec2 uShO, uShDir, uJp, uJd; uniform vec3 uDusk; uniform vec2 uRd[${RD.length}];\n` + hashGLSL + `
        float roadD(vec2 p){ float d = 1e9; for (int i = 1; i < ${RD.length}; i++){ vec2 a = uRd[i - 1], b = uRd[i], ab = b - a; float k = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); d = min(d, length(p - a - ab * k)); } return d; }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 vd = normalize(vWP - cameraPosition); float b = pow(max(dot(vd, uSunG), 0.), 5.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .72, .45) * b * uSheen + diffuseColor.rgb * uDusk;
            if (uRoadGlow > 0.) { float rd0 = roadD(vWP.xz), rr = exp(-rd0 * rd0 / 9.) * .8 + exp(-rd0 * rd0 / 60.) * .35, ah = dot(vWP.xz - uJp, uJd); rr *= smoothstep(-1.2, 1.5, ah) * (.75 + .25 * smoothstep(40., 380., ah)); totalEmissiveRadiance += vec3(1., .7, .42) * rr * uRoadGlow; } }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
          { vec2 q = vWP.xz; float n = fb(q * .045), f = fb(q * .6), g = fb(q * 2.7 + 3.);
            vec3 c = mix(diffuseColor.rgb, vec3(.53, .45, .31), smoothstep(.35, .75, fb(q * .12 + 7.)));
            c = mix(c, vec3(.36, .37, .24), smoothstep(-40., -66., vWP.y) * .6 * smoothstep(.4, .6, fb(q * .05 + 2.)));   // the Kidron's floor: groves, greener
            c *= mix(.8, 1.1, n) * mix(.9, 1.06, f) * mix(.94, 1.04, g);
            float steep = 1. - smoothstep(.7, .95, normalize(vWN).y); c = mix(c, vec3(.5, .44, .36), steep * .5);
            float st = smoothstep(.74, .8, fb(q * 1.9 + 5.)); c = mix(c, vec3(.4, .35, .29), st * .45);
            float rd = roadD(q), road = 1. - smoothstep(2.4, 3.6, rd), rut = road * exp(-pow((rd - .9) / .25, 2.)) * .07;
            c = mix(c, vec3(.74, .63, .47) * mix(.9, 1.05, f), road * .4 * smoothstep(110., 160., distance(vWP, cameraPosition)) + road * .12); c *= 1. - rut;
            float city = smoothstep(${CITYZ + 4}., ${CITYZ - 4}., vWP.z); c = mix(c, vec3(.66, .58, .46) * mix(.9, 1.05, f), city * .9);   // inside the walls: beaten earth and stone
            { float dd = dot(vWP.xz - uShO, uShDir); float sh = uShK * smoothstep(uShD - 2.5, uShD + 2.5, dd + (fb(vWP.xz * .07) - .5) * 6.); c *= mix(1., .45, sh); c = mix(c, c * vec3(.86, .8, 1.12), sh * .6); }
            diffuseColor.rgb = c; }`); };
    m.customProgramCacheKey = () => 'jw-ground-' + key; return m; };
  const terrain = (cx, cz, size, seg, key, dy = 0) => { const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setY(i, hT(x, z)); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, groundM(key)); m.position.set(cx, dy, cz); m.receiveShadow = true; S.add(m); return m; };
  const TFAR = terrain(0, -500, 3600, 360, 'far');                        // 10 m cells
  const TNEAR = terrain(20, -70, 380, 380, 'near', .03);                   // 1 m round the road where the crowd walks
  const S4C = { x: -205, z: -640 };                          // the lower city patch the S4 camera looks down on
  const HILLS = [];
  // far hills beyond the city to the west (and the Mount's shoulders behind the camera in S1)
  { const hm = new THREE.MeshStandardMaterial({ color: '#9a7e6c', roughness: 1 });
    for (let i = 0; i < 11; i++) { const g = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), r = rng(31 + i), pos = g.attributes.position;
      for (let k = 0; k < pos.count; k++) pos.setY(k, pos.getY(k) * (1 + .22 * noise1(pos.getX(k) * 3 + i, i)));
      g.computeVertexNormals(); const m = new THREE.Mesh(g, hm); m.scale.set(260 + r() * 260, 50 + r() * 45, 160 + r() * 120); m.position.set((i - 5) * 330 + r() * 120, -20, -2000 - r() * 500); S.add(m); HILLS.push({ x: m.position.x, z: m.position.z, sx: m.scale.x, sy: m.scale.y * 1.1, sz: m.scale.z }); } }

  // ---------------------------------------------------------------- the city (olivet3d.js wallM + the Temple's layout, copied and re-placed)
  const nCity0 = S.children.length, PLATREF = {}, CAP = {}, RIMSEG = [];   // CAP: index ranges of the city parts the ruin pulls down
  const wallM = (base, key, { win = 0 } = {}) => { const m = new THREE.MeshStandardMaterial({ color: base, roughness: .92 });
    m.onBeforeCompile = sh => { sh.uniforms.uCSun = RIMU.uSunV; sh.uniforms.uCRim = CRIM; sh.uniforms.uWin = WINK;
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { vec3 Vd = normalize(vViewPosition); float fr = pow(1. - clamp(dot(normal, Vd), 0., 1.), 4.); totalEmissiveRadiance += uCRim * fr * smoothstep(.15, .75, dot(normal, uCSun)); }').replace('#include <common>', '#include <common>\nuniform vec3 uCSun, uCRim; uniform float uWin;');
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
              float hole = mix(hx * hy * step(.55, hh(ci + 7.)), .038, aa) * side;
              c *= 1. - hole * .72 * uWin; }` : ''}
            diffuseColor.rgb = c; }`); };
    m.customProgramCacheKey = () => 'jw-wall-' + key; return m; };
  const goldM = new THREE.MeshStandardMaterial({ color: '#d8aa50', roughness: .35, metalness: .5, emissive: col('#ffcf80'), emissiveIntensity: .12 });
  const M = { stone: wallM('#dcc8a2', 'a'), stone2: wallM('#c9b08a', 'b'), pale: wallM('#efe6d2', 'c'), house: wallM('#d4be98', 'h', { win: 1 }), house2: wallM('#c4a47e', 'h2', { win: 1 }),
    dark: K.std('#1c140e', { roughness: 1 }), shade: K.std('#3a2e24', { roughness: 1 }), gold: goldM, wood: K.std('#5a4028', { roughness: .9 }) };
  const box = (w, h, d, x, z, mat, { y = null, ry = 0, cast = true } = {}) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, (y ?? hT(x, z)) + h / 2, z); b.rotation.y = ry; b.castShadow = cast; b.receiveShadow = true; S.add(b); return b; };
  const CITY = [[300, CITYZ], [-390, CITYZ], [-430, -820], [-390, -1320], [250, -1330], [330, -900]];
  const inPoly = (x, z, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) c = !c; } return c; };
  const TMB = { x0: -130, x1: 150, z0: -720, z1: CITYZ - 1, top: -14 };
  const GATE = { x: 18, z: CITYZ };
  // walls with towers and a toothed top; the gate (two towers, a dark double arch) where the road arrives
  CAP.w0 = S.children.length;
  { const crenG = new THREE.BoxGeometry(1.3, 1.5, 1.3), cren = [], m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    for (let i = 0; i < CITY.length; i++) { const [ax, az] = CITY[i], [bx, bz] = CITY[(i + 1) % CITY.length], L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az);
      const n = Math.ceil(L / 24);
      for (let j = 0; j < n; j++) { const k0 = j / n, k1 = (j + 1) / n, x = lerp(ax, bx, (k0 + k1) / 2), z = lerp(az, bz, (k0 + k1) / 2);
        if (i === 0 && Math.abs(x - GATE.x) < 13) continue;   // the gate's gap
        const y = Math.min(hT(lerp(ax, bx, k0), lerp(az, bz, k0)), hT(lerp(ax, bx, k1), lerp(az, bz, k1))) - 3;
        const onTemple = i === 0 && x > TMB.x0 && x < TMB.x1, wh = onTemple ? TMB.top - y + 3 : 15, wl = L / n + .5;
        const w = box(3.6, wh, wl, x, z, onTemple ? M.stone : M.stone2, { y }); w.rotation.y = ry;
        for (let c = 0; c < wl / 2.6; c++) { const kk = (c + .5) / (wl / 2.6) - .5; cren.push(m4.compose(V(x + Math.sin(ry) * kk * wl, y + wh + .7, z + Math.cos(ry) * kk * wl), q4.setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1)).clone()); } }
      for (let j = 0; j <= Math.floor(L / 70); j++) { const k = j / Math.max(1, Math.floor(L / 70)), x = lerp(ax, bx, k), z = lerp(az, bz, k); if (i === 0 && Math.abs(x - GATE.x) < 16) continue;
        const y = hT(x, z) - 3, th = (i === 0 && x > TMB.x0 && x < TMB.x1) ? TMB.top - y + 9 : 24;
        box(9, th, 9, x, z, M.stone, { y }).rotation.y = ry; box(10.4, 1.4, 10.4, x, z, M.stone2, { y: y + th }).rotation.y = ry; } }
    const inst = new THREE.InstancedMesh(crenG, M.stone2, cren.length); cren.forEach((mm, i) => inst.setMatrixAt(i, mm)); inst.castShadow = inst.receiveShadow = true; S.add(inst); }
  const ARCHM = new THREE.MeshBasicMaterial({ color: col('#1c140e') });   // v9: the gate's arches (dark; lit from inside at dusk)
  { const y = hT(GATE.x, GATE.z) - 2, gh = TMB.top - y + 8;
    box(24, gh, 14, GATE.x, GATE.z - 2, M.stone, { y }); box(25.6, 1.4, 15.6, GATE.x, GATE.z - 2, M.stone2, { y: y + gh });
    for (const sd of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-2.4, 0); sh.lineTo(-2.4, 5.5); sh.absarc(0, 5.5, 2.4, Math.PI, 0, true); sh.lineTo(2.4, 0); sh.lineTo(-2.4, 0);
      const a = new THREE.Mesh(new THREE.ShapeGeometry(sh, 12), ARCHM); a.position.set(GATE.x + sd * 3.3, y + 2.1, GATE.z + 5.05); S.add(a); } }
  CAP.w1 = S.children.length;
  // the Temple Mount: platform, Solomon's Porch along the east edge facing us, the Royal Stoa south, the courts, the sanctuary facing east
  const ALTAR = V(20, TMB.top + 4, -540);
  { const { x0, x1, z0, z1, top } = TMB, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = -60;
    PLATREF.v = box(x1 - x0, top - base, z1 - z0, cx, cz, M.stone, { y: base }); CAP.t0 = S.children.length;
    box(26, 20, z1 - z0 - 10, x0 + 13, cz, M.pale, { y: top }); box(20, 7, z1 - z0 - 14, x0 + 25.6, cz, M.dark, { y: top + 2, cast: false });
    box(x1 - x0 - 30, 1.6, 14, cx + 6, z1 - 9, M.pale, { y: top + 11 }); box(x1 - x0 - 32, 10.5, 9, cx + 6, z1 - 10, M.shade, { y: top, cast: false });
    for (let i = 0; i < 26; i++) box(1.2, 10.6, 1.2, x0 + 22 + i * ((x1 - x0 - 34) / 25), z1 - 4.6, M.pale, { y: top });
    box(14, 1.6, z1 - z0 - 40, x1 - 8, cz, M.pale, { y: top + 10 });
    const tx = cx + 10;
    for (const [w, d, x, z] of [[104, 4, tx, -520], [104, 4, tx, -660], [4, 140, tx - 52, -590], [4, 140, tx + 52, -590]]) box(w, 13, d, x, z, M.pale, { y: top });
    box(30, 40, 64, tx, -612, M.pale, { y: top });                 // the sanctuary
    box(46, 38, 12, tx, -575, M.stone, { y: top });                // the porch, facing east (toward the Mount) … (test cut: a darker face, pale columns on it)
    box(60, 14, 12, tx, -575, M.pale, { y: top + 38 });            // … wider above, as Herod's porch was
    box(61, 1.3, 12.8, tx, -575, M.stone2, { y: top + 37.4 });
    box(13, 33, .6, tx, -568.7, M.dark, { y: top + 2, cast: false });   // its open doorway, tall and dark
    for (const s of [-20.5, -15, -9.5, 9.5, 15, 20.5]) { box(2.2, 35, 1.6, tx + s, -568.4, M.pale, { y: top + 1 }); box(3.2, 1.4, 2.2, tx + s, -568.3, M.pale, { y: top + 35.6, cast: false }); }   // v9: stone capitals (gold ones read as dotted windows)
    // the backlight's thin gold rim (test brief: cornice and roof edge), in 2 m pieces so N136 can withdraw it up the edge (RIMSEG)
    { const rM = k => new THREE.MeshBasicMaterial({ color: col('#ffc878', k) }), top1 = rM(.85), edge = rM(.5), low = rM(.28);
      const seg = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); S.add(o); RIMSEG.push({ m: o, y: y + h / 2 }); };
      for (let i = 0; i < 30; i++) seg(2.06, .32, .3, tx - 30 + 1.03 + i * 2.06 - .03, top + 53.1, -568.5, top1);   // the cornice: the brightest line
      for (let i = 0; i < 30; i++) if (Math.abs(i - 14.5) > 11) seg(2.06, .25, .3, tx - 30 + 1.03 + i * 2.06 - .03, top + 38.3, -568.5, edge);   // the wings' ledge
      for (const sd of [-1, 1]) { for (let y = top + 38.4; y < top + 53; y += 2) seg(.28, 2, .3, tx + sd * 30.15, y + 1, -568.6, edge);   // upper outer edges
        for (let y = top; y < top + 38; y += 2) seg(.25, 2, .3, tx + sd * 23.15, y + 1, -568.6, low); } }          // lower outer edges, faint
    box(61, 1.0, 12.6, tx, -575, M.gold, { y: top + 52 }); box(31, .8, 64.4, tx, -612, M.gold, { y: top + 40 });
    for (let i = 0; i < 9; i++) box(.5, 1.8, .5, tx - 28 + i * 7, -575, M.gold, { y: top + 53, cast: false });
    box(9, 4, 9, ALTAR.x, ALTAR.z, M.stone2, { y: top });
    CAP.t1 = S.children.length;
    // fix 2 (no plain box faces): pilasters along the upper courses of the east retaining wall, a dark band of shade under the porch roof
    for (let i = 0; i < 46; i++) box(1.3, 9, .8, x0 + 4 + i * ((x1 - x0 - 8) / 45), z1 + .3, M.stone2, { y: top - 9.5 });
    box(x1 - x0, 1.2, 1.4, cx, z1 + .5, M.stone2, { y: top - .6 }); }
  // the Antonia at the platform's north-west corner; Herod's towers in the west
  CAP.a0 = S.children.length;
  { const ax = 178, az = -700; box(56, 26, 42, ax, az, M.stone, { y: TMB.top - 6 });
    for (const [dx, dz, h] of [[-26, 19, 50], [26, 19, 38], [-26, -19, 38], [26, -19, 38]]) { box(13, h, 13, ax + dx, az + dz, M.stone2, { y: TMB.top - 6 }); box(14.6, 1.4, 14.6, ax + dx, az + dz, M.stone, { y: TMB.top - 6 + h }); } }
  for (const [x, z, h] of [[-40, -1290, 42], [-70, -1285, 36], [-100, -1280, 32]]) { box(13, h, 13, x, z, M.stone); box(14.6, 1.4, 14.6, x, z, M.stone2, { y: hT(x, z) + h }); }
  CAP.a1 = S.children.length;
  // the houses: a grid of blocks with streets between (streets at x = GX0 + i·PX, z = CITYZ − 2 − j·PZ, 4 m wide), lots of flat-roofed houses
  const PX = 26, PZ = 23, GX0 = -416, SW = 4.2;
  const streetX = i => GX0 + i * PX, streetZ = j => CITYZ - 6 - j * PZ;
  const HOUSES = [];
  CAP.h0 = S.children.length;
  { const r = rng(808), A = [[], []], C = [[], []], up = [], par = [], m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    for (let i = 0; i < 30; i++) for (let j = 0; j < 38; j++) {
      const bx0 = streetX(i) + SW / 2, bx1 = streetX(i + 1) - SW / 2, bz0 = streetZ(j) - SW / 2, bz1 = streetZ(j + 1) + SW / 2;
      const nx = r() < .5 ? 2 : 3, nz = 2;
      for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
        const lx0 = lerp(bx0, bx1, a / nx), lx1 = lerp(bx0, bx1, (a + 1) / nx), lz0 = lerp(bz0, bz1, b / nz), lz1 = lerp(bz0, bz1, (b + 1) / nz);
        const x = (lx0 + lx1) / 2 + (r() - .5) * 3.2, z = (lz0 + lz1) / 2 + (r() - .5) * 3.2; if (r() < .14) { r(); r(); r(); continue; }   // test cut: broken rows, gaps
        if (!inPoly(x, z, CITY) || z > CITYZ - 6) { r(); r(); r(); continue; }
        if (x > TMB.x0 - 8 && x < TMB.x1 + 8 && z < TMB.z1 + 8 && z > TMB.z0 - 8) { r(); r(); r(); continue; }
        if (Math.hypot(x - 178, z + 700) < 45) { r(); r(); r(); continue; }
        const w = Math.abs(lx1 - lx0) - .3 - r() * 1.2, d = Math.abs(lz1 - lz0) - .3 - r() * 1.2, h = 3.2 + r() * r() * 8.5 + (r() < .1 ? 4.5 : 0), y = hT(x, z) - 1.2, k = r() < .62 ? 0 : 1; q4.setFromAxisAngle(V(0, 1, 0), (r() - .5) * .5);
        A[k].push(m4.compose(V(x, y + h / 2, z), q4, V(w, h, d)).clone()); const bb = .7 + r() * .4; C[k].push(new THREE.Color(bb, bb * (.95 + r() * .06), bb * (.88 + r() * .1)));
        HOUSES.push({ x, z, w, d, top: y + h });
        if (r() < .28) { const uw = w * (.35 + r() * .2), ud = d * (.35 + r() * .2); up.push(m4.compose(V(x + (r() - .5) * w * .3, y + h + 1.5, z + (r() - .5) * d * .3), q4, V(uw, 3.0, ud)).clone()); }
        if (r() < .6) par.push(m4.compose(V(x, y + h + .3, z), q4, V(w + .25, .6, d + .25)).clone()); } }
    const hg = new THREE.BoxGeometry(1, 1, 1);
    A.forEach((L, k) => { const inst = new THREE.InstancedMesh(hg, k ? M.house2 : M.house, L.length); L.forEach((mm, i) => { inst.setMatrixAt(i, mm); inst.setColorAt(i, C[k][i]); }); inst.castShadow = inst.receiveShadow = true; S.add(inst); });
    for (const [L, m] of [[up, M.house], [par, M.stone2]]) { const inst = new THREE.InstancedMesh(hg, m, L.length); L.forEach((mm, i) => inst.setMatrixAt(i, mm)); inst.castShadow = inst.receiveShadow = true; S.add(inst); } }
  CAP.h1 = S.children.length;
  const CITYHIDE = S.children.slice(nCity0).filter(o => o !== PLATREF.v);
  // ---------------------------------------------------------------- olive trees, rocks, tufts on the Mount and in the valley
  let TREES = null;
  const leafM = K.std('#5e6648', { roughness: .9 }), trunkM = K.std('#3e3226', { roughness: .95 });
  { const r = rng(4242), pts = [];
    for (let n = 0; n < 6000 && pts.length < 520; n++) { const x = (r() - .5) * 900, z = 150 - r() * 560; if (z < -400) continue;
      const rn = roadNear(x, z); if (rn.d < 8) continue; if (z > -35 && z < 125 && Math.abs(x - 18) < 32) continue; if (z < -35 && z > -345 && Math.abs(x - 12) < 170) continue; const dens = .25 + .75 * ss(-200, -330, z) + .3 * ss(90, 40, z); if (r() > dens) continue; pts.push([x, z, 4.5 + r() * 2.5]); }
    const tg = new THREE.CylinderGeometry(.2, .32, 1, 6); tg.translate(0, .5, 0); const cg = new THREE.IcosahedronGeometry(1, 1);
    const ti = new THREE.InstancedMesh(tg, trunkM, pts.length), ci = new THREE.InstancedMesh(cg, leafM, pts.length * 7), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    pts.forEach(([x, z, h], i) => { const y = hT(x, z) - .1; ti.setMatrixAt(i, m4.compose(V(x, y, z), q.setFromEuler(new THREE.Euler((r() - .5) * .25, 0, (r() - .5) * .25)), V(1, h * .45, 1)));
      for (let k = 0; k < 7; k++) { const a = r() * 6.283, rr = r() * h * .32; ci.setMatrixAt(i * 7 + k, m4.compose(V(x + Math.cos(a) * rr, y + h * (.52 + r() * .3), z + Math.sin(a) * rr), q.setFromEuler(new THREE.Euler(r(), r() * 3, r())), V(1.1, .7, 1).multiplyScalar(.8 + r() * .9)));
        c.setHSL(.2 + r() * .05, .14 + r() * .08, .33 + r() * .08); ci.setColorAt(i * 7 + k, c); } });
    ti.castShadow = ci.castShadow = true; ti.receiveShadow = ci.receiveShadow = true; S.add(ti, ci); TREES = { ti, ci, pts }; }
  { const r = rng(919), n = 1400, g = new THREE.IcosahedronGeometry(1, 1), pp = g.attributes.position; for (let k = 0; k < pp.count; k++) { const f = 1 + .3 * Math.sin(pp.getX(k) * 5 + pp.getZ(k) * 3); pp.setXYZ(k, pp.getX(k) * f, Math.max(-.2, pp.getY(k)) * f, pp.getZ(k) * f); } g.computeVertexNormals();
    const inst = new THREE.InstancedMesh(g, K.std('#8a7a62', { roughness: 1 }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { let x, z; do { x = (r() - .5) * 500; z = 160 - r() * 200; } while (roadNear(x, z).d < 4.5 || Math.abs(x - 12) < 110);
      const sz = .2 + r() * r() * .7; q.setFromEuler(new THREE.Euler(0, r() * 6, 0)); inst.setMatrixAt(i, m4.compose(V(x, hT(x, z), z), q, V(sz * (1 + r() * .4), sz * (.6 + r() * .3), sz))); c.setHSL(.09 + r() * .04, .14 + r() * .08, .4 + r() * .12); inst.setColorAt(i, c); }
    inst.castShadow = inst.receiveShadow = true; S.add(inst); }
  const tuftU = { uT: { value: 0 } };
  { const blades = [], r = rng(77);
    for (let i = 0; i < 6; i++) { const a = r() * 6.283, h = .16 + r() * .22, g = new THREE.PlaneGeometry(.02, h, 1, 3); g.translate(0, h / 2, 0);
      const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), u = y / h; p.setX(k, p.getX(k) * (1 - u * .85)); p.setZ(k, u * u * .09); }
      g.rotateY(a); g.translate(Math.cos(a) * .05, 0, Math.sin(a) * .05); blades.push(g); }
    const geo = K.mergeGeometries(blades.map(g => [g, new THREE.Matrix4()]));
    const tm = new THREE.MeshStandardMaterial({ color: '#c8b070', roughness: .9, side: THREE.DoubleSide, emissive: col('#6a4a20'), emissiveIntensity: .45 });
    tm.onBeforeCompile = sh => { Object.assign(sh.uniforms, tuftU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec2 ip = vec2(instanceMatrix[3].x, instanceMatrix[3].z); float w = sin(uT * 1.1 + ip.x * .15 + ip.y * .09) * .6 + sin(uT * 2.3 + ip.x * .4) * .25; transformed.x += w * .05 * position.y * 3.; }`); };
    tm.customProgramCacheKey = () => 'jw-tuft';
    const pts = []; for (let i = 0; i < 9000; i++) { const x = 20 + (r() - .5) * 90, z = -10 - r() * 90, rn = roadNear(x, z); if (rn.d < 3.4 && r() < .9) continue; pts.push([x, z]); }
    const inst = new THREE.InstancedMesh(geo, tm, pts.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    pts.forEach(([x, z], i) => { q.setFromAxisAngle(V(0, 1, 0), r() * 6.283); inst.setMatrixAt(i, m4.compose(V(x, hT(x, z) + .02, z), q, V(1, .7 + r() * .7, 1))); c.setHSL(.12 + r() * .04, .32 + r() * .15, .45 + r() * .14); inst.setColorAt(i, c); });
    inst.receiveShadow = true; S.add(inst); var TUFTS = inst; }

  // ---------------------------------------------------------------- people: materials (crowd-evening3d.js rimSun, copied)
  const RIMU = { uSunV: { value: V(0, 0, -1) }, uRimC: { value: col('#ff9a5a', 1.3) }, uRimK: { value: 1 } };
  const rimSun = (m, key, k = 1) => { const rs = { value: k }; m.userData.rimS = rs; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, RIMU); sh.uniforms.uRimS = rs;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvRWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunV, uRimC; uniform float uRimK, uRimS; varying vec3 vRWN;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 Vd = normalize(vViewPosition); float fr = pow(1. - clamp(dot(normal, Vd), 0., 1.), 3.2);
            totalEmissiveRadiance += uRimC * fr * smoothstep(-.2, .55, dot(normal, uSunV)) * uRimK * uRimS * ${key === 'palm' ? '1.' : 'smoothstep(.25, .7, normalize(vRWN).y)'}; }`); };
    m.customProgramCacheKey = () => 'jw-rim-' + key; return m; };
  const robeCols = ['#5a4a38', '#4a3e30', '#6a5440', '#3e3428', '#584632', '#4e4234', '#62503c', '#46382a', '#6e5a48'];
  const mantleCols = ['#8a6a32', '#5e5a32', '#7a3424', '#a89a80', '#5a4030', '#4a4640', '#9a8458', '#6a4a2c', '#7c6a48', '#4a5060', '#8a5a4a'];
  const robes = robeCols.map((c, i) => rimSun(K.std(c, { roughness: .95, side: THREE.DoubleSide }), 'r' + i));
  const mantles = mantleCols.map((c, i) => rimSun(K.std(c, { roughness: .95, side: THREE.DoubleSide }), 'm' + i));
  const faceM = K.std('#1c120a', { roughness: 1 });
  // fix 2 (owner): men read as men in silhouette — a head cloth with a LEVEL top, tied with a FLUSH band (no ring, no bump), ending at the
  // shoulder without flaring (never a veil or long hair). Rebuilds the robeMan 'cloth' head (people3d.js is not edited); keeps head + beard.
  const bandM = K.std('#3a2e24', { roughness: .95 });
  const tidyCloth = g => { const U = g.userData, n = U.neck, s = U.s, head = n.children[0], hk = head.geometry.parameters.radius / (.112 * s), clothMat = n.children[1].material;
    for (const c of n.children.slice(1)) if (!(c.geometry && c.geometry.type === 'SphereGeometry' && c.geometry.parameters.radius < .08 * s)) n.remove(c);
    const L = (pts, a0 = 0, aL = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * s * hk, y * s * hk)), 24, a0, aL);
    const mk = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; n.add(o); return o; };
    mk(L([[.137, .12], [.142, .2], [.14, .236], [.12, .253], [0, .257]]), clothMat);
    mk(new THREE.CylinderGeometry(.145 * s * hk, .145 * s * hk, .032 * s * hk, 24, 1, true), bandM).position.y = .2 * s * hk;
    mk(L([[.19, -.035], [.172, .03], [.152, .11], [.143, .185]], Math.PI + 1.0, Math.PI * 2 - 2.0), clothMat);
    { const sh = U.shoulders.children[0], ym = new THREE.Mesh(new THREE.CapsuleGeometry(.075 * s, .36 * s * (U.arms[1].S.x / (.235 * s)), 4, 10), sh ? sh.material : clothMat); ym.rotation.z = Math.PI / 2; ym.position.y = U.torsoH - .035 * s; ym.castShadow = ym.receiveShadow = true; if (!child0(g)) U.upper.add(ym); }
    return g; };
  const child0 = g => g.userData.s < .8;
  const mkMan = (r, o = {}) => { const head = r() < .75 || o.head === 'cloth' ? 'cloth' : 'bare'; delete o.head;
    const g = P.robeMan({ h: 1.66 + r() * .18, broad: 1.04 + r() * .14, head: 'cloth', mat: robes[(r() * robes.length) | 0], cloth: mantles[(r() * mantles.length) | 0], face: faceM, ...o });
    P.headwear(g, head, { mat: mantles[(r() * mantles.length) | 0] }); if (head === 'cloth') tidyCloth(g); g.userData.kind = 'man'; return g; };
  const mkWoman = r => { const g = P.robeMan({ h: 1.5 + r() * .12, broad: .86 + r() * .08, head: 'veil', mat: robes[(r() * robes.length) | 0], cloth: mantles[(r() * mantles.length) | 0], face: faceM }); g.userData.kind = 'woman'; return g; };
  const mkChild = r => { const hc = true || r() < .6, g = P.robeMan({ h: 1.0 + r() * .3, child: true, broad: .9, head: hc ? 'cloth' : 'veil', mat: robes[(r() * robes.length) | 0], cloth: mantles[(r() * mantles.length) | 0], face: faceM }); if (hc) tidyCloth(g); g.userData.kind = 'child'; return g; };
  // HIM: the same clothes as the other men (oatmeal robe, grey-brown head cloth tied with a band), broad level shoulders
  // test brief §B: rim only on the head cloth and shoulders — a rim on world-UP-facing normals above the shoulder line (the level top of the
  // tied cloth, the shoulder line), never round the head's outline (no halo); the robe below is opaque, no rim.
  const JRIM = { uY0: { value: 0 }, uRimJ: { value: 1 } };
  const rimTop = (m, key) => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, RIMU, JRIM);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vJW; varying vec3 vJN;').replace('#include <project_vertex>', '#include <project_vertex>\nvJW = (modelMatrix * vec4(transformed, 1.)).xyz; vJN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunV, uRimC; uniform float uRimK, uY0, uRimJ; varying vec3 vJW; varying vec3 vJN;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 Vd = normalize(vViewPosition); float fr = pow(1. - clamp(dot(normal, Vd), 0., 1.), 2.4);
            float top = smoothstep(.3, .75, normalize(vJN).y) * smoothstep(uY0, uY0 + .05, vJW.y);
            totalEmissiveRadiance += uRimC * fr * fr * smoothstep(-.3, .4, dot(normal, uSunV)) * uRimK * uRimJ * top; }`); };
    m.customProgramCacheKey = () => 'jw-rimtop-' + key; return m; };
  const jRobe = K.std('#6e604c', { roughness: .95, side: THREE.DoubleSide }), jCloth = rimTop(K.std('#7a6c5a', { roughness: .95, side: THREE.DoubleSide }), 'jc');
  const J = P.robeMan({ h: 1.78, broad: 1.18, head: 'cloth', mat: jRobe, cloth: jCloth, face: faceM }); P.headwear(J, 'cloth'); S.add(J);
tidyCloth(J);   // the tied head cloth (fix 2)
  const JTg = 1.15, JV = 1.0, JL = JV * JTg / 2;                    // his stride: one step per half stride at 1 m/s
  const S_STOP = roadNear(10, -15).s, J_U = 2.0;   // test cut: 25 m back from fix 1, on the level shoulder (the brow above his shoulder in JB)                     // where he stops (arclength along the road; lateral offset)
  const posOn = (s, u) => { const p = roadAt(s); const x = p.x - p.tz * u, z = p.z + p.tx * u; return { x, z, y: hT(x, z), tx: p.tx, tz: p.tz }; };
  const JSTOP = posOn(S_STOP, J_U);
  const TEMPLE = V(20, TMB.top + 22, -580);
  const DIRC = V(TEMPLE.x - JSTOP.x, 0, TEMPLE.z - JSTOP.z).normalize();   // from where he stops to the Temple

  // palm branches: a stem with two rows of drooping leaflets, built along +y with the GRIP at the origin
  const palmGeo = (() => { const parts = [], L0 = -.04, L1 = 1.1;   // v4: no stick below the grip
    const stem = new THREE.CylinderGeometry(.01, .017, L1 - L0, 5); stem.translate(0, (L0 + L1) / 2, 0); parts.push([stem, new THREE.Matrix4()]);
    // leaflets: thin blades from the stem, pointing up and out at ≈38° (a feathered V, the two rows folded ±28° round the stem), longest
    // low, shortening to the tip, each bowing outward a little — in silhouette a frond, not a fan of stripes
    for (let i = 0; i < 22; i++) { const y = .04 + i * (L1 - .04) / 22, len = .5 * Math.pow(1 - i / 22, .6) + .08;   // v4: wider, longer leaflets from the grip up
      for (const sd of [-1, 1]) { const g = new THREE.PlaneGeometry(.06, len, 1, 3); g.translate(0, len / 2, 0); const p = g.attributes.position;
        for (let k = 0; k < p.count; k++) { const u = p.getY(k) / len; p.setX(k, p.getX(k) * (1 - u * .8) + u * u * .05 * len); }
        const m = new THREE.Matrix4().makeTranslation(0, y, 0).multiply(new THREE.Matrix4().makeRotationY(sd * .75)).multiply(new THREE.Matrix4().makeRotationZ(-sd * .6));
        parts.push([g, m]); } }
    return K.mergeGeometries(parts); })();
  const palmM = rimSun(K.std('#5a6a34', { roughness: .8, side: THREE.DoubleSide }), 'palm', 1.4);

  // ---------------------------------------------------------------- the crowd on the road (S1, S2, S3; far down the road in S5/S6)
  // every walker: s(τ) = s0 + V·(τ − T0) along the road, lateral u; τ = the crowd's clock (slows to 0.3× at N134); one speed for all (planted feet)
  const CROWD = [], CV = 1.35;   // test cut: a brisk procession, so the river visibly flows on past his still shadow
  let T = null;
  { const r = rng(4101), lanes = [-2.3, -.4, 3.6];   // v4: a long thin line of separate walkers
    // the crowd stretches from 150 m behind his stop point to 70 m ahead (in s at the block's start)
    // shadow-has-caster: every walker is SEEN now, so the tail starts 22 m behind his stop (none near the lens where the crane lands)
    for (let s = S_STOP - 22; s < S_STOP + 75; ) { const core = s > S_STOP - 48 && s < S_STOP + 40; s += 3.6 + r() * 2.4;
     for (const u0 of lanes) {
      if (r() < .3) continue;
      const u = u0 + (r() - .5) * .45, rel = s - (S_STOP - 7.5);           // relative to his own s at the block start (he is ≈7.5 m before his stop)
      if (Math.abs(u - J_U) < 1.5 && rel < 4 && rel > -46) continue;   // test cut: room round him — his small still figure reads on its own   // the lane behind him stays clear (the long lens sees him through it)
      if (Math.abs(u - J_U) < .8 && rel > -1.2 && rel < 1.6) continue;
      const kk = r(), g = kk < .12 ? mkChild(r) : mkMan(r, { head: 'cloth' }); S.add(g);
      const U = g.userData, child = U.kind === 'child', Tg = child ? .78 + r() * .1 : 1.05 + r() * .14;
      U.s0 = s; U.u = u; U.Tg = Tg; U.L = CV * Tg / 2; U.ph = r(); U.gp = r() * Tg;
      const a = r(); U.act = child ? (a < .35 ? 'palm' : 'walk') : U.kind === 'woman' ? (a < .3 ? 'palm' : a < .4 ? 'cheer' : 'walk') : (a < .35 ? 'palm' : a < .5 ? 'cheer' : 'walk');
      U.wph = r() * 6.283; U.wT = 1.15 + r() * .35; U.wA = .12 + r() * .07;
      if (U.act === 'palm') { const pm = new THREE.Mesh(palmGeo, palmM); pm.castShadow = true; pm.scale.setScalar(child ? .7 : 1); S.add(pm); U.palm = pm; U.side = r() < .75 ? 1 : 0; }
      CROWD.push(g); } } }
  // people standing on the slope beside the road, cheering as it passes (they do not walk)
  const SIDE = [];
  { const r = rng(5150);
    for (let i = 0; i < 46; i++) { const s = S_STOP - 120 + r() * 170, sd = r() < .5 ? -1 : 1, u = sd * (4.2 + r() * 4.5), p = posOn(s, u);
      const kk = r(), g = kk < .15 ? mkChild(r) : mkMan(r, { head: 'cloth' }); S.add(g);
      g.position.set(p.x, p.y, p.z); g.rotation.y = face(-p.tz * -sd, p.tx * -sd) + (r() - .5) * .8;   // facing the road
      const U = g.userData; U.sRoad = s; U.ph = r(); U.act = r() < .55 ? 'palm' : 'cheer'; U.wph = r() * 6.283; U.wT = 1.1 + r() * .4; U.wA = .12 + r() * .08;
      if (U.act === 'palm') { const pm = new THREE.Mesh(palmGeo, palmM); pm.castShadow = true; pm.scale.setScalar(U.kind === 'child' ? .7 : 1); S.add(pm); U.palm = pm; U.side = 1; }
      SIDE.push(g); } }
  // cloaks spread on the road (Luke 19:36) — flat cloths laid on the ground, following it
  const CLOAKS = [];
  { const r = rng(6006), cols = ['#8e3b2e', '#3b4f6b', '#a58f6f', '#b7893f', '#8e3b2e', '#a58f6f'];
    for (let i = 0; i < 30; i++) { const s = S_STOP - 60 + r() * 90, u = (r() - .5) * 4.2, c = posOn(s, u), a = r() * 6.283, w = 1.3 + r() * .5, d = .9 + r() * .4;
      const g = new THREE.PlaneGeometry(w, d, 8, 6); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const lx = p.getX(k), lz = p.getZ(k), x = c.x + lx * Math.cos(a) - lz * Math.sin(a), z = c.z + lx * Math.sin(a) + lz * Math.cos(a);
        p.setXYZ(k, x, hT(x, z) + .025 + .025 * Math.sin(lx * 7 + i) * Math.sin(lz * 5 + i), z); }
      g.computeVertexNormals(); const m = new THREE.Mesh(g, K.std(cols[i % cols.length], { roughness: .95, side: THREE.DoubleSide })); m.receiveShadow = true; S.add(m); CLOAKS.push(m); } }

  // the crowd's clock: 1× until the drain, then down to 0.3× (an integral of a smoothstep — no step in speed); after S3 it stays 0.3×
  const crowdTau = t => t;   // test brief §B: the others flow on at one pace while his shadow stops
  function poseWave(g, t, tc, w, extra = {}) {   // a walking/standing figure with its arms: a palm waved high, or both hands up
    const U = g.userData, s = U.s, act = U.act, ph = tc * 6.283 / U.wT + U.wph;
    const P0 = { ...w, ...extra };
    if (act === 'palm') { const sd = U.side ? 1 : -1, i = U.side ? 1 : 0, lat = U.wA * Math.sin(ph);
      const hand = V(sd * (.42 * s + .7 * lat), (1.44 + .04 * Math.sin(ph * 2 + 1)) * s, -.36 * s), hands = [null, null]; hands[i] = hand; P0.hands = hands;
      P0.head = [.06 + .03 * Math.sin(ph * .5), 0]; }
    else if (act === 'cheer') { const k = .5 + .5 * Math.sin(ph * .5);
      P0.hands = [V(-.42 * s, (1.48 + .08 * k) * s, -.3 * s), V(.42 * s, (1.48 + .08 * (1 - k)) * s, -.3 * s)]; P0.head = [.12, 0]; }
    P.pose(g, P0);
    if (U.palm) { g.updateMatrix(); const i = U.side ? 1 : 0, hw = P.handAt(g, i).applyMatrix4(g.matrix);
      const tilt = .42 * Math.sin(ph - .55) + (U.side ? -.12 : .12), d = V(Math.sin(tilt), Math.cos(tilt), -.22).normalize().applyAxisAngle(V(0, 1, 0), g.rotation.y);
      U.palm.position.copy(hw); U.palm.quaternion.setFromUnitVectors(V(0, 1, 0), d); }
  }
  // offset: seconds added to the crowd's clock (later shots: they have gone on down the road); sMin: nobody shown behind this arclength
  function crowdAt(t, offset = 0, sMin = -1e9, sMax = 1e9) {
    const tc = crowdTau(t) + offset;
    for (const g of CROWD) { const U = g.userData, s = U.s0 + CV * (tc - T.t0);
      const show = s < ROADLEN - 2 && s > sMin && s < sMax; g.visible = show; if (U.palm) U.palm.visible = show; if (!show) continue;
      const p = posOn(s, U.u); g.position.set(p.x, p.y, p.z); g.rotation.y = face(p.tx, p.tz);
      const w = P.walk(g, tc + U.gp + 50, 0, { T: U.Tg, L: U.L });
      poseWave(g, t, tc, w); }
    for (const g of SIDE) { const U = g.userData; if (!g.visible) continue; poseWave(g, t, tc, P.idle(tc, U.ph, { s: U.s })); }
  }
  const setVis = (arr, v) => { for (const g of arr) { g.visible = v; if (g.userData.palm) g.userData.palm.visible = v; if (g.userData.obj) g.userData.obj.visible = v; if (g.userData.stool) g.userData.stool.visible = v; } };

  // ---------------------------------------------------------------- HIM: walks, slows over two steps, stops (famTau: the walk ends on a completed step)
  function jClock(t) { const tStop = T.jStop, dec = T.jDec, tD = tStop - dec, half = JTg / 2;
    const nh = Math.ceil((tD - (T.t0 - 6) + dec / 2) / half), total = nh * half, tRef = tD - (total - dec / 2);
    let tau; if (t < tD) tau = t - tRef; else if (t < tStop) { const u = (t - tD) / dec; tau = (total - dec / 2) + dec * (u - rampI(u)); } else tau = total;
    return { tau, total, nh, stopped: t >= tStop }; }
  const JTW = .92, JVW = 2.1;   // v11: N137 — a brisk, purposeful walk down the road (2.1 m/s, 0.97 m steps) so he visibly goes away from the lens
  function jPose(t, shot) {
    const s = J.userData.s;
    if (shot === 'J7') {   // he sets off down the road toward the gate: the gait eases in over 1.2 s (a time-warp), then walks on (feet planted: L = v·T/2)
      const a = T.walk6, e = 1.2, u = (t - a) / e, tau = t <= a ? 0 : u < 1 ? e * rampI(u) : e * .5 + (t - a - e), L = JVW * JTW / 2;
      const dist = tau / (JTW / 2) * L, p = posOn(S_STOP + dist, J_U); J.position.set(p.x, p.y, p.z); J.rotation.y = face(p.tx, p.tz);
      const w = P.walk(J, tau, 0, { T: JTW, L }), k = ss(a, a + 1.4, t);
      const id = P.idle(t, .3, { s });
      const k0 = 1 - ss(a, a + 1.6, t);   // v8: blend out of his standing pose (head bowed −.75, lean −.39, shoulders dropped)
      P.pose(J, { ...(tau > 0 ? w : { ...id, feet: [{ u: L / 2, lift: 0 }, { u: -L / 2, lift: 0 }] }), head: [lerp(-.75, -.1, ss(a, a + 2.5, t)), 0], lean: (tau > 0 ? w.lean : 0) * (1 - k0) - .39 * k0, bob: (tau > 0 && w.bob !== undefined ? w.bob * (1 - k0) : 0) - .1 * s * k0, swing: tau > 0 ? w.swing.map(v => v * .8 * (1 - k0) + .04 * k0) : [.04, .04], breath: P.breath(t, .3) });
      return; }
    const c = jClock(t), dist = c.tau / (JTg / 2) * JL, sNow = S_STOP - (c.total / (JTg / 2) * JL - dist), p = posOn(sNow, J_U);
    J.position.set(p.x, p.y, p.z);
    // he turns from the road's line to face the city squarely as he slows (yaw eased; back to the camera — never a profile)
    const yRoad = face(p.tx, p.tz), yCity = face(DIRC.x, DIRC.z), ky = ss(T.jStop - T.jDec, T.jStop + .4, t); J.rotation.y = yRoad + Math.atan2(Math.sin(yCity - yRoad), Math.cos(yCity - yRoad)) * ky;
    const bow = ss(T.bow[0], T.bow[1], t), dp = T.drop, inh = ss(dp - .7, dp - .1, t) * (1 - ss(dp - .1, dp + .9, t)), drop = ss(dp - .05, dp + .95, t);
    if (!c.stopped) { const w = P.walk(J, c.tau, 0, { T: JTg, L: JL }); P.pose(J, { ...w, head: [-.03, 0], breath: P.breath(t, .3), swing: w.swing.map(v => v * .7) }); return; }
    const n = c.nh, odd = n % 2 === 1, k = clamp((t - T.jStop) / .9), id = P.idle(t, .3, { s });
    const stance = odd ? [{ u: -JL / 2, lift: 0 }, { u: JL / 2, lift: 0 }] : [{ u: JL / 2, lift: 0 }, { u: -JL / 2, lift: 0 }];
    P.pose(J, { feet: stance, bob: lerp(-.02 * s, -.006, ss(0, 1, k)) - .1 * s * drop, lean: lerp(-.06, -.03, k) - .24 * bow - .12 * drop, side: 0, twist: 0,
      breath: lerp(.5 + .5 * Math.sin(t * 1.45 + 1.9), 1, inh) * (1 - drop) + .05 * drop, head: [-.03 - .72 * bow, 0], swing: [.02 * (1 - k) + .04 * drop, -.02 * (1 - k) + .04 * drop], abd: [.05, .05] });
  }
  // ---------------------------------------------------------------- particles: dust from the feet (S1/S2), motes in the sun, smoke from the altar and the houses, lamps
  // smoke: soft sprites whose whole life is a function of t (seeded) — a steady emission, nothing per frame random
  const SMK = []; { const r = rng(909);
    const add = (x, y, z, n, rise, spread, k) => { for (let i = 0; i < n; i++) SMK.push({ x, y, z, ph: i / n + r() * .02, life: 9 + r() * 5, rise: rise * (.8 + r() * .4), spread, k, sd: r() * 6.283, a: .07 + r() * .07 }); };
    // v11: cooking smoke from roofs across the near half of the city (the telephoto of N135b sees them), spread apart
    const pick = []; for (const h of HOUSES) { if (h.z > -472 || h.z < -800 || h.x < -380 || h.x > 200 || r() > .14) continue; if (pick.every(q => Math.hypot(q.x - h.x, q.z - h.z) > 30)) pick.push(h); if (pick.length >= 34) break; }
    for (const h of pick) add(h.x, h.top + .5, h.z, 30, 2.3, 3.2, 1.5); }
  let SMKK = 1;
  const NS = SMK.length, smkPos = new Float32Array(NS * 3), smkSz = new Float32Array(NS), smkA = new Float32Array(NS);
  const smkU = { uPx: { value: 1000 }, uC: { value: col('#d8c4b0', 1) } };
  const smoke = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(smkPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(smkSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(smkA, 1));
    const m = new THREE.ShaderMaterial({ uniforms: smkU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA; uniform float uPx; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 400.); vA = aA * smoothstep(1., 5., gl_PointSize); }`,
      fragmentShader: `uniform vec3 uC; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c, c) * 8.) - .03; if (a <= 0.) discard; gl_FragColor = vec4(uC, a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; S.add(p); return p; })();
  let smkAlive = 0;
  function smokeAt(t) { smkAlive = 0;   // v11: thin columns that lean downwind (right) and thin out high up
    SMK.forEach((q, i) => { const L = q.life, age = ((t / L + q.ph) % 1) * L, k = age / L, wind = V(-.35, 0, -.6);
      const lean = age * age * .07 * q.k, y = q.y + q.rise * age * (1 - .25 * k), dx = RIGHT.x * lean + wind.x * age * age * .02 * q.k + Math.sin(q.sd + age * .4) * .5 * k * q.k, dz = RIGHT.z * lean + wind.z * age * age * .02 * q.k + Math.cos(q.sd + age * .3) * .5 * k * q.k;
      smkPos[i * 3] = q.x + dx; smkPos[i * 3 + 1] = y; smkPos[i * 3 + 2] = q.z + dz; smkSz[i] = (1.2 + q.spread * k) * q.k; smkA[i] = SMKK * q.a * 1.5 * ss(0, .08, k) * (1 - ss(.55, 1, k)); if (smkA[i] > .01) smkAlive++; });
    const g = smoke.geometry; g.attributes.position.needsUpdate = true; g.attributes.aSz.needsUpdate = true; g.attributes.aA.needsUpdate = true; }
  // dust kicked up by the procession's feet: born along the crowd (each particle's whole life from t), lit warm in the low sun
  const ND = 220, dPos = new Float32Array(ND * 3), dSz = new Float32Array(ND), dA = new Float32Array(ND), DSEED = [];
  { const r = rng(4040); for (let i = 0; i < ND; i++) DSEED.push({ s: -150 + r() * 220, u: (r() - .5) * 5.4, life: 2.6 + r() * 2.4, ph: r(), up: .2 + r() * .45, drift: .2 + r() * .4, s0: .35 + r() * .5, a: .03 + r() * .05 }); }
  const dustU = { uPx: { value: 1000 } };
  const dust = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(dSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(dA, 1));
    const m = new THREE.ShaderMaterial({ uniforms: dustU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA; uniform float uPx; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 480.); vA = aA * smoothstep(1., 6., gl_PointSize); }`,
      fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c, c) * 9.) - .02; if (a <= 0.) discard; gl_FragColor = vec4(vec3(.9, .68, .46), a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; S.add(p); return p; })();
  let dustAlive = 0;
  function dustAt(t) { const tc = crowdTau(t); dustAlive = 0;
    DSEED.forEach((q, i) => { const L = q.life, tb = Math.floor((tc + q.ph * L) / L) * L - q.ph * L, age = tc - tb, k = age / L;
      const p = posOn(S_STOP + q.s + CV * (tb - T.t0) * .0, q.u);   // born where the feet are (the crowd fills this stretch through the block)
      dPos[i * 3] = p.x + q.drift * age * .5; dPos[i * 3 + 1] = p.y + .05 + q.up * (1 - Math.exp(-age * .8)) * 1.6; dPos[i * 3 + 2] = p.z - q.drift * age * .3;
      dSz[i] = q.s0 + 1.6 * k; dA[i] = q.a * ss(0, .25, k) * (1 - ss(.45, 1, k)); if (dA[i] > .01) dustAlive++; });
    const g = dust.geometry; g.attributes.position.needsUpdate = true; g.attributes.aSz.needsUpdate = true; g.attributes.aA.needsUpdate = true; }
  // the city's lamps (S6): small warm points in windows and on the roofs, lighting one after another as the light goes; two at the gate
  const LAMPS = []; { const r = rng(3131); for (const h of HOUSES) { if (r() > .05) continue; LAMPS.push({ p: V(h.x + (r() - .5) * h.w * .5, h.top - 1.6 - r() * 1.5, h.z + h.d / 2 + .05), k: .6 + r() * .6, t: r(), rank: 0 }); }
    { const ord = LAMPS.map((L, i) => [L.p.z > -1000 && Math.abs(L.p.x - 20) < 330 ? r() : 2 + r(), i]).sort((a, b) => a[0] - b[0]); ord.forEach(([, i], n) => { LAMPS[i].rank = n < 32 ? n : 1e9; }); }
    for (const sd of [-1]) LAMPS.push({ p: V(GATE.x + sd * 7.5, hT(GATE.x, GATE.z) + 5.0, GATE.z + 5.6), k: 1, t: 0, gate: true, sd }); }
  const J4L = LAMPS.map((L, i) => [L, i]).filter(([L]) => !L.gate && L.p.x > -150 && L.p.x < 200 && L.p.z < -470 && L.p.z > -820).slice(0, 4).map(([, i]) => i);
  const lampPos = new Float32Array(LAMPS.length * 3), lampA = new Float32Array(LAMPS.length), lampS = new Float32Array(LAMPS.length);
  LAMPS.forEach((L, i) => { lampPos.set([L.p.x, L.p.y, L.p.z], i * 3); lampS[i] = L.gate ? 5.5 : 4.6; });   // v8: the old 2–3 px window lights did not read on a phone
  const lampU = { uPx: { value: 1000 } };
  const lamps = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(lampPos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(lampA, 1)); g.setAttribute('aSz', new THREE.BufferAttribute(lampS, 1));
    const m = new THREE.ShaderMaterial({ uniforms: lampU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aA, aSz; uniform float uPx; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 4., 64.); vA = aA; }`,
      fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float r2 = dot(c, c), a = exp(-r2 * 26.) + .32 * exp(-r2 * 7.); gl_FragColor = vec4(mix(vec3(1., .5, .2), vec3(1., .8, .5), exp(-r2 * 90.)) * 3.2, a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; S.add(p); return p; })();
  const gateLamps = LAMPS.filter(L => L.gate).map(L => film.lamp(L.p, '#ffb060', { power: 0, size: 3, fog: 1 }));
  // motes in the low sun near the camera (crowd-evening3d.js dust, copied; tens, depth-faded)
  const moteU = { uT: { value: 0 }, uA: { value: 1 }, uPx: { value: H / 1920 }, uC: { value: V() } };
  { const n = 90, Rr = rng(57), p = new Float32Array(n * 3), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = (Rr() - .5) * 10; p[i * 3 + 1] = Rr() * 4; p[i * 3 + 2] = -Rr() * 16; sd[i] = Rr(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sd, 1));
    const m = new THREE.ShaderMaterial({ uniforms: moteU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aS; uniform float uT, uPx; uniform vec3 uC; varying float vA;
        void main(){ vec3 q = position + uC; q.y += mod(uT * (.05 + .06 * aS) + aS * 4., 4.) - 2. * aS; q.x += sin(uT * .4 + aS * 30.) * .3; q.z += cos(uT * .3 + aS * 17.) * .3;
          vec4 mv = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv; float d = -mv.z;
          gl_PointSize = clamp(uPx * (2. + 4. * aS) * 12. / d, 1., 12.); vA = clamp(1.2 - d / 16., 0., 1.) * (.4 + .6 * aS); }`,
      fragmentShader: `uniform float uA; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c, c) * 14.); gl_FragColor = vec4(vec3(1., .82, .58) * 1.4, a * vA * uA); }` });
    var motes = new THREE.Points(g, m); motes.frustumCulled = false; S.add(motes); }

  // ---------------------------------------------------------------- swifts over the city at dusk (S3–S5): small dark V's circling, wings beating — pure in t
  const BIRDS = []; { const r = rng(6161), bm = new THREE.MeshBasicMaterial({ color: '#2a2026', side: THREE.DoubleSide });
    for (let i = 0; i < 16; i++) { const g = new THREE.Group(), wing = sd => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(sd * .55, .06); sh.lineTo(sd * .5, -.05); sh.lineTo(0, -.08); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), bm); g.add(m); return m; };
      const w0 = wing(1), w1 = wing(-1); g.userData = { w0, w1, r: 40 + r() * 90, h: 38 + r() * 40, w: (.25 + r() * .2) * (r() < .5 ? 1 : -1), ph: r() * 6.283, fl: 7 + r() * 3, cx: TEMPLE.x - 60 + r() * 120, cz: TEMPLE.z - 40 + r() * 80 };
      g.scale.setScalar(2.4); S.add(g); BIRDS.push(g); } }
  function birdsAt(t, on, C = null, sc = 2.4) { for (const g of BIRDS) { g.visible = on; if (!on) continue; g.scale.setScalar(sc); const U = g.userData, a = U.ph + U.w * t, cx = C ? C.x + (U.cx - TEMPLE.x) * .6 : U.cx, cz = C ? C.z + (U.cz - TEMPLE.z) * .6 : U.cz, cy = C ? C.y + (U.h - 58) * .5 : U.h;
      g.position.set(cx + Math.cos(a) * U.r * (C ? .55 : 1), cy + 6 * Math.sin(t * .4 + U.ph), cz + Math.sin(a) * U.r * (C ? .55 : 1)); g.rotation.set(0, -a + (U.w > 0 ? 0 : Math.PI), 0);
      const f = Math.sin(t * U.fl + U.ph) * .6; U.w0.rotation.z = f; U.w1.rotation.z = -f; } }

  S.traverse(o => { if (o.isMesh && o.material !== M.dark) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });

  // ---------------------------------------------------------------- the pastel pass (pastel-children.js, rewritten softer — fixed in the frame)
  // chalk: a soft Kuwahara (R 3) lays the colour in flat dusty patches; coloured shadows (violet-blue, never grey) and cream lights; the paper's
  // tooth shows only where the pigment is thin (the darks). No directional strokes across the frame (they read as rain); a faint low-frequency
  // paper mottle keeps big flat skies from looking digital.
  const FS = (frag, uniforms) => { const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); return { m, sc, u: m.uniforms }; };
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const rtA = new THREE.WebGLRenderTarget(film.w, film.h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const pastelP = FS(`varying vec2 vUv; uniform sampler2D tIn; uniform vec2 px; uniform vec3 paper; uniform float violet, gild;
    ${hashGLSL}
    float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
    void main(){
      const int R = 3; vec3 m[4]; vec3 s2[4]; for (int k = 0; k < 4; k++){ m[k] = vec3(0.); s2[k] = vec3(0.); }
      for (int y = 0; y <= R; y++) for (int x = 0; x <= R; x++){
        vec3 a = texture2D(tIn, vUv + vec2(-x, -y) * px).rgb, b = texture2D(tIn, vUv + vec2(x, -y) * px).rgb, c = texture2D(tIn, vUv + vec2(x, y) * px).rgb, d = texture2D(tIn, vUv + vec2(-x, y) * px).rgb;
        m[0] += a; s2[0] += a * a; m[1] += b; s2[1] += b * b; m[2] += c; s2[2] += c * c; m[3] += d; s2[3] += d * d; }
      float n = float((R + 1) * (R + 1)), best = 1e9; vec3 col = vec3(0.);
      for (int k = 0; k < 4; k++){ vec3 mu = m[k] / n, v = abs(s2[k] / n - mu * mu); float sv = v.r + v.g + v.b; if (sv < best){ best = sv; col = mu; } }
      vec3 src = texture2D(tIn, vUv).rgb; col = mix(col, src, .5);   // keep a little of the drawing's edge (small figures stay legible)
      vec2 p = gl_FragCoord.xy; float l = lum(col);
      float tooth = vn(p * .13) * .55 + vn(p * .31 + 3.) * .3 + vn(p * .06 + 7.) * .15;
      float thin = 1. - smoothstep(.04, .3, l);                          // the pigment is thin in the darks
      float cover = 1.;   // fix 2: no tooth speckle (it read as dither on the robes)
      vec3 g = mix(vec3(l), col, 1.08);
      g = mix(g, g * vec3(.84, .8, 1.08) + vec3(.06, .04, .1), (1. - smoothstep(.1, .5, l)) * (.3 + .35 * violet));   // coloured shadows
      g = mix(g, g * vec3(1.04, 1., .9) + vec3(.03, .02, 0.), smoothstep(.55, .95, l));                                // cream lights
      g = mix(g, g * vec3(1.06, .96, .78), gild);                                                                       // the last light: dark gold
      g *= 1. + (fb(p * .004) - .5) * .05;                                                                              // paper mottle (very low, fixed)
      gl_FragColor = vec4(mix(paper, g, cover), 1.);
    }`, { tIn: { value: null }, px: { value: new THREE.Vector2(1 / film.w, 1 / film.h) }, paper: { value: new THREE.Vector3(.36, .27, .3) }, violet: { value: 0 }, gild: { value: 0 } });
  // v13: the one smoke layer over the whole frame round T.sw (after the pastel pass, so nothing of the world behind it shows through the fog
  // or the blur): billows drifting right on the wind and opening outward (we fly into them); it comes and goes by a threshold on its own
  // billows (lumps thicken, holes open) — never a flat dissolve, never still
  const overP = FS(`varying vec2 vUv; uniform float uA, uT, uAsp; ${hashGLSL}
    void main(){ vec2 p = (vUv - .5) * vec2(uAsp, 1.); float zt = 1. / (1. + .55 * (uT + 1.));   // v14: livelier — faster wind, the billows opening outward faster, the warp churning
      vec2 q = p * 2.6 * zt + vec2(-.85 * uT, -.16 * uT), w = vec2(fb(q * 1.1 + vec2(3.1, uT * .6)), fb(q * 1.1 + vec2(7.7, -uT * .5)));
      float n = fb(q * 1.7 + (w - .5) * 1.6), m = fb(q * 4.3 + w * 2. + 4.);
      float lit = smoothstep(.38, .78, n) * (.5 + .5 * smoothstep(-.55, .55, p.y + (m - .5) * .4));
      vec3 c = mix(vec3(.47, .27, .18), vec3(.66, .4, .26), lit); c = mix(c, vec3(.78, .5, .32), smoothstep(.6, .88, n) * smoothstep(-.2, .5, p.y) * .6); c *= .93 + .14 * m;   // the colours of the near smoke it continues
      float th = mix(.18, .86, 1. - uA), a = smoothstep(th - .07, th + .05, n * .85 + m * .15 + .04);   // v14: a sharp threshold — holes open in the billows (never a flat veil)
      gl_FragColor = vec4(c, a * smoothstep(0., .12, uA)); }`, { uA: { value: 0 }, uT: { value: 0 }, uAsp: { value: W / H } });
  overP.m.transparent = true; overP.m.blending = THREE.NormalBlending;
  // v17 (owner #124): v14's smoke back — overlay, near front and phase-C billows (v15/v16's darker rolling cover read as a dark-red murk mid-change)
  const overK = t => T && T.sw ? ss(T.sw - .34, T.sw - .08, t) * (1 - ss(T.sw - .02, T.sw + .7, t)) : 0;   // v14: whole ≈ 30.6–31.05 s only
  function smokeOver(t) { const k = overK(t); if (k < .001) return; overP.u.uA.value = k; overP.u.uT.value = t - T.sw; const ac = R.autoClear; R.autoClear = false; realSRT(null); R.render(overP.sc, ocam); R.autoClear = ac; }
  const realSRT = R.setRenderTarget.bind(R);
  function renderAll(t) {
    R.setRenderTarget = (tg, ...a) => realSRT(tg === null ? rtA : tg, ...a);
    try { film.render(t); } finally { R.setRenderTarget = realSRT; }
    if (NOPASS) { film.copyLinear(rtA.texture, null); smokeOver(t); return; }
    pastelP.u.tIn.value = rtA.texture; realSRT(null); R.render(pastelP.sc, ocam); smokeOver(t);
  }

  // ---------------------------------------------------------------- the shots: camera, sun, lens, what is seen
  function setCam(pos, look, roll = 0) { cam.position.copy(pos); cam.position.y = Math.max(pos.y, hT(pos.x, pos.z) + .8); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(look); cam.updateMatrixWorld(); }
  function setFov(f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }
  const skyGold = () => { SKY.top.value.copy(col('#5a6a92', .5)); SKY.mid.value.copy(col('#d8a074', .9)); SKY.horizon.value.copy(col('#ffc284', 1.6)); SKY.sunColor.value.copy(col('#fff0cc', 18)); SKY.sunGlow.value.copy(col('#ffb070', 1.5)); SKY.clouds.value = .3; };
  const lamp = { shimmer: 0, god: .4, sunScreen: null };
  const shotOf = t => { let k = 0; for (let i = 1; i < T.cuts.length; i++) if (t >= T.cuts[i]) k = i; return T.names[k]; };
  const STAGE = {};
  const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new Map();
  const mkC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  GU.uShO.value.set(JSTOP.x, JSTOP.z); GU.uShDir.value.set(DIRC.x, DIRC.z);
  // ==== director's approach 1 「그분이 보신 성」 (rounds/r10-pilot/director3-plan.md §A2 + E1; batch3-director.md, owner 2026-11-26) ====
  // People are cast shadows, far backlit silhouettes under 8 % of the frame, or defocused backlit masses — never mid-distance bodies.
  const RIGHT = V(-DIRC.z, 0, DIRC.x);
  const rotY = (v, deg) => v.clone().applyAxisAngle(V(0, 1, 0), deg * D2R);   // + = to the left
  const lookFrom = (pos, dirH, pitchDeg, dist = 400) => pos.clone().add(V(dirH.x * Math.cos(pitchDeg * D2R), Math.sin(pitchDeg * D2R), dirH.z * Math.cos(pitchDeg * D2R)).multiplyScalar(dist));
  const jAlong = () => (J.position.x - JSTOP.x) * DIRC.x + (J.position.z - JSTOP.z) * DIRC.z;   // how far he has walked toward the city
  const setRimJ = k => { for (const m of [jRobe, jCloth]) if (m.userData.rimS) m.userData.rimS.value = 1.15 * k; };
  // crowd: near the lens a body is drawn into the shadow map only (layer 3), far it is a defocused backlit mass (layer 0)
  const meshesOf = g => g.userData.meshes || (g.userData.meshes = (() => { const a = []; g.traverse(o => { if (o.isMesh) a.push(o); }); if (g.userData.palm) a.push(g.userData.palm); return a; })());
  // shadow-only (the pentecost3d method that works, its line 221): an invisible material — no colour, no depth — so the lens sees nothing,
  // while the sun's shadow pass (its own depth material) still draws the body. (three r170 tests the MAIN camera's layers in the shadow pass,
  // so a layer-3 body never reaches the shadow map.)
  const INVIS = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  const shadowOnly = (g, on) => { for (const m of meshesOf(g)) { if (on) { if (m.material !== INVIS) { m.userData.mat0 = m.material; m.material = INVIS; } } else if (m.userData.mat0) { m.material = m.userData.mat0; m.userData.mat0 = null; } } };
  const allFigs = () => [...CROWD, ...SIDE];
  const resetLayers = () => { for (const g of [...allFigs(), J]) if (g.userData.meshes && g.userData.meshes.some(m => m.material === INVIS)) shadowOnly(g, false); };
  const lerp3 = (A, B, k) => A.clone().lerp(B, clamp(k));
  const sunAt = (h, e) => V(h.x * Math.cos(e * D2R), Math.sin(e * D2R), h.z * Math.cos(e * D2R)).normalize();
  const ATM0 = film.atmos.color.clone(), ATMU0 = film.atmos.colorUp.clone();

  // ---------------------------------------------------------------- JA: the procession's head far down the road (4–8 px dots, cheap instances)
  const FAR = (() => { const r = rng(9191), pts = [];
    for (let s = S_STOP + 92; s < ROADLEN - 6; s += .9 + r() * 1.5) for (const u0 of [-2, -.7, .6, 1.9]) { if (r() < .45) continue; pts.push({ s, u: u0 + (r() - .5) * .5, h: 1.55 + r() * .25, ph: r() * 6.283 }); }
    const geo = K.mergeGeometries([[new THREE.CylinderGeometry(.16, .3, .86, 7).translate(0, .43, 0), new THREE.Matrix4()], [new THREE.SphereGeometry(.12, 8, 6), new THREE.Matrix4().makeTranslation(0, .93, 0)]]);
    const m = new THREE.InstancedMesh(geo, K.std('#2a2026', { roughness: 1 }), pts.length); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; S.add(m);
    return { m, pts }; })();
  const m4f = new THREE.Matrix4(), qf = new THREE.Quaternion(), sf = V(), pf = V();
  function farAt(t, on) { FAR.m.visible = on; if (!on) return;
    FAR.pts.forEach((q, i) => { const s = q.s + CV * (t - T.t0); if (s > ROADLEN - 3) { FAR.m.setMatrixAt(i, m4f.makeScale(0, 0, 0)); return; }
      const p = posOn(s, q.u); FAR.m.setMatrixAt(i, m4f.compose(pf.set(p.x, p.y + .035 * Math.abs(Math.sin(t * 5.6 + q.ph)), p.z), qf.identity(), sf.set(1, q.h, 1))); });
    FAR.m.instanceMatrix.needsUpdate = true; }

  // ---------------------------------------------------------------- Q108b: the ruin in the SAME scene graph (same camera, the sun off)
  const TEMPLEPARTS = S.children.slice(CAP.t0, CAP.t1), WALLPARTS = S.children.slice(CAP.w0, CAP.w1), TOWERS = S.children.slice(CAP.a0, CAP.a1), HOUSEM = S.children.slice(CAP.h0, CAP.h1);
  const RUINSET = [], TX = (TMB.x0 + TMB.x1) / 2 + 10;
  { const r = rng(4444);
    for (const o of [...WALLPARTS, ...TOWERS]) { if (!o.isMesh) continue;
      if (o.isInstancedMesh || o.geometry.type !== 'BoxGeometry') { o.userData.rz = { hide: true }; continue; }
      const h = o.geometry.parameters.height; o.userData.rz = { hide: r() < .2, sy: .2 + r() * .45, y0: o.position.y, base: o.position.y - h / 2, h }; }
    const top = TMB.top, sg = new THREE.IcosahedronGeometry(1, 0), n = 340, heap = new THREE.InstancedMesh(sg, M.stone2, n), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = r() * 6.283, rr = Math.sqrt(r()), x = TX + Math.cos(a) * rr * 50, z = -600 + Math.sin(a) * rr * 44, hy = 15 * Math.pow(1 - rr * rr, .8), sz = 2 + r() * 4.5;
      q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)); heap.setMatrixAt(i, mm.compose(V(x, top + hy * (.55 + .45 * r()), z), q, V(sz, sz * (.5 + .4 * r()), sz * (.7 + .5 * r())))); c.setHSL(.08, .04, .14 + r() * .12); heap.setColorAt(i, c); }
    heap.castShadow = heap.receiveShadow = true; S.add(heap); RUINSET.push(heap);
    for (const [dx, h, w] of [[-19, 24, 7], [-5, 10, 9], [16, 17, 6], [27, 7, 5]]) RUINSET.push(box(w, h, 9, TX + dx, -575, M.stone, { y: top + 4 }));   // three jagged stubs of the porch
    const hs = HOUSES.filter((h, i) => i % 3 === 0), stub = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.house2, hs.length);
    hs.forEach((h, i) => { const ht = .6 + r() * r() * 4.5, y = hT(h.x, h.z) - 1.2; q.setFromEuler(new THREE.Euler((r() - .5) * .3, r() * 3, (r() - .5) * .3)); stub.setMatrixAt(i, mm.compose(V(h.x + (r() - .5) * 4, y + ht / 2, h.z + (r() - .5) * 4), q, V(h.w * (.4 + .5 * r()), ht, h.d * (.4 + .5 * r())))); });
    { const cc = new THREE.Color(); for (let i = 0; i < hs.length; i++) { cc.setHSL(.07, .05, .18 + r() * .22); stub.setColorAt(i, cc); } }
    stub.castShadow = stub.receiveShadow = true; stub.userData.house = true; S.add(stub); RUINSET.push(stub);
    RUINSET.forEach(o => { o.visible = false; }); }
  const FARZ = -740, farHid = [];
  for (const o of HOUSEM) if (o.isInstancedMesh) { const a0 = o.instanceMatrix.array.slice(), a1 = a0.slice(); for (let i = 0; i < o.count; i++) if (a0[i * 16 + 14] < FARZ) for (let k = 0; k < 16; k++) a1[i * 16 + k] = 0; farHid.push({ o, a0, a1 }); }
  const farMesh = [...WALLPARTS, ...TOWERS].filter(o => o.isMesh && !o.isInstancedMesh && o.position.z < FARZ - 10);
  let farOn = null;
  function setFarCity(hide) { if (hide === farOn) return; farOn = hide; for (const f of farHid) { f.o.instanceMatrix.array.set(hide ? f.a1 : f.a0); f.o.instanceMatrix.needsUpdate = true; } for (const o of farMesh) o.visible = !hide; }
  let ruinOn = null;
  function setRuin(on) { if (on === ruinOn) return; ruinOn = on;
    for (const o of TEMPLEPARTS) o.visible = !on; for (const o of HOUSEM) o.visible = !on; for (const o of RUINSET) o.visible = on;
    for (const o of [...WALLPARTS, ...TOWERS]) { const z = o.userData.rz; if (!z) continue; if (z.hide) { o.visible = !on; continue; }
      o.scale.y = on ? z.sy : 1; o.position.y = on ? z.base + z.h * z.sy / 2 : z.y0; } }
  // three smoke columns over the ruin (dark, rising, leaning with the wind), each lit low from behind by its embers
  const RSRC = [V(TX - 6, TMB.top + 9, -596), V(TX - 46, TMB.top + 3.5, -632), V(TX + 38, TMB.top + 3.5, -652)];   // v5: every column rises from a fire on the rubble
  { const r = rng(5151), sg = new THREE.IcosahedronGeometry(1, 0), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (const b of RSRC.slice(1)) { const n = 70, hp = new THREE.InstancedMesh(sg, M.stone2, n);
      for (let i = 0; i < n; i++) { const a = r() * 6.283, rr = Math.sqrt(r()), sz = 1.2 + r() * 2.8; q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3));
        hp.setMatrixAt(i, mm.compose(V(b.x + Math.cos(a) * rr * 16, TMB.top + 5 * Math.pow(1 - rr * rr, .8) * (.5 + .5 * r()), b.z + Math.sin(a) * rr * 14), q, V(sz, sz * .6, sz))); c.setHSL(.08, .04, .13 + r() * .12); hp.setColorAt(i, c); }
      hp.castShadow = hp.receiveShadow = true; hp.visible = false; S.add(hp); RUINSET.push(hp); } }
  // the ruin's own light (the sun is off): a soft overcast key from high in the west that gives the stones their form, no shadows
  const ashL = new THREE.DirectionalLight(col('#c4c8cc'), 0); ashL.position.set(-120, 330, -1250); ashL.target.position.set(TX, TMB.top, -600); S.add(ashL, ashL.target);
  // a pale shaft of light through a break in the low cloud, between the smoke columns, falling on the heap
  const shaft = (() => { const g = new THREE.CylinderGeometry(7, 30, 190, 32, 1, true); g.translate(0, 95, 0);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } },
      vertexShader: 'varying float vY; varying vec3 vN, vV; void main(){ vY = position.y / 190.; vec4 mv = modelViewMatrix * vec4(position, 1.); vV = normalize(-mv.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uA; varying float vY; varying vec3 vN, vV; void main(){ float e = pow(abs(dot(vN, vV)), 2.); float f = smoothstep(0., .25, vY) * (1. - smoothstep(.55, 1., vY)) + .35 * (1. - smoothstep(0., .2, vY)); gl_FragColor = vec4(vec3(.86, .88, .9), uA * e * f); }' });
    const o = new THREE.Mesh(g, m); o.position.set(TX + 12, TMB.top + 2, -606); o.rotation.set(.18, 0, -.22); o.visible = false; S.add(o); return o; })();
  // ash falling slowly past the lens (in the ruin only)
  const ashU = { uT: { value: 0 }, uC: { value: V() }, uPx: { value: H / 1920 }, uFade: { value: 1 } };
  const ashPts = (() => { const n = 260, Rr = rng(77), pp = new Float32Array(n * 3), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) { pp[i * 3] = (Rr() - .5) * 26; pp[i * 3 + 1] = Rr() * 18; pp[i * 3 + 2] = -4 - Rr() * 34; sd[i] = Rr(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sd, 1));
    const m = new THREE.ShaderMaterial({ uniforms: ashU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aS; uniform float uT, uPx; uniform vec3 uC; varying float vA;
        void main(){ vec3 q = position; q.y = mod(q.y - uT * (.45 + .5 * aS), 18.) - 6.; q.x += sin(uT * (.5 + aS) + aS * 40.) * .8 + mod(uT * .25, 10.); q.z += cos(uT * .4 + aS * 17.) * .5;
          vec4 mv = viewMatrix * vec4(q + uC, 1.); gl_Position = projectionMatrix * mv; float d = -mv.z; gl_PointSize = clamp(uPx * (3. + 5. * aS) * 14. / d, 1.5, 9.); vA = clamp(1.3 - d / 40., 0., 1.) * (.45 + .5 * aS); }`,
      fragmentShader: `uniform float uFade; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c, c) * 10.); gl_FragColor = vec4(vec3(.82, .8, .78), a * vA * .8 * uFade); }` });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.visible = false; S.add(o); return o; })();
  const NRS = 3 * 64, rsPos = new Float32Array(NRS * 3), rsSz = new Float32Array(NRS), rsA = new Float32Array(NRS);
  const rsU = { uPx: { value: 1000 }, uC: { value: col('#262220', 1) }, uE: { value: col('#a0502a', 1) } };
  const ruinSmoke = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(rsPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(rsSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(rsA, 1));
    const m = new THREE.ShaderMaterial({ uniforms: rsU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA; uniform float uPx; varying float vA, vK; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 1000.); vA = abs(aA); vK = aA < 0. ? 1. : 0.; }`,
      fragmentShader: `uniform vec3 uC, uE; varying float vA, vK; void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c, c) * 7.) - .03; if (a <= 0.) discard; gl_FragColor = vec4(mix(uC, uE, vK * (.6 + .4 * smoothstep(.1, -.4, c.y))), a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; S.add(p); return p; })();
  function ruinSmokeAt(t) {
    RSRC.forEach((b, k) => { for (let i = 0; i < 64; i++) { const j = k * 64 + i, L = 14, age = ((t / L + i / 64 + k * .31) % 1) * L, kk = age / L, ember = i % 13 === 0;
      const lean = age * age * (.2 + .06 * Math.sin(t * .45 + k * 2)) * (1 + .3 * k);
      rsPos[j * 3] = b.x + RIGHT.x * lean + Math.sin(i * 2.1 + age * .7 + t * .3) * 6 * kk; rsPos[j * 3 + 1] = b.y + 10 * age * (1 - .25 * kk); rsPos[j * 3 + 2] = b.z + RIGHT.z * lean;
      rsSz[j] = (ember ? 13 : 9 + 30 * kk) * (k ? .8 : 1); rsA[j] = ember ? -(.6 * (1 - ss(0, .1, kk)) * (.6 + .4 * Math.sin(t * 13 + i * 2.7) * Math.sin(t * 7.3 + i))) : .55 * ss(0, .04, kk) * (1 - ss(.15, .95, kk)); } });
    const g = ruinSmoke.geometry; g.attributes.position.needsUpdate = true; g.attributes.aSz.needsUpdate = true; g.attributes.aA.needsUpdate = true; }
  function ashSky() { SKY.top.value.copy(col('#b4b6b8', 2.1)); SKY.mid.value.copy(col('#cfd0d0', 2.5)); SKY.horizon.value.copy(col('#dcdcda', 2.7)); SKY.sunColor.value.setRGB(0, 0, 0); SKY.sunGlow.value.setRGB(0, 0, 0);
    SKY.clouds.value = .5; SKY.cloudColor.value.copy(col('#d0d0ce', 1.6)); SKY.cloudShade.value.copy(col('#8a8c8e', 1.1)); }

  // ---------------------------------------------------------------- J6: the Mount's summit east of the camera — a shadow-only ridge (layer 3)
  const RIDGE = { z: 420, y: 112 };
  const ridgeY = x => RIDGE.y + 13 * noise1(x * .005, 5) + 6 * noise1(x * .021, 9);
  const ridge = (() => { const g = new THREE.PlaneGeometry(2800, 240, 280, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) - 400; p.setX(i, x); p.setY(i, p.getY(i) > 0 ? ridgeY(x) : -130); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, INVIS); m.position.z = RIDGE.z; m.castShadow = true; m.visible = false; S.add(m); return m; })();
  // where the shadow edge is (k 0 → 1): the near slope → the Kidron's floor → the wall's foot → its top → the roofs → the Temple's gold → over
  const EDGE = [[0, 18, null], [.06, -330, -70], [.28, -452, -32], [.42, -452, -14], [.68, -540, -4], [.9, -575, TMB.top + 54], [1, -575, TMB.top + 80]];
  const H6 = V(-.44, 0, .9).normalize();   // the sun's bearing: east-south-east, behind the camera's left shoulder
  function sunElev6(k) { let i = 1; while (i < EDGE.length - 1 && EDGE[i][0] < k) i++; const [ka, za, ya0] = EDGE[i - 1], [kb, zb, yb0] = EDGE[i], u = clamp((k - ka) / (kb - ka));
    const ya = ya0 ?? hT(J6P.x, za), yb = yb0 ?? hT(J6P.x, zb), z = lerp(za, zb, u), y = lerp(ya, yb, u);
    return Math.atan((RIDGE.y - y) * H6.z / (RIDGE.z - z)) / D2R; }
  const J6P = (() => { const p = V(25, 0, 35); p.y = hT(p.x, p.z) + 26; return p; })();

  // ---------------------------------------------------------------- the shots
  // JA · 「그림자의 강」 (N133 → N134b): only shadows. Every walker near and mid is drawn into the shadow map alone; the head of the procession
  //      far down the road is dots. The camera starts 30 m over the road looking down into the river of shadows (streaming back toward the
  //      lens from the low sun over the city) and cranes down along it to 1 m, slower than the walkers so the river keeps flowing away
  //      toward the city. His lane is clear behind him: his shadow is the one in the middle, and on 「그런데」 it stops.
  const DBG = QS.get('dbg') || '';
  const JA = { s0: S_STOP - 78, s1: S_STOP - 50 };
  STAGE.JA = t => {
    const [a, b] = T.crane, u = clamp((t - a) / (b - a)), e = sine(u), after = Math.max(0, t - b);
    jPose(t, 'JA'); crowdAt(t); setVis(SIDE, false); J.visible = true;
    farAt(t, true);
    // on the line from the Temple back through his stop (the road runs along it here): from 80 m back and 30 m up, looking down at the
    // procession round his stop, craning down to 50 m back and 4 m up — the walkers and the shadows at their feet always in frame
    // v4: a three-quarter view from the right of the road, low — the line of walkers runs diagonally across the frame, each one apart
    const k = .45 * u + .55 * e, pos = V(JSTOP.x, 0, JSTOP.z).addScaledVector(DIRC, -lerp(90, 52, k)).addScaledVector(RIGHT, lerp(12, 21, e)); pos.y = hT(pos.x, pos.z) + lerp(16, 7.5, e) + .12 * after;
    const aim = V(JSTOP.x, JSTOP.y, JSTOP.z).addScaledVector(DIRC, lerp(-14, 16, e)), hd = V(aim.x - pos.x, 0, aim.z - pos.z), p0 = Math.atan2(aim.y - pos.y, hd.length()) / D2R;
    const look = lookFrom(pos, hd.normalize(), lerp(p0, -6.0, e)); setFov(lerp(40, 26, e)); setCam(pos, look);
    const f = pos.clone().addScaledVector(DIRC, lerp(50, 60, e)); f.y = hT(f.x, f.z);
    setSun(sunAt(rotY(DIRC, 12), 5.2), 5.2, f, 80, 5.2);   // v4: the sun in frame (top right of the three-quarter view); each shadow streams from its feet toward the lens   // a little off the road line: each shadow lies beside its walker, joined at the feet
    SKY.sunColor.value.copy(col('#fff0cc', 16)); SKY.sunGlow.value.copy(col('#ffb070', 2.2)); hemi.intensity = .045; film.bloomCfg.strength = .2;
    film.dofCfg.focus = Math.max(8, pos.distanceTo(J.position)); film.dofCfg.aperture = .6;
    film.atmos.density = .0015; film.look.exposure = 1.0; film.look.contrast = 1.22; lamp.shimmer = .3 * e; lamp.god = .45;
    moteU.uA.value = 0;
    RIMU.uRimC.value.copy(col('#ffd58a', 2.4)); JRIM.uY0.value = J.position.y + 1.36; pastelP.u.violet.value = .2; pastelP.u.gild.value = 0;
  };
  // JB · his small back and the golden city (N134b → N135b). Long lens (9e9fa17f) from 90 m behind and 5 m up, so the city's base line sits
  //      above his shoulder and he stands against the hazy valley; push in + truck, easing to a hold on Q108b. Q108b is this camera, fixed,
  //      with setRuin(true); on 「보살핌 받는 날을」 a clean cut back to the golden frame (he is in it) and the push resumes.
  // ---------------------------------------------------------------- v8 (owner 2026-11-29 #104, checker t6; + "폐허가 30초까지"; + N136/N137 장면표)
  // One camera from his small back to the end — no cut: the JB push, through the turn and the ruin, the return, then a crane up for the sunset.
  //   Q108b  the golden Temple is (already) courses of stone blocks that tile its boxes exactly; a fire at the porch door; the top gives way first
  //          and the break runs down irregularly (column by column, a running bond: never one straight cut); every block falls under gravity,
  //          tumbles, lands on the pile and stays — the pile IS the ruin (nothing swapped, nothing fades). Dust billows where they land and drifts
  //          downwind (right) across the sun: the sun dims only as much as the smoke and dust actually in front of it (sunVis, measured per frame).
  //   ruin   held to the end of the line: the fires burn on (flame tongues, embers), smoke climbs, ash falls, the camera creeps in.
  //   return 30.0–31.8: a bank of smoke from the burning city rolls in from the left on the wind between him and the city, thick enough to hide it
  //          whole; behind it the city is whole again; it thins and drifts on, and the golden city is there, the light swelling back (no crossfade).
  //   N136   the camera cranes up behind him while the sun slides down behind the Temple's porch and sets through the slot under its south wing;
  //          lamps come on one by one in the city, then the gate's lamp; the last ray through the slot lies on the road at his feet (real shadows:
  //          the sun's light from where its disc is). N137: he walks down the road toward the gate, the camera stays.
  const G = 22;   // a little more than real gravity so falls read at 600 m
  const TOP0 = TMB.top, TTOP = V(TX, TMB.top + 53, -575);
  const STUBS = [[-19, 24, 7], [-5, 10, 9], [16, 17, 6], [27, 7, 5]];   // what stays of the porch (x from the Temple's axis, height, width)
  const BLK = [], BGRP = [], LAND = [];
  { const r = rng(8086), Hmax = TOP0 + 54, grp = new Map();
    const gIdx = m => { if (!grp.has(m)) { grp.set(m, BGRP.length); BGRP.push({ m: m.isMeshBasicMaterial ? m.clone() : m, src: m, ids: [] }); } return grp.get(m); };
    for (const o of TEMPLEPARTS) { if (!o.isMesh || o.geometry.type !== 'BoxGeometry') continue;
      const p = o.geometry.parameters, w = p.width * o.scale.x, h = p.height * o.scale.y, d = p.depth * o.scale.z, c = o.position;
      const big = Math.max(w, d) > 120, deep = d > 20 && !big, cx0 = big ? 7 : 3.4, cy0 = big ? 4 : 2.6, cz0 = big ? 7 : deep ? 8 : 4;
      const nx = Math.max(1, Math.round(w / cx0)), ny = Math.max(1, Math.round(h / cy0)), nz = Math.max(1, Math.round(d / cz0));
      const g = gIdx(o.material), porch = Math.abs(c.z + 575) < 8 || Math.abs(c.z + 568.5) < 1.6, basic = o.material.isMeshBasicMaterial;
      for (let j = 0; j < ny; j++) {
        const cuts = [0]; for (let k = 1; k < nx; k++) cuts.push(clamp((k - .5 * (j % 2) + (r() - .5) * .34) / nx, .02, .98)); cuts.push(1); cuts.sort((a, b) => a - b);
        for (let s = 0; s < cuts.length - 1; s++) { if (cuts[s + 1] - cuts[s] < .01) continue;
          for (let v = 0; v < nz; v++) {
            const sx = w * (cuts[s + 1] - cuts[s]), sy = h / ny, sz = d / nz, bx = c.x - w / 2 + w * (cuts[s] + cuts[s + 1]) / 2, by = c.y - h / 2 + sy * (j + .5), bz = c.z - d / 2 + sz * (v + .5);
            const yT = by + sy / 2; let keep = TOP0 + 2.2 + 1.6 * r();
            if (porch) { for (const [dx, hh, ww] of STUBS) if (Math.abs(bx - (TX + dx)) < ww / 2 + 1) keep = Math.max(keep, TOP0 + 4 + hh * (.85 + .3 * noise1(bx * .7 + j, 3) * .5 + .15)); }
            else if (deep) keep = TOP0 + 4 + 11 * (.5 + .5 * noise1(bx * .21 + bz * .13, 5));
            else keep += 5 * (.5 + .5 * noise1(bx * .3 + bz * .2, 7));
            const front = porch || bz > -575;
            const pile = Math.max(0, yT - TOP0) * (.12 + .12 * r()), rest = TOP0 + sy * .3 + pile;
            const stay = big || yT <= keep || rest > by - .4 || basic && yT < TOP0 + 30 && !porch;
            const ts = .45 + (Hmax - yT) / 54 * 2.0 + .55 * (.5 + .5 * noise1(bx * .09, 4)) + .03 * r();   // top first; the break front wanders column by column
            const b = { g, bx, by, bz, sx, sy, sz, stay, ts, rest, tl: stay ? 0 : Math.sqrt(2 * (by - rest) / G), vx: (r() - .5) * 1.2, vz: front ? .5 + r() * 2.2 : (r() - .5) * 1.2,
              wx: (r() - .5) * 1.3, wy: (r() - .5) * .8, wz: (r() - .5) * 1.3 };
            BGRP[g].ids.push(BLK.length); BLK.push(b);
            if (!b.stay && front && r() < .16) LAND.push({ x: bx + b.vx * b.tl, y: rest + 1.5, z: bz + b.vz * b.tl + 3, ts: b.ts + b.tl - .05, s: 11 + r() * 9, life: 6 + r() * 3, a: .5 + r() * .25, sd: r() * 50 });
            if (!b.stay && front && yT > TOP0 + 26 && r() < .13) LAND.push({ x: bx, y: by, z: bz + 4, ts: b.ts + .05, s: 9 + r() * 7, life: 5.5, a: .42, sd: r() * 50, up: 1 });   // powder where the stone breaks
          } } } } }
  const bm4 = new THREE.Matrix4(), bq = new THREE.Quaternion(), bv = V(), bs = V(), be = new THREE.Euler(), I4 = new THREE.Matrix4();
  const BMESH = BGRP.map(gr => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), gr.m, gr.ids.length); im.frustumCulled = false; im.visible = false;
    const cast = !gr.src.isMeshBasicMaterial && gr.src !== M.dark; im.castShadow = cast; im.receiveShadow = !gr.src.isMeshBasicMaterial;
    const shade = !gr.src.isMeshBasicMaterial && gr.src !== M.dark && gr.src !== M.gold, rc = rng(5353 + gr.ids.length), cc = new THREE.Color();
    gr.ids.forEach((id, i) => { const b = BLK[id]; im.setMatrixAt(i, bm4.compose(bv.set(b.bx, b.by, b.bz), bq.identity(), bs.set(b.sx, b.sy, b.sz))); if (shade) { const k = .8 + .3 * rc(); im.setColorAt(i, cc.setRGB(k, k * (.97 + .04 * rc()), k * (.93 + .06 * rc()))); } });
    S.add(im); return im; });
  let blkKey = null;
  function blocksAt(x) {   // x: seconds since Q108b (null: the whole Temple)
    for (const o of TEMPLEPARTS) o.visible = false; for (const m of BMESH) m.visible = true; if (x === null) x = -1;   // v9: always the blocks (at rest before Q108b)
    const key = Math.round(x * 1000); if (key === blkKey) return; blkKey = key;
    BGRP.forEach((gr, gi) => { const im = BMESH[gi];
      gr.ids.forEach((id, i) => { const b = BLK[id];
        if (b.stay || x <= b.ts) { im.setMatrixAt(i, bm4.compose(bv.set(b.bx, b.by, b.bz), bq.identity(), bs.set(b.sx, b.sy, b.sz))); return; }
        const d = Math.min(x - b.ts, b.tl), y = b.by - .5 * G * d * d;
        bq.setFromEuler(be.set(b.wx * d, b.wy * d, b.wz * d)); im.setMatrixAt(i, bm4.compose(bv.set(b.bx + b.vx * d, Math.max(b.rest, y), b.bz + b.vz * d), bq, bs.set(b.sx, b.sy, b.sz))); });
      im.instanceMatrix.needsUpdate = true; });
  }
  // fires: one in the porch's doorway (the cause: it catches first), then on the pile as it forms, on the courts' porticoes, and on houses inside the east wall
  const FIRES = [];
  { const pileTop = (x, z, rad) => { let y = TOP0 + 1, tl = 0; for (const b of BLK) { if (b.stay) continue; const lx = b.bx + b.vx * b.tl, lz = b.bz + b.vz * b.tl; if (Math.abs(lx - x) < rad && Math.abs(lz - z) < rad) { y = Math.max(y, b.rest + b.sy * .5); tl = Math.max(tl, b.ts + b.tl); } } return { y, tl }; };
    FIRES.push({ p: V(TX + 1, TOP0 + 2.5, -567.5), t0: 0, s: 1.0, big: 1 });
    for (const [dx, dz] of [[-13, 9], [9, 12], [24, 7], [-28, 5]]) { const q = pileTop(TX + dx, -575 + dz, 4); FIRES.push({ p: V(TX + dx, q.y - .4, -575 + dz), t0: Math.max(1.6, q.tl - .2), s: .9, big: 1 }); }
    for (const [x, z, t0] of [[TX + 15, -530, .2], [TX + 44, -530, .5], [TX + 66, -505, 1.1], [TX + 36, -470, 1.6]]) FIRES.push({ p: V(x, TOP0 + 1.5, z), t0, s: .8, big: 1 });
    const r = rng(7171), cand = HOUSES.filter(h => Math.abs(h.x - TX) < 70 && h.z < -470 && h.z > -540 && !(h.x > TMB.x0 - 8 && h.x < TMB.x1 + 8 && h.z > TMB.z0 - 8));
    for (let i = 0; i < 4 && cand.length; i++) { const h = cand.splice((r() * cand.length) | 0, 1)[0]; FIRES.push({ p: V(h.x, h.top + .3, h.z), t0: .3 + i * .35, s: .6, big: 0 }); } }
  const gateLight = film.lamp(V(GATE.x, hT(GATE.x, GATE.z) + 4.5, GATE.z + 9), '#ffa850', { power: 0, size: 5, fog: 1, light: 1, distance: 34, shadow: true });
  const fireLamps = FIRES.map(F => film.lamp(F.p.clone().add(V(0, 3, 0)), '#ff7a30', { power: 0, size: F.big ? 14 : 9, fog: 1, light: F.big ? 1 : 0, distance: 45 }));
  const FPER = 22, NFL = FIRES.length * FPER, flPos = new Float32Array(NFL * 3), flSz = new Float32Array(NFL), flA = new Float32Array(NFL), flK = new Float32Array(NFL);
  const flU = { uPx: { value: 1000 } };
  const flames = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(flPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(flSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(flA, 1)); g.setAttribute('aK', new THREE.BufferAttribute(flK, 1));
    const m = new THREE.ShaderMaterial({ uniforms: flU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aSz, aA, aK; uniform float uPx; varying float vA, vK; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 260.); vA = aA; vK = aK; }`,
      // a flame tongue: hot white-yellow at its root, orange then red as it rises and thins (vK: 0 born → 1 dying); a spark (vK < 0) is a hard point
      fragmentShader: `varying float vA, vK; void main(){ vec2 c = gl_PointCoord - .5; if (vK < 0.) { float a = exp(-dot(c, c) * 60.); gl_FragColor = vec4(vec3(1., .62, .25) * 2.6, a * vA); return; }
        c.x *= 1.5 + vK; float a = exp(-dot(c, c) * (7. + 6. * vK)) * smoothstep(.5, .05, c.y + .15 * vK);
        vec3 hot = mix(vec3(1., .86, .55), vec3(1., .42, .1), smoothstep(.0, .55, vK)); hot = mix(hot, vec3(.7, .16, .05), smoothstep(.55, 1., vK)); gl_FragColor = vec4(hot * 2.2, a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; S.add(p); return p; })();
  // smoke from every fire: a continuous plume dragged by the wind (right), born at the fire, widening as it climbs
  const PER = 60, NS2 = FIRES.length * PER, s2Pos = new Float32Array(NS2 * 3), s2Sz = new Float32Array(NS2), s2A = new Float32Array(NS2), s2K = new Float32Array(NS2);
  const s2U = { uPx: { value: 1000 }, uC: { value: col('#2a2220', 1) }, uE: { value: col('#c0502a', 1) }, uF: { value: 0 } };
  const smoke2 = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(s2Pos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(s2Sz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(s2A, 1)); g.setAttribute('aK', new THREE.BufferAttribute(s2K, 1));
    const m = new THREE.ShaderMaterial({ uniforms: s2U, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA, aK; uniform float uPx; varying float vA, vK; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 1000.); vA = aA; vK = aK; }`,
      fragmentShader: `uniform vec3 uC, uE; uniform float uF; varying float vA, vK; ${hashGLSL} void main(){ vec2 c = gl_PointCoord - .5; float n = fb(c * 3.3 + vK * 9.1);
        float a = smoothstep(.5, .12, length(c) + (n - .5) * .32); if (a <= 0.) discard;
        float lit = uF * (1. - smoothstep(.0, .3, vK)) * (.55 + .45 * smoothstep(-.1, .4, c.y)); gl_FragColor = vec4(mix(uC, uE, lit), a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; S.add(p); return p; })();
  // dust: born where the stones land (and a little where they break), billowing, rising slowly, drifting downwind, thinning over seconds
  const NP = LAND.length, pPos = new Float32Array(NP * 3), pSz = new Float32Array(NP), pA = new Float32Array(NP), pSd = new Float32Array(NP);
  const pU = { uPx: { value: 1000 }, uC: { value: col('#8a6a52', 1) } };
  const puffs = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(pSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(pA, 1)); g.setAttribute('aS', new THREE.BufferAttribute(pSd, 1));
    const m = new THREE.ShaderMaterial({ uniforms: pU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA, aS; uniform float uPx; varying float vA, vS; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 1400.); vA = aA; vS = aS; }`,
      // billows, not discs: the edge broken by noise, wider than tall, the underside a little darker
      fragmentShader: `uniform vec3 uC; varying float vA, vS; ${hashGLSL} void main(){ vec2 c = gl_PointCoord - .5; c.y *= 1.25; float n = fb(c * 3. + vS);
        float a = smoothstep(.5, .1, length(c) + (n - .5) * .4); if (a <= 0.) discard; gl_FragColor = vec4(uC * (.8 + .3 * smoothstep(.3, -.3, c.y)), a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; S.add(p); return p; })();
  LAND.forEach((q, i) => { pSd[i] = q.sd; }); puffs.geometry.attributes.aS.needsUpdate = true;
  // the smoke bank of the return: between him and the city (160–300 m out), from the brow to above the frame, rolling in from the left on the wind
  const NB0 = 760, NB = NB0 + 220, bkPos = new Float32Array(NB * 3), bkSz = new Float32Array(NB), bkA = new Float32Array(NB), bkSd = new Float32Array(NB), BANK = [];
  { const r = rng(3030); for (let i = 0; i < NB0; i++) { BANK.push({ D: 170 + r() * 130, L: -52 + r() * 122, y: -25 + r() * 95, s: 14 + r() * 13, sd: r() * 50, ph: r() }); bkSd[i] = BANK[i].sd; }   // billows ~1/4 of the frame wide, so the front reads as it rolls in
    const r2 = rng(3232); for (let i = NB0; i < NB; i++) { BANK.push({ near: 1, D: 12 + r2() * 38, L: -30 + r2() * 60, h: 1 + r2() * 13, s: 9 + r2() * 9, sd: r2() * 50, ph: r2() }); bkSd[i] = BANK[i].sd; } }   // v12: its low front, rolling over the slope at his feet
  const bkU = { uWin: { value: 0 }, uEdge: { value: 0 }, uE0: { value: .9 }, uPx: { value: 1000 }, uC: { value: col('#5e4636', 1) }, uC2: { value: col('#c8925c', 1) }, uE: { value: col('#b0582a', 1) }, uK: { value: 0 } };
  const bank = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(bkPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(bkSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(bkA, 1)); g.setAttribute('aS', new THREE.BufferAttribute(bkSd, 1));
    const m = new THREE.ShaderMaterial({ uniforms: bkU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA, aS; uniform float uPx, uEdge, uE0; varying float vA, vS; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 1800.); vA = aA; vS = aS;
        vec2 nd = abs(gl_Position.xy / gl_Position.w); vA *= 1. - uEdge * smoothstep(uE0, 1.02, max(nd.x, nd.y)); }`,   // v12: a big billow whose centre leaves the frame is dropped whole by the point clip — let it go thin first
      fragmentShader: `uniform vec3 uC, uC2, uE; uniform float uK, uWin; varying float vA, vS; ${hashGLSL} void main(){ vec2 c = gl_PointCoord - .5; float n = fb(c * 2.6 + vS), m = fb(c * 6.1 - vS);
        float a = smoothstep(.5, .1, length(c) + (n - .5) * .5) * mix(1., smoothstep(.5, .36, max(abs(c.x), abs(c.y))), uWin); if (a <= 0.) discard; float sh = .5 + .8 * fract(vS * .618) ;   // v12 uWin: no square sprite edge on the near billows   // each billow its own shade
        vec3 k = mix(uC, uC2, uK * (.6 + .4 * smoothstep(.2, -.4, c.y))) * sh * (.8 + .4 * m); k = mix(k, uE * (1.1 + .5 * fract(vS * 1.37)), (1. - uK) * .55 * smoothstep(-.1, .45, c.y));   // the fires light their undersides
        gl_FragColor = vec4(k, a * vA * (.75 + .25 * n)); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; p.renderOrder = 10; g.setDrawRange(0, NB0); S.add(p); return p; })();
  // v12: the low front (in front of him, over the slope at the lens) in its own draw without the depth test — it is nearer than anything it
  // covers, and so the lock (which pulls every billow in front of the world) changes nothing in it
  const bankN = (() => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'aSz', 'aA', 'aS']) g.setAttribute(k, bank.geometry.attributes[k]); g.setDrawRange(NB0, NB - NB0);
    const m = new THREE.ShaderMaterial({ uniforms: bkU, vertexShader: bank.material.vertexShader, fragmentShader: bank.material.fragmentShader, transparent: true, depthWrite: false, depthTest: false });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; p.renderOrder = 11; S.add(p); return p; })();
  const bankBase = { pos: V(), dir: V() };
  // v12: behind the billows (drawn after the world, before the bank) a smoke-coloured backdrop that closes the last gaps while the bank is
  // locked to the lens — the world switches behind it; it thickens in with the bank before the lock and opens with the billows after
  const bdU = { uA: { value: 0 }, uT: { value: col('#a45a34', 1) }, uB: { value: col('#3a2620', 1) } };
  const backdrop = (() => { const m = new THREE.ShaderMaterial({ uniforms: bdU, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, .999, 1.); }',
      fragmentShader: `uniform float uA; uniform vec3 uT, uB; varying vec2 vUv; ${hashGLSL} void main(){ float n = fb(vUv * vec2(3., 5.) + 2.); gl_FragColor = vec4(mix(uB, uT, smoothstep(.05, .85, vUv.y + (n - .5) * .3)) * (.8 + .35 * n), uA); }` });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; o.renderOrder = 9; o.visible = false; S.add(o); return o; })();
  // how much of the sun the smoke and dust in front of it let through (the same footprint the sprites draw)
  const sunScr = V(), tq = V();
  function sunVisibility(px) {
    sunScr.copy(cam.position).addScaledVector(SUN, 900).project(cam); const sx = (sunScr.x + 1) / 2 * W, sy = (1 - sunScr.y) / 2 * H; let tr = 1;
    const acc = (P, Sz, A, n, kA, maxPx, wide = 0) => { for (let i = 0; i < n; i++) { const a = A[i] * kA; if (a < .01) continue; tq.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(cam.matrixWorldInverse); if (tq.z > -1) continue;
      const ps = Math.min(maxPx, px * Sz[i] / -tq.z); tq.applyMatrix4(cam.projectionMatrix); const dx = ((tq.x + 1) / 2 * W - sx) / ps, dy = ((1 - tq.y) / 2 * H - sy) / ps, rr = Math.hypot(dx, dy * 1.1);
      if (!wide) { if (rr < .5) tr *= 1 - Math.min(.97, a * (1 - ss(.1, .5, rr))); } else if (rr < 1.5) tr *= 1 - Math.min(.9, a * .6 * (1 - ss(.15, 1.5, rr))); } };   // v11b: the bank dims the sun over a wider footprint, so it comes back over ~1 s as the bank's edge passes (no flash)
    if (smoke2.visible) acc(s2Pos, s2Sz, s2A, NS2, 1, 1000); if (puffs.visible) acc(pPos, pSz, pA, NP, 1, 1400); if (bank.visible) acc(bkPos, bkSz, bkA, NB, 1, 1800, 1);
    return tr; }
  // x: seconds since Q108b (null: the golden city); f: fire strength; returns nothing — everything a pure function of t
  function applyBurn(x, f, t, bk) {
    blocksAt(x); const on = x !== null; flames.visible = smoke2.visible = puffs.visible = on;
    const px = (H / 2) / Math.tan(cam.fov * D2R / 2);
    for (let i = 0; i < fireLamps.length; i++) { const L = fireLamps[i], F = FIRES[i], k = on ? f * ss(F.t0, F.t0 + 1.4, x) * (1 - bk) : 0, fl = .75 + .25 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i);
      L.power = k * fl * (F.big ? 160 : 90); if (L.light) L.light.intensity = k * fl * 900; }
    if (!on) return;
    // flames: tongues born at the root, rising and thinning over 0.5–0.9 s, swaying; sparks climbing out of them
    FIRES.forEach((F, k) => { const g = ss(F.t0, F.t0 + 1.4, x) * f, b = F.p, sc = F.s;
      for (let i = 0; i < FPER; i++) { const j = k * FPER + i, spark = i >= FPER - 5, L = spark ? 1.6 + (i % 3) * .4 : .55 + (i % 5) * .09, age = ((t / L + i * .618 + k * .37) % 1), cyc = Math.floor(t / L + i * .618 + k * .37);
        const rx = Math.sin(cyc * 12.9898 + i * 4.1 + k) * 43758.5453 % 1, rz = Math.sin(cyc * 78.233 + i * 1.7 + k) * 12543.3 % 1;
        if (spark) { flPos[j * 3] = b.x + rx * 3 * sc + Math.sin(t * 2 + i) * age * 2; flPos[j * 3 + 1] = b.y + 2 + age * 12 * sc; flPos[j * 3 + 2] = b.z + rz * 2;
          flSz[j] = 1.1; flK[j] = -1; flA[j] = g * (1 - age) * (.5 + .5 * Math.sin(t * 23 + i * 3.1)); continue; }
        const sway = Math.sin(t * 3.1 + i * 1.3 + k) * (.4 + age * 1.6);
        flPos[j * 3] = b.x + rx * 2.6 * sc + sway; flPos[j * 3 + 1] = b.y + .3 + age * age * 7 * sc * (.7 + .3 * g); flPos[j * 3 + 2] = b.z + rz * 2.2 * sc;
        flSz[j] = (F.big ? 7.5 : 5) * sc * (1 - .55 * age) * (.6 + .4 * g); flK[j] = age; flA[j] = g * (.5 + .5 * (1 - age)) * (.8 + .2 * Math.sin(t * 17 + i)); } });
    flU.uPx.value = px; const fg = flames.geometry; fg.attributes.position.needsUpdate = fg.attributes.aSz.needsUpdate = fg.attributes.aA.needsUpdate = fg.attributes.aK.needsUpdate = true;
    // plumes: each puff's whole life from t (born at its fire once the fire has caught); the wind drags it right from the start
    FIRES.forEach((F, k) => { const sc = F.big ? 1 : .65, fa = Math.max(0, x - F.t0 - .2); for (let i = 0; i < PER; i++) { const j = k * PER + i, L = 13, age = ((t / L + i / PER + k * .37) % 1) * L;
      if (age > fa) { s2A[j] = 0; continue; }
      const lean = age * (4.2 + .8 * Math.sin(t * .45 + k * 2)) + age * age * .15, rise = 13 * age - .25 * age * age, front = 1 - ss(.55, 1, age / Math.max(.01, fa));
      s2Pos[j * 3] = F.p.x + RIGHT.x * lean + Math.sin(i * 2.1 + age * .8 + t * .3) * (1 + 2.5 * age) * .5; s2Pos[j * 3 + 1] = F.p.y + 2 + rise * sc; s2Pos[j * 3 + 2] = F.p.z + RIGHT.z * lean;
      s2Sz[j] = (4 + 4.4 * age) * sc; s2K[j] = Math.min(1, age / 4); s2A[j] = .6 * ss(0, .3, age) * (1 - ss(6, 13, age)) * Math.min(1, f * 1.5) * (.35 + .65 * front); } });
    s2U.uPx.value = px; s2U.uF.value = f; const sg2 = smoke2.geometry; sg2.attributes.position.needsUpdate = sg2.attributes.aSz.needsUpdate = sg2.attributes.aA.needsUpdate = sg2.attributes.aK.needsUpdate = true;
    LAND.forEach((q, i) => { const dt = x - q.ts, k = clamp(dt / q.life);
      pPos[i * 3] = q.x + RIGHT.x * dt * 3.2; pPos[i * 3 + 1] = q.y + (q.up ? 2.2 * Math.max(0, dt) : 6 * (1 - Math.exp(-Math.max(0, dt) * .5)) + .4 * Math.max(0, dt)); pPos[i * 3 + 2] = q.z + RIGHT.z * dt * 3.2;
      pSz[i] = q.s * (.5 + 1.7 * Math.sqrt(k)); pA[i] = dt < 0 ? 0 : q.a * ss(0, .25, dt) * (1 - ss(.3, 1, k)); });
    pU.uPx.value = px; const pg = puffs.geometry; pg.attributes.position.needsUpdate = pg.attributes.aSz.needsUpdate = pg.attributes.aA.needsUpdate = true;
  }
  const fract1 = x => x - Math.floor(x);
  // v13: phase A (to T.sw) the bank in the world (v11b: it rolls in from the left over the burning city) + its low front, which now
  // THICKENS IN PLACE over the slope ahead of the lens (far billows first, the nearest last — v12 slid it in sideways and it wiped the frame
  // in 2 frames); round T.sw one smoke layer drawn over the whole frame after the pastel pass (smokeOver: it moves, it is never flat) hides
  // the change of world; phase C (from T.sw) billows round the city camera, thinning from the left while the camera turns left.
  function bankWorld(i, t, out) { const q = BANK[i], a = T.ret[0], dt = t - a;
    if (q.near) { const tA = T.sw - .6 + .38 * clamp((50 - q.D) / 38) + .12 * q.ph, k = ss(tA, tA + .5, t), e = t - tA;   // v14: .27 s later — the slope shows through to ≈30.4 s (full cover ≤ 0.5 s)
      out.copy(bankBase.pos).addScaledVector(bankBase.dir, q.D).addScaledVector(RIGHT, q.L + 2.2 * e + 1.2 * Math.sin(q.sd + t * .9)); out.y = hT(out.x, out.z) + q.h + .5 * e + 1.0 * Math.sin(q.sd * 1.7 + t * .7);
      return [q.s * (.8 + .2 * k + .05 * Math.max(0, e)), .85 * k]; }
    const hy = clamp((q.y + 25) / 95), f1 = fract1(q.sd * 3.77), sw = T.swap + .1;
    const u = clamp((dt - .2 * (1 - hy) - .12 * q.ph) / 1.75), arr = -116 * Math.pow(1 - u, 1.15);   // its front crosses the frame over ~1 s (29.0 → 30.0), then it settles
    const ds = Math.max(0, t - sw), outD = (12 + 30 * ds) * ds * (.45 + .45 * hy + 1.0 * f1);
    out.copy(bankBase.pos).addScaledVector(bankBase.dir, q.D).addScaledVector(RIGHT, q.L + arr + 7 * dt + outD + 2.2 * Math.sin(q.sd + t * .9)); out.y = q.y + 1.2 * dt + 2.5 * Math.sin(q.sd * 1.7 + t * .7) + 3 * ds * ds * (.4 + q.ph);
    const k = ss(a - .05, a + .25, t) * (1 - ss(2.6, 3.0, ds)); q.cov = k * ss(-40, -8, arr) * (1 - ss(40, 90, outD)); return [q.s * (1 + .1 * dt + .25 * ds), .56 * k]; }   // v14: thinner (.8 → .56) — the burning city and the slope show through its gaps until the overlay (full cover ≤ 0.5 s)
  // phase C: NC billows laid out in the city camera's view at T.sw (depth 3–34 m, overlapping, a little wider than the frame), left in the
  // world; the wind takes them right and up, each thins on its own clock (left ones first, so the clearing runs with the turn)
  // v14 (blind check of v13: a straight vertical edge at 31.5 s = the edge of the billow population coming into view in the turn, and the
  // clearing ran left → right): the billows now fill the whole arc the turn sweeps (−20° … +66° left of the view at T.sw), the outer ones
  // thin by angle with a random jitter (no population edge), each clears on its own random clock (no front), and they are lighter — the
  // full cover is the overlay's (smokeOver) alone
  const NC = 300; let bkC = null;
  function buildBankC() { const c = camC(T.sw), X = poseX(c), M = X.matrixWorld.clone(), R = V(1, 0, 0).applyQuaternion(X.quaternion); R.y = 0; R.normalize();
    const r = rng(6262), ty = Math.tan(c.fov * D2R / 2);
    bkC = []; for (let i = 0; i < NC; i++) { const z = 5 + 36 * Math.pow(r(), 1.2), ph = -20 + 86 * r(), yn = (r() * 2 - 1) * 1.15;
      const p = V(-Math.sin(ph * D2R) * z, yn * ty * z, -Math.cos(ph * D2R) * z).applyMatrix4(M), s = (.4 + .5 * r()) * 2 * ty * z;
      const a = (.1 + .16 * r()) * (1 - .85 * ss(30, 64, ph + 16 * (r() - .5)));
      bkC.push({ p, s, tf: T.sw + .15 + 1.1 * r() + .2 * z / 38, a, up: .3 + .5 * r(), w: .7 + .6 * r() }); }
    bkC.R = R; }
  function bankAt(t) { const a = T.ret[0], sw = T.sw, on = t > a - .1 && t < sw + 2.8; bank.visible = bankN.visible = on; backdrop.visible = false; if (!on) return 0;
    if (!bankBase.set) { const c0 = cam.position.clone(), q0 = cam.quaternion.clone(), u0 = cam.up.clone(), p = camFlow(a); bankBase.pos.copy(p.pos); bankBase.dir.copy(p.dirH); bankBase.set = true;
      cam.position.copy(c0); cam.quaternion.copy(q0); cam.up.copy(u0); cam.updateMatrixWorld(); }   // v11b: camFlow moves the camera while it solves (jScrX) — put it back (this was the one-frame jump at 29.63 s)
    let cover = 0; const px = (H / 2) / Math.tan(cam.fov * D2R / 2), P = V();
    if (t < sw) for (let i = 0; i < NB; i++) { const [sz, al] = bankWorld(i, t, P); bkPos[i * 3] = P.x; bkPos[i * 3 + 1] = P.y; bkPos[i * 3 + 2] = P.z; bkSz[i] = sz; bkA[i] = al; if (!BANK[i].near) cover += BANK[i].cov; }
    else { if (!bkC) buildBankC(); cover = NB0; const dt = t - sw;
      for (let i = 0; i < NB; i++) { if (i >= NC) { bkA[i] = 0; bkSz[i] = 1; continue; } const w = bkC[i];
        P.copy(w.p).addScaledVector(bkC.R, (2.4 * dt + 2.2 * dt * dt) * w.w); P.y += (.5 * dt + .5 * dt * dt) * w.up;
        bkPos[i * 3] = P.x; bkPos[i * 3 + 1] = P.y; bkPos[i * 3 + 2] = P.z; bkSz[i] = w.s * (1 + .12 * dt); bkA[i] = w.a * (1 - ss(w.tf, w.tf + 1.1, t)); } }
    // (in the city the billows are lit by the low sun: lighter, softer; the pan carries them off the right edge: they thin over the outer
    // quarter of the frame, never culled whole)
    bkU.uPx.value = px; bkU.uK.value = t < sw ? 0 : .55 + .45 * ss(sw + .2, sw + .9, t); bkU.uWin.value = 1; bkU.uEdge.value = 1; bkU.uE0.value = t < sw ? .9 : .82; const g = bank.geometry; g.attributes.position.needsUpdate = g.attributes.aSz.needsUpdate = g.attributes.aA.needsUpdate = true;
    return clamp(cover / NB0 * 1.25); }

  // ---------------------------------------------------------------- the one camera (JB → end): before Q108b exactly the v7 push
  const JBD = [80, 54], JBX = [-3.0, 7.0], JBH = [7.2, 4.6],   // v9: a longer push and truck (Q108 read as still)
  JBDX = 0, JBYT = 400, JBXT = 620;
  const inRuin = t => t >= T.ruin[0] && t < T.ruin[1];
  const jbK = t => { const a = T.cuts[1], h = T.hold; const v = .8 / (h - a - .25), x = t - a; return x < .5 ? v * .5 * rampI(x / .5) : v * (x - .25); };
  const craneK = t => { const u = clamp((t - T.cuts[1]) / (T.hold - T.cuts[1])); return 1 - (.55 * sine(u) + .45 * (u < .15 ? u * u / .3 : u - .075) / .925); };   // v11: 1 low at the cut → 0 risen at Q108b (12.5 s), never a hold before it
  const camV7 = t => { const kd = Math.min(jbK(t), 1.35); return { d: lerp(JBD[0], JBD[1], kd), X: lerp(JBX[0], JBX[1], kd), h: lerp(JBH[0], JBH[1], kd) - 4.6 * craneK(t) }; };
  const jbYT = t => JBYT - 36 * craneK(t);   // v11: the city high in the frame at the cut, as in JA (the sun where JA left it)
  const aimFrom = (pos, fov, xT, yT) => { const hf = 2 * Math.atan(Math.tan(fov / 2 * D2R) * W / H) / D2R, dT = V(TTOP.x - pos.x, 0, TTOP.z - pos.z), dist = dT.length(); dT.normalize();
    const pitch = Math.atan2(TTOP.y - pos.y, dist) / D2R - (H / 2 - yT) / (H / 2) * fov / 2, dir = rotY(dT, (xT - W / 2) / (W / 2) * hf / 2); return { look: lookFrom(pos, dir, pitch, 600), dirH: dir }; };
  const posOf = c => { const p = V(JSTOP.x, 0, JSTOP.z).addScaledVector(DIRC, -c.d).addScaledVector(RIGHT, c.X); p.y = hT(p.x, p.z) + c.h; return p; };
  // v11d (owner #108 "28-30초 텔레포트"): solve on a scratch camera with the solve's own fov 26°. It used the film camera at whatever fov it
  // held, so a render worker that started mid-hold (frame 888 = 29.6 s, 4 workers) cached x0 under the wrong fov and the frame jumped 70 px.
  let camS = null;
  const jScrX = (pos, look) => { if (!camS) camS = cam.clone(); if (camS.fov !== 26 || camS.aspect !== cam.aspect) { camS.fov = 26; camS.aspect = cam.aspect; camS.updateProjectionMatrix(); }
    camS.position.copy(pos); camS.position.y = Math.max(pos.y, hT(pos.x, pos.z) + .8); camS.up.set(0, 1, 0); camS.lookAt(look); camS.updateMatrixWorld();
    return (V(JSTOP.x, JSTOP.y + 1.5, JSTOP.z).project(camS).x + 1) / 2 * W; };   // v12: where he stands in JB (from Q108b on he is still, exactly here) — not J.position, which JC moves
  // after Q108b: the push slows to a creep and his place in the frame is held (a solved truck — he never slides to the edge); then on N136 a
  // crane up and back so the road down into the valley and the gate come into view; from N137 the camera stays where it is
  const E1 = 1.5, VS = .35;
  // v12 T.fly: from the hold the camera dollies forward, trucks right and pans right past his shoulder (he leaves the frame by its left
  // edge, ≤ 8 % high) into the smoke bank; it starts from rest (∫ smoothstep) and is still moving when the bank locks to the lens
  function camFlow(t) {
    const c = camFlowAt(t); if (t <= T.fly[0]) return c;
    const u = clamp((t - T.fly[0]) / (T.fly[1] - T.fly[0])), e = 2 * rampI(u), pe = u * u * u * (u * (6 * u - 15) + 10);   // forward: from rest, still moving into the bank; the pan: eased in and out (it is at rest when the bank locks)
    const R = V(-c.dirH.z, 0, c.dirH.x), pos = c.pos.clone().addScaledVector(c.dirH, 9 * e).addScaledVector(R, 2.5 * pe); pos.y += .6 * e;
    const d0 = c.look.clone().sub(c.pos).normalize(), dir = rotY(d0, -8 * pe); dir.y += Math.sin(2.5 * pe * D2R); dir.normalize();
    return { pos, look: pos.clone().addScaledVector(dir, 600), dirH: V(dir.x, 0, dir.z).normalize(), fov: 26 };
  }
  function camFlowAt(t) {
    const h0 = T.hold; if (t < h0) { const c = camV7(t), pos = posOf(c), a = aimFrom(pos, 26, JBXT, jbYT(t)); return { pos, look: a.look, dirH: a.dirH, fov: 26 }; }
    const c0 = camV7(h0), c1 = camV7(h0 - .05), vd = (c0.d - c1.d) / .05, vh = (c0.h - c1.h) / .05;
    const tc = Math.min(t, T.n136), tau = tc - h0, ex = 1 - Math.exp(-tau / E1);
    let d = c0.d - VS * tau + (vd + VS) * E1 * ex, hh = c0.h + vh * E1 * ex;
    const n6 = T.n136, u6 = sine(clamp((tc - n6) / 6.0));
    d += 13 * u6; hh += .4 * u6;
    // his target x: the v7 path's own position and speed at Q108b, eased to a hold, then over to the right third for the sunset
    if (!camFlow.x0) { const p0 = posOf(c0), p1 = posOf(c1); camFlow.x0 = jScrX(p0, aimFrom(p0, 26, JBXT, JBYT).look); camFlow.vx = (camFlow.x0 - jScrX(p1, aimFrom(p1, 26, JBXT, JBYT).look)) / .05; }
    const TE = 2.2, xa = tau < TE ? camFlow.x0 + camFlow.vx * (tau - tau * tau / (2 * TE)) : camFlow.x0 + camFlow.vx * TE / 2;
    const xt = lerp(lerp(xa, xa + 40, sine(clamp((tc - T.n135b) / 7))), 430, u6), yT = lerp(JBYT, 400, u6);
    // solve the truck X so he sits at xt (secant, three steps)
    let X0 = c0.X, X1 = c0.X + .6, f0 = jScrX(posOf({ d, X: X0, h: hh }), aimFrom(posOf({ d, X: X0, h: hh }), 26, JBXT, yT).look) - xt;
    for (let i = 0; i < 3; i++) { const p1 = posOf({ d, X: X1, h: hh }), f1 = jScrX(p1, aimFrom(p1, 26, JBXT, yT).look) - xt; if (Math.abs(f1 - f0) < 1e-6) break; const X2 = X1 - f1 * (X1 - X0) / (f1 - f0); X0 = X1; f0 = f1; X1 = X2; }
    const pos = posOf({ d, X: X1, h: hh }), a = aimFrom(pos, 26, JBXT, yT); return { pos, look: a.look, dirH: a.dirH, fov: 26 };
  }
  STAGE.JB = t => {
    setVis(SIDE, false); setVis(CROWD, false); J.visible = true; jPose(t, 'JB');
    lamp.shimmer = 0; lamp.god = .4;   // v12: set every frame (a trailing comment had swallowed these: lamp.god *= sv compounded frame to frame — a render worker that started cold differed)
    const C = camFlow(t), pos = C.pos; setFov(C.fov); setCam(pos, C.look); const dir = C.dirH;
    const dT = V(TTOP.x - pos.x, 0, TTOP.z - pos.z).normalize();
    const elB = t < T.hold ? lerp(1.8, 5.2, craneK(t)) : 1.8;   // v11: at the cut the sun stands where JA left it (≈5° up) and sinks toward the Temple through the crane
    setSun(sunAt(rotY(dT, -3.4), elB), Math.max(4.5, elB), V(JSTOP.x, JSTOP.y, JSTOP.z).addScaledVector(DIRC, -12), 40, 3.4);
    SKY.sunColor.value.copy(col('#fff4d8', 28)); SKY.sunGlow.value.copy(col('#ff9858', 1.5)); SKY.top.value.copy(col('#8a4a2e', .45)); SKY.horizon.value.copy(col('#ff9450', .85)); SKY.mid.value.copy(col('#c8643a', .5)); hemi.intensity = .03; goldM.emissiveIntensity = .5; sunLamp.power = 2200; film.bloomCfg.strength = .13;
    film.dofCfg.focus = C.Lc ? lerp(pos.distanceTo(J.position), pos.distanceTo(C.Lc), ss(0, 1, C.w)) : pos.distanceTo(J.position); film.dofCfg.aperture = .5;
    smoke.visible = false; SMKK = 1; cityPeopleAt(t, false);
    film.atmos.density = lerp(.00065, .0022, ss(0, .7, C.z || 0)); film.look.exposure = lerp(1, .72, C.w || 0);   // v11c: the haze and sky never wash out in the push film.look.contrast = 1.38; lamp.shimmer = .15; lamp.god = .32;
    moteU.uA.value = .7; moteU.uC.value.set(pos.x, pos.y - 1, pos.z).addScaledVector(DIRC, 8); RIMU.uRimC.value.copy(col('#ffc070', 1.5)); JRIM.uY0.value = J.position.y + 1.36; pastelP.u.violet.value = .3; pastelP.u.gild.value = .35; film.atmos.colorUp.copy(col('#d8885a', .62)); sunLamp.color?.copy?.(col('#ffb070'));
    // ---- Q108b → the return: the ruin (x: seconds since Q108b while the ruin stands)
    const r0 = T.ruin[0], x = inRuin(t) ? t - r0 : null, f = x === null ? 0 : ss(.1, 1.6, x);
    const bk = bankAt(t); applyBurn(x, f, t, bk);
    const pall = ss(r0 + .6, r0 + 4.8, t) * (t < T.swap ? 1 : 0);   // v11b: the pall goes with the ruin, behind the whole bank (the sky behind it is revealed edge-first)   // the smoke's pall over the sky: it gathers as the plumes spread, the bank's wind takes it
    const wAsh = x === null ? 0 : ss(1.5, 3, x) * (1 - ss(T.ret[0] - r0 - .2, T.ret[0] - r0 + .6, x));
    if (pall > 0) {
      SKY.top.value.lerp(col('#2a1a16', .45), pall); SKY.mid.value.lerp(col('#7a3018', .85), pall); SKY.horizon.value.lerp(col('#e87434', 2.2), pall);
      SKY.clouds.value = lerp(SKY.clouds.value, .7, pall); SKY.cloudColor.value.lerp(col('#6a3a2a', .7), pall); SKY.cloudShade.value.lerp(col('#2a1a18', .5), pall);
      film.atmos.color.lerp(col('#5a3426', .5), pall); film.atmos.colorUp.lerp(col('#4a2c22', .45), pall); film.atmos.density = lerp(film.atmos.density, .0011, pall);
      goldM.emissiveIntensity *= 1 - pall; CRIM.value.multiplyScalar(1 - pall); hemi.intensity = .03 + .05 * pall; hemi.color.copy(col('#8a5a48')); }
    if (wAsh > 0) { ashPts.visible = true; ashU.uT.value = t; ashU.uC.value.copy(pos).addScaledVector(dir, 6); ashU.uPx.value = H / 1920; ashU.uFade.value = wAsh; }
    pU.uC.value.copy(lerp3(col('#a07e62'), col('#5e4a3e'), pall)); miU.uC.value.copy(lerp3(col('#f0b07c'), col('#5a4036'), pall));
    // the sun is dimmed only by what is actually in front of it
    const sv = sunVisibility((H / 2) / Math.tan(cam.fov * D2R / 2)), svk = .12 + .88 * sv;
    SKY.sunColor.value.multiplyScalar(sv * sv); SKY.sunGlow.value.multiplyScalar(svk); sunLamp.power *= sv; sunL.intensity *= .15 + .85 * sv; lamp.god *= sv; RIMU.uRimC.value.multiplyScalar(.35 + .65 * sv);
    for (const gr of BGRP) if (gr.src.isMeshBasicMaterial) gr.m.color.copy(gr.src.color).multiplyScalar(sv);
    STAGE.sunVis = sv;
  };
  // v11c: from the swap on (behind the whole bank) the few olive trees beside the camera's path are taken out (the truck passed one through the frame)
  let treesNear = null, treesOff = null;
  function setTreesNear(hide) { if (hide === treesOff) return; treesOff = hide;
    if (!treesNear) { treesNear = []; TREES.pts.forEach(([x, z], i) => { if (x > -110 && x < -10 && z > -60 && z < 140) treesNear.push(i); }); TREES.a0 = TREES.ti.instanceMatrix.array.slice(); TREES.b0 = TREES.ci.instanceMatrix.array.slice(); }
    for (const i of treesNear) { for (let k = 0; k < 16; k++) TREES.ti.instanceMatrix.array[i * 16 + k] = hide ? 0 : TREES.a0[i * 16 + k];
      for (let c = 0; c < 7; c++) for (let k = 0; k < 16; k++) TREES.ci.instanceMatrix.array[(i * 7 + c) * 16 + k] = hide ? 0 : TREES.b0[(i * 7 + c) * 16 + k]; }
    TREES.ti.instanceMatrix.needsUpdate = TREES.ci.instanceMatrix.needsUpdate = true; }
  let CPEO = null;
  function cityPeopleAt(t, on) {
    if (!CPEO) { const r = rng(5757), out = [], pool = CROWD.slice(0, 40), roofs = HOUSES.filter(h => h.x > -340 && h.x < -70 && h.z < -478 && h.z > -575 && h.w > 5 && h.d > 5 && h.top > hT(h.x, h.z) + 4);
      for (let k = 0; k < pool.length; k++) { const g = pool[k];
        if (k < 32) { const h = roofs[(r() * roofs.length) | 0]; out.push({ g, mode: 'roof', x: h.x + (r() - .5) * h.w * .4, z: h.z + (r() - .5) * h.d * .4, y: h.top, ry: r() * 6.283, ph: r() * 6, pace: (r(), 0), w: h.w }); }
        else { const j = 1 + ((r() * 10) | 0), z = streetZ(j) + (r() - .5) * 1.6, dir = r() < .5 ? 1 : -1; out.push({ g, mode: 'lane', x0: -330 + r() * 260, z, dir, v: .8 + r() * .5, ph: r() * 3 }); } }
      CPEO = out; }
    for (const q of CPEO) { const g = q.g, U = g.userData; g.visible = on; if (U.palm) U.palm.visible = false; if (!on) continue;
      if (q.mode === 'roof') { let x = q.x, ry = q.ry, pose;
        if (q.pace) { const L = q.w * .25, tt = t * .55 + q.ph, k = (tt % 2 + 2) % 2, fw = k < 1; x = q.x + q.pace * L * (fw ? k : 2 - k) - q.pace * L / 2; ry = face(fw ? q.pace : -q.pace, 0); const wk = P.walk(g, t + q.ph, 0, { T: U.Tg, L: .55 * U.Tg / 2 * 2 * L / (U.Tg * .55) * .5 }); pose = { ...wk, head: [-.05, 0] }; }
        else pose = { ...P.idle(t, q.ph, { s: U.s }), head: [-.05, .35 * Math.sin(t * .4 + q.ph)] };
        g.position.set(x, q.y, q.z); g.rotation.y = ry; P.pose(g, pose); }
      else { const x = q.x0 + q.dir * q.v * (t - T.swap); g.position.set(x, hT(x, q.z), q.z); g.rotation.y = face(q.dir, 0);
        P.pose(g, { ...P.walk(g, t + q.ph, 0, { T: U.Tg, L: q.v * U.Tg / 2 }), head: [-.06, 0] }); } } }
  // ---- mist in the valley between him and the city: slow warm bands drifting downwind (the air moves while he stands)
  const NMI = 90, miPos = new Float32Array(NMI * 3), miSz = new Float32Array(NMI), miA = new Float32Array(NMI), miSd = new Float32Array(NMI), MIST = [];
  { const r = rng(4646); for (let i = 0; i < NMI; i++) { MIST.push({ s: 140 + r() * 300, L: -200 + r() * 400, h: 4 + r() * 22, sz: 40 + r() * 45, a: .12 + r() * .12, v: 3.5 + r() * 2.5 }); miSd[i] = r() * 50; } }
  const miU = { uPx: { value: 1000 }, uC: { value: col('#f0b07c', 1) } };
  const mist = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(miPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(miSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(miA, 1)); g.setAttribute('aS', new THREE.BufferAttribute(miSd, 1));
    const m = new THREE.ShaderMaterial({ uniforms: miU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA, aS; uniform float uPx; varying float vA, vS; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 1400.); vA = aA; vS = aS; }`,
      fragmentShader: `uniform vec3 uC; varying float vA, vS; ${hashGLSL} void main(){ vec2 c = gl_PointCoord - .5; c.y *= 2.2; float n = fb(c * 2.4 + vS);
        float a = smoothstep(.5, .05, length(c) + (n - .5) * .5); if (a <= 0.) discard; gl_FragColor = vec4(uC * (.85 + .3 * n), a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; S.add(p); return p; })();
  function mistAt(t, nm) { const on = nm !== 'JA'; mist.visible = on; if (!on) return;
    MIST.forEach((q, i) => { const L = ((q.L + 200 + q.v * t) % 400) - 200, edge = ss(-200, -150, L) * (1 - ss(150, 200, L));
      const p = V(JSTOP.x, 0, JSTOP.z).addScaledVector(DIRC, q.s).addScaledVector(RIGHT, L); p.y = Math.max(hT(p.x, p.z) + 3, -40) + q.h;
      miPos[i * 3] = p.x; miPos[i * 3 + 1] = p.y; miPos[i * 3 + 2] = p.z; miSz[i] = q.sz; miA[i] = q.a * edge; });
    miU.uPx.value = (H / 2) / Math.tan(cam.fov * D2R / 2); const g = mist.geometry; g.attributes.position.needsUpdate = g.attributes.aSz.needsUpdate = g.attributes.aA.needsUpdate = true; }

  // ================================================================ v13 · JC: the city at sunset — a set of its own (blind check + producer review of v12)
  // owner 2026-12-03 (script.json N135b/N136/N137 screen) + v12 review: the Mount was a bare dune, the near roofs five boxes in a row, he walked
  // sideways as a dot. Now: the camera stands on a roof of the upper city 80 m west of the east wall (eye 16.2 m); the wall with its battlements,
  // towers and the gate runs across the middle of the frame (the same city); the Mount of Olives rises behind it in terraces and olive groves
  // to its crest, the road a pale line coming down to the gate; he stands on the road ~45 m outside the wall (right before their eyes). The
  // near roofs are staggered at every depth (rooms, parapets, domes, stairs, ovens, lines of washing), people at evening tasks on them. The
  // city lies in the shade of its western hills (shadeLine: the sun's light cut below a soft line that climbs with distance); on N136 the line
  // climbs the Mount over 3 s; doors on the roofs open on lamps one by one; on N137 he comes down the road into the light of the gate lamps
  // while the lens closes in (3 % → 7.5 % of the frame).
  // Layers: everything built before this line is the main world (layer 5, not drawn in JC); the set is layer 6; the sky, him, the smoke bank
  // and the lights stay on 0.
  const LM = 5, LJ = 6;
  { const keep = new Set([J, bank, bankN, backdrop, sky.mesh]); for (const o of S.children) { if (keep.has(o) || o.isLight) continue; o.traverse(m => { if (!m.isLight) m.layers.set(LM); }); } }
  for (const g of BIRDS) g.traverse(m => m.layers.enable(LJ));   // v14: the swifts fly in JC too
  const JO = V(5200, 0, 0), JCOBJ = [];
  const addJ = o => { S.add(o); o.traverse(m => m.layers.set(LJ)); JCOBJ.push(o); return o; };
  // ---- the land: f = east from the wall's line, l = right (south) when facing east; the city rises west to the upper city
  // v16 (owner #120): the gate's floor is raised (YG: the upper city's street runs in through it); outside, a short knoll by the gate (its
  // ground SHH) where He stands on the road beside the gate, His feet seen above the battlements; the road comes down it diagonally into the
  // gate, and from His place zigzags up the Mount away from the arch (the old road ran straight up behind the arch and read as a beam)
  const YG = 9.9, SHH = 12.9, JS = { f: 8.2, l: 16.6 };
  const RDJ = [[8.4, -14], [8.4, -2.4], [8.7, -1.2], [9.1, 1.4], [10.4, 5.6], [13.4, 7.4], [JS.l, JS.f], [21, 13], [24.5, 24], [23, 40], [19.5, 62], [19, 96], [29, 140], [24, 196], [4, 250], [-22, 312], [-34, 390], [-30, 470], [-24, 560], [-20, 760]];   // the road [l, f]
  const roadDJ = (f, l) => { let d = 1e9; for (let i = 1; i < RDJ.length; i++) { const [al, af] = RDJ[i - 1], [bl, bf] = RDJ[i], dl = bl - al, df = bf - af, k = clamp(((l - al) * dl + (f - af) * df) / (dl * dl + df * df)); d = Math.min(d, Math.hypot(l - al - dl * k, f - af - df * k)); } return d; };
  const hJb = (f, l) => { const n = noise1(f * .021 + l * .013, 41) + .45 * noise1(f * .07 - l * .05, 43);
    if (f < 0) return 8 * ss(-20, -110, f) + 5 * ss(-170, -320, f) + .3 * n * ss(-3, -12, f) + 3 * ss(160, 420, Math.abs(l)) * ss(-20, -200, f);
    const g = Math.max(0, f - 24), rise = 100 * (1 - Math.exp(-g / 240)) - 34 * ss(560, 900, f);
    const sh = (10 * noise1(l * .006 + 3.1, 47) + 14 * ss(160, 520, Math.abs(l))) * ss(60, 420, f);
    const y0 = 2 + 9 * ss(4, 30, f) + rise + sh + 1.4 * n * ss(30, 80, f), kw = 1 - ss(10, 22, Math.abs(l - 13)); if (kw <= 0) return y0;
    const yk = YG + (SHH - YG) * ss(.8, 8.5, f) + .3 * clamp(f - 7, 0, 13) * ss(6, 12, f) + .3 * n * ss(3, 12, f), hk = clamp(.5 + .5 * (y0 - yk) / 1.5);
    return lerp(y0, lerp(yk, y0, hk) + 1.5 * hk * (1 - hk), kw); };   // v16: the knoll by the gate (a smooth max with the slope)
  const hJ = (f, l) => { const y = hJb(f, l); if (f < 30) return y;
    const k = ss(34, 62, f) * (1 - ss(520, 600, f)) * ss(4, 24, roadDJ(f, l)) * (1 - .6 * ss(200, 420, Math.abs(l))), Hs = 3.2, x = y / Hs, fx = x - Math.floor(x);
    return y + ((Math.floor(x) + ss(.7, 1, fx)) * Hs - y) * k * .85 - .5 * k; };   // terraces: level treads, steep dry-stone risers (not on the road)
  const at = (f, l, y = null) => V(JO.x - l, y ?? hJ(f, l), JO.z + f);
  const PLAT = { f0: -17, f1: .8, l0: 3.95, l1: 13.4 };   // v16: the gate's floor and the street inside it (level at YG)
  const hW = (f, l) => (f <= PLAT.f1 && f >= PLAT.f0 && l > PLAT.l0 && l < PLAT.l1) ? YG : hJ(f, l);
  const DFJ = V(0, 0, 1), RFJ = V(-1, 0, 0);
  // ---- the shade of the western hills on every lit material of the set (and on him and the roof people): the sun's direct light is cut
  //      below a soft line e(f) = uShY + uShS·f (+8 m over the city), its edge broken by noise
  const SHU = { uShOn: { value: 0 }, uShY: { value: 12.5 }, uShW: { value: 4.5 }, uShS: { value: .06 }, uShZ: { value: JO.z } };
  const shadeLine = (m, key) => { const prev = m.onBeforeCompile, pk = m.customProgramCacheKey && m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); Object.assign(sh.uniforms, SHU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSW;').replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 s4 = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
        s4 = instanceMatrix * s4;
        #endif
        vSW = (modelMatrix * s4).xyz; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uShOn, uShY, uShW, uShS, uShZ; varying vec3 vSW;
        float shh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        float shv(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(shh(i), shh(i + vec2(1, 0)), u.x), mix(shh(i + vec2(0, 1)), shh(i + vec2(1, 1)), u.x), u.y); }
        float litK(){ float f = vSW.z - uShZ, e = uShY + uShS * max(f, 0.) + 8. * (1. - smoothstep(-8., 0., f)) + 13. * (1. - smoothstep(4., 7., f)) + 5. * (shv(vSW.xz * .03) - .5) + 2. * (shv(vSW.xz * .11) - .5);
          return mix(1., smoothstep(e - uShW, e + uShW, vSW.y), uShOn); }`)
        .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= litK();')); };   // (the chunk is expanded here: onBeforeCompile sees #include lines)
    m.customProgramCacheKey = () => (pk ? pk() : key) + '+sl'; m.needsUpdate = true; return m; };
  { const seen = new Set(); J.traverse(o => { if (o.isMesh && !seen.has(o.material)) { seen.add(o.material); shadeLine(o.material, 'j' + seen.size); } });
    [...robes, ...mantles, faceM, bandM].forEach((m, i) => { if (!seen.has(m)) { seen.add(m); shadeLine(m, 'pp' + i); } }); }
  // ---- the ground (one fine patch round the view, one coarse one under and beyond it, 1.5–3 m lower inside so they never fight)
  const jgU = { uRdJ: { value: RDJ.map(([l, f]) => new THREE.Vector2(l, f)) }, uJO: { value: new THREE.Vector2(JO.x, JO.z) }, uDuskJ: { value: new THREE.Color(0, 0, 0) } };
  const jGroundM = (() => { const m = new THREE.MeshStandardMaterial({ color: '#b08e5e', roughness: 1 });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, jgU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform vec2 uRdJ[${RDJ.length}]; uniform vec2 uJO; uniform vec3 uDuskJ;\n` + hashGLSL + `
        float roadJ(vec2 p){ float d = 1e9; for (int i = 1; i < ${RDJ.length}; i++){ vec2 a = uRdJ[i - 1], b = uRdJ[i], ab = b - a; float k = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); d = min(d, length(p - a - ab * k)); } return d; }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float fq = vWP.z - uJO.y; totalEmissiveRadiance += diffuseColor.rgb * uDuskJ * mix(.3, 1., smoothstep(22., 70., fq)); }')   // v16: the near ground (knoll, gate, street) keeps less of the western sky — it reads as ground, darker than the far slope
        .replace('#include <map_fragment>', `#include <map_fragment>
          { vec2 lf = vec2(uJO.x - vWP.x, vWP.z - uJO.y), q = vWP.xz; vec3 N = normalize(vWN);
            float n = fb(q * .045), f = fb(q * .6), g = fb(q * 2.7 + 3.);
            vec3 c = mix(vec3(.62, .5, .33), vec3(.55, .46, .31), smoothstep(.35, .75, fb(q * .1 + 7.)));
            c = mix(c, vec3(.47, .37, .26), smoothstep(.45, .7, fb(q * .035 + 2.)) * smoothstep(40., 80., lf.y) * .6);
            float riser = smoothstep(.62, .3, N.y) * smoothstep(30., 50., lf.y); c = mix(c, vec3(.7, .6, .44), riser * .45);
            c *= mix(.82, 1.1, n) * mix(.9, 1.06, f) * mix(.94, 1.04, g);
            float rd = roadJ(lf), road = 1. - smoothstep(1.0, 1.9, rd);
            { float fy = fract(vWP.y / 3.2), tk = smoothstep(34., 62., lf.y) * (1. - smoothstep(520., 600., lf.y)) * smoothstep(4., 24., rd);
              c = mix(c, vec3(.74, .63, .47) * mix(.9, 1.1, g), smoothstep(.7, .78, fy) * (1. - smoothstep(.96, 1., fy)) * tk * (.32 + .2 * fb(q * .2 + 5.)));   // the risers' dry stone
              c *= 1. - .14 * tk * (smoothstep(.0, .03, fy) * (1. - smoothstep(.06, .16, fy))); }                                  // a dark line at each riser's foot
            c = mix(c, vec3(.8, .7, .53) * mix(.92, 1.04, f), road * .75 * (1. - .92 * smoothstep(12., 30., lf.y)));   // v16: up the hill the road is only a trace (its pale band seen down the slope read as a sourceless beam)   // v14: the pale road softer up the hill (seen end-on behind him it read as a beam); near the gate the lamps light it
            c = mix(c, vec3(.42, .36, .3) * mix(.85, 1.1, n), 1. - smoothstep(-3., -1., lf.y));
            { float rq = roadJ(lf), st = (1. - smoothstep(1.5, 2.3, rq)) * smoothstep(.6, 1.1, lf.y) * (1. - smoothstep(6.4, 7.2, lf.y)), sp = fract((lf.y - .8) / .48);   // v16: the stone steps down to the gate (treads light, risers dark)
              c *= 1. - st * (.42 * smoothstep(.6, .68, sp) * (1. - smoothstep(.92, 1., sp)) - .1 * (1. - smoothstep(.1, .5, sp)));
              vec2 sl = vec2(lf.x / 1.05 + .5 * floor(lf.y / .72), lf.y / .72), fs = fract(sl), wj = fwidth(sl);   // the gate's floor and the street: paving slabs, dark joints
              float jn = max(1. - smoothstep(0., 1.5 * wj.x + .05, min(fs.x, 1. - fs.x)), 1. - smoothstep(0., 1.5 * wj.y + .06, min(fs.y, 1. - fs.y)));
              c *= 1. - (1. - smoothstep(.6, 1.2, lf.y)) * (.38 * jn + .16 * hh(floor(sl))); }
            diffuseColor.rgb = c; }`); };
    m.customProgramCacheKey = () => 'jc-ground'; return shadeLine(m, 'jc-ground'); })();
  const gridGeo = (nx, nz, fn) => { const pos = new Float32Array((nx + 1) * (nz + 1) * 3), idx = new Uint32Array(nx * nz * 6); let n = 0;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const p = fn(i / nx, j / nz); pos[(j * (nx + 1) + i) * 3] = p.x; pos[(j * (nx + 1) + i) * 3 + 1] = p.y; pos[(j * (nx + 1) + i) * 3 + 2] = p.z; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.set([a, b, c, b, d, c], n); n += 6; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); return g; };
  const NEARB = [-400, 400, -320, 720], dIn = (f, l) => Math.min(l - NEARB[0], NEARB[1] - l, f - NEARB[2], NEARB[3] - f);
  { const tn = new THREE.Mesh(gridGeo(320, 416, (u, v) => { const l = lerp(NEARB[0], NEARB[1], u), f = lerp(NEARB[2], NEARB[3], v); return at(f, l, hJ(f, l) - 1.5 * (1 - ss(0, 30, dIn(f, l)))); }), jGroundM);
    const tf = new THREE.Mesh(gridGeo(208, 208, (u, v) => { const l = lerp(-2600, 2600, u), f = lerp(-2200, 3000, v); return at(f, l, hJ(f, l) - 1.5 - 1.5 * ss(0, 30, dIn(f, l))); }), jGroundM);
    tn.receiveShadow = tf.receiveShadow = true; tn.castShadow = true; tn.userData.sunCast = true; addJ(tn); addJ(tf); }
  // ---- olive groves on the terraces: dark grey-green crowns on short twisted trunks, in groves with gaps; none on the road, none round
  //      his place and the stretch he walks (a clear bright patch: his small figure reads on its own)
  const JST = { f: 31, l: 9.2 }, TREEJM = [];
  // v14: the shade's base line lower (the slope round his place in the gold), and a bump over the wall and the gate (+13 m to f 7, gone by f 16):
  // the gate stands in the city's shade, the arch frames the lit slope
  const SHB = 9.5;   // v14: nearer the gate (seen through its arch), so he is inside it before the end
  { const r = rng(7373), pts = [];
    for (let n = 0; n < 60000 && pts.length < 3400; n++) { const f = 26 + Math.pow(r(), 1.25) * 570, l = (r() - .5) * 900;
      if (roadDJ(f, l) < 4.5) continue; if (Math.hypot((f - JS.f) * .9, l - JS.l) < 11) continue;
      const gr = noise1(f * .012 + 4.1, 51) * .5 + noise1(l * .011 - 2.3, 53) * .5 + .5 * noise1(f * .03 + l * .027, 57);
      if (gr < -.15 || r() > .5 + .45 * ss(-.15, .45, gr)) continue; pts.push([f, l, 3.8 + r() * 2.6]); }
    const tg = new THREE.CylinderGeometry(.22, .4, 1, 6); tg.translate(0, .5, 0);
    const cg = new THREE.IcosahedronGeometry(1, 2); { const pp = cg.attributes.position; for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), y = pp.getY(k), z = pp.getZ(k), f = 1 + .22 * Math.sin(x * 7.1 + y * 3.3) * Math.sin(z * 6.3 - x * 2.1) + .12 * Math.sin(y * 13 + z * 11); pp.setXYZ(k, x * f, y * f * .9, z * f); } cg.computeVertexNormals(); }   // v14: ragged crowns
    const leafJ = shadeLine(K.std('#6e7660', { roughness: .95 }), 'jleaf'), trunkJ = shadeLine(K.std('#3a3026', { roughness: .95 }), 'jtrunk'); TREEJM.push(leafJ, trunkJ);
    const ti = new THREE.InstancedMesh(tg, trunkJ, pts.length), ci = new THREE.InstancedMesh(cg, leafJ, pts.length * 6), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    pts.forEach(([f, l, h], i) => { const p = at(f, l); p.y -= .2; ti.setMatrixAt(i, m4.compose(p, q.setFromEuler(new THREE.Euler((r() - .5) * .45, 0, (r() - .5) * .45)), V(1.2, h * .36, 1.2)));   // olives: a short thick trunk, a broad low ragged crown
      for (let k = 0; k < 6; k++) { const a = r() * 6.283, rr = (.15 + r() * .85) * h * .48; ci.setMatrixAt(i * 6 + k, m4.compose(V(p.x + Math.cos(a) * rr, p.y + h * (.42 + r() * .3), p.z + Math.sin(a) * rr), q.setFromEuler(new THREE.Euler(r(), r() * 3, r())), V(1.5, .7, 1.3).multiplyScalar((.65 + r() * .7) * h / 5)));
        c.setHSL(.19 + r() * .06, .07 + r() * .07, .4 + r() * .1); ci.setColorAt(i * 6 + k, c); } });   // v14: the olive's silver-green, lighter
    ti.castShadow = ci.castShadow = ti.receiveShadow = ci.receiveShadow = true; ti.userData.sunCast = ci.userData.sunCast = true; addJ(ti); addJ(ci); }
  // ---- the east wall (the same city: stone courses, a toothed top, towers), and the gate with its two towers and lamps
  const jStone = shadeLine(wallM('#cfb690', 'jw'), 'jw'), jStone2 = shadeLine(wallM('#bea47e', 'jw2'), 'jw2'), jHouse = shadeLine(wallM('#d2bc98', 'jh'), 'jh'), jHouse2 = shadeLine(wallM('#c2a682', 'jh2'), 'jh2');
  const jDark = K.std('#120d0a', { roughness: 1 });
  const GATEL = 8, GTW = [GATEL - 7.6, GATEL + 7.6], GR = 13.05, TOWERL = []; for (let k = -8; k <= 9; k++) if (k) TOWERL.push(GATEL + k * 44);
  const MER = [];   // merlon matrices
  const jbox = (w, h, d, f, l, y, m, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.copy(at(f, l, y + h / 2)); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; addJ(o); return o; };   // w along l, d along f
  const mer = (f, l, y, w = 1.1, h = 1.2, d = .8) => MER.push(new THREE.Matrix4().compose(at(f, l, y + h / 2), new THREE.Quaternion(), V(w, h, d)));
  { const WT = 10.5;
    for (let l0 = -330; l0 < 430; l0 += 20) { const l1 = l0 + 20, lm = (l0 + l1) / 2; if (l1 > GATEL - 11 && l0 < GR) { if (l0 < GATEL - 11) jbox(GATEL - 11 - l0, WT + 1, 4.4, 0, (l0 + GATEL - 11) / 2, -1, jStone); if (l1 > GR) jbox(l1 - GR, WT + 1, 4.4, 0, (GR + l1) / 2, -1, jStone); continue; }
      jbox(20.02, WT + 1, 4.4, 0, lm, -1, (Math.floor(l0 / 20) & 1) ? jStone : jStone2); }
    for (let l = -330; l < 430; l += 2.3) if ((l < GATEL - 11.5 || l > GR + .7) && TOWERL.every(t => Math.abs(l - t) > 4.8)) mer(1.7, l, WT);
    for (const tl of TOWERL) { jbox(8.2, 14, 9, 1.4, tl, -1, jStone2); for (let k = -3; k <= 3; k++) { mer(-3, tl + k * 1.25, 13, .8, 1.1, .7); mer(5.8, tl + k * 1.25, 13, .8, 1.1, .7); } }
    // the gate: two towers (taller), the gatehouse between, the passage (an arch on the inner face, lamp-lit inside)
    // v14: the gate towers rise to 21.6 m and carry a round arch between them (spring 14.6 m, crown 18.6 m) over the wall-walk that crosses
    // the passage (the gatehouse top, 11.4 m, its lamps on the outer parapet): from the roof the road outside is seen THROUGH the arch, and
    // on N137 he walks down it into the lamps' light and the gate's parapet takes him from sight
    const GTOP = 21.6;
    for (const tl of [GTW[0]]) { jbox(7.2, GTOP + 1, 10, 1.6, tl, -1, jStone).castShadow = false;   // (the gate stands in the hills' shade: it casts no sun shadow up the slope)
      for (let k = -2; k <= 2; k++) { mer(-3.3, tl + k * 1.45, GTOP, .9, 1.2, .7); mer(6.5, tl + k * 1.45, GTOP, .9, 1.2, .7); } for (const sd of [-1, 1]) for (let k = -2; k <= 2; k++) mer(1.6 + k * 1.9, tl + sd * 3.3, GTOP, .7, 1.2, .9); }
    { const AS = 14.6, AR = 4, half = GTW[1] - GATEL - 3.6 + .05, top = 20.8;
      const sh = new THREE.Shape(); sh.moveTo(-half, 0); sh.lineTo(-half, top - AS); sh.lineTo(half, top - AS); sh.lineTo(half, 0); sh.lineTo(AR, 0); sh.absarc(0, 0, AR, 0, Math.PI, false); sh.lineTo(-half, 0);
      const ag = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false, curveSegments: 24 }), am = new THREE.Mesh(ag, jStone); am.position.copy(at(-2.2, GATEL, AS)); am.receiveShadow = true; addJ(am); am.castShadow = false;
      const rs = new THREE.Shape(); rs.moveTo(AR + .55, 0); rs.absarc(0, 0, AR + .55, 0, Math.PI, false); rs.lineTo(-AR, 0); rs.absarc(0, 0, AR, Math.PI, 0, true); rs.lineTo(AR + .55, 0);
      const rg = new THREE.ExtrudeGeometry(rs, { depth: .32, bevelEnabled: false, curveSegments: 24 }), rm = new THREE.Mesh(rg, jStone2); rm.position.copy(at(-2.52, GATEL, AS)); rm.receiveShadow = true; addJ(rm); rm.castShadow = false;   // the archivolt: a moulded ring on the inner face
      for (const sd of [-1, 1]) jbox(.7, .45, .5, -2.35, GATEL + sd * (half - .3), AS - .45, jStone2);   // the imposts the arch springs from (on the piers only)
      for (let k = -2; k <= 3; k++) { mer(-1.8, GATEL + k * 1.55, top, .8, 1.1, .7); mer(.4, GATEL + k * 1.55, top, .8, 1.1, .7); }
      jbox(GR - GATEL - half, top + 1, 3, -.7, (GATEL + half + GR) / 2, -1, jStone).castShadow = false; }   // v16: the right pier (was a 7 m tower)
    // v16: no gatehouse in the arch — the passage floor (YG) under it, the street inside on a terrace of the upper city (both in the land's
    // material: the road's paving runs on through), two low houses each side of the street
    jbox(PLAT.l1 - PLAT.l0, YG + 1, PLAT.f1 - PLAT.f0, (PLAT.f0 + PLAT.f1) / 2, (PLAT.l0 + PLAT.l1) / 2, -1, jGroundM).castShadow = false;
    for (const [f0, f1, l0, l1, tp] of [[-4.0, -8.4, 3.95, 6.3, 12.2], [-9.3, -14.8, 3.95, 6.3, 12.0], [-8.8, -14.8, 10.6, 13.4, 11.9]]) {
      jbox(l1 - l0, tp + 1, Math.abs(f1 - f0), (f0 + f1) / 2, (l0 + l1) / 2, -1, jHouse).castShadow = false; jbox(l1 - l0 + .12, .45, Math.abs(f1 - f0) + .12, (f0 + f1) / 2, (l0 + l1) / 2, tp, jStone2).castShadow = false; }
    const mg = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(mg, jStone2, MER.length); MER.forEach((m, i) => im.setMatrixAt(i, m)); im.receiveShadow = true; im.castShadow = false; addJ(im); }
  // ---- room interiors lit by a clay lamp (the Zacchaeus door, N33): a back-faced box, warm near the flame, dark far from it
  const inUni = [];
  const inGeoM = () => { const u = { uOn: { value: 0 }, uFl: { value: 1 }, uL: { value: V() } }; inUni.push(u);
    return new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uOn, uFl; uniform vec3 uL; varying vec3 vP; void main(){ float d = length(vP - uL), k = uOn * uFl * (1.25 / (1. + d * d * .7) + .42);
        vec3 c = mix(vec3(.03, .026, .03), vec3(1., .6, .28) * 1.8, clamp(k, 0., 1.4)); c += vec3(1., .85, .6) * uOn * uFl * .8 * exp(-d * d * 6.); gl_FragColor = vec4(c, 1.); }` }); };
  // the gate's passage: seen through its inner arch, lit by a lamp inside (lit from the start of JC: the city keeps its gate lamps)
  { const g = new THREE.Group(); g.position.copy(at(-2.35, GATEL, -1)); addJ(g);
    const ins = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.4, 4.4), inGeoM()); ins.position.set(0, 3.2, 2.25); g.add(ins); ins.layers.set(LJ); ins.visible = false; g.visible = false; inUni[0].uL.value.set(.6, -.9, 1.3); inUni[0].uOn.value = 1; }
  // ---- the city: houses at every depth, a jittered grid of plots with alleys, never one row; rooms on roofs, parapets on some sides,
  //      domes, outside stairs, ovens; in the final view every house stays under the line from the lens to the wall's top (the battlements read)
  const EYEF = -80, EYEY = 16.2, WTOP = 11.7;
  const sight = f => EYEY - (EYEY - WTOP) * (f - EYEF) / -EYEF;
  const HERO = [   // the near roofs with the people and the doors [f0, f1, l0, l1, top]
    [-52, -45, -4.6, 2.6, 12.4], [-50.5, -44.5, 3.4, 9.4, 11.6], [-43, -36, -5.4, 2.8, 12.6], [-41, -34, 3.6, 9.6, 12.0],
    [-33, -26, -9, -2.6, 15.0], [-31.5, -24.5, -1.4, 5.0, 11.2], [-28.5, -21.5, 6.5, 13, 10.6], [-86, -77.6, -6, 5, 14.5]];   // nearer rows lower: every roof and door shows above the one in front
  const inHero = (f, l, pad) => HERO.some(([f0, f1, l0, l1]) => f > f0 - pad && f < f1 + pad && l > l0 - pad && l < l1 + pad);
  const LVIEW = d => .036 * d;   // the final view's centre line (l at distance d from the lens)
  const HOUSESJ = [];
  { const r = rng(2468), B = [], U = [], PA = [], DO = [], ST = [], CB = [], CU = [];
    const house = (fc, lc, w, d, top, ry, o = {}) => { const base = Math.min(hJ(fc - d / 2, lc), hJ(fc + d / 2, lc)) - 1.2, h = top - base, q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry);
      B.push(new THREE.Matrix4().compose(at(fc, lc, base + h / 2), q, V(w, h, d))); const k = .78 + r() * .3; CB.push(new THREE.Color(k, k * (.95 + r() * .05), k * (.86 + r() * .1)));
      HOUSESJ.push({ f: fc, l: lc, w, d, top });
      const loc = (df, dl, y) => { const p = at(fc, lc, y); const v = V(-dl, 0, df).applyQuaternion(q); return p.add(v); };
      if (o.room !== false && r() < (o.room ? 1 : .4)) { const uw = w * (.38 + r() * .2), ud = d * (.38 + r() * .2), uh = 2.3 + r() * .6, sdl = (r() < .5 ? -1 : 1) * (w - uw) / 2 * .9, sdf = (r() < .6 ? 1 : -1) * (d - ud) / 2 * .9;
        U.push(new THREE.Matrix4().compose(loc(sdf, sdl, top + uh / 2), q, V(uw, uh, ud))); CU.push(new THREE.Color(k * .97, k * .93, k * .85));
        if (r() < .25) DO.push(new THREE.Matrix4().compose(loc(sdf, sdl, top + uh), q, V(1, 1, 1).multiplyScalar(Math.min(uw, ud) * .42))); }
      else if (r() < .14) DO.push(new THREE.Matrix4().compose(loc((r() - .5) * d * .3, (r() - .5) * w * .3, top), q, V(1, 1, 1).multiplyScalar(Math.min(w, d) * (.22 + r() * .1))));
      if (o.par !== false && r() < .6) for (const [sf, sl, pw, pd] of [[d / 2, 0, w, .22], [-d / 2, 0, w, .22], [0, w / 2, .22, d], [0, -w / 2, .22, d]]) if (r() < .7) PA.push(new THREE.Matrix4().compose(loc(sf, sl, top + .25), q, V(pw + .05, .5, pd + .05)));
      if (o.stair !== false && r() < .22 && h > 4) { const sd = r() < .5 ? -1 : 1, a = Math.atan2(h, d * .92) * (r() < .5 ? -1 : 1), len = Math.hypot(h, d * .92);   // an outside stair up one side
        ST.push(new THREE.Matrix4().compose(loc(0, sd * (w / 2 + .55), base + h / 2), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a)), V(1.0, .45, len))); } };
    for (const [f0, f1, l0, l1, top] of HERO) house((f0 + f1) / 2, (l0 + l1) / 2, l1 - l0, f1 - f0, top, 0, { room: false, par: false, stair: false });
    for (let f = -9; f > -112; f -= 8.6 + r() * 2.2) for (let l = -130 + r() * 5; l < 330; l += 7.4 + r() * 2.6) {
      if (r() < .12) continue; const fc = f - 4.3 + (r() - .5) * 2, lc = l + 3.7 + (r() - .5) * 2, w = 4.6 + r() * 3.6, d = 5 + r() * 3.4;
      if (inHero(fc, lc, 3.5) || fc - d / 2 < -112 || fc + d / 2 > -6.5) continue;
      if (fc + d / 2 > PLAT.f0 - 1 && lc + w / 2 > PLAT.l0 - .5 && lc - w / 2 < PLAT.l1 + .5) continue;   // v16: the street's terrace
      const dd = fc - EYEF, inView = dd > 2 && Math.abs(lc - LVIEW(dd)) < dd * .2 + 6;
      let top = Math.min(hJ(fc, lc), hJ(fc - d / 2, lc)) + 4.4 + r() * r() * 4.6 + (r() < .14 ? 2.8 : 0);
      if (inView) top = Math.min(top, sight(fc + d / 2) - .6 - (r() < .5 ? r() * 2.2 : 0));
      if (Math.hypot(fc - EYEF, lc) < 9) continue;
      house(fc, lc, w, d, top, (r() - .5) * .16, { room: inView && dd < 75 ? false : undefined }); }
    const bg = new THREE.BoxGeometry(1, 1, 1), dg = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const inst = (geo, m, L, C) => { const im = new THREE.InstancedMesh(geo, m, L.length); L.forEach((mm, i) => { im.setMatrixAt(i, mm); if (C) im.setColorAt(i, C[i]); }); im.castShadow = im.receiveShadow = true; addJ(im); return im; };
    inst(bg, jHouse, B, CB); inst(bg, jHouse2, U, CU); inst(bg, jStone2, PA); inst(dg, jHouse, DO); inst(bg, jStone2, ST); }
  // ---- rooms on the near roofs: walls 0.22 m, a doorway (0.86 × 1.95) facing the lens, a leaf that swings in flat against the inside of the
  //      front wall (hidden once open: the doorway reads plain), a clay lamp on a ledge in line with the door
  const ROOMSJ = [   // [house, front f, centre l, width, door offset, height]
    [4, -31.4, -4.6, 2.6, .4, 2.45], [0, -50.4, -2.4, 2.5, .4, 2.55], [2, -40.0, 0, 2.3, .35, 2.6], [5, -29.4, 2.6, 2.6, -.3, 2.45]];
  const DOORS = [], woodJ = K.std('#140e0a', { roughness: .95 });
  ROOMSJ.forEach(([hi, f0, l, w, dx, Hh], n) => { const y0 = HERO[hi][4], D = 2.8, dw = .86, dh = 1.95, th = .22;
    const g = new THREE.Group(); g.position.copy(at(f0, l, y0)); addJ(g);   // local: +z = away from the lens (east), −x = right … (the group is unrotated: x = −l)
    const bx = (bw, bh, bd, x, y, z, m = jHouse) => { const o = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.layers.set(LJ); g.add(o); return o; };
    bx(w, Hh, th, 0, Hh / 2, D - th / 2); bx(th, Hh, D, -w / 2 + th / 2, Hh / 2, D / 2); bx(th, Hh, D, w / 2 - th / 2, Hh / 2, D / 2);
    bx(w + .3, .24, D + .3, 0, Hh + .12, D / 2, jHouse2);
    const xd = -dx, xl = xd - dw / 2, xr = xd + dw / 2; bx(xl + w / 2, Hh, th, (-w / 2 + xl) / 2, Hh / 2, th / 2); bx(w / 2 - xr, Hh, th, (xr + w / 2) / 2, Hh / 2, th / 2);
    bx(dw, Hh - dh, th, xd, dh + (Hh - dh) / 2, th / 2);
    const inside = new THREE.Mesh(new THREE.BoxGeometry(w - 2 * th - .04, Hh - .06, D - 2 * th - .04), inGeoM()); inside.position.set(0, Hh / 2, D / 2); inside.layers.set(LJ); g.add(inside);
    const lampL = V(xd + .1, .95, D - th - .12), ui = inUni[inUni.length - 1]; ui.uL.value.copy(lampL).sub(inside.position);
    bx(.36, .06, .2, lampL.x, lampL.y - .07, lampL.z + .02, woodJ);
    // the leaf: hinged on the doorway's right jamb (x = xr, seen from the lens: its left edge) on the inside face; it swings in through 170°
    const pivot = new THREE.Group(); pivot.position.set(xr, 0, th + .04); g.add(pivot);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(dw - .02, dh - .02, .06), woodJ); leaf.position.set(-(dw - .02) / 2, dh / 2, 0); leaf.castShadow = true; leaf.layers.set(LJ); pivot.add(leaf);
    const wl = lampL.clone().add(g.position);
    const halo = film.lamp(wl.clone().add(V(0, .06, 0)), '#ffb060', { power: 0, size: .35, fog: 1 });
    DOORS.push({ pivot, wl, halo, n: inUni.length - 1, f0, l: l + dx }); });
  // ---- lamp flames (hard teardrops: white-yellow core, orange edge) — the source of every warm light in the frame
  const NLF = 16, lfPos = new Float32Array(NLF * 3), lfA = new Float32Array(NLF), lfS = new Float32Array(NLF);
  const lfU = { uPx: { value: 1000 } };
  const lflames = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(lfPos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(lfA, 1)); g.setAttribute('aSz', new THREE.BufferAttribute(lfS, 1));
    const m = new THREE.ShaderMaterial({ uniforms: lfU, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aA, aSz; uniform float uPx; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 3., 48.); vA = aA; }`,
      fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - .5; c.x *= 1.9; c.y = c.y * 1.15 + .08 * (c.y > 0. ? 1. : 0.); float r = dot(c, c), a = exp(-r * 30.) + .25 * exp(-r * 8.);
        gl_FragColor = vec4(mix(vec3(1., .5, .16), vec3(1., .93, .72), exp(-r * 70.)) * 2.6, a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; addJ(p); return p; })();
  // the gate's lamps: on poles above the outer corners of its towers (their flames show over the battlements) — they light the road outside
  const GLAMP = [at(-3.0, GATEL - 3.3, YG + 2.5), at(-3.0, GATEL + 3.3, YG + 2.5)];   // v16: on posts at the passage's inner end (the street's first lamps)
  { const pm = K.std('#1c140e', { roughness: 1 }); for (const p of GLAMP) { const o = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, 2.5, 5), pm); o.position.copy(p).add(V(0, -1.25, 0)); addJ(o); o.castShadow = false;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.22, .16, .2, 8), pm); b.position.copy(p).add(V(0, -.08, 0)); addJ(b); } }
  // their light: a cone from each lamp out and up the road (a point light lit the towers' sides beside it into glowing slabs)
  // v14 (blind check: the orange cone up the slope read as the city burning again): a small warm-yellow pool on the last stretch of road
  // before the gate, the size of a door lamp's — no beam up the hill, no glow over the wall
  const GPOW = +(QS.get('gpow') || 5), SPOW = +(QS.get('spow') || 3);
  const gatePL = GLAMP.map(p => { const L = new THREE.PointLight(col('#ffd27a'), 0, 9, 2); L.position.copy(p).add(V(0, .3, 0)); S.add(L); return L; });
  // v16: two wall lamps down the street (on the houses' fronts), the same flames and light
  const SLAMP = [at(-6.2, 6.45, YG + 2.1), at(-11.6, 10.45, YG + 2.1)];
  { const pm = K.std('#1c140e', { roughness: 1 }); for (const p of SLAMP) { const b = new THREE.Mesh(new THREE.BoxGeometry(.34, .06, .14), pm); b.position.copy(p).add(V(0, -.1, 0)); addJ(b); b.castShadow = false; } }
  const streetPL = SLAMP.map(p => { const L = new THREE.PointLight(col('#ffd27a'), 0, 7, 2); L.position.copy(p).add(V(0, .25, 0)); S.add(L); return L; });
  const streetGlow = SLAMP.map(p => film.lamp(p.clone().add(V(0, .14, 0)), '#ffd080', { power: 0, size: .25, fog: 1 }));
  const gateGlow = GLAMP.map(p => film.lamp(p.clone().add(V(0, .16, 0)), '#ffd080', { power: 0, size: .3, fog: 1 }));
  // ---- the roof people (new figures, nobody from the procession), each one evening task; readable silhouettes (≈ 8–10 % of the frame)
  // v14 (blind check: "shapeless cones"): each in two tones — a light veil / head cloth over a dark robe, so the head, the tied band, the
  // shoulders and the raised arms read against the dark roofs on a phone; every material takes the city's shade (shadeLine)
  const rpM = (hex, key) => shadeLine(rimSun(K.std(hex, { roughness: .95, side: THREE.DoubleSide }), 'rp' + key), 'rp' + key);
  const mkRP = (r, kind, robe, cloth, h) => { const o = { h, mat: rpM(robe, robe.slice(1)), cloth: rpM(cloth, cloth.slice(1)), face: faceM };
    if (kind === 'woman') { const g = P.robeMan({ ...o, broad: .88, head: 'veil' }); g.userData.kind = 'woman'; return g; }
    const child = kind === 'child', g = P.robeMan({ ...o, broad: child ? .9 : 1.12, head: 'cloth', child }); P.headwear(g, 'cloth', { mat: o.cloth }); tidyCloth(g); g.userData.kind = kind; return g; };
  const RPJ = (() => { const r = rng(1313), mk = (fn, o) => { const g = fn(r); addJ(g); g.userData.jc = o; return g; };
    return { wash: mk(rr => mkRP(rr, 'woman', '#3e3030', '#d2c6ae', 1.56), { f: -50.9, l: .5, y: HERO[0][4] }), oven: mk(rr => mkRP(rr, 'woman', '#3a302c', '#a89884', 1.52), { f: -36.2, l: 4.9, y: HERO[3][4] }),
      lamp: mk(rr => mkRP(rr, 'man', '#342a24', '#c4b496', 1.74), { f: -39.9, l: 4.0, y: HERO[3][4] }), child: mk(rr => mkRP(rr, 'child', '#5a4434', '#c8b898', 1.12), { y: HERO[5][4] }),
      walker: mk(rr => mkRP(rr, 'man', '#2e2620', '#a8987e', 1.72), { y: HERO[2][4] }) }; })();
  const lineY = RPJ.wash.userData.jc.y + 1.86, LINEJ = [at(-50.2, -.45, lineY), at(-50.2, 1.65, lineY)];
  { const pm = shadeLine(K.std('#2a2018', { roughness: .9 }), 'jpole'); for (const p of LINEJ) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, 1.95, 6), pm); pole.position.copy(p).add(V(0, -.95, 0)); addJ(pole); }
    const ln = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, LINEJ[0].distanceTo(LINEJ[1]), 4), pm); ln.position.copy(LINEJ[0]).lerp(LINEJ[1], .5); ln.quaternion.setFromUnitVectors(V(0, 1, 0), LINEJ[1].clone().sub(LINEJ[0]).normalize()); addJ(ln); }
  // the washing: cloths folded over the line (sagging, creased, in the city's shade — v13's flat sunlit squares read as glowing panels)
  const clothJ = ['#b0a690', '#7a4c40', '#9a947e', '#4e5466'].map((c, i) => shadeLine(K.std(c, { roughness: 1, side: THREE.DoubleSide }), 'jcl' + i));
  const clothGeo = (() => { const g = new THREE.PlaneGeometry(.56, .62, 6, 6).translate(0, -.31, 0), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k); p.setZ(k, .035 * Math.sin(x * 23 + 1.3) * (-y / .62) + .02 * Math.sin(x * 41)); p.setY(k, y - .05 * (1 - Math.pow(x / .28, 2)) * (-y / .62) + .03 * Math.sin(x * 17) * (-y / .62)); }
    g.computeVertexNormals(); return g; })();
  const CLOTHJ = [.12, .38, .62, .88].map((k, i) => { const m = new THREE.Mesh(clothGeo, clothJ[i]); m.userData.k = k; m.castShadow = true; addJ(m); return m; });
  const basketJ = new THREE.Mesh(new THREE.CylinderGeometry(.26, .2, .28, 10), shadeLine(K.std('#5a4430', { roughness: 1 }), 'jbasket')); addJ(basketJ);
  const lampBodyJ = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), shadeLine(K.std('#5a3a26', { roughness: 1 }), 'jlampb')); lampBodyJ.scale.set(1.4, .6, 1); addJ(lampBodyJ);
  // v14: the lamp he carries lights him (a real light at its flame: his arm, his robe's front, the roof round his feet)
  const handPL = new THREE.PointLight(col('#ffd27a'), 0, 3.2, 2); S.add(handPL);
  // ovens on the roofs (a clay dome, its mouth glowing) and their smoke, drifting east on the evening air
  const OVENS = [[-35.4, 6.0, HERO[3][4]], [-46.5, 1.8, HERO[0][4]], [-27.6, -.6, HERO[5][4]], [-27, 9.6, HERO[6][4]]].map(([f, l, y]) => ({ p: at(f, l, y), m: at(f - .5, l, y + .2) }));
  { const om = jHouse2; for (const o of OVENS) { const ov = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), om); ov.position.copy(o.p); ov.castShadow = true; addJ(ov); } }
  const NOS = 40 * OVENS.length, osPos = new Float32Array(NOS * 3), osSz = new Float32Array(NOS), osA = new Float32Array(NOS);
  const osU = { uPx: { value: 1000 }, uC: { value: col('#6a6878', 1) } };
  const ovenSmoke = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(osPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(osSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(osA, 1));
    const m = new THREE.ShaderMaterial({ uniforms: osU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA; uniform float uPx; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 300.); vA = aA; }`,
      fragmentShader: `uniform vec3 uC; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float a = exp(-dot(c, c) * 9.) - .03; if (a <= 0.) discard; gl_FragColor = vec4(uC, a * vA); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; addJ(p); return p; })();
  function ovenAt(t) { OVENS.forEach((o, k) => { for (let j = 0; j < 40; j++) { const i = k * 40 + j, L = 6, age = ((t / L + j / 40 + k * .29) % 1) * L, kk = age / L;
      const p = o.p.clone().addScaledVector(DFJ, .3 * age + .05 * age * age).addScaledVector(RFJ, .12 * Math.sin(age * 1.1 + j + k)).add(V(0, .55 + .55 * age, 0));
      osPos.set([p.x, p.y, p.z], i * 3); osSz[i] = .2 + .7 * kk; osA[i] = .24 * ss(0, .06, kk) * (1 - ss(.3, 1, kk)); } });
    osU.uPx.value = (H / 2) / Math.tan(cam.fov * D2R / 2); const g = ovenSmoke.geometry; g.attributes.position.needsUpdate = g.attributes.aSz.needsUpdate = g.attributes.aA.needsUpdate = true; }
  // the poses — every one a function of t; feet planted (a body moves exactly L per half stride: walks are warped in time, never slid)
  const faceFL = (df, dl) => face(DFJ.x * df + RFJ.x * dl, DFJ.z * df + RFJ.z * dl);   // a heading in the set's frame (df east, dl right)
  const handW = (g, v) => { g.updateMatrix(); return v.clone().applyMatrix4(g.matrix.clone().invert()); };
  const planted = (D, T0, T1, t) => D * (u => u * u * u * (u * (6 * u - 15) + 10))(clamp((t - T0) / (T1 - T0)));
  function roofPeopleAt(t) {
    // the laundry: side-on to us, she reaches up to a cloth, draws it down and lays it in the basket — four cloths, one after another
    { const g = RPJ.wash, o = g.userData.jc, s = g.userData.s; g.position.copy(at(o.f, o.l, o.y)); g.rotation.y = faceFL(-.3, 1);
      const base = basketJ.position.copy(at(o.f - .2, o.l - .55, o.y + .14));
      const T0 = T.sw + .2, per = 3.1, id = P.idle(t, .4, { s }); /* v14: four cloths back to back (33.0 → 46.4 s) */ let hands = null, hW = 0, lean = 0, head = [-.05, 0];
      CLOTHJ.forEach((c, i) => { const hang = LINEJ[0].clone().lerp(LINEJ[1], c.userData.k), a = T0 + [1.9, 5.3, 8.7, 12.1][i], u = (t - a) / per;
        if (u < .3) { c.position.copy(hang); c.rotation.set(0, Math.PI / 2 * 0, Math.sin(t * 1.3 + i) * .04); c.scale.set(1, 1, 1); if (u >= 0) { hands = hang.clone().add(V(0, -.04, 0)); hW = ss(0, .26, u); head = [.35 * hW, 0]; lean = .04 * hW; } return; }
        if (u < .75) { const k = ss(.3, .75, u), h = hang.clone().lerp(base.clone().add(V(0, .6, 0)), k); h.y += .25 * Math.sin(Math.PI * k); c.position.copy(h); c.rotation.set(0, 0, 0); c.scale.set(1, lerp(1, .45, k), 1); hands = h.clone().add(V(0, -.05, 0)); hW = 1; head = [lerp(.35, -.25, k), 0]; lean = lerp(.04, -.22, k); return; }
        c.position.copy(base).add(V(0, .15 + i * .05, 0)); c.rotation.set(-Math.PI / 2, 0, 0); c.scale.set(.7, .45, 1);
        if (u < 1) { const k = ss(.75, 1, u); hands = base.clone().add(V(0, .3 + .25 * k, 0)); hW = 1 - k; head = [-.25 * (1 - k), 0]; lean = -.22 * (1 - k); } });
      const hl = hands ? handW(g, hands) : null; P.pose(g, { ...id, lean, head, hands: hl ? [V(hl.x - .12, hl.y, hl.z), hl] : null, handsW: [hW * .8, hW] }); }
    // the oven: a woman bends to the oven's mouth, feeds it, straightens and looks down into the street (a 4.4 s cycle)
    { const g = RPJ.oven, o = g.userData.jc, s = g.userData.s; g.position.copy(at(o.f, o.l, o.y)); g.rotation.y = faceFL(.15, 1);
      const c = ((t + 1.3) % 4.4) / 4.4, b = ss(.05, .3, c) * (1 - ss(.55, .8, c)), id = P.idle(t, .8, { s });
      const tip = handW(g, OVENS[0].m.clone().add(V(0, .15, 0)));
      P.pose(g, { ...id, lean: -.55 * b, bob: -.06 * b, head: [lerp(-.05, .25, b), .25 * (1 - b) * Math.sin(t * .6)], hands: [null, tip], handsW: [0, b * .95], swing: [.05, 0] }); }
    // the lamp: a man walks right across the roof, a small clay lamp held out before him, stops, turns (toward us) and walks back — v14: the
    // hold had five still seconds; the lamp lights him (handPL). Every step planted (distance → stride phase); each walk ends on a whole step
    { const g = RPJ.lamp, o = g.userData.jc, s = g.userData.s, Tg = 1.15, n = 9, D = 3.2, L = D / n, tA = T.n135b + 1.5, tB = tA + 5, tC = tB + .5, tD = tC + 1.6, tE = tD + .3, tF = tE + 5;
      const d1 = planted(D, tA, tB, t), d2 = planted(D, tE, tF, t), turn = sine(clamp((t - tC) / (tD - tC)));
      g.position.copy(at(o.f, o.l + d1 - d2, o.y)); g.rotation.y = Math.PI / 2 - Math.PI * turn;
      const w = P.walk(g, (d1 + d2) / L * Tg / 2, 0, { T: Tg, L }), hand = V(.1 * s, 1.16 * s, -.4 * s), lift = .06 * s * Math.sin(Math.PI * turn);
      P.pose(g, { ...w, lean: w.lean * .5, head: [-.12, .3 * Math.sin(Math.PI * turn)], hands: [null, hand.clone().add(V(0, lift, 0))], swing: [w.swing[0] * .9, 0] });
      g.updateMatrix(); const hw = hand.clone().add(V(0, lift, 0)).applyMatrix4(g.matrix); lampBodyJ.position.copy(hw).add(V(0, .03, 0)); lampBodyJ.rotation.y = g.rotation.y; o.flame = hw.clone().add(V(0, .13, 0));
      handPL.position.copy(o.flame).add(V(0, .05, 0)); handPL.intensity = HANDI * (.9 + .1 * Math.sin(t * 9.1) * Math.sin(t * 4.7)); }
    // the child runs round the room on his roof (in front of it, round its far side and out again — hidden behind it a third of the time)
    { const g = RPJ.child, o = g.userData.jc, R0 = ROOMSJ[3], cf = R0[1] + 1.4, cl = R0[2], a = 2.25, b = 2.4, v = 2.4, Tg = .56, L = v * Tg / 2;   // v14: a wider loop — out in the open both sides of the room
      const per = 2 * Math.PI * Math.sqrt((a * a + b * b) / 2) / v, ph = ((t - T.n135b) / per) * 2 * Math.PI + 2.2;
      g.position.copy(at(cf - b * Math.cos(ph), cl + a * Math.sin(ph), o.y)); const vf = b * Math.sin(ph), vl = a * Math.cos(ph); g.rotation.y = faceFL(vf, vl);
      const w = P.walk(g, t, 0, { T: Tg, L }); P.pose(g, { ...w, lean: -.16, swing: w.swing.map(x => x * 1.5), head: [.05, 0] }); }
    // the walker: stands in the dark by the room's left side; when its door is lit he walks round to it, in, and aside behind the wall
    { const g = RPJ.walker, o = g.userData.jc, s = g.userData.s, R0 = ROOMSJ[2], f0 = R0[1], doorL = R0[2] + R0[4], Tg = 1.15, L = .46, w0 = R0[3];
      const P0 = [f0 + 1.0, R0[2] + w0 / 2 + .6], P1 = [f0 - .7, R0[2] + w0 / 2 + .5], P2 = [f0 - .7, doorL], P2i = [f0 + 1.0, doorL], P3i = [f0 + 1.05, doorL - .75];
      const seg = [P0, P1, P2, P2i, P3i], len = []; let tot = 0; for (let i = 1; i < seg.length; i++) { len.push(Math.hypot(seg[i][0] - seg[i - 1][0], seg[i][1] - seg[i - 1][1])); tot += len[i - 1]; }
      const D = Math.round(tot / L) * L, d = planted(D, T.walker[0], T.walker[1], t) * tot / D;
      let k = d, i = 0; while (i < len.length - 1 && k > len[i]) { k -= len[i]; i++; } const A = seg[i], Bq = seg[i + 1], u = clamp(k / len[i]);
      g.position.copy(at(lerp(A[0], Bq[0], u), lerp(A[1], Bq[1], u), o.y));
      const hd = [Bq[0] - A[0], Bq[1] - A[1]], hn = seg[Math.min(seg.length - 1, i + 2)], nd = hn ? [hn[0] - Bq[0], hn[1] - Bq[1]] : hd, tb = ss(.75, 1, u) * (i < len.length - 1 ? .5 : 0);
      const h0 = faceFL(hd[0], hd[1]), h1 = faceFL(nd[0], nd[1]); g.rotation.y = d <= 0 ? faceFL(-.7, -1) : h0 + Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0)) * tb;
      const w = P.walk(g, d / (L * 2 / Tg), 0, { T: Tg, L });
      P.pose(g, d <= 0 ? { ...P.idle(t, .7, { s }), head: [-.2, .1] } : { ...w, head: [-.08, 0] }); }
  }
  // him: standing on the road below the city, facing it; on N137 he comes down the road toward the gate (gait eased in; feet planted)
  const JK = 1.15, JCOL0 = [jRobe.color.clone(), jCloth.color.clone()];
  // v16 (owner #120): His way — from His place on the knoll down the road diagonally to the gate, under the arch (His feet on its floor),
  // and up the lamp-lit street toward us; a Catmull-Rom curve through [l, f] points, sampled by arclength (heading = its tangent)
  const JPATH = (() => { const K0 = [[JS.l, JS.f], [13.4, 7.4], [10.4, 5.6], [9.1, 1.4], [8.5, -2.4], [8.4, -7], [8.4, -14]], P2 = [K0[0], ...K0, K0[K0.length - 1]], pts = [];
    for (let i = 1; i < P2.length - 2; i++) for (let k = 0; k < 24; k++) { const u = k / 24, [a, b, c, d] = [P2[i - 1], P2[i], P2[i + 1], P2[i + 2]];
      pts.push([0, 1].map(j => .5 * (2 * b[j] + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u * u * u))); }
    pts.push(K0[K0.length - 1]); const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L }; })();
  const roadDown = s => { const { pts, L } = JPATH; s = clamp(s, 0, L[L.length - 1]); let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const k = clamp((s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])), [al, af] = pts[i - 1], [bl, bf] = pts[i];
    const j = Math.min(pts.length - 1, i + 1), h = Math.max(0, i - 2), dl = lerp(bl - pts[h][0], pts[j][0] - al, k), df = lerp(bf - pts[h][1], pts[j][1] - af, k); return { l: lerp(al, bl, k), f: lerp(af, bf, k), dl, df }; };
  const JTG = .96, JLS = .71;   // v16: 1.7 m/s, a steady walk (v14 1.36 m/s) — the way is ~21 m in ~12 s; behind the pier ≈ 1.2 s
    // a steady walk: 0.74 m steps (scaled) at 1.08 s strides
  const jTau = t => { const a = T.jWalk, e = 1.4; return t <= a ? 0 : t < a + e ? e * rampI((t - a) / e) : e * .5 + (t - a - e); };
  const jDist = t => jTau(t) / (JTG / 2) * JLS * JK;
  const jPosC = t => { const q = roadDown(jDist(t)); return at(q.f, q.l, hW(q.f, q.l)); };
  // v14 (blind check: "he floats"): a short soft contact shadow on the road round his feet (the shade of the open twilight sky under a
  // body; it spreads to both sides and a little in front, where the lens sees it below the robe) — it moves with him, laid on the slope
  const jShadow = (() => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uA: { value: .8 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uA; varying vec2 vUv; void main(){ vec2 c = (vUv - vec2(.5, .47)) * vec2(2., 2.2); float a = exp(-dot(c, c) * 3.6); gl_FragColor = vec4(vec3(.06, .045, .07), a * uA); }' });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.8).rotateX(-Math.PI / 2), m); o.renderOrder = 2; addJ(o); return o; })();
  function jPoseC(t) {
    const s = J.userData.s, a = T.jWalk, tau = jTau(t), q = roadDown(jDist(t)), p = at(q.f, q.l, hW(q.f, q.l)); J.position.copy(p); J.scale.setScalar(JK);
    { const d = .6, gf = (hW(q.f + d, q.l) - hW(q.f - d, q.l)) / (2 * d), gl = (hW(q.f, q.l + d) - hW(q.f, q.l - d)) / (2 * d), n = V(gl, 1, -gf).normalize();
      jShadow.quaternion.setFromUnitVectors(V(0, 1, 0), n); jShadow.position.copy(p).addScaledVector(n, .2); }
    const yCity = faceFL(-1, -.05), yRoad = faceFL(q.df, q.dl), k = ss(a, a + 1.2, t); J.rotation.y = yCity + Math.atan2(Math.sin(yRoad - yCity), Math.cos(yRoad - yCity)) * k;
    const id = P.idle(t, .3, { s }), w = P.walk(J, tau, 0, { T: JTG, L: JLS }), k0 = 1 - ss(a, a + 1.6, t);
    P.pose(J, { ...(tau > 0 ? w : { ...id, feet: [{ u: JLS / 2, lift: 0 }, { u: -JLS / 2, lift: 0 }] }), head: [lerp(-.25, -.1, ss(a, a + 2, t)), 0], lean: (tau > 0 ? w.lean : 0) * (1 - k0) - .08 * k0, swing: tau > 0 ? w.swing.map(v => v * .8 * (1 - k0) + .03 * k0) : [.03, .03], breath: P.breath(t, .3) });
  }
  // ---- the camera: on its roof; the turn (left, from the south-east over the roofs to the Mount) ends on him by 33.5 s; a slow drift
  //      right in the hold (parallax on the roofs); N137: the lens closes in on him (33° → 15.5°) and follows him down to the gate
  const EYE = at(EYEF, 0, EYEY);
  const aimDir = (pos, tgt, fov, xT, yT) => { const hf = 2 * Math.atan(Math.tan(fov / 2 * D2R) * W / H) / D2R, dT = V(tgt.x - pos.x, 0, tgt.z - pos.z), dist = dT.length(); dT.normalize();
    return { dir: rotY(dT, (xT - W / 2) / (W / 2) * hf / 2), pitch: Math.atan2(tgt.y - pos.y, dist) / D2R + (yT - H / 2) / (H / 2) * fov / 2 }; };
  // v16: the hold keeps v14's clock (its drift and creep end at v14's set-off, N137 + .2 s); He stands right of the gate (JXT); from His
  // set-off the lens follows Him down to the gate and into the street, rising 1.6 m (the street's floor shows over the near roofs) and
  // closing in to 24° (He stays under 8 % of the frame)
  const FOVH = 33, FOVZ = 24, JXT = .74 * W, JYT = .37 * H, JW14 = () => T.n137 + .2;
  const trap = (u, a = .12) => (u <= 0 ? 0 : u >= 1 ? 1 : (u < a ? u * u / (2 * a) : u < 1 - a ? u - a / 2 : 1 - a - (1 - u) * (1 - u) / (2 * a)) / (1 - a));   // eased in/out, steady between
  const camPosC = t => { const dr = trap((t - (T.turn[1] - 1.8)) / (JW14() + 2.2 - (T.turn[1] - 1.8))), pz = sine(clamp((t - T.jWalk) / (T.end - T.jWalk)));
    return EYE.clone().addScaledVector(RFJ, 6 * dr).addScaledVector(DFJ, 8 * dr + 1.8 * pz).add(V(0, -.4 * dr + 5 * pz, 0)); };
  const FOVJ = 30.5, fovHold = t => lerp(46, FOVH, sine(clamp((t - T.sw) / (T.turn[1] - T.sw)))) * lerp(1, FOVJ / FOVH, sine(clamp((t - T.turn[1] + .6) / (JW14() - T.turn[1] + .6))));
  const fovC = t => fovHold(t) * Math.pow(FOVZ / FOVJ, sine(clamp((t - T.jWalk - .2) / (T.end - .9 - T.jWalk))));
  function camC(t) {
    const pos = camPosC(t), fov = fovC(t), tn = Math.max(t, T.jWalk), zx = sine(clamp((t - T.jWalk - .6) / 7.5));
    const tg = jPosC(tn).add(V(0, .95 * JK * 1.78, 0)), A = aimDir(pos, tg, fov, lerp(JXT, .56 * W, zx), lerp(JYT, .41 * H, sine(clamp((t - T.jWalk) / (T.end - T.jWalk)))));
    // v14 (blind check: up to 33°/s in the open): 62° → 45° under the overlay's full cover (T.turnH), then 45° → 0 decelerating from 20°/s
    const tH = T.turn[0] + T.turnH, yo = t < tH ? lerp(62, 45, sine(clamp((t - T.turn[0]) / T.turnH))) : 45 * Math.pow(1 - clamp((t - tH) / (T.turn[1] - tH)), 3);   // (cubic: 20°/s at the reveal, a long slow settle to ≈ 37.8 s)
    const dir = rotY(A.dir, -yo), pitch = lerp(A.pitch, 2.5, yo / 62);
    const d = V(dir.x * Math.cos(pitch * D2R), Math.sin(pitch * D2R), dir.z * Math.cos(pitch * D2R));
    return { pos, look: pos.clone().addScaledVector(d, 600), fov };
  }
  let camX = null;   // scratch camera: a pose solved from t alone
  function poseX(c) { if (!camX) camX = cam.clone(); camX.fov = c.fov; camX.aspect = cam.aspect; camX.updateProjectionMatrix(); camX.position.copy(c.pos); camX.up.set(0, 1, 0); camX.lookAt(c.look); camX.updateMatrixWorld(true); return camX; }
  // ---- light: the sun low in the west behind the lens; only the Mount keeps it; N136 the shade climbs off it over 3 s, the sky cools
  const SUNJ = sunAt(V(.28, 0, -1).normalize(), 3.6);
  const SHE = []; { let em = -1; for (let f = 30; f <= 620; f += 2) { em = Math.max(em, Math.atan2(hJb(f, JST.l) - EYEY, f - EYEF)); SHE.push([f, em]); } }   // the slope's height in the frame (elevation from the lens) by distance
  function lightC(t) {
    const g = clamp((t - T.gold[0]) / (T.gold[1] - T.gold[0])), gl = g * g * (3 - 2 * g) * .35 + g * .65, gOff = 1 - ss(.7, 1, g);
    const dusk = ss(T.gold[0] - .2, T.gold[1] + 2.6, t), dk = ss(T.end - 2.2, T.end, t);
    { const u = clamp((t - T.gold[0]) / (T.gold[1] - T.gold[0])), ue = u * u * (3 - 2 * u) * .3 + u * .7, E = lerp(SHE[0][1], SHE[SHE.length - 1][1], ue); let i = 1; while (i < SHE.length - 1 && SHE[i][1] < E) i++;
      const [fa, ea] = SHE[i - 1], [fb2, eb] = SHE[i], fe = lerp(fa, fb2, clamp((E - ea) / Math.max(1e-6, eb - ea)));
      SHU.uShOn.value = 1; SHU.uShY.value = SHB + (Math.max(SHB, hJb(fe, JST.l) - .06 * fe + 1.5) + 60 * ss(.88, 1, u) - SHB) * ss(0, .14, u); SHU.uShW.value = lerp(4.5, 7, u); }   // the edge's height in the frame rises at a steady rate
    SUN = SUNJ.clone(); SKY.sunDir.value.copy(SUN);
    sunL.target.position.copy(at(260, 0, 60)); sunL.position.copy(sunL.target.position).addScaledVector(SUN, 1300);
    { const c = sunL.shadow.camera; if (c.top !== 110 || c.right !== 360 || c.far !== 2800) { Object.assign(c, { left: -360, right: 360, top: 110, bottom: -110, near: 1, far: 2800 }); c.updateProjectionMatrix(); } }
    sunL.shadow.bias = -.0004; sunL.shadow.normalBias = .3;
    sunL.color.copy(lerp3(col('#ffb466'), col('#ff8650'), ss(.1, .9, g))); sunL.intensity = 6.0 * gOff;
    sunLamp.pos.copy(cam.position).addScaledVector(SUN, 1400); sunLamp.power = 700 * gOff; sunLamp.color.copy(col('#ffa060'));
    hemi.color.copy(lerp3(col('#9aa2c8'), col('#5a6aa4'), dusk)); hemi.groundColor.copy(col('#3a302e')); hemi.intensity = lerp(.44, .38, dusk);
    SKY.top.value.copy(lerp3(col('#4a5a8c', .6), col('#1c2648', .42), dusk)); SKY.mid.value.copy(lerp3(col('#a88aa4', .8), col('#45507a', .52), dusk)); SKY.horizon.value.copy(lerp3(col('#f2b298', 1.15), col('#8c80a0', .62), dusk));
    SKY.sunColor.value.copy(col('#fff0d0', 20 * gOff)); SKY.sunGlow.value.copy(col('#ffa060', 1.6 * gOff + .3 * (1 - dusk) + .15));
    SKY.clouds.value = .22; SKY.cloudColor.value.copy(lerp3(col('#f4c4a4', .95), col('#6a6a8e', .45), dusk)); SKY.cloudShade.value.copy(lerp3(col('#6a6082', .5), col('#2a3050', .35), dusk));
    film.atmos.density = ATMJ; film.atmos.color.copy(lerp3(col('#d8a690', .5), col('#6a7298', .45), dusk)); film.atmos.colorUp.copy(lerp3(col('#c4a0ac', .5), col('#4a5480', .42), dusk));
    goldM.emissiveIntensity = 0; CRIM.value.setRGB(0, 0, 0);
    jgU.uDuskJ.value.copy(col('#b8a2c8', .42 * dusk)); for (const m of TREEJM) m.emissive.copy(col('#b8a2c8', .42 * dusk * (m === TREEJM[0] ? .42 : .2)));   // v14: the olives take the same twilight (they were black cut-outs)   // the open slope keeps the twilight of the western sky
    const kl = ss(T.sw, T.sw + .6, t);
    film.look.exposure = lerp(1, .9, dusk) * lerp(1, .2, dk); film.look.contrast = lerp(1, 1.06, kl); film.bloomCfg.strength = .13;
    pastelP.u.violet.value = lerp(.3, lerp(.35, .6, dusk), kl); pastelP.u.gild.value = lerp(.35, .2 * gOff + .1 * dk, kl);
    lamp.god = 0; lamp.shimmer = 0; RIMU.uRimK.value = 0; RIMU.uRimC.value.setRGB(0, 0, 0); JRIM.uRimJ.value = 0;
    // the gate lamps: lit before the gold goes (the city keeps them), their light only shows as the slope darkens
    const fl = k => .86 + .08 * Math.sin(t * 7.1 + k * 2.3) * Math.sin(t * 2.9 + k) + .06 * Math.sin(t * 12.7 + k * 4.1);
    gatePL.forEach((L, k) => { L.intensity = GPOW * fl(k) * lerp(.4, 1, dusk); }); gateGlow.forEach((L, k) => { L.power = 1.1 * fl(k); });
    streetPL.forEach((L, k) => { L.intensity = SPOW * fl(k + 2) * lerp(.4, 1, dusk); }); streetGlow.forEach((L, k) => { L.power = .9 * fl(k + 2); });
    return { g, dusk };
  }
  function doorsAt(t) {
    lfA.fill(0); let nf = 0;
    DOORS.forEach((D, n) => { const a = T.door0 + n * T.doorDt, open = ss(a, a + .9, t), lit = ss(a + .45, a + 1.15, t), fl = .9 + .06 * Math.sin(t * 7.3 + n * 2.1) * Math.sin(t * 3.1 + n) + .04 * Math.sin(t * 13.7 + n * 4.3);
      D.pivot.rotation.y = 2.95 * open; inUni[D.n].uOn.value = lerp(.1 * open, 1, lit); inUni[D.n].uFl.value = fl; D.halo.power = 2.4 * lit * fl;
      lfPos.set([D.wl.x, D.wl.y + .07, D.wl.z], nf * 3); lfA[nf] = lit * fl; lfS[nf] = .17; nf++; });
    const o = RPJ.lamp.userData.jc; if (o.flame) { lfPos.set([o.flame.x, o.flame.y, o.flame.z], nf * 3); lfA[nf] = .9 + .1 * Math.sin(t * 9.1) * Math.sin(t * 4.7); lfS[nf] = .16; nf++; }
    OVENS.forEach((O, k) => { lfPos.set([O.m.x, O.m.y, O.m.z], nf * 3); lfA[nf] = .65 + .2 * Math.sin(t * 5.3 + k) * Math.sin(t * 2.9 + k * 2); lfS[nf] = .22; nf++; });
    GLAMP.forEach((p, k) => { lfPos.set([p.x, p.y + .12, p.z], nf * 3); lfA[nf] = .95 + .05 * Math.sin(t * 8.3 + k * 3); lfS[nf] = .26; nf++; });
    SLAMP.forEach((p, k) => { lfPos.set([p.x, p.y + .1, p.z], nf * 3); lfA[nf] = .92 + .06 * Math.sin(t * 7.7 + k * 2); lfS[nf] = .2; nf++; });
    lfU.uPx.value = (H / 2) / Math.tan(cam.fov * D2R / 2); const g = lflames.geometry; g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = g.attributes.aSz.needsUpdate = true;
  }
  // v14: everything in the city and the wall stands in the western hills' shade (shadeLine), so none of it casts a sun shadow out onto the
  // lit slope (v13/v14 test: a house's square shadow lay beside him in the arch); only the land, the olives and he cast
  for (const o of JCOBJ) o.traverse(m => { if (m.isMesh && !m.userData.sunCast) m.castShadow = false; });
  const BIRDC = at(-12, 8, 36);   // v14: swifts wheeling over the roofs in the hold (dark flecks against the slope: the frame is never still)
  const HANDI = +(QS.get('handi') || .35), ATMJ = +(QS.get('atm') || .0028);
  STAGE.JC = t => {
    setVis(SIDE, false); setVis(CROWD, false); cityPeopleAt(t, false); mist.visible = false;
    cam.layers.disable(LM); cam.layers.enable(LJ); for (const o of JCOBJ) o.visible = true;
    J.visible = true; jPoseC(t); jRobe.color.copy(JCOL0[0]).multiplyScalar(.15); jCloth.color.copy(JCOL0[1]).multiplyScalar(.15);
    const C = camC(t); setFov(C.fov); cam.position.copy(C.pos); cam.up.set(0, 1, 0); cam.lookAt(C.look); cam.updateMatrixWorld();
    lightC(t); roofPeopleAt(t); doorsAt(t); ovenAt(t);
    const kl = ss(T.sw, T.sw + .6, t); film.dofCfg.focus = lerp(46, cam.position.distanceTo(J.position), kl); film.dofCfg.aperture = lerp(.5, .14, kl);
    bank.material.depthTest = false; bankAt(t); STAGE.sunVis = 1;
  };

  function stage(t) {
    const nm = shotOf(t);
    skyGold(); WINK.value = 0; film.bloomCfg.strength = .08; for (const q of RIMSEG) q.m.visible = true; sunL.color.copy(col('#ffc890')); hemi.intensity = .55; hemi.color.copy(col('#b4a8b8')); hemi.groundColor.copy(col('#6e5236')); goldM.emissiveIntensity = .12; CRIM.value.copy(col('#ffd58a', .9));
    film.look.saturation = 1; film.look.contrast = 1; film.atmos.color.copy(ATM0); film.atmos.colorUp.copy(ATMU0); sunLamp.power = 2000; sunL.shadow.normalBias = .012; sunL.shadow.bias = -.0002;   // shadow-has-caster: shadows sit on the feet (a larger bias lifted them off)
    TFAR.castShadow = TNEAR.castShadow = false; ridge.visible = false; ashL.intensity = 0; shaft.visible = false; ashPts.visible = false; ruinSmoke.visible = false; lamps.visible = false; lampA.fill(0); lamps.geometry.attributes.aA.needsUpdate = true;
    gateLamps.forEach(g => { g.power = 0; }); smkU.uC.value.copy(col('#d8c4b0', 1)); JRIM.uRimJ.value = 1;
    for (const o of JCOBJ) o.visible = false; cam.layers.enable(LM); cam.layers.disable(LJ); SHU.uShOn.value = 0; gatePL.forEach(L => { L.intensity = 0; }); gateGlow.forEach(L => { L.power = 0; }); streetPL.forEach(L => { L.intensity = 0; }); streetGlow.forEach(L => { L.power = 0; }); handPL.intensity = 0; bank.material.depthTest = true; J.scale.setScalar(1); jRobe.color.copy(JCOL0[0]); jCloth.color.copy(JCOL0[1]); RIMU.uRimK.value = 1; sunLamp.color.copy(col('#ffc890'));
    setTreesNear(nm !== 'JA' && t > T.swap); resetLayers(); setFarCity(false); setRuin(false); farAt(t, false);
    for (const c of CLOAKS) c.visible = nm === 'JA';
    dust.visible = false; TUFTS.visible = true; smoke.visible = false; motes.visible = false;   // shadow-has-caster: no sourceless light; roof smoke without a fire goes
    film.dofCfg.maxCoc = 22; film.atmos.scatter = 1; bank.visible = bankN.visible = false; ashU.uFade.value = 1; ARCHM.color.copy(col('#1c140e')); gateLight.power = 0; if (gateLight.light) gateLight.light.intensity = 0; GU.uRoadGlow.value = 0; GU.uDusk.value.setRGB(0, 0, 0); SKY.time && (SKY.time.value = t * 12); mistAt(t, nm); { const c = sunL.shadow.camera; if (c.far !== 2500) { c.far = 2500; c.updateProjectionMatrix(); } }
    applyBurn(null, 0, t, 0); STAGE[nm](t);
    if (nm === 'JC') birdsAt(t, true, BIRDC, 1.5); else birdsAt(t, nm === 'JB', null, 9 * Math.min(1, cam.fov / 26) * lerp(1, .6, clamp((26 - cam.fov) / 13)));   // v11b: in the push the swifts stay small (they do not grow with the lens) motes.visible = false;   // v8: the birds stay through the ruin (they vanished in mid-air)
    if (mist.visible) miU.uPx.value = (H / 2) / Math.tan(cam.fov * D2R / 2);   // v11: the lens of THIS frame (the zoom changes it)
    if (dust.visible) dustAt(t); smokeAt(t); smkU.uPx.value = (H / 2) / Math.tan(cam.fov * D2R / 2);
    tuftU.uT.value = t; moteU.uT.value = t; GU.uSunG.value.copy(SUN);
    RIMU.uSunV.value.copy(SUN).transformDirection(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
    return nm;
  }

  // ---- screen-space light scattering from the sun (crowd-evening3d.js godRays, copied)
  const gS = mkC(W >> 2, H >> 2), gsx = gS.getContext('2d', { willReadFrequently: true }), gB = mkC(W >> 2, H >> 2), gbx = gB.getContext('2d');
  function godRays(ctx, cx, cy, k) {
    const w = gS.width, h = gS.height; gsx.setTransform(1, 0, 0, 1, 0, 0); gsx.drawImage(ctx.canvas, 0, 0, w, h);
    const im = gsx.getImageData(0, 0, w, h), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = clamp((.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2] - 170) / 85); d[i] *= v; d[i + 1] *= v; d[i + 2] *= v; }
    gsx.putImageData(im, 0, 0);
    gbx.setTransform(1, 0, 0, 1, 0, 0); gbx.globalAlpha = 1; gbx.globalCompositeOperation = 'source-over'; gbx.fillStyle = '#000'; gbx.fillRect(0, 0, w, h);
    gbx.globalCompositeOperation = 'lighter'; const sx = cx / 4, sy = cy / 4;
    for (let i = 0; i < 24; i++) { const sc = 1 + i * .05; gbx.globalAlpha = Math.pow(.9, i) * .15; gbx.setTransform(sc, 0, 0, sc, sx * (1 - sc), sy * (1 - sc)); gbx.drawImage(gS, 0, 0); }
    gbx.setTransform(1, 0, 0, 1, 0, 0); gbx.globalAlpha = 1; gbx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = k; ctx.imageSmoothingEnabled = true; ctx.drawImage(gB, 0, 0, W, H); ctx.restore();
  }
  // heat shimmer (「아라비아의 로렌스」, crowd-evening3d.js blit, copied): thin strips nudged by slow travelling waves — smooth in t and y
  function blit(ctx, t, k) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    if (k <= .01) ctx.drawImage(film.canvas, 0, 0, W, H);
    else { const sh = 4; ctx.drawImage(film.canvas, 0, 0, W, H);
      for (let y = 0; y < H; y += sh) { const v = y / H, amp = k * (.8 + 2.6 * ss(.2, .75, v)) * (H / 1920);
        const dx = amp * (Math.sin(y * .051 + t * 6.1 + Math.sin(y * .013 - t * 1.7) * 2.2) * .7 + Math.sin(y * .17 - t * 9.3) * .3);
        ctx.drawImage(film.canvas, 0, y * film.canvas.height / H, film.canvas.width, sh * film.canvas.height / H, dx, y, W, sh); } }
    ctx.restore();
  }
  const tmpV = V();
  function draw(ctx, t, TB) {
    T = TB; stage(t); renderAll(t); blit(ctx, t, lamp.shimmer);   // v8: no second render, no dissolve — one world per frame
    tmpV.copy(cam.position).addScaledVector(SUN, 900).project(cam);
    if (lamp.god > .01 && tmpV.z < 1) { const e = Math.max(Math.abs(tmpV.x), Math.abs(tmpV.y)), k = lamp.god * (1 - ss(.95, 1.55, e)); if (k > .004) godRays(ctx, (tmpV.x + 1) / 2 * W, (1 - tmpV.y) / 2 * H, k); }
  }
  // ---------------------------------------------------------------- the checks (no render)
  function probe(t, TB) { T = TB; const nm = stage(t); const d = V(); cam.getWorldDirection(d);
    const r6 = v => +(+v).toFixed(5);
    return { shot: nm, p: cam.position.toArray(), d: d.toArray(), fov: cam.fov, sunEl: Math.asin(SUN.y) / D2R, ruin: inRuin(t) ? 1 : 0, J: J.position.toArray().map(r6),
      st: [lamp.god, lamp.shimmer, STAGE.sunVis, sunL.intensity, sunLamp.power, film.look.exposure, film.look.contrast, film.atmos.density, hemi.intensity, SKY.sunColor.value.r, SKY.sunGlow.value.r, SKY.top.value.r, film.dofCfg.focus, film.dofCfg.aperture, film.bloomCfg.strength, pastelP.u.gild.value, pastelP.u.violet.value, RIMU.uRimC.value.r, goldM.emissiveIntensity, CRIM.value.r, bkPos[3], bkA[3], bkSz[900], s2Pos[30], s2A[10], miPos[0], fireLamps[1].power].map(r6) }; }
  // where things land in the frame (px) at t — for framing checks (J: top of the head cloth; Jfeet; the Temple's gold top; the sun)
  function proj(t, TB, pts) { T = TB; const nm = stage(t); S.updateMatrixWorld(true);
    const named = { J: J.position.clone().add(V(0, 1.78 * J.scale.y, 0)), Jsh: J.position.clone().add(V(0, 1.45 * J.scale.y, 0)), Jfeet: J.position.clone(), temple: TTOP.clone(), sun: cam.position.clone().addScaledVector(SUN, 900) };
    const out = { shot: nm }; for (const [k, p] of Object.entries(named)) { const q = p.clone().project(cam); out[k] = [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H), +q.z.toFixed(3)]; }
    (pts || []).forEach((p, i) => { const q = V(...p).project(cam); out['p' + i] = [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; });
    return out; }
  S.updateMatrixWorld(true);
  return { film, draw, probe, proj, people: { J, CROWD, SIDE }, get sunVis() { return STAGE.sunVis; } };
}
