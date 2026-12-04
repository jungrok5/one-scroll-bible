// nocturne25.js — 「kingdom」 8부 마태복음 25장 (batch 10-4 C), film 1023.6 → 1062.1. Copied from nocturne3d.js (7-3 pilot, 2026-11-22)
// on 2026-12-04 — agent B owns nocturne3d.js; this copy keeps its night town (moonlit adobe, door lamps, haze).
//   N36 「그날 왕은 … 이렇게 말씀하실 것입니다.」 · L13/Q20b 마 25:35 · N36c 「그들은 그 일이 왕께 한 일인 줄은 몰랐다며 놀랍니다.」 · Q20 마 25:40
// ROUND 2 (batch4b.md, owner #128 "너무 문자 그대로 … 영상미·영화 느낌·세련되게"): lamps. One image and one light per beat; no mid-size
// bodies — small far backs, or close inserts (hands, bread, water, feet) in shallow focus; lens language: bokeh, rack focus, a flare.
// film_ref: 「용서받지 못한 자」(1992) nocturne blue · 「캐롤」(2015) night bokeh through glass · 「트리 오브 라이프」(2011) hand and water inserts ·
//   「반지의 제왕: 왕의 귀환」(2003) light passed from lamp to lamp and joined.
// Skills (read, nothing edited): cinematic-3d (../lib3d/cine.js + kit.js: fog, in-scatter, bloom, DOF, grade), cinecode camera-moves
//   (low dolly · insert drift · push + crane-and-tilt · rack focus), lineage-glow (many lights drawn together into one), canvas-film
//   BODY-CHECK (hands: fixed bone lengths, joints bend toward the palm only, a held thing placed from the hand's own frame).
// Shots (times from script `at` via beats(); all cuts — wide ↔ insert, no dissolves):
//   a   N36  1023.6–1034.1  deep-blue lane A at night from 0.6 m, a slow dolly with a crab; a lamp at every door, the near ones sharp,
//                           the rest bokeh discs down the lane. No people.
//   b1  Q20b 1034.1–1037.6  insert: a flat loaf torn by two hands in a lit doorway and half laid on an open hand from the street (silhouettes).
//   b2       1037.6–1041.0  insert: a jug in a hand pours water into a bowl on a stone bench; the lamp behind it shows in the water.
//   b3       1041.0–1044.8  insert at ground level: a door opens, its light falls across the stones onto dusty sandalled feet; one steps in.
//   c   N36c 1044.8–1062.1  far down the lane, small backs with lamps; they stop; a breath of wind sways every flame at once, the lamps
//                           lift a little → Q20: focus racks near (the lane becomes bokeh), a light rises from every lamp, drifts together
//                           and gathers into one light over the lane's end; focus racks out to it, a flare; the camera cranes and tilts up;
//                           gold round the light, the zenith stays night blue; brightness rises to the end (→ N180, a golden village).
// Sound cues (film s · length): a 1023.6–1034.1 night air, a far dog once (1028), small flame crackles as near lamps pass (≈1025.5,
//   1028.8, 1032) · b1 1034.4 bread tearing (0.9, crust crackle) · 1035.4 half carried (cloth 0.6) · 1036.4 laid on the palm (soft 0.3)
//   · b2 1037.7 jug tilts (clay 0.3) · 1038.0–1040.5 water poured into the bowl, pitch rising as it fills · 1040.6 jug set upright ·
//   b3 1041.2–1042.8 door creak opening · 1042.9–1044.0 one step: sandal scuff on stone, a soft footfall on the threshold ·
//   c 1044.8–1047.2 several steps on packed earth · 1047.9–1049.3 a gust (cloth, flames fluttering together) · 1048.2 lamps lifted
//   (a breath) · 1051.4–1056.5 lights rising (soft glassy shimmer, one per light, staggered) · 1053.0–1062.1 a warm swell, no impact.
// Round-1 blind check → round 2: faces as black holes (MAJOR, 15 s) → no faces at all: bodies are small backs or hand/foot inserts ·
//   the man sliding into the doorpost with a ghost (MAJOR, 20.1 s) → no one walks through a door; the "stranger let in" is light on his
//   feet and one step on the threshold · plank arms / mannequins → hands with fingers in inserts, wide bodies ≤ 12 % of frame ·
//   floating wall line, shadow popping (27.93), shadow with no caster → moon shadows off; the only shadow-casting light is the door spot
//   in b3 (its casters, door leaf and jambs, are in frame) · light gathering on an empty spot → the light is built from lights that fly
//   in from the lamps · night sky → golden day → gold only round the light, zenith blue · N36c turn unreadable → the beat is now the
//   flames swaying at once and the lamps lifting · milky last 3 s → less haze, a hard-edged source + flare · a/c at 61–67 → exposure up.
import { Film, THREE, V, col, rng, FOG_GLSL } from '../lib3d/cine.js';
import * as K from '../lib3d/kit.js';
import * as P from './people3d.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const sine = x => { x = clamp(x); return .5 - .5 * Math.cos(Math.PI * x); };
const rampI = u => u * u * u - u * u * u * u / 2;   // ∫₀ᵘ smoothstep
const bump = (a, b, x) => Math.sin(Math.PI * clamp((x - a) / (b - a)));
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();

// ---------------------------------------------------------------- the one table: every visual time from the line times
export function beats(B) {
  const pc = B.pc || {}, pq = (id, i, d) => (pc[id] && pc[id][i] != null ? pc[id][i] : d);
  const q2 = pq('Q20b', 1, B.Q20b + 6.9), n2 = pq('N36c', 1, B.N36c + 1.86);
  const T = { a0: B.N36, b1: B.Q20b, b2: B.Q20b + (q2 - B.Q20b) * .5, b3: q2, c0: B.N36c, rise0: B.Q20, end: B.END };
  T.bread = [T.b1 + .25, T.b1 + 1.25, T.b1 + 2.35];       // tear · carry to the open hand · laid on it
  T.water = [T.b2 + .1, 0, T.b3 - .05];                    // tilt and pour … set upright
  T.strD = [T.b3 + .15, T.b3 + 1.75, T.b3 + 1.9, T.b3 + 3.0];   // the door opens · one foot steps onto the threshold
  T.lbStop = n2 + .5;                                     // the lamp-bearers stop
  T.sway = [n2 + 1.25, n2 + 2.65]; T.lift = [n2 + 1.5, n2 + 2.7];   // 「놀랍니다」: every flame sways at once, the lamps lift a little
  T.rise = [B.Q20 + .9, B.END];                           // a light rises from every lamp (staggered) and gathers
  T.look = [B.Q20 + 2.6, B.Q20 + 4.6];                    // they look up after it
  return T;
}


