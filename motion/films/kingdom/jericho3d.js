// jericho3d.js — 「kingdom」 4부 삭개오, the outdoor part (film 412.5 → 437.0: N132 · N32 · L12/Q18) in plain 3D — batch 10-4 B round 3
// (owner #133, 2026-12-04): "카메라 구도는 24초까지 아주 좋아 보여. 다만 풍은 저거(수채) 말고 그냥 3D로 … 나무 사이로 햇살이 쫙 들어오고 나뭇잎도
// 흔들흔들하고, 위에서 내려다볼 때 나무랑 나뭇잎 그림자가 바닥에 또렷하게 남고, 한여름 낮 … 하늘은 일본 애니메이션처럼 쨍하게 파란 하늘에 흰 뭉게구름."
// A copy of watercolour-jericho.js (round 2: the same world, the same cameras, the same staging and times — unchanged) rendered in 3D:
//   * the watercolour pass is gone; the lib3d film (AgX, bloom, DOF) + a GOD-RAY pass of its own: a radial blur toward the sun's screen
//     point of the open sky seen through the canopy (sky = depth 1, the dome writes no depth), so only real gaps between the moving
//     leaves throw rays (crepuscular rays, GPU Gems 3 ch. 13 method). Pure in t.
//   * midsummer noon: a high hard sun (58°, from the west-north-west — the same side as round 2, so the shot staging holds), crisp PCF
//     shadow maps (4096², ~1 cm a texel over the set) — the canopy's dappled shadows lie sharp on the bright dusty road; every caster real.
//   * the leaves sway (instance matrices rewritten every frame from t: a slow wind + a fast flutter per leaf) — their shadows and the sun
//     glints through the gaps move with them.
//   * the sky: a saturated anime-summer blue, deeper at the top, white cumulus with blue-grey undersides, drifting slowly (sky time = t).
//   * the walkers of N132 walk away close along the sunlit wall, small simple figures; their shadows slide over it.
//   * Jesus (Q18) lifts his head only a little: from the high angle the head cloth and shoulders hide any face.
// (the watercolour module's own header follows; its shots and timings are this module's)
// watercolour-jericho.js — 「kingdom」 4부 삭개오 (round 10, batch 10-4 B; film 412.5 → 437.0): 여리고, 돌무화과나무
//   N132 「여리고에서는, 모두가 손가락질하던 / 한 사람을 찾아가셨습니다.」 ·
//   N32 「삭개오라는 세리장이었습니다. / 로마를 위해 세금을 걷는 부자였고, / 사람들은 그를 죄인이라 불렀습니다.」 ·
//   L12/Q18 눅 19:5 「삭개오야 속히 내려오라 / 내가 오늘 네 집에 유하여야 하겠다」
// History: round 2 (2026-11-22, old part 7, pilot sample-part7a) rebuilt the first flat 2D figures as 3D blocking (lib3d/cine.js,
// people3d.js robeMan figures with two-bone IK) under a watercolour pass fixed in the frame (after pastel-children.js).
// Round 10-4 (2026-12-04, these lines moved into part 4; page sample-r10-zacchaeus.html) — the blind check part7a-pilot2:
//   * MAJOR Q18: he slid down like an elevator and his body stretched → the sycamore is lower (a sycamore-fig forks low; a 1.48 m man
//     can get down from a 1.72 m limb) and he CLIMBS down in his own shot (A4): the right hand reaches across the body to the limb on
//     his left, he rolls belly-down off the branch with both hands planted on it (the body turns 180° round the planted left hand),
//     hangs on straight arms, the legs reach, the feet land, the knees take the weight, the hands let go, he turns to Jesus in two
//     steps. Every contact is a fixed world point; arms 12 % longer than robeMan's default (a real arm: 0.44 × height), limb lengths
//     fixed by the IK (two-bone, no stretching); grip error and max joint change are measured (climbCheck()).
//   * MINOR Jesus' raised arm read as a flat band → no hand gesture; the call is his stillness and the head lifting to the tree.
//   * MINOR N32 he was too small and lost in the trunk → the camera pushes to 4.4 m, he sits against the backlit leaves, rim lit.
//   * MINOR front-row cone hoods read as veiled women / ghosts → near the lenses only men (tied head cloth with a dark cord, turban,
//     short hair) in mid-tone cloths; women stand only in the far crowd.
//   * MINOR the blue evening wash left the quote and him half visible → no wash; clean cut to the night street (gouache-house.js).
//   The paper paint-in (old A0, chapter title C6) and N31 are no longer in the script — dropped.
// ROUND 2 (2026-12-04, batch4b.md B — owner #128 "too literal": cinematic, one image and one light per beat). Two shots, one fixed sun
// (west-north-west, low: no light flips at the cut). WA N132+N32 (one shot, no jump cut): the crowd only as SHADOWS sliding over a
// sunlit mud wall (the walkers out of frame or small and far) → a soft tilt up into the backlit sycamore → a slow push through
// foreground leaves (a young fig by the wall) to a small dark shape hidden in the crown (≤ 12 %, never central, no glow); on 「부자」 a
// glint at his belt (a small flare), on 「죄인」 he draws back into the leaves. WB L12/Q18: from high in the leaves looking down on the
// road: one small figure walks in, stops, turns to the tree and looks up — backlit (the sun behind him), the light pours through the
// branches. The climb, the key light, the turbans and the people near the lens of round 1 are gone.
// Look: transparent watercolour — soft Kuwahara abstraction (washes laid in flat patches), the pigment pooled at every wash border
// (edge darkening), wet-edge bleed (the borders wander with a fixed low-frequency field), granulating cobalt in the shadows, uneven
// pigment, cotton-paper tooth; the lights are the paper left bare. A subtractive (glaze) colour model: pigment = 1 − colour/paper.
// BACKLIGHT: the late-afternoon sun low behind the sycamore's crown (cheated per shot onto the crown, a film habit), the leaves
// translucent and blooming, the crowd dark irregular silhouettes with warm rims, long shadows toward us.
// film_ref: 「보통 사람들」(1980, OPUSCAR 53, autumn transparent watercolour) + 「반지의 제왕: 왕의 귀환」 Alan Lee's watercolour aerial
// perspective; the channel's first film 「광야」 (motion/pilot/wilderness.html) is the watercolour bar.
// Skills read: cinecode styles/watercolor.md, ink-water-emergence references/LOOK.md (wash, wet edge, rim), feeling-pastel /
// pastel-children.js (pass method), cinematic-3d (lib3d engine), cinecode references/camera-moves.md (crane up, push-in, tilt-follow),
// canvas-film BODY-CHECK (§2 fixed limb lengths, §4 contact: hands on the holds, planted feet). Tree: the recursion of
// tree3d-mustard.js makeTree() (copied, re-shaped low and wide); leaf cards + backlight term from the same file, copied.
// Shots (each one slow named move; clean cuts; all times from the script via beats()):
//   A1 N132        among the crowd's backs on the road of Jericho: CRANE UP (soft start and end) over the heads to the sycamore.
//   A2 N32         from the road: a slow PUSH-IN (8 → 4.4 m) to the small man half hidden on a low limb, rim lit against the
//                  backlit leaves; the backs of the crowd below; he leans out to see; on 「사람들은 그를 죄인이라 불렀습니다」 heads below
//                  turn up to him (staggered) and he draws back.
//   A3 L12/Q18a    low and far behind the man who has stopped in the road (Jesus: back view, small, lower left, the same robe and
//                  head cloth as other men) — he lifts his head to the tree; the light pours through the branches onto Zacchaeus;
//                  slow PUSH-IN.
//   A4 Q18b        a clearly different angle: side-on to the limb, mid distance — Zacchaeus climbs down (above); TILT-FOLLOW down.
// Sound cues (film s, length): 412.5 crowd murmur bed (to 437.0) · 419.3 leaves in the warm wind (10 s) · 427.0 heads turning, a
//   mutter (2 s) · 429.7 the crowd hushes (1.2 s) · 430.5 light swell (2.5 s) · 432.8 hands slap bark (0.2) · 433.4 robe on bark,
//   twigs (1.2) · 434.5 feet thud on dust (0.3) · 435.0 two steps on dust (0.8).
// API: const WJ = await (await import('./watercolour-jericho.js')).build(W, H); T = WJ.beats(B); WJ.draw(ctx, t, T)  t = FILM seconds.
//      B = { N132, N32, L12, Q18, N33, pc: { N32: [piece starts], Q18: [piece starts] } }. Pure in t.
//      Checks: WJ.probe(t, T) → { shot, sx, sy, d } · WJ.moteCount(t, T) · WJ.joints(t, T) · WJ.climbCheck(T) → grip error / reach.
import { Film, THREE, V, col, rng } from '../lib3d/cine.js';
import * as K from '../lib3d/kit.js';
import * as P from './people3d.js';

const { clamp, lerp, ss } = P;
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const sst = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };   // smootherstep: soft start and soft end
// a move that never stalls: speed lo + (1 − lo)·sin(πu) normalised — it starts and ends in motion and peaks mid-shot
const glide = (u, lo = .55) => { u = clamp(u); const k = 1 - lo; return (lo * u + k * (1 - Math.cos(Math.PI * u)) / Math.PI) / (lo + 2 * k / Math.PI); };
const face = (dx, dz) => Math.atan2(-dx, -dz);   // rotation.y that turns a figure (facing −z) toward (dx, dz)
const L3 = (a, b, k) => a.clone().lerp(b, k);

