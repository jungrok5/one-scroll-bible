// pentecost3d.js — 「kingdom」 8부 「오순절」 N170–N172 (film 973.9 → 989.9 at the 2026-11-28 script): 10-3 test cut A
// (rounds/r10-pilot/council/test-brief.md A · plan.md · bold.md — the stage director's drone start overrides the camera director's).
// N170 "약속하신 대로 성령이 오신 날, / 여종 앞에서 떨던 그 베드로가 일어나 예수님을 전했습니다."
// N172 "그날, 삼천 명이 세례를 받았습니다. / 사람을 취하리라던 그 말씀대로."   (next: N173, bread outside a door, warm light)
// Skills read first (rules.json skills-first; nothing edited at the source): motion-skills/cinematic-3d (lib3d/cine.js + kit.js) ·
//   cinecode camera-moves.md ("crane up", "push in", the drone reveal) · canvas-film BODY-CHECK / SCENE-RULES / LESSONS. Copied with
//   source notes: heal-village.js walls/olive/palm; lake-peter3d-b.js tiedHead/dressMan/peter/person, corona/godRays, the motes; the
//   first-draft aerial's world (git 38392d88 s3 = the still r10-pentecost-still-10.5.jpg, see P4 below).
// Film refs: 「노인을 위한 나라는 없다」 low sun for P3; George Steinmetz's caravans from the air (the body a speck, the shape in the long
//   shadow) and 「간디」's funeral from the air (a crowd as a river) for P4; FPV-drone reveals that skim a crowd and pull up over it.
// Shots (every time from beats(B); c1 = N170's second piece, c2b = N172's second piece):
//   (t8: P1 and P3 are one continuous shot 'op' — see op() below; the notes for P1/P3 describe its two halves)
//   P1 s1  N170 → c1        kept: push in, the stepped street: cool shadow, a front of warm light runs down it, dust only in its band
//   (P2, the bowed wall shadow, is removed — council plan.)
//   P3     c1 → N172        lengthened: telephoto from the foot of the steps, crane up 1.0 → 4.4 m: small upright Peter against the bright
//                           sky (he straightens on 「일어나」, the right arm rises once and goes slowly forward); the square's men before
//                           him as backlit silhouettes, each on his own long shadow (rule shadow-has-caster: no invisible casters); the sun
//                           up-left of him, never behind his head. Last 0.6 s: the
//                           camera pushes forward over the crowd's shadows toward the sun (accelerating into the drone's speed and heading).
//   P4     N172 → N173      the drone over the first draft's world, sun LOCKED at 15° (shadows ≈ 3.7× height, dark-brown and hard):
//                           skim  N172 → c2b      ≈ 5 m up, 35° down, 7 m/s along the street of walkers toward the pool and the sun:
//                                                 backlit dark figures with a thin gold rim, their long shadows streaming at the lens
//                           rise  N172+1.9 → past N173   (t9, 관리자 #117) one slow smootherstep climb over 6.1 s (7 → ≈ 35 m, pitch 15° → 35°,
//                                                 fov 54 → 38), the tilt a little behind the climb, still easing at the cut; peak 6.8°/s (t8 14.8°/s);
//                                                 the crane-and-orbit of the landing look runs under it; no roll, no stop
//                           (motion blur: 5 sub-frames while the camera is fast; no net shape, no rope lines)
// Rules kept: Peter = broad shoulders, tied head cloth, no face, small/backlit; no close heads; no flames, no dove; no words in the
//   art; fixed dither; everything a pure function of t; clean cuts.
// Sound cue table (film seconds at the current script; all from beats()):
//   973.9–977.2  P1 as before: low wind, far voices; the light front a rising gust down the street, cloth flaps
//   977.2  P3: Peter's voice far off, firm (words not intelligible), stone reverb; cloth as he straightens (977.5) · sleeve as the arm rises (978.8)
//   979.5  a low 「아…」 spreads through the crowd; the second band of wind passes down over the steps
//   982.3  the push: wind rising into a rush (0.6 s)
//   982.9  P4: the rush of the drone low over many footsteps, cloth, voices passing under the lens (Doppler, 3.6 s)
//   986.5  「슈욱」: the rush lifts and thins into open air (2.0 s), the footsteps fall away below
//   988.5  the aerial: water lapping, baptisms far below (a soft plunge + ring, 1.2 s), the crowd's murmur as one sound
//   989.6  a chord opens into N173 · 989.9 cut
// API: const PC = await (await import('./pentecost3d.js')).build(W, H); T = beats(B); PC.draw(ctx, t, T)  ·  PC.probe(t, T) · PC.joints(t, T)
import { Film, THREE, V, col, rng, GLSL } from '../lib3d/cine.js';
import * as K from '../lib3d/kit.js';
import * as P from './people3d.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const D2R = Math.PI / 180;
const hsh = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const yawTo = d => Math.atan2(-d.x, -d.z);
// t8 (관리자 #115, 2026-12-03): (나) the light-and-haze drone is now the default render; ?alt=ga keeps the old (가) light for comparison
const HAZE = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('alt') === 'ga');
// a figure faces −z: the root yaw that makes him face world direction d

// ---------------------------------------------------------------- the street: a stepped road climbing toward −z (the sun's side)
const ZS0 = -10, RISE = .16, RUN = 1.6, ZST0 = -48.2, ZST1 = -50.6, NST = 6;
const hS = z => RISE * Math.floor(Math.max(0, ZS0 - z) / RUN);
const Y0ST = hS(ZST0 + 1e-6), PLAT = Y0ST + 2.1;   // fix 2: a taller stair, Peter higher against the sky
const gY = z => z > ZST0 ? hS(z) : z > ZST1 ? Y0ST + Math.ceil((ZST0 - z) / ((ZST0 - ZST1) / NST) - 1e-9) * (PLAT - Y0ST) / NST : Math.max(hS(z), PLAT);
const PLZ = z => ss(-26, -30, z) * (1 - ss(-49.6, -50.8, z));   // the square: the street widens
const halfW = z => 3.6 + 4.9 * PLZ(z);
const PETER = V(-.5, PLAT, -52.2);
// the sun up the street and to the left: it rakes the right-hand walls (the front reads on them) and backlights Peter from his left
const SUN1 = V(Math.sin(-22 * D2R) * Math.cos(16 * D2R), Math.sin(16 * D2R), -Math.cos(22 * D2R) * Math.cos(16 * D2R));   // fix 1: lower, so Peter stands against the bright sky near the sun
// ---------------------------------------------------------------- the pool (shot 3), far from the street (fog hides one from the other)
const PO = V(0, 0, 640), PSI = 14 * D2R, NR = 6, A0 = 7.4, B0 = 4.1, DR = .85, STEP = .3, YW = -(NR * STEP) - .36, YF = YW - .95;
// LOCKED (council plan.md: sun 15–19°, shadows 4–6× height, dark-brown hard shadows; later briefs may not change it): the first draft's
// elevation 15° — the low end of the lock (13° in the first draft). Azimuth −32° (first draft −12°): t2 found the sun flipping across the
// P3 → drone cut (P3's sun is up-left of Peter); now it stands ≈ 30° left of the drone's heading, off the frame's left edge, so every shadow
// leans down-right toward the lens in both shots, as in P3 (still from each man's feet, still beyond the pool)
const SUN_EL = 15, SUN_AZ = -32, SUN3 = V(Math.sin(SUN_AZ * D2R) * Math.cos(SUN_EL * D2R), Math.sin(SUN_EL * D2R), -Math.cos(SUN_AZ * D2R) * Math.cos(SUN_EL * D2R));

const P3_PUSH = 1.8, P3_D = 15.6, P3_FGPOS = () => V(1.3, 0, 34 - P3_D - .96);   // t6: the man whose back hides the cut — 0.96 m ahead of the lens at the cut
export function beats(B) {
  const T = { ...B }, c1 = B.N170b, c2 = B.N172, end = B.N173;
  T.cut = c2;                                   // t7 (관리자 #113: the glide over one man's shoulder read as awkward): a clean cut on 「그날」 — low telephoto up at
                                                //   small Peter against the sky → the wide drone high over the street (nobody comes near the lens)
  // t8 (점검 MAJOR 3.3: P1 → P3 read as a jump cut on one axis — the sun and the crowd came in one frame): P1 and P3 are now ONE shot
  //   ('op'): the camera goes on up the street behind the walkers, rises over the crowd and narrows onto small Peter; sun and crowd
  //   are in the frame from the first frame. The only cut is 「그날」 (관리자 #113).
  T.shots = [['op', B.N170, T.cut], ['p4', T.cut, end]];
  T.t0 = B.N170; T.c1 = c1; T.p3 = c1; T.c2 = c2; T.c2b = B.N172b ?? c2 + 3.6; T.end = end;
  // t9 (관리자 #117: the climb from the horizon to the look down came in 1.3 s — too sudden): the rise starts gently ≈ 1.9 s after
  //   「그날」 and runs past the end of the shot (smootherstep over 6.1 s, still easing at the cut to N173): no start or stop, the tilt
  //   spread over ≈ 5 s, the peak angular speed ≈ 40 % of t8's
  T.rise = [c2 + 1.9, end + 1.0];
  T.land = T.rise[0];                           // the crane-and-orbit of the landing look runs under the whole rise
  T.sun = [B.N170 + .05, B.N170 + 1.0];        // the sun comes out of the cloud
  T.fr0 = B.N170;                               // the front: z = −110 at fr0, +45 m/s toward the lens (passes it ≈ fr0 + 2.8)
  T.bow = [c1 - .7, c1 + .4];                   // t8 (점검: 3.5–5 s he only stood): small Peter straightens toward 「일어나」 …
  T.arm = [c1 + .3, c1 + 1.6];                  // … both arms open to the crowd …
  T.fwd = [c1 + 1.6, c1 + 3.4];                 // … and go slowly forward …
  T.emph = [c1 + 3.7, c1 + 5.1];                // … and once more, higher, as he speaks on
  T.sweep = [c1 + .4, c1 + 4.4];                // P3: the second band of light, from him over the crowd to the lens
  return T;
}

// the action sheet (motion/films/actions.mjs; SOUND.md): what moves on screen, B = beats(b) (film seconds = block time of PENT).
// Times are the ones op() / p4() / posePeter() / setBaptism() in build() read; inline numbers copied from them are named per entry (keep in step).
// Each action stays inside its shot (T.shots: op N170 → cut, p4 cut → N173).
export function actions(B) {
  if (!B || !Array.isArray(B.shots) || B.fr0 == null || !Array.isArray(B.sweep) || !Array.isArray(B.rise)) return [];
  const T = B, out = [], OP = [T.t0, T.cut], P4 = [T.cut, T.end];
  const add = (win, t, len, kind, what) => { const a = Math.max(t, win[0]), b = Math.min(t + len, win[1]); if (b < a || (len > 0 && b - a < .05)) return; out.push({ t: a, len: len > 0 ? b - a : 0, kind, what }); };
  // op — the front of light: zF = −72 + 30·(t − fr0), its lamp while u < 2.8 (the lower crowd turns as it passes, poseLower)
  add(OP, T.fr0, 2.8, 'light', 'a front of warm light runs down the stepped street toward the lens; the people on the steps turn as it passes (a rising gust, cloth flapping)');
  add(OP, T.t0, T.cut - T.t0, 'act', 'people walk up the stepped street ahead of the lens (many footsteps on stone steps, cloth)');
  // op — opCam(): the lens speeds up the street (OPV ss(2.8, 6.2, u)) and rises 1.7·ss(2.6, 8.8, u), fov 46 → 35 (eio(u / 7.5))
  add(OP, T.t0 + 2.6, 6.2, 'act', 'the camera speeds up the street and cranes up over the crowd, narrowing onto small Peter on the steps (one rising move)');
  // op — frontLamp.power = 8·ss(2.8, 4.0, u) by Peter's platform
  add(OP, T.t0 + 2.8, 1.2, 'light', 'warm light swells round Peter on the platform above the crowd');
  // posePeter(): bowK over T.bow, armK over T.arm, fwd over T.fwd, emph = sin(π·…) over T.emph
  add(OP, T.bow[0], T.bow[1] - T.bow[0], 'act', 'small Peter, bowed, straightens up on the platform (cloth)');
  add(OP, T.arm[0], T.arm[1] - T.arm[0], 'act', 'he opens both arms to the crowd (sleeves, robe)');
  add(OP, T.fwd[0], T.fwd[1] - T.fwd[0], 'act', 'his arms go slowly forward toward the people (sleeves)');
  add(OP, T.emph[0], T.emph[1] - T.emph[0], 'act', 'his arms rise once more, higher, as he speaks on (sleeves)');
  // op — the second band of light (P3 sweep) from u ≥ 3.5: zE = lerp(−50, 30) over T.sweep
  add(OP, Math.max(T.sweep[0], T.t0 + 3.5), T.sweep[1] - Math.max(T.sweep[0], T.t0 + 3.5), 'light', 'a second band of light runs from him over the crowd to the lens');
  // p4 — P4C(): skim at 4.5 m/s, 7 m up, until T.rise[0]; then one smootherstep climb over T.rise (runs past the cut)
  add(P4, T.cut, T.rise[0] - T.cut, 'act', 'the drone skims low along a street of walkers toward the sun (rush of air, many footsteps and voices passing under)');
  add(P4, T.rise[0], T.rise[1] - T.rise[0], 'act', 'the camera climbs in one slow smooth rise high over the city and the pool (the rush lifting and thinning into open air)');
  // p4 — setBaptism(): BAPS [.., t0 after 「그날」, D] copied from build() (keep in step); each goes under at t0 + .28·D, comes up at t0 + .67·D
  { const BAPS = [[5.95, 2.6], [5.15, 2.75], [4.35, 2.5], [3.45, 2.85], [4.75, 2.45], [3.85, 2.7], [3.1, 2.55], [5.55, 2.9]];
    const U = BAPS.map(([t0, D]) => [T.c2 + t0 + .28 * D, T.c2 + t0 + .67 * D]).sort((a, b) => a[0] - b[0]);
    add(P4, U[0][0], U[0][1] - U[0][0], 'act', 'far below in the pool, the first man is laid back under the water and raised (a soft plunge, water streaming, a ring)');
    add(P4, U[1][0], T.end - U[1][0], 'act', `the other baptisms follow one after another, about every ${((U[U.length - 1][0] - U[0][0]) / (U.length - 1)).toFixed(1)} s (soft plunges and rings far below, the crowd's murmur)`); }
  return out.sort((a, b) => a.t - b.t);
}