export async function build(W, H, B) {
  const T = beats(B);
  const film = new Film({
    W, H, dur: 1e4, fov: 68.3, near: .05, far: 3000,
    atmos: { density: .016, falloff: .085, base: 0, start: 2.5, color: col('#2a3c4c', .62), colorUp: col('#1e2c3a', .5), max: 1600, scatter: 1, anisotropy: .78, phaseMix: .85 },
    bloom: { strength: .09, radius: 1.1, tint: col('#ffd6a4') },
    dof: { focus: 7, aperture: 2.2, maxCoc: 16 },
    look: { exposure: 1.78, contrast: 1.0, saturation: 1.04, lift: col('#0b151b'), shadowTint: col('#a6cad2'), highTint: col('#ffe6c4'), vignette: .3, grain: .014, ca: .12 },
  });
  Object.defineProperty(film, 'frame', { get: () => 0, set: () => {} });   // fixed dither and DOF jitter (no per-frame shimmer)
  film.canvas.style.display = 'none';
  const S = film.scene, cam = film.camera, R = film.renderer;
  const look0 = { ...film.look }, atm0 = { density: film.atmos.density, falloff: film.atmos.falloff };

  // ---------------------------------------------------------------- shared shader pieces
  const hashGLSL = `float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), u.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), u.x), u.y); }
    float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }`;
  // the warm light that is not a three.js light: the door lamps (a baked light map on the ground plane), hand lamps, door spills,
  // the flowing light (segments with a running front), the gate's light (a running front down lane A), the light that rests on him
  const NS = 24, ND = 10, NP = 6;
  const LM = { x0: -72, z0: -94, w: 144, d: 138, res: .25 };
  const WU = {
    uLM: { value: null }, uLMb: { value: new THREE.Vector4(LM.x0, LM.z0, LM.w, LM.d) }, uLampsOn: { value: 0 },
    uDyn: { value: Array.from({ length: ND }, () => new THREE.Vector4()) },
    uPool: { value: Array.from({ length: NP }, () => new THREE.Vector4()) }, uPoolN: { value: Array.from({ length: NP }, () => new THREE.Vector4()) },
    uSegA: { value: Array.from({ length: NS }, () => new THREE.Vector4()) }, uSegF: { value: Array.from({ length: NS }, () => new THREE.Vector4()) },
    uWarm: { value: col('#ffa458') }, uFlowC: { value: col('#ffb466') }, uGateC: { value: col('#ffc27a') },
    uGate: { value: new THREE.Vector4(0, 0, 0, 0) },   // x: intensity, y: front z (lit where z < y), z: pocket k (Sp's shade), w: —
    uGateD: { value: V(-.45, .36, -.82).normalize() },
    uRest: { value: new THREE.Vector4(0, 0, 0, 0) },   // xyz, k
    uPocket: { value: new THREE.Vector4(-5.7, .6, -20.2, 1.3) },
  };
  const WARM_GLSL = `
    uniform sampler2D uLM; uniform vec4 uLMb; uniform float uLampsOn;
    uniform vec4 uDyn[${ND}]; uniform vec4 uPool[${NP}]; uniform vec4 uPoolN[${NP}];
    uniform vec4 uSegA[${NS}]; uniform vec4 uSegF[${NS}];
    uniform vec3 uWarm, uFlowC, uGateC, uGateD; uniform vec4 uGate, uRest, uPocket;
    vec3 warmAt(vec3 P, vec3 N){
      vec3 c = vec3(0.);
      // the door lamps (baked)
      if (uLampsOn > 0.){ vec2 q = (P.xz - uLMb.xy) / uLMb.zw; if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.){
        float m = texture2D(uLM, q).r; c += uWarm * m * uLampsOn * exp(-max(P.y, 0.) / 1.3) * (N.y > .5 ? 1. : .8); } }
      // hand lamps and small near lights: point lights with a soft reach
      for (int i = 0; i < ${ND}; i++){ vec4 L = uDyn[i]; if (L.w <= 0.) continue; vec3 d = L.xyz - P; float r2 = dot(d, d); if (r2 > 36.) continue;
        float nl = max(dot(N, d * inversesqrt(max(r2, 1e-4))), 0.) * .8 + .2;
        c += uWarm * L.w * nl / (1. + r2 * 1.5) * (1. - smoothstep(16., 36., r2)); }
      // door spills: a soft half-disc in front of a doorway (n = the door's outward normal)
      for (int i = 0; i < ${NP}; i++){ vec4 L = uPool[i]; if (L.w <= 0.) continue; vec2 d = P.xz - L.xz; float fw = dot(d, uPoolN[i].xy), sd = dot(d, vec2(-uPoolN[i].y, uPoolN[i].x));
        float a = smoothstep(-.25, .3, fw) * exp(-fw * fw / 9. - sd * sd / max(1.2 + fw * .55, .5)) * exp(-max(P.y, 0.) / 1.6);
        c += uWarm * L.w * a * (N.y > .5 ? 1. : (abs(N.x) + abs(N.z) > .98 ? .8 : .12)); }
      // the flowing light
      float f = 0.;
      for (int i = 0; i < ${NS}; i++){ vec4 sf = uSegF[i]; if (sf.z <= 0.) continue; vec4 sa = uSegA[i];
        vec2 a = sa.xy, ab = sa.zw - sa.xy; float L = max(sf.y, 1e-3); vec2 dir = ab / L;
        float u = clamp(dot(P.xz - a, dir), -1., L + 1.); float d = length(P.xz - a - dir * clamp(u, 0., L));
        float lit = smoothstep(sf.x + .4, sf.x - 3.2, u), hx = (u - sf.x + 1.) / 1.8, head = exp(-hx * hx) * step(.05, sf.x) * step(sf.x, L - .05);
        float trail = .38 + .62 * exp(-max(sf.x - u, 0.) / 11.);   // a bright running head, a gentler warm trail behind it
        f = max(f, exp(-d * d / (sf.w * sf.w)) * (lit * trail + 1.1 * head) * sf.z); }
      c += uFlowC * f * exp(-max(P.y, 0.) / 1.25) * (N.y > .5 ? 1. : .6);
      // the gate's warm light (Q20a →): a key from the gate's side, running down the lane (lit where z < front)
      if (uGate.x > 0.){ float run = smoothstep(uGate.y + 6., uGate.y - 4., P.z); float nl = max(dot(N, uGateD), 0.) * .85 + .15 * step(.5, N.y);
        float pk = 1. - uGate.z * (1. - smoothstep(.6, 1.8, length(P - uPocket.xyz) / uPocket.w));
        float lane = 1. - smoothstep(3.6, 14., abs(P.x + 4.5)), roof = 1. - step(.7, N.y) * smoothstep(2.0, 2.7, P.y), near = .45 + .55 * exp(-max(P.z + 84., 0.) / 55.);   // it flows down lane A only; never on the roofs
        c += uGateC * uGate.x * run * nl * pk * lane * roof * near; }
      // the light that rests on the small man
      if (uRest.w > 0.){ vec3 d = uRest.xyz - P; float r2 = dot(d, d); float nl = max(dot(N, normalize(d + vec3(0., 2.5, 0.))), 0.) * .75 + .25;
        c += uFlowC * uRest.w * nl * exp(-r2 / 2.2); }
      return c; }`;
  // patch a MeshStandardMaterial: world position/normal, the warm light added to the indirect diffuse; `tex` = wall | ground | plain | room
  const ROOM = { pos: V(0, .95, -3.0), k: { value: 0 } };
  function patch(m, tex) {
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, WU, { uRoomK: ROOM.k, uRoomP: { value: ROOM.pos } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          { vec4 w4 = vec4(transformed, 1.); vec3 wn = objectNormal;
            #ifdef USE_INSTANCING
            w4 = instanceMatrix * w4; wn = mat3(instanceMatrix) * wn;
            #endif
            vWP = (modelMatrix * w4).xyz; vWN = normalize(mat3(modelMatrix) * wn); }`);
      let fr = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uRoomK; uniform vec3 uRoomP;\n' + hashGLSL + WARM_GLSL);
      if (tex === 'wall') fr = fr.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 N = normalize(vWN); bool top = abs(N.y) > .7; vec2 q = top ? vWP.xz : (abs(N.x) > abs(N.z) ? vWP.zy : vWP.xy);
          float big = fb(q * .38 + 3.1), fine = fb(q * 3.3);
          vec3 c = diffuseColor.rgb * mix(.86, 1.08, big) * mix(.94, 1.04, fine);
          if (!top){ float row = floor(q.y / .115), off = mod(row, 2.) * .2, bx = fract((q.x + off) / .4), by = fract(q.y / .115);
            float joint = 1. - smoothstep(.0, .07, by) * smoothstep(1., .93, by) * smoothstep(.0, .035, bx) * smoothstep(1., .965, bx);
            float worn = smoothstep(.52, .74, fb(q * .8 + 7.)) ;
            c *= 1. - joint * worn * .2; c *= mix(1., .9 + .2 * hh(vec2(row, floor((q.x + off) / .4))), worn * .55);
            float base = 1. - smoothstep(.05, .95, vWP.y + (big - .5) * .55); c = mix(c, c * vec3(.68, .64, .6), base * .55);
            c *= 1. - .1 * smoothstep(.6, .9, fb(vec2(q.x * .6, q.y * 2.2) + 1.7)) * (1. - worn); }
          diffuseColor.rgb = c; }`);
      if (tex === 'ground') fr = fr.replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 q = vWP.xz; float n = fb(q * .3), f = fb(q * 2.6); vec3 c = diffuseColor.rgb * mix(.8, 1.08, n) * mix(.92, 1.05, f);
          float pb = vn(q * 5.3 + 2.); c = mix(c, c * .66, smoothstep(.78, .86, pb) * .6); c = mix(c, c * 1.16, smoothstep(.84, .93, vn(q * 5.3 + 2.35)) * .45);
          c = mix(c, c * .86, smoothstep(.55, .8, fb(q * .9 + 4.)) * .4);
          diffuseColor.rgb = c; }`);
      fr = fr.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 N = normalize(vWN); reflectedLight.indirectDiffuse += diffuseColor.rgb * warmAt(vWP, N);
          ${tex === 'room' ? `{ vec3 d = uRoomP - vWP; float r2 = dot(d, d); reflectedLight.indirectDiffuse += diffuseColor.rgb * uWarm * uRoomK * (max(dot(N, normalize(d)), 0.) * .8 + .2) / (1. + r2 * .9); }` : ''} }`);
      sh.fragmentShader = fr;
    };
    m.customProgramCacheKey = () => 'noct-' + tex + (m.vertexColors ? '-vc' : '');
    return m;
  }
  const std = (hex, tex = 'plain', o = {}) => patch(new THREE.MeshStandardMaterial({ color: hex, roughness: .95, metalness: 0, ...o }), tex);

  // ---------------------------------------------------------------- light: the moon (cheated per shot to keep the faces lit) + sky
  const sky = K.sky(film, { top: col('#14222f', .62), mid: col('#1e3040', .72), horizon: col('#34505e', .9), stars: .5 });
  const hemi = new THREE.HemisphereLight(col('#4e6a80'), col('#22282c'), .82); S.add(hemi);
  const MOON = V(.45, .75, .48).normalize();
  const moonL = new THREE.DirectionalLight(col('#8ab2d0'), 1.5); moonL.castShadow = true; moonL.shadow.mapSize.set(4096, 4096);
  moonL.shadow.bias = -.0006; moonL.shadow.normalBias = .065; moonL.shadow.radius = 2.5; S.add(moonL, moonL.target);
  // the shadow frustum is FIXED per shot (never follows the camera inside a shot: no shimmer)
  const setMoon = (cx, cz, half) => { moonL.target.position.set(cx, 0, cz); moonL.position.copy(moonL.target.position).addScaledVector(MOON, 200);
    Object.assign(moonL.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 20, far: 420 }); moonL.shadow.camera.updateProjectionMatrix(); moonL.target.updateMatrixWorld(); };
  // the doorway spills that need real shadows (the door frame shapes the pool; people in it cast long shadows toward us)
  const spot = (pos, tgt) => { const l = new THREE.SpotLight(col('#ffb066'), 0, 22, 1.05, .55, 1.6); l.position.copy(pos); l.target.position.copy(tgt); l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0008; l.shadow.normalBias = .02; l.shadow.radius = 3; l.shadow.camera.near = .25; l.shadow.camera.far = 24; S.add(l, l.target); return l; };

  // ---------------------------------------------------------------- the town plan (metres; −z = north toward the gate)
  // streets as rects [x0, x1, z0, z1]; houses pack the rest of the ground (greedy on a 0.5 m grid), special houses first
  const ST = {
    SQ: [-12, 12, 0, 14], LAs: [-6.2, -2.8, -28, 0], LAw: [-7.6, -1.4, -52, -28], LAn: [-6.2, -2.8, -84, -52], LB: [3.2, 6.0, -26, 0], LBx: [6.0, 18, -26, -23],
    A1: [-46, -6.2, -14.4, -11.6], A2: [-2.8, 40, -62, -59], A3: [-52, -6.2, -70, -67], R1: [6, 66, -36, -33], R2: [-66, -7.6, -44, -41],
    SE: [16, 20, -84, 40], SW: [-32, -28, -84, 40], SS: [-66, 66, 26, 30], SQw: [-28, -12, 5, 9], SQe: [12, 16, 5, 9], FE: [44, 48, -84, 40], FW: [-56, -52, -84, 40],
    NN: [-66, 66, -80, -77.5],
  };
  const NN = ST.NN; ST.NNw = [-66, -6.2, NN[2], NN[3]]; ST.NNe = [-2.8, 66, NN[2], NN[3]]; delete ST.NN;
  const GX0 = -70, GZ0 = -84, GXN = 280, GZN = 248, GR = .5;   // grid: x −70..70, z −84..40
  const occ = new Uint8Array(GXN * GZN);
  const cell = (x, z) => [Math.floor((x - GX0) / GR), Math.floor((z - GZ0) / GR)];
  const markRect = (r, v) => { const [a, c] = cell(r[0] + 1e-3, r[2] + 1e-3), [b, d] = cell(r[1] - 1e-3, r[3] - 1e-3);
    for (let j = Math.max(0, c); j <= Math.min(GZN - 1, d); j++) for (let i = Math.max(0, a); i <= Math.min(GXN - 1, b); i++) occ[j * GXN + i] = v; };
  for (const k in ST) markRect(ST[k], 1);
  const isStreet = (x, z) => { const [i, j] = cell(x, z); if (i < 0 || j < 0 || i >= GXN || j >= GZN) return false; return occ[j * GXN + i] === 1; };
  const RH = rng(7303);
  const HOUSES = [];
  const SPECIAL = {
    Z: { x0: -2.8, x1: 3.2, z0: -8, z1: 0, h: 3.5 },
    KN: { x0: 6.0, x1: 11.5, z0: -7, z1: 0, h: 3.3 },
    E1: { x0: -1.4, x1: 4.6, z0: -35, z1: -29.4, h: 3.4 }, E2: { x0: -1.4, x1: 4.2, z0: -41, z1: -35, h: 3.2 }, E3: { x0: -1.4, x1: 4.8, z0: -47.2, z1: -41, h: 3.6 },
    SP: { x0: -12, x1: -6.2, z0: -24, z1: -16.6, h: 3.2 },
  };
  for (const k in SPECIAL) { const s = SPECIAL[k]; markRect([s.x0, s.x1, s.z0, s.z1], 2); }
  for (let j = 0; j < GZN; j++) for (let i = 0; i < GXN; i++) {
    if (occ[j * GXN + i]) continue;
    let w = Math.round((4.5 + RH() * 4.5) / GR), d = Math.round((4.5 + RH() * 4.5) / GR);
    const fits = (w, d) => { if (i + w > GXN || j + d > GZN) return false; for (let b = j; b < j + d; b++) for (let a = i; a < i + w; a++) if (occ[b * GXN + a]) return false; return true; };
    // grow as far as it fits (shrink the bigger side first)
    let guard = 40; while (!fits(w, d) && guard--) { if (w >= d && w > 1) w--; else if (d > 1) d--; else break; }
    if (!fits(w, d)) { occ[j * GXN + i] = 3; continue; }
    for (let b = j; b < j + d; b++) for (let a = i; a < i + w; a++) occ[b * GXN + a] = 2;
    const x0 = GX0 + i * GR, z0 = GZ0 + j * GR, x1 = x0 + w * GR, z1 = z0 + d * GR;
    if (w * GR < 2.6 || d * GR < 2.6) { HOUSES.push({ x0, x1, z0, z1, h: .9 + RH() * .5, yard: true }); continue; }   // a low yard wall
    const tall = RH() < .12;
    HOUSES.push({ x0, x1, z0, z1, h: tall ? 5.4 + RH() * 1.2 : 2.8 + RH() * 1.3 });
  }

  // ---------------------------------------------------------------- geometry (merged by material)
  const parts = { wall: [], wood: [], dark: [], glow: [], clay: [] };   // [geometry, matrix, colour]
  const mtx = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(sx, sy, sz));
  const boxG = new THREE.BoxGeometry(1, 1, 1), cylG = new THREE.CylinderGeometry(1, 1, 1, 6);
  const RBC = new Map(); const rbox = (w, h, d, r) => { const k = [w, h, d, r].map(v => v.toFixed(2)).join(','); if (!RBC.has(k)) RBC.set(k, K.roundedBox(w, h, d, r, 1)); return RBC.get(k); };
  const WALLC = ['#b8a387', '#a89277', '#c2ae92', '#b09a7c', '#9e8a70', '#bba88e'];
  const addBox = (list, x0, x1, y0, y1, z0, z1, c, r = 0) => { const w = x1 - x0, h = y1 - y0, d = z1 - z0; if (w <= 0 || h <= 0 || d <= 0) return;
    list.push([r > 0 ? rbox(w, h, d, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)) : boxG, r > 0 ? mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) : mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, w, h, d), c]); };
  // a door on a face: n = outward normal (±x or ±z); centre (cx, cz) on the face line; returns the door record
  const DOORS = [], WINS = [];
  // glow quads carry an index (aIdx) into a small texture of intensities (doors 0.., windows 1000..)
  const glowParts = [];
  const quad = (cx, cy, cz, n, w, h, idx, cBot = 1, cTop = .55) => {   // a plane on a face, facing n, with a vertical gradient
    const g = new THREE.PlaneGeometry(w, h); const ry = Math.atan2(n[0], n[1]);
    g.applyMatrix4(mtx(cx, cy, cz, ry)); const c = new Float32Array(g.attributes.position.count * 3), id = new Float32Array(g.attributes.position.count);
    for (let i = 0; i < g.attributes.position.count; i++) { const k = g.attributes.position.getY(i) > cy ? cTop : cBot; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; id[i] = idx; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aIdx', new THREE.BufferAttribute(id, 1)); glowParts.push(g); };
  function door(cx, cz, n, { w = .82, h = 1.85, lamp = true, open = false, tag = null } = {}) {
    const ry = Math.atan2(n[0], n[1]), ox = n[0] * .012, oz = n[1] * .012;
    const leaf = new THREE.PlaneGeometry(w, h); parts.wood.push([leaf, mtx(cx + ox, h / 2, cz + oz, ry), RH() < .5 ? '#5a4432' : '#4a3828']);
    // the lintel beam and the threshold stone
    const tx = -n[1], tz = n[0];
    parts.wood.push([boxG, new THREE.Matrix4().compose(V(cx + n[0] * .06, h + .09, cz + n[1] * .06), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(w + .42, .17, .2)), '#4e3a2a']);
    parts.wall.push([boxG, new THREE.Matrix4().compose(V(cx + n[0] * .16, .04, cz + n[1] * .16), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(w + .3, .08, .34)), '#8a7c68']);
    const d = { i: DOORS.length, cx, cz, n, w, h, tx, tz, lamp, open, tag, lit: 0 };
    quad(cx + n[0] * .02, h / 2, cz + n[1] * .02, n, w * .96, h * .97, d.i, 1, .62);
    DOORS.push(d); return d; }
  function windowOn(cx, cy, cz, n, lit) { const ry = Math.atan2(n[0], n[1]); parts.dark.push([new THREE.PlaneGeometry(.46, .5), mtx(cx + n[0] * .012, cy, cz + n[1] * .012, ry), '#1a1410']);
    const w = { i: WINS.length, cx, cy, cz, n, lit }; quad(cx + n[0] * .02, cy, cz + n[1] * .02, n, .42, .46, 1000 + w.i, .9, .8); WINS.push(w); }
  // street contact along a face: sample every 0.5 m just outside it
  const faceRuns = (h) => { const F = [];
    const sides = [[h.x0, h.z0, h.x0, h.z1, [-1, 0]], [h.x1, h.z0, h.x1, h.z1, [1, 0]], [h.x0, h.z0, h.x1, h.z0, [0, -1]], [h.x0, h.z1, h.x1, h.z1, [0, 1]]];
    for (const [ax, az, bx, bz, n] of sides) { const L = Math.hypot(bx - ax, bz - az), m = Math.floor(L / .5); let run = null, best = null;
      for (let k = 0; k < m; k++) { const u = (k + .5) * .5, x = ax + (bx - ax) * u / L + n[0] * .3, z = az + (bz - az) * u / L + n[1] * .3;
        if (isStreet(x, z)) { if (!run) run = [u, u]; else run[1] = u; } else { if (run && (!best || run[1] - run[0] > best[1] - best[0])) best = run; run = null; } }
      if (run && (!best || run[1] - run[0] > best[1] - best[0])) best = run;
      if (best && best[1] - best[0] >= 1.4) F.push({ ax, az, bx, bz, n, L, a: best[0], b: best[1] }); }
    return F; };
  function house(h, c) {
    const top = h.h;
    addBox(parts.wall, h.x0, h.x1, 0, top, h.z0, h.z1, c, h.yard ? .1 : .2);
    if (h.yard) return;
    const pt = .2, ph = .38;   // the parapet round the flat roof
    addBox(parts.wall, h.x0, h.x1, top, top + ph, h.z0, h.z0 + pt, c, .05); addBox(parts.wall, h.x0, h.x1, top, top + ph, h.z1 - pt, h.z1, c, .05);
    addBox(parts.wall, h.x0, h.x0 + pt, top, top + ph, h.z0 + pt, h.z1 - pt, c, .05); addBox(parts.wall, h.x1 - pt, h.x1, top, top + ph, h.z0 + pt, h.z1 - pt, c, .05);
    if (!h.noRoom && RH() < .4 && h.x1 - h.x0 > 4 && h.z1 - h.z0 > 4) {   // a room on the roof, set back
      const rw = (h.x1 - h.x0) * (.4 + RH() * .2), rd = (h.z1 - h.z0) * (.4 + RH() * .2), rx = h.x0 + .3 + RH() * (h.x1 - h.x0 - rw - .6), rz = h.z0 + .3 + RH() * (h.z1 - h.z0 - rd - .6);
      addBox(parts.wall, rx, rx + rw, top, top + 2.1, rz, rz + rd, c, .08); addBox(parts.wall, rx - .05, rx + rw + .05, top + 2.1, top + 2.26, rz - .05, rz + rd + .05, '#9a8a74', .03);
      if (RH() < .25) WINS.length < 900 && windowOn(rx + rw / 2, top + 1.3, rz + rd + .0, [0, 1], RH() < .5); }
    { const n = (RH() * 3.2) | 0; for (let k = 0; k < n; k++) { const x = h.x0 + .6 + RH() * Math.max(.1, h.x1 - h.x0 - 1.2), z = h.z0 + .6 + RH() * Math.max(.1, h.z1 - h.z0 - 1.2), kind = RH();
      if (kind < .45) { const r = .16 + RH() * .12, hh = .35 + RH() * .3; parts.wall.push([cylG, mtx(x, top + hh / 2, z, 0, r, hh, r), RH() < .5 ? '#8a6448' : '#9c7a58']); }
      else if (kind < .8) addBox(parts.wood, x - .55, x + .55, top, top + .05, z - .4, z + .4, RH() < .5 ? '#6e5236' : '#7c6644');
      else addBox(parts.wood, x - .4, x + .4, top, top + .28, z - .25, z + .25, '#8c7a50', .06); } }
    { const kind = RH(), w = h.x1 - h.x0, d = h.z1 - h.z0;
      if (kind < .16 && w > 3.5) {   // a palm-mat awning on four poles
        const x = h.x0 + .5 + RH() * (w - 2.6), z = h.z0 + .5 + RH() * Math.max(.1, d - 2.4);
        for (const [px, pz] of [[0, 0], [1.9, 0], [0, 1.6], [1.9, 1.6]]) parts.wood.push([cylG, mtx(x + px, top + .85, z + pz, 0, .035, 1.7, .035), '#3e3024']);
        addBox(parts.wood, x - .15, x + 2.05, top + 1.7, top + 1.76, z - .15, z + 1.75, '#7a6a48'); }
      else if (kind < .3 && w > 3) {   // a clothesline between two poles, three cloths hanging still
        const z = h.z0 + .6 + RH() * Math.max(.1, d - 1.2), x0 = h.x0 + .4, x1 = h.x1 - .4;
        for (const px of [x0, x1]) parts.wood.push([cylG, mtx(px, top + .8, z, 0, .03, 1.6, .03), '#3e3024']);
        parts.wood.push([cylG, new THREE.Matrix4().compose(V((x0 + x1) / 2, top + 1.55, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(.01, x1 - x0, .01)), '#2a2420']);
        for (let k = 0; k < 3; k++) { const cx = lerp(x0, x1, .2 + .3 * k + RH() * .08); addBox(parts.wall, cx - .3, cx + .3, top + .85, top + 1.53, z - .01, z + .01, ['#a8846a', '#6e7c8a', '#b0a088', '#8a5a4a'][(RH() * 4) | 0]); } }
      else if (kind < .45) {   // stairs up the outside of a wall to the roof
        const sd = RH() < .5 ? 0 : 1, n = Math.max(4, Math.round(top / .3)), run = Math.min(w - .4, n * .32);
        for (let k = 0; k < n; k++) { const y1 = top * (k + 1) / n, xx = sd ? h.x1 - .2 - (k + 1) * run / n : h.x0 + .2 + k * run / n;
          addBox(parts.wall, xx, xx + run / n + .02, 0, y1, sd ? h.z1 : h.z0 - .62, sd ? h.z1 + .62 : h.z0, c, .03); } } }
    // beam ends under the roof on the street faces, doors, windows
    const F = faceRuns(h); if (h.noDoor) return F;
    F.sort((a, b) => (b.b - b.a) - (a.b - a.a));
    F.forEach((f, k) => {
      const tx = (f.bx - f.ax) / f.L, tz = (f.bz - f.az) / f.L, ry = Math.atan2(f.n[0], f.n[1]);
      for (let u = .35; u < f.L - .2; u += .62) parts.wood.push([cylG, new THREE.Matrix4().compose(V(f.ax + tx * u + f.n[0] * .1, top - .22, f.az + tz * u + f.n[1] * .1), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, ry, 0, 'YXZ')), V(.075, .22, .075)), '#3e2e22']);
      // a door on the main face; every face on the lanes we walk (lane A, alley B, the square) gets one too
      const mx = (f.ax + f.bx) / 2 + f.n[0] * .6, mz = (f.az + f.bz) / 2 + f.n[1] * .6, inR = r => mx > r[0] && mx < r[1] && mz > r[2] && mz < r[3];
      const lane = [ST.LAs, ST.LAw, ST.LAn, ST.LB, ST.SQ].some(inR);
      if (k === 0 || lane || (k === 1 && RH() < .3)) { const u = f.a + .6 + RH() * Math.max(0, f.b - f.a - 1.2); door(f.ax + tx * u, f.az + tz * u, f.n, { w: .78 + RH() * .14, h: 1.75 + RH() * .2 }); }
      if (RH() < .55) { const u = f.a + RH() * (f.b - f.a); windowOn(f.ax + tx * u, Math.min(top - .75, 2.25 + RH() * .3), f.az + tz * u, f.n, RH() < .14); }
    });
    return F;
  }
  for (const h of HOUSES) house(h, WALLC[(RH() * WALLC.length) | 0]);
  // 10-4 C: a door every few metres along lane A (N36 「문마다 작은 등불」; the pilot gave each face one door, so the lane read as blank
  // walls — 7c blind check t 34.2 「문들이 안 보임」). Only on real house walls (not yards, not cross streets); own seed (the town is unchanged).
  { const RX = rng(2511), solid = (x, z) => HOUSES.some(h => !h.yard && h.h > 2.4 && x > h.x0 + .05 && x < h.x1 - .05 && z > h.z0 + .05 && z < h.z1 - .05);
    for (const [fx, nx, za, zb] of [[-6.2, 1, -1.2, -27.4], [-2.8, -1, -1.2, -27.4], [-7.6, 1, -28.6, -51.4], [-6.2, 1, -52.6, -82], [-2.8, -1, -52.6, -82]]) {
      let z = za - RX() * 1.5;
      while (z > zb) { const near = DOORS.some(d => Math.abs(d.cx - fx) < .6 && Math.abs(d.cz - z) < 2.4);
        if (!near && solid(fx - nx * .4, z - .6) && solid(fx - nx * .4, z + .6)) door(fx, z, [nx, 0], { w: .78 + RX() * .14, h: 1.75 + RX() * .2 });
        z -= 3.4 + RX() * 2.0; } } }

  // ---------------------------------------------------------------- the special houses (real openings, rooms behind them)
  const roomM = std('#a88e72', 'room', { vertexColors: false }), roomDark = std('#6a5240', 'room');
  const roomParts = [];
  // a front wall with an opening: face on the plane `fix` of axis ('z' or 'x'), the wall going inward by `th`; the opening [o0, o1] × [0, oh]
  function wallWithOpening(axis, fix, inward, a0, a1, top, o0, o1, oh, c) {
    const th = .45 * inward;
    if (axis === 'z') { const z0 = Math.min(fix, fix + th), z1 = Math.max(fix, fix + th);
      addBox(parts.wall, a0, o0, 0, top, z0, z1, c, .06); addBox(parts.wall, o1, a1, 0, top, z0, z1, c, .06); addBox(parts.wall, o0, o1, oh, top, z0, z1, c, .04); }
    else { const x0 = Math.min(fix, fix + th), x1 = Math.max(fix, fix + th);
      addBox(parts.wall, x0, x1, 0, top, a0, o0, c, .06); addBox(parts.wall, x0, x1, 0, top, o1, a1, c, .06); addBox(parts.wall, x0, x1, oh, top, o0, o1, c, .04); } }
  const roomBox = (x0, x1, z0, z1, hgt) => { // the inside: floor, walls, ceiling (seen through the door), drawn with the room material
    const g = []; const add = (a, b, c2, d, e, f) => { const w = b - a, hh = d - c2, dd = f - e; const m = new THREE.Mesh(boxG, roomM); m.scale.set(w, hh, dd); m.position.set((a + b) / 2, (c2 + d) / 2, (e + f) / 2); m.receiveShadow = true; S.add(m); g.push(m); };
    add(x0, x1, -.02, .01, z0, z1); add(x0, x1, hgt, hgt + .05, z0, z1); return g; };
  // --- Zacchaeus's house: the flat-on front (handoff.md), the door centred, a lamp on a table inside, a room on the roof
  const ZC = '#b4a084';
  { const s = SPECIAL.Z;
    wallWithOpening('z', 0, -1, s.x0, s.x1, s.h, -.32, .32, 1.9, ZC);
    addBox(parts.wall, s.x0, s.x0 + .45, 0, s.h, s.z0, -.45, ZC, .06); addBox(parts.wall, s.x1 - .45, s.x1, 0, s.h, s.z0, -.45, ZC, .06); addBox(parts.wall, s.x0, s.x1, 0, s.h, s.z0, s.z0 + .45, ZC, .06);
    addBox(parts.wall, s.x0, s.x1, s.h - .2, s.h, s.z0, 0, ZC, .04);
    // parapet, beam ends, the roof room with its lit window
    addBox(parts.wall, s.x0, s.x1, s.h, s.h + .4, -.22, 0, ZC, .05); addBox(parts.wall, s.x0, s.x0 + .22, s.h, s.h + .4, s.z0, 0, ZC, .05); addBox(parts.wall, s.x1 - .22, s.x1, s.h, s.h + .4, s.z0, 0, ZC, .05);
    addBox(parts.wall, .7, 3.2, s.h, s.h + 2.0, -6.4, -2.4, '#ad9a7e', .08); addBox(parts.wall, .65, 3.25, s.h + 2.0, s.h + 2.15, -6.45, -2.35, '#9a8a74', .03);
    windowOn(2.15, s.h + 1.15, -2.4, [0, 1], true);
    for (let x = s.x0 + .3; x < s.x1 - .1; x += .55) parts.wood.push([cylG, new THREE.Matrix4().compose(V(x, s.h - .25, .1), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), V(.075, .22, .075)), '#3e2e22']);
    parts.wood.push([boxG, mtx(0, 1.99, .06, 0, 1.05, .18, .2), '#4a3626']);   // lintel
    parts.wall.push([boxG, mtx(0, .04, .2, 0, .95, .08, .36), '#8a7c68']);      // threshold
    // the ledge beside the door where the lamp stands (Zacchaeus takes it up on N34)
    addBox(parts.wall, -.98, -.48, 1.02, 1.1, 0, .16, '#9c8a72', .02);
    windowOn(1.85, 2.3, 0, [0, 1], false);
    roomBox(-2.35, 2.75, -7.55, -.45, s.h - .2);
    // the table and its lamp, jars, a shelf, a hanging cloth (only a slice shows through the door)
    const tb = new THREE.Mesh(boxG, roomDark); tb.scale.set(1.0, .07, .62); tb.position.set(.15, .72, -3.0); S.add(tb);
    for (const [x, z] of [[-.28, -2.75], [.58, -2.75], [-.28, -3.25], [.58, -3.25]]) { const l = new THREE.Mesh(boxG, roomDark); l.scale.set(.06, .7, .06); l.position.set(x, .35, z); S.add(l); }
    for (const [x, z, r, hh] of [[-1.3, -6.9, .22, .7], [-.9, -7.05, .18, .55], [1.6, -6.95, .25, .8]]) { const j = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), roomDark); j.scale.set(1, hh / r / 2, 1); j.position.set(x, hh / 2, z); S.add(j); }
    const shelf = new THREE.Mesh(boxG, roomDark); shelf.scale.set(1.6, .06, .3); shelf.position.set(.1, 1.55, -7.35); S.add(shelf);
    // the open door leaf (inward, hinged at the left jamb)
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(.64, 1.86, .05), std('#5a4432')); leaf.geometry.translate(.32, .93, 0); leaf.position.set(-.32, 0, -.47); leaf.rotation.y = 1.25; leaf.castShadow = true; S.add(leaf);
  }
  // --- the house in alley B whose door Zacchaeus knocks at (door on its west face x = 6.0, at z = −3.5)
  const KNOCK = { x: 6.0, z: -3.5, leaf: null };
  { const s = SPECIAL.KN, c = '#a99378';
    wallWithOpening('x', 6.0, 1, s.z0, s.z1, s.h, -3.82, -3.18, 1.85, c);
    addBox(parts.wall, 6.0, s.x1, 0, s.h, s.z1 - .45, s.z1, c, .06); addBox(parts.wall, s.x1 - .45, s.x1, 0, s.h, s.z0, s.z1, c, .06); addBox(parts.wall, 6.0, s.x1, 0, s.h, s.z0, s.z0 + .45, c, .06);
    addBox(parts.wall, 6.0, s.x1, s.h - .2, s.h, s.z0, s.z1, c, .04); addBox(parts.wall, 6.0, s.x1, s.h, s.h + .38, s.z1 - .2, s.z1, c, .05); addBox(parts.wall, 6.0, 6.2, s.h, s.h + .38, s.z0, s.z1, c, .05);
    parts.wood.push([boxG, mtx(5.94, 1.94, -3.5, Math.PI / 2, 1.05, .17, .2), '#4a3626']); parts.wall.push([boxG, mtx(5.84, .04, -3.5, Math.PI / 2, .95, .08, .34), '#8a7c68']);
    const g = roomBox(6.45, s.x1 - .45, s.z0 + .45, s.z1 - .45, s.h - .2);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.84, .64), std('#4e3a2a')); leaf.geometry.translate(0, .92, -.32); leaf.position.set(6.24, 0, -3.18); leaf.castShadow = true; S.add(leaf); KNOCK.leaf = leaf;
    for (const f of faceRuns(s)) if (f.n[1] === 1) { door(8.8, 0, [0, 1], { lamp: true }); }
  }
  // --- the three doors of Matthew 25 (east side of the street of doors, faces x = −1.4 toward −x), each open on a lit room
  const EV = {}; const LAMPS_X = [];   // extra door lamps (the special houses)
  for (const [k, zc, c] of [['E1', -32.2, '#b09a7e'], ['E2', -38.0, '#a8927a'], ['E3', -44.1, '#b6a286']]) { const s = SPECIAL[k];
    wallWithOpening('x', -1.4, 1, s.z0, s.z1, s.h, zc - .44, zc + .44, 1.95, c);
    addBox(parts.wall, -1.4, s.x1, 0, s.h, s.z0, s.z0 + .45, c, .06); addBox(parts.wall, -1.4, s.x1, 0, s.h, s.z1 - .45, s.z1, c, .06); addBox(parts.wall, s.x1 - .45, s.x1, 0, s.h, s.z0, s.z1, c, .06);
    addBox(parts.wall, -1.4, s.x1, s.h - .2, s.h, s.z0, s.z1, c, .04);
    addBox(parts.wall, -1.4, -1.2, s.h, s.h + .38, s.z0, s.z1, c, .05); addBox(parts.wall, -1.4, s.x1, s.h, s.h + .38, s.z0, s.z0 + .2, c, .05);
    for (let z = s.z0 + .3; z < s.z1 - .1; z += .6) parts.wood.push([cylG, new THREE.Matrix4().compose(V(-1.5, s.h - .24, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(.075, .22, .075)), '#3e2e22']);
    parts.wood.push([boxG, mtx(-1.46, 2.04, zc, Math.PI / 2, 1.3, .17, .2), '#4a3626']); parts.wall.push([boxG, mtx(-1.56, .04, zc, Math.PI / 2, 1.2, .08, .34), '#8a7c68']);
    roomBox(-.95, s.x1 - .45, s.z0 + .45, s.z1 - .45, s.h - .2);
    const back = new THREE.Mesh(boxG, roomDark); back.scale.set(.5, .8, .5); back.position.set(s.x1 - 1.2, .4, zc + .6); S.add(back);   // a chest inside
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.92, .86), std('#5a4432')); leaf.geometry.translate(0, .96, -.43); leaf.position.set(-.85, 0, zc + .44); leaf.rotation.y = k === 'E3' ? 0 : -1.3; leaf.castShadow = true; S.add(leaf);
    EV[k] = { z: zc, leaf, lamp: null }; windowOn(-1.4, 2.45, zc + 1.6, [-1, 0], k === 'E2'); windowOn(-1.4, 2.35, zc - 1.9, [-1, 0], k !== 'E2');
    parts.dark.push([new THREE.PlaneGeometry(.5, .62), mtx(-1.412, 1.25, zc + 2.3, -Math.PI / 2), '#2a2018']);                 // a niche
    parts.wall.push([cylG, mtx(-1.62, .26, zc + 2.3, 0, .1, .2, .1), '#9a6e4a']);                                               // its small jar
    for (const dz of [-.78, .82]) parts.wall.push([cylG, mtx(-1.66, .3, zc + dz, 0, .19, .6, .19), '#8a6448']);                // jars by the door
    addBox(parts.wall, -1.95, -1.42, 0, .42, zc - 2.9, zc - 2.0, '#8e806a', .05);                                              // a stone bench
    { const rug = new THREE.PlaneGeometry(.9, 1.3); const cc = ['#7a3a2a', '#3e4a6a', '#6a5a2a'][(zc | 0) % 3 < 0 ? 0 : 1]; parts.dark.push([rug, mtx(-1.41, 2.0, zc - 3.6 + (k === 'E3' ? 7 : 0), -Math.PI / 2), cc]); }
    for (const dz of [-.62, .62]) LAMPS_X.push({ x: -1.75, y: .13, z: zc + dz }); }
  // --- the small man's house (lane A, west side): his door has no lamp
  { const s = SPECIAL.SP; const F = house({ ...s, noRoom: true, noDoor: true }, '#a6907a');
    door(-6.2, -20.2, [1, 0], { lamp: true }); }   // (the pilot's lamp-less door of N37: N37 is gone, so a lamp here too)
  // the low walls of the square's foreground (handoff.md: the opening frame)
  addBox(parts.wall, -2.3, -.62, 0, .82, 4.4, 4.75, '#a8947a', .06); addBox(parts.wall, .62, 2.3, 0, .78, 4.5, 4.85, '#a8947a', .06);
  for (const [x0, x1, z0, z1, h] of [[.74, 1.18, .8, 1.16, .36], [-3.38, -2.9, -13.45, -12.95, .3], [-2.86, -2.36, -38.25, -37.55, .42], [-6.08, -5.5, -20.6, -19.8, .24]]) addBox(parts.wall, x0, x1, 0, h - .02, z0, z1, '#8a7e6c', .04);
  // --- the town wall and the gate at the north end of lane A
  const GATE = { z: -84, leaves: [] };
  { const c = '#9c8a72'; addBox(parts.wall, -72, -6.2, 0, 6.5, -86.2, -84, c, .1); addBox(parts.wall, -2.8, 72, 0, 6.5, -86.2, -84, c, .1); addBox(parts.wall, -6.2, -2.8, 4.3, 6.5, -86.2, -84, c, .06);
    for (const x of [-8.0, -1.0]) { const tw = new THREE.CylinderGeometry(2.1, 2.3, 8.2, 16); parts.wall.push([tw, mtx(x, 4.1, -85.1), c]); }
    for (let x = -70; x < 70; x += 1.6) if (x < -10 || x > 1) addBox(parts.wall, x, x + .8, 6.5, 7.1, -86.2, -85.6, c, .04);   // merlons
    for (const [hx, sd] of [[-6.2, 1], [-2.8, -1]]) { const lf = new THREE.Mesh(new THREE.BoxGeometry(1.7, 4.2, .12), std('#4a3828')); lf.geometry.translate(sd * .85, 2.1, 0); lf.position.set(hx, 0, -85.1); lf.castShadow = true; S.add(lf); GATE.leaves.push({ m: lf, sd }); } }
  // beyond the gate: open land, and the light that waits there (a warm glowing sky low on the horizon, dark until Q20a)
  const gateGlowM = new THREE.MeshBasicMaterial({ color: col('#ffc27a', 0), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending });
  { const g = new THREE.PlaneGeometry(260, 110); const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), k = Math.exp(-Math.pow((y + 40) / 34, 2)) * Math.exp(-Math.pow(x / 110, 2)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); gateGlowM.vertexColors = true; const m = new THREE.Mesh(g, gateGlowM); m.position.set(-4.5, 40, -300); m.renderOrder = -5; S.add(m); }

  // ---------------------------------------------------------------- lamps at the doors (C3 →): a small clay lamp on the threshold
  const LAMPS = [];
  for (const L of LAMPS_X) LAMPS.push({ ...L, d: { n: [-1, 0], tx: 0, tz: 1 } });
  for (const d of DOORS) { if (!d.lamp) continue; const sd = (d.i % 2) ? 1 : -1, x = d.cx + d.n[0] * .38 + d.tx * sd * .62, z = d.cz + d.n[1] * .38 + d.tz * sd * .62;
    if (!isStreet(x, z) && !(x > -12 && x < 12 && z > 0 && z < 14)) continue;
    LAMPS.push({ x, y: .13, z, d }); }
  const lampG = (() => { const g = new THREE.SphereGeometry(.075, 10, 6); g.scale(1, .45, 1.25); const sp = new THREE.CylinderGeometry(.02, .03, .07, 6); sp.rotateX(Math.PI / 2); sp.translate(0, .01, -.09); return K.mergeGeometries([[g], [sp]]); })();
  for (const L of LAMPS) parts.clay.push([lampG, mtx(L.x, .05, L.z, Math.atan2(L.d.n[0], L.d.n[1])), '#9a6e4a']);
  // the light map of every door lamp on the ground (static; uLampsOn switches it per shot)
  { const nx = Math.round(LM.w / LM.res), nz = Math.round(LM.d / LM.res), A = new Float32Array(nx * nz);
    const stamp = (x, z, k, r) => { const i0 = Math.floor((x - r - LM.x0) / LM.res), i1 = Math.ceil((x + r - LM.x0) / LM.res), j0 = Math.floor((z - r - LM.z0) / LM.res), j1 = Math.ceil((z + r - LM.z0) / LM.res);
      for (let j = Math.max(0, j0); j <= Math.min(nz - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(nx - 1, i1); i++) { const px = LM.x0 + (i + .5) * LM.res, pz = LM.z0 + (j + .5) * LM.res, r2 = (px - x) ** 2 + (pz - z) ** 2;
        if (r2 < r * r) A[j * nx + i] += k / (1 + r2 * 2.2) * (1 - ss(r * r * .45, r * r, r2)); } };
    for (const L of LAMPS) stamp(L.x, L.z, 1.6, 4.0);
    const hf = new Uint16Array(nx * nz); for (let i = 0; i < hf.length; i++) hf[i] = THREE.DataUtils.toHalfFloat(A[i]);
    const tex = new THREE.DataTexture(hf, nx, nz, THREE.RedFormat, THREE.HalfFloatType); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true; WU.uLM.value = tex; }

  // ---------------------------------------------------------------- merged meshes
  const wallM = std('#ffffff', 'wall', { vertexColors: true }), woodM = std('#ffffff', 'plain', { vertexColors: true, roughness: .9 }), darkM = std('#ffffff', 'plain', { vertexColors: true });
  const clayM = std('#ffffff', 'plain', { vertexColors: true });
  const merged = (list, m) => { if (!list.length) return null; const mesh = new THREE.Mesh(K.mergeGeometries(list), m); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; S.add(mesh); return mesh; };
  merged(parts.wall, wallM); merged(parts.wood, woodM); merged(parts.dark, darkM); const clayMesh = merged(parts.clay, clayM);
  // glow quads: additive warm light on doors/windows, intensity per index from a small texture
  const NG = 2048, gk = new Float32Array(NG * 4), gTex = new THREE.DataTexture(gk, NG, 1, THREE.RGBAFormat, THREE.FloatType); gTex.needsUpdate = true;
  const glowM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: col('#ffffff') });
  glowM.onBeforeCompile = sh => { sh.uniforms.tK = { value: gTex }; sh.uniforms.uGlowC = { value: col('#ffa450', 2.4) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aIdx; varying float vK; uniform sampler2D tK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = texture2D(tK, vec2((aIdx + .5) / 2048., .5)).r;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK; uniform vec3 uGlowC;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= uGlowC * vK;'); };
  glowM.customProgramCacheKey = () => 'noct-glow';
  { // merged by hand (kit's mergeGeometries drops aIdx)
    let n = 0; for (const p of glowParts) n += p.index ? p.index.count : p.attributes.position.count;
    const pos = new Float32Array(n * 3), c = new Float32Array(n * 3), id = new Float32Array(n); let o = 0;
    for (const p of glowParts) { const q = p.index ? p.toNonIndexed() : p; const m = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); c.set(q.attributes.color.array, o * 3); id.set(q.attributes.aIdx.array, o); o += m; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gg.setAttribute('color', new THREE.BufferAttribute(c, 3)); gg.setAttribute('aIdx', new THREE.BufferAttribute(id, 1));
    const m = new THREE.Mesh(gg, glowM); m.frustumCulled = false; m.renderOrder = 2; S.add(m); }
  const setGlow = (idx, k) => { gk[idx * 4] = k; };

  // ---------------------------------------------------------------- ground (one plane; the warm light and the light map run in its shader)
  const groundM = std('#8e7f6a', 'ground');
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400, 1, 1), groundM); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
  // far hills in the west and the wilderness beyond the gate (low silhouettes in the haze)
  { const hm = std('#4a5458');
    for (let i = 0; i < 12; i++) { const r = rng(90 + i), g = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), m = new THREE.Mesh(g, hm);
      const a = (i / 12) * Math.PI * 2, dist = 420 + r() * 220; m.scale.set(120 + r() * 140, 22 + r() * 30, 80 + r() * 60); m.position.set(Math.cos(a) * dist, -6, Math.sin(a) * dist - 40); m.rotation.y = -a; S.add(m); } }

  // ---------------------------------------------------------------- palms (Jericho, the city of palms): trunk + a crown of leaflets
  const palmParts = [], trunkParts = [];
  const RP = rng(4417);
  function palm(x, z, h, lean = 0) {
    const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(x + Math.sin(lean) * h * u * u * .35, h * u, z + Math.cos(lean) * h * u * u * .12)); }
    const curve = new THREE.CatmullRomCurve3(pts); trunkParts.push([new THREE.TubeGeometry(curve, 10, .2, 6), null, '#3a3028']);
    const top = pts[8]; const nF = 15;
    for (let f = 0; f < nF; f++) { const az = f / nF * Math.PI * 2 + RP() * .3, up = .55 - RP() * 1.0, len = 2.6 + RP() * 1.1;
      // the rachis bends down; leaflets along it on both sides (thin triangles)
      const P0 = []; for (let k = 0; k <= 10; k++) { const u = k / 10, a = up - u * u * 1.5; P0.push(V(top.x + Math.cos(az) * Math.cos(a) * len * u, top.y + Math.sin(a) * len * u * .9, top.z + Math.sin(az) * Math.cos(a) * len * u)); }
      const pos = [];
      for (let k = 1; k < 10; k++) { const p = P0[k], q = P0[k + 1], dir = q.clone().sub(p).normalize(), side = V(-Math.sin(az), 0, Math.cos(az)), ll = .55 * Math.sin(Math.PI * k / 10) + .12;
        for (const sd of [-1, 1]) for (const fr of [0, .5]) { const a = p.clone().lerp(q, fr), b = a.clone().addScaledVector(dir, .07), tip = a.clone().addScaledVector(side, sd * ll).addScaledVector(V(0, -1, 0), ll * .55).addScaledVector(dir, .2);
          pos.push(a.x, a.y, a.z, b.x, b.y, b.z, tip.x, tip.y, tip.z); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); palmParts.push([g, null, '#3c4a36']); } }
  for (const [x, z, h, l] of [[2.4, -11.5, 11.5, .4], [9.0, -15, 9.5, -.6], [-14, 18, 10, .3], [10.5, 17.5, 12, -.4], [-24, -30, 11, .8], [24, -50, 10, -.2], [-36, -58, 12.5, .4],
    [30, 8, 11, .1], [-44, 6, 10, -.5], [52, -20, 12, .6], [-60, -40, 11, .2], [8, -66, 10.5, -.7], [-20, -78, 9.5, .3], [36, -74, 12, .5], [-6, 34, 11, .2], [60, 30, 10, -.4]]) palm(x, z, h, l);
  { const pm = std('#ffffff', 'plain', { vertexColors: true, side: THREE.DoubleSide }); const m = new THREE.Mesh(K.mergeGeometries(palmParts), pm); m.castShadow = true; m.frustumCulled = false; S.add(m);
    const tm = std('#ffffff', 'plain', { vertexColors: true }); const t2 = new THREE.Mesh(K.mergeGeometries(trunkParts), tm); t2.castShadow = true; t2.frustumCulled = false; S.add(t2); }

  // ---------------------------------------------------------------- the moon (a sliver; its light is cheated to keep the faces lit)
  const moonTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, 'rgba(190,215,230,.07)'); gr.addColorStop(1, 'rgba(190,215,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const m = document.createElement('canvas'); m.width = m.height = 256; const h = m.getContext('2d'); h.fillStyle = '#fff'; h.beginPath(); h.arc(128, 128, 58, 0, 6.283); h.fill();
    h.globalCompositeOperation = 'destination-out'; h.beginPath(); h.arc(108, 116, 56, 0, 6.283); h.fill(); g.drawImage(m, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: moonTex, color: col('#e8f2f4', 2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  moon.renderOrder = -8; S.add(moon);

  // ---------------------------------------------------------------- flames and halos (Points; fogged in the vertex shader)
  const flameMat = (core) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    uniforms: { ...film.fogU, uScale: { value: H / 2 / Math.tan(68.3 / 2 * Math.PI / 180) }, uCol: { value: core ? col('#ffe2a8', 9) : col('#ffae5c', .5) }, uMin: { value: core ? 2.2 : 0 } },
    vertexShader: `${FOG_GLSL} attribute float aK; attribute float aS; varying float vK; uniform float uScale, uMin;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float d = -mv.z;
        vec3 wp = (modelMatrix * vec4(position, 1.)).xyz; vec3 rd = wp - cameraPosition; float L = length(rd);
        float sz = aS * uScale / max(d, .1); float k = aK * fogT(cameraPosition, rd / max(L, 1e-4), L);
        if (sz < uMin){ k *= sz * sz / (uMin * uMin); sz = uMin; }   // energy kept when a far flame is smaller than a pixel or two
        gl_PointSize = clamp(sz, 0., 220.); vK = k; }`,
    fragmentShader: `varying float vK; uniform vec3 uCol; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r2 = dot(q, q); if (r2 > 1.) discard;
        float a = exp(-r2 * 4.) * (1. - r2); gl_FragColor = vec4(uCol * a * vK, 1.); }` });
  function points(n, core) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(n), 1)); const p = new THREE.Points(g, flameMat(core)); p.frustumCulled = false; p.renderOrder = 5; S.add(p); return p; }
  const NL = LAMPS.length, NDY = 24;   // static door lamps; dynamic flames (hand lamps, the room's lamp, gifts' glows)
  const core = points(NL + NDY, true), halo = points(NL + NDY, false);
  LAMPS.forEach((L, i) => { for (const p of [core, halo]) p.geometry.attributes.position.setXYZ(i, L.x + L.d.n[0] * -.0, L.y + .06, L.z); core.geometry.attributes.aS.setX(i, .085); halo.geometry.attributes.aS.setX(i, 1.25); });
  const setFlame = (i, pos, k, sc = 1, hs = .95) => { for (const p of [core, halo]) p.geometry.attributes.position.setXYZ(i, pos.x, pos.y, pos.z); core.geometry.attributes.aK.setX(i, k); halo.geometry.attributes.aK.setX(i, k);
    core.geometry.attributes.aS.setX(i, .07 * sc); halo.geometry.attributes.aS.setX(i, hs * sc); };
  // motes: a few, only inside the beams (the doorway beam C1–C2, the gate's light C3–C4, the light on him C5)
  const NM = 90, motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...film.fogU, uScale: { value: H / 2 / Math.tan(68.3 / 2 * Math.PI / 180) } },
    vertexShader: `${FOG_GLSL} attribute float aK; varying float vK; uniform float uScale; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
      float d = -mv.z; float sz = .018 * uScale / max(d, .1); float k = aK; if (sz < 1.5){ k *= sz / 1.5; sz = 1.5; } gl_PointSize = min(sz * (1. + .9 * smoothstep(1., 4., abs(d - 6.))), 40.); vK = k / (1. + .6 * smoothstep(1., 4., abs(d - 6.))); }`,
    fragmentShader: `varying float vK; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r2 = dot(q, q); if (r2 > 1.) discard; gl_FragColor = vec4(vec3(1., .82, .56) * 1.6 * exp(-r2 * 3.) * vK, 1.); }` }));
  motes.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NM * 3), 3)); motes.geometry.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(NM), 1));
  motes.frustumCulled = false; motes.renderOrder = 6; S.add(motes);
  const MR = rng(991), MSEED = Array.from({ length: NM }, () => [MR(), MR(), MR(), MR(), MR()]);
  // the shaft of light that rests on him (C5): a soft cone, additive, fading toward its ends
  const shaftM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uK: { value: 0 } },
    vertexShader: `varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vN; varying vec3 vV; uniform float uK; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); float y = vU.y;
      float a = e * smoothstep(0., .2, y) * (1. - smoothstep(.3, 1., y)) * uK; gl_FragColor = vec4(vec3(1., .76, .46) * a * .07, 1.); }` });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.22, .62, 8, 24, 1, true), shaftM); shaft.geometry.translate(0, 4.0, 0); shaft.visible = false; S.add(shaft);

  // ---------------------------------------------------------------- lamps that glow in the fog (film.lamp: in-scatter; ≤ 24)
  const fl = (c, size = .3) => film.lamp(V(0, -100, 0), c, { power: 0, size, fog: 1 });
  const L = { door: fl('#ffb468', .5), room: fl('#ffc27c', .2), gate: fl('#ffc280', 3), hand: fl('#ffc884', .12), knock: fl('#ffb468', .35), rest: fl('#ffcf90', .6),
    lb: Array.from({ length: 5 }, () => fl('#ffc884', .12)), near: Array.from({ length: 10 }, () => fl('#ffbc78', .14)) };


  // ================================================================ round 2 (batch4b C): lamps — bokeh, inserts, one light
  moonL.castShadow = false;   // r1 blind check: "a shadow with no caster" / "a shadow that pops" — the wide night has no moon shadows now
  moon.visible = false;
  const fwdOf = q => V(0, 0, -1).applyQuaternion(q);
  // helpers (from the round-1 people section)
  const PM = {}; const pm = hex => PM[hex] || (PM[hex] = std(hex, 'plain', { side: THREE.DoubleSide }));
  const faceM = std('#3a2618');
  const place = (g, x, z, yaw) => { g.position.set(x, 0, z); g.rotation.set(0, yaw, 0); g.updateMatrix(); g.updateMatrixWorld(true); };
  const handW = (g, i) => { g.updateMatrixWorld(true); return P.handAt(g, i).applyMatrix4(g.matrixWorld); };
  function mkWalk(pts, t0, t1, s, acc = .9) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), Lt = curve.getLength();
    const n = Math.max(2, 2 * Math.round(Lt / (1.24 * s))), Ls = Lt / n, G = (t1 - t0) - acc, Tg = 2 * G / n;
    const gt = t => { if (t <= t0) return 0; if (t >= t1) return G; const a = t - t0, b = t1 - t; if (a < acc) return acc * rampI(a / acc); if (b < acc) return G - acc * rampI(b / acc); return acc / 2 + (a - acc); };
    return { t0, t1, Tg, Ls, at(t) { const e = gt(t), d = e / (Tg / 2) * Ls, u = clamp(d / Lt), p = curve.getPointAt(u), tg = curve.getTangentAt(Math.min(u, .999));
      return { e, p, yaw: Math.atan2(-tg.x, -tg.z) }; } }; }
  function walkPose(F, W, t) { const s = F.s, w = W.at(t), gp = P.walk(F.g, w.e, 0, { T: W.Tg, L: W.Ls });
    const id = P.idle(t, F.ph || 0, { s }); const kin = ss(W.t0 - .45, W.t0 + .1, t), kout = 1 - ss(W.t1 + .1, W.t1 + 1.2, t), k = Math.min(kin, kout);
    const feet = gp.feet.map((f, i) => { const g0 = id.feet[i]; return { u: lerp(g0.u, f.u, k), lift: f.lift * k, pitch: (f.pitch || 0) * k }; });
    return { pose: { ...id, feet, bob: lerp(id.bob, gp.bob, k), lean: lerp(-.01, gp.lean, k), swing: [lerp(id.swing[0], gp.swing[0], k), lerp(id.swing[1], gp.swing[1], k)], side: id.side * (1 - k), twist: id.twist * (1 - k) }, p: w.p, yaw: w.yaw }; }
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const glowMat = () => new THREE.MeshBasicMaterial({ map: glowTex, color: col('#ffffff', 0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const sunCore = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat()), sunHalo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat());
  for (const m of [sunCore, sunHalo]) { m.visible = false; m.renderOrder = 4; m.frustumCulled = false; S.add(m); }
  // ---- occlusion for the 2D bokeh (a lamp hidden behind a house never shows): house boxes near lane A, slab test
  const OCC = HOUSES.filter(h => !h.yard && h.x1 > -16 && h.x0 < 8).map(h => [h.x0, h.x1, h.h, h.z0, h.z1]);
  for (const k in SPECIAL) { const s = SPECIAL[k]; OCC.push([s.x0, s.x1, s.h, s.z0, s.z1]); }
  function visible(a, b) { const d = b.clone().sub(a), L = d.length(); d.divideScalar(L);
    for (const [x0, x1, h, z0, z1] of OCC) { let t0 = .05, t1 = L - .25;
      for (const [o, dd, lo, hi] of [[a.x, d.x, x0, x1], [a.y, d.y, 0, h], [a.z, d.z, z0, z1]]) {
        if (Math.abs(dd) < 1e-9) { if (o < lo || o > hi) { t0 = 1; t1 = 0; break; } continue; }
        let u0 = (lo - o) / dd, u1 = (hi - o) / dd; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) break; }
      if (t0 <= t1) return false; }
    return true; }
  const LANE = LAMPS.map((Lm, i) => ({ Lm, i })).filter(({ Lm }) => Lm.x > -8 && Lm.x < -1 && Lm.z < 2 && Lm.z > -83);

  // ---------------------------------------------------------------- hands (inserts): palm, four fingers in three joints, a thumb,
  // a sleeve to the wrist. Seen against light they read as hands (fingers and thumb in silhouette) — BODY-CHECK: fixed bone lengths,
  // joints bend one way only (toward the palm), a held thing is placed from the hand's own frame (never floats).
  const skinM = std('#4e3222'), sleeveCols = { a: '#5a4a3a', b: '#3e4a5a', c: '#6a5a44', d: '#4a3a30' };
  const FING = [[.032, [.044, .026, .02], .0088], [.011, [.049, .029, .021], .009], [-.01, [.046, .027, .02], .0086], [-.03, [.036, .021, .018], .0078]];   // index (thumb side) → little
  function hand3d(left, sleeveHex) {
    const g = new THREE.Group(), sx = left ? 1 : -1, U = { fingers: [], thumb: [], left };   // sx: the thumb's side (+x on a left hand palm-down)
    const palm = new THREE.Mesh(K.roundedBox(.082, .026, .088, .012, 2), skinM); palm.position.set(0, 0, -.046); g.add(palm);
    for (const [x, lens, r] of FING) { let par = new THREE.Group(); par.position.set(x * sx, .002, -.086); g.add(par); const chain = [];
      lens.forEach((Ls, j) => { const seg = new THREE.Group(); if (j) seg.position.set(0, 0, -lens[j - 1]); par.add(seg);
        const c = new THREE.Mesh(new THREE.CapsuleGeometry(r * (1 - .1 * j), Math.max(.002, Ls - 2 * r * (1 - .1 * j) * .7), 3, 8), skinM); c.rotation.x = Math.PI / 2; c.position.z = -Ls / 2; seg.add(c); chain.push(seg); par = seg; });
      U.fingers.push(chain); }
    { let par = new THREE.Group(); par.position.set(.036 * sx, -.006, -.026); par.rotation.set(0, -.75 * sx, 0); g.add(par);
      for (const [j, Ls] of [[0, .036], [1, .03]]) { const seg = new THREE.Group(); if (j) seg.position.set(0, 0, -.036); par.add(seg);
        const c = new THREE.Mesh(new THREE.CapsuleGeometry(.0102, Ls - .012, 3, 8), skinM); c.rotation.x = Math.PI / 2; c.position.z = -Ls / 2; seg.add(c); U.thumb.push(seg); par = seg; }
    }
    // wrist + sleeve (closed, folds), running back (+z) out of frame
    const wrist = new THREE.Mesh(new THREE.CapsuleGeometry(.026, .03, 3, 10), skinM); wrist.rotation.x = Math.PI / 2; wrist.position.z = .012; wrist.scale.set(1.25, .8, 1); g.add(wrist);
    const sl = new THREE.LatheGeometry([[0, .03], [.042, .03], [.05, .06], [.062, .2], [.075, .45], [.08, .7]].map(([r, y]) => new THREE.Vector2(r, y)), 18);
    { const p = sl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), f = 1 + .07 * Math.sin(a * 5 + y * 9) * Math.min(1, y * 4); p.setX(i, x * f); p.setZ(i, z * f); } sl.computeVertexNormals(); }
    const sleeve = new THREE.Mesh(sl, std(sleeveHex, 'plain', { side: THREE.DoubleSide })); sleeve.rotation.x = Math.PI / 2; sleeve.scale.set(1, 1, .82); g.add(sleeve);
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    g.userData = U; g.visible = false; S.add(g); return g; }
  // pose: wrist position, the direction the fingers point, the back-of-hand direction, curl 0..1 (per finger or one), thumb 0..1
  function poseHand(g, wrist, fwd, back, curl = .2, thumb = .3, spread = 0) {
    const z = fwd.clone().normalize().negate(), y0 = back.clone().normalize(), x = y0.clone().cross(z).normalize(), y = z.clone().cross(x);
    g.matrix.makeBasis(x, y, z).setPosition(wrist); g.matrix.decompose(g.position, g.quaternion, g.scale); g.visible = true;
    const U = g.userData; U.fingers.forEach((ch, i) => { const c = Array.isArray(curl) ? curl[i] : curl; ch[0].parent.rotation.y = spread * (1.5 - i) * .12 * (U.left ? 1 : -1);
      ch.forEach((s, j) => { s.rotation.x = -c * [.95, 1.2, .75][j]; }); });
    U.thumb.forEach((s, j) => { s.rotation.x = -thumb * [.5, .8][j]; });
    g.updateMatrixWorld(true); }
  // where a point in the hand's frame is now (for objects held by it)
  const inHand = (g, l) => l.clone().applyMatrix4(g.matrixWorld);

  // ---------------------------------------------------------------- insert 1 (Q20b 「주릴 때에」): a flat loaf torn and handed over, in the
  // doorway of the north house (EV.E3), the room's light behind — two hands from the house, one open hand from the street
  const DZ = EV.E3.z;
  const breadMat = std('#8e5a30'), crumbM = std('#b88e5a');
  function halfLoaf(sd) {   // a half of a flat loaf: a half shell + a torn face (jagged), centred on its torn edge
    const g = new THREE.Group(), r = .105, sh = new THREE.SphereGeometry(r, 22, 10, sd > 0 ? 0 : Math.PI, Math.PI); sh.scale(1, .26, 1);
    const m = new THREE.Mesh(sh, breadMat); g.add(m);
    const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, a = Math.PI * u, j = .0025 * Math.sin(i * 2.7) + .0018 * Math.sin(i * 5.3 + 1);
      pts.push(new THREE.Vector2(Math.cos(a) * (r + j) * 0 + (u - .5) * 2 * r * .98, Math.sin(a) * r * .26 + j * 1.2)); }
    const shape = new THREE.Shape([new THREE.Vector2(-r, 0), ...pts.slice(1, -1), new THREE.Vector2(r, 0), ...pts.slice(1, -1).reverse().map(p => new THREE.Vector2(p.x, -p.y))]);
    const face = new THREE.Mesh(new THREE.ShapeGeometry(shape), crumbM); face.rotation.y = Math.PI / 2; face.position.x = 0; g.add(face);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material.side = THREE.DoubleSide; } }); g.visible = false; S.add(g); return g; }
  const loafL = halfLoaf(-1), loafR = halfLoaf(1);   // halves on −z / +z of their torn face (shell phi: 0..π spans +z side)
  const H1 = { gl: hand3d(true, sleeveCols.a), gr: hand3d(false, sleeveCols.a), rv: hand3d(false, sleeveCols.c) };
  H1.gl.userData.left = true;
  const LOAF0 = V(-1.86, 1.12, DZ - .01);   // the loaf in front of the doorway (house face x −1.4)
  function insert1(t) {
    const tb = T.bread, tear = sine(ss(tb[0], tb[1], t)), carry = eio((t - tb[1]) / (tb[2] - tb[1])), give = ss(tb[2] - .15, tb[2] + .35, t), take = ss(tb[2] - .05, tb[2] + .45, t), away = eio((t - (tb[2] + .5)) / (T.b2 - tb[2] - .5));
    // the two halves: torn apart (each tilts down at its torn edge and slides out), then the right half carried to the open hand
    const sep = .006 + .055 * tear, tilt = .35 * bump(tb[0], tb[1] + .3, t) + .12 * tear;
    const RVpalm = V(-2.06, 1.0, DZ + .17);   // the receiver's open palm (from the street, low right of frame)
    const lpos = LOAF0.clone().add(V(0, -.012 * tear, -sep)), rpos0 = LOAF0.clone().add(V(0, -.012 * tear, sep)), rposM = RVpalm.clone().add(V(0, .028, 0));
    const rpos = rpos0.clone().lerp(rposM, carry).add(V(0, .05 * bump(tb[1], tb[2], t), 0)), rpos2 = rpos.clone().add(V(-.12 * away, -.02 * away, .03 * away));
    loafL.visible = loafR.visible = true; loafL.position.copy(lpos); loafL.rotation.set(-tilt, 0, 0);
    loafR.position.copy(t < tb[2] + .5 ? rpos : rpos2); loafR.rotation.set(tilt * (1 - carry), 0, 0);
    // giver's hands: from the doorway (+x), fingers forward (−x), thumbs on top of the loaf's outer edges
    const lw = lpos.clone().add(V(.115, .012, -.05)), rw = (t < tb[2] + .1 ? rpos : rposM).clone().add(V(.115, .012, .05));
    const rwOut = rw.clone().lerp(rw.clone().add(V(.18, .03, -.02)), give);
    poseHand(H1.gl, lw, V(-1, -.15, .25), V(.15, 1, .1), .55, .55);
    poseHand(H1.gr, t < tb[2] + .1 ? rw : rwOut, V(-1, -.15, -.25), V(.15, 1, -.1), .55 * (1 - give) + .15 * give, .55 * (1 - give));
    // receiver: an open hand from the street, palm up, waiting; it closes round the half and draws back a little
    const rvw = RVpalm.clone().add(V(-.07, -.01, .02)).add(V(-.12 * away, -.02 * away, .03 * away)).add(V(0, .015 * Math.sin((t - T.b1) * 1.3), 0) .multiplyScalar(1 - take));
    poseHand(H1.rv, rvw.add(V(0, .03 * (1 - ss(tb[1] - .4, tb[1] + .3, t)), 0)), V(1, .12, -.15), V(0, -1, .05), .12 + .55 * take, .3 + .4 * take);
    // light: the room behind (bright doorway), a warm rim from the threshold lamp
    // the light is behind the hands: the lit room through the doorway (they read as silhouettes with a warm rim)
    ROOM.pos.set(-.3, 1.25, DZ); ROOM.k.value = 9; DYN[0].set(-1.15, 1.2, DZ, 2.6); POOL[0].set(-1.4, 0, DZ, 2.2); POOLN[0].set(-1, 0, 0, 0);
    hemi.intensity = .45; setLamp(L.room, V(-.7, 1.3, DZ), .35);
    film.dofCfg.focus = cam.position.distanceTo(LOAF0); film.dofCfg.aperture = 5.5;
    for (let i = 0; i < 18; i++) { const r = MSEED[i], u = (r[0] + (t - T.b1) * .05 * (1 + r[3])) % 1;   // a few motes in the doorway's light
      moteSet(i, [-1.55 - r[1] * .5, .9 + u * .7, DZ - .35 + r[2] * .7, .45 * bump(0, 1, u)]); }
  }
  const KB1 = [{ t: T.b1, p: V(-2.92, 1.1, DZ + .24), l: V(-1.75, 1.08, DZ - .02), f: 40 }, { t: T.b2, p: V(-2.8, 1.1, DZ + .13), l: V(-1.75, 1.07, DZ + .03), f: 39 }];

  // ---------------------------------------------------------------- insert 2 (「목마를 때에」): water poured into a bowl that catches the
  // lamp — on the stone bench by the middle door (EV.E2), a clay lamp burning just behind the bowl; the jug in a hand from above left
  const BZ = EV.E2.z - 2.45, BENCH = V(-1.66, .42, BZ);
  const bowl2 = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.05, .002], [.085, .02], [.11, .055], [.122, .085], [.126, .09], [.118, .092]].map(([r, y]) => new THREE.Vector2(r, y)), 32), std('#7e5236', 'plain', { side: THREE.DoubleSide }));
  bowl2.position.copy(BENCH); bowl2.castShadow = bowl2.receiveShadow = true; bowl2.visible = false; S.add(bowl2);
  const waterU = { uT: { value: 0 }, uImp: { value: new THREE.Vector2() }, uRip: { value: 0 } };
  const waterM = new THREE.ShaderMaterial({ transparent: false, uniforms: waterU,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform float uT, uRip; uniform vec2 uImp;
      void main(){ float d = length(vP - uImp), r = length(vP); float ring = sin(d * 38. - uT * 14.) * exp(-d * 3.5) * uRip;
        vec3 c = mix(vec3(.05, .045, .05), vec3(.12, .09, .07), smoothstep(.12, .0, r)) + vec3(1., .72, .4) * max(ring, 0.) * .35; gl_FragColor = vec4(c, 1.); }` });
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 40), waterM); water.rotation.x = -Math.PI / 2; water.visible = false; S.add(water);
  const jug = new THREE.Group(); { const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.06, .004], [.085, .05], [.088, .1], [.06, .16], [.038, .19], [.042, .215], [.05, .22]].map(([r, y]) => new THREE.Vector2(r, y)), 28), std('#8e5a3a', 'plain', { side: THREE.DoubleSide }));
    jug.add(body); const hd = new THREE.Mesh(new THREE.TorusGeometry(.05, .011, 8, 16, Math.PI * 1.15), std('#8e5a3a')); hd.position.set(-.07, .15, 0); hd.rotation.z = Math.PI * .45; jug.add(hd);
    jug.traverse(o => { if (o.isMesh) o.castShadow = true; }); jug.visible = false; S.add(jug); }
  const JLIP = V(.05, .222, 0);                       // the lip (jug frame), on its +x side
  const H2 = hand3d(true, sleeveCols.b); H2.userData.left = true;
  const streamU = { uT: { value: 0 }, uK: { value: 0 } };
  const streamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: streamU,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; uniform float uT, uK; void main(){ float s = .55 + .45 * sin(vU.y * 60. + uT * 22.) * sin(vU.y * 23. - uT * 9.); float e = 1. - abs(vU.x - .5) * 2.;
      gl_FragColor = vec4(vec3(1., .78, .5) * (.3 + .7 * s) * e * uK * .9, 1.); }` });
  const stream = new THREE.Mesh(new THREE.BufferGeometry(), streamM); stream.visible = false; stream.renderOrder = 6; S.add(stream);
  const reflM = new THREE.MeshBasicMaterial({ map: glowTex, color: col('#ffd49a', 0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const refl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), reflM); refl.visible = false; refl.renderOrder = 7; S.add(refl);
  const LAMP2 = V(-1.56, .42, BZ - .2);               // the clay lamp on the bench behind the bowl
  const lamp2 = new THREE.Mesh(lampG, std('#9a6e4a')); lamp2.position.copy(LAMP2).add(V(0, .03, 0)); lamp2.rotation.y = Math.PI / 2; lamp2.visible = false; S.add(lamp2);
  function insert2(t) {
    const tw = T.water, tilt = sine(ss(tw[0], tw[0] + .55, t)) * (1 - sine(ss(tw[2] - .5, tw[2], t))), pour = ss(tw[0] + .35, tw[0] + .6, t) * (1 - ss(tw[2] - .45, tw[2] - .2, t));
    const level = .012 + .052 * ss(tw[0] + .45, tw[2] - .2, t);
    bowl2.visible = true; lamp2.visible = true;
    // the jug: pivot near its base, above the bowl to the left, tilting toward the bowl (+z on screen-left? the bowl is at +x)
    const J0 = BENCH.clone().add(V(-.17, .2, .02)), ang = .35 + 1.05 * tilt;
    jug.visible = true; jug.scale.setScalar(.72); jug.position.copy(J0).add(V(0, .025 * tilt, 0)); jug.rotation.set(0, 0, -ang); jug.updateMatrixWorld(true);
    const lip = JLIP.clone().applyMatrix4(jug.matrixWorld);
    // the hand round the handle (handle at jug-frame (−.07, .15)): wrist behind it, fingers wrapping, thumb on top
    const hw = V(-.135, .17, .0).applyMatrix4(jug.matrixWorld), hf = V(1, -.25, 0).applyAxisAngle(V(0, 0, 1), -ang).normalize();
    poseHand(H2, hw, hf.clone().add(V(0, 0, -.15)), V(0, .3, 1).normalize(), .82, .6);
    // water surface (rises), the stream from the lip to the surface (a falling arc), its ripples
    const wy = BENCH.y + level; water.visible = true; water.position.set(BENCH.x, wy, BENCH.z); const wr = .085 + (.12 - .085) * clamp((level - .02) / .065); water.scale.setScalar(wr);
    const imp = V(BENCH.x - .03, wy, BENCH.z + .01); waterU.uT.value = t; waterU.uRip.value = pour; waterU.uImp.value.set((imp.x - BENCH.x) / wr, -(imp.z - BENCH.z) / wr);
    if (pour > 0) { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(lerp(lip.x, imp.x, u), lerp(lip.y, imp.y, u * u) + .02 * Math.sin(Math.PI * u) * (1 - u), lerp(lip.z, imp.z, u))); }
      stream.geometry.dispose(); stream.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .0055, 6); stream.visible = true; streamU.uT.value = t; streamU.uK.value = pour; }
    // the lamp's flame, and its reflection in the water (where the mirror image of the flame shows on the surface, seen from the camera)
    const flame = LAMP2.clone().add(V(-.03, .11, 0)); dynFlame(flame, 1.3, 1.2, 1.5);
    const mir = V(flame.x, 2 * wy - flame.y, flame.z), d = mir.clone().sub(cam.position), s = (wy - cam.position.y) / d.y, hit = cam.position.clone().addScaledVector(d, s);
    const rr = Math.hypot(hit.x - BENCH.x, hit.z - BENCH.z);
    refl.visible = true; refl.position.copy(hit).add(V(0, .001, 0)); refl.rotation.set(-Math.PI / 2, 0, 0); refl.scale.set(.05, .05, 1);
    reflM.color.copy(col('#ffd49a', 2.2 * (1 - ss(wr * .8, wr, rr)) * ss(.015, .03, level) * (1 - .35 * pour)));
    DYN[0].set(flame.x, flame.y, flame.z, 1.6); DYN[1].set(-.6, 1.35, EV.E2.z, 2.4); POOL[0].set(-1.4, 0, EV.E2.z, 1.8); POOLN[0].set(-1, 0, 0, 0);
    setLamp(L.hand, flame, .45);
    film.dofCfg.focus = cam.position.distanceTo(BENCH.clone().add(V(0, .06, 0))); film.dofCfg.aperture = 5.5;
  }
  const KB2 = [{ t: T.b2, p: V(-2.62, .74, BZ + .78), l: V(-1.68, .58, BZ - .04), f: 36 }, { t: T.b3, p: V(-2.56, .72, BZ + .66), l: V(-1.7, .57, BZ - .05), f: 35 }];

  // ---------------------------------------------------------------- insert 3 (「나그네 되었을 때에 영접하였고」): a door opens and its light
  // falls on a traveller's dusty sandalled feet — the south house (EV.E1); a spotlight in the room, shadowed by the door leaf and jambs
  const FZ = EV.E1.z, doorSpot3 = new THREE.SpotLight(col('#ffb066'), 0, 14, .85, .35, 1.4);
  doorSpot3.position.set(.9, 1.55, FZ); doorSpot3.target.position.set(-3.5, 0, FZ); doorSpot3.castShadow = true; doorSpot3.shadow.mapSize.set(2048, 2048);
  doorSpot3.shadow.bias = -.0006; doorSpot3.shadow.normalBias = .02; doorSpot3.shadow.radius = 3; doorSpot3.shadow.camera.near = .3; doorSpot3.shadow.camera.far = 14; doorSpot3.visible = false; S.add(doorSpot3, doorSpot3.target);
  const dustM = std('#7a5a42'), soleM = std('#3a2a1e'), strapM = std('#4a3424'), hemM = std('#6e6050', 'plain', { side: THREE.DoubleSide });
  function foot() { const g = new THREE.Group(), body = new THREE.Mesh(K.roundedBox(.092, .06, .24, .028, 3), dustM); body.position.set(0, .045, -.08);
    { const p = body.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = clamp((-z - .02) / .1); p.setY(i, p.getY(i) * (1 - .45 * k)); p.setX(i, p.getX(i) * (1 + .12 * k)); } body.geometry.computeVertexNormals(); }
    g.add(body); const ank = new THREE.Mesh(new THREE.CapsuleGeometry(.031, .2, 3, 10), dustM); ank.position.set(0, .2, .0); g.add(ank);
    const sole = new THREE.Mesh(K.roundedBox(.104, .014, .268, .02, 2), soleM); sole.position.set(0, .007, -.08); g.add(sole);
    for (const [z, w] of [[-.14, .1], [-.05, .104]]) { const s = new THREE.Mesh(new THREE.TorusGeometry(w / 2, .006, 4, 14, Math.PI), strapM); s.position.set(0, .016, z); s.scale.set(1, .9, 1); g.add(s); }
    const ar = new THREE.Mesh(new THREE.TorusGeometry(.043, .006, 4, 16), strapM); ar.rotation.x = Math.PI / 2; ar.position.set(0, .085, .01); g.add(ar);
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.visible = false; S.add(g); return g; }
  const FL = foot(), FR = foot();
  const hem = new THREE.Mesh(new THREE.LatheGeometry([[.24, 0], [.235, .06], [.22, .3], [.21, .7]].map(([r, y]) => new THREE.Vector2(r, y)), 32), hemM); hem.scale.set(1, 1, .7); hem.castShadow = true; hem.visible = false; S.add(hem);
  { const p = hem.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), f = 1 + .06 * Math.sin(a * 9) * (1 - y); p.setX(i, x * f); p.setZ(i, z * f); } hem.geometry.computeVertexNormals(); }
  const FEET0 = { l: V(-2.42, 0, FZ - .14), r: V(-2.62, 0, FZ + .13) }, STEP = V(-1.98, 0, FZ + .1);   // he faces the door (+x)
  function insert3(t) {
    const ts = T.strD, open = eio((t - ts[0]) / (ts[1] - ts[0])), st = (t - ts[2]) / (ts[3] - ts[2]), stp = sine(clamp(st)), lift = Math.sin(Math.PI * clamp(st));
    EV.E1.leaf.rotation.y = -1.4 * open;
    doorSpot3.visible = true; doorSpot3.intensity = 70 * ss(0, .15, open);
    const yaw = -Math.PI / 2;   // a foot built along −z turned to face +x
    const place = (g, p, pitch = 0, y = 0) => { g.visible = true; g.position.set(p.x, y, p.z); g.rotation.set(0, yaw, 0); g.rotateX(pitch); };
    place(FL, FEET0.l);
    const rp = FEET0.r.clone().lerp(STEP, stp); place(FR, rp, -.35 * lift * (1 - stp) + .12 * lift * stp, .07 * lift + .085 * ss(.6, 1, clamp(st)) * 0);
    hem.visible = true; hem.position.set(lerp(-2.52, -2.26, stp), .2, lerp(FZ, FZ + .04, stp)); hem.rotation.set(0, 0, 0);
    // dust in the beam (only where the light now is), a warm bounce off the ground onto the feet
    for (let i = 0; i < 26; i++) { const r = MSEED[i], u = (r[0] + (t - T.b3) * .03 * (1 + r[3])) % 1, x = -1.5 - r[1] * 1.3, z = FZ + (r[2] - .5) * .9 * (1 + (-1.5 - x) * .6), y = .05 + u * .9;
      moteSet(i, [x, y, z, .5 * open * bump(0, 1, u) * (Math.abs(z - FZ) < .4 + (-1.4 - x) * .55 ? 1 : 0)]); }
    DYN[0].set(-1.9, .25, FZ, 1.3 * open); DYN[1].set(-2.4, .5, FZ - 1.2, .25);
    setLamp(L.room, V(.4, 1.5, FZ), .5 * open);
    film.dofCfg.focus = cam.position.distanceTo(V(-2.45, .1, FZ)); film.dofCfg.aperture = 5;
  }
  const KB3 = [{ t: T.b3, p: V(-3.5, .14, FZ - .34), l: V(-1.6, .02, FZ + .05), f: 34 }, { t: T.c0, p: V(-3.34, .135, FZ - .28), l: V(-1.6, .02, FZ + .06), f: 33 }];   // low, looking down along the stones: feet and the light, the hem cut by the frame

  // ---------------------------------------------------------------- C: the lamp-bearers (small, backs) — walk, stop; a breath of wind
  // sways every flame at once and the lamps lift a little; then the lights rise from every lamp and gather into one light
  const LB = [['#3e352c', '#4a4034', false, 1.74], ['#2c3040', '#4a4236', true, 1.6], ['#3a2e26', '#4e4434', false, 1.72], ['#32362c', '#463c30', false, 1.68], ['#3a3230', '#4a4030', true, 1.58]].map(([robe, cl, woman, h], i) => {
    const g = woman ? P.robeMan({ h, broad: .92, mat: pm(robe), cloth: pm(cl), face: faceM, head: 'veil' }) : (() => { const m = P.robeMan({ h, broad: 1.04, mat: pm(robe), cloth: pm(cl), face: faceM, head: 'cloth', kind: 'stand' }); P.headwear(m, 'cloth', { dark: faceM, mat: pm(cl) }); return m; })();
    g.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; } }); g.visible = false; S.add(g); return { g, s: g.userData.s, ph: i * .19 }; });
  const LBP = [[-4.0, -47.0], [-5.2, -47.8], [-3.6, -49.0], [-4.7, -49.9], [-5.6, -51.0]];
  const LBW = LB.map((F, i) => { const [x, z] = LBP[i]; return mkWalk([[x, z], [x - .05, z - 1.3], [x - .05, z - 2.6]], T.c0 - 2.5 + i * .15, T.lbStop + i * .12, F.s, 1.0); });
  const lbLamp = LB.map(() => { const m = new THREE.Mesh(lampG, std('#9a6e4a')); m.visible = false; S.add(m); return m; });
  const wind = t => bump(T.sway[0], T.sway[1], t) * (.7 + .3 * Math.sin((t - T.sway[0]) * 9));   // one breath for every flame
  const lift = t => .085 * ss(T.lift[0], T.lift[1], t);
  function setupBearers(t) { LB.forEach((F, i) => { const w = walkPose(F, LBW[i], t); place(F.g, w.p.x, w.p.z, w.yaw); F.g.visible = true;
      const up = lift(t), look = ss(T.look[0] + i * .15, T.look[1] + i * .15, t);
      P.pose(F.g, { ...w.pose, head: [.05 + .4 * look, 0], lean: w.pose.lean - .03 * look, hands: [V(-.1, 1.02 + up / F.s, -.3), V(.08, 1.0 + up / F.s, -.26)], handsW: [1, .75] });
      const h = handW(F.g, 0), h2 = handW(F.g, 1), hp = h.clone().lerp(h2, .45);   // the lamp held in both hands at the chest
      lbLamp[i].visible = true; lbLamp[i].position.copy(hp).add(V(0, .03, 0)); lbLamp[i].rotation.set(0, F.g.rotation.y, 0);
      const fp = hp.clone().add(V(.03 * wind(t), .095, 0)).addScaledVector(fwdOf(F.g.quaternion), .05); dynFlame(fp, 1.1, 1.1, 1.1); DYN[2 + i].set(fp.x, fp.y, fp.z, 1.4); F.fp = fp; }); }
  // the rising lights: one from every visible lane lamp + one from each bearer's lamp; they lift, drift together and gather at G
  const G = V(-4.6, 11.5, -66);
  const RISE = [];
  function riseLights(t) { const out = []; const sources = LANE.map(({ Lm }) => V(Lm.x, Lm.y + .08, Lm.z)).concat(LB.map(F => F.fp || V()));
    sources.forEach((p0, i) => { const r = rng(500 + i), d0 = T.rise[0] + (i % 9) * .17 + r() * .5, dur = 4.6 + r() * 1.4, u = (t - d0) / dur; if (u <= 0) { out.push({ p: p0, k: 0, born: 0 }); return; }
      const e = eio(u), mid = p0.clone().lerp(G, .45).add(V((r() - .5) * 4, 3 + r() * 3, (r() - .5) * 3)), q = p0.clone().lerp(mid, e).lerp(mid.clone().lerp(G, e), e);
      out.push({ p: q, k: ss(0, .12, u) * (1 - ss(.86, 1, u)), arrived: ss(.8, 1, u), born: 1 }); });
    return out; }

  // ---------------------------------------------------------------- cameras
  function hermite(keys, t, f) {
    const n = keys.length;
    const tan = j => { if (j === 0) return keys[0].go ? f(keys[1]).clone().sub(f(keys[0])).divideScalar(keys[1].t - keys[0].t) : f(keys[0]).clone().multiplyScalar(0);
      if (j === n - 1) return keys[n - 1].stop ? f(keys[n - 1]).clone().multiplyScalar(0) : f(keys[n - 1]).clone().sub(f(keys[n - 2])).divideScalar(keys[n - 1].t - keys[n - 2].t);
      return f(keys[j + 1]).clone().sub(f(keys[j - 1])).divideScalar(keys[j + 1].t - keys[j - 1].t); };
    if (t <= keys[0].t) return f(keys[0]).clone().addScaledVector(tan(0), t - keys[0].t);
    if (t >= keys[n - 1].t) return f(keys[n - 1]).clone().addScaledVector(tan(n - 1), t - keys[n - 1].t);
    let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++;
    const k0 = keys[i], k1 = keys[i + 1], h = k1.t - k0.t, u = (t - k0.t) / h, u2 = u * u, u3 = u2 * u;
    return f(k0).clone().multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(tan(i), (u3 - 2 * u2 + u) * h).addScaledVector(f(k1), -2 * u3 + 3 * u2).addScaledVector(tan(i + 1), (u3 - u2) * h); }
  // two-key insert moves: a constant slow drift (the shot is cut in and out of in motion)
  const lin = (K2, t) => { const k = (t - K2[0].t) / (K2[1].t - K2[0].t); return { p: K2[0].p.clone().lerp(K2[1].p, k), l: K2[0].l.clone().lerp(K2[1].l, k), f: lerp(K2[0].f, K2[1].f, k) }; };
  // A: low in lane A, a slow dolly with a slight crab — lamps at the doors pass close (in focus) and recede into bokeh
  const KA = [{ t: T.a0, p: V(-4.0, .62, 1.2), l: V(-3.55, .55, -12), f: 44, go: true }, { t: T.a0 + 5.25, p: V(-4.15, .64, -2.4), l: V(-3.7, .6, -16), f: 44 }, { t: T.b1, p: V(-4.3, .66, -6.0), l: V(-3.85, .66, -20), f: 44 }];
  // C: from far down the lane, low; a slow push; with Q20 a crane up and tilt up after the rising lights (never above ~4.6 m)
  const KC = [{ t: T.c0, p: V(-4.5, 1.75, -32.0), l: V(-4.45, 1.3, -60), f: 27, go: true }, { t: T.c0 + 2.85, p: V(-4.5, 1.77, -33.0), l: V(-4.45, 1.35, -60), f: 27 },
    { t: T.rise0, p: V(-4.5, 1.82, -34.1), l: V(-4.45, 1.6, -60), f: 28 }, { t: T.rise0 + 4, p: V(-4.5, 2.4, -35.2), l: V(-4.45, 4.0, -62), f: 31 },
    { t: T.rise0 + 8, p: V(-4.5, 3.4, -36.1), l: V(-4.5, 7.6, -64), f: 34 }, { t: T.end, p: V(-4.5, 4.1, -36.6), l: V(-4.55, 9.6, -65), f: 35 }];
  const camAt = (shot, t) => { if (shot === 'b1') return lin(KB1, t); if (shot === 'b2') return lin(KB2, t); if (shot === 'b3') return lin(KB3, t);
    const KS = shot === 'a' ? KA : KC; return { p: hermite(KS, t, k => k.p), l: hermite(KS, t, k => k.l), f: hermite(KS, t, k => V(k.f, 0, 0)).x }; };
  function setCam(c) { cam.position.copy(c.p); cam.up.set(0, 1, 0); cam.lookAt(c.l); cam.fov = c.f; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }

  // ---------------------------------------------------------------- one frame
  const DYN = WU.uDyn.value, POOL = WU.uPool.value, POOLN = WU.uPoolN.value;
  const flames = { n: 0 };
  function dynFlame(pos, k, sc = 1, hs = .95) { const i = NL + flames.n++; if (flames.n > NDY) return; setFlame(i, pos, k, sc, hs); }
  function setLamp(Lp, pos, power) { Lp.pos.copy(pos); Lp.power = power; }
  const moteSet = (i, q) => { motes.geometry.attributes.position.setXYZ(i, q[0], q[1], q[2]); motes.geometry.attributes.aK.setX(i, q[3]); };
  const SKY0 = { top: sky.u.top.value.clone(), mid: sky.u.mid.value.clone(), horizon: sky.u.horizon.value.clone() };
  const FOG0 = film.atmos.color.clone(), FOGU0 = (film.atmos.colorUp || film.atmos.color).clone(), HEMI0 = hemi.color.clone();
  let BOK = [], FLARE = null;   // 2D overlays for this frame (bokeh discs, the flare), built in setup, drawn after the render
  function setup(shot, t) {
    for (const d of DYN) d.set(0, 0, 0, 0); for (const p of POOL) p.set(0, 0, 0, 0); WU.uGate.value.set(0, 0, 0, 0); WU.uRest.value.set(0, 0, 0, 0);
    for (let i = 0; i < NS; i++) WU.uSegF.value[i].set(-1, 1, 0, 1);
    flames.n = 0; for (let i = NL; i < NL + NDY; i++) { core.geometry.attributes.aK.setX(i, 0); halo.geometry.attributes.aK.setX(i, 0); }
    for (const k of ['door', 'room', 'gate', 'hand', 'knock', 'rest']) L[k].power = 0; for (const l of L.lb) l.power = 0; for (const l of L.near) l.power = 0;
    for (let i = 0; i < NG * 4; i++) gk[i] = 0;
    for (let i = 0; i < NM; i++) motes.geometry.attributes.aK.setX(i, 0);
    for (const g of [H1.gl, H1.gr, H1.rv, H2, FL, FR, hem, loafL, loafR, bowl2, water, jug, stream, refl, lamp2, ...lbLamp, sunCore, sunHalo]) g.visible = false;
    for (const F of LB) F.g.visible = false; doorSpot3.visible = false;
    for (const k of ['E1', 'E2', 'E3']) EV[k].leaf.rotation.y = -1.3; ROOM.k.value = 0; ROOM.pos.set(0, .95, -3);
    WU.uLampsOn.value = 1; clayMesh.visible = true;
    const sw = shot === 'c' ? wind(t) : 0;
    for (let i = 0; i < NL; i++) { const fl = .9 + .1 * Math.sin(t * 6.1 + i * 1.7) * Math.sin(t * 3.3 + i * .9), Lm = LAMPS[i];
      core.geometry.attributes.aK.setX(i, fl * .6); halo.geometry.attributes.aK.setX(i, fl * .6);
      for (const p of [core, halo]) p.geometry.attributes.position.setXYZ(i, Lm.x + .035 * sw, Lm.y + .06 + .005 * sw, Lm.z); }
    for (const w of WINS) setGlow(1000 + w.i, w.lit ? .5 + .2 * ((w.i * 37) % 7) / 7 : 0);
    for (const d of DOORS) setGlow(d.i, d.lamp ? (((d.i * 53) % 4 === 0) ? .45 : .12) : 0);
    // the deep-blue night (brighter than round 1: a and c sat at 61–67)
    Object.assign(film.look, look0, { exposure: look0.exposure * 1.55, shadowTint: col('#8fb6d8'), saturation: 1.08 });
    film.atmos.density = atm0.density * .8; film.atmos.falloff = atm0.falloff; film.bloomCfg.strength = .12; moonL.intensity = 1.25; hemi.intensity = 1.05;
    sky.u.top.value.copy(SKY0.top); sky.u.mid.value.copy(SKY0.mid); sky.u.horizon.value.copy(SKY0.horizon); sky.u.stars.value = .45; sky.u.sunGlow.value.copy(col('#ffcf8a', 0)); sky.u.sunColor.value.copy(col('#fff1d0', 0));
    film.atmos.color.copy(FOG0); (film.atmos.colorUp || film.atmos.color).copy(FOGU0); hemi.color.copy(HEMI0); gateGlowM.color.copy(col('#ffc27a', 0));
    setCam(camAt(shot, t)); BOK = []; FLARE = null;
    if (shot === 'a') setupA(t); else if (shot === 'b1') insert1(t); else if (shot === 'b2') insert2(t); else if (shot === 'b3') insert3(t); else setupC(t);
    for (const a of ['position', 'aK', 'aS']) { core.geometry.attributes[a].needsUpdate = true; halo.geometry.attributes[a].needsUpdate = true; }
    motes.geometry.attributes.position.needsUpdate = true; motes.geometry.attributes.aK.needsUpdate = true; gTex.needsUpdate = true;
  }
  // bokeh for every visible lane lamp: a disc whose size follows the depth of field (energy kept: a big disc is fainter)
  function laneBokeh(k = 1, sway = 0, skip = null) { const fw = fwdOf(cam.quaternion);
    for (const { Lm, i } of LANE) { if (skip && skip(i)) continue; const p = V(Lm.x + .035 * sway, Lm.y + .09, Lm.z), d = p.clone().sub(cam.position).dot(fw); if (d < .3) continue;
      if (!visible(cam.position, p)) continue; BOK.push({ p, k: k * (.9 + .1 * Math.sin(i * 2.1 + d)), d }); } }
  function setupA(t) {
    film.dofCfg.focus = 2.6; film.dofCfg.aperture = 3.2; laneBokeh(1);
    // the nearest few lamps light the walls and the ground warm (in-scatter in the haze)
    const c = LANE.map(({ Lm, i }) => [cam.position.distanceTo(V(Lm.x, Lm.y, Lm.z)), Lm]).filter(([d, Lm]) => Lm.z < cam.position.z + .5).sort((a, b) => a[0] - b[0]);
    c.slice(0, 8).forEach(([d, Lm], k) => setLamp(L.near[k], V(Lm.x, Lm.y + .1, Lm.z), .5 * (1 - ss(6, 14, d))));
  }
  function setupC(t) {
    film.dofCfg.aperture = 2.4;
    setupBearers(t);
    const rk = ss(T.rise[0], T.end, t), gl = ss(T.rise[0] + 2.5, T.end - 1.2, t), arrive = riseLights(t);
    // focus: on the bearers → (Q20) racked near so the lane dissolves into bokeh → back out to the gathered light
    const fB = cam.position.distanceTo(V(-4.6, 1.2, -49)), fN = 3.2, fG = cam.position.distanceTo(G);
    const rackIn = sine(ss(T.rise0 + .1, T.rise0 + 1.6, t)), rackOut = sine(ss(T.rise0 + 6.2, T.rise0 + 8.6, t));
    film.dofCfg.focus = lerp(lerp(fB, fN, rackIn), fG, rackOut); film.dofCfg.aperture = 2.4 + 1.4 * rackIn * (1 - rackOut);
    laneBokeh(1 - .35 * rk, wind(t));
    for (const F of LB) BOK.push({ p: F.fp.clone(), k: 1.1, d: F.fp.clone().sub(cam.position).dot(fwdOf(cam.quaternion)) });
    let got = 0; for (const a of arrive) { if (!a.born) continue; got += a.arrived; if (a.k > .01) BOK.push({ p: a.p, k: a.k * 1.1, d: a.p.clone().sub(cam.position).dot(fwdOf(cam.quaternion)), rise: 1 }); }
    const share = clamp(got / Math.max(1, arrive.length) * 1.25);
    // the gathered light: grows as the lights arrive; a low sun-like glow over the lane end with a flare; the sky warms round it
    const gk = Math.max(share, .15 * gl) * gl + .5 * share;
    if (gk > 0) { sunCore.visible = sunHalo.visible = true; for (const m of [sunCore, sunHalo]) { m.position.copy(G); m.quaternion.copy(cam.quaternion); }
      sunCore.scale.setScalar(.9 + 1.3 * gk); sunHalo.scale.setScalar(2.4 + 2.8 * gk); sunCore.material.color.copy(col('#fff2d8', 2.4 * gk)); sunHalo.material.color.copy(col('#ffb862', .4 * gk));
      FLARE = { p: G.clone(), k: gk }; }
    setLamp(L.gate, G, 3.5 * gk); WU.uGateD.value.copy(G).sub(V(-4.5, 0, -45)).normalize(); WU.uGate.value.set(.7 * gk, 80, 0, 0);
    // the sky: warm gold only round the light; the zenith stays night blue (r1: "the night sky turned into a golden day")
    sky.u.sunDir.value.copy(G).sub(cam.position).normalize(); sky.u.sunGlow.value.copy(col('#ffc27a', .8 * gk)); sky.u.stars.value = .45 * (1 - .5 * gk);
    sky.u.horizon.value.copy(SKY0.horizon).lerp(col('#b07850', .85), .4 * gk); sky.u.mid.value.copy(SKY0.mid).lerp(col('#4a4e66', .75), .25 * gk);
    film.atmos.color.copy(FOG0).lerp(col('#5a4436', .5), .25 * gk); hemi.color.copy(HEMI0).lerp(col('#d0a878'), .4 * gk);
    // brightness only rises through Q20: exposure creeps up with the light
    film.look.exposure = look0.exposure * (1.55 + .12 * rk + .08 * gk); film.atmos.density = atm0.density * (.8 - .25 * gk); film.bloomCfg.strength = .12 + .08 * gk;
    for (let i = 0; i < 20; i++) { const r = MSEED[i], u = (r[0] + t * .04) % 1, p = V(-4.5 + (r[1] - .5) * 3, 1 + u * 9 * rk, -50 - r[2] * 14); moteSet(i, [p.x, p.y, p.z, .35 * rk * bump(0, 1, u)]); }
  }

  // ---------------------------------------------------------------- draw: the 3D frame, then the bokeh and the flare (2D, additive)
  const bokehSprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 63);
    gr.addColorStop(0, 'rgba(255,196,120,.8)'); gr.addColorStop(.7, 'rgba(255,184,108,.7)'); gr.addColorStop(.88, 'rgba(255,200,130,.78)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 63, 0, 6.283); g.fill(); return c; })();
  function drawBokeh(ctx) {
    const f = film.dofCfg.focus, A = film.dofCfg.aperture; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const b of BOK) { if (b.d < .25) continue; const s = b.p.clone().project(cam); if (s.z > 1 || Math.abs(s.x) > 1.3 || Math.abs(s.y) > 1.3) continue;
      const x = (s.x + 1) / 2 * W, y = (1 - s.y) / 2 * H, coc = Math.abs(1 - f / b.d) * A * H * .012, r = clamp(coc, 3.5, b.rise ? H * .022 : H * .055);
      const fogK = Math.exp(-b.d * .01), a = clamp(b.k * fogK * (b.rise ? 34 : 22) / (r + 6), 0, .9);
      ctx.globalAlpha = a; ctx.drawImage(bokehSprite, x - r, y - r, 2 * r, 2 * r); }
    ctx.restore(); }
  function drawFlare(ctx) { if (!FLARE) return; const s = FLARE.p.clone().project(cam); if (s.z > 1) return; const x = (s.x + 1) / 2 * W, y = (1 - s.y) / 2 * H, k = FLARE.k;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const st = ctx.createLinearGradient(x - W * .6, 0, x + W * .6, 0); st.addColorStop(0, 'rgba(255,190,120,0)'); st.addColorStop(.5, `rgba(255,214,160,${.12 * k})`); st.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = st; ctx.fillRect(x - W * .6, y - 1.5, W * 1.2, 3);   // the anamorphic streak through the source
    const cx = W / 2, cy = H / 2;
    for (const [u, r, c, a] of [[.55, 34, '255,200,140', .12], [1.25, 58, '170,210,230', .07], [1.7, 22, '255,180,110', .1], [2.2, 90, '200,170,140', .05]]) {
      const gx = x + (cx - x) * u, gy = y + (cy - y) * u, g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r * (W / 1080)); g.addColorStop(0, `rgba(${c},${a * k})`); g.addColorStop(.8, `rgba(${c},${a * k * .6})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, r * (W / 1080), 0, 6.283); ctx.fill(); }
    ctx.restore(); }
  function frame(t, shot) { setup(shot, t); S.updateMatrixWorld(true); if (!window.__NOREN) film.render(t); }
  function draw(ctx, t, shot) { frame(t, shot); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(film.canvas, 0, 0, W, H); drawBokeh(ctx); drawFlare(ctx); ctx.restore(); }
  function stats(t, shot) { window.__NOREN = true; try { setup(shot, t); } finally { window.__NOREN = false; }
    const fw = fwdOf(cam.quaternion); let mk = 0; for (let i = 0; i < NM; i++) mk += motes.geometry.attributes.aK.getX(i);
    return { p: cam.position.toArray(), d: fw.toArray(), fov: cam.fov, motes: mk, bokeh: BOK.length, rising: BOK.filter(b => b.rise).length, flare: FLARE ? FLARE.k : 0 }; }
  function joints(t, shot) { window.__NOREN = true; try { setup(shot, t); } finally { window.__NOREN = false; } const out = {};
    const dir = m => V(0, 1, 0).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).toArray();
    for (const [n, F] of LB.map((F, i) => ['lb' + i, F])) { if (!F.g.visible) continue; const U = F.g.userData, q = []; for (const A of U.arms) q.push(dir(A.up), dir(A.fo)); for (const Lg of U.legs) q.push(dir(Lg.thigh), dir(Lg.shin)); out[n] = q; }
    for (const [n, g] of [['h1l', H1.gl], ['h1r', H1.gr], ['h1rv', H1.rv], ['h2', H2]]) { if (!g.visible) continue; const q = []; g.userData.fingers.forEach(ch => ch.forEach(s => q.push(dir(s)))); q.push(dir(g)); out[n] = q; }
    for (const [n, g] of [['fl', FL], ['fr', FR]]) if (g.visible) out[n] = [dir(g)];
    return out; }
  S.updateMatrixWorld(true);
  return { film, draw, frame, stats, joints, T, camAt, info: { lane: LANE.length, lamps: LAMPS.length } };
}