// ---------------------------------------------------------------- the one table: every visual time from the line times
export function beats(B) {
  const pc = B.pc || {}, n32 = pc.N32 || [B.N32, B.N32 + 3.4, B.N32 + 7.0], q18 = pc.Q18 || [B.Q18, B.Q18 + 2.7];
  const T = { start: B.N132, end: B.N33 };
  T.a1 = [B.N132, B.L12]; T.a2 = [B.L12, B.N33];        // (round 2) WA · WB
  T.k1 = B.N32;                                       // WA: the tilt up ends / the push through the leaves begins (one continuous move)
  T.glint = [n32[1] + .3, n32[1] + 2.4];              // 「로마를 위해 세금을 걷는 부자였고」: a glint at his belt
  T.shrink = [n32[2] + .7, n32[2] + 2.6];             // 「죄인이라」: he draws back into the leaves
  T.peek = [n32[0] + .9, n32[0] + 3.1];
  T.shaft = [n32[0] + 1.4, n32[1] + 1.0];
  T.jw = [B.L12 - 2.4, B.L12 + 2.3];                  // WB: Jesus walks down the road toward the tree (the sun behind him) and stops
  T.jturn = [B.L12 + 1.9, B.Q18 + 2.4];               // … turns to the branch (seen from above and behind)
  T.look = [B.Q18 + 1.7, B.Q18 + 3.2];                // … and lifts his head (the call)
  T.pour = [B.L12 + .2, B.Q18 + 2.6];                 // the light pours through the branches
  T.cslow = [B.L12 + .3, B.Q18 + 2.3];                // (#134) the crowd slows and stops round him
  T.climb0 = 1e9;                                     // (round 1's climb — gone)
    return T;
}

// ---------------------------------------------------------------- the sycamore-fig (after tree3d-mustard.js makeTree, re-shaped)
// world: the trunk stands at TR. 10-4: it forks low (≈ 1 m) — the SEAT limb he sits on is 1.72 m high at his seat (a short man's
// climb), the UPPER limb above him carries the crown over his head.
const TR = V(3.6, 0, -20);
const LIMB = {
  seat: [V(-.15, 1.55, .2), V(-2.2, 2.85, 1.72), .26, .14],   // (round 2: up in the crown again — no climb)
  upper: [V(-.35, 1.25, .45), V(-1.95, 3.35, 1.65), .2, .1],
};
const limbAt = (k, u) => TR.clone().add(L3(LIMB[k][0], LIMB[k][1], u));
const SEAT_U = .72;
const rSeat = LIMB.seat[2] + (LIMB.seat[3] - LIMB.seat[2]) * SEAT_U;
const dH = V(LIMB.seat[1].x - LIMB.seat[0].x, 0, LIMB.seat[1].z - LIMB.seat[0].z).normalize(), n1 = V(dH.z, 0, -dH.x);   // along the limb (out) · across it toward the road
const UP = V(0, 1, 0);
function makeSycamore(seed = 23) {
  const R = rng(seed), segs = [], tips = [];
  const add = (a, b, r0, r1, lvl) => segs.push({ a: a.clone(), b: b.clone(), r0, r1, lvl });
  const DEPTH = 5;
  const branch = (p, dir, len, r, lvl) => {
    let q = p.clone(), d = dir.clone(); const n = lvl < 2 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const bend = V(R() - .5, (R() - .5) * .6, R() - .5).multiplyScalar(.34 + lvl * .04);
      d.add(bend).add(V(0, lvl < 2 ? .02 : -.03 * lvl, 0)).normalize();
      const e = q.clone().addScaledVector(d, len / n), r1 = Math.max(.014, r * (1 - .2 / n)); add(q, e, Math.max(r, .014), r1, lvl); q = e; r = r1; }
    if (lvl >= DEPTH) { tips.push({ p: q.clone(), d: d.clone() }); return; }
    const kids = R() < .5 ? 2 : 3;
    for (let k = 0; k < kids; k++) { const ax = V(R() - .5, R() - .3, R() - .5).normalize(); const nd = d.clone().applyAxisAngle(ax, .45 + R() * .45);
      const h = V(nd.x, 0, nd.z); if (h.lengthSq() > 1e-4) nd.addScaledVector(h.normalize(), .22);   // spread outward: a broad, low crown
      nd.y = clamp(nd.y, -.1, .7); nd.normalize(); branch(q.clone(), nd, len * (.7 + R() * .15), r * (.62 + R() * .08), lvl + 1); }
  };
  // a short massive trunk, flared at the root, forking at ~1 m
  const t0 = V(0, 0, 0), t1 = V(.08, .6, .03), t2 = V(-.05, 1.15, .05);
  add(t0, t1, .62, .5, 0); add(t1, t2, .5, .42, 0);
  // the named limbs: the seat limb runs on out past him and turns up (the crown above him); the upper limb climbs over his head
  for (const k of ['seat', 'upper']) { const [a, b, r0, r1] = LIMB[k]; add(a, b, r0, r1, 1); branch(b.clone(), b.clone().sub(a).normalize().add(V(0, k === 'seat' ? 1.5 : .55, 0)).normalize(), 1.7, r1, 3); }
  // the other limbs: wide and rising round the trunk, away from the seat limb (the climb side stays open)
  const az0 = Math.atan2(2.0, -2.7);
  for (let k = 0; k < 5; k++) { const az = Math.atan2(-n1.z, -n1.x) + (k - 2) * .5 + (R() - .5) * .2, out = .9 + R() * .25;
    branch(V(0, 1.1 + R() * .3, 0), V(Math.cos(az) * out * .6, 1.6 + R() * .3, Math.sin(az) * out * .6).normalize(), 2.7 + R() * .6, .3, 1); }
  return { segs, tips };
}
// a leaf card (copied from tree3d-mustard.js leafGeo): a cupped, tapering blade along +x
// (the width is clamped: a NaN width at x = −0 blacked out every leaf)
function leafGeo(L = .2, Wd = .11) {
  const g = new THREE.PlaneGeometry(L, Wd, 6, 2); g.translate(L / 2, 0, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / L, y = p.getY(i); const w = Math.pow(Math.max(0, Math.sin(Math.PI * clamp(x * 1.02))), .8) * (1 - .25 * x); p.setY(i, y * Math.max(w, .04)); p.setZ(i, -(y * y) * 3 + x * x * .02); }
  g.computeVertexNormals(); return g;
}
function tubes(segs, sides) { const a = []; for (const g of segs) a.push(g.a.x, g.a.y, g.a.z, g.b.x, g.b.y, g.b.z, g.r0, g.r1); return K.tubesGeometry(a, sides); }

// ---------------------------------------------------------------- places and cameras (world metres): pos and look per shot, one move each
const SW = limbAt('seat', SEAT_U);                                   // the seat limb's axis where he sits (world)
const JP = V(1.6, 0, -17.45), JP0 = V(-.7, 0, -13.4);   // (round 3) under Zacchaeus' branch, his back to our high lens: only the head cloth and shoulders   // (round 3) he stops in the crown's dappled shade under Zacchaeus' branch (the noon sun throws the canopy's shadow here)   // (round 2) where Jesus stops in the road (west of the tree, the sun behind him) and where he comes from
// round 2: WA — the wall, the tilt into the crown, the push through the leaves (Hermite keys: one move, soft start and end, no stop
// between); WB — high in the crown looking down on the road (the leaves before the lens), a slow drift
const SUNW = V(-.4, .91, -.1).normalize();   // midsummer noon: high (≈ 66°), from the west: the crown's dapples lie on the road where he stops
const WBC = [V(2.75, 9.2, -16.2), V(2.6, 9.0, -16.55)];
const WAK = [[0, V(4.55, 1.35, -5.0), V(5.45, 1.0, -11.5)], [1, V(4.85, 1.78, -6.3), V(2.9, 4.0, -19.5)], [2, V(4.05, 2.55, -10.4), null]];
const herm3 = (ks, x, f) => { const n = ks.length; if (x <= ks[0][0]) return f(ks[0]).clone(); if (x >= ks[n - 1][0]) return f(ks[n - 1]).clone();
  const tan = j => j === 0 || j === n - 1 ? V() : f(ks[j + 1]).clone().sub(f(ks[j - 1])).divideScalar(ks[j + 1][0] - ks[j - 1][0]);
  let i = 0; while (i < n - 2 && x > ks[i + 1][0]) i++; const a = ks[i][0], b = ks[i + 1][0], h = b - a, u = (x - a) / h, u2 = u * u, u3 = u2 * u;
  return f(ks[i]).clone().multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(tan(i), (u3 - 2 * u2 + u) * h).addScaledVector(f(ks[i + 1]), -2 * u3 + 3 * u2).addScaledVector(tan(i + 1), (u3 - u2) * h); };
function camAt(t, T) {
  if (t < T.a2[0]) { // time warp: both segments eased so the whole move starts and ends softly; the keys are passed at the line times
    const a = T.a1[0], b = T.a2[0], xs = glide((t - a) / (b - a), .25) * (b - a);   // one move: eased only at its two ends
    const ks = WAK.map((k, i) => [[0, T.k1 - a, b - a][i], k[1], k[2] || SW.clone().add(V(.95, .28, 0))]);
    return { shot: 'A1', pos: herm3(ks, xs, k => k[1]), look: herm3(ks, xs, k => k[2]), fov: 40 }; }
  const p = glide((t - T.a2[0]) / (T.a2[1] - T.a2[0]), .6);
  return { shot: 'A2', pos: L3(WBC[0], WBC[1], p), look: L3(V(2.15, .25, -18.1), V(2.12, .25, -18.0), p), fov: 38 };   // high in the crown, looking down through a gap in the leaves
}
const SUBJ = { A1: null, A2: JP.clone().setY(1.5) };   // the subject point per shot (for the motion table); null = him