export async function build(W, H) {
  const vert = H > W, FOV = vert ? 46 : 32;
  const film = new Film({
    W, H, dur: 1e4, fov: FOV, near: .1, far: 3000,
    atmos: { density: .006, falloff: .035, base: 0, start: 2, color: col('#c49a70', .6), colorUp: col('#a8a8b0', .55), max: 2000, scatter: 1, anisotropy: .8, phaseMix: .85 },
    bloom: { strength: .07, radius: 1.1, tint: col('#ffe2b8') },
    dof: { focus: 20, aperture: .6, maxCoc: 18 },
    look: { exposure: 1.0, contrast: 1.05, saturation: 1.0, lift: col('#0a0908'), shadowTint: col('#d0d4e8'), highTint: col('#fff0d8'), vignette: .3, grain: .024, ca: .3 },
    ...(HAZE ? { cloud: { bottom: -1, top: 4.5, density: .03, scale: .02, cover: .42, steps: 20, wind: V(.03, 0, .012), litTop: col('#ffe0b4', 1.3), litBottom: col('#d4a474', .9), shadow: col('#6a4a34', .5) } } : {}),   // (나) only: a low drifting haze layer
  });
  const HCLOUD = film.cloud; film.cloud = null;
  film.canvas.style.display = 'none';
  Object.defineProperty(film, 'frame', { get: () => 0, set: () => {} });   // fixed dither: no per-frame shimmer (lake-peter3d-b.js)
  const S = film.scene, cam = film.camera;
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const G = {}; for (const n of ['street', 'pool']) { const g = new THREE.Group(); S.add(g); G[n] = g; }

  // ---------------------------------------------------------------- light
  const sky = K.sky(film, { top: col('#56739f', .6), mid: col('#cfae8e', .95), horizon: col('#ffd39a', 1.6), sunDir: SUN1, sunColor: col('#fff1d4', 18), sunGlow: col('#ffc583', 1.5), clouds: .3, cloudColor: col('#ffe2c0', 1.1), cloudShade: col('#a48a84', .7) });
  const SK = sky.u;
  const hemi = new THREE.HemisphereLight(col('#a8b6cc'), col('#6a5240'), .6); S.add(hemi);
  const sunL = new THREE.DirectionalLight(col('#ffd7a2'), 3.2); sunL.castShadow = true; sunL.shadow.mapSize.set(4096, 4096);
  sunL.shadow.bias = -.0004; sunL.shadow.normalBias = .04; S.add(sunL, sunL.target);
  const sunLamp = film.lamp(V(0, 200, -2000), '#ffcf96', { power: 900, size: 6, fog: 1 });
  const frontLamp = film.lamp(V(0, 5, -60), '#ffd49a', { power: 0, size: 7, fog: 1 });
  let shadowKey = '';
  function shadowAt(c, half, dir) { const k = c.x.toFixed(1) + c.z.toFixed(1) + half + dir.x.toFixed(3); if (k === shadowKey) return; shadowKey = k;
    sunL.target.position.copy(c); sunL.position.copy(c).addScaledVector(dir, 400); const sc = sunL.shadow.camera; Object.assign(sc, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 900 }); sc.updateProjectionMatrix(); sunL.target.updateMatrixWorld(); }

  // ---------------------------------------------------------------- one patch for every lit surface: the light front + the rim light
  // The sun's direct light is masked by a front in world space (lit where z < uFront, the edge broken by noise like a cloud shadow's);
  // uShade = how much direct light the shadowed side keeps; the edge itself adds a warm glow (the band). Rim after lake-peter3d-b.js rimify.
  const LU = { uGold: { value: 0 }, uFront: { value: -1e4 }, uEdgeK: { value: 0 }, uEdgeW: { value: 5 }, uEdgeC: { value: col('#ffd8a0', 1) }, uShade: { value: 1 }, uSunV: { value: V(0, 0, -1) }, uRimC: { value: col('#ffb070', 1.15) }, uT: { value: 0 } };
  function patch(m, key, { rim = 0, map = '', wave = false } = {}) {
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, LU); sh.uniforms.uRimS = { value: rim };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLWP; varying vec3 vLWN; uniform float uFront, uEdgeK, uT;')
        .replace('#include <begin_vertex>', wave ? `#include <begin_vertex>
          { vec4 wz = modelMatrix * vec4(position, 1.); float ed = exp(-pow((wz.z - uFront) / 7., 2.)) * uEdgeK;
            transformed.z += (sin(uT * 5.3 + wz.z * 1.3 + wz.x) * .025 + ed * sin(uT * 10.5 + wz.x * 2.1 + wz.z) * .1) * uv.y; }` : '#include <begin_vertex>')
        .replace('#include <project_vertex>', `#include <project_vertex>
          { vec4 lw = vec4(transformed, 1.); vec3 ln = objectNormal;
            #ifdef USE_INSTANCING
            lw = instanceMatrix * lw; ln = mat3(instanceMatrix) * ln;
            #endif
            vLWP = (modelMatrix * lw).xyz; vLWN = normalize(mat3(modelMatrix) * ln); }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec3 vLWP; varying vec3 vLWN; uniform float uFront, uEdgeK, uEdgeW, uShade, uRimS, uT, uGold; uniform vec3 uEdgeC, uSunV, uRimC; float gE = 0.;
          ${GLSL.hash}
          float frontZ(vec3 p){ return p.z + (vnoise(p.xz * .05 + 3.) - .5) * 7. - p.y * .3; }   // director fix: smooth in z only — the .3-frequency term flickered the left wall`)
        .replace('#include <map_fragment>', '#include <map_fragment>\n' + map)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { float fz = frontZ(vLWP), lit = 1. - smoothstep(uFront - 9., uFront + 9., fz), ed = exp(-pow((fz - uFront) / uEdgeW, 2.)) * uEdgeK;
            float sh = mix(uShade, 1., lit); reflectedLight.directDiffuse *= sh; reflectedLight.directSpecular *= sh;
            totalEmissiveRadiance += diffuseColor.rgb * uEdgeC * ed + vec3(1., .835, .54) * gE * uGold * 2.6 * smoothstep(.0, .004, dot(reflectedLight.directDiffuse, vec3(.33)));   /* the gold edge is sunlight: the crowd's shadows cut it */
            if (uRimS > 0.) { vec3 Vd = normalize(vViewPosition); float fr = pow(1. - clamp(dot(normal, Vd), 0., 1.), 3.2); totalEmissiveRadiance += uRimC * fr * smoothstep(-.2, .55, dot(normal, uSunV)) * uRimS * mix(.25, 1., lit); } }`); };
    m.customProgramCacheKey = () => 'pc-' + key; return m; }
  // plastered fieldstone / mud brick where the plaster fell (heal-village.js wallM, copied; brick courses added)
  const WALL = `{ vec3 N = normalize(vLWN); vec2 q = abs(N.y) > .7 ? vLWP.xz : (abs(N.x) > abs(N.z) ? vLWP.zy : vLWP.xy);
      float big = fbm(q * .35 + 3.1), fine = vnoise(q * 3.1) * .6 + vnoise(q * 7.3) * .4;
      vec3 c = diffuseColor.rgb * mix(.8, 1.1, big) * mix(.9, 1.06, fine);
      vec2 bq = vec2(q.x * 2.3 + floor(q.y * 3.1) * .5, q.y * 3.1); float brick = smoothstep(.0, .08, fract(bq.x)) * smoothstep(.0, .1, fract(bq.y));
      float bare = smoothstep(.5, .6, fbm(q * .45 + 11.)) * (1. - abs(N.y));
      c = mix(c, c * mix(.55, .95, brick) * vec3(1.04, .93, .82), bare * .9);
      c *= mix(1., .82, smoothstep(.62, .8, vnoise(vec2(q.x * 4., q.y * .4))) * (1. - abs(N.y)));
      diffuseColor.rgb = c; }`;
  // limestone treads: slabs across the street, worn paler in the middle where feet go, darker risers
  const PAVE = `{ vec3 N = normalize(vLWN); vec2 q = vLWP.xz; float n = fbm(q * .4), f = vnoise(q * 4.1);
      vec3 c = diffuseColor.rgb * mix(.84, 1.08, n) * mix(.93, 1.05, f);
      { float row = floor(q.y * 1.1), sx = q.x * .7 + h12(vec2(row, 3.)) * 5., slab = floor(sx);
        float jx = smoothstep(.0, .05, fract(sx)) * smoothstep(1., .95, fract(sx)), jz = smoothstep(.0, .06, fract(q.y * 1.1)) * smoothstep(1., .94, fract(q.y * 1.1));
        c *= mix(.86, 1.08, h12(vec2(slab, row))) * mix(.62, 1., jx * jz * step(.7, N.y) + (1. - step(.7, N.y))); }
      c *= mix(1., 1.08, (1. - smoothstep(1.2, 3.2, abs(vLWP.x))) * step(.7, N.y));
      if (N.y < .5) c *= .88;
      { float fe = fract((-10. - vLWP.z) / 1.6); gE = step(.7, N.y) * (1. - smoothstep(.0, .08, fe)) * step(vLWP.z, -10.); }   // the tread's front edge (P3: a line of gold)
      diffuseColor.rgb = c; }`;
  const M = {
    wall: patch(K.std('#d8c09c', { roughness: .92 }), 'w1', { map: WALL }), wall2: patch(K.std('#c9a57c', { roughness: .92 }), 'w2', { map: WALL }), wall3: patch(K.std('#e0ccaa', { roughness: .92 }), 'w3', { map: WALL }),
    wall4: patch(K.std('#b8986f', { roughness: .95 }), 'w4', { map: WALL }), wall5: patch(K.std('#d2cabb', { roughness: .9 }), 'w5', { map: WALL }), wall6: patch(K.std('#a8957c', { roughness: .95 }), 'w6', { map: WALL }),
    pave: patch(K.std('#cdb898', { roughness: .9 }), 'pv', { map: PAVE }), ashlar: patch(K.std('#d6c6a6', { roughness: .9 }), 'as', { map: WALL }),
    dark: K.std('#1a120c', { roughness: 1 }), wood: patch(K.std('#5a4028', { roughness: .85 }), 'wd'), roof: patch(K.std('#a8906e', { roughness: .95 }), 'rf'),
    leaf: patch(K.std('#5f6a4a', { roughness: .9 }), 'lf'), trunk: patch(K.std('#4a3a2a', { roughness: .95 }), 'tk'),
  };
  const awnCols = ['#9a6a3a', '#7a3a2a', '#b89a6a', '#4c5a6a', '#8a7a52'].map((c, i) => patch(K.std(c, { roughness: .95, side: THREE.DoubleSide }), 'aw' + i, { wave: true }));

  // the far street beyond the landing (P3 hides it: from the foot of the steps Peter then stands against the open sky)
  const FAR = new THREE.Group(); G.street.add(FAR);
  // ---------------------------------------------------------------- the street's ground: one merged mesh of treads (40 m wide, under the houses)
  { const br = new Set([80, ZS0, ZST0, ZST1, -290]); for (let z = ZS0; z > -290; z -= RUN) br.add(+z.toFixed(4)); for (let i = 1; i < NST; i++) br.add(+(ZST0 - i * (ZST0 - ZST1) / NST).toFixed(4));
    const zs = [...br].sort((a, b) => b - a), parts = [], partsF = [];
    for (let i = 0; i < zs.length - 1; i++) { const z0 = zs[i], z1 = zs[i + 1], y = gY((z0 + z1) / 2), g = new THREE.BoxGeometry(46, y + 3, z0 - z1); g.translate(0, (y - 3) / 2, (z0 + z1) / 2); (z0 > -64 ? parts : partsF).push([g]); }
    for (const [pp, grp] of [[parts, G.street], [partsF, FAR]]) { const m = new THREE.Mesh(K.mergeGeometries(pp), M.pave); m.receiveShadow = true; m.castShadow = true; grp.add(m); } }

  // ---------------------------------------------------------------- houses on both sides (irregular, plaster and bare brick, doors, awnings)
  const R = rng(7070), boxes = [], beamM4 = [], lampAt = [];
  const addBox = (grp, w, h, d, x, y, z, ry, mat, r = .06) => { const b = new THREE.Mesh(K.roundedBox(w, h, d, r, 2), mat); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; grp.add(b); return b; };
  const archG = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return new THREE.ShapeGeometry(s, 10); };
  const glowM = K.glow('#ffb468', 1.5), WALLS = [M.wall, M.wall2, M.wall3, M.wall4, M.wall5, M.wall6];
  for (const sd of [-1, 1]) { let z = 46; while (z > -290) {
      const wz = 3.6 + R() * 4.4, d = 6 + R() * 4, z1 = z - wz, zc = (z + z1) / 2; let hw = 0; for (let k = 0; k <= 6; k++) hw = Math.max(hw, halfW(lerp(z, z1, k / 6)));
      const x0 = sd * (hw + .1 + R() * .9), base = gY(z) - .5, lowZ = zc < -47, top = gY(z1) + (lowZ ? 2.2 + R() * .7 : 3 + R() * 3.6 + (R() < .3 ? 2.6 : 0)), m = WALLS[(R() * WALLS.length) | 0], ry = (R() - .5) * .06, far = zc < -150;   // fix 1: low houses round the landing — the sky opens behind Peter
      const hg = new THREE.Group(); hg.position.set(x0 + sd * d / 2, 0, zc); hg.rotation.y = ry; (zc < -57 ? FAR : G.street).add(hg);
      addBox(hg, d, top - base, wz, 0, (top + base) / 2, 0, 0, m);
      addBox(hg, d + .12, .18, wz + .12, 0, top + .04, 0, 0, M.roof, .04);
      // an irregular roof line: parapets of different heights, a room on the roof, a low dome, beam ends under the roof
      const ph = .25 + R() * .55; for (const s2 of [-1, 1]) addBox(hg, d, ph, .18, 0, top + ph / 2 + .1, s2 * (wz / 2 - .09), 0, m, .04);
      addBox(hg, .18, ph * (.6 + R() * .6), wz, -sd * (d / 2 - .09), top + ph / 2 + .1, 0, 0, m, .04);
      const roofK = lowZ ? .8 + R() * .2 : R();
      if (roofK < .4) { const uw = d * (.35 + R() * .25), ud = wz * (.4 + R() * .3), uh = 2.2 + R() * .8, ux = sd * (d / 2 - uw / 2 - .4) * R(), uz = (R() - .5) * (wz - ud) * .6; addBox(hg, uw, uh, ud, ux, top + uh / 2, uz, 0, m);
        addBox(hg, uw + .1, .14, ud + .1, ux, top + uh + .05, uz, 0, M.roof, .03);
        if (R() < .5) { const dm = new THREE.Mesh(new THREE.SphereGeometry(Math.min(uw, ud) * .38, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), m); dm.position.set(ux, top + uh + .1, uz); dm.castShadow = dm.receiveShadow = true; hg.add(dm); } }
      else if (roofK < .58) { const r0 = Math.min(d, wz) * (.28 + R() * .08), dm = new THREE.Mesh(new THREE.SphereGeometry(r0, 20, 9, 0, Math.PI * 2, 0, Math.PI / 2), m); dm.position.set(sd * .3, top + .1, 0); dm.scale.y = .8; dm.castShadow = dm.receiveShadow = true; hg.add(dm); }
      else if (roofK < .72) { for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.1, 5), M.wood); po.position.set(-sd * (d / 2 - 1.6) + px * .9, top + 1.05, pz * Math.min(1.3, wz / 2 - .4)); po.castShadow = true; hg.add(po); }   // a pergola on the roof (vine poles, slats)
        for (let k = 0; k < 6; k++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(2.0, .06, .08), M.wood); sl.position.set(-sd * (d / 2 - 1.6), top + 2.1, (k / 5 - .5) * Math.min(2.6, wz - .8)); sl.castShadow = true; hg.add(sl); } }
      const fy = gY(zc), fx = -sd * (d / 2 + .012), bn = Math.floor(wz / .55);
      if (R() < .55 && zc >= -57) for (let k = 0; k < bn; k++) beamM4.push(new THREE.Matrix4().compose(hg.position.clone().add(V(fx - sd * .16, top - .32, (k + .5) * wz / bn - wz / 2).applyAxisAngle(V(0, 1, 0), 0)), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2), V(1, 1, 1)));
      if (wz > 3.8 && R() < .85) { const dw = .9 + R() * .3, dh = 1.8 + R() * .35, arch = R() < .5, door = new THREE.Mesh(arch ? archG(dw, dh + .3) : new THREE.PlaneGeometry(dw, dh), M.dark); door.rotation.y = -sd * Math.PI / 2; const dz = (R() - .5) * (wz - 2.2); door.position.set(fx, fy + (arch ? 0 : dh / 2), dz); hg.add(door);
        if (!arch) addBox(hg, .28, .2, dw + .5, fx + sd * -.08, fy + dh + .1, dz, 0, M.wood, .03);
        else { const ar = new THREE.Mesh(new THREE.TorusGeometry(dw / 2 + .08, .09, 5, 14, Math.PI), m); ar.rotation.y = -sd * Math.PI / 2; ar.position.set(fx - sd * .03, fy + dh + .3 - dw / 2, dz); hg.add(ar); }
        if (!far && zc > -80 && R() < .3 && lampAt.length < 8) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(dw * .7, dh * .5), glowM); gl.rotation.y = -sd * Math.PI / 2; gl.position.set(fx + sd * .25, fy + dh * .3, dz); hg.add(gl); lampAt.push(hg.position.clone().add(V(fx - sd * .4, fy + .9, dz))); } }
      // a wooden balcony, or an outside stair up to the roof
      if (!far && R() < .16) { const bz = (R() - .5) * (wz - 2.4), bwz = Math.min(2.4, wz - 1); addBox(hg, .9, .14, bwz, fx - sd * .45, fy + 3.0, bz, 0, M.wood, .02); for (let k = 0; k <= 4; k++) { const po = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .8, 5), M.wood); po.position.set(fx - sd * .86, fy + 3.45, bz + (k / 4 - .5) * bwz); hg.add(po); } addBox(hg, .06, .06, bwz, fx - sd * .86, fy + 3.85, bz, 0, M.wood, .01); }
      else if (!far && R() < .15 && wz > 4.5) { const nS = Math.max(4, Math.round((top - fy) / .32)); for (let k = 0; k < nS; k++) addBox(hg, .85, (k + 1) * (top - fy) / nS, .34, fx - sd * .43, fy + (k + 1) * (top - fy) / nS / 2, wz / 2 - .3 - k * (wz - .6) / nS, 0, m, .03); }
      for (let k = 0; k < 4; k++) if (R() < .55 && top - fy > 4) { const win = new THREE.Mesh(new THREE.PlaneGeometry(.42, .55), M.dark); win.rotation.y = -sd * Math.PI / 2; win.position.set(fx, fy + 2.9 + R() * (top - fy - 3.8), (R() - .5) * (wz - 1.2)); hg.add(win); }
      if (R() < .4) { const aw = 1.0 + R() * .5, al = Math.min(wz - .6, 2.2 + R() * 1.8), ag = new THREE.PlaneGeometry(al, aw, 10, 4); const awn = new THREE.Mesh(ag, awnCols[(R() * awnCols.length) | 0]);
        awn.rotation.order = 'YXZ'; awn.rotation.y = -sd * Math.PI / 2; awn.rotation.x = -(Math.PI / 2 - .38); awn.position.set(fx - sd * aw * .46, fy + 2.35, (R() - .5) * (wz - al)); awn.castShadow = awn.receiveShadow = true; hg.add(awn);
        // poles to the street (the awning hangs on them)
        for (const e of [-1, 1]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.0, 5), M.wood); pl.position.set(fx - sd * aw * .9, fy + 1.0, awn.position.z + e * (al / 2 - .1)); pl.castShadow = true; hg.add(pl); } }
      if (R() < .3) { const jar = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .55, 10), patch(K.std('#9a6a48', { roughness: .9 }), 'jar')); jar.position.set(fx - sd * .3, fy + .27, (R() - .5) * (wz - 1)); jar.castShadow = true; hg.add(jar); }
      boxes.push(hg);
      z = z1 - (R() < .22 ? 1.2 + R() * .9 : 0); } }
  // the landing's low wall behind Peter is the street going on up; beyond the city: the temple's platform and sanctuary in the haze
  { const gt = gY(-290); const pl = new THREE.Mesh(new THREE.PlaneGeometry(900, 700), M.pave); pl.rotation.x = -Math.PI / 2; pl.position.set(0, gt, -640); pl.receiveShadow = true; G.street.add(pl);
    const zt = -900; addBox(G.street, 230, 40, 30, -300, gt + 20 - 6, zt, 0, M.ashlar, .3);
    for (let k = 0; k < 9; k++) addBox(G.street, 3, 4, 3, -410 + k * 28, gt + 36, zt + 14, 0, M.ashlar, .2);   // the colonnade's line along the top, far off
    addBox(G.street, 34, 44, 50, -306, gt + 34 + 22, zt - 60, 0, M.wall5, .4); addBox(G.street, 54, 22, 40, -306, gt + 34 + 11, zt - 40, 0, M.wall5, .4);
    addBox(G.street, 36, 1.2, 52, -306, gt + 34 + 44.6, zt - 60, 0, patch(K.std('#e8d0a0', { roughness: .5, metalness: .3 }), 'tg'), .2); }
  { const bm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .08, .42, 6), M.wood, beamM4.length); beamM4.forEach((q, i) => bm.setMatrixAt(i, q)); bm.castShadow = true; G.street.add(bm); }
  const P3L = V(0, .3, -1);
  let hsOn = true; const houseShadows = on => { if (on === hsOn) return; hsOn = on; for (const hg of boxes) hg.traverse(o => { if (o.isMesh) o.castShadow = on; }); };
  const doorLamps = lampAt.map(p => film.lamp(p, '#ffb466', { power: 0, size: .25, fog: 1 }));
  // olive trees and palms rising behind the roofs (heal-village.js olive/palm, copied)
  const olive = (grp, x, z, h, seed, y0) => { const tr = K.tree({ seed, height: h * .74, trunk: .2, depth: 3, spread: .7, up: .2, twig: 0, mat: M.trunk, layer: 0 }); tr.position.set(x, y0, z); grp.add(tr);
    // t8 (점검 MINOR 7.5–9: an angular polyhedron and dry sticks on the roof, right): a fuller crown of rounder clumps hides the branches
    const r = rng(seed), n = 96, geo = new THREE.IcosahedronGeometry(.5, 1), inst = new THREE.InstancedMesh(geo, M.leaf, n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * h * .4, y = y0 + h * (.5 + r() * .38) - rr * .25; m4.compose(V(x + Math.cos(a) * rr, y, z + Math.sin(a) * rr), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)), V(1, .62, 1).multiplyScalar(.75 + r() * .7)); inst.setMatrixAt(i, m4); }
    inst.castShadow = true; grp.add(inst); };
  for (const [x, z, h] of [[-13, -20, 7], [14, -42, 8], [-15, -70, 7.5], [13, -96, 7], [-14, 4, 6.5], [16, -8, 7]]) olive(G.street, x, z, h, (x * 7 + z) | 0, gY(z) + 2.5);
  const palm = (grp, x, z, h, seed, y0) => { const r = rng(seed), segs = [], g = new THREE.Group(); let p = V(x, y0, z), d = V((r() - .5) * .3, 1, (r() - .5) * .3).normalize();
    for (let i = 0; i < 10; i++) { const e = p.clone().addScaledVector(d, h / 10); segs.push(p.x, p.y, p.z, e.x, e.y, e.z, .2 - i * .008, .19 - i * .008); p = e; d.add(V(.02, 0, 0)).normalize(); }
    g.add(new THREE.Mesh(K.tubesGeometry(segs, 7), M.trunk));
    const pm = patch(K.std('#4f6a3c', { roughness: .85, side: THREE.DoubleSide }), 'palm');
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + r(), L = 2.6 + r() * .8, fg = new THREE.PlaneGeometry(L, .45, 8, 1); fg.translate(L / 2, 0, 0);
      const pos = fg.attributes.position; for (let k = 0; k < pos.count; k++) { const u = pos.getX(k) / L; pos.setY(k, pos.getY(k) * (1 - u * .7) - u * u * 1.2); } fg.computeVertexNormals();
      const f = new THREE.Mesh(fg, pm); f.position.copy(p); f.rotation.set(0, a, .35 + r() * .3); f.castShadow = true; g.add(f); }
    grp.add(g); };
  palm(G.street, -12.5, -36, 11, 3, gY(-36)); palm(G.street, 12, -60, 12, 5, gY(-60)); palm(G.street, -11.5, -112, 12, 7, gY(-112));

  // ---------------------------------------------------------------- people (lake-peter3d-b.js: one Peter, tied head cloth, loose robe; person())
  const tunicM = patch(K.std('#2c2219', { roughness: .95, side: THREE.DoubleSide }), 'pt', { rim: 1.2 }), clothM = patch(K.std('#1b2432', { roughness: .95, side: THREE.DoubleSide }), 'pc', { rim: 1.1 });
  const faceM = K.std('#2a1a10', { roughness: 1 }), hairM = K.std('#1c140e', { roughness: 1 }), legM = K.std('#17110c', { roughness: 1 }), ropeM = K.std('#3a2e20', { roughness: 1 });
  const tiedHead = (g, m, beard) => { const U = g.userData, s = U.s, n = U.neck; n.children.slice(1).forEach(o => n.remove(o));   // lake-peter3d-b.js
    const mk = (geo, mt) => { const o = new THREE.Mesh(geo, mt); o.castShadow = o.receiveShadow = true; n.add(o); return o; };
    mk(new THREE.CylinderGeometry(.056 * s, .07 * s, .17 * s, 12), legM).position.set(0, -.005 * s, .012 * s);
    const cap = mk(new THREE.SphereGeometry(.124 * s, 20, 12, 0, 6.283, 0, Math.PI * .56), m); cap.position.set(0, .122 * s, .03 * s); cap.scale.set(.92, 1.04, 1.02);
    const bd = mk(new THREE.TorusGeometry(.116 * s, .014 * s, 6, 28), ropeM); bd.rotation.x = Math.PI / 2; bd.position.set(0, .158 * s, .03 * s); bd.scale.set(.93, 1.02, 1);
    mk(new THREE.LatheGeometry([[.116, .16], [.112, .11], [.097, .055], [.09, .01], [.104, -.04], [.132, -.088]].map(([r, y]) => new THREE.Vector2(r * s, y * s)), 20, Math.PI + .9, Math.PI * 2 - 1.8), m).position.z = .03 * s;
    if (beard) { const b = mk(new THREE.SphereGeometry(.066 * s, 12, 9), hairM); b.position.set(0, .052 * s, -.07 * s); b.scale.set(.92, 1.18, .78); U.beard = b; } };
  const dressMan = (g, { hem = 1, flare = .9 } = {}) => { const U = g.userData, s = U.s, B0 = U.skirtBase, top = .99 * s;   // lake-peter3d-b.js
    for (let i = 0; i < B0.length; i += 3) { B0[i] *= flare; B0[i + 2] *= flare; B0[i + 1] = top - (top - B0[i + 1]) * hem; }
    U.skirt.geometry.attributes.position.array.set(B0); U.skirt.geometry.attributes.position.needsUpdate = true; U.skirt.geometry.computeVertexNormals();
    U.shoulders.children.forEach(o => { if (o.geometry && o.geometry.type === 'LatheGeometry') o.visible = false; });
    U.upper.children.forEach(o => { if (o.geometry && o.geometry.type === 'TorusGeometry') { if (o.geometry.parameters.arc < 6) o.visible = false; else { o.material = ropeM; o.scale.set(1.04, .82, 1.6); } } });
    U.arms.forEach(A => { A.S.x *= .97; A.fo.scale.set(.74, 1, .74); }); };
  const peter = () => { const g = P.robeMan({ h: 1.9, broad: 1.06,   /* t8: a little taller and broader (4–6 % of the frame) */ mat: tunicM, cloth: tunicM, face: faceM, head: 'cloth' }), U = g.userData; tiedHead(g, clothM, true); dressMan(g, { hem: .84, flare: .92 }); U.legs.forEach(L => { L.shin.material = legM; L.foot.material = legM; }); U.ph = .17; return g; };
  const robeCols = ['#5e4c38', '#4c4032', '#6a5642', '#403628', '#5a4834', '#504436', '#64523e', '#48392b', '#8a7458', '#a08a6a'], mantleCols = ['#8a6a34', '#5e5a34', '#7a3626', '#a89a80', '#5a4030', '#4c4842', '#9a8458', '#6a4a2c', '#7c6a48', '#4c5262', '#c8b89a'];
  const dk = c => new THREE.Color(c).multiplyScalar(.3);   // fix 1: dark backlit bodies, the rim carries the shape
  const robes = robeCols.map((c, i) => patch(K.std(dk(c), { roughness: .95, side: THREE.DoubleSide }), 'r' + i, { rim: 1.3 })), mantles = mantleCols.map((c, i) => patch(K.std(dk(c), { roughness: .95, side: THREE.DoubleSide }), 'm' + i, { rim: 1 }));
  const HEADW = ['cloth', 'cloth', 'bare', 'cloth'];   // (turbans read as tubes at this distance in round 1)
  function man(r) { const base = { mat: robes[(r() * robes.length) | 0], cloth: mantles[(r() * mantles.length) | 0], face: faceM, kind: 'stand' };   // lake-peter3d-b.js person(), men only
    // round 2: the same tied head cloth as Peter (cap, band, a fall ending at the shoulder) and a beard; no mantle bell — the draped
    // 'cloth' heads read as hooded nuns in the s2 crowd (shared.md: men must read as men, broad level shoulders)
    const p = P.robeMan({ ...base, h: 1.64 + r() * .18, head: 'cloth', broad: 1.04 + r() * .14 }); tiedHead(p, base.cloth, true); dressMan(p, { hem: .86 + r() * .1, flare: .92 });
    p.userData.legs.forEach(L => { L.shin.material = legM; L.foot.material = legM; }); p.userData.ph = r(); return p; }
  // t7 (점검 MINOR 3.25–9: the square read as a grid of one doll): men, women in veils and a few children; heights, builds, how each
  // stands (weight, lean, head turned to a neighbour, a hand raised) differ; placed in knots with gaps, not by an even spacing
  const veilCols = ['#8a7a62', '#6a5a48', '#5a4a3c', '#7c6a54', '#4a4a52', '#6a4434', '#9a8a70'].map((c, i) => patch(K.std(dk(c), { roughness: .95, side: THREE.DoubleSide }), 'v' + i, { rim: 1.1 }));
  function woman(r) { const p = P.robeMan({ mat: robes[(r() * robes.length) | 0], cloth: veilCols[(r() * veilCols.length) | 0], face: faceM, kind: 'stand', h: 1.5 + r() * .14, head: 'veil', broad: .86 + r() * .08 });
    dressMan(p, { hem: 1, flare: .96 }); p.userData.legs.forEach(L => { L.shin.material = legM; L.foot.material = legM; }); p.userData.ph = r(); return p; }
  function child(r) { const p = P.robeMan({ mat: robes[(r() * robes.length) | 0], cloth: mantles[(r() * mantles.length) | 0], face: faceM, kind: 'stand', h: 1.05 + r() * .25, head: 'cloth', child: true, broad: .9 });
    dressMan(p, { hem: .9, flare: .92 }); p.userData.legs.forEach(L => { L.shin.material = legM; L.foot.material = legM; }); p.userData.ph = r(); p.userData.child = true; return p; }
  function anyone(r) { const k = r(), p = k < .62 ? man(r) : k < .93 ? woman(r) : child(r), U = p.userData;
    U.hy = (r() - .5) * .9; U.lean = (r() - .5) * .1 + (r() < .2 ? -.08 : 0); U.side = (r() - .5) * .06; U.gest = r() < .07 ? (r() < .5 ? 0 : 1) : -1; return p; }
  // knots of 1–7 round random centres, 0.5–0.8 m apart inside a knot; returns the accepted positions
  function knots(r, n, area, ok, minD) { const out = []; for (let g = 0; g < 600 && out.length < n; g++) { const [cx, cz] = area(), m = 1 + Math.floor(Math.pow(r(), 1.6) * 7);
      for (let k = 0, tr = 0; k < m && tr < 30 && out.length < n; tr++) { const a = r() * 6.283, rr = k ? .3 + Math.sqrt(r()) * (.25 + .28 * Math.sqrt(m)) : 0, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
        if (!ok(x, z) || out.some(q => Math.hypot(q[0] - x, q[1] - z) < minD + r() * .25)) continue; out.push([x, z, g]); k++; } } return out; }
  // (10-3 shadow-has-caster: no invisible casters any more — every shadow on screen has its man on screen; layer 3 is no longer used)
  let crowdL = -1;
  const crowdLayer = n => { if (n === crowdL) return; crowdL = n; for (const p of crowd) { p.userData.lay = undefined; p.traverse(o => o.layers.set(n)); } };
  // t3 (rule 'men read as men'): the drone passes these men at 3–25 m — a tied head cloth with a LEVEL TOP falling to the shoulders, a cord
  // round it, BROAD LEVEL SHOULDERS (a yoke of the cloth), full sleeves; backlit: the gold rim on the head cloth and shoulders only
  const dRobes = robeCols.map((c, i) => patch(K.std(new THREE.Color(c).multiplyScalar(.42), { roughness: .95, side: THREE.DoubleSide }), 'dr' + i, { rim: .08 })).concat(robeCols.map((c, i) => patch(K.std(new THREE.Color(c).multiplyScalar(.28), { roughness: .95, side: THREE.DoubleSide }), 'dr2' + i, { rim: .08 }))), dCloths = mantleCols.map((c, i) => patch(K.std(new THREE.Color(c).multiplyScalar(.2), { roughness: .95, side: THREE.DoubleSide }), 'dc' + i, { rim: .3 }));   // t5: dark silhouettes, no bright crown
  function flatHead(g, m) { const U = g.userData, s = U.s, n = U.neck; n.children.slice(1).forEach(o => n.remove(o));
    const mk = (geo, mt) => { const o = new THREE.Mesh(geo, mt); o.castShadow = o.receiveShadow = true; n.add(o); return o; };
    mk(new THREE.CylinderGeometry(.056 * s, .07 * s, .17 * s, 12), legM).position.set(0, -.005 * s, .012 * s);
    const cap = mk(new THREE.SphereGeometry(.152 * s, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); cap.position.set(0, .2 * s, .03 * s); cap.scale.set(.95, .44, 1.03);   // t4: a soft flattened dome, a little wider than the head (level top, rounded edges)
    const cd = mk(new THREE.TorusGeometry(.154 * s, .016 * s, 6, 28), ropeM); cd.rotation.x = Math.PI / 2; cd.position.set(0, .195 * s, .03 * s); cd.scale.set(.95, 1.03, 1);
    const fall = mk(new THREE.LatheGeometry([[.152, .2], [.154, .15], [.155, .08], [.162, .02], [.196, -.045], [.242, -.088]].map(([r, y]) => new THREE.Vector2(r * s, y * s)), 26, Math.PI + .78, Math.PI * 2 - 1.56), m); fall.position.z = .03 * s; fall.scale.z = .92;   // open only at the face
    const bd = mk(new THREE.SphereGeometry(.066 * s, 12, 9), hairM); bd.position.set(0, .052 * s, -.07 * s); bd.scale.set(.92, 1.18, .78); }
  function droneMan(r) { const cl = dCloths[(r() * dCloths.length) | 0], p = P.robeMan({ mat: dRobes[(r() * dRobes.length) | 0], cloth: cl, face: faceM, h: 1.75 * (.88 + r() * .24), head: 'cloth', broad: .98 + r() * .3 }), U = p.userData; U.lean = (r() - .5) * .14; U.dev = (r() - .5) * .52;   /* t8 (점검: squads of one square silhouette): height ±12 %, build ±15 % */   // t5: height ±8 %, build, lean, heading ±15°
    if (r() < .3) flatHead(p, cl); else tiedHead(p, cl, true); dressMan(p, { hem: .88 + r() * .08, flare: .92 }); U.legs.forEach(L => { L.shin.material = legM; L.foot.material = legM; });   // t7: two head cloths (flat-topped with a cord · rounded, falling to the shoulders); t8: the legs line was swallowed by this comment
    const yk = new THREE.Mesh(new THREE.SphereGeometry(.17 * U.s, 18, 10), cl); yk.scale.set(1.55 + r() * .6, .34 + r() * .16, .9 + r() * .15); yk.position.y = U.torsoH - (.02 + r() * .04) * U.s; yk.rotation.z = (r() - .5) * .12; yk.castShadow = yk.receiveShadow = true; U.upper.add(yk);   // the yoke: broad level shoulders, each his own width and slope
    if (r() < .18) { const bu = new THREE.Mesh(new THREE.SphereGeometry(.16 * U.s, 14, 9), cl); bu.scale.set(1.1 + r() * .4, .9 + r() * .3, .8); bu.position.set((r() - .5) * .1 * U.s, U.torsoH - .2 * U.s, .17 * U.s); bu.castShadow = bu.receiveShadow = true; U.upper.add(bu); }   // t8: a bundle on the back now and then (the silhouettes differ)
    U.arms.forEach(A => { A.up.scale.set(1.45, 1, 1.45); A.fo.scale.set(1.1, 1, 1.1); }); U.ph = r(); return p; }
  const PT = peter(); PT.position.copy(PETER); PT.rotation.y = Math.PI + .45; G.street.add(PT);
  // the crowd in the square, facing him (an aisle kept clear for the s2 camera)
  const crowd = []; { const r = rng(1702);
    for (const [x, z] of knots(r, 112, () => [-7.4 + r() * 14.8, -47 + r() * 16.4], (x, z) => Math.abs(x) < halfW(z) - .5 && z > -47.4 && z < -30.4, .55)) {
      const p = anyone(r); p.position.set(x, gY(z), z); p.rotation.y = yawTo(PETER.clone().sub(p.position)) + (r() - .5) * .7; G.street.add(p); crowd.push(p); } }
  // P3 only (10-3 shadow-has-caster): the crowd goes on down the street toward the lens — men standing, facing him, each on his own long
  // shadow (the shadows that test A drew with invisible casters now have their men); hidden in P1, which is kept as it was
  const crowdNear = []; { const r = rng(1703);
    // t8: seen from the first frame now (one shot); it ends at z −9.5, where the walkers coming up from the lens join it
    for (const [x, z] of knots(r, 64, () => [(r() * 2 - 1) * 3.4, -29 + r() * 20], (x, z) => Math.abs(x) < halfW(z) - .5 && z > -29.5 && z < -9.5, .6)) {
      const p = anyone(r); p.position.set(x, gY(z), z); p.rotation.y = yawTo(PETER.clone().sub(p.position)) + (r() - .5) * .8; p.visible = false; G.street.add(p); crowdNear.push(p); } }
  const fgMan = droneMan(rng(6061)); fgMan.position.copy(P3_FGPOS()); fgMan.rotation.y = Math.PI * .03; fgMan.visible = false; G.street.add(fgMan);   // whose back hides the cut
  // t6: a few more men at the crowd's back fringe round him, off the lens's path
  const fringe = [[-2.7, 15.2], [-1.3, 19.6], [3.4, 16.2], [4.4, 20.4], [-3.8, 21.4], [2.6, 13.4]].map(([x, z], i) => { const p = droneMan(rng(6100 + i)); p.position.set(x, 0, z); p.rotation.y = (hsh(i, 5) - .5) * .4; p.visible = false; G.street.add(p); return p; });
  // the lower street (s1): three walkers going up toward the square, two men at their doors, one more far up
  const lower = []; { const r = rng(331);
    // t8 (점검 MINOR 0–3.3: walking on the spot — they walked 0.96 m/s, the lens followed at 1.03 m/s): 1.3 m/s now, so they draw away
    for (const [x, z, kind, ry] of [[-1.3, 8.6, 'walk', 0], [1.5, 7.0, 'walk', 0], [.3, 5.2, 'walk', 0], [-3.1, 10.8, 'stand', -1.2], [3.2, 5.6, 'stand', 1.6], [2.3, 3.6, 'walk', 0], [-2.1, 3.0, 'walk', 0]]) {
      const p = man(r); p.position.set(x, gY(z), z); p.rotation.y = ry; p.userData.kind = kind; p.userData.z0 = z; p.userData.t0 = -r() * 1.1; G.street.add(p); lower.push(p); } }

  // ---------------------------------------------------------------- dust in the light (few, only where the light is; DOF applies)
  const NMO = 110, moG = new THREE.BufferGeometry(), moP = new Float32Array(NMO * 3), moA = new Float32Array(NMO);
  moG.setAttribute('position', new THREE.BufferAttribute(moP, 3)); moG.setAttribute('aK', new THREE.BufferAttribute(moA, 1));
  const dotM = (size, c) => new THREE.ShaderMaterial({ uniforms: { uPx: { value: H / 1920 * size }, uC: { value: col(c, 1) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,   // lake-peter3d-b.js
    vertexShader: `attribute float aK; varying float vK; uniform float uPx; void main(){ vK = aK; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = clamp(uPx / -mv.z, 1.5, 22.) * (.6 + aK * .6); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vK; uniform vec3 uC; void main(){ if (vK <= .001) discard; vec2 q = gl_PointCoord - .5; float d = length(q); float a = smoothstep(.5, .08, d); gl_FragColor = vec4(uC * (1. + a * 1.2) * vK, a * vK); }` });
  const motes = new THREE.Points(moG, dotM(30, '#ffe6c0')); motes.frustumCulled = false; G.street.add(motes);
  // the frontZ() of the shader, on the CPU (same noise is not needed: the motes use the plain z with a small per-mote offset)
  function setMotes(t, shot, zF, edK, edW) {
    const z0 = shot === 's1' ? -62 : -58, z1 = shot === 's1' ? 12 : -30, wind = shot === 's1' ? 1.6 : .9;
    for (let i = 0; i < NMO; i++) { const per = 14 + hsh(i, 3) * 8, ph = ((t * wind / per) + hsh(i, 4)) % 1, z = lerp(z0, z1, (hsh(i, 5) + ph * .35) % 1), x = (hsh(i, 6) - .5) * 2 * (halfW(z) - .4) + Math.sin(t * .4 + i) * .2;
      const y = gY(z) + .4 + hsh(i, 7) * 4.2 + Math.sin(t * .6 + i * 1.7) * .15; moP[i * 3] = x; moP[i * 3 + 1] = y; moP[i * 3 + 2] = z;
      const lit = (zF > 1e3 || shot === 's2' || shot === 'p3') ? 1 : 1 - ss(zF - 3.5, zF + 3.5, z), ed = Math.exp(-Math.pow((z - zF) / edW, 2)) * edK, base = shot === 's2' ? .2 : .12;
      moA[i] = clamp((base * lit + (shot === 's1' ? .1 : 0) + ed * .85) * (.5 + .5 * hsh(i, 8)) * Math.sin(Math.PI * ((ph * 3) % 1))); }
    moG.attributes.position.needsUpdate = true; moG.attributes.aK.needsUpdate = true; }

  // ================================================================ P4: the drone (10-3 test, council/test-brief.md A) over the FIRST DRAFT's world
  // The world and light of the first-draft aerial (r10-pentecost-still-10.5.jpg — the working tree right after git edc61537, committed as
  // 38392d88 s3; edc61537 itself still had the 80° top-down crane): the stepped pool, five streets, dark small figures, long hard shadows.
  // Copied unchanged except: the sun locked at 15° (council plan), the first draft's riser shade (pave3), and one street of walkers added
  // for the drone to skim (STR[1], toward the lens; its own random stream, so the first draft's crowd is the same).
  // t10 (관리자 #119: the steps must read on a phone): each tread lighter at its worn nosing and darker toward the foot of the riser
  // behind it (a sawtooth from the lens on every side), its own tone; the stone darkened and greened where it is wet at the waterline
  const RING3 = `{ vec3 N = normalize(vLWN); vec3 p = vLWP - vec3(${PO.x.toFixed(3)}, 0., ${PO.z.toFixed(3)});
      vec2 L = vec2(p.x * ${Math.cos(PSI).toFixed(6)} - p.z * ${Math.sin(PSI).toFixed(6)}, p.x * ${Math.sin(PSI).toFixed(6)} + p.z * ${Math.cos(PSI).toFixed(6)});
      if (dot(L, L) < 1600.) { vec3 c = diffuseColor.rgb;
        if (N.y > .7) { float lo = ${(-B0 + .03).toFixed(3)}, hi = 40.;
          for (int i = 0; i < 18; i++) { float m = (lo + hi) * .5; if (pow(abs(L.x) / (${A0.toFixed(3)} + m), 3.) + pow(abs(L.y) / (${B0.toFixed(3)} + m), 3.) > 1.) lo = m; else hi = m; }
          float sR = lo / ${DR.toFixed(4)}, k = floor(sR), fr = sR - k;
          if (k >= 0. && k < ${NR}. && abs(vLWP.y + (${NR}. - k) * ${STEP.toFixed(3)}) < .03) c *= mix(1.16, .7, smoothstep(.02, .72, fr)) * (.93 + .14 * h12(vec2(k, 7.))) * mix(.8, 1., smoothstep(.0, .03, fr)); }
        float wet = (1. - smoothstep(${(YW + .03).toFixed(3)}, ${(YW + .28).toFixed(3)}, vLWP.y)) * step(vLWP.y, ${(YW + .3).toFixed(3)});
        c = mix(c, c * vec3(.42, .47, .4), wet); diffuseColor.rgb = c; } }`;
  const pave3 = patch(K.std('#c4ae8e', { roughness: .9 }), 'pv3', { map: PAVE.replace('if (N.y < .5) c *= .88;', 'if (N.y < .5) c *= .6;') + RING3 });   // t8: softer risers (the rings read as a stadium)
  // ================================================================ shot 3: the pool at the bottom of the city
  const pool = new THREE.Group(); pool.position.copy(PO); pool.rotation.y = PSI; G.pool.add(pool);
  const NE = 3;   // t8 (점검: a square / a stadium): the pool's rings rounder (superellipse exponent 4 → 3)
  const seP = (a, b, th, n = NE) => { const c = Math.cos(th), s = Math.sin(th); return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
  const ring = (a, b, N = 120) => { const pts = []; for (let i = 0; i < N; i++) { const [x, y] = seP(a, b, i / N * Math.PI * 2); pts.push(new THREE.Vector2(x, y)); } return pts; };
  const RA = k => A0 + k * DR, RB = k => B0 + k * DR;
  const treadY = k => -(NR - k) * STEP;   // tread k (between ring k and k+1), k = 0 … NR−1; the plaza (ring NR outward) at 0
  // the continuous ring index of a local point (bisection on the superellipse family): < 0 inside the water's edge
  function ringS(x, z) { let lo = -A0 + .2, hi = 80; const f = s => Math.pow(Math.abs(x) / (A0 + s), NE) + Math.pow(Math.abs(z) / (B0 + s), NE) - 1;
    for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } return lo / DR; }
  // t10 (관리자 #119, 점검 MAJOR 14 s: a flat plate, no bank, no steps, no depth): a stone bank (coping) along the water's edge, 0.22 m above
  // the lowest tread (0.58 m above the water), cut where four flights of steps go down into the water (two where the streams' first
  // people wade in, one on the far side facing the lens, one on the left)
  const COPE_H = .22, COPE_W = .5 / DR, FLW = 1.5, FLD = .4, FLN = 4, FLY = [-2.06, -2.36, -2.66, -2.96];
  const FLIGHTS = [18, 92, 160, 276].map(a => { a *= D2R; const [ex, ez] = seP(RA(0), RB(0), a), [ix, iz] = seP(RA(0) - 1.6, RB(0) - 1.6, a), d = V(ix - ex, 0, iz - ez).normalize(); return { a, E: V(ex, 0, ez), d }; });
  const _fl = { u: 0, v: 0, F: null };
  const flightAt = (x, z, mu = -.7, mv = 0) => { for (const F of FLIGHTS) { const rx = x - F.E.x, rz = z - F.E.z, u = rx * F.d.x + rz * F.d.z, v = rz * F.d.x - rx * F.d.z;   // u: metres in from the edge
      if (Math.abs(v) > FLW + mv || u < mu || u > FLD * FLN + .3) continue; _fl.u = u; _fl.v = v; _fl.F = F; return _fl; } return null; };
  const flH = j => j < 0 ? treadY(0) : j < FLN ? FLY[j] : YF + .05;
  const groundAt = (x, z) => { const s = ringS(x, z); if (s >= NR) return 0;
    if (s < COPE_W + .05) { const f = flightAt(x, z); if (f) { const u = f.u; if (u < 0) return lerp(flH(-1), flH(0), ss(-.1, 0, u)); const j = Math.floor(u / FLD), fr = u / FLD - j; return lerp(flH(j), flH(j + 1), ss(.86, 1, fr)); }
      if (s < 0) return YF + .05;   // the water's floor (waist-deep)
      return treadY(0) + COPE_H * (1 - ss(COPE_W - .1, COPE_W, s)); }   // on the bank
    const k = Math.floor(s), fr = s - k, y0 = treadY(k), y1 = k + 1 >= NR ? 0 : treadY(k + 1);
    return lerp(y0, y1, ss(.86, 1, fr)); };   // the riser eased over its last 12 cm: no pop when a figure steps down
  { const parts = [];
    for (let k = 0; k < NR; k++) { const sh = new THREE.Shape(ring(RA(k + 1), RB(k + 1))); sh.holes.push(new THREE.Path(ring(RA(k), RB(k)))); const dep = treadY(k) - YF + .02, g = new THREE.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, YF - .02, 0); parts.push([g]); }
    { const sh = new THREE.Shape([V(-160, -160), V(160, -160), V(160, 160), V(-160, 160)].map(v => new THREE.Vector2(v.x, v.y))); sh.holes.push(new THREE.Path(ring(RA(NR), RB(NR)))); const g = new THREE.ShapeGeometry(sh, 1); g.rotateX(-Math.PI / 2); parts.push([g]); }
    { const g = new THREE.ShapeGeometry(new THREE.Shape(ring(RA(0) + .1, RB(0) + .1)), 1); g.rotateX(-Math.PI / 2); g.translate(0, YF, 0); parts.push([g]); }
    // t4: the top step's riser up to the square (the first draft had none: through the gap the light behind showed as a bright ring line)
    { const sh = new THREE.Shape(ring(RA(NR) + .05, RB(NR) + .05)); sh.holes.push(new THREE.Path(ring(RA(NR) - .02, RB(NR) - .02))); const g = new THREE.ExtrudeGeometry(sh, { depth: -YF - .005, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, YF, 0); parts.push([g]); }
    const m = new THREE.Mesh(K.mergeGeometries(parts), pave3); m.receiveShadow = true; m.castShadow = true; pool.add(m);
    const es = new THREE.Shape([[-3000, -3000], [3000, -3000], [3000, 3000], [-3000, 3000]].map(([x, y]) => new THREE.Vector2(x, y))); es.holes.push(new THREE.Path([[-158, -158], [-158, 158], [158, 158], [158, -158]].map(([x, y]) => new THREE.Vector2(x, y))));
    const ext = new THREE.Mesh(new THREE.ShapeGeometry(es, 1), M.pave); ext.rotation.x = -Math.PI / 2; ext.position.y = -.03; ext.receiveShadow = true; pool.add(ext); }   // t7: the land goes on past the city (the lower looks reach its edge)
  // t10: the bank — dressed blocks 0.5 m wide along the water's edge, each its own length, height and tone, joints between them
  { const copeM = patch(K.std('#ece0c6', { roughness: .72 }), 'cp3', { map: `{ vec3 N = normalize(vLWN); vec2 q = abs(N.y) > .7 ? vLWP.xz : (abs(N.x) > abs(N.z) ? vLWP.zy : vLWP.xy);
        vec3 c = diffuseColor.rgb * mix(.84, 1.06, fbm(q * .9 + 5.)) * mix(.93, 1.05, vnoise(q * 5.3)); if (N.y < .5) c *= .66; diffuseColor.rgb = c; }` });
    const pts = []; for (let i = 0; i <= 2400; i++) { const [x, z] = seP(RA(0) + .25, RB(0) + .25, i / 2400 * Math.PI * 2); pts.push(V(x, 0, z)); }
    const m4 = new THREE.Matrix4(), cs = [], ms = []; let acc = 0, start = 0, nb = 0, len = .85;
    for (let i = 1; i <= 2400; i++) { acc += pts[i].distanceTo(pts[i - 1]); if (acc < len) continue;
      const a = pts[start], b = pts[i], c = a.clone().add(b).multiplyScalar(.5), L = a.distanceTo(b), h = COPE_H + (hsh(nb, 61) - .5) * .05;
      if (!flightAt(c.x, c.z, -1, .15)) { m4.compose(V(c.x, treadY(0) + h / 2 - .01, c.z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(b.x - a.x, b.z - a.z) + (hsh(nb, 62) - .5) * .03), V(.5, h, L - .035)); ms.push(m4.clone()); cs.push(new THREE.Color().setScalar(.88 + .2 * hsh(nb, 63))); }
      nb++; start = i; acc = 0; len = .7 + .4 * hsh(nb, 64); }
    const cg = new THREE.InstancedMesh(K.roundedBox(1, 1, 1, .04, 2), copeM, ms.length); ms.forEach((q, i) => { cg.setMatrixAt(i, q); cg.setColorAt(i, cs[i]); }); cg.castShadow = cg.receiveShadow = true; pool.add(cg);
    // the flights: four steps from the lowest tread down into the water, the first just above it, the rest under it (the water shows them)
    for (const F of FLIGHTS) for (let j = 0; j < FLN; j++) { const top = FLY[j], b = new THREE.Mesh(new THREE.BoxGeometry(2 * FLW, top - YF + .02, FLD + .02), pave3);
      b.position.copy(F.E).addScaledVector(F.d, FLD * (j + .5)); b.position.y = (top + YF - .02) / 2; b.rotation.y = Math.atan2(F.d.x, F.d.z); b.castShadow = b.receiveShadow = true; pool.add(b); } }
  // the water: dark green-teal, the sky in it, a warm sheen that grows, rings where men are baptised (up to 8 at once)
  // t10 (관리자 #119): ripples of their own size, speed and life (uRipB: speed, life, foam, seed), drawn uneven; the waterline round
  // every body standing in the water (uBod: x, y, radius); the four flights' submerged steps seen through the shallow water (uFl)
  const NRIP = 16, NBOD = 40, waterU = { uT: { value: 0 }, uRip: { value: Array.from({ length: NRIP }, () => new THREE.Vector4(0, 0, -99, 0)) }, uRipB: { value: Array.from({ length: NRIP }, () => new THREE.Vector4(1, 3.2, 0, 0)) },
    uBod: { value: Array.from({ length: NBOD }, () => new THREE.Vector3(0, 0, 0)) }, uFl: { value: FLIGHTS.map(F => new THREE.Vector4(F.E.x, -F.E.z, F.d.x, -F.d.z)) }, uWarm: { value: 0 }, uRefl: { value: 0 } };
  const waterM = new THREE.MeshStandardMaterial({ color: '#173634', roughness: .2, metalness: 0 });
  waterM.onBeforeCompile = sh => { Object.assign(sh.uniforms, waterU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWL;').replace('#include <project_vertex>', '#include <project_vertex>\nvWL = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWL; uniform float uT, uWarm, uRefl; uniform vec4 uRip[${NRIP}], uRipB[${NRIP}], uFl[4]; uniform vec3 uBod[${NBOD}]; vec3 wGlow, wDir, wNew;\n${GLSL.hash}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec2 q = vWL.xy; float n = fbm(q * .9 + vec2(uT * .12, -uT * .08)), g = vnoise(q * 3.3 + vec2(-uT * .5, uT * .35));
          float rr = 0.; for (int i = 0; i < ${NRIP}; i++){ vec4 R = uRip[i]; float a = uT - R.z; if (a < 0. || a > 3.2) continue; float d = length(q - R.xy), w = a * 1.05 + .15; rr += R.w * exp(-pow((d - w) / (.12 + a * .1), 2.)) * pow(1. - a / 3.2, 2.) * .32 * smoothstep(0., .45, a); }
          vec3 sky = mix(vec3(.42, .5, .55), vec3(1., .84, .58), uWarm);
          float g2 = vnoise(q * 8.3 + vec2(uT * .9, -uT * .6)), far = smoothstep(-1., 5., dot(q, vec2(-.31, .95))), gl = smoothstep(.72, .86, g * g2) * far * far * .8;   // t5: few glints, only on the sun's side (the sun at −32°, seen in the pool's frame)
          wGlow = sky * (.012 + .016 * n) + vec3(1., .82, .52) * (gl * .9 + rr * .4 + far * .035 * (.6 + .4 * n)) * (.7 + uWarm * .6);
          wNew = vec3(0.);
          if (uRefl > 0.) {   // t10 (관리자 #119; t9's bright face read as ice / a mirror / a sticker): deep dark water — teal and olive-brown, darkest in
            // the shade just inside the bank; a little of the hazy sky in it (≈ 1–3 % looking down, more at a grazing look — Fresnel — so from low on the
            // rise it is a dim sheen of the sky, from above dark: the haze in front already lifts it to the air's tone); the sun's glitter only in a
            // band along the far edge (the sun is off the top of the frame, beyond the pool); the submerged steps paler through the shallows
            float lo = ${(-B0 + .03).toFixed(3)}, hi = 30.; for (int i = 0; i < 18; i++) { float m = (lo + hi) * .5; if (pow(abs(q.x) / (${A0.toFixed(3)} + m), 3.) + pow(abs(q.y) / (${B0.toFixed(3)} + m), 3.) > 1.) lo = m; else hi = m; }
            float dE = -lo, sax = dot(q, vec2(-.31, .95)), farK = smoothstep(.4, 3.6, sax), g3 = vnoise(q * 13.1 + vec2(-uT * 1.3, uT * .8));
            vec3 deep = vec3(.002, .0075, .0075), olive = vec3(.009, .0065, .0025), skyC = vec3(1., .8, .56) * (1.05 + .4 * uWarm);
            vec3 wc = mix(olive, deep, smoothstep(.3, 2.8, dE) * (.6 + .4 * farK)) * (.86 + .28 * n);
            wc *= mix(.42, 1., smoothstep(.0, .75, dE));   // the bank's shade on the water just inside it
            for (int k = 0; k < 4; k++) { vec4 F = uFl[k]; vec2 r = q - F.xy; float u = dot(r, F.zw), v = abs(r.x * F.w - r.y * F.z);
              if (u > .4 && u < ${(FLD * FLN + .3).toFixed(2)} && v < ${FLW.toFixed(2)}) { float j = min(floor(u / ${FLD.toFixed(2)}), ${FLN}.), dep = j < ${FLN}. ? .2 + .3 * (j - 1.) : .95, sh = (1. - dep / .95) * smoothstep(${FLW.toFixed(2)}, ${(FLW - .12).toFixed(2)}, v);
                wc = mix(wc, vec3(.075, .063, .036) * (.85 + .3 * n), sh * .85); wc *= 1. - .45 * sh * (1. - smoothstep(.0, .06, fract(u / ${FLD.toFixed(2)}))); } }
            float rr2 = 0., foam = 0.;
            for (int i = 0; i < ${NRIP}; i++) { vec4 R = uRip[i], B = uRipB[i]; float a = uT - R.z; if (a < 0. || a > B.y) continue; vec2 dq = q - R.xy; float d = length(dq);
              float wob = (vnoise(dq * 1.7 + B.w * 7.3) - .5) * (.12 + .1 * a), rad = a * B.x + .14, w1 = .08 + a * .07, life = 1. - a / B.y;
              rr2 += R.w * life * life * smoothstep(.0, .25, a) * (exp(-pow((d + wob - rad) / w1, 2.)) + .5 * exp(-pow((d + wob - rad + .3 + .12 * B.w) / (w1 * 1.3), 2.)) + .25 * exp(-pow((d - wob - rad * .55) / (w1 * 1.5), 2.)));
              foam += R.w * B.z * exp(-d * d / (.12 + a * .35)) * smoothstep(.0, .14, a) * (1. - smoothstep(.1, .85, a)); }
            float cr = 0.; for (int j = 0; j < ${NBOD}; j++) { vec3 Bd = uBod[j]; if (Bd.z <= 0.) continue; vec2 dq = q - Bd.xy; float d = length(dq) - Bd.z - .03 * sin(atan(dq.y, dq.x) * 3. + uT * 2.1 + Bd.x);
              cr += (exp(-d * d / .0025) + .3 * exp(-pow(d - .13 - .03 * sin(uT * 1.7 + Bd.y * 3.), 2.) / .003)) * (.55 + .45 * vnoise(dq * 6. + Bd.xy * 4.)); }
            float band = smoothstep(1.4, 3.8, sax) * smoothstep(.25, .7, dE) * (1. - smoothstep(1.1, 2.2, dE)), sp = smoothstep(.58, .8, g * g3);
            wNew = wc + skyC * ((mix(.008, .03, farK) + .35 * pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 5.)) * (.8 + .4 * n) + rr2 * (.03 + .07 * farK) + cr * (.008 + .016 * farK))
              + vec3(1., .86, .62) * (sp * band * 2.2 + band * .03 * (.5 + .5 * n) + rr2 * band * smoothstep(.5, .8, g3) * 1.2);
            wNew = mix(wNew, vec3(.26, .25, .22) * (1. + .4 * farK), clamp(foam, 0., .8)); }
          wDir = reflectedLight.directDiffuse; }`)
      .replace('#include <opaque_fragment>', `outgoingLight = uRefl > 0. ? wNew : (vec3(.006, .024, .024) + wDir * .25) + wGlow;
        #include <opaque_fragment>`); };
  waterM.customProgramCacheKey = () => 'pc-water';
  { const g = new THREE.ShapeGeometry(new THREE.Shape(ring(RA(0) + .05, RB(0) + .05)), 1); const w = new THREE.Mesh(g, waterM); w.rotation.x = -Math.PI / 2; w.position.y = YW; pool.add(w); }
  // five streets come down to the square round the pool; houses fill the rest (instanced: roofs seen from above)
  const STR = [18, 92, 158, 214, 300].map(a => a * D2R), PLA = RA(NR) + 11, PLB = RB(NR) + 11;
  const mouth = a => { const [x, z] = seP(PLA, PLB, a); return V(x, 0, z); };
  const dirOut = a => { const [x, z] = seP(PLA, PLB, a); return V(x, 0, z).normalize(); };
  // t8 (관리자 #115: people pressing in from every street and lane): four narrow lanes between the five streets
  const ALY = [55, 126, 252, 338].map(a => a * D2R);
  const distAlley = (x, z) => { let d = 1e9; for (const a of ALY) { const m = mouth(a), dv = dirOut(a), px = x - m.x, pz = z - m.z, along = px * dv.x + pz * dv.z; if (along < -2) continue; d = Math.min(d, Math.abs(px * dv.z - pz * dv.x)); } return d; };
  const distStreet = (x, z) => { let d = 1e9; for (const a of STR) { const m = mouth(a), dv = dirOut(a), px = x - m.x, pz = z - m.z, along = px * dv.x + pz * dv.z; if (along < -2) continue; d = Math.min(d, Math.abs(px * dv.z - pz * dv.x)); } return d; };
  // 10-3 test: along the drone's street beyond the first draft's frame the houses take the first draft's 'near' height (2.6–4.2 m, no roof room),
  // so the 5 m drone flies just above the roofs; the random stream is unchanged, so every other house is the first draft's
  const droneZone = (x, z) => { const m = mouth(STR[1]), dv = dirOut(STR[1]), px = x - m.x, pz = z - m.z, al = px * dv.x + pz * dv.z; return al > 14 && Math.abs(px * dv.z - pz * dv.x) < 15; };
  { const r = rng(909), hm = [], hc = [], pm = [], trees = [], ppm = [], ppc = [], dmm = [], dmc = [];
    for (let gx = -86; gx <= 86; gx += 6.4) for (let gz = -86; gz <= 86; gz += 6.4) { const x = gx + (r() - .5) * 1.6, z = gz + (r() - .5) * 1.6;
      if (Math.pow(Math.abs(x) / (PLA + 1.5), 4) + Math.pow(Math.abs(z) / (PLB + 1.5), 4) < 1) continue; if (distStreet(x, z) < 5.4 || distAlley(x, z) < 4.5) continue;
      if (r() < .16) { if (r() < .75) trees.push([x, z]); continue; }   // a courtyard (mostly a tree) — t8: more of them, the roofs no checkerboard
      const w = 4.6 + r() * 2.2, d = 4.6 + r() * 2.2, near = Math.hypot(x / PLA, z / PLB) < 2.0 || droneZone(x, z), h = near ? 2.6 + r() * 1.6 : 3 + r() * 4.5, ry = (r() - .5) * .12, c = new THREE.Color().setHSL(.08 + r() * .03, .16 + r() * .14, .46 + r() * .2);   // t8: darker, more varied (the roofs sink into the haze and shade: no pale checkerboard)
      hm.push(new THREE.Matrix4().compose(V(x, h / 2 - .3, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(w, h + .6, d))); hc.push(c);
      { const q = rng((x * 31 + z * 17) | 0);   // t7 (점검: boxes from a city game): broken roof lines — parapets of different heights on some edges, a low dome now and then
        if (q() < .7) for (const [ex, ez, lw, ld] of [[0, -.5, 1, 0], [0, .5, 1, 0], [-.5, 0, 0, 1], [.5, 0, 0, 1]]) { if (q() < .45) continue; const ph = .35 + q() * .75, lx = lw ? w * (.55 + q() * .45) : .2, lz = ld ? d * (.55 + q() * .45) : .2;
          const off = V(ex * (w - .2), h + ph / 2, ez * (d - .2)).applyAxisAngle(V(0, 1, 0), ry); ppm.push(new THREE.Matrix4().compose(V(x + off.x, off.y - .02, z + off.z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(lx, ph, lz))); ppc.push(c.clone().multiplyScalar(.95)); }
        /* t8 (점검 MINOR 13.5: a round bowl / dome of no clear identity): no low roof domes any more */ }
      if (r() < .65) { pm.push(new THREE.Matrix4().compose(V(x, h + .02, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(w * .78, .06, d * .78))); }
      if (r() < .3) { const uw = w * .45, ud = d * .45, uh = 2.4, ox = (r() - .5) * w * .3, oz = (r() - .5) * d * .3; if (!droneZone(x, z)) hm.push(new THREE.Matrix4().compose(V(x + ox, h + uh / 2, z + oz), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(uw, uh, ud))), hc.push(c.clone().multiplyScalar(.97)); } }
    const hg = K.roundedBox(1, 1, 1, .03, 1), him = new THREE.InstancedMesh(hg, M.wall, hm.length); hm.forEach((q, i) => { him.setMatrixAt(i, q); him.setColorAt(i, hc[i]); }); him.castShadow = him.receiveShadow = true; pool.add(him);
    // the roof's sunken middle (a darker, shallower plane inside the parapet line)
    const pim = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), patch(K.std('#6c5a44', { roughness: 1 }), 'rf2'), pm.length); pm.forEach((q, i) => pim.setMatrixAt(i, q)); pim.receiveShadow = true; pool.add(pim);
    { const pg = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.wall, ppm.length); ppm.forEach((q, i) => { pg.setMatrixAt(i, q); pg.setColorAt(i, ppc[i]); }); pg.castShadow = pg.receiveShadow = true; pool.add(pg);
      const dg = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.wall, Math.max(1, dmm.length)); dmm.forEach((q, i) => { dg.setMatrixAt(i, q); dg.setColorAt(i, dmc[i]); }); dg.count = dmm.length; dg.castShadow = dg.receiveShadow = true; pool.add(dg); }
    // t7 (점검: round green bushes): date palms (a tall bent trunk, a fan of fronds — they read in silhouette) and olives with a broken,
    // flat, dark crown on a visible trunk (many small clumps with sky between them, no ball)
    const leaf3 = patch(K.std('#3c4430', { roughness: .95 }), 'lf3'), clump = new THREE.DodecahedronGeometry(.42, 0);
    for (const [x, z] of trees) { const q = rng((x * 13 + z * 7) | 0);
      if (q() < .45) { if (Math.hypot(x / PLA, z / PLB) > 2.6) palm(pool, x, z, 8 + q() * 4, (x * 7 + z * 3) | 0, 0); continue; }   // t8: no tall palm between the landing lens and the pool
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(.13, .22, 2.8, 7), M.trunk); tr.position.set(x, 1.4, z); tr.rotation.z = (q() - .5) * .25; tr.castShadow = true; pool.add(tr);
      const n = 30, inst = new THREE.InstancedMesh(clump, leaf3, n), m4 = new THREE.Matrix4();
      for (let i = 0; i < n; i++) { const a = q() * 6.283, rr = Math.pow(q(), .7) * 2.5; m4.compose(V(x + Math.cos(a) * rr, 2.5 + q() * 1.1 + (2.5 - rr) * .25, z + Math.sin(a) * rr), new THREE.Quaternion().setFromEuler(new THREE.Euler(q() * 3, q() * 3, 0)), V(1, .5, 1).multiplyScalar(.55 + q() * .7)); inst.setMatrixAt(i, m4); }
      inst.castShadow = true; pool.add(inst); } }
  // the people (instanced, read from above: shoulders and a head cloth; robes to the ground)
  const bodyG = (() => { const lg = new THREE.LatheGeometry([[.2, 0], [.22, .05], [.2, .6], [.175, 1.0], [.2, 1.28], [.15, 1.39], [.05, 1.45]].map(([r, y]) => new THREE.Vector2(r, y)), 14); lg.scale(1, 1, .78);
    const sh = new THREE.SphereGeometry(.17, 12, 8); sh.scale(1.95, .5, .95); sh.translate(0, 1.33, 0); return K.mergeGeometries([[lg], [sh]]); })();   // t3: broad level shoulders (0.66 m)
  // t3: the head cloth seen from above — a flat-topped disc, and the cloth falling from it to the shoulders (no round peg-top)
  const headG = (() => { const cap = new THREE.SphereGeometry(.15, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); cap.scale(1, .8, 1.05); cap.translate(0, 1.5, .01); const fall = new THREE.CylinderGeometry(.15, .24, .22, 16, 1, true); fall.translate(0, 1.4, .02);
    return K.mergeGeometries([[cap], [fall]]); })();
  // t7 (점검: pins): a long robe flaring at the hem, a waist, hanging sleeves (the column breaks), a rounded head cloth; and a woman:
  // narrower, one veil from the crown over the shoulders to the waist
  const bodyM2 = (() => { const lg = new THREE.LatheGeometry([[.25, 0], [.255, .04], [.215, .35], [.18, .8], [.17, 1.0], [.19, 1.18], [.2, 1.27], [.14, 1.36], [.05, 1.42]].map(([r, y]) => new THREE.Vector2(r, y)), 14); lg.scale(1, 1, .78);
    const sh = new THREE.SphereGeometry(.17, 12, 8); sh.scale(1.9, .5, .95); sh.translate(0, 1.3, 0); const parts = [[lg], [sh]];
    for (const sd of [-1, 1]) { const sl = new THREE.CapsuleGeometry(.062, .42, 3, 8); sl.rotateZ(sd * .1); sl.translate(sd * .27, 1.02, .02); parts.push([sl]); } return K.mergeGeometries(parts); })();
  const bodyW = (() => { const lg = new THREE.LatheGeometry([[.26, 0], [.255, .05], [.2, .4], [.165, .85], [.16, 1.0], [.17, 1.18], [.15, 1.26], [.08, 1.32], [.03, 1.35]].map(([r, y]) => new THREE.Vector2(r, y)), 14); lg.scale(1, 1, .8); return lg; })();
  const veilG = (() => { const g = new THREE.LatheGeometry([[.27, .72], [.255, .95], [.215, 1.18], [.175, 1.32], [.14, 1.42], [.105, 1.5], [.055, 1.545], [0, 1.555]].map(([r, y]) => new THREE.Vector2(r, y)), 16); g.scale(1, 1, .86); return g; })();
  const figM = patch(K.std('#33271c', { roughness: 1 }), 'fig', { rim: .12 }), figH = patch(K.std('#6a5a46', { roughness: 1, side: THREE.DoubleSide }), 'figh', { rim: .22 });   /* t8: less rim — the crowd a dark moving texture, not a field of lit pins */   /* t3: the cloth disc lighter than the body, so the head reads from above */   // fix 1: dark small silhouettes; their shadows draw the net
  const robeTop = ['#e9e1cf', '#dcd2bc', '#f0e8d8', '#cfc3a8', '#b8a688', '#d8ccb0', '#9a7c58', '#7c6448', '#5c6c7e', '#8a4a34', '#c8b48c', '#e4dac6'];
  const clothTop = ['#efe7d6', '#d8cdb4', '#3b4f6b', '#8a7a66', '#e6dcc8', '#a89070', '#c4b08a', '#6a5440', '#f2ead8'];
  // ================================================================ t8 (관리자 #115): 3000 people COMING to the pool, not standing round it
  // The old crowd stood round the water from the start (the steps' outline read as a square / a stadium of pins). Now every street and
  // lane carries a stream toward the pool — dense, in knots with gaps, narrowing as it comes through the square. The fronts reach the
  // top step at different times (the drone's street first, the far lanes last), go down the steps, the first few on into the water (a
  // ring spreads where each steps in), and the people behind spread over the steps from where their stream came in: the pool fills
  // unevenly, from the streams' sides, while the streets behind keep pressing in.
  // Every position is a pure function of t: s(t) = s0 + v (t − c2) along the stream's path (far end → street mouth → top step), then a
  // straight walk down the steps to a place chosen at build time in arrival order (nearest the water where the stream came in).
  const ALL_ST = [...STR.map((a, i) => ({ a, hw: 2.6, head: [2.0, -.7, 2.4, 5.6, 3.8][i] })), ...ALY.map((a, i) => ({ a, hw: 1.05, al: true, head: [3.4, 4.4, 6.8, 5.2][i] }))];   // head: s after 「그날」 when the front reaches the top step
  const EF = 104, STEPV = .78;
  ALL_ST.forEach((S, j) => { const Mo = mouth(S.a), D = dirOut(S.a), [ex, ez] = seP(RA(NR) + .25, RB(NR) + .25, S.a), [wx, wz] = seP(RA(0) + .45, RB(0) + .45, S.a), En = V(ex, 0, ez);
    Object.assign(S, { j, Mo, D, F: Mo.clone().addScaledVector(D, EF), En, W: V(wx, 0, wz), L1: EF, L2: Mo.distanceTo(En), d2: En.clone().sub(Mo).normalize(), v: 1.32 + hsh(j, 51) * .24 }); S.L = S.L1 + S.L2; });
  const _o = { x: 0, z: 0, dx: 0, dz: 0 };
  function streamAt(S, s, lane) { let x, z, dx, dz, hw;
    if (s <= S.L1) { x = S.F.x - S.D.x * s; z = S.F.z - S.D.z * s; dx = -S.D.x; dz = -S.D.z; hw = S.hw; }
    else { const k = Math.min(s - S.L1, S.L2); x = S.Mo.x + S.d2.x * k; z = S.Mo.z + S.d2.z * k; dx = S.d2.x; dz = S.d2.z; hw = S.hw * lerp(1, .74, k / S.L2); }   // narrowing through the square
    _o.x = x + dz * lane * hw; _o.z = z - dx * lane * hw; _o.dx = dx; _o.dz = dz; return _o; }
  // the bodies (instanced, read from above and in haze): men · women (one veil to the waist) · men with a hand raised
  const bodyM3 = (() => { const lg = new THREE.LatheGeometry([[.25, 0], [.255, .04], [.215, .35], [.18, .8], [.17, 1.0], [.19, 1.18], [.2, 1.27], [.14, 1.36], [.05, 1.42]].map(([r, y]) => new THREE.Vector2(r, y)), 14); lg.scale(1, 1, .78);
    const sh = new THREE.SphereGeometry(.17, 12, 8); sh.scale(1.9, .5, .95); sh.translate(0, 1.3, 0); const sl = new THREE.CapsuleGeometry(.062, .42, 3, 8); sl.rotateZ(.1); sl.translate(-.27, 1.02, .02);
    const up = new THREE.CapsuleGeometry(.058, .5, 3, 8); up.rotateZ(2.72); up.translate(.36, 1.62, -.04); return K.mergeGeometries([[lg], [sh], [sl], [up]]); })();
  const STONEP = [];   // t9: where the stones lie (the people round the pool keep off them)
  // t8 (점검: the round stepped pool read as a stadium): rough fallen stones along the water's edge and here and there on the steps
  { const r = rng(5151), n = 150, geo = new THREE.DodecahedronGeometry(.3, 0), inst = new THREE.InstancedMesh(geo, pave3, n), m4 = new THREE.Matrix4(); let k = 0, kA = 0;
    for (let i = 0; i < 900 && kA < n; i++, kA = STONEP.length) { const th = r() * 6.283, sr = i % 3 ? -.25 + r() * .7 : r() * NR, [x, z] = seP(RA(0) + sr * DR, RB(0) + sr * DR, th);
      if (ALL_ST.some(S => Math.hypot(S.W.x - x, S.W.z - z) < 2.2 || Math.hypot(S.En.x - x, S.En.z - z) < 2.2)) continue;   // the streams' ways down stay clear
      const y = sr < 0 ? YW - .12 : groundAt(x, z); STONEP.push([x, z]); m4.compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * .5, r() * 6, r() * .5)), V(.7 + r() * 1.4, .35 + r() * .5, .6 + r() * 1.1));
      if ((sr > -.08 && sr < COPE_W + .15) || flightAt(x, z, -1.2, .5)) continue;   // t10: none buried in the bank or lying on the flights (the people still keep off where they were)
      inst.setMatrixAt(k++, m4); }
    inst.count = k; inst.castShadow = inst.receiveShadow = true; pool.add(inst); }
  const crowd3 = [], NW = 3;
  { const r = rng(4848);
    ALL_ST.forEach((S, j) => {
      const sMax = S.L - S.v * S.head, cell = .62, grid = new Map(), key = (a, b) => a * 4096 + b;
      const dens = s => { if (s > sMax - 14) return 1; const kn = .5 + .5 * Math.sin(s * .23 + j * 1.7), big = .55 + .45 * Math.sin(s * .071 + j * .9); let d = clamp(.3 + .95 * kn * big); if (Math.sin(s * .13 + j * 3.1) > .88) d *= .12; return d; };
      const N = Math.round(sMax * 2 * S.hw * (S.al ? 1.0 : 1.12)), tries = N * 10; let n = 0;
      for (let k = 0; k < tries && n < N; k++) { const s0 = r() * sMax, lane = r() * 2 - 1, ln = lane * S.hw;
        if (r() > dens(s0) * (.5 + .5 * clamp(.5 + .9 * Math.sin(s0 * .83 + lane * 2.7 + j) * Math.sin(s0 * .31 - lane * 1.9 + j * 2.3)))) continue;   // knots and holes across the stream too
        if (j === 1 && S.L1 - s0 > -1.5 && S.L1 - s0 < 77) continue;   // the drone's street from the mouth to 77 m out is walked by droneMen (rigs)
        const ci = Math.floor(s0 / cell), cj = Math.floor((ln + 9) / cell), md = .5 + r() * .14; let bad = false;
        for (let a = -1; a <= 1 && !bad; a++) for (let b = -1; b <= 1 && !bad; b++) for (const q of grid.get(key(ci + a, cj + b)) || []) if (Math.hypot(q[0] - s0, q[1] - ln) < md) { bad = true; break; }
        if (bad) continue; (grid.get(key(ci, cj)) || grid.set(key(ci, cj), []).get(key(ci, cj))).push([s0, ln]); n++;
        const kind = r(), p = { j, S, s0, lane, v: S.v * (.95 + .1 * r()), ph: r(), kind: kind < .6 ? 0 : kind < .9 ? 1 : 2, child: kind < .6 && r() < .07, turn: r() < .32 ? (r() - .5) * 1.8 : (r() - .5) * .3 };
        p.tE = (S.L - s0) / p.v; crowd3.push(p); } });
    // t9 (관리자 #117: the ring kept bare read as forced, and the knot below the pool's middle as a lump): people are already round the
    // pool on every side when the drone comes — standing, sitting, going down to the water — in small knots with gaps, thinning toward
    // the edge of the square; the newcomers fan out along the steps from where their stream came in, not into one knot. Each body its
    // own height, build, lean, spacing (0.6–0.95 m) and pose. Everything chosen here at build time; the motion below is a pure function of t.
    const r9 = rng(9117), nz = (x, z) => (Math.sin(x * .9 + 1.3) * Math.sin(z * 1.1 - .7) + Math.sin((x - z) * .53 + 2.1)) * .5;
    const holes = (x, z) => ss(.05, .45, Math.sin(x * .41 + 2.3) * Math.sin(z * .47 - 1.1) + .6 * Math.sin((x + z) * .29 + .7) + .35);   // open ground between the knots
    const KN = []; for (let i = 0; i < 22; i++) { const th = r9() * 6.283, sr = Math.pow(r9(), 1.3) * (NR + 7), [x, z] = seP(RA(0) + sr * DR, RB(0) + sr * DR, th); KN.push([x, z, 1.1 + r9() * 2.2, .55 + r9() * .55]); }
    const knot = (x, z) => { let k = 0; for (const [cx, cz, rd, w] of KN) k += w * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (rd * rd)); return k; };
    const plaza = (x, z) => Math.pow(Math.abs(x) / PLA, 4) + Math.pow(Math.abs(z) / PLB, 4);
    const corr = (x, z) => { let d = 1e9; for (const S of ALL_ST) for (const [A, B, w] of [[S.Mo, S.En, S.hw * .74 + .35], [S.En, S.W, .75]]) {   // the streams' ways in stay open
        const ax = B.x - A.x, az = B.z - A.z, u = clamp(((x - A.x) * ax + (z - A.z) * az) / (ax * ax + az * az)); d = Math.min(d, Math.hypot(x - A.x - ax * u, z - A.z - az * u) - w); } return d; };
    const PG = new Map(), pk = (x, z) => Math.floor(x / 1.2) * 4096 + Math.floor(z / 1.2), room = (x, z, md) => { const cx = Math.floor(x / 1.2), cz = Math.floor(z / 1.2);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of PG.get((cx + a) * 4096 + cz + b) || []) if (Math.hypot(q[0] - x, q[1] - z) < Math.max(md, q[2])) return false; return true; };
    const put = (x, z, md) => { const k = pk(x, z); (PG.get(k) || PG.set(k, []).get(k)).push([x, z, md]); };
    let nW9 = 0; const gath = [];
    for (let i = 0; i < 26000 && gath.length < 190; i++) { const x = (r9() * 2 - 1) * PLA, z = (r9() * 2 - 1) * PLB, sr = ringS(x, z);
      if (sr < .2 || plaza(x, z) > .8 || corr(x, z) < 0 || STONEP.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < .75)) continue;
      const base = sr < NR ? lerp(.75, .45, sr / NR) : .42 * Math.exp(-(sr - NR) / 3.2);   // denser near the water, thinning over the square
      if (r9() > clamp(base * (.1 + 1.4 * knot(x, z)) * holes(x, z))) continue;
      const md = .6 + r9() * .35; if (!room(x, z, md)) continue; put(x, z, md);
      const kd = r9(), onStep = sr < NR, mode = onStep && sr > 1.4 && r9() < .2 ? 'down' : r9() < (onStep ? .2 : .14) ? 'sit' : 'stand';
      const p = { g: true, x, z, mode, kind: mode === 'sit' ? (kd < .62 ? 0 : 1) : kd < .58 ? 0 : kd < .94 ? 1 : 2, ph: r9(), child: kd < .5 && r9() < .07,
        turn: r9() < .35 ? (r9() - .5) * 2.2 : (r9() - .5) * .4, tS: -1.5 + r9() * 6.2, v: .5 + r9() * .25 };
      p.yawS = Math.atan2(x, z) + p.turn;
      if (mode === 'down') { const into = nW9 < 5 && r9() < .5, goal = into ? -1.05 : .25 + r9() * .35; if (into) nW9++; p.water = into;   // down the steps to the water's edge; a few on into the water
        let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (ringS(x * (1 - m), z * (1 - m)) > goal) lo = m; else hi = m; }
        p.P1 = V(x * (1 - lo), 0, z * (1 - lo)); p.dist = Math.hypot(p.P1.x - x, p.P1.z - z); p.yawW = Math.atan2(x, z) + p.turn * .15;
        if (into) { let a2 = 0, b2 = 1; for (let k = 0; k < 24; k++) { const m = (a2 + b2) / 2; if (ringS(lerp(x, p.P1.x, m), lerp(z, p.P1.z, m)) > 0) a2 = m; else b2 = m; } p.rp = V(lerp(x, p.P1.x, a2), 0, lerp(z, p.P1.z, a2));
          let c0 = 0, c1 = 1; for (let k = 0; k < 24; k++) { const m = (c0 + c1) / 2; if (m * m * (3 - 2 * m) < a2) c0 = m; else c1 = m; } p.tR = p.tS + c0 * p.dist / p.v; } }   // the eased walk crosses the water's edge at tR
      gath.push(p); }
    // places for the newcomers on the steps and just above them: loose (0.68–1.0 m apart), with holes, none where the gathered stand
    const slots = [];
    for (let i = 0; i < 40000 && slots.length < 1600; i++) { const x = (r9() * 2 - 1) * 19, z = (r9() * 2 - 1) * 16, sr = ringS(x, z);
      if (sr < .16 || sr > NR + 6 || r9() > .15 + .85 * holes(x + 3.1, z - 1.7)) continue; const md = .68 + r9() * .32; if (!room(x, z, md)) continue; put(x, z, md); slots.push({ x, z, sr, free: true }); }
    // t10 (관리자 #119, 점검 MAJOR 13.5 s: one wall of round heads along the near edge, the pool a white bar behind it): the near side —
    // the corridor between the lens and the water — opened. (Done after the places above are drawn, without new draws from r9, so
    // everyone else round the pool stands where t9 had him.) There the gathered are thinned to a few, spaced apart; of those some sit on
    // the steps, some go down to the bank; a few small knots stand slanting across the steps; the newcomers' places there are closed,
    // and those from the drone's street part just inside the square and cross it to either side before going down to their places.
    const VC3 = V(-.2, 0, .98).normalize();   // from the pool's middle toward the lens over the rise and the landing (pool frame, level)
    const frontW = (x, z) => { const al = x * VC3.x + z * VC3.z, pe = Math.abs(x * VC3.z - z * VC3.x); return ss(-.5, 2.5, al) * (1 - ss(5.4, 7.8, pe)); };
    const perpS = (x, z) => x * VC3.z - z * VC3.x;
    const downTo = (p, goal) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (ringS(p.x * (1 - m), p.z * (1 - m)) > goal) lo = m; else hi = m; }
      p.P1 = V(p.x * (1 - lo), 0, p.z * (1 - lo)); p.dist = Math.hypot(p.P1.x - p.x, p.P1.z - p.z); p.yawW = Math.atan2(p.x, p.z) + p.turn * .15; };
    const keptF = [], base9 = crowd3.length;
    gath.forEach((p, gi) => { p.hi = base9 + gi;   // the hash index t9 gave him (tones, size): unchanged for everyone kept
      if (p.water) { p.water = false; downTo(p, .62 + hsh(gi, 73) * .3); }   // no one walks into the water off the flights: they stop on the bank
      const sr = ringS(p.x, p.z), w = frontW(p.x, p.z) * (1 - ss(NR + 7, NR + 10, sr)); if (w < .05) return;
      if (hsh(gi, 71) > .3 * (1 - .55 * w) || keptF.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 1.5)) { p.cut = true; return; }
      keptF.push(p); const h2 = hsh(gi, 72);
      if (sr < NR - .5 && h2 < .5) { p.mode = 'sit'; if (p.kind === 2) p.kind = 0; }
      else if (sr > 1.6 && sr < NR && h2 < .78) { p.mode = 'down'; downTo(p, .62 + hsh(gi, 74) * .3); p.tS = -1 + hsh(gi, 75) * 4.5; } });
    // small knots slanting across the near steps: [across the lens's axis (m), ring, how many, who sits]
    const FK = [[-4.7, 1.25, 2, 'ss'], [3.9, 1.05, 2, 'sd'], [-1.8, 2.9, 3, 'sts'], [1.6, 4.3, 2, 'tt'], [-3.4, 4.9, 3, 'ttd'], [4.7, 3.8, 2, 'dt'], [.2, 5.6, 2, 'tt'],
      [-5.6, 8.0, 3, 'tst'], [5.4, 9.0, 2, 'tt'], [-2.6, 10.5, 2, 'ts'], [2.8, 12, 2, 'tt'],   // and on the square in front, loose knots with gaps
      [-4.2, 9.6, 3, 'ttt'], [3.8, 10.6, 3, 'tst'], [-5.9, 11.8, 2, 'tt'], [1.6, 12.9, 4, 'tttt'], [-3.0, 13.2, 3, 'tst'], [5.3, 13.4, 2, 'tt'], [-.9, 14.6, 3, 'ttt'], [3.6, 15.2, 2, 'tt'], [-5.0, 15.6, 3, 'ttt']];
    const extra = [];
    FK.forEach(([pe, sr0, n, who], ki) => { let lo = 0, hi = 30;   // the knot's centre: on ring sr0, `pe` across the axis, on the lens's side
      for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (ringS(VC3.x * m + VC3.z * pe, VC3.z * m - VC3.x * pe) < sr0) lo = m; else hi = m; }
      const cx = VC3.x * lo + VC3.z * pe, cz = VC3.z * lo - VC3.x * pe, rd = Math.atan2(cz, cx) + (ki % 2 ? .75 : -.75) + (hsh(ki, 81) - .5) * .4;   // slanting to the radial
      for (let m = 0; m < n; m++) { const sp = (.72 + .2 * hsh(ki * 7 + m, 82)) * (m - (n - 1) / 2), x = cx + Math.cos(rd) * sp, z = cz + Math.sin(rd) * sp, sr = ringS(x, z);
        if (sr < .75 || corr(x, z) < 0 || STONEP.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < .65) || keptF.concat(extra).some(q => Math.hypot(q.x - x, q.z - z) < .62)) continue;
        const c = who[m], kd = hsh(ki * 7 + m, 83), mode = c === 's' ? 'sit' : c === 'd' ? 'down' : 'stand';
        const p = { g: true, x, z, mode, kind: kd < .6 ? 0 : 1, ph: hsh(ki * 7 + m, 84), child: false, turn: (hsh(ki * 7 + m, 85) - .5) * 1.6, tS: -1.2 + hsh(ki * 7 + m, 86) * 4, v: .5 + hsh(ki * 7 + m, 87) * .22, hi: 90000 + ki * 7 + m };
        p.yawS = Math.atan2(x, z) + p.turn; if (mode === 'down') downTo(p, .62 + hsh(ki * 7 + m, 88) * .3); extra.push(p); } });
    slots.forEach((q, si) => { const w = frontW(q.x, q.z) * (1 - ss(NR + 7, NR + 10, q.sr)); if (q.free && (hsh(si, 76) < w * .93 || keptF.concat(extra).some(p => Math.hypot(p.x - q.x, p.z - q.z) < 1.1))) q.free = false; });
    // a path: the walker's way from the top step to his place, as a polyline (pure function of the distance walked)
    const setPath = (p, pts) => { p.pts = pts; p.cum = [0]; for (let i = 1; i < pts.length; i++) p.cum.push(p.cum[i - 1] + pts[i].distanceTo(pts[i - 1])); p.dist = p.cum[p.cum.length - 1]; };
    const arr = crowd3.filter(p => p.tE < 7.6).sort((a, b) => a.tE - b.tE), wN = new Map();
    for (const p of arr) { const S = p.S, e = streamAt(S, S.L, p.lane); p.En = V(e.x, 0, e.z); const wn = wN.get(p.j) || 0;
      if (wn < NW && S.head < 2.6) { wN.set(p.j, wn + 1); const [x, z] = seP(RA(0) - .8 - .55 * wn, RB(0) - .8 - .55 * wn, S.a + (wn - 1) * .1); p.slot = V(x, 0, z); p.water = true; p.wn = wn; }   // the first few go on into the water
      else { // each newcomer makes for his own spot (up to ±70° round the ring from his street, on the steps or just above them), the nearest free place to it
        let th = S.a + (r9() - .5) * 2.4; const sp = Math.pow(r9(), 1.1) * (NR + 4.5); let [tx, tz] = seP(RA(0) + sp * DR, RB(0) + sp * DR, th);
        if (frontW(tx, tz) > .25) { const dth = perpS(tx, tz) < 0 ? .05 : -.05; for (let k = 0; k < 60 && frontW(tx, tz) > .08; k++) { th += dth; [tx, tz] = seP(RA(0) + sp * DR, RB(0) + sp * DR, th); }   // t10: out of the near corridor, to its side
          th += dth * 8 * hsh(p.s0 * 13.1 + p.lane * 7.7, 3); [tx, tz] = seP(RA(0) + sp * DR, RB(0) + sp * DR, th); }
        let best = null, bc = 1e9; for (const q of slots) { if (!q.free) continue; const c = Math.hypot(q.x - tx, q.z - tz) + 1.2 * nz(q.x, q.z) + .2 * Math.hypot(q.x - p.En.x, q.z - p.En.z); if (c < bc) { bc = c; best = q; } }
        if (!best) continue; best.free = false; p.slot = V(best.x, 0, best.z); }
      p.yawS = Math.atan2(p.slot.x, p.slot.z) + p.turn;   // standing: facing the water (yaw: the figure faces −z), some turned to a neighbour
      if (p.water) {   // t10: down the flight of steps where his stream comes in (no drop off the bank), then to his place in the water
        const F = FLIGHTS.reduce((a, b) => Math.hypot(b.E.x - p.slot.x, b.E.z - p.slot.z) < Math.hypot(a.E.x - p.slot.x, a.E.z - p.slot.z) ? b : a), lat = V(F.d.z, 0, -F.d.x);
        const l = clamp((p.slot.x - F.E.x) * lat.x + (p.slot.z - F.E.z) * lat.z, -.8, .8), A = F.E.clone().addScaledVector(F.d, -.45).addScaledVector(lat, l), B = F.E.clone().addScaledVector(F.d, 1.75).addScaledVector(lat, l);
        // t10: they stop on the flight itself (the first on the step above the water, the others shin- and knee-deep below it), waiting their turn
        const u = .18 + .42 * p.wn, l2 = (p.wn - 1) * .62 + (hsh(p.j, 52) - .5) * .3; p.slot = F.E.clone().addScaledVector(F.d, u).addScaledVector(lat, l2); p.yawS = Math.atan2(p.slot.x, p.slot.z) + p.turn * .3;
        setPath(p, [p.En, A.clone().addScaledVector(lat, l2 - l), p.slot]); p.rp = F.E.clone().addScaledVector(F.d, .45).addScaledVector(lat, l2); p.tR = p.wn ? p.tE + (p.cum[1] + .9) / (p.v * STEPV) : 1e9; }
      else if (p.j === 1) {   // t10: the drone's street parts just inside the square: each walker bears off across it to his side of the lens's corridor, then to his place
        const sB = S.L1 + 1.2 + 1.6 * hsh(p.s0 * 5.3 + p.lane, 8), b0 = streamAt(S, sB, p.lane), Bp = V(b0.x, 0, b0.z), sg = perpS(p.slot.x, p.slot.z) < 0 ? 1 : -1, srW = NR + 4.4 + 1.6 * hsh(p.s0 + p.lane * 3.1, 10);
        const at = th => { const [x, z] = seP(RA(0) + srW * DR, RB(0) + srW * DR, th); return V(x, 0, z); };
        let th = S.a; for (let k = 0; k < 80 && frontW(at(th).x, at(th).z) > .1; k++) th += sg * .03;
        th += sg * .14 * hsh(p.s0 * 3.7 + p.lane, 9); setPath(p, [Bp, at(th), p.slot]); p.sB = sB; p.pf = .92; p.tA = (sB - p.s0) / p.v; }
      else setPath(p, [p.En, p.slot]); }
    crowd3.push(...gath.filter(p => !p.cut), ...extra); }
  // t10 (관리자 #119, 점검 MAJOR 15.2 s: the people in the water were small dark dots — no baptism): eight pairs in the water, each a man
  // (tied head cloth with its cord, broad shoulders) who holds the other by the back, lays him back under the water and raises him up
  // again (2.4–2.9 s), the pairs one after another, a ripple and a little foam where each goes under and comes up; between them people
  // stand waist-deep in the water waiting their turn. Peter (his indigo cloth) is the first pair's man. All a pure function of t.
  // the hazy sky over the square lights pale cloth from above (in this backlight the dark robes keep their silhouette; the linen in the
  // water and the pale head cloths take the sky's fill — `fill` is that skylight, a fraction of the cloth's own colour)
  const bapCol = (c, k, key, rim, fill = 0) => { const m = patch(K.std(new THREE.Color(c).multiplyScalar(k), { roughness: .95, side: THREE.DoubleSide }), key, { rim }); m.emissive = new THREE.Color(c).multiplyScalar(k * fill); return m; };
  const candR = ['#f2eee4', '#ece6d8', '#f4f1ea', '#e6dfcf'].map((c, i) => bapCol(c, .9, 'cr' + i, 1.2, .15)), candC = ['#f6f3ec', '#ece5d6', '#ddd4c0'].map((c, i) => bapCol(c, .9, 'cc' + i, 1.2, .15));
  const veilW = ['#b8a284', '#b07e5e', '#9a98a4', '#c2a882', '#a48c6c'].map((c, i) => bapCol(c, .8, 'vw' + i, .8, .1));   // the women's veils: coloured (a pale veil over the whole upper body read as a hood)
  const bapR = ['#6a5642', '#5a4834', '#7a6650'].map((c, i) => bapCol(c, .8, 'br' + i, .7, .05)), bapC = ['#e4dac4', '#d8c8a4', '#3b4f6b'].map((c, i) => bapCol(c, .88, 'bc' + i, .8, i < 2 ? .16 : .05));
  const waitR = ['#8a7458', '#a08a6a', '#6a5642', '#9a8a70', '#7c6a54', '#b8a688'].map((c, i) => bapCol(c, .8, 'wr' + i, .6, .07)), waitC = ['#d8cdb4', '#c4b08a', '#efe7d6', '#b8a07c', '#d2c6ae', '#e6dcc8'].map((c, i) => bapCol(c, .8, 'wc' + i, .6, .12));
  function poolMan(r, robe, cloth, { h = 1.72, broad = 1.08, veil = false } = {}) {
    const p = P.robeMan({ mat: robe, cloth, face: faceM, h, head: veil ? 'veil' : 'cloth', broad: veil ? .88 : broad }), U = p.userData;
    if (!veil) { tiedHead(p, cloth, true); const yk = new THREE.Mesh(new THREE.SphereGeometry(.17 * U.s, 18, 10), cloth); yk.scale.set(1.6 + r() * .4, .36, .95); yk.position.y = U.torsoH - .03 * U.s; yk.castShadow = yk.receiveShadow = true; U.upper.add(yk);   // broad level shoulders
      U.arms.forEach(A => { A.up.scale.set(1.35, 1, 1.35); A.fo.scale.set(1.08, 1, 1.08); }); }
    dressMan(p, { hem: veil ? 1 : .9, flare: .94 }); U.legs.forEach(L => { L.shin.material = legM; L.foot.material = legM; }); U.ph = r(); return p; }
  // [x, z (pool frame), the way he falls back (+1: toward +x), the start of his dip after 「그날」 (s), its length]: the far pairs first,
  // the near ones (seen once the lens is high enough) later — at every moment from 13 s one pair is going under or coming up
  const BAPS = [[-3.6, 1.5, 1, 5.95, 2.6], [2.0, 1.85, -1, 5.15, 2.75], [4.4, .2, -1, 4.35, 2.5], [-5.3, -.9, 1, 3.45, 2.85], [-1.4, -.4, 1, 4.75, 2.45], [1.9, -1.4, 1, 3.85, 2.7], [-3.0, -2.6, -1, 3.1, 2.55], [4.6, -2.2, -1, 5.55, 2.9]];
  const pairs = BAPS.map(([x, z, sd, t0, D], i) => { const r = rng(7400 + i), veil = i === 3 || i === 6;
    const cand = poolMan(r, candR[i % 4], veil ? veilW[i % 5] : candC[i % 3], { h: veil ? 1.56 + r() * .08 : 1.64 + r() * .16, veil }), hip = .9 * cand.userData.s;
    const outer = new THREE.Group(), tilt = new THREE.Group(); outer.add(tilt); tilt.position.y = hip; tilt.add(cand); cand.position.y = -hip;
    outer.position.set(x, YF, z); outer.rotation.order = 'YXZ'; outer.rotation.y = yawTo(V(-sd, 0, 0)) + (hsh(i, 31) - .5) * .3; pool.add(outer);
    const bap = poolMan(r, bapR[i % 3], i ? bapC[i % 2] : bapC[2], { h: 1.78 + r() * .08, broad: 1.18 + r() * .1 }); bap.position.set(x + sd * .22, YF, z - .56); bap.rotation.y = yawTo(V(sd * .55, 0, .56)); pool.add(bap);
    return { x, z, sd, t0, D, cand, tilt, outer, bap, hip, ph: hsh(i, 32) }; });
  // waiting their turn, waist-deep (a few on the flights' lower steps, shallower): [x, z, facing x, facing z]
  const WAIT = [[-5.0, 1.9, 1, -.2], [-5.9, 2.5, 1, -.4], [3.3, 2.5, -.6, -.6], [5.9, -.35, -1, .2], [-6.5, -.6, 1, -.2], [-2.75, .15, 1, -.3], [.4, -1.55, 1, .1], [-1.7, -2.9, -1, .2], [5.85, -1.75, -1, -.3], [.3, .75, .6, .7], [-.4, -3.25, .4, .9]];
  const waiting = WAIT.map(([x, z, fx, fz], i) => { const r = rng(7500 + i), veil = hsh(i, 33) < .35, p = poolMan(r, waitR[i % 6], veil ? veilW[(i * 3) % 5] : waitC[(i * 5) % 6], { h: veil ? 1.52 + r() * .1 : 1.62 + r() * .18, broad: 1 + r() * .14, veil });
    p.position.set(x, groundAt(x, z), z); p.rotation.y = yawTo(V(fx, 0, fz)); p.userData.ph = hsh(i, 34); pool.add(p); return p; });
  const VAR = [[], [], []]; crowd3.forEach((p, i) => { p.i = i; p.jv = VAR[p.kind].length; VAR[p.kind].push(p); const hi = p.hi ?? i;   // t10: the gathered keep t9's tones and sizes
    p.bodyC = new THREE.Color(robeTop[(hsh(hi, 45) * robeTop.length) | 0]); p.headC = new THREE.Color(clothTop[(hsh(hi, 46) * clothTop.length) | 0]);
    p.bodyC.multiplyScalar(.4 + .22 * hsh(hi, 42)); p.headC.multiplyScalar(.3 + .22 * hsh(hi, 43));   // backlit earth tones; t8: darker head cloths (no rows of pale domes)
    p.sv = p.child ? V(.72, .64, .72) : V(.82 + .36 * hsh(hi, 91), .86 + .28 * hsh(hi, 92), .82 + .36 * hsh(hi, 93)); p.lean = (hsh(hi, 94) - .5) * .14;   // heights and builds differ; a few children
    if (p.mode === 'sit') { p.sv.multiply(V(1.14, .56, 1.14)); p.lean += .16 + .1 * hsh(hi, 95); } });   // t9: sitting on the steps and the square — low, hunched, wider
  const BI = [new THREE.InstancedMesh(bodyM2, figM, VAR[0].length), new THREE.InstancedMesh(bodyW, figM, VAR[1].length), new THREE.InstancedMesh(bodyM3, figM, VAR[2].length)];
  const HI = [new THREE.InstancedMesh(headG, figH, VAR[0].length), new THREE.InstancedMesh(veilG, figH, VAR[1].length), new THREE.InstancedMesh(headG, figH, VAR[2].length)];
  for (let v = 0; v < 3; v++) { VAR[v].forEach((p, j) => { BI[v].setColorAt(j, p.bodyC); HI[v].setColorAt(j, p.headC); }); for (const m of [BI[v], HI[v]]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; pool.add(m); } }
  let ARR = 0;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), one = V(1, 1, 1), RIPS = [], BODS = [];
  const angL = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const _pp = { x: 0, z: 0 }, along = (p, d) => { const c = p.cum, Q = p.pts; let i = 1; while (i < c.length - 1 && d > c[i]) i++; const L = c[i] - c[i - 1], k = L > 1e-6 ? clamp((d - c[i - 1]) / L) : 1;
    _pp.x = lerp(Q[i - 1].x, Q[i].x, k); _pp.z = lerp(Q[i - 1].z, Q[i].z, k); return _pp; };
  // a ripple: [x, z, start, strength, speed (m/s), life (s), foam, seed]
  const rip = (x, z, t0, a, sp, life, foam, seed) => RIPS.push([x, z, t0, a, sp, life, foam, seed]);
  // t10: the baptisms. u = (t − start) / length: laid back (0 → .4, smootherstep), under (.4 → .55), raised (.55 → .95)
  const dipK = u => u <= 0 || u >= 1 ? 0 : sst(0, .4, u) * (1 - sst(.55, .95, u));
  const _bk = V(), _ch = V(), _mi = new THREE.Matrix4(), _mc = new THREE.Matrix4();
  function setBaptism(t, T) { const tau = t - T.c2;
    for (const [i, Q] of pairs.entries()) { const u = (tau - Q.t0) / Q.D, k = dipK(u), cU = Q.cand.userData, s = cU.s, pre = ss(-1.1, -.35, u) * (1 - ss(-.12, .05, u));
      Q.tilt.rotation.x = 1.42 * k; Q.outer.position.y = YF - .36 * k;
      const wipe = ss(.95, 1.1, u) * (1 - ss(1.35, 1.6, u)), hc = [V(-.07 * s, 1.17 * s, -.2 * s), V(.07 * s, 1.17 * s, -.2 * s)], hw = [V(-.05 * s, 1.5 * s, -.13 * s), V(.05 * s, 1.5 * s, -.13 * s)];
      const idC = P.idle(t, Q.ph, { s });
      P.pose(Q.cand, { ...idC, head: [-.25 * k + .12 * wipe + .1 * pre, idC.head[1]], hands: [hc[0].lerp(hw[0], wipe), hc[1].lerp(hw[1], wipe)] });
      // the man's hands: one on the upper back, one on the folded hands at the chest (in his own frame, through both bodies' transforms)
      Q.outer.updateMatrix(); Q.tilt.updateMatrix(); Q.cand.updateMatrix(); _mc.copy(Q.outer.matrix).multiply(Q.tilt.matrix).multiply(Q.cand.matrix);
      const bU = Q.bap.userData; Q.bap.updateMatrix(); _mi.copy(Q.bap.matrix).invert();
      _bk.set(0, 1.22 * s, .16 * s).applyMatrix4(_mc).applyMatrix4(_mi); _ch.set(0, 1.17 * s, -.24 * s).applyMatrix4(_mc).applyMatrix4(_mi);
      const idB = P.idle(t, Q.ph + .4, { s: bU.s }), right = _bk.x > _ch.x, raise = V((right ? .2 : -.2) * bU.s, 1.7 * bU.s, -.18 * bU.s);
      P.pose(Q.bap, { ...idB, lean: -.32 * k - .04 * pre, bob: -.1 * k, head: [.28 + .2 * k, 0], hands: right ? [_ch.clone(), _bk.clone().lerp(raise, pre)] : [_bk.clone().lerp(raise, pre), _ch.clone()], handsW: [.95, .95] });
      // ripples: where he goes under (≈ .28 of the dip) and where he comes up (≈ .67), each its own size and speed; the man braces (a small one)
      const ax = Q.x + Q.sd * .55, tU = Q.t0 + .28 * Q.D, tE = Q.t0 + .67 * Q.D;
      if (tau > Q.t0 + .05) rip(Q.x + Q.sd * .2, Q.z - .3, T.c2 + Q.t0 + .05, .2, .55 + .2 * Q.ph, 2.2, 0, i + .3);
      if (tau > tU) rip(ax, Q.z + (Q.ph - .5) * .2, T.c2 + tU, 1.15, .8 + .35 * hsh(i, 41), 3.0 + .8 * hsh(i, 42), .9, i + .6);
      if (tau > tE) rip(ax - Q.sd * .15, Q.z, T.c2 + tE, .75, .6 + .3 * hsh(i, 43), 2.4 + .6 * hsh(i, 44), .7, i + .9);
      // the waterline round them: the man always, the other while his shoulders are above the water
      BODS.push([Q.bap.position.x, Q.bap.position.z, .3]); if (k < .5) BODS.push([Q.x + Q.sd * .5 * Math.sin(1.42 * k), Q.z, .26 * (1 - k)]); }
    for (const p of waiting) { const U = p.userData, id = P.idle(t, U.ph, { s: U.s }); P.pose(p, { ...id, head: [.12, id.head[1]], hands: [V(-.1 * U.s, 1.08 * U.s, -.22 * U.s), V(.1 * U.s, 1.08 * U.s, -.22 * U.s)], handsW: [.9, .9] });
      if (p.position.y < YW - .3) BODS.push([p.position.x, p.position.z, .27]); } }
  function setCrowd3(t, T) { let arrived = 0; const tau = t - T.c2; RIPS.length = 0; BODS.length = 0;
    for (const p of crowd3) { let x, z, y, yaw, walk = 0;
      if (p.g) { x = p.x; z = p.z; yaw = p.yawS + Math.sin(t * .3 + p.ph * 9) * .07;
        if (p.mode === 'down') { const k = clamp((tau - p.tS) * p.v / p.dist), kk = k * k * (3 - 2 * k), wk = ss(0, .06, k) * (1 - ss(.94, 1, k));
          x = lerp(p.x, p.P1.x, kk); z = lerp(p.z, p.P1.z, kk); yaw = angL(yaw, p.yawW, wk); walk = wk; }
        y = groundAt(x, z);
        const sw = walk * Math.sin(t * 4.8 + p.ph * 6.283) * .03, bob = walk * Math.abs(Math.sin(t * 4.8 + p.ph * 6.283)) * .02;
        m4.compose(V(x, y + bob, z), q4.setFromEuler(e4.set(p.lean - walk * .04, yaw, sw, 'YXZ')), p.sv); BI[p.kind].setMatrixAt(p.jv, m4); HI[p.kind].setMatrixAt(p.jv, m4); continue; }
      const S = p.S, s = p.s0 + p.v * tau, sE = p.sB ?? S.L, pf = p.pf ?? STEPV;
      if (s <= sE || !p.slot) { const o = streamAt(S, Math.min(s, S.L), p.lane); x = o.x; z = o.z; yaw = Math.atan2(-o.dx, -o.dz) + Math.sin(t * .7 + p.ph * 9) * .06; walk = 1; }
      else { arrived++; const d = Math.min((s - sE) * pf, p.dist), k = p.dist > 1e-3 ? d / p.dist : 1;
        const o = along(p, d); x = o.x; z = o.z; let yw = p.yawS;
        if (p.dist > .05) { const a = along(p, Math.min(p.dist, d + .35)), ax = a.x, az = a.z, b = along(p, Math.max(0, d - .35)); yw = Math.atan2(-(ax - b.x), -(az - b.z)); }   // facing along the way, turning smoothly at its corners
        const tS = (p.tA ?? p.tE) + p.dist / (p.v * pf);
        yaw = angL(yw, p.yawS, ss(tS - .2, tS + 1.2, tau)) + Math.sin(t * .3 + p.ph * 9) * .07; walk = 1 - ss(.82, 1, k);
        if (p.water && tau > p.tR) rip(p.rp.x, p.rp.z, T.c2 + p.tR, .7, .65 + .2 * hsh(p.i, 47), 2.6, .25, p.i % 7); }
      y = groundAt(x, z); if (y < YW - .3) BODS.push([x, z, .26]);
      const sw = walk * Math.sin(t * 5.6 * (p.v / 1.3) + p.ph * 6.283) * .035, bob = walk * Math.abs(Math.sin(t * 5.6 * (p.v / 1.3) + p.ph * 6.283)) * .025;
      m4.compose(V(x, y + bob, z), q4.setFromEuler(e4.set(p.lean - walk * .05, yaw, sw, 'YXZ')), p.sv); BI[p.kind].setMatrixAt(p.jv, m4); HI[p.kind].setMatrixAt(p.jv, m4); }
    setBaptism(t, T);
    const ru = waterU.uRip.value, rb = waterU.uRipB.value; ru.forEach(v => v.set(0, 0, -99, 0)); RIPS.sort((a, b) => b[2] - a[2]);
    for (let i = 0, n = 0; i < RIPS.length && n < NRIP; i++) { const R0 = RIPS[i]; if (t - R0[2] > R0[5]) continue; ru[n].set(R0[0], -R0[1], R0[2], R0[3]); rb[n++].set(R0[4], R0[5], R0[6], R0[7]); }
    const bo = waterU.uBod.value; bo.forEach((v, i) => i < BODS.length ? v.set(BODS[i][0], -BODS[i][1], BODS[i][2]) : v.set(0, 0, 0));
    for (const m of [...BI, ...HI]) m.instanceMatrix.needsUpdate = true; ARR = arrived; }


  // 10-3 test: the drone's street (STR[1], toward the lens) walked by men — the same rig as the square's men in P1/P3 (tied head cloth, broad
  // level shoulders, dark backlit robes with a gold rim), not the first draft's pegs: the drone passes them at 3–25 m. A lane is kept clear
  // under the lens (|lane| ≥ 0.8 m), so they slide past on both sides and nobody passes directly beneath it.
  // t7 (점검 MAJOR 9.5–13: one doll cloned, NPCs marching): men, women in veils, children by a mother's side; each his own height, build,
  // cloth tone (dark earth colours), stride, pace and heading; people come in knots along a flowing stream with open gaps — most walk
  // down to the pool, some stand talking in a ring by the walls, a few come back up against the stream. Backlit: the nearer, the darker.
  const dVeils = ['#8a7a62', '#6a5a48', '#7c6a54', '#4a4a52', '#6a4434', '#9a8a70', '#3a4252'].map((c, i) => patch(K.std(new THREE.Color(c).multiplyScalar(.3), { roughness: .95, side: THREE.DoubleSide }), 'dv' + i, { rim: .25 }));
  const dRobe2 = robeCols.map((c, i) => patch(K.std(new THREE.Color(c).multiplyScalar(.58), { roughness: .95, side: THREE.DoubleSide }), 'dr3' + i, { rim: .08 }));
  const dRobesAll = dRobes.concat(dRobe2);
  function droneWoman(r) { const p = P.robeMan({ mat: dRobesAll[(r() * dRobesAll.length) | 0], cloth: dVeils[(r() * dVeils.length) | 0], face: faceM, h: 1.52 + r() * .14, head: 'veil', broad: .86 + r() * .08 }), U = p.userData;
    dressMan(p, { hem: 1, flare: .97 }); U.legs.forEach(L => { L.shin.material = legM; L.foot.material = legM; }); U.lean = (r() - .5) * .08; U.ph = r(); return p; }
  function droneChild(r) { const p = P.robeMan({ mat: dRobesAll[(r() * dRobesAll.length) | 0], cloth: dCloths[(r() * dCloths.length) | 0], face: faceM, h: 1.0 + r() * .3, head: 'cloth', child: true, broad: .9 }), U = p.userData;
    dressMan(p, { hem: .9, flare: .92 }); U.legs.forEach(L => { L.shin.material = legM; L.foot.material = legM; }); U.lean = (r() - .5) * .06; U.ph = r(); U.child = true; return p; }
  const droneMen = []; { const r = rng(5153), CAP = 330;   // t8 (관리자 #115: 3000 — the street packed): 160 → 330
    // the stream's density along the street (0 = a gap) and its sideways centre (it wanders between the walls)
    const dens = e => clamp(.45 + .8 * (Math.sin(e * .21 + 1.3) * .5 + .5) * (Math.sin(e * .093 + 4.1) * .5 + .5) * 1.6 - (Math.sin(e * .41) > .82 ? .6 : 0)), mid = e => Math.sin(e * .07 + .5) * 1.4;
    const add = (p, e, l, mode, extra = {}) => { Object.assign(p.userData, { e0: e, lane: l, mode, t0: -r() * 1.3, T: .9 + r() * .22, L: .56 + r() * .12, dev: (r() - .5) * .34, hy: (r() - .5) * .7 }, extra); G.pool.add(p); droneMen.push(p); };
    const free = (e, l, d = .6) => Math.abs(l) >= .8 && Math.abs(l) < 5.2 && !droneMen.some(q => Math.hypot(q.userData.e0 - e, q.userData.lane - l) < d);
    for (let g = 0; g < 7000 && droneMen.length < CAP; g++) { const e0 = 1 + r() * 74; if (r() > dens(e0)) continue; const kind = r();
      if (kind < .14) {   // a ring of 2–4 standing and talking near a wall
        const sd = r() < .5 ? -1 : 1, lc = sd * (3.2 + r() * 1.4), n = 2 + Math.floor(r() * 3);
        for (let k = 0; k < n && droneMen.length < CAP; k++) { const a = k / n * 6.283 + r() * .5, e = e0 + Math.cos(a) * .55, l = lc + Math.sin(a) * .5; if (!free(e, l, .5)) continue;
          const p = r() < .65 ? droneMan(r) : droneWoman(r); add(p, e, l, 'stand', { face: Math.atan2(-(l - lc), -(e - e0)) }); } }
      else if (kind < .22) {   // one or two coming back up against the stream
        const l = mid(e0) + (r() < .5 ? -1 : 1) * (1.4 + r() * 2.2); for (let k = 0; k < 1 + (r() < .4 ? 1 : 0); k++) { const e = e0 + k * .3, l2 = l + k * .55; if (free(e, l2)) add(r() < .6 ? droneMan(r) : droneWoman(r), e, l2, 'up'); } }
      else {   // a knot walking down: 1–6, a family now and then (a woman, a child at her side)
        const n = 1 + Math.floor(Math.pow(r(), 1.5) * 6), lc = mid(e0) + (r() - .5) * 5.6, fam = r() < .22;
        for (let k = 0, tr = 0; k < n && tr < 20 && droneMen.length < CAP; tr++) { const e = e0 + (k ? (r() - .5) * (1 + n * .35) : 0), l = lc + (k ? (r() - .5) * (.9 + n * .25) : 0);
          if (!free(e, l, .55 + r() * .2)) continue; const p = fam && k === 1 ? droneChild(r) : fam && k === 0 ? droneWoman(r) : r() < .68 ? droneMan(r) : droneWoman(r); add(p, e, l, 'down'); k++; } } }
    // a knot keeps one pace (people walking together), with a little of each one's own
    for (const p of droneMen) { const U = p.userData; if (U.mode !== 'down') continue; const pace = .9 + hsh(Math.floor(U.e0 / 2.5), 31) * .24;   /* t8: pressing on, 1.1–1.5 m/s */ U.T = lerp(U.T, pace, .7); } }

  // ================================================================ poses (s1, p3)
  // t7 (점검 MINOR: the raised hand read as a hand on the brow): both arms open wide to the crowd below, palms out, hands below the
  // head and well out from it at chest–shoulder height; they open on 「일어나」 and move a little forward with the words
  function posePeter(t, T) { const U = PT.userData, s = U.s, id = P.idle(t, .17, { s }), bowK = 1 - ss(T.bow[0], T.bow[1], t), armK = ss(T.arm[0], T.arm[1], t), fwd = ss(T.fwd[0], T.fwd[1], t);
    const em = T.emph ? Math.sin(Math.PI * clamp((t - T.emph[0]) / (T.emph[1] - T.emph[0]))) : 0, ks = s / 1.017;   // t8: a second, higher reach as he speaks on; targets follow his new size
    const br = Math.sin(t * 1.1) * .025, tgR = V(.66 + .04 * fwd + .04 * em, 1.34 + .05 * fwd + br + .2 * em, -.22 - .12 * fwd - .06 * em).multiplyScalar(ks), tgL = V(-.62 - .03 * fwd - .03 * em, 1.28 + .04 * fwd - br + .1 * em, -.24 - .1 * fwd - .04 * em).multiplyScalar(ks);
    P.pose(PT, { ...id, lean: -.3 * bowK + .02 - .03 * fwd - .03 * em, head: [-.34 * bowK + .08 * (1 - bowK) - .08 * em, id.head[1] * .5], swing: [id.swing[0] - .1 * bowK, id.swing[1]], hands: [tgL, tgR], handsW: [armK * .96, armK] }); }
  function poseCrowd(t, near = false) { for (const p of near ? crowdNear : crowd) { const U = p.userData, id = P.idle(t, U.ph, { s: U.s }), s = U.s;
      const hands = U.gest === 0 ? [null, V(.3 * s, 1.62 * s + .03 * Math.sin(t * 1.3 + U.ph * 6), -.3 * s)] : U.gest === 1 ? [V(-.12 * s, 1.08 * s, -.22 * s), V(.12 * s, 1.08 * s, -.22 * s)] : null;   // a hand raised toward him · hands clasped
      P.pose(p, { ...id, lean: (id.lean || 0) + (U.lean || 0), side: id.side + (U.side || 0), head: [(U.child ? .3 : .12) + id.head[0], id.head[1] + (U.hy || 0) * (.6 + .4 * Math.sin(t * .23 + U.ph * 9))], hands: hands || undefined }); } }
  function poseLower(t, T) { for (const p of lower) { const U = p.userData;
      const tPass = T.fr0 + (U.z0 + 72) / 30, k = ss(tPass - .1, tPass + .9, t);
      if (U.kind === 'walk') { const o = { T: .96 + hsh(U.z0, 3) * .08, L: .62 + hsh(U.z0, 4) * .05 }, w = P.walk(p, t, T.t0 + U.t0 - 2, o); const d0 = P.walk(p, T.t0, T.t0 + U.t0 - 2, o).dist; const z = U.z0 - (w.dist - d0);
        p.position.set(p.position.x, Math.max(gY(z) - .06, RISE * Math.max(0, ZS0 - z) / RUN - RISE * .5), z); P.pose(p, { ...w, head: [.12 * k, 0] }); }
      else { const id = P.idle(t, U.ph, { s: U.s }), turn = Math.atan2(Math.sin(0 - p.rotation.y), Math.cos(0 - p.rotation.y)); P.pose(p, { ...id, twist: id.twist + turn * .25 * k, head: [.16 * k, turn * .45 * k] }); } } }

  // ================================================================ the shots
  const setCam = (p, l, fov) => { cam.position.copy(p); cam.lookAt(l); if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); } };
  const _c1 = new THREE.Color(), _c2 = new THREE.Color();
  const mixC = (out, a, ka, b, kb, f) => out.copy(_c1.set(a).multiplyScalar(ka)).lerp(_c2.set(b).multiplyScalar(kb), f);
  function streetLight(warm, sunK) {   // warm: 0 cool shadow → 1 warm morning;  sunK: the sun out of the cloud
    const a = film.atmos; mixC(a.color, '#7e8aa4', .5, '#d0a274', .62, warm); mixC(a.colorUp, '#7a88a6', .5, '#b4aca4', .56, warm); a.density = lerp(.0034, .0026, warm); a.falloff = .03; a.base = 0; a.start = 2; a.scatter = 1; a.anisotropy = .8; a.phaseMix = .85; a.max = 2000;
    mixC(hemi.color, '#8c9cc4', 1, '#c4bcaa', 1, warm); mixC(hemi.groundColor, '#4a4440', 1, '#7a5e42', 1, warm); hemi.intensity = lerp(.5, .46, warm);
    sunL.color.set('#ffd7a2'); sunL.intensity = 3.3;
    mixC(SK.top.value, '#4a628c', .6, '#56739f', .62, warm); mixC(SK.mid.value, '#98a0b0', .8, '#d2ae8a', .95, warm); mixC(SK.horizon.value, '#c0b0a0', 1.1, '#ffd39a', 1.6, warm);
    SK.sunColor.value.set('#fff1d4').multiplyScalar(18 * sunK); SK.sunGlow.value.set('#ffc583').multiplyScalar(lerp(.35, 1.6, sunK)); SK.clouds.value = .3;
    mixC(SK.cloudColor.value, '#c8c4c4', .9, '#ffe2c0', 1.1, warm); mixC(SK.cloudShade.value, '#6c6c7c', .7, '#a48a84', .7, warm);
    sunLamp.power = 900 * sunK; const L = film.look; L.exposure = lerp(.9, 1.0, warm); L.saturation = lerp(.86, 1.05, warm); doorLamps.forEach(d => d.power = 0);   /* t2: their warm pools on the walls had no source in frame */ mixC(L.shadowTint, '#c4cce8', 1, '#d6d2e6', 1, warm); mixC(L.highTint, '#e8ecf4', 1, '#fff0d8', 1, warm); L.contrast = 1.05; L.vignette = .3; }
  // P1 (= s1 of fix 1/2, kept): the wind of light down the street
  function s1(t, T) { houseShadows(true); for (const p of crowdNear) p.visible = false; fgMan.visible = false; for (const p of fringe) p.visible = false; FAR.visible = true; G.street.visible = true; G.pool.visible = false; sky.mesh.visible = true; crowdLayer(0); LU.uGold.value = 0; for (const p of lower) p.visible = true; SK.sunDir.value.copy(SUN1); shadowAt(V(0, 3, -24), 62, SUN1);
    const u = (t - T.t0) / (T.c1 - T.t0), sunK = 1, zF = -72 + 30 * (t - T.fr0);   // fix 1: slower, wider (no wall lighting in two frames)
    const warm = lerp(.3, .85, u); streetLight(warm, sunK); LU.uRimC.value.set('#ffc078').multiplyScalar(1.6);
    LU.uFront.value = zF; LU.uShade.value = .38; LU.uEdgeK.value = 0; LU.uEdgeW.value = 6;   // fix 2: no +60 flash on the near wall LU.uEdgeC.value.set('#ffd8a0');
    frontLamp.pos.set(0, gY(Math.min(zF, 20)) + 3.2, zF); frontLamp.power = 7 * sunK * ss(-60, -30, zF) * (1 - ss(-12, 6, zF)); frontLamp.size = 8;
    const cz = lerp(15.5, 12.1, u), c = V(lerp(1.2, 1.0, u), gY(cz) + lerp(3.3, 3.45, u), cz), l = V(-3.2, gY(-40) + 1.2, -40);
    setCam(c, l, FOV); film.dofCfg.focus = 13; film.dofCfg.aperture = .45; film.dofCfg.maxCoc = 14;
    posePeter(t, T); poseCrowd(t); poseLower(t, T); setMotes(t, 's1', zF, 1.0, 4.5); motes.visible = true; }
  // P3 (10-3 test: lengthened to the whole second piece of N170): Peter far up the steps, small and upright, a backlit silhouette against
  // the bright sky; below him the square's men, seen from behind as backlit silhouettes with a rim, their long shadows coming toward the lens
  // from their own feet (shadow-has-caster, 2026-11-28: the invisible casters of test A removed). Telephoto from the foot of the steps, crane up with inertia; in the last
  // 0.6 s the camera pushes forward over the crowd's shadows toward the sun, accelerating to the drone's 7 m/s (same heading, same backlight).
  // t7 (관리자 #113): no push into the crowd any more — one steady crane up and a little back, high over every head, to the clean cut
  const P3C = (t, T) => { const u = clamp((t - T.p3) / (T.c2 - T.p3)), e = u * u * .45 + u * .55, c = V(lerp(.9, 1.05, e), lerp(1.8, 5.4, e), 34 + 1.6 * e), fov = vert ? 19 : 12;
    const dir = V(PETER.x + 1.25, PLAT - 2.3 + lerp(0, 2.5, e), PETER.z).sub(c).normalize();
    return { c, l: c.clone().add(dir), fov }; };
  let SUNP3 = null;
  function p3(t, T) { FAR.visible = false; G.street.visible = true; G.pool.visible = false; sky.mesh.visible = true; LU.uGold.value = 0; for (const p of lower) p.visible = false;
    if (!SUNP3) { const q = P3C((T.p3 + T.c2) / 2, T); setCam(q.c, q.l, q.fov); cam.updateMatrixWorld(); const d = V(230 / W * 2 - 1, 1 - 520 / H * 2, .5).unproject(cam).sub(cam.position).normalize(); SUNP3 = d; }   // the sun placed where the plan wants it (x 230, y 520), up-left of him
    houseShadows(false);
    crowdLayer(0);   // the square's men are SEEN: backlit silhouettes before small Peter, each on his own shadow (shadow-has-caster)
    SK.sunDir.value.copy(SUNP3); { const az = Math.atan2(SUNP3.x, -SUNP3.z), el = 14 * D2R; P3L.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); } shadowAt(V(0, 3, -16), 46, P3L);
    const grow = ss(T.p3, T.c2, t); streetLight(1, 1); sunL.intensity = 4.2; film.atmos.density = .0012; hemi.intensity = .3; film.look.exposure = lerp(.78, .84, grow); LU.uRimC.value.set('#ffc078').multiplyScalar(1.8);
    SK.horizon.value.set('#f6e2b8').multiplyScalar(1.45); SK.mid.value.set('#f0d6a8').multiplyScalar(1.05);   // a little cooler than P4's gold (time passes before 「그날」)
    const zE = lerp(-50, 30, clamp((t - T.sweep[0]) / (T.sweep[1] - T.sweep[0]))), ek = ss(T.sweep[0], T.sweep[0] + .5, t) * (1 - ss(T.sweep[1] - .5, T.sweep[1], t));
    LU.uFront.value = zE; LU.uShade.value = 1; LU.uEdgeK.value = .22 * ek; LU.uEdgeW.value = 4; LU.uEdgeC.value.set('#ffdcaa');
    frontLamp.pos.set(PETER.x + .4, PLAT + 2.6, PETER.z - 2.5); frontLamp.power = 8; frontLamp.size = 5;
    const q = P3C(t, T); setCam(q.c, q.l, q.fov); film.dofCfg.focus = q.c.distanceTo(PETER); film.dofCfg.aperture = .9; film.dofCfg.maxCoc = 18;
    for (const p of crowdNear) p.visible = true; fgMan.visible = false; for (const p of fringe) p.visible = true; for (const [i, p] of fringe.entries()) { const id = P.idle(t, .3 + i * .17, { s: p.userData.s }); P.pose(p, { ...id, head: [.1, (hsh(i, 21) - .5) * .7] }); }
    posePeter(t, T); poseCrowd(t); poseCrowd(t, true); setMotes(t, 'p3', zE, .5 * ek, 4); motes.visible = true; }
  // t8 'op' = P1 + P3 as ONE shot (점검 MAJOR 3.3 jump cut). 0–3.3 s: P1's framing and its wind of light down the street, the walkers
  // drawing away from the lens (1.3 m/s against its 1.03); the crowd (crowdNear + the square) and the sun are in the frame from the start.
  // Then the lens speeds up the street (≤ 2.6 m/s), rises 3.3 → 5.4 m over the crowd (never above Peter's head: he stays against the sky)
  // and narrows 46° → 35°, so small Peter grows to 4–6 % of the frame's height while he opens his arms. P1's light eases into P3's.
  // #285 (관리자 2026-12-13 17:51 "카메라도 거의 멈추고 … 갑작스런 느낌"): the table ended at u = 9.6 — the lens running at 2.6 m/s up the
  //   street stopped dead in one frame (1071.8 s) and the rest of the shot (to 「그날」, u ≈ 23) stood still under the Acts 2 verse. Now it
  //   brakes over 8.6 → 13.5 s to a slow push (0.4 m/s) that runs on to the cut (≈ 9 m more over 50 m to Peter; he grows ≈ 20 %), and the
  //   lens narrows a little more (fov −3° from u 7.5 to the cut) — the shot keeps breathing through the verse instead of freezing.
  const OPV = u => 1.03 + 1.6 * ss(2.8, 6.2, u) - (2.63 - .4) * ss(8.6, 13.5, u), OPU = 30, OPN = 1500, OPH = OPU / OPN, OPZ = [15.5];
  for (let i = 1; i <= OPN; i++) OPZ.push(OPZ[i - 1] - OPH * OPV((i - .5) * OPH));   // z(u) = 15.5 − ∫ v (a fixed table: a pure function of t)
  const opZ = u => { const f = clamp(u, 0, OPU) / OPH, i = Math.min(OPN - 1, Math.floor(f)); return lerp(OPZ[i], OPZ[i + 1], f - i); };
  const OPL1 = V(-3.2, gY(-40) + 1.2, -40), OPL3 = V(PETER.x + .5, PLAT - .9, PETER.z);
  const opCam = (t, T) => { const u = t - T.t0, c = V(lerp(1.2, .9, clamp(u / 9)), 3.3 + .045 * u + 1.7 * ss(2.6, 8.8, u), opZ(u)), fov = 46 - 11 * eio(u / 7.5) - 3 * ss(7.5, Math.max(8.5, T.cut - T.t0), u);
    const l = OPL1.clone().lerp(OPL3, ss(2.2, 7.6, u)); return { c, l, fov }; };
  let SUNOP = null; const SUNOPL = V();
  function op(t, T) { const u = t - T.t0; FAR.visible = false; G.street.visible = true; G.pool.visible = false; sky.mesh.visible = true; LU.uGold.value = 0; houseShadows(true); crowdLayer(0);
    for (const p of lower) p.visible = true; for (const p of crowdNear) p.visible = true; fgMan.visible = false; for (const p of fringe) p.visible = false;
    if (!SUNOP) { const q = opCam(T.cut - 1e-3, T); setCam(q.c, q.l, q.fov); cam.updateMatrixWorld(); SUNOP = V(.27 * 2 - 1, 1 - .3 * 2, .5).unproject(cam).sub(cam.position).normalize();   // up-left of him at the end of the shot
      const az = Math.atan2(SUNOP.x, -SUNOP.z), el = 14 * D2R; SUNOPL.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); }
    SK.sunDir.value.copy(SUNOP); shadowAt(V(0, 3, -20), 58, SUNOPL);
    const k = ss(2.6, 5.0, u), grow = ss(T.p3, T.c2, t), zF = -72 + 30 * (t - T.fr0);
    streetLight(lerp(lerp(.3, .85, clamp(u / 3.3)), 1, k), 1);
    sunL.intensity = lerp(3.3, 4.2, k); film.atmos.density = lerp(film.atmos.density, .0012, k); hemi.intensity = lerp(hemi.intensity, .3, k);
    film.look.exposure = lerp(film.look.exposure, lerp(.78, .84, grow), k); LU.uRimC.value.set('#ffc078').multiplyScalar(lerp(1.6, 1.8, k));
    SK.horizon.value.lerp(_c1.set('#f6e2b8').multiplyScalar(1.45), k); SK.mid.value.lerp(_c2.set('#f0d6a8').multiplyScalar(1.05), k);
    // the front of light (P1) has passed the lens by 3.1 s; from 3.5 s the second band (P3's sweep) runs from him over the crowd
    const sw = u >= 3.5, zE = lerp(-50, 30, clamp((t - T.sweep[0]) / (T.sweep[1] - T.sweep[0]))), ek = ss(T.sweep[0], T.sweep[0] + .5, t) * (1 - ss(T.sweep[1] - .5, T.sweep[1], t));
    LU.uFront.value = sw ? zE : zF; LU.uShade.value = lerp(.38, 1, ss(2.9, 3.4, u)); LU.uEdgeK.value = sw ? .22 * ek : 0; LU.uEdgeW.value = sw ? 4 : 6; LU.uEdgeC.value.set(sw ? '#ffdcaa' : '#ffd8a0');
    if (u < 2.8) { frontLamp.pos.set(0, gY(Math.min(zF, 20)) + 3.2, zF); frontLamp.power = 7 * ss(-60, -30, zF) * (1 - ss(-12, 6, zF)); frontLamp.size = 8; }
    else { frontLamp.pos.set(PETER.x + .4, PLAT + 2.6, PETER.z - 2.5); frontLamp.power = 8 * ss(2.8, 4.0, u); frontLamp.size = 5; }
    const q = opCam(t, T); setCam(q.c, q.l, q.fov); film.dofCfg.focus = lerp(13, q.c.distanceTo(PETER), k); film.dofCfg.aperture = lerp(.45, .9, k); film.dofCfg.maxCoc = lerp(14, 18, k);
    posePeter(t, T); poseCrowd(t); poseCrowd(t, true); poseLower(t, T); setMotes(t, 's1', sw ? 1e4 : zF, 1.0, 4.5); motes.visible = true; }
  // P4: the drone. skim (≈ 5 m, 35° down, 7 m/s along STR[1] toward the pool and the sun) → rise on 「사람을 취하리라던」 (2 s, smoothstep: peak
  // ≈ 39 m/s up, curving from the street's axis onto the first draft's) → land on the first-draft framing (38392d88 s3: pitch 52°, D ≈ 70, fov 36)
  // at 「말씀대로」, then a pure crane up (the horizontal distance held, the pitch 52° → 54.5°) with a 4° orbit to the end — no stop, no roll.
  const toW = v => v.clone().applyAxisAngle(V(0, 1, 0), PSI);
  const SMW = toW(mouth(STR[1])).add(PO), SDW = toW(dirOut(STR[1])), TG4 = PO.clone().add(V(0, -1.2, 4)), LR4 = HAZE ? 50 : 70 * Math.cos(52 * D2R), V4 = 4.5,   /* t8 (점검 MINOR 12.7: the near walkers smeared black): 7 → 4.5 m/s */ H4 = 7, PIT4 = HAZE ? 15 : 35, FOV4 = vert ? (HAZE ? 54 : 62) : 44;   // (나): a low look along the street into the sun
  const E_END = (() => { let lo = 0, hi = 150; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, p = SMW.clone().addScaledVector(SDW, m); if (Math.hypot(p.x - TG4.x, p.z - TG4.z) < LR4) lo = m; else hi = m; } return lo; })();
  // t7 (점검 MAJOR 13–15.75: a city-builder game from straight above): the landing comes down to a lower, longer look (52° → 31°) into the
  // backlit haze — the far city fades in the air, walls toward the lens in shadow, every figure stands on its long shadow
  const PITL = 34, FOVL = 38;   // t8: the (가) landing angle in the (나) light (the pool and its people read; less of the far roofs)
  // (나): the sun ahead of the lens and a little left, low (11°), so it stands just above the frame — every figure against it.
  // 관리자 #114 승인 (2026-12-03): the council lock (sun 15°) gives way to 11° for this drone shot only (P4); the opening shot keeps its own sun
  const SUNH = (() => { const h = SDW.clone().negate().applyAxisAngle(V(0, 1, 0), 8 * D2R); h.y = 0; h.normalize(); const el = 11 * D2R; return V(h.x * Math.cos(el), Math.sin(el), h.z * Math.cos(el)); })(), SUNP = HAZE ? SUNH : SUN3;
  const angDir = (yaw, pit) => V(Math.sin(yaw) * Math.cos(pit), -Math.sin(pit), Math.cos(yaw) * Math.cos(pit));
  const sst = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };   // t9: smootherstep (no jolt of acceleration at either end)
  function P4C(t, T) { const [r0, r1] = T.rise, R = r1 - r0, eR0 = E_END + V4 * R / 2;
    const tau = clamp(t - r0, 0, R), e = t < r0 ? eR0 + V4 * (r0 - t) : eR0 - V4 * (tau - tau * tau / (2 * R));   // 4.5 m/s, easing to 0 over the rise
    const S = SMW.clone().addScaledVector(SDW, e); S.y = H4;
    const uL = (t - T.land) / (T.end - T.land), pitL = (PITL + 2.5 * uL) * D2R, yawL = 4 * uL * D2R, DL = LR4 / Math.cos(pitL);   // crane up + orbit (linear: no start/stop)
    const L = TG4.clone().add(V(Math.sin(yawL) * Math.cos(pitL) * DL, Math.sin(pitL) * DL, Math.cos(yawL) * Math.cos(pitL) * DL));
    const k = sst(r0, r1, t), kd = sst(r0 + .3, r1 + .2, t), c = S.clone().lerp(L, k);   // t9: the tilt follows the climb a little behind
    const yS = Math.atan2(-SDW.x, -SDW.z), dL = TG4.clone().sub(L).normalize(), yLk = Math.atan2(dL.x, dL.z), pLk = Math.asin(-dL.y);
    const dy = Math.atan2(Math.sin(yLk - yS), Math.cos(yLk - yS)), dir = angDir(yS + dy * kd, lerp(PIT4 * D2R, pLk, kd));
    return { c, l: c.clone().add(dir), fov: lerp(FOV4, vert ? FOVL : 26, k), k, S, L }; }
  // the shadow map follows the lens (texel-snapped in light space: no crawl on the shadow edges)
  function shadowSnap(c, half, dir) { const f = dir.clone().normalize(), r = V().crossVectors(V(0, 1, 0), f).normalize(), u = V().crossVectors(f, r), tx = 2 * half / 4096;
    const a = c.dot(r), b = c.dot(u); shadowAt(c.clone().addScaledVector(r, Math.round(a / tx) * tx - a).addScaledVector(u, Math.round(b / tx) * tx - b), half, f); }
  function p4(t, T) { G.street.visible = false; G.pool.visible = true; sky.mesh.visible = true; SK.sunDir.value.copy(SUNP); LU.uGold.value = 0;
    const q = P4C(t, T), k = q.k, warm = ss(T.c2, T.end, t);
    { const ahead = q.S.clone().addScaledVector(SDW, -16); ahead.y = 0; shadowSnap(ahead.lerp(PO, k), lerp(30, HAZE ? 80 : 58, k), SUNP); }
    // the first draft's light (38392d88 s3), unchanged but for the locked sun
    const a = film.atmos; a.color.set('#d8a878').multiplyScalar(lerp(.64, .78, k)); a.colorUp.set('#d8c0a0').multiplyScalar(lerp(.58, .74, k)); a.density = lerp(.0026, .0068, k); a.falloff = lerp(.012, .03, k); a.base = 0; a.start = lerp(30, 12, k); a.scatter = .8; a.anisotropy = .7; a.phaseMix = .8; a.max = 2000;
    hemi.color.set('#a8b0c4'); hemi.groundColor.set('#6a5038'); hemi.intensity = lerp(.62, .3, k); sunL.color.set('#ffd29a'); sunL.intensity = lerp(4.2, 4.6, warm);   // skim: more sky fill on the backlit sides (mean 52 → ~75)
    SK.sunColor.value.set('#fff1d4').multiplyScalar(18); SK.sunGlow.value.set('#ffc583').multiplyScalar(1.4); sunLamp.power = 0; frontLamp.power = 0; doorLamps.forEach(d => d.power = 0);
    LU.uRimC.value.set('#ffc078').multiplyScalar(lerp(1.0, 1.4, k)); LU.uFront.value = 1e4; LU.uShade.value = 1; LU.uEdgeK.value = 0; waterU.uWarm.value = .25 + .55 * warm; waterU.uRefl.value = HAZE ? 1 : 0;   // the thin gold rim, stronger while the figures are near
    const L = film.look; L.exposure = lerp(1.1, 1.22, warm) * lerp(1.9, 1.14, k); L.saturation = 1.06; L.contrast = 1.1; L.shadowTint.set('#d4d0e4'); L.highTint.set('#fff2dc'); L.vignette = .3;   // skim: +90 % exposure, the aerial +14 % (t4: the crowd massed on the near side darkened the frame) (t2: +38 → +90 with the sun moved to the side), eased out over the rise
    setCam(q.c, q.l, q.fov); film.dofCfg.focus = lerp(14, q.c.distanceTo(PO), k); film.dofCfg.aperture = lerp(.35, .12, k); film.dofCfg.maxCoc = 8;
    if (HAZE) hazeLight(t, T, q, k, warm);
    setCrowd3(t, T); poseDroneMen(t, T); motes.visible = false; }
  // (나) the light: thick warm air low over the city (height fog + the drifting layer), the sun's glow in it, almost no sky fill —
  // people and walls toward the lens become dark shapes, edged where the light comes past them
  function hazeLight(t, T, q, k, warm) { const a = film.atmos; a.color.set('#f0c890').multiplyScalar(1.05); a.colorUp.set('#f4dcb4').multiplyScalar(1.0); a.density = lerp(.012, .0085, k); a.falloff = lerp(.07, .035, k);   /* t8 (점검 MINOR 9–12.5: low contrast, read as a still): less air between the lens and the near figures */ a.start = lerp(2, 52, k);   /* t9 (관리자 #117: the pool lay under the haze): the air thickens only beyond ≈ 52 m of the lens — the pool and its ring clear, the city beyond still in the haze */ a.scatter = 1.2; a.anisotropy = .85; a.phaseMix = .9; a.max = 6000;
    film.cloud = HCLOUD; HCLOUD.density = lerp(.026, .003, k); HCLOUD.top = lerp(4.5, 3.2, k); sunLamp.power = 1400; hemi.intensity = .14; sunL.intensity = 5.2; LU.uRimC.value.set('#ffc078').multiplyScalar(lerp(2.7, 2.1, k));   // t8: the haze layer thins as the lens rises — the pool and the streams must read
    SK.horizon.value.set('#ffe2b0').multiplyScalar(1.9); SK.mid.value.set('#f6d4a0').multiplyScalar(1.3); SK.sunGlow.value.set('#ffc583').multiplyScalar(2.4);
    const L = film.look; L.exposure = lerp(1.05, 1.0, k); L.contrast = lerp(1.26, 1.2, k); L.saturation = .96; L.vignette = .36; film.dofCfg.aperture = lerp(.25, .1, k); }
  function poseDroneMen(t, T) { const side = V(SDW.z, 0, -SDW.x);
    for (const p of droneMen) { const U = p.userData;
      if (U.mode === 'stand') { const id = P.idle(t, U.ph, { s: U.s }), dir = SDW.clone().multiplyScalar(-Math.cos(U.face)).addScaledVector(side, Math.sin(U.face));
        p.position.copy(SMW).addScaledVector(SDW, U.e0).addScaledVector(side, U.lane); p.position.y = 0; p.rotation.y = yawTo(dir);
        const talk = Math.sin(t * 1.7 + U.ph * 9) > .55 ? 1 : 0, hand = V(.18 * U.s, (1.18 + .06 * Math.sin(t * 3 + U.ph * 5)) * U.s, -.34 * U.s);   // one talks with his hand now and then
        P.pose(p, { ...id, lean: (id.lean || 0) + (U.lean || 0), head: [.08, id.head[1] + U.hy * .4], hands: [null, hand], handsW: [0, talk * .9] }); continue; }
      const o = { T: U.T, L: U.L }, w = P.walk(p, t, T.c2 + U.t0 - 2, o), d0 = P.walk(p, T.c2, T.c2 + U.t0 - 2, o).dist, D = w.dist - d0, sg = U.mode === 'up' ? -1 : 1;
      const dir = SDW.clone().multiplyScalar(-sg * Math.cos(U.dev)).addScaledVector(side, Math.sin(U.dev));
      p.position.copy(SMW).addScaledVector(SDW, U.e0 - sg * D * Math.cos(U.dev)).addScaledVector(side, U.lane + D * Math.sin(U.dev)); p.position.y = 0; p.rotation.y = yawTo(dir);
      P.pose(p, { ...w, lean: (w.lean || 0) + (U.lean || 0), head: [U.child ? .2 : .06, U.hy * .5 * Math.sin(t * .4 + U.ph * 7)] }); } }
  const STAGE = { s1, p3, op, p4 };
  const tmpV = V();
  function render(name, t, T) { film.cloud = null; LU.uT.value = t; waterU.uT.value = t; STAGE[name](t, T); cam.updateMatrixWorld();
    sunLamp.pos.copy(cam.position).addScaledVector(SK.sunDir.value, 600); LU.uSunV.value.copy(SK.sunDir.value).transformDirection(cam.matrixWorldInverse); film.render(t); }

  // ---------------------------------------------------------------- the lens, after the frame (lake-peter3d-b.js godRays/corona, copied)
  const gS = mkCanvas(W >> 2, H >> 2), gsx = gS.getContext('2d', { willReadFrequently: true }), gB = mkCanvas(W >> 2, H >> 2), gbx = gB.getContext('2d');
  function godRays(ctx, cx, cy, k) { const w = gS.width, h = gS.height; gsx.setTransform(1, 0, 0, 1, 0, 0); gsx.drawImage(ctx.canvas, 0, 0, w, h); const im = gsx.getImageData(0, 0, w, h), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = clamp((.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2] - 175) / 80); d[i] *= v; d[i + 1] *= v; d[i + 2] *= v; } gsx.putImageData(im, 0, 0);
    gbx.setTransform(1, 0, 0, 1, 0, 0); gbx.globalAlpha = 1; gbx.globalCompositeOperation = 'source-over'; gbx.fillStyle = '#000'; gbx.fillRect(0, 0, w, h); gbx.globalCompositeOperation = 'lighter'; const sx = cx / 4, sy = cy / 4;
    for (let i = 0; i < 24; i++) { const sc = 1 + i * .05; gbx.globalAlpha = Math.pow(.9, i) * .15; gbx.setTransform(sc, 0, 0, sc, sx * (1 - sc), sy * (1 - sc)); gbx.drawImage(gS, 0, 0); } gbx.setTransform(1, 0, 0, 1, 0, 0); gbx.globalAlpha = 1; gbx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = k; ctx.imageSmoothingEnabled = true; ctx.drawImage(gB, 0, 0, W, H); ctx.restore(); }
  function corona(ctx, x, y, I, k, rings2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [r, cA, cB, a] of rings2) { const R0 = r * k * (.8 + .2 * I), g = ctx.createRadialGradient(x, y, 0, x, y, R0); g.addColorStop(0, `rgba(${cA},${Math.min(1, a * I)})`); g.addColorStop(.3, `rgba(${cB},${Math.min(1, a * I * .45)})`); g.addColorStop(1, `rgba(${cB},0)`); ctx.fillStyle = g; ctx.fillRect(x - R0, y - R0, R0 * 2, R0 * 2); } ctx.restore(); }
  const SUN_RINGS = [[16, '255,255,252', '255,246,226', .9], [70, '255,244,214', '255,214,150', .55], [220, '255,214,160', '255,170,96', .24], [560, '255,190,130', '255,150,80', .1]];
  // where a sun direction falls on the screen (off-screen allowed, clamped to a ring round the frame)
  const sunScreen = d => { const v = d.clone().transformDirection(cam.matrixWorldInverse), f = 1 / Math.tan(cam.fov * D2R / 2), z = Math.max(.05, -v.z);
    return [clamp((v.x * f / cam.aspect / z + 1) / 2 * W, -W * .6, W * 1.6), clamp((1 - v.y * f / z) / 2 * H, -H * .5, H * 1.5)]; };
  const rayc = new THREE.Raycaster(), _rd = V();
  // t7: 25 rays over the sun's disc (was 5): a frond or a parapet edge crossing it dims the corona in 4 % steps, not 20 % (a visible pop at 8.03 s)
  const SUNOFF = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) SUNOFF.push([i * .006, j * .006]);
  function sunVis(sd0) { let v = 0; const P0 = cam.position, off = SUNOFF; const up = V(0, 1, 0), sd = sd0.clone(), rgt = V().crossVectors(sd, up).normalize(), u2 = V().crossVectors(rgt, sd);
    for (const [a, b] of off) { _rd.copy(sd).addScaledVector(rgt, a).addScaledVector(u2, b).normalize(); rayc.set(P0, _rd); rayc.far = 900; if (!rayc.intersectObjects(G.street.children, true).some(h => !h.object.isPoints)) v++; } return v / off.length; }
  const project = p => { tmpV.copy(p).project(cam); if (tmpV.z >= 1 || tmpV.z <= -1) return null; return [(tmpV.x + 1) / 2 * W, (1 - tmpV.y) / 2 * H]; };
  function blit(ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(film.canvas, 0, 0, W, H); ctx.restore(); }
  const shotAt = (t, T) => T.shots.find(s => t >= s[1] && t < s[2]) || (t < T.shots[0][1] ? T.shots[0] : T.shots[T.shots.length - 1]);
  // motion blur while the drone is fast: sub-frames over a 180° shutter, averaged (every sub-frame is a pure function of its own time)
  // t2: the sample count follows the image's own motion over the shutter (camera travel against the nearest ground, plus turning and zoom),
  // ≤ 2.5 px between sub-frames — the rise no longer shows stepped copies (it had 6 sub-frames for up to ~80 px of motion)
  const blurN = (nm, t, T) => { if (nm !== 'p4') return 1; const a = P4C(t - 1 / 120, T), b = P4C(t + 1 / 120, T), f = H / 2 / Math.tan(b.fov * D2R / 2);
    const da = a.l.clone().sub(a.c).normalize(), db = b.l.clone().sub(b.c).normalize(), px = f * (a.c.distanceTo(b.c) / Math.max(2, b.c.y * 1.1) + Math.acos(Math.min(1, da.dot(db)))) + H / 2 * Math.abs(a.fov - b.fov) / b.fov;
    return Math.max(1, Math.min(32, Math.ceil(px / 2.5))); };
  function draw(ctx, t, T) {
    const nm = shotAt(t, T)[0], n = blurN(nm, t, T);
    if (n === 1) { render(nm, t, T); blit(ctx); }
    else for (let i = 0; i < n; i++) { const ti = Math.max(T.cut, t + (i / (n - 1) - .5) / 60); render(nm, ti, T); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(film.canvas, 0, 0, W, H); ctx.restore(); }
    if (nm === 's1' || nm === 'p3') { const sd = nm === 's1' ? SUN1 : SUNP3, q = project(cam.position.clone().addScaledVector(sd, 1500));
      if (q && q[0] > -W * .4 && q[0] < W * 1.4) { const sunK = sunVis(sd), grow = nm === 'p3' ? ss(T.p3, T.c2, t) : 0;
        corona(ctx, q[0], q[1], sunK * (nm === 's1' ? .62 : .72 + .2 * grow), nm === 's1' ? .85 : 1.05, SUN_RINGS);
        godRays(ctx, q[0], q[1], sunK * (nm === 's1' ? .28 : .34 + .12 * grow)); } }
    if (nm === 'op') { const q = project(cam.position.clone().addScaledVector(SUNOP, 1500));   // t8: the one sun of the whole shot, in the frame from the start
      if (q && q[0] > -W * .4 && q[0] < W * 1.4) { const sunK = sunVis(SUNOP), k = ss(2.6, 5.0, t - T.t0), grow = ss(T.p3, T.c2, t);
        corona(ctx, q[0], q[1], sunK * lerp(.62, .72 + .2 * grow, k), lerp(.85, 1.05, k), SUN_RINGS); godRays(ctx, q[0], q[1], sunK * lerp(.28, .34 + .12 * grow, k)); } }
    if (nm === 'p4' && !HAZE) { // t7: the warm glow comes from the sun's side (it stands off the frame's upper left), growing after the landing
      const sp = sunScreen(SUN3), k = ss(T.land - 1, T.end, t), R0 = W * 1.25, lg = ctx.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], R0); lg.addColorStop(0, `rgba(255,214,150,${.3 * k + .1})`); lg.addColorStop(.45, `rgba(255,190,120,${.08 * k + .03})`); lg.addColorStop(1, 'rgba(255,170,100,0)');
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (nm === 'p4' && HAZE) { const sp = sunScreen(SUNH), k = ss(T.rise[0], T.rise[1], t);   // (나): the sun's corona and the shafts it throws between the figures
      corona(ctx, sp[0], sp[1], .95, 1.15, SUN_RINGS); godRays(ctx, sp[0], sp[1], lerp(.6, .5, k)); }
  }
  // the checks (no render): the camera + what is being emitted; the bone directions
  function probe(t, T) { const nm = shotAt(t, T)[0]; STAGE[nm](t, T); cam.updateMatrixWorld(); const d = V(); cam.getWorldDirection(d);
    let em = 0; if (nm !== 'p4') for (let i = 0; i < NMO; i++) em += moA[i] > .05 ? 1 : 0;
    const out = { shot: nm, p: cam.position.toArray(), d: d.toArray(), fov: cam.fov, emit: em, front: LU.uFront.value };
    if (nm === 'p4') { out.arrived = ARR; out.people = crowd3.length + droneMen.length; out.gathered = crowd3.filter(p => p.g).length; out.modes = ['stand', 'sit', 'down'].map(m => crowd3.filter(p => p.g && p.mode === m).length).join('/'); out.intoWater = crowd3.filter(p => p.g && p.water).length; out.pitch = Math.asin(-d.y) / D2R; out.k = P4C(t, T).k; }
    if (nm === 'p3' || nm === 'op') { out.h = cam.position.y; PT.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(PT), a = project(V((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2)), b = project(V((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2));
      if (a && b) out.peter = { x: Math.round(b[0]), y0: Math.round(b[1]), y1: Math.round(a[1]), pct: +((a[1] - b[1]) / H * 100).toFixed(2) };
      if (SUNOP && nm === 'op') out.sun = project(cam.position.clone().addScaledVector(SUNOP, 1500))?.map(Math.round); }
    return out; }
  const PS = { peter: PT, crowd0: crowd[0], crowd7: crowd[7], crowd30: crowd[30], walk0: lower[0], walk1: lower[1], door0: lower[3] };
  function joints(t, T) { const nm = shotAt(t, T)[0]; if (nm === 'p4') return {};
    STAGE[nm](t, T); const out = {}, Y = V(0, 1, 0);
    for (const [k, g] of Object.entries(PS)) { if (!g || !g.visible) continue; const U = g.userData; if (!U.arms[0].E) continue; const rec = {}; U.arms.forEach((A, i) => { rec['ua' + i] = A.E.clone().sub(A.S2 || A.S).normalize().toArray(); rec['fa' + i] = A.T.clone().sub(A.E).normalize().toArray(); });
      (U.legs || []).forEach((L, i) => { rec['th' + i] = Y.clone().applyQuaternion(L.thigh.quaternion).toArray(); rec['sh' + i] = Y.clone().applyQuaternion(L.shin.quaternion).toArray(); }); out[k] = rec; } return out; }
  return { film, draw, probe, joints, render };
}