const NOPASS = typeof location !== 'undefined' && /[?&]nopass=1/.test(location.search);   // debug: the 3D frame without the watercolour pass
export async function build(W, H) {
  const film = new Film({
    W, H, dur: 1e4, fov: 42, near: .05, far: 4000,
    atmos: { density: .0005, falloff: .02, base: 0, start: 20, color: col('#cfe2ff', .9), colorUp: col('#bcd4ff', .8), max: 2600, scatter: 1, anisotropy: .7, phaseMix: .8 },
    bloom: { strength: .11, radius: 1.0, tint: col('#fff6e6') },
    dof: { focus: 14, aperture: 2.2, maxCoc: 16 },
    look: { exposure: 1.0, contrast: 1.18, saturation: 1.32, lift: col('#000000'), shadowTint: col('#d8e4ff'), highTint: col('#fff6e8'), vignette: .14, grain: .01, ca: .08 },
  });
  Object.defineProperty(film, 'frame', { get: () => 0, set: () => {} });   // fixed dither (no per-frame shimmer)
  film.canvas.style.display = 'none';
  const S = film.scene, cam = film.camera, R = film.renderer;
  R.shadowMap.type = THREE.PCFSoftShadowMap;   // crisp, slightly soft edges (VSM blurred the dapples into blobs)

  // ---------------------------------------------------------------- light: the sun low behind the crown (aimed per shot)
  const SUN = V(0, .2, -1).normalize();
  const sky = K.sky(film, { top: col('#1f4fc4', 1.05), mid: col('#3c86ea', 1.3), horizon: col('#a6d0f6', 1.6), sunDir: SUN, sunColor: col('#fffaf0', 30), sunGlow: col('#fff2d6', 1.0), clouds: .62, cloudColor: col('#ffffff', 3.2), cloudShade: col('#8ea4c8', 1.6) });
  const hemi = new THREE.HemisphereLight(col('#bcd6ff'), col('#c8a070'), 1.05); S.add(hemi);
  const sunL = new THREE.DirectionalLight(col('#fff4e0'), 4.4); sunL.castShadow = true; sunL.shadow.mapSize.set(4096, 4096);
  Object.assign(sunL.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 40, far: 260 }); sunL.shadow.bias = -.0002; sunL.shadow.normalBias = .02;
  S.add(sunL, sunL.target); sunL.target.position.copy(TR).add(V(-2, 0, 4));
  const sunLamp = film.lamp(V(0, 0, 0), '#ffd49c', { power: 1700, size: 60, fog: 1 });
  const keyL = new THREE.SpotLight(col('#ffd6a0'), 0, 20, .2, .65, 1.0); S.add(keyL, keyL.target);   // (10-4) the light that finds him
  function aimSun(from) { SUN.copy(SUNW); sky.u.sunDir.value.copy(SUN); sunL.position.copy(sunL.target.position).addScaledVector(SUN, 150); sunLamp.pos.copy(from).addScaledVector(SUN, 1500); }

  const hashGLSL = `float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), u.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), u.x), u.y); }
    float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }`;

  // ---------------------------------------------------------------- land: the road of Jericho, dust, the Moab hills in the haze
  const groundM = new THREE.MeshStandardMaterial({ color: '#e6cc9c', roughness: 1 });
  groundM.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + hashGLSL)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 q = vWP.xz; float n = fb(q * .2), road = 1. - smoothstep(2.6, 4.2, abs(vWP.x - .3 + sin(vWP.z * .04) * .6));
          vec3 c = diffuseColor.rgb * mix(.82, 1.06, n); c = mix(c, c * vec3(1.06, 1.02, .95), road * .6);
          c = mix(c, vec3(.52, .54, .36), smoothstep(.56, .78, fb(q * .5 + 9.)) * (1. - road) * .45); diffuseColor.rgb = c; }`); };
  groundM.customProgramCacheKey = () => 'wj-ground';
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000, 240, 240).rotateX(-Math.PI / 2), groundM); g.receiveShadow = true; film.ground(g); S.add(g); }
  { const hm = new THREE.MeshStandardMaterial({ color: '#9fb2cc', roughness: 1 }), RR = rng(31);
    for (const [z, hgt, n] of [[-700, 70, 1], [-1300, 150, 2]]) { const N = 160, w = 7000, pos = [], idx = [], ph = RR() * 9;
      for (let i = 0; i <= N; i++) { const x = -w / 2 + w * i / N, y = hgt * (.6 + .25 * Math.sin(x * .0018 * n + ph) + .15 * Math.sin(x * .006 + ph * 2)); pos.push(x, -2, z, x, y, z - 40); }
      for (let i = 0; i < N; i++) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); S.add(new THREE.Mesh(geo, hm)); } }

  // ---------------------------------------------------------------- houses (mud brick, flat roofs) and the palms of Jericho
  const wallM = (c, key) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .95 });
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + hashGLSL).replace('#include <map_fragment>', `#include <map_fragment>
        { float big = fb(vWP.xy * .3 + vWP.zz * .3); diffuseColor.rgb *= mix(.84, 1.08, big); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.7, .62, .6), (1. - smoothstep(.2, 1.2, vWP.y)) * .5); }`); };
    m.customProgramCacheKey = () => 'wj-wall-' + key; return m; };
  const WM = [wallM('#f2e6ce', 'a'), wallM('#ead8b8', 'b'), wallM('#f6ecd8', 'c')], darkM = K.std('#3a2a26', { roughness: 1 }), roofM = K.std('#8a6e56', { roughness: .95 });
  const RH = rng(5151);
  const house = (x, z, w, d, h, side) => { const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g); const m = WM[(RH() * 3) | 0];
    const box = (bw, bh, bd, px, py, pz, mat) => { const b = new THREE.Mesh(K.roundedBox(bw, bh, bd, .08, 2), mat); b.position.set(px, py, pz); b.castShadow = b.receiveShadow = true; g.add(b); };
    box(w, h, d, 0, h / 2, 0, m); box(w + .16, .2, d + .16, 0, h + .05, 0, roofM); for (const s2 of [-1, 1]) box(w, .35, .14, 0, h + .3, s2 * d / 2, m);
    if (RH() < .45) box(w * .45, h * .55, d * .5, (RH() - .5) * w * .3, h + h * .27, (RH() - .5) * d * .3, m);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.85), darkM); door.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; door.position.set(side < 0 ? w / 2 + .012 : -w / 2 - .012, .93, (RH() - .5) * d * .4); g.add(door); };
  for (const side of [-1, 1]) { let z = 40; while (z > -140) { const w = 5 + RH() * 3.5, d = 6 + RH() * 3, h = 2.8 + RH() * 1.6, x = side * (6.2 + w / 2 + RH() * 1.5);
    if (!(side > 0 && z < -8 && z > -32)) house(x, z - d / 2, w, d, h, side);   // the open ground where the sycamore stands
    z -= d + 1.5 + RH() * 4; } }
  // palms: a ringed trunk on a gentle curve, a crown of long drooping fronds (leaf blades)
  const palmTrunkM = K.std('#6e5a48', { roughness: .95 }), frondM = new THREE.MeshStandardMaterial({ color: '#4e7a2e', roughness: .7, side: THREE.DoubleSide });
  const frondGeo = leafGeo(3.0, .36), palms = [], RP = rng(77);
  const palm = (x, z, h, lean) => { const segs = [], N = 7; let prev = V(x, 0, z);
    for (let i = 1; i <= N; i++) { const u = i / N, p = V(x + lean[0] * u * u, h * u, z + lean[1] * u * u); segs.push({ a: prev, b: p, r0: .2 - .06 * (i - 1) / N, r1: .2 - .06 * i / N }); prev = p; }
    const m = new THREE.Mesh(tubes(segs, 7), palmTrunkM); m.castShadow = true; S.add(m); palms.push({ top: prev, n: 18 + (RP() * 5 | 0) }); };
  for (let i = 0; i < 70; i++) { const side = RP() < .5 ? -1 : 1, x = side * (7 + RP() * 30), z = 30 - RP() * 160; if (side > 0 && z < -6 && z > -34 && x < 14) continue; if (z < -24 && z > -90 && x > -6 && x < 22) continue; palm(x, z, 8 + RP() * 8, [(RP() - .5) * 2.5, (RP() - .5) * 2]); }
  for (const [x, z, h, l] of [[-7.2, 10, 10.5, [.8, .3]], [-8.5, -3, 12, [-.6, .4]], [-6.6, -26, 9.5, [.5, -.4]]]) palm(x, z, h, l);
  { const n = palms.reduce((s, p) => s + p.n, 0), inst = new THREE.InstancedMesh(frondGeo, frondM, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
    for (const p of palms) for (let i = 0; i < p.n; i++) { const az = i / p.n * Math.PI * 2 + RP() * .3, droop = -.3 - RP() * .8;
      e.set(0, az, droop, 'YZX'); q.setFromEuler(e); m4.compose(p.top, q, V(1, 1, 1).multiplyScalar(.8 + RP() * .4)); inst.setMatrixAt(k, m4); inst.setColorAt(k, new THREE.Color('#ffffff').multiplyScalar(.7 + RP() * .5)); k++; }
    inst.castShadow = true; S.add(inst); }

  // ---------------------------------------------------------------- (round 2) a garden wall east of the road, facing the sun
  { const wm = WM[0], b = new THREE.Mesh(K.roundedBox(.5, 2.8, 9.5, .08, 2), wm); b.position.set(5.7, 1.4, -12.6); b.castShadow = b.receiveShadow = true; S.add(b);
    const cap = new THREE.Mesh(K.roundedBox(.62, .14, 9.6, .04, 2), roofM); cap.position.set(5.7, 2.86, -12.6); cap.castShadow = cap.receiveShadow = true; S.add(cap); }
  // ---------------------------------------------------------------- the sycamore-fig
  const TREE = makeSycamore(23);
  const bark = new THREE.MeshStandardMaterial({ color: '#7a6a52', roughness: .92 });
  bark.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBW;').replace('#include <project_vertex>', '#include <project_vertex>\nvBW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBW;\n' + hashGLSL).replace('#include <map_fragment>', `#include <map_fragment>
      { float rid = vn(vec2(vBW.x * 7. + vBW.z * 7., vBW.y * 1.4)); diffuseColor.rgb *= mix(.66, 1.12, rid); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .44, .32), smoothstep(.6, .85, fb(vBW.xy * 1.3)) * .4); }`); };
  bark.customProgramCacheKey = () => 'wj-bark';
  { const big = TREE.segs.filter(g => g.r0 >= .05), small = TREE.segs.filter(g => g.r0 < .05), g = new THREE.Group(); g.position.copy(TR);
    for (const [ss2, sides] of [[big, 10], [small, 5]]) { const m = new THREE.Mesh(tubes(ss2, sides), bark); m.castShadow = m.receiveShadow = true; g.add(m); }
    { const js = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), bark, big.length), m4 = new THREE.Matrix4(); big.forEach((sg, i) => { m4.compose(sg.b, new THREE.Quaternion(), V(1, 1, 1).multiplyScalar(sg.r1 * 1.02)); js.setMatrixAt(i, m4); }); js.castShadow = js.receiveShadow = true; g.add(js); }   // (round 3) joints: no bright rings between segments
    S.add(g); }
  // leaves: broad sycamore-fig leaves in clusters at the twig ends and along the outer branches; the backlight shines through them
  const LR = rng(19), leafPts = [];
  for (const tp of TREE.tips) { const n = 46 + (LR() * 16 | 0); for (let i = 0; i < n; i++) leafPts.push(tp.p.clone().add(V(LR() - .5, (LR() - .35) * .9, LR() - .5).multiplyScalar(1.5))); }
  for (const g of TREE.segs) if (g.lvl >= 2 && g.r0 < .12) for (let c = 0; c < 2; c++) { const p = L3(g.a, g.b, LR()).add(V(0, .25, 0)); for (let i = 0; i < 12; i++) leafPts.push(p.clone().add(V(LR() - .5, (LR() - .3) * .7, LR() - .5).multiplyScalar(1.1))); }
  { const RZ = rng(311), top = SW.clone().sub(TR).add(V(-.4, 1.55, .05)); for (let i = 0; i < 340; i++) leafPts.push(top.clone().add(V((RZ() - .5) * 1.7, (RZ() - .3) * .8, (RZ() - .5) * 1.5))); }   // (#134 fix) shade over him
  // keep a window round where he sits (half hidden, not buried), the climb's space below it, and nothing below 2 m (heads)
  const segDist = (p, a, b) => { const ab = b.clone().sub(a), k = clamp(p.clone().sub(a).dot(ab) / ab.lengthSq()); return p.distanceTo(a.clone().addScaledVector(ab, k)); };
  const seatR = SW.clone().sub(TR), cA = seatR.clone().add(V(0, .55, 0)), cB = seatR.clone().addScaledVector(n1, .45).addScaledVector(dH, -.35).setY(-.5);
  const gapA = WBC[0].clone().sub(TR), gapB = V(2.1, .25, -18.05).sub(TR), gapL = gapA.distanceTo(gapB);
  const inGap = p => { const ab = gapB.clone().sub(gapA), k = clamp(p.clone().sub(gapA).dot(ab) / ab.lengthSq()); return p.distanceTo(gapA.clone().addScaledVector(ab, k)) < .45 + .55 * k * gapL / 4; };   // WB's view cone through the crown
  const kept = leafPts.filter(p => p.y > 2.05 && p.distanceTo(cA) > .5 && !inGap(p));   // (round 2) a small pocket: he is half hidden
  const leafMat = new THREE.MeshStandardMaterial({ roughness: .62, side: THREE.DoubleSide, color: '#ffffff' });
  const LU = { uSunV: { value: V() }, uSunC: { value: col('#ffdc9a', 1) }, uTrans: { value: 1 } };
  leafMat.onBeforeCompile = sh => { Object.assign(sh.uniforms, LU);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunV, uSunC; uniform float uTrans;').replace('#include <opaque_fragment>', `{ float bk = max(dot(normalize(-vViewPosition), uSunV), 0.);
        outgoingLight += diffuseColor.rgb * uSunC * (.32 + pow(bk, 4.) * .8 + pow(bk, 16.) * 1.8) * uTrans; }
      #include <opaque_fragment>`); };   // (the translucency term copied from tree3d-mustard.js)
  leafMat.customProgramCacheKey = () => 'wj-leaf';
  const leaves = new THREE.InstancedMesh(leafGeo(.24, .19), leafMat, kept.length);
  const LB = new Float32Array(kept.length * 7);   // per leaf: world x, y, z, euler x, y, z, scale (the sway starts from these)
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cols = ['#5a8a2a', '#6a9a34', '#78a83c', '#4f7c26', '#86a84a'];
    kept.forEach((p, i) => { e.set((LR() - .5) * 2.4, LR() * Math.PI * 2, (LR() - .3) * 1.6); q.setFromEuler(e); const s = .8 + LR() * .6; const wp = p.clone().add(TR); m.compose(wp, q, V(s, s, s)); leaves.setMatrixAt(i, m); LB.set([wp.x, wp.y, wp.z, e.x, e.y, e.z, s], i * 7);
      leaves.setColorAt(i, new THREE.Color(cols[(LR() * cols.length) | 0]).multiplyScalar(.75 + LR() * .4)); }); }
  leaves.castShadow = true; leaves.receiveShadow = true; S.add(leaves);
  // the sway: a slow wind that travels through the crown + a fast flutter per leaf (pure in t; the shadows follow — same matrices)
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V();
  function swayLeaves(t) { const n = LB.length / 7;
    for (let i = 0; i < n; i++) { const o = i * 7, x = LB[o], y = LB[o + 1], z = LB[o + 2], ph = (i * .6180339) % 1 * 6.283;
      const wind = .55 * Math.sin(t * .85 + x * .32 + z * .21) + .35 * Math.sin(t * 1.53 + y * .9 + x * .1), fl = Math.sin(t * 5.1 + ph) * .5 + Math.sin(t * 7.7 + ph * 1.7) * .3;
      _e.set(LB[o + 3] + .16 * wind + .09 * fl, LB[o + 4] + .05 * wind, LB[o + 5] + .12 * wind * Math.cos(ph) + .06 * fl); _q.setFromEuler(_e);
      _p.set(x + .025 * wind, y + .012 * fl, z + .018 * wind); _s.setScalar(LB[o + 6]); _m.compose(_p, _q, _s); leaves.setMatrixAt(i, _m); }
    leaves.instanceMatrix.needsUpdate = true; }
  // (the young fig by the wall of the first try stood before the lens — removed)

  // ---------------------------------------------------------------- people (robeMan bodies; backlit, mid/far — never close)
  const robes = ['#9a6a54', '#5a6a88', '#a8885c', '#7a8068', '#b89a7c', '#8a5a5a', '#6a5a7a', '#c0a888', '#7a6a58', '#94785e', '#6a7a6a'];
  const RM = robes.map(c => K.std(c, { roughness: .95, side: THREE.DoubleSide }));
  // 10-4: mid-tone head cloths (the pale creams glowed into veils/ghosts under the rim light)
  const CM = ['#a89070', '#8a7258', '#b09a78', '#7e6a54', '#9a8466'].map(c => K.std(c, { roughness: .95, side: THREE.DoubleSide }));
  const faceM = K.std('#4a3022', { roughness: .9 }), hairM = K.std('#22160e', { roughness: 1 }), cordM = K.std('#2a1c14', { roughness: 1 });
  const RIM = { uSunV: LU.uSunV, uRimC: { value: col('#ffd8a0', 1.1) } };
  const rimify = m => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, RIM);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunV, uRimC;').replace('#include <opaque_fragment>', `{ vec3 vd = normalize(vViewPosition); float fr = pow(1. - abs(dot(normalize(vNormal), vd)), 4.);
        float bk = max(dot(-vd, uSunV), 0.); outgoingLight = outgoingLight * .72 + uRimC * fr * (.03 + 1.1 * pow(bk, 3.)); }
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'wj-rim'; return m; };
  [...RM, ...CM].forEach(rimify);
  // the forearm sleeves of robeMan are open tubes — end-on they read as hollow rings (part7c-pilot2): close them
  const closeSleeves = g => { const U = g.userData; for (const A of U.arms) { A.fo.geometry.dispose(); A.fo.geometry = new THREE.CylinderGeometry(.085 * U.s, .06 * U.s, U.lb, 10, 1, false); } };
  // a tied head cloth reads as a man's when its cord is dark (a band across the head), not a hood
  const adult = o => { const g = P.robeMan({ face: faceM, head: 'cloth', ...o }); const w = o.wear || 'cloth'; P.headwear(g, w, { mat: o.cloth, dark: hairM });
    if (w === 'cloth') g.userData.neck.children[2].material = cordM; g.userData.man = true; closeSleeves(g); return g; };
  const woman = o => { const g = P.robeMan({ face: faceM, head: 'veil', ...o }); closeSleeves(g); return g; };
  const child = o => { const g = P.robeMan({ face: faceM, child: true, head: o.girl ? 'veil' : 'cloth', ...o }); if (!o.girl) { P.headwear(g, 'bare', { dark: hairM }); const n = g.userData.neck; n.remove(n.children[n.children.length - 1]); } closeSleeves(g); return g; };
  const crowd = [];
  { const RC = rng(4242), pts = [], climbZ = SW.clone().addScaledVector(n1, .4).addScaledVector(dH, -.3);
    for (let tries = 0; tries < 5000 && pts.length < 64; tries++) { const x = -4.6 + RC() * 9.6, z = -6.5 - RC() * 19;
      if (Math.hypot(x - TR.x, z - TR.z) < 1.5 || Math.hypot(x - JP.x, z - JP.z) < 1.7 || Math.hypot(x - climbZ.x, z - climbZ.z) < 1.6) continue;
      if (pts.some(p => Math.hypot(p[0] - x, p[1] - z) < .62)) continue;
      if (z > -9 && RC() < .55) continue;   // fewer right in front of the lens
      pts.push([x, z]); }
    pts.forEach(([x, z], i) => { const r = RC(), ph = RC(); let g;
      if (r < .1) g = child({ h: .98 + RC() * .3, mat: RM[(RC() * RM.length) | 0], cloth: CM[(RC() * 5) | 0], girl: z < -17 && RC() < .4 });
      else if (r < .26 && z < -17) g = woman({ h: 1.56 + RC() * .1, mat: RM[(RC() * RM.length) | 0], cloth: CM[(RC() * 5) | 0] });   // women only in the far crowd
      else { const w = RC(); g = adult({ h: 1.66 + RC() * .18, mat: RM[(RC() * RM.length) | 0], cloth: CM[(RC() * 5) | 0], broad: 1.0 + RC() * .1, wear: w < .2 ? 'bare' : 'cloth' }); }   // (round 2: no turbans — the box-hat crowd)
      // facing: toward the road and the tree (they wait for Him to pass), each a little differently; a few turned to a neighbour
      const toward = face(TR.x - 1.5 - x, TR.z + 3 - z) * .5 + face(0, -1) * .5 + (RC() - .5) * .7 + (RC() < .12 ? (RC() < .5 ? 1.4 : -1.4) : 0);
      g.position.set(x, 0, z); g.rotation.y = toward; g.userData.ph = ph; g.userData.i = i; S.add(g); crowd.push(g); });
    // two children on their fathers' shoulders (they want to see too)
    let nk = 0; for (const g of crowd) { if (nk >= 2) break; const U = g.userData; if (U.s < .95 || U.kind !== 'stand' || g.position.z > -12 || !U.man) continue;
      const c = P.robeMan({ h: .95, mat: RM[(nk * 3 + 2) % RM.length], face: faceM, child: true, kind: 'sit', head: 'cloth' }); P.headwear(c, 'bare', { dark: hairM }); { const n = c.userData.neck; n.remove(n.children[n.children.length - 1]); }
      c.position.set(0, U.torsoH + .12 * U.s, .14 * U.s); U.upper.add(c); U.rider = c; c.userData.ph = .3 + nk * .4; nk++; } }
  // the live heads (A2): those near the tree turn up toward him when the people call him a sinner — staggered, eased
  const seatP = SW.clone();
  const LIVE = crowd.filter(g => g.position.distanceTo(V(SW.x, 0, SW.z)) < 6.5 && g.userData.kind === 'stand').slice(0, 9);
  LIVE.forEach((g, i) => { g.userData.turnAt = [.2, .65, 1.0, 1.4, .45, 1.8, 1.2, 2.1, .85][i]; });
  // Jesus (A3): back view, the same undyed oatmeal robe and grey-brown head cloth as other men (shared.md)
  const jesus = adult({ h: 1.76, mat: rimify(K.std('#c8b694', { roughness: .95, side: THREE.DoubleSide })), cloth: rimify(K.std('#8a7a66', { roughness: .95, side: THREE.DoubleSide })), broad: 1.03 });
  jesus.position.copy(JP); jesus.visible = false; S.add(jesus);
  // Zacchaeus: a small man (1.48 m), a rust-red head cloth (the one colour accent), a deep blue-grey robe, an ochre-brown mantle —
  // the same man in gouache-house.js and nocturne3d.js
  const rust = K.std('#5a2414', { roughness: .95, side: THREE.DoubleSide });   // (#134 fix: his own colours, deep — a small dark figure in the leaf shade, not a lit toy)
  const zac = P.robeMan({ h: 1.48, mat: K.std('#1c2532', { roughness: .95, side: THREE.DoubleSide }), cloth: K.std('#3e2c1c', { roughness: .95, side: THREE.DoubleSide }), face: faceM, head: 'cloth', broad: 1.04 });
  P.headwear(zac, 'cloth', { dark: hairM });
  { const n = zac.userData.neck.children; n[1].material = rust; n[3].material = rust; n[2].material = cordM; const bd = n[n.length - 1]; bd.scale.multiplyScalar(.72); bd.position.y -= .01; }
  closeSleeves(zac);
  { const U = zac.userData, k = 1.12; U.la *= k; U.lb *= k; for (const A of U.arms) { A.up.scale.y = k; A.fo.scale.y = k; A.hand.scale.multiplyScalar(1.8); } }   // a real arm (0.44 × height) and hand, not a doll's
  S.add(zac);
  // (round 2) the walkers of WA: their shadows slide over the wall; the lens sees them only small and far or not at all
  const WALK = []; { const RW = rng(808); for (let i = 0; i < 11; i++) { const g = adult({ h: 1.64 + RW() * .18, mat: RM[(RW() * RM.length) | 0], cloth: CM[(RW() * 5) | 0], broad: 1.0 + RW() * .1, wear: 'cloth' });
    g.userData.x = 4.88 + RW() * .25; g.userData.z0 = -10.5 - i * 1.35 - RW() * .5; g.userData.t0 = -RW() * .9; g.userData.Tg = 1.08 + RW() * .14; g.userData.ph = RW(); g.visible = false; S.add(g); WALK.push(g); } }
  // (#134, Luke 19:3 "he could not for the press") the road is thronged: ~95 simple people walking north with Him at one speed (no one
  // overtakes or bunches), each with its own cadence and phase, spaced unevenly; they step round the trunk; in Q18 they slow and stop
  // and a space opens round Him; heads near Him turn to Him. Muted tunics: undyed, ochre, faded indigo, madder; tied head cloths;
  // a few veiled women, a few children. Every one casts the noon shadow and takes the leaf dapple.
  const robesC = ['#c8b694', '#b08a4a', '#4e5f80', '#8a4a3a', '#7a5a40', '#8a8478', '#d0c0a0', '#9a7a50', '#5e6a7e', '#a0603e'].map(c => rimify(K.std(c, { roughness: .95, side: THREE.DoubleSide })));
  const clothC = ['#e8dcc4', '#c8b694', '#8a7a66', '#b0a08a', '#6a6a72', '#a08060'].map(c => rimify(K.std(c, { roughness: .95, side: THREE.DoubleSide })));
  const THRONG = []; { const RN = rng(1717), pts = [];
    for (let tries = 0; tries < 9000 && pts.length < 96; tries++) { const x = -2.6 + RN() * 6.3, z = -15 + RN() * 24;
      if (pts.some(p => Math.hypot(p[0] - x, (p[1] - z) * .85) < .78)) continue; pts.push([x, z]); }
    pts.forEach(([x, z]) => { const r = RN(), m = robesC[(RN() * robesC.length) | 0], cl = clothC[(RN() * clothC.length) | 0]; let g;
      if (r < .07) g = child({ h: 1.0 + RN() * .25, mat: m, cloth: cl, girl: RN() < .4 }); else if (r < .2) g = woman({ h: 1.55 + RN() * .1, mat: m, cloth: cl });
      else g = adult({ h: 1.64 + RN() * .18, mat: m, cloth: cl, broad: 1.02 + RN() * .1, wear: RN() < .15 ? 'bare' : 'cloth' });
      Object.assign(g.userData, { cx: x, z0: z, Tg: 1.0 + RN() * .26, ph: RN(), hd: RN() }); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(g); THRONG.push(g); }); }
  const SPEED = 1.0, smI = u => u * u * u * u * (2.5 + u * (-3 + u));   // ∫ smootherstep
  function crowdE(t, T) {   // the crowd's gait time: full speed, then easing to a near stop (.08) over T.cslow — its integral, pure in t
    const t0 = T.a1[0] - 3, a = T.cslow[0], b = T.cslow[1], k = .92; if (t <= a) return t - t0;
    if (t <= b) { const u = (t - a) / (b - a); return (a - t0) + (b - a) * (u - k * smI(u)); }
    return (a - t0) + (b - a) * (1 - k * .5) + (1 - k) * (t - b); }
  function throngPose(t, T, shot) {
    const e = crowdE(t, T), stop = sst((t - T.cslow[0]) / (T.cslow[1] - T.cslow[0])), J = shot === 'A2' ? jesus.position : null, R = lerp(.75, 1.55, stop);
    for (const g of THRONG) { const U = g.userData, w = P.walk(g, e + U.ph * U.Tg, 0, { T: U.Tg, L: SPEED * U.Tg / 2 }), id = P.idle(t, U.ph, { s: U.s });
      let x = U.cx, z = U.z0 - SPEED * e;
      const near = Math.sin(Math.PI * clamp((z + 23.5) / 7)); if (x > 2.45) x -= (x - 2.45) * near;   // round the trunk
      let head = [0, .06 * Math.sin(t * .7 + U.hd * 9)];
      if (J) { const dx = x - J.x, dz = z - J.z, d = Math.hypot(dx, dz) || 1e-3; if (d < R + .6) { const push = clamp((R + .6 - d) / .6) * (R + .6 - d) * .9; x += dx / d * push; z += dz / d * push; }
        if (d < 4.5) { const yaw = Math.atan2(-(J.x - x), -(J.z - z)), rel = Math.atan2(Math.sin(yaw), Math.cos(yaw)); head = [.05, clamp(rel, -.9, .9) * stop]; } }
      g.position.set(x, 0, z); g.rotation.y = 0;
      const feet = w.feet.map((f, i) => ({ u: lerp(f.u, id.feet[i].u, stop * .85), lift: f.lift * (1 - stop * .85), pitch: (f.pitch || 0) * (1 - stop) }));
      P.pose(g, { ...w, feet, bob: lerp(w.bob, id.bob, stop), swing: [w.swing[0] * (1 - stop), w.swing[1] * (1 - stop)], head, breath: id.breath }); }
  }
  S.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // ---------------------------------------------------------------- Zacchaeus' body: every contact a fixed world point (BODY-CHECK §4)
  const zs = zac.userData.s, ZU = zac.userData;
  const fwdOf = y => V(-Math.sin(y), 0, -Math.cos(y)), rightOf = y => V(Math.cos(y), 0, -Math.sin(y));
  const un = (a, ref) => { let d = a - ref; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return ref + d; };
  const yawN1 = face(n1.x, n1.z), yawN2 = yawN1 + Math.PI;   // facing the road · facing the limb (a turn to his LEFT, through −dH)
  const SL = Math.hypot(LIMB.seat[1].x - LIMB.seat[0].x, LIMB.seat[1].z - LIMB.seat[0].z);   // the seat limb's horizontal length (u per metre along dH)
  const onLimb = (h, out = 0) => { const u = SEAT_U + h / SL, r = LIMB.seat[2] + (LIMB.seat[3] - LIMB.seat[2]) * u; return limbAt('seat', u).addScaledVector(n1, out).add(V(0, r + .012, 0)); };   // a hand on top of the limb, h metres out along it
  const TOP = SW.y + rSeat;
  // apply a body state { piv (world pelvis), yaw, lean, twist, feet: [world | {u, lift, x}], hands: [world|null], hw, head }
  function applyBody(g, k) {
    const U = g.userData; g.position.set(k.piv.x, k.piv.y - U.hipY, k.piv.z); g.rotation.set(0, k.yaw, 0); g.updateMatrix();
    const inv = g.matrix.clone().invert();
    const feet = k.feet.map((f, i) => { if (!f.isVector3) return f; const l = f.clone().applyMatrix4(inv); return { u: -l.z, lift: l.y - U.ank, x: l.x - U.legs[i].sd * .1 * U.s }; });
    const hands = k.hands.map(h => h ? h.clone().applyMatrix4(inv) : null);
    P.pose(g, { feet, hands, handsW: k.hw, lean: k.lean, twist: k.twist || 0, side: 0, bob: 0, breath: k.breath ?? .5, head: k.head, swing: k.swing || [0, 0] });
  }
  // keyed channels: eased per segment (contacts plant and lift) or Hermite (the pelvis: velocity continuous)
  const keyed = (ks, x) => { if (x <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (x < ks[i + 1][0]) { const [a, va] = ks[i], [b, vb] = ks[i + 1], k = sst((x - a) / (b - a)); return va + (vb - va) * k; } return ks[ks.length - 1][1]; };
  const herm = (ks, x) => { const n = ks.length; if (x <= ks[0][0]) return ks[0][1].clone(); if (x >= ks[n - 1][0]) return ks[n - 1][1].clone();
    const tan = j => j === 0 || j === n - 1 ? V() : ks[j + 1][1].clone().sub(ks[j - 1][1]).divideScalar(ks[j + 1][0] - ks[j - 1][0]);
    let i = 0; while (i < n - 2 && x > ks[i + 1][0]) i++; const [a, A] = ks[i], [b, B2] = ks[i + 1], h = b - a, u = (x - a) / h, u2 = u * u, u3 = u2 * u;
    return A.clone().multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(tan(i), (u3 - 2 * u2 + u) * h).addScaledVector(B2, -2 * u3 + 3 * u2).addScaledVector(tan(i + 1), (u3 - u2) * h); };
  // the climb, in seconds τ from T.climb0 (A4) — facing the road all the way (no turn on the branch):
  //   0 sitting, both hands on the limb beside his hips · 0–0.55 he shifts forward to the limb's edge, looks down · 0.55–1.25 he slides
  //   off, the hands stay on the limb (now behind him, elbows bent back — lowering off a ledge), the legs reach and the feet land on the
  //   stone below (left 1.15, right 1.3) · 1.45–1.95 the hands let go · 1.75–2.1 the right foot steps down to the ground, 2.05–2.45 the
  //   left · then two steps toward Jesus (2.95–3.4, 3.35–3.8)
  const ROCK = SW.clone().addScaledVector(n1, .38).setY(0), ROCKTOP = .4;
  { const r = P.rock(K.std('#9a8a72', { roughness: 1 }), { w: .92, d: .7, top: ROCKTOP, seed: 3 }); r.position.copy(ROCK); r.rotation.y = face(n1.x, n1.z); r.visible = false; S.add(r);
    const r2 = P.rock(K.std('#8a7a64', { roughness: 1 }), { w: .5, d: .42, top: .22, seed: 7 }); r2.position.copy(ROCK).addScaledVector(dH, .62).addScaledVector(n1, .12); r2.visible = false; S.add(r2); }
  const HL = onLimb(-.2, .04), HR = onLimb(.2, .04);
  const LAND = SW.clone().addScaledVector(n1, .7).setY(0), DIRJ = JP.clone().sub(LAND).setY(0).normalize(), yawJ = un(face(DIRJ.x, DIRJ.z), yawN1);
  const YAW = [[0, yawN1], [2.85, yawN1], [3.7, yawJ]];
  const right1 = rightOf(yawN1), F = (base, sd, out) => base.clone().addScaledVector(right1, sd * .1 * zs).addScaledVector(n1, out);
  const PIV = [[0, SW.clone().addScaledVector(n1, .04).setY(TOP + .08)], [.55, SW.clone().addScaledVector(n1, .1).setY(TOP + .07)],
    [1.25, SW.clone().addScaledVector(n1, .33).setY(ROCKTOP + .063 + .69)], [1.6, SW.clone().addScaledVector(n1, .36).setY(ROCKTOP + .063 + .715)],
    [2.05, SW.clone().addScaledVector(n1, .52).setY(.86)], [2.45, SW.clone().addScaledVector(n1, .64).setY(.735)], [2.9, SW.clone().addScaledVector(n1, .7).setY(.757)],
    [3.4, SW.clone().addScaledVector(n1, .7).addScaledVector(DIRJ, .24).setY(.75)], [3.85, SW.clone().addScaledVector(n1, .7).addScaledVector(DIRJ, .52).setY(.757)], [4.6, SW.clone().addScaledVector(n1, .7).addScaledVector(DIRJ, .6).setY(.757)]];
  const LEAN = [[0, -.06], [.55, -.2], [1.25, -.1], [1.6, -.04], [2.05, -.16], [2.45, -.1], [2.9, -.05], [3.85, -.08]];
  const HEADP = [[0, -.22], [.55, -.5], [1.3, -.42], [2.0, -.5], [2.6, -.12], [3.2, .12], [3.85, .16]];
  // the feet: world points; in the air they are carried from the dangling sit (body frame at τ 0 / 0.55) to the stone
  const footW = (piv, sd, u, lift) => piv.clone().add(V(0, -ZU.hipY, 0)).add(V(sd * .1 * zs, ZU.ank + lift, -u).applyAxisAngle(UP, yawN1));
  const keyP = (ks, x) => { if (x <= ks[0][0]) return ks[0][1].clone(); for (let i = 0; i < ks.length - 1; i++) if (x < ks[i + 1][0]) { const [a, A] = ks[i], [b, B2] = ks[i + 1], k = sst((x - a) / (b - a));
      return L3(A, B2, k).add(V(0, (ks[i + 1][2] || 0) * Math.sin(Math.PI * k), 0)); } return ks[ks.length - 1][1].clone(); };   // [τ, point, lift of the step INTO this key]
  const FOOT = [-1, 1].map(sd => { const i = sd < 0 ? 0 : 1, land = [1.15, 1.3][i], down = sd > 0 ? [1.75, 2.1] : [2.05, 2.45], walk = sd > 0 ? [2.95, 3.4] : [3.35, 3.8];
    const rockP = F(ROCK, sd, -.02).setY(ROCKTOP + ZU.ank), ground = F(SW, sd, sd > 0 ? .7 : .62).setY(ZU.ank), on = LAND.clone().addScaledVector(DIRJ, sd > 0 ? .36 : .62).addScaledVector(rightOf(yawJ), sd * .1 * zs).setY(ZU.ank);
    return [[0, footW(PIV[0][1], sd, .3, .27)], [.55, footW(PIV[1][1], sd, .32, .24)], [land, rockP], [down[0], rockP], [down[1], ground, .07], [walk[0], ground], [walk[1], on, .06]]; });
  function climbState(tau) {
    const st = { piv: herm(PIV, tau), yaw: keyed(YAW, tau), lean: keyed(LEAN, tau), twist: 0, head: [keyed(HEADP, tau), 0], breath: .5 };
    st.feet = FOOT.map(ks => keyP(ks, tau));
    // letting go: each hand swings off the limb on an ARC round the shoulder — its direction turns grip → out to the side → down,
    // its distance eases from the grip's reach to a straight hang — weight 1 until it arrives (a weight fade or a straight path folded
    // the arm and flipped the elbow: the forearm turned 28–114° in a frame)
    const rk = sst((tau - 1.38) / 1.0), R1 = rightOf(st.yaw), sh = sd => st.piv.clone().add(V(0, .406, 0)).addScaledVector(R1, sd * .2);
    const DOWN = V(0, -1, 0), q = new THREE.Quaternion(), turn = (a, b, k) => a.clone().applyQuaternion(q.setFromUnitVectors(a, b).slerp(new THREE.Quaternion(), 1 - k));
    st.hands = [[HL, -1], [HR, 1]].map(([G, sd]) => { const S0 = sh(sd), d0 = G.clone().sub(S0), l0 = d0.length(); d0.normalize();
      const dm = R1.clone().multiplyScalar(sd).addScaledVector(DOWN, .45).normalize(), d2 = R1.clone().multiplyScalar(sd * .1).add(DOWN).normalize();
      const a0 = d0.angleTo(dm), a1 = dm.angleTo(d2), u = rk * (a0 + a1), dir = u < a0 ? turn(d0, dm, u / a0) : turn(dm, d2, (u - a0) / a1);   // one even sweep
      return S0.addScaledVector(dir, lerp(l0, .515, sst(rk))); });
    const hw = 1 - sst((tau - 2.4) / .25); st.hw = [hw, hw];
    return st;
  }
  // seated (A1–A3 and the climb's first frame): the same contacts as τ = 0, with the lean of the line
  function zacPose(t, T, shot) { if (shot === 'A2') return applyBody(zac, { ...climbState(0), head: [-.35, .2] });
    if (shot === 'A3' && t >= T.climb0) { applyBody(zac, climbState(t - T.climb0)); return; }
    const st = climbState(0), id = P.idle(t, .37, { s: zs });
    let lean = 0, headP = st.head[0] + .1, headY = 0;
    if (shot === 'A3') { const lk = eio((t - T.look[0]) / (T.look[1] - T.look[0])), jy = un(face(JP.x - SW.x, JP.z - SW.z) - yawN1, 0);
      headP = lerp(-.1, -.38, lk); headY = clamp(jy, -.9, .9) * lk; lean = -.12 * lk; }
    else { const pk = eio((t - T.peek[0]) / (T.peek[1] - T.peek[0])), sk = eio((t - T.shrink[0]) / (T.shrink[1] - T.shrink[0]));
      lean = -.18 * pk + .14 * sk; headP = -.1 - .25 * pk + .25 * sk; headY = .12 * pk; }
    applyBody(zac, { ...st, lean: st.lean + lean, head: [headP, headY + id.head[1] * .5], breath: id.breath });
  }
  // Jesus (WB): walks in from under the lens toward the north, eases to a stop, turns to the tree and lifts his head (no gesture)
  const JLEN = JP.distanceTo(JP0), JDIR = JP.clone().sub(JP0).normalize(), JGT = { T: 1.15, L: .56 };
  function jesusPose(t, T) {
    const s = jesus.userData.s, D = T.jw[1] - T.jw[0], v = JGT.L / (JGT.T / 2), acc = .8;
    // a gait time that runs at full speed, then eases to rest over the last 0.8 s (planted feet: the body moves with walk().dist)
    const e = Math.max(0, t - T.jw[0]), full = D - acc, tau = e < full ? e : full + acc * (1 - Math.pow(1 - clamp((e - full) / acc), 2)) / 2;
    const w = P.walk(jesus, T.jw[0] + tau, T.jw[0], JGT), id = P.idle(t, .2, { s }), stop = sst((t - T.jw[1] + .3) / .8);
    const dist = Math.min(JLEN, w.dist * (JLEN / Math.max(1e-3, v * (full + acc / 2))));
    jesus.position.copy(JP0).addScaledVector(JDIR, dist);
    const yWalk = face(JDIR.x, JDIR.z), yTree = un(face(SW.x - JP.x, SW.z - JP.z), yWalk), k = sst((t - T.jturn[0]) / (T.jturn[1] - T.jturn[0]));
    jesus.rotation.y = lerp(yWalk, yTree, k);
    const feet = w.feet.map((f, i) => ({ u: lerp(f.u, id.feet[i].u, stop), lift: f.lift * (1 - stop) + .03 * Math.sin(Math.PI * k) * (i === (k < .5 ? 0 : 1) ? 1 : 0), pitch: (f.pitch || 0) * (1 - stop) }));
    const lk = sst((t - T.look[0]) / (T.look[1] - T.look[0]));
    P.pose(jesus, { ...id, feet, bob: lerp(w.bob, id.bob, stop), lean: lerp(w.lean, -.01, stop) + .05 * lk, swing: [w.swing[0] * (1 - stop), w.swing[1] * (1 - stop)], head: [.2 * lk, 0] });   // (round 3: a small lift — the head cloth and shoulders hide the face from our high angle)
  }
  function walkersPose(t) { for (const g of WALK) { const U = g.userData, w = P.walk(g, t - T0w + U.t0 + 3, 0, { T: U.Tg, L: .52 }); g.position.set(U.x, 0, U.z0 - w.dist); g.rotation.y = 0; P.pose(g, { ...w, breath: .5, head: [0, .05 * Math.sin(t + U.ph * 6)] }); } }
  let T0w = 0;
  function crowdPose(t, T, shot) {
    for (const g of crowd) { const U = g.userData, id = P.idle(t, U.ph, { s: U.s });
      let head = id.head; if (U.turnAt != null && (shot === 'A2' || shot === 'A3' || shot === 'A4')) { const k = shot === 'A2' ? eio((t - T.sinner - U.turnAt) / 1.5) : 1;
        const d = seatP.clone().sub(g.position), yaw = Math.atan2(-d.x, -d.z) - g.rotation.y, yw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
        head = [lerp(id.head[0], .4, k), lerp(id.head[1], clamp(yw, -.9, .9), k)]; }
      if ((shot === 'A3' || shot === 'A4') && U.turnAt == null && U.i % 3 === 0) head = [.22, id.head[1]];   // people look to the man who stopped and to the tree
      P.pose(g, { ...id, head });
      if (U.rider) P.pose(U.rider, { ...P.idle(t, U.rider.userData.ph, { s: U.rider.userData.s }), hands: [null, null] }); }
  }

  // ---------------------------------------------------------------- the watercolour pass (fixed in the frame)
  const FS = (frag, uniforms) => { const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); return { m, sc, u: m.uniforms }; };
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const rtA = new THREE.WebGLRenderTarget(film.w, film.h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const rtB = new THREE.WebGLRenderTarget(film.w, film.h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const realSRT = R.setRenderTarget.bind(R);
  // god rays: the bright open sky between the leaves (depth 1), blurred radially toward the sun's screen point and added (warm white)
  const raysP = FS(`varying vec2 vUv; uniform sampler2D tIn, tDepth; uniform vec2 sun; uniform float k;
    float occ(vec2 uv){ float d = texture2D(tDepth, uv).r; vec3 c = texture2D(tIn, uv).rgb; return step(.99999, d) * smoothstep(.5, 1.1, dot(c, vec3(.3, .59, .11))); }
    void main(){ vec3 c = texture2D(tIn, vUv).rgb; vec2 dv = (vUv - sun) * (1. / 72.) * .92; vec2 uv = vUv; float a = 0., w = 1.;
      for (int i = 0; i < 72; i++){ uv -= dv; if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) break; a += occ(uv) * w; w *= .962; }
      a /= 26.; gl_FragColor = vec4(c + vec3(1., .94, .8) * a * k, 1.); }`, { tIn: { value: null }, tDepth: { value: null }, sun: { value: new THREE.Vector2(.5, .5) }, k: { value: 0 } });
  function renderAll(t, raysK = 0) {
    if (window.__NOREN) return;
    R.setRenderTarget = (tg, ...a) => realSRT(tg === null ? rtA : tg, ...a);
    try { film.render(t); } finally { R.setRenderTarget = realSRT; }
    const sp = cam.position.clone().addScaledVector(SUN, 900).project(cam);
    raysP.u.tIn.value = rtA.texture; raysP.u.tDepth.value = film.sceneRT.depthTexture; raysP.u.sun.value.set((sp.x + 1) / 2, (sp.y + 1) / 2); raysP.u.k.value = sp.z < 1 ? raysK : 0;
    realSRT(null); R.render(raysP.sc, ocam);
  }

  // ---------------------------------------------------------------- a frame
  function setCam(c) { cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.fov = c.fov; cam.near = c.shot === 'A2' ? 4.8 : .05; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  const segD = (q, A, B) => { const ax = B.x - A.x, az = B.z - A.z, k = clamp(((q.x - A.x) * ax + (q.z - A.z) * az) / (ax * ax + az * az)); return Math.hypot(q.x - A.x - ax * k, q.z - A.z - az * k); };
  let LANE = null;
  function frame(t, T) {
    const c = camAt(t, T); setCam(c); T0w = T.a1[0];
    aimSun(c.pos); LU.uSunV.value.copy(SUN).transformDirection(cam.matrixWorldInverse);
    const pour = c.shot === 'A2' ? eio((t - T.pour[0]) / (T.pour[1] - T.pour[0])) : ss(T.shaft[0], T.shaft[1], t);
    sunLamp.power = 900; sunL.intensity = 4.4; LU.uTrans.value = 1.1; keyL.intensity = 0; swayLeaves(t); sky.u.time.value = t;
    const wa = c.shot === 'A1'; jesus.visible = !wa; zac.visible = wa;   // (WB is his view from the crown: he is not in his own frame)
    if (!LANE) LANE = new Set(crowd.filter(g => segD(g.position, JP0, JP) < 1.0 || g.position.distanceTo(JP) < 1.8 || Math.hypot(g.position.x - SW.x, g.position.z - SW.z) < 1.2));
    for (const g of crowd) g.visible = false;   // (#134: the moving throng replaces it)
    for (const g of WALK) g.visible = wa;
    if (wa) walkersPose(t); else jesusPose(t, T);
    throngPose(t, T, c.shot);
    zacPose(t, T, c.shot);
    // the focus: the wall's shadows → the crown → him (WA); the man in the road (WB)
    const fA = c.pos.distanceTo(V(5.45, 1.2, -11)), fB = c.pos.distanceTo(SW), fk = ss(T.a1[0] + 2.5, T.k1 + 1.5, t);
    film.dofCfg.focus = wa ? lerp(fA, fB, fk) : c.pos.distanceTo(JP.clone().setY(1)); film.dofCfg.aperture = wa ? 2.4 : 1.8;
    film.look.exposure = .9;
    renderAll(t, wa ? 1.0 : .6);
    return c;
  }
  const project = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };

  // ---------------------------------------------------------------- 2D on top: the shaft and its motes (screen 'light')
  const beam = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const bx = c.getContext('2d'); bx.filter = 'blur(22px)';
    const g = bx.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, 'rgba(255,250,236,1)'); g.addColorStop(.55, 'rgba(255,244,222,.6)'); g.addColorStop(1, 'rgba(255,240,214,0)');
    bx.fillStyle = g; bx.beginPath(); bx.moveTo(112, 30); bx.lineTo(144, 30); bx.lineTo(220, 1000); bx.lineTo(36, 1000); bx.closePath(); bx.fill(); return c; })();
  const dot = [0, 1, 2].map(k => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 30), hard = [.25, .55, .9][k];
    g.addColorStop(0, 'rgba(255,250,232,1)'); g.addColorStop(hard * .6, 'rgba(255,246,224,.85)'); g.addColorStop(1, 'rgba(255,240,214,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; });
  const MOTES = (() => { const r = rng(91); return Array.from({ length: 90 }, () => ({ b: r() * 40, life: 3.5 + r() * 3, u: r(), v: r() * 2 - 1, d: r(), sp: .02 + r() * .03, ph: r() * 6.28 })); })();
  function shaft(ctx, from, to, wFar, k, len = 1.3) { if (k <= .002) return; const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - Math.PI / 2;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = k; ctx.translate(from[0], from[1]); ctx.rotate(a); ctx.drawImage(beam, -wFar / 2, -30 * d * len / 1000, wFar, d * len * 1.03); ctx.restore(); }
  // motes: born at a steady rate, live 3.5–6.5 s, drift slowly in the shaft; the count follows the shaft's strength (no bursts)
  function motes(ctx, t, from, to, wFar, k, draw = true) {
    let n = 0; if (k <= .01) return 0; const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    for (let i = 0; i < MOTES.length; i++) { const m = MOTES[i]; if (i / MOTES.length > k) continue;
      const age = ((t - m.b) % m.life + m.life) % m.life, life = Math.sin(Math.PI * age / m.life); if (life < .05) continue; n++; if (!draw) continue;
      const along = clamp(m.u + age * m.sp) * 1.15, w = (wFar * .15 + wFar * .4 * along) * m.v * .5, x = from[0] + ux * d * along - uy * w + Math.sin(t * .6 + m.ph) * 6, y = from[1] + uy * d * along + ux * w + Math.cos(t * .5 + m.ph) * 5;
      const lvl = m.d < .6 ? 0 : m.d < .85 ? 1 : 2, sz = [7, 18, 46][lvl] * (H / 1920) * (.7 + m.d * .5), al = [.7, .32, .1][lvl] * life * Math.min(1, k * 1.4);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = al; ctx.drawImage(dot[lvl], x - sz / 2, y - sz / 2, sz, sz); ctx.restore(); }
    return n;
  }
  // the light's strength per shot — it eases across every cut (A2 ends where A3 begins; A3 ends near A4's level): no step at a cut
  const moteK = (t, T, shot) => shot === 'A1' ? .25 + .35 * ss(T.shaft[0], T.shaft[1], t) : .6 + .25 * eio((t - T.pour[0]) / (T.pour[1] - T.pour[0]));
  const shaftK = (t, T, shot) => shot === 'A1' ? .28 * ss(T.shaft[0], T.shaft[1], t) * (1 - .6 * ss(T.shrink[0], T.shrink[1], t)) : .35 + .25 * eio((t - T.pour[0]) / (T.pour[1] - T.pour[0]));

  const star = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 60);
    g.addColorStop(0, 'rgba(255,248,224,1)'); g.addColorStop(.12, 'rgba(255,230,170,.7)'); g.addColorStop(1, 'rgba(255,210,140,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.globalCompositeOperation = 'lighter'; for (const a of [0, Math.PI / 2]) { x.save(); x.translate(64, 64); x.rotate(a + .3); const h = x.createLinearGradient(-64, 0, 64, 0); h.addColorStop(0, 'rgba(255,220,160,0)'); h.addColorStop(.5, 'rgba(255,236,190,.8)'); h.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = h; x.fillRect(-64, -1.5, 128, 3); x.restore(); } return c; })();
  function draw(ctx, t, T) {
    const c = frame(t, T);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(film.canvas, 0, 0, W, H);
    const sunS = project(c.pos.clone().addScaledVector(SUN, 900)), k = moteK(t, T, c.shot);
    const to = c.shot === 'A1' ? project(zac.position.clone().add(V(0, 1.0 * zs, 0))) : project(jesus.position.clone().add(V(0, 1.2, 0)));
    const sk = c.shot === 'A1' ? shaftK(t, T, c.shot) * ss(T.k1 - 1, T.k1 + 1, t) : shaftK(t, T, c.shot);
    if (c.shot === 'A2') shaft(ctx, sunS, to, W * .5, sk * .55, 1.25); motes(ctx, t, sunS, to, W * .5, k * .6);
    // the glint at his belt on 「부자」 (a small flare; the coins of his purse catch the sun)
    if (c.shot === 'A1') { const g = Math.sin(Math.PI * clamp((t - T.glint[0]) / (T.glint[1] - T.glint[0]))); if (g > .01) { const p = project(zac.position.clone().add(V(0, .62 * zs, 0)));
      const sz = H * .05 * (.6 + .4 * g); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .85 * g; ctx.drawImage(star, p[0] - sz / 2, p[1] - sz / 2, sz, sz); } }
    ctx.restore();
  }

  // ---------------------------------------------------------------- checks
  function probe(t, T) { const c = camAt(t, T); setCam(c); const p = SUBJ[c.shot] || (zacPose(t, T, c.shot), zac.position.clone().add(V(0, .9, 0)));
    const [sx, sy] = project(p); return { shot: c.shot, sx, sy, d: c.pos.distanceTo(p) }; }
  const moteCount = (t, T) => motes(null, t, [0, 0], [1, 1], 1, moteK(t, T, camAt(t, T).shot), false);
  // Zacchaeus' and Jesus' bone directions — the measure takes the change per frame
  function joints(t, T) { const shot = camAt(t, T).shot; zacPose(t, T, shot); const qs = [];
    const dir = m => V(0, 1, 0).applyQuaternion(m.quaternion);
    for (const A of zac.userData.arms) qs.push(dir(A.up), dir(A.fo)); for (const L of zac.userData.legs) qs.push(dir(L.thigh), dir(L.shin));
    if (shot === 'A3') { jesusPose(t, T); for (const A of jesus.userData.arms) qs.push(dir(A.up), dir(A.fo)); for (const L of jesus.userData.legs) qs.push(dir(L.thigh), dir(L.shin)); }
    return { shot, d: qs.map(v => v.toArray()) }; }
  // the climb: how far each held hand is from its hold (m), how far each leg is from full stretch, the max joint change per frame (deg)
  function climbCheck(T) { const out = { grip: 0, gripT: 0, reachArm: 0, footSlip: 0, maxDeg: 0, maxDegT: 0 }; let prev = null, prevF = null;
    for (let f = 0; f <= 4.4 * 30; f++) { const tau = f / 30, st = climbState(tau); applyBody(zac, st); zac.updateMatrixWorld(true);
      st.hands.forEach((h, i) => { if (!h || st.hw[i] < .999) return; const w = P.handAt(zac, i).applyMatrix4(zac.matrixWorld), e = w.distanceTo(h); if (e > out.grip) { out.grip = e; out.gripT = tau; }
        const A = ZU.arms[i]; out.reachArm = Math.max(out.reachArm, A.T.distanceTo(A.S2) / (ZU.la + ZU.lb)); });
      const fw = ZU.legs.map(L => L.foot.position.clone().applyMatrix4(zac.matrixWorld));
      const MOV = [[[0, 1.15], [2.05, 2.45], [3.35, 3.8]], [[0, 1.3], [1.75, 2.1], [2.95, 3.4]]];   // each foot's moving windows (planted elsewhere)
      if (prevF) fw.forEach((p, i) => { if (!MOV[i].some(([a, b]) => tau > a - .01 && tau < b + .04)) out.footSlip = Math.max(out.footSlip, p.distanceTo(prevF[i])); });
      const d = []; for (const A of ZU.arms) d.push(V(0, 1, 0).applyQuaternion(A.up.quaternion), V(0, 1, 0).applyQuaternion(A.fo.quaternion)); for (const L of ZU.legs) d.push(V(0, 1, 0).applyQuaternion(L.thigh.quaternion), V(0, 1, 0).applyQuaternion(L.shin.quaternion));
      if (prev) d.forEach((v, i) => { const a = Math.acos(clamp(v.dot(prev[i]), -1, 1)) * 57.3; if (a > out.maxDeg) { out.maxDeg = a; out.maxDegT = tau; out.bone = ['armL.up', 'armL.fo', 'armR.up', 'armR.fo', 'legL.thigh', 'legL.shin', 'legR.thigh', 'legR.shin'][i]; } });
      prev = d; prevF = fw; }
    for (const k of Object.keys(out)) if (typeof out[k] === 'number') out[k] = +out[k].toFixed(3); return out; }
  S.updateMatrixWorld(true);
  return { film, draw, beats, probe, moteCount, joints, climbCheck, dbg: { crowd, zac, jesus, SW, JP, n1, dH, camAt, climbState, applyBody } };
}
