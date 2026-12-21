// nocturne25.js — 「kingdom」 8부 마태복음 25장 (batch 10-4 C), film 1023.6 → 1062.1. Copied from nocturne3d.js (7-3 pilot, 2026-11-22)
// on 2026-12-04 — agent B owns nocturne3d.js; this copy keeps its night town (Remington nocturne: moonlit blue-green adobe, warm
// door lamps, haze in the lanes) and redraws the second half for the round-10 lines:
//   N36 「그날 왕은 그 나라 사람들에게 … 이렇게 말씀하실 것입니다.」 · L13/Q20b 마 25:35 · N36c 「그들은 그 일이 왕께 한 일인 줄은 몰랐다며 놀랍니다.」 ·
//   Q20 마 25:40 「… 지극히 작은 자 하나에게 한 것이 곧 내게 한 것이니라」. (The pilot's Q20a and N37 are gone from the script.)
// Look: Remington nocturne (moonlit blue-green adobe, warm door lamps, haze) → at Q20 the joined light lifts over the roofs like a low
// sun and the night turns to a warm morning (N180 is a village in a golden land). film_ref: 「용서받지 못한 자」(1992) nocturne ·
// 「반지의 제왕: 왕의 귀환」(2003) beacons (light passed from lamp to lamp, joined) · 「아라비아의 로렌스」(1962) the sunrise lifting over the edge.
// Skills (read, nothing edited): cinematic-3d (../lib3d/cine.js + kit.js: height fog, lamp in-scatter, bloom, DOF, grade),
//   cinecode/references/camera-moves.md (dolly · diagonal truck with a pan · push + crane-and-tilt), lineage-glow (lines of light
//   running from node to node and joining), canvas-film BODY-CHECK (the held thing on a planned path, both hands reach for it; one foot
//   lifts as a body turns) + people3d.js.
// Shots (every time from script `at` via beats(); the page's scene table cuts at Q20b and N36c):
//   a  N36  1023.6–1034.1  lane A at night, a lamp at every door (doors added every 3.4–5.4 m); a low dolly at 0.8 m/s behind a man
//                          with a lamp ~10 m ahead; a woman at her door turns her head as he passes.
//   b  Q20b 1034.1–1044.8  (cut) the street of doors from its north end: a diagonal truck south + pan, door by door — bread (north door),
//                          a bowl of water (middle), a stranger let in (south door). Pairs in profile; bread/bowl never leave a hand.
//   c  N36c 1044.8–1062.1  (cut) low behind four lamp-bearers (backs, mid distance): they walk, stop, turn to each other (surprised: a step
//                          round, a jolt, a hand to the chest) → Q20: each door lamp's light runs to the middle of the lane, one river to
//                          the far end; there it swells and lifts over the roofs like a low sun; they turn back to it and look up; crane
//                          1.9 → 2.55 m and tilt up; the sky warms (brightness 66 → 133, rising to the end).
// Sound cues (film s · length): a 1022.0 walker's steps on packed earth + lamp flame crackle (to 1034.4) · door-lamp flickers passing L/R
//   (1024–1034, one per door ~every 5 s) · b 1034.6 bread lifted (0.4) · 1035.9 bread taken, cloth rustle (0.6) · 1037.8 bowl lifted,
//   water slosh (0.5) · 1039.1 bowl changes hands (0.6) · 1040.2–1042.6 drinking, bowl lowered · 1037.6–1043.3 stranger's steps + staff
//   taps · 1040.9 door creaks open (1.6) · 1041.0 host's sleeve as he gestures in (0.8) · c 1042.4–1047.5 four people walking, lamps
//   swinging · 1047.4–1048.6 the turn: a scuff, a breath (surprise) · 1050.8–1054.1 light running lamp to lamp (soft tick per lamp, near
//   → far) · 1051.2–1055.4 the river swelling (low warm hum) · 1054.6–1061.6 the light lifting (rising tone, no impact) · 1053.9–1055.7
//   robes as they turn to it · 1054.1–1062.1 dawn air, first birds very far, fading up.
// 7c blind-check fixes (t > 34): Q20 MAJOR → light grows and rises, no aerial · sleeves closed (no hexagon rings) · bread/bowl on carried
// paths (no vanishing) · water receiver standing (no bell lump) · no bundle on the stranger (no ball of light) · N36c closer, a readable
// turn · N36 doors added and a moving camera.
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
// 10-5 이어 붙이기 2단계 (관리자 #152/#153): Q20b and N36c are no longer script lines. Their doors (bread · a bowl of water · a stranger let
// in) now play inside the N36 shot: film.html passes B.Q20b = N36 + 0.1 and B.N36c = Q20 − 0.3 (with their piece times), so shot B runs
// N36 → Q20 and shot C (the lamp-bearers, the lights joining and rising) from just before Q20. Shot A is no longer used in the film.
export function beats(B) {
  const pc = B.pc || {}, pq = (id, i, d) => (pc[id] && pc[id][i] != null ? pc[id][i] : d);
  const T = { a0: B.N36, b0: B.Q20b, c0: B.N36c, rise0: B.Q20, end: B.END };
  // A (N36): the man with the lamp walks ahead of us down lane A
  T.walk = [B.N36 - 1.6, B.Q20b + .8];
  // B (Q20b, two pieces: 「주릴 때 … 목마를 때」 / 「나그네 되었을 때」): reach · meet · back to the body
  const q2 = pq('Q20b', 1, B.Q20b + 7.2);
  T.bread = [B.Q20b + .45, B.Q20b + 1.75, B.Q20b + 2.75];
  T.water = [B.Q20b + 3.7, B.Q20b + 5.0, B.Q20b + 6.0];
  T.stranger = [q2 - .1, q2 + 2.3, B.N36c + .6];          // the host opens and steps back · the stranger at the threshold · inside (after the cut)
  // C (N36c, two pieces: 「그들은 그 일이」 / 「왕께 한 일인 줄은 몰랐다며 놀랍니다」 → Q20, three pieces)
  const n2 = pq('N36c', 1, B.N36c + 1.6);
  T.lbWalk = [B.N36c - 2.4, n2 + .9];                     // the lamp-bearers walk on down the lane … and stop
  T.turn = [n2 + 1.0, n2 + 1.95];                         // surprised, they turn to each other (staggered .16 s)
  T.look = [B.Q20 + 3.4, B.Q20 + 5.2];                    // they turn back to the light and look up at it
  T.branch = [B.Q20 + .3, B.Q20 + 3.6];                   // each door lamp's light runs to the middle of the lane (near → far)
  T.river = [B.Q20 + .7, B.Q20 + 4.9];                    // … and along it to the far end: one light
  T.rise = [B.Q20 + 4.1, B.END - .5];                     // it rises
  T.dawn = [B.Q20 + 3.4, B.END + .4];                     // the sky warms toward the golden morning (N180), slowly
  return T;
}

// ---- the sound sheet (motion/films/actions.mjs, SOUND.md): every on-screen action in the draw's clock (film s). B = the line times
// build() is handed (film.html: B25); [] for anything else. Times from beats(B) as build computes them (inline constants copied from the
// draw code, marked); each kept to the shot that shows it — film.html's S25: 'b' B.N36 → N36c, 'c' N36c → END + 1 (shot 'a' is not drawn).
export function actions(B) {
  if (!B || typeof B !== 'object' || [B.N36, B.Q20b, B.N36c, B.Q20, B.END].some(x => typeof x !== 'number')) return [];
  const T = beats(B), sp = ([a, b]) => ({ t: a, len: b - a }), at = g => (g[1] - g[0]).toFixed(1), st = T.stranger, n = 4;   // n: the four lamp-bearers (LB)
  const WIN = { b: [B.N36, T.c0], c: [T.c0, T.end + 1] };
  const L = [
    // b — the street of doors: the diagonal truck south + pan, door by door
    ['b', { t: T.b0, len: T.c0 - T.b0, kind: 'act', what: 'the camera trucks diagonally down the street of doors, panning from door to door' }],   // camera keys of shot b in build
    ['b', { t: T.bread[0], len: T.bread[2] - T.bread[0], kind: 'act', what: `at the north door a woman hands a loaf to a poor man (bread lifted, taken ${at(T.bread)} s in, cloth rustle)` }],
    ['b', { t: T.water[0], len: T.water[2] - T.water[0], kind: 'act', what: `at the middle door a man hands a bowl of water to a thirsty man (water sloshes, it changes hands ${at(T.water)} s in)` }],
    ['b', { t: T.water[2] + .1, len: 3.5, kind: 'act', what: 'he drinks from the bowl and lowers it (sips, water)' }],   // same as bowlAt / E2T's drink (water[2] + .1 … + 3.6) — keep in step
    ['b', { t: st[0] - 3.4, len: st[1] + .2 - (st[0] - 3.4), kind: 'act', what: 'a stranger with a staff walks up the street to the south door and stops on the threshold stone (steps, staff taps)' }],   // same as E3W in build
    ['b', { t: st[0] - .2, len: 1.6, kind: 'act', what: 'the south door swings open (wood creak)' }],   // same as STRDOOR.leaf in setupB
    ['b', { t: st[0] + .6, len: st[1] - .2 - (st[0] + .6), kind: 'act', what: 'the host steps back inside and gestures the stranger in (sleeve)' }],   // same as E3H's back / wave
    ['b', { t: T.b0 + 2.9, len: .75, kind: 'act', what: 'a shooting star streaks right → left across the night sky' }],   // same as METEORS / MDUR in build — keep in step
    // c — low behind the four lamp-bearers; the lights join and rise; the crane and tilt up
    ['c', { t: T.lbWalk[0], len: T.lbWalk[1] + .12 * (n - 1) - T.lbWalk[0], kind: 'act', what: 'four lamp-bearers walk on down the lane and stop (footsteps on packed earth, lamps swinging)' }],   // same as LBW (i·.18 / i·.12 stagger)
    ['c', { t: T.turn[0], len: .95 + .16 * (n - 1), kind: 'act', what: 'surprised, they turn to each other — a step round, a jolt, a hand to the chest (scuffs, robes, a breath)' }],   // same as LB anim (t0 = turn[0] + i·.16, .95 s)
    ['c', { ...sp(T.branch), kind: 'light', what: "each door lamp's light runs out to the middle of the lane, near → far (a soft tick per lamp)" }],
    ['c', { ...sp(T.river), kind: 'light', what: 'the lights join into one river of light running down the lane to the far end' }],
    ['c', { t: T.look[0], len: T.look[1] + .2 * (n - 1) - T.look[0], kind: 'act', what: 'they turn back to the light and look up at it (robes)' }],   // same as LB anim (kl, i·.2 stagger)
    ['c', { ...sp(T.rise), kind: 'light', what: 'the joined light swells and lifts over the roofs like a low sun' }],
    ['c', { t: T.rise0, len: 8.4, kind: 'act', what: 'the camera cranes up and tilts up to the rising light' }],   // camera keys of shot c (rise0 → rise0 + 8.4) in build
    ['c', { ...sp(T.dawn), kind: 'light', what: 'the night sky warms slowly toward a golden morning' }],
  ];
  return L.flatMap(([s, a]) => { const [w0, w1] = WIN[s], t0 = Math.max(a.t, w0), t1 = Math.min(a.t + a.len, w1);
    return t1 > t0 ? [{ ...a, t: t0, len: t1 - t0 }] : []; });
}

export async function build(W, H, B) {
  const T = beats(B);
  const film = new Film({
    W, H, dur: 1e4, fov: 68.3, near: .05, far: 3000,
    atmos: { density: .016, falloff: .085, base: 0, start: 2.5, color: col('#2a3c4c', .62), colorUp: col('#1e2c3a', .5),  max: 1600, scatter: 1, anisotropy: .78, phaseMix: .85 },
    bloom: { strength: .09, radius: 1.1, tint: col('#ffd6a4') },
    dof: { focus: 7, aperture: 2.2, maxCoc: 16 },
    look: { exposure: 1.78, contrast: 1.0, saturation: 1.04, lift: col('#020305'), shadowTint: col('#a6cad2'), highTint: col('#ffe6c4'), vignette: .3, grain: .014, ca: .12 },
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
  const NS = 24, ND = 18, NP = 6;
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
    uPt: { value: new THREE.Vector4(0, 0, 0, 0) },     // owner #132: the gathered light as a real point light (xyz, k), inverse-square
    uPocket: { value: new THREE.Vector4(-5.7, .6, -20.2, 1.3) },
  };
  const WARM_GLSL = `
    uniform sampler2D uLM; uniform vec4 uLMb; uniform float uLampsOn;
    uniform vec4 uDyn[${ND}]; uniform vec4 uPool[${NP}]; uniform vec4 uPoolN[${NP}];
    uniform vec4 uSegA[${NS}]; uniform vec4 uSegF[${NS}];
    uniform vec3 uWarm, uFlowC, uGateC, uGateD; uniform vec4 uGate, uRest, uPocket, uPt;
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
        float lit = smoothstep(sf.x + .4, sf.x - 3.2, u), hx = (u - sf.x + 1.) / 1.8, head = exp(-hx * hx) * smoothstep(.05, 1.6, sf.x) * (1. - smoothstep(L - 1.6, L - .05, sf.x));
        float trail = .38 + .62 * exp(-max(sf.x - u, 0.) / 11.);   // a bright running head, a gentler warm trail behind it
        f = max(f, exp(-d * d / (sf.w * sf.w)) * (lit * trail + 1.1 * head) * sf.z); }
      c += uFlowC * f * exp(-max(P.y, 0.) / 1.25) * (N.y > .5 ? 1. : .6);
      // the gate's warm light (Q20a →): a key from the gate's side, running down the lane (lit where z < front)
      if (uGate.x > 0.){ float run = smoothstep(uGate.y + 6., uGate.y - 4., P.z); float nl = max(dot(N, uGateD), 0.) * .85 + .15 * step(.5, N.y);
        float pk = 1. - uGate.z * (1. - smoothstep(.6, 1.8, length(P - uPocket.xyz) / uPocket.w));
        float lane = 1. - smoothstep(3.6, 14., abs(P.x + 4.5)), roof = 1. - step(.7, N.y) * smoothstep(2.0, 2.7, P.y), near = .45 + .55 * exp(-max(P.z + 84., 0.) / 55.);   // it flows down lane A only; never on the roofs
        c += uGateC * uGate.x * run * nl * pk * lane * roof * near; }
      if (uPt.w > 0.){ vec3 d = uPt.xyz - P; float r2 = dot(d, d); float nl = max(dot(N, d * inversesqrt(max(r2, 1e-4))), 0.) * .9 + .1;
        c += uFlowC * uPt.w * nl / (1. + r2 * 1.1); }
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
  const sky = K.sky(film, { top: col('#000102', .3), mid: col('#03060d', .5), horizon: col('#0b1626', .8), stars: 0 });   // owner #130: a clear winter night, near-black zenith   // owner 2026-12-04: a darker, clear night (stars: our own layer)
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
  LAMPS.forEach((L, i) => { for (const p of [core, halo]) p.geometry.attributes.position.setXYZ(i, L.x + L.d.n[0] * -.0, L.y + .06, L.z); core.geometry.attributes.aS.setX(i, .085); halo.geometry.attributes.aS.setX(i, .6); });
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


  // ---------------------------------------------------------------- people
  const robes = { oat: '#b5a486', brown: '#6e5442', indigo: '#3e4862', olive: '#5c6048', grey: '#5a5450', cream: '#c2b294', rust: '#8a3b24', teal: '#34505a', sand: '#9c8664', wine: '#6a3a3a', dun: '#7e6e58' };
  const PM = {}; const pm = hex => PM[hex] || (PM[hex] = std(hex, 'plain', { side: THREE.DoubleSide }));
  const faceM = std('#4a3020'), hairM = std('#22160e');
  const FIG = [];
  function person(name, o) {
    const s0 = o.h || 1.72; let g;
    if (o.woman) g = P.robeMan({ h: s0, broad: o.broad || .92, mat: pm(o.robe), cloth: pm(o.cloth || o.robe), face: faceM, head: 'veil' });
    else { g = P.robeMan({ h: s0, broad: o.broad || 1, mat: pm(o.robe), cloth: pm(o.mantle || o.robe), face: faceM, head: 'cloth', kind: 'stand' }); P.headwear(g, 'cloth', { dark: hairM, mat: pm(o.cloth || o.robe) });
      if (o.cloth) { const n = g.userData.neck; n.children.forEach((c, i) => { if (i === 1 || i === 3) c.material = pm(o.cloth); }); } }
    // 7c blind check (t 16.8 → 61): the open wide sleeve end read as a hollow hexagon ring round a tiny hand. Here the forearm is
    // a closed, rounder sleeve (14 sides, capped at the wrist) and the hand a little fuller — a cuff with a hand, never a ring.
    { const U = g.userData, s = U.s; for (const A of U.arms) { A.fo.geometry.dispose(); A.fo.geometry = new THREE.CylinderGeometry(.07 * s, .058 * s, U.lb, 14, 1, false); A.hand.scale.set(1.45, 1.2, .9); } }
    // r1 blind check (u 15, MAJOR): the dark face sphere and beard read as black vertical holes — the head now takes the cloth's colour
    // (a rounded, covered head seen in lamplight), and the dark beard wedge is gone. No face is drawn anywhere.
    { const hm = pm(o.cloth || o.robe); g.userData.neck.traverse(m => { if (!m.isMesh) return; if (m.material === faceM) m.material = hm; if (m.material === hairM) m.visible = false; }); }
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    g.userData.name = name; g.visible = false; S.add(g); const F = { name, g, shots: new Set(o.shots), anim: null, s: g.userData.s }; FIG.push(F); return F; }
  const place = (g, x, z, yaw) => { g.position.set(x, 0, z); g.rotation.set(0, yaw, 0); g.updateMatrix(); g.updateMatrixWorld(true); };
  const toLocal = (g, w) => { g.updateMatrix(); return w.clone().applyMatrix4(g.matrix.clone().invert()); };
  const toWorld = (g, l) => { g.updateMatrix(); return l.clone().applyMatrix4(g.matrix); };
  const handW = (g, i) => { g.updateMatrixWorld(true); return P.handAt(g, i).applyMatrix4(g.matrixWorld); };
  const face = (dx, dz) => Math.atan2(-dx, -dz);
  const un = (a, ref) => { let d = a - ref; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return ref + d; };
  // a walk along a smooth path, by a time warp of the gait (speed eases 0 → v → 0; the stance foot stays planted); ends on two feet
  function mkWalk(pts, t0, t1, s, acc = .9) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), Lt = curve.getLength();
    const n = Math.max(2, 2 * Math.round(Lt / (1.24 * s))), Ls = Lt / n, G = (t1 - t0) - acc, Tg = 2 * G / n;
    const gt = t => { if (t <= t0) return 0; if (t >= t1) return G; const a = t - t0, b = t1 - t; if (a < acc) return acc * rampI(a / acc); if (b < acc) return G - acc * rampI(b / acc); return acc / 2 + (a - acc); };
    return { t0, t1, Tg, Ls, at(t) { const e = gt(t), d = e / (Tg / 2) * Ls, u = clamp(d / Lt), p = curve.getPointAt(u), tg = curve.getTangentAt(Math.min(u, .999));
      return { e, p, yaw: Math.atan2(-tg.x, -tg.z), go: t > t0 && t < t1 }; } }; }
  function walkPose(F, W, t, extra = {}) { const s = F.s, w = W.at(t), gp = P.walk(F.g, w.e, 0, { T: W.Tg, L: W.Ls });
    const id = P.idle(t, F.ph || 0, { s }); const kin = ss(W.t0 - .45, W.t0 + .1, t), kout = 1 - ss(W.t1 + .1, W.t1 + 1.2, t), k = Math.min(kin, kout);
    const feet = gp.feet.map((f, i) => { const g0 = id.feet[i]; return { u: lerp(g0.u, f.u, k), lift: f.lift * k + (i === 1 ? .05 * s * bump(W.t0 - .45, W.t0 + .1, t) : 0), pitch: (f.pitch || 0) * k }; });
    return { pose: { ...id, feet, bob: lerp(id.bob, gp.bob, k), lean: lerp(-.01, gp.lean, k), swing: [lerp(id.swing[0], gp.swing[0], k), lerp(id.swing[1], gp.swing[1], k)], side: id.side * (1 - k), twist: id.twist * (1 - k), ...extra }, p: w.p, yaw: w.yaw }; }
  // held things
  const ITEMS = [];
  const item = (geo, mat, shots) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.visible = false; S.add(m); const it = { m, shots: new Set(shots) }; ITEMS.push(it); return it; };
  // a round flat loaf, big enough to read at mid distance (the old .085 m bun vanished between two hands)
  const breadG = (() => { const g = new THREE.SphereGeometry(.12, 16, 10); g.scale(1, .36, 1); return g; })(), breadM = std('#b88248');
  const bowlG = new THREE.LatheGeometry([[0, 0], [.075, .005], [.11, .04], [.125, .07]].map(([r, y]) => new THREE.Vector2(r, y)), 18), bowlM = std('#8a5e3e', 'plain', { side: THREE.DoubleSide });
  const staffG = new THREE.CylinderGeometry(.018, .022, 1.55, 6), staffM = std('#4a3a2a');
  const handLampM = std('#9a6e4a');
  // an object carried on a planned path (giver's hand → the meeting point → receiver's hand): the hands reach for IT, so it never
  // jumps between two hands that do not quite meet; it rests a beat at the meeting point (eased at both ends)
  const carry = (a, m, b, [ta, tm, tb], t) => t < tm ? a.clone().lerp(m, eio((t - ta) / (tm - ta))) : m.clone().lerp(b, eio((t - tm) / (tb - tm)));
  const hold = (ta, tm, tb, t, giver) => giver ? (t < tm ? 1 : 1 - ss(tm + .12, tb, t)) : ss(ta + .2, tm - .05, t);   // the giver holds it from the start

  // ---- A (N36): lane A at night — a man with a lamp walks ahead of us; a woman stands at her door; a lamp at every door
  const WK = person('walker', { h: 1.72, broad: 1.04, robe: robes.dun, cloth: robes.sand, shots: ['a'] }); WK.ph = .3;
  const AW = person('doorwoman', { h: 1.58, woman: true, robe: '#3a3040', cloth: '#6a5a48', shots: ['a'] }); AW.ph = .7;
  const wkLamp = item(lampG, handLampM, ['a']);
  const WKW = mkWalk([[-4.15, -9.6], [-4.2, -15], [-4.3, -20.6]], T.walk[0], T.walk[1], WK.s, 1.2);
  WK.anim = t => { const w = walkPose(WK, WKW, t); place(WK.g, w.p.x, w.p.z, w.yaw); P.pose(WK.g, { ...w.pose, hands: [V(-.1, 1.02, -.3), null], handsW: [1, 0] }); };
  const AWd = DOORS.filter(d => d.lamp && d.cz < -13.5 && d.cz > -20 && (Math.abs(d.cx + 6.2) < .05 || Math.abs(d.cx + 2.8) < .05)).sort((a, b) => b.cz - a.cz)[0] || { cx: -2.8, cz: -15, n: [-1, 0] };
  const AWp = V(AWd.cx + AWd.n[0] * .42, 0, AWd.cz + AWd.n[1] * .42);
  AW.anim = t => { const wp = WK.g.position, look = un(face(wp.x - AWp.x, wp.z - AWp.z), face(AWd.n[0], AWd.n[1]));
    const yaw0 = face(AWd.n[0] * .5, -.85); place(AW.g, AWp.x, AWp.z, yaw0); const id = P.idle(t, AW.ph, { s: AW.s });
    const hy = clamp(look - yaw0, -.9, .9);
    P.pose(AW.g, { ...id, head: [.05, hy * .8], twist: hy * .15, hands: [V(-.06, .98, -.2), V(.06, .98, -.21)], handsW: [1, 1] }); };

  // ---- B (Q20b): the three doors — bread · a bowl of water · a stranger let in (all at mid distance, from the street)
  const E1W = person('e1woman', { h: 1.6, woman: true, robe: robes.wine, cloth: robes.cream, shots: ['b'] });
  const E1P = person('e1poor', { h: 1.7, robe: '#6a6050', cloth: robes.grey, shots: ['b'] });
  const E2M = person('e2man', { h: 1.74, robe: robes.olive, cloth: robes.oat, shots: ['b'] });
  const E2T = person('e2trav', { h: 1.72, broad: 1.04, robe: robes.dun, cloth: robes.sand, shots: ['b'] });     // standing (the seated one read as a bell)
  const E3H = person('e3host', { h: 1.76, robe: robes.indigo, cloth: robes.oat, shots: ['b'] });
  const E3S = person('e3stranger', { h: 1.7, robe: robes.grey, cloth: robes.brown, shots: ['b'] });             // no bundle (it read as a ball of light)
  const it4 = { bread: item(breadG, breadM, ['b']), bowl: item(bowlG, bowlM, ['b']), staff: item(staffG, staffM, ['b']) };
  // the camera trucks SOUTH along the street (from the lane's north end), so the acts go door by door from the north house: bread at the
  // north door (EV.E3), water at the middle one, the stranger at the south one (EV.E1). Seen from the north-west each pair (giver on the
  // threshold, receiver beside the door on the south side) stands in profile, facing each other — the handing-over in the clear between them.
  const E1z = EV.E3.z, E2z = EV.E2.z, E3z = EV.E1.z, STRDOOR = EV.E1, BREADDOOR = EV.E3;
  // the receiver stands beside the doorway on the street side nearer us, the giver on the threshold: seen from the camera they stand
  // side by side and the handing-over is between them in the clear (in the pilot the receiver's back hid it)
  const E1Wp = V(-1.28, 0, E1z - .05), E1Pp = V(-1.88, 0, E1z + .86), E2Mp = V(-1.3, 0, E2z - .05), E2Tp = V(-1.96, 0, E2z + .84);
  const E1Wy = face(E1Pp.x - E1Wp.x, E1Pp.z - E1Wp.z), E1Py = face(E1Wp.x - E1Pp.x, E1Wp.z - E1Pp.z), E2My = face(E2Tp.x - E2Mp.x, E2Tp.z - E2Mp.z), E2Ty = face(E2Mp.x - E2Tp.x, E2Mp.z - E2Tp.z);
  // rest places of the held things (in the holder's root frame → world), and the meeting points halfway, a little low
  const atRoot = (p, yaw, l) => l.clone().applyAxisAngle(V(0, 1, 0), yaw).add(p);
  const BR = { a: atRoot(E1Wp, E1Wy, V(.06, 1.0, -.24)), m: E1Wp.clone().lerp(E1Pp, .5).setY(1.06), b: atRoot(E1Pp, E1Py, V(.02, 1.04, -.25)) };
  const BW = { a: atRoot(E2Mp, E2My, V(0, .96, -.27)), m: E2Mp.clone().lerp(E2Tp, .5).setY(1.05), b: atRoot(E2Tp, E2Ty, V(0, 1.0, -.27)), drink: atRoot(E2Tp, E2Ty, V(0, 1.4, -.17)) };
  const breadAt = t => carry(BR.a, BR.m, BR.b, T.bread, t);
  const bowlAt = t => { const p = carry(BW.a, BW.m, BW.b, T.water, t), k = sine(ss(T.water[2] + .1, T.water[2] + 1.1, t)) * (1 - sine(ss(T.water[2] + 2.6, T.water[2] + 3.6, t))); return p.lerp(BW.drink, k); };
  E1W.anim = t => { place(E1W.g, E1Wp.x, E1Wp.z, E1Wy); const id = P.idle(t, .3), w = hold(...T.bread, t, true), reach = ss(T.bread[0], T.bread[1], t) * (1 - ss(T.bread[1] + .2, T.bread[2] + .4, t));
    const b = L3(E1W.g, breadAt(t)); P.pose(E1W.g, { ...id, lean: -.14 * reach, head: [-.12, 0], hands: [b.clone().add(V(-.07, -.01, .02)), b], handsW: [.8 * (1 - ss(T.bread[1] - .1, T.bread[1] + .7, t)), w] }); };   // the left hand lets go softly (no snap)
  E1P.anim = t => { place(E1P.g, E1Pp.x, E1Pp.z, E1Py); const id = P.idle(t, .65, { s: E1P.s }), w = hold(...T.bread, t, false), reach = ss(T.bread[0] + .2, T.bread[1], t) * (1 - ss(T.bread[1] + .2, T.bread[2] + .4, t));
    const b = L3(E1P.g, breadAt(t)), both = ss(T.bread[1] + .1, T.bread[2], t);
    P.pose(E1P.g, { ...id, lean: -.1 - .12 * reach, head: [-.14 - .1 * both, 0], hands: [b.clone().add(V(-.08, -.01, .02)), b], handsW: [both, w] }); };
  E2M.anim = t => { place(E2M.g, E2Mp.x, E2Mp.z, E2My); const id = P.idle(t, .15), w = hold(...T.water, t, true), reach = ss(T.water[0], T.water[1], t) * (1 - ss(T.water[1] + .2, T.water[2] + .4, t));
    const b = L3(E2M.g, bowlAt(t)); P.pose(E2M.g, { ...id, lean: -.16 * reach, head: [-.18, 0], hands: [b.clone().add(V(-.12, .03, 0)), b.clone().add(V(.12, .03, 0))], handsW: [w, w] }); };
  E2T.anim = t => { place(E2T.g, E2Tp.x, E2Tp.z, E2Ty); const id = P.idle(t, .85, { s: E2T.s }), w = hold(...T.water, t, false), reach = ss(T.water[0] + .2, T.water[1], t) * (1 - ss(T.water[1] + .2, T.water[2] + .4, t));
    const drink = sine(ss(T.water[2] + .1, T.water[2] + 1.1, t)) * (1 - sine(ss(T.water[2] + 2.6, T.water[2] + 3.6, t)));
    const b = L3(E2T.g, bowlAt(t)); P.pose(E2T.g, { ...id, lean: -.1 - .12 * reach + .06 * drink, head: [-.12 + .42 * drink, 0], hands: [b.clone().add(V(-.12, 0, 0)), b.clone().add(V(.12, 0, 0))], handsW: [w, w] }); };
  // the stranger: one walk up the street to the door and in (no stop — the host steps back to let him in as he arrives)
  // r1 blind check (u 20.1, MAJOR): he slid into the doorpost — now he walks up and stops on the threshold stone, and the host welcomes him
  // from inside the open doorway (inside the room, clear of the jambs)
  const E3W = mkWalk([[-4.1, E3z - 4.4], [-3.4, E3z - 2.0], [-2.5, E3z - .45], [-1.86, E3z - .02]], T.stranger[0] - 3.4, T.stranger[1] + .2, E3S.s, 1.1);
  E3H.anim = t => { const st = T.stranger, back = ss(st[0] + .6, st[1] - .2, t); place(E3H.g, lerp(-.72, -.5, back), lerp(E3z + .05, E3z + .22, back), face(-1, -.3 - back * .3)); const id = P.idle(t, .4);
    const wave = ss(st[0] + .8, st[1], t) * (1 - ss(st[2] - .4, st[2] + .6, t)); P.pose(E3H.g, { ...id, head: [-.05, .2 * back], hands: [null, V(.42, 1.0, -.25)], handsW: [0, wave], abd: [0, .2 * wave] }); };
  E3S.anim = t => { const w = walkPose(E3S, E3W, t); place(E3S.g, w.p.x, w.p.z, w.yaw); P.pose(E3S.g, { ...w.pose, hands: [null, V(.2, .98, -.14)], handsW: [0, 1] }); };
  function L3(g, w) { return toLocal(g, w); }

  // ---- C (N36c → Q20): the lamp-bearers walk on down the lane, stop, turn to each other (surprised), then turn to the light and look up
  const LB = [person('lb1', { h: 1.76, broad: 1.06, robe: '#4a4034', cloth: '#5a5246', shots: ['c'] }), person('lb2', { h: 1.6, woman: true, robe: '#2e3446', cloth: '#5e5040', shots: ['c'] }),
    person('lb3', { h: 1.72, robe: '#4a3a2e', cloth: '#6a5c48', shots: ['c'] }), person('lb4', { h: 1.66, broad: 1.04, robe: '#3e4234', cloth: '#5a4e3e', shots: ['c'] })];
  const lbLamps = LB.map(() => item(lampG, handLampM, ['c']));
  // where each walks (from → to, metres; they stop a little apart in the wide part of the lane), the turn, the look
  const LBP = [[-5.45, -48.6, -5.5, -51.1], [-3.95, -49.4, -4.0, -51.8], [-4.9, -51.1, -4.9, -53.7], [-3.45, -51.6, -3.4, -54.2]];
  const LBT = [1.15, -1.2, 1.05, -1.15];   // the turn (rad): to the other one beside him, past a quarter turn
  const LBW = LB.map((F, i) => { F.ph = i * .23; const [x0, z0, x1, z1] = LBP[i]; return mkWalk([[x0, z0], [lerp(x0, x1, .5), lerp(z0, z1, .5)], [x1, z1]], T.lbWalk[0] + i * .18, T.lbWalk[1] + i * .12, F.s, 1.1); });
  LB.forEach((F, i) => { F.anim = t => {
    const W = LBW[i], w = walkPose(F, W, t), t0 = T.turn[0] + i * .16, kt = sine(ss(t0, t0 + .95, t)), kl = sine(ss(T.look[0] + i * .2, T.look[1] + i * .2, t));
    // the turn: the body a step round (one foot lifts as it turns — no pivoting on planted feet), the head further, a hand to the chest
    const yaw = w.yaw + LBT[i] * kt * (1 - .62 * kl), step = bump(t0, t0 + .95, t);
    place(F.g, w.p.x, w.p.z, yaw);
    const feet = w.pose.feet.map((f, j) => ({ ...f, lift: f.lift + (j === (LBT[i] > 0 ? 0 : 1) ? .06 * F.s * step : 0), u: f.u + (j === 1 ? -.06 * F.s * kt : 0) }));
    const jolt = bump(t0 - .1, t0 + .5, t);   // the start: a small backward jolt of the head and chest
    const chest = ss(t0 + .1, t0 + 1.0, t) * (1 - ss(T.look[0], T.look[1] + .8, t));
    P.pose(F.g, { ...w.pose, feet, lean: w.pose.lean + .08 * jolt - .04 * kl, twist: .22 * Math.sign(LBT[i]) * kt * (1 - kl),
      head: [.12 * jolt + .42 * kl, .32 * Math.sign(LBT[i]) * kt * (1 - kl)],
      hands: [V(-.11, 1.08 + .06 * kt * (1 - kl) + .12 * kl, -.3 - .05 * kl), V(.03, 1.24, -.13)], handsW: [1, chest] }); }; });

  // ---------------------------------------------------------------- the joined light (C): threads from the door lamps to the middle
  // of the lane, one river along it, and its rising (a soft column into a warming sky)
  const segs = [];
  const seg = (ax, az, bx, bz) => { const s = { ax, az, bx, bz, L: Math.hypot(bx - ax, bz - az), front: -1, k: 0, w: 1.2 }; segs.push(s); return s; };
  const RIVER = { z0: -45.5, z1: -71 };
  const river = seg(-4.5, RIVER.z0, -4.5, RIVER.z1);
  const BLAMPS = LAMPS.map((L, i) => ({ L, i })).filter(({ L }) => L.z < -40 && L.z > -78 && L.x > -8.2 && L.x < -.8)
    .sort((a, b) => b.L.z - a.L.z).slice(0, NS - 1);
  BLAMPS.forEach((b, k) => { const L = b.L, zc = Math.max(RIVER.z1 + 1, L.z - 1.6); b.s = seg(L.x, L.z, -4.5, zc);
    b.t0 = lerp(T.branch[0], T.branch[1] - 1.1, k / Math.max(1, BLAMPS.length - 1)); });
  const riverZ = t => lerp(RIVER.z0, RIVER.z1, eio((t - T.river[0]) / (T.river[1] - T.river[0])));
  // the column: a soft additive cylinder widening upward, visible below its rising front; brightest through its middle
  const colM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uK: { value: 0 }, uTop: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vY = w.y; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; varying float vY; uniform float uK, uTop;
      void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 1.8);
        float head = smoothstep(uTop + 3., uTop - 7., vY), base = smoothstep(0., 3., vY), hi = 1. - .55 * smoothstep(20., 90., vY);
        float a = e * head * base * hi * uK; gl_FragColor = vec4(vec3(1., .8, .52) * a * .42, 1.); }` });
  // (a thin trail under the rising light — the first try, a 110 m searchlight column, read as a beam from a machine)
  const column = new THREE.Mesh(new THREE.CylinderGeometry(1.0, .38, 40, 28, 1, true), colM); column.geometry.translate(0, 20, 0); column.position.set(-4.5, 0, RIVER.z1 - 1.5);
  // the gathered light itself: a soft sun-like glow (two billboards, additive, depth-tested — the walls hide it until it clears the roofs)
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.1, 'rgba(255,255,255,.8)'); gr.addColorStop(.3, 'rgba(255,255,255,.26)'); gr.addColorStop(.62, 'rgba(255,255,255,.06)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
  const glowMat = () => new THREE.MeshBasicMaterial({ map: glowTex, color: col('#ffffff', 0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const sunCore = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat()), sunHalo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat());
  for (const m of [sunCore, sunHalo]) { m.visible = false; m.renderOrder = 4; m.frustumCulled = false; S.add(m); }
  column.visible = false; column.renderOrder = 4; S.add(column);
  // the morning the sky turns to (N180 comes in on a village in a golden land): sky, fog and fill warm together
  const SKY0 = { top: sky.u.top.value.clone(), mid: sky.u.mid.value.clone(), horizon: sky.u.horizon.value.clone(), stars: sky.u.stars.value };
  const SKY1 = { top: col('#363a50', .42), mid: col('#94643f', .48), horizon: col('#d89858', .66) };
  const FOG0 = { c: film.atmos.color.clone(), u: (film.atmos.colorUp || film.atmos.color).clone() }, FOG1 = { c: col('#7a5a44', .5), u: col('#8a6a50', .45) };
  const HEMI0 = { s: hemi.color.clone(), g: hemi.groundColor.clone() };
  sky.u.sunDir.value.copy(V(0, .32, -1).normalize()); sky.u.sunGlow.value.copy(col('#ffcf8a', 0)); sky.u.sunColor.value.copy(col('#fff1d0', 0)); sky.u.sunOn.value = 1;
  moon.visible = false;   // (no moon in the frame: the moonlight comes from behind us)
  // ---- the night sky (owner 2026-12-04 「하늘을 더 어둡게 해서 은하수랑 별똥별이 지나가는 예쁜 밤으로」): a soft Milky Way band across the
  // north, fine stars that twinkle a little, and now and then a shooting star (short, thin, fading; never two at once). A dome that
  // follows the camera, additive, depth-tested (roofs hide it), drawn over the sky. Pure in t: twinkle = sin(t), meteors from a fixed table.
  const MWN = V(-.055, -.63, -.69).normalize();      // the band's great circle runs diagonally over the north sky
  const starU = { uT: { value: 0 }, uMa: { value: V(0, 1, 0) }, uMb: { value: V(0, 1, 0) }, uMp: { value: 0 }, uMk: { value: 0 }, uN: { value: MWN }, uK: { value: 1 }, uGl: { value: new THREE.Vector4(0, 1, 0, 0) }, uLk: { value: 0 } };
  const starM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, uniforms: { ...starU, uMode: { value: 0 } }, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position, 0.)).xyz); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD; uniform float uT, uMp, uMk, uK, uLk, uMode; uniform vec3 uMa, uMb, uN; uniform vec4 uGl;
      float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      vec3 h33(vec3 p){ return vec3(h31(p), h31(p + 17.1), h31(p + 41.7)); }
      float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float fb3(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * vn3(p); p = p * 2.07 + 3.1; a *= .5; } return s; }
      // owner #130 「겨울 밤하늘 … 별이 너무 일관되게 퍼져 있어서 단조롭네」: a natural field — magnitudes spread (most tiny and dim, a handful
      // bright with a soft bloom and a faint 4-point glint), colours (blue-white, white, a few warm orange), clustered by a density field
      // (the Milky Way, loose groups, empty dark patches), each star its own twinkle (bright ones steady, low ones more)
      vec3 starL(vec3 d, float S, float dens, float pix, float seed, float magP, float gain, float glint){ vec3 q = d * S; vec3 o = vec3(0.);
        vec3 t1 = normalize(cross(d, vec3(0., 1., 0.) + vec3(1e-4))), t2 = cross(t1, d);
        for (int k = 0; k < 2; k++){ vec3 cq = floor(q + float(k) * .5); vec3 hv = h33(cq + seed); if (hv.x > dens) continue;
          vec3 sp = (cq + .3 + .4 * h33(cq + seed + 7.)) - float(k) * .5; /* kept off the cell edges: a star cut by its cell read as a dash */ vec3 ov = (q - sp) / S; float dist = length(ov);
          float m = pow(h31(cq + seed + 3.), magP);                      // magnitude: mostly faint
          float r = max(pix * (1. + 1.2 * m * glint), .00022);
          float alt = clamp(normalize(sp).y, 0., 1.);
          float twA = (.06 + .3 * hv.z) * (1. - .75 * m) * (1. + 1.6 * (1. - smoothstep(.08, .4, alt)));   // bright steadier, low ones more
          float tw = 1. - twA * (.5 + .5 * sin(uT * (.7 + 3.8 * hv.y) + 61. * hv.z)) * (.6 + .4 * sin(uT * (2.9 + 2.2 * hv.x) + 17. * hv.y));
          float core = exp(-dist * dist / (r * r)) * (pix * 1.1 / r);
          float bloom = glint * m * m * exp(-dist * dist / (r * r * 6.)) * .07;
          float a = abs(dot(ov, t1)), bq = abs(dot(ov, t2)), gl = glint * m * m * m * (exp(-a / (pix * 7.)) * exp(-bq * bq / (pix * pix * .6)) + exp(-bq / (pix * 7.)) * exp(-a * a / (pix * pix * .6))) * .14;
          float hc = h31(cq + seed + 11.); vec3 cc = hc < .08 ? vec3(1., .74, .5) : hc < .45 ? vec3(.78, .86, 1.) : vec3(1., .98, .95);
          o += cc * (core * (.15 + .85 * m) * gain + bloom + gl) * tw; }
        return o; }
      float skyF(vec3 d){ float f = mix(mix(.42, .1, smoothstep(.02, .45, d.y)), .5, uLk); float g = max(dot(d, uGl.xyz), 0.); return mix(f, 1., uGl.w * smoothstep(.975, .999, g)); }
      void main(){ vec3 d = normalize(vD); if (d.y < -.02) discard; float pix = length(fwidth(d));
        float up = smoothstep(.0, .22, d.y);
        // the Milky Way: a soft band with clumps and a dark dust lane along its middle
        float b = dot(d, uN), band = exp(-b * b / .028), core = exp(-b * b / .006);
        float n = fb3(d * 6.), n2 = fb3(d * 17. + 5.), lane = 1. - .55 * exp(-pow((b - .02 + .03 * (n2 - .5)) / .03, 2.)) * smoothstep(.4, .7, n);
        vec3 mw = vec3(.6, .67, .84) * band * (.3 + .7 * n) * lane * .13 + vec3(.92, .84, .72) * core * smoothstep(.4, .75, n2) * .07;
        // stars: two layers; more inside the band
        // where stars are: the Milky Way, loose groups, and dark empty patches between (a slow density field)
        float cl = fb3(d * 3.2 + 2.), cl2 = fb3(d * 9. + 11.), field = smoothstep(.36, .72, cl) * (.55 + .9 * smoothstep(.45, .7, cl2)) + 1.4 * band;
        vec3 st = starL(d, 420., .03 * field, pix, 1., 3., .28, 0.)          // the faint many
                + starL(d, 220., .012 * (.4 + field), pix, 5., 2.2, .7, .4)    // the middle
                + starL(d, 64., .006 * (.6 + .6 * field), pix, 9., 1.6, 1.1, 1.); // a handful of bright ones (soft bloom, faint glint)
        float haze = smoothstep(.04, .3, d.y);   // near the roofline the stars fade into the haze
        // owner 「별이 왜 이렇게 흐릿해?」: the stars were blurred by the depth of field (the sky is at infinity) and dimmed by the sky mask.
        // Mode 0 (inside the 3D render, under DOF/bloom/grade): the Milky Way glow only. Mode 1 (a separate pass, added over the finished
        // frame, occluded by the roofs through the depth buffer): the stars and the shooting stars, crisp 1–2 px pinpoints, display values.
        if (uMode < .5){ gl_FragColor = vec4(mw * up * .6 * uK / skyF(d), 1.); return; }
        vec3 c = st * haze * 3.;
        // near the risen light the sky is warm and the faint stars give way (the bright ones stay)
        float g = max(dot(d, uGl.xyz), 0.); c *= 1. - .6 * uGl.w * smoothstep(.93, .995, g);
        // the shooting star: a thin arc from a to the head, fading to its tail
        if (uMk > 0.){ vec3 nm = normalize(cross(uMa, uMb)); float off = abs(dot(d, nm)); float A = acos(clamp(dot(uMa, uMb), -1., 1.));
          vec3 dp = normalize(d - nm * dot(d, nm)); float s = atan(dot(cross(uMa, dp), nm), dot(uMa, dp)) / A;
          float tail = .42, k = smoothstep(uMp - tail, uMp, s) * step(s, uMp) * step(0., s); float w = max(pix * 1.2, .0003);
          c += vec3(1., .95, .88) * exp(-off * off / (w * w)) * k * k * uMk * 1.6 * (pix * 1.2 / w); }
        gl_FragColor = vec4(min(c * uK, vec3(1.4)), 1.); }` });
  const starDome = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), starM); starDome.renderOrder = -7; starDome.frustumCulled = false;
  // the sky alone is darkened (owner #130 「겨울 밤하늘 … 아주 깊고 까맣고」) — the grade's lift and the haze set a grey floor over the
  // whole frame, and lowering them darkened the alley too. So: a cheap mask pass (every surface white, the sky = skyF) is multiplied
  // over the finished frame; the alley, the doors and the lamps are untouched.
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false });
  const starM2 = new THREE.ShaderMaterial({ depthWrite: false, depthTest: true, side: THREE.BackSide, uniforms: { ...starU, uMode: { value: 1 } }, vertexShader: starM.vertexShader, fragmentShader: starM.fragmentShader });
  const starScene = new THREE.Scene(), starDome2 = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), starM2); starDome2.frustumCulled = false; starScene.add(starDome2);
  const starCv = document.createElement('canvas'); starCv.width = W; starCv.height = H; const sctx = starCv.getContext('2d');
  const maskM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: { uGl: starU.uGl, uLk: starU.uLk },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position, 0.)).xyz); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD; uniform vec4 uGl; uniform float uLk; void main(){ vec3 d = normalize(vD); float f = mix(mix(.42, .1, smoothstep(.02, .45, d.y)), .5, uLk); float g = max(dot(d, uGl.xyz), 0.);
      f = mix(f, 1., uGl.w * smoothstep(.975, .999, g)); if (d.y < -.02) f = 1.; gl_FragColor = vec4(vec3(f), 1.); }` });
  const maskScene = new THREE.Scene(), maskDome = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), maskM); maskDome.frustumCulled = false; maskScene.add(maskDome);
  const maskCv = document.createElement('canvas'); maskCv.width = Math.round(W / 2); maskCv.height = Math.round(H / 2); const mctx = maskCv.getContext('2d');
  function renderMask() { const hid = [];
    S.traverse(o => { if (!o.visible || o === S) return; const m = o.material; if (o === sky.mesh || o === starDome || o.isPoints || (m && !Array.isArray(m) && (m.transparent || m.blending === THREE.AdditiveBlending))) { hid.push(o); o.visible = false; } });
    const oc = R.getClearColor(new THREE.Color()), oa = R.getClearAlpha(), ac = R.autoClear, se = R.shadowMap.enabled;
    R.shadowMap.enabled = false; R.setRenderTarget(null); R.setClearColor(0xffffff, 1); R.autoClear = true; S.overrideMaterial = whiteM; R.render(S, cam);
    S.overrideMaterial = null; maskDome.position.copy(cam.position); maskDome.updateMatrixWorld(); R.autoClear = false; R.render(maskScene, cam);
    mctx.clearRect(0, 0, maskCv.width, maskCv.height); mctx.drawImage(film.canvas, 0, 0, maskCv.width, maskCv.height);
    // the stars: same depth (roofs and walls occlude them), colour cleared to black, drawn sharp at full size
    R.setClearColor(0x000000, 1); R.clear(true, false, false); starDome2.position.copy(cam.position); starDome2.updateMatrixWorld(); R.render(starScene, cam);
    sctx.clearRect(0, 0, W, H); sctx.drawImage(film.canvas, 0, 0, W, H);
    R.autoClear = ac; R.setClearColor(oc, oa); R.shadowMap.enabled = se; for (const o of hid) o.visible = true; }
  starDome.onBeforeRender = (r, sc, c) => { starDome.position.setFromMatrixPosition(c.matrixWorld); starDome.updateMatrixWorld(); }; S.add(starDome);
  // the shooting stars (film s, the shot they cross, start/end in that shot's screen at their start time) — about one every 6–10 s, never two at once
  // (10-5: from each shot's start, no longer literal film seconds — the times moved with the script; B's two meteors now 2.9 and 6.3 s in,
  //  C's 4.7 and 10.5 s in, still about one every 6–10 s, never two at once)
  // 2026-12-05 owner #158 「별똥별이 오른쪽→왼쪽, 왼쪽→오른쪽 섞여 이상해 — 오른쪽에서 왼쪽으로만, 한두 번만」: five → one, right → left
  // (the film's only other one is nocturne3d.js c1, also right → left). Kept B's first (it already fell right → left).
  const METEORS = [[T.b0 + 2.9, 'b', [.5, .9], [-.05, .78]]];
  const MDUR = .75;
  function skyNight(t, shot) { starU.uT.value = t; starU.uMk.value = 0;
    for (const [ts, sh, a, b] of METEORS) { if (sh !== shot || t < ts || t > ts + MDUR) continue; const c0 = camAt(shot, ts);
      const tmp = new THREE.PerspectiveCamera(c0.f, W / H, .05, 3000); tmp.position.copy(c0.p); tmp.up.set(0, 1, 0); tmp.lookAt(c0.l); tmp.updateMatrixWorld(); tmp.updateProjectionMatrix();
      const dir = s2 => V(s2[0], s2[1], .5).unproject(tmp).sub(tmp.position).normalize();
      const u = (t - ts) / MDUR; starU.uMa.value.copy(dir(a)); starU.uMb.value.copy(dir(b)); starU.uMp.value = 1.1 * Math.min(1, u * 1.25); starU.uMk.value = Math.sin(Math.PI * clamp(u)); } }

  // ---------------------------------------------------------------- cameras (Hermite through keys in time: velocity is continuous)
  function hermite(keys, t, f) {
    const n = keys.length;
    const tan = j => { if (j === 0) return keys[0].go ? f(keys[1]).clone().sub(f(keys[0])).divideScalar(keys[1].t - keys[0].t) : f(keys[0]).clone().multiplyScalar(0);
      if (j === n - 1) return f(keys[n - 1]).clone().sub(f(keys[n - 2])).divideScalar(keys[n - 1].t - keys[n - 2].t);
      return f(keys[j + 1]).clone().sub(f(keys[j - 1])).divideScalar(keys[j + 1].t - keys[j - 1].t); };
    if (t <= keys[0].t) return keys[0].go ? f(keys[0]).clone().addScaledVector(tan(0), t - keys[0].t) : f(keys[0]).clone();
    if (t >= keys[n - 1].t) return f(keys[n - 1]).clone().addScaledVector(tan(n - 1), t - keys[n - 1].t);
    let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++;
    const k0 = keys[i], k1 = keys[i + 1], h = k1.t - k0.t, u = (t - k0.t) / h, u2 = u * u, u3 = u2 * u;
    return f(k0).clone().multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(tan(i), (u3 - 2 * u2 + u) * h).addScaledVector(f(k1), -2 * u3 + 3 * u2).addScaledVector(tan(i + 1), (u3 - u2) * h); }
  // A: a low dolly down lane A at walking pace, the doors and their lamps passing on both sides (7c: "카메라 거의 정지, 문들이 안 보임")
  const KA = [
    { t: T.a0 - .5, p: V(-4.62, 1.36, -.6), l: V(-4.05, 1.0, -14), f: 58, go: true },
    { t: T.a0 + 5.2, p: V(-4.58, 1.34, -5.2), l: V(-4.1, 1.06, -19), f: 57 },
    { t: T.b0 + .1, p: V(-4.5, 1.32, -9.9), l: V(-4.2, 1.12, -24), f: 56 } ];
  // B: a diagonal truck past the three doors, each door centred when its handing-over happens
  const KB = [
    { t: T.b0, p: V(-7.2, 1.62, -49.6), l: V(-1.7, 1.05, E1z - 1.3), f: 44, go: true },
    { t: T.bread[1], p: V(-7.2, 1.61, -48.4), l: V(-1.65, 1.05, E1z + .5), f: 44 },
    { t: T.water[1], p: V(-7.15, 1.59, -45.2), l: V(-1.7, 1.05, E2z + .4), f: 44 },
    { t: T.stranger[1], p: V(-7.05, 1.57, -41.4), l: V(-1.3, 1.05, E3z - .1), f: 44 },
    { t: T.c0 + .1, p: V(-7.0, 1.56, -40.6), l: V(-1.15, 1.05, E3z + 1.2), f: 44 } ];
  // C: low behind the lamp-bearers, a slow push → (Q20) a crane up and tilt with the rising light (never above the roofs)
  // #287 (관리자 2026-12-13 "18:47–48 카메라가 갑자기 튄다"): #152 moved N36c to 0.3 s before Q20, so the key at c0 + 3.2 came AFTER the key at
  //   rise0 — the keys were out of time order and hermite() jumped from one segment to another at c0 + 3.2 (1127.7 s). The slow push is now
  //   one key between the shot's start and the crane, always in order (rise0 + 2.0, or halfway when N36c comes early).
  const kPush = Math.max(T.c0 + .8, Math.min(T.c0 + 3.2, T.rise0 + 2.0));
  const KC = [
    { t: T.c0 - .1, p: V(-4.9, 2.05, -40.2), l: V(-4.55, .95, -56), f: 50, go: true },
    { t: kPush, p: V(-4.83, 2.1, -41.3), l: V(-4.51, .99, -58.5), f: 50 },
    { t: T.rise0 + 4.4, p: V(-4.72, 2.25, -42.5), l: V(-4.5, 2.4, -66), f: 51 },
    { t: T.rise0 + 8.4, p: V(-4.66, 2.35, -43.0), l: V(-4.5, 5.0, -70), f: 52.5 },
    { t: T.end, p: V(-4.64, 2.55, -43.25), l: V(-4.5, 6.2, -71), f: 53 } ];
  const camAt = (shot, t) => { const KS = { a: KA, b: KB, c: KC }[shot];
    return { p: hermite(KS, t, k => k.p), l: hermite(KS, t, k => k.l), f: hermite(KS, t, k => V(k.f, 0, 0)).x }; };
  function setCam(c) { cam.position.copy(c.p); cam.up.set(0, 1, 0); cam.lookAt(c.l); cam.fov = c.f; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }

  // ---------------------------------------------------------------- one frame
  const camTmp = V();
  const DYN = WU.uDyn.value, POOL = WU.uPool.value, POOLN = WU.uPoolN.value;
  function clearWarm() { for (const d of DYN) d.set(0, 0, 0, 0); for (const p of POOL) p.set(0, 0, 0, 0); for (const s of segs) { s.k = 0; s.front = -1; } WU.uGate.value.set(0, 0, 0, 0); WU.uRest.value.set(0, 0, 0, 0); WU.uPt.value.set(0, 0, 0, 0); }
  function pushSegs() { for (let i = 0; i < NS; i++) { const s = segs[i]; if (!s) { WU.uSegF.value[i].set(-1, 1, 0, 1); continue; } WU.uSegA.value[i].set(s.ax, s.az, s.bx, s.bz); WU.uSegF.value[i].set(s.front, s.L, s.k, s.w); } }
  const flames = { n: 0 };
  function dynFlame(pos, k, sc = 1, hs = .55) { const i = NL + flames.n++; if (flames.n > NDY) return; setFlame(i, pos, k, sc, hs); }
  function setLamp(Lp, pos, power) { Lp.pos.copy(pos); Lp.power = power; }
  const lampOnHand = (F, i, itm, k = 1, lp = null, fogP = .7) => { const h = handW(F.g, i); itm.m.visible = true; itm.m.position.copy(h).add(V(0, .035, 0)); itm.m.rotation.set(0, F.g.rotation.y, 0);
    const fp = h.clone().add(V(0, .085, 0)).addScaledVector(V(0, 0, -1).applyAxisAngle(V(0, 1, 0), F.g.rotation.y), .07); dynFlame(fp, k, 1.1, 1.15); if (lp) setLamp(lp, fp, fogP * k); return fp; };
  const moteSet = (i, q) => { motes.geometry.attributes.position.setXYZ(i, q[0], q[1], q[2]); motes.geometry.attributes.aK.setX(i, q[3]); };
  function setup(shot, t) {
    clearWarm(); flames.n = 0; for (let i = NL; i < NL + NDY; i++) { core.geometry.attributes.aK.setX(i, 0); halo.geometry.attributes.aK.setX(i, 0); }
    for (const k of ['door', 'room', 'gate', 'hand', 'knock', 'rest']) L[k].power = 0; for (const l of L.lb) l.power = 0; for (const l of L.near) l.power = 0;
    for (let i = 0; i < NG * 4; i++) gk[i] = 0;
    ROOM.k.value = 0; column.visible = false; colM.uniforms.uK.value = 0; sunCore.visible = sunHalo.visible = false; WU.uGateD.value.set(-.45, .36, -.82).normalize(); sky.u.sunDir.value.set(0, .32, -1).normalize();
    for (let i = 0; i < NM; i++) motes.geometry.attributes.aK.setX(i, 0);
    WU.uLampsOn.value = .5; clayMesh.visible = true;   // owner #132: tighter pools round each lamp (the lane no longer lit wall to wall)
    for (let i = 0; i < NL; i++) { const fl = .92 + .08 * Math.sin(t * 6.1 + i * 1.7) * Math.sin(t * 3.3 + i * .9); core.geometry.attributes.aK.setX(i, fl); halo.geometry.attributes.aK.setX(i, fl); LAMPS[i].boost = 1; }
    // windows: a few lit (steady); doors: shut with the lamp lit inside — a warm line round a few of them
    for (const w of WINS) setGlow(1000 + w.i, w.lit ? .55 + .2 * ((w.i * 37) % 7) / 7 : 0);
    for (const d of DOORS) setGlow(d.i, d.lamp ? (((d.i * 53) % 4 === 0) ? .5 : .16) : 0);
    // look + sky (night)
    Object.assign(film.look, look0); film.atmos.density = atm0.density * .28; film.atmos.falloff = atm0.falloff; film.atmos.scatter = .4; film.bloomCfg.strength = .06; moonL.intensity = .8; hemi.intensity = .34;   // owner #132: clear, cold night air — the lamps light the alley, not a beige haze
    sky.u.top.value.copy(SKY0.top); sky.u.mid.value.copy(SKY0.mid); sky.u.horizon.value.copy(SKY0.horizon); sky.u.stars.value = SKY0.stars; sky.u.sunGlow.value.copy(col('#ffcf8a', 0)); sky.u.sunColor.value.copy(col('#fff1d0', 0));
    film.atmos.color.copy(FOG0.c); (film.atmos.colorUp || film.atmos.color).copy(FOG0.u); hemi.color.copy(HEMI0.s); hemi.groundColor.copy(HEMI0.g);
    gateGlowM.color.copy(col('#ffc27a', 0)); for (const lf of GATE.leaves) lf.m.rotation.y = 0; for (const k of ['E1', 'E2', 'E3']) EV[k].leaf.rotation.y = -1.3;
    setCam(camAt(shot, t)); starU.uGl.value.set(0, 1, 0, 0); starU.uLk.value = 0; skyNight(t, shot);
    for (const F of FIG) { F.g.visible = F.shots.has(shot); if (F.g.visible && F.anim) F.anim(t); }
    for (const it2 of ITEMS) it2.m.visible = false;
    if (shot === 'a') setupA(t); else if (shot === 'b') setupB(t); else setupC(t);
    // the nearest door lamps glow in the fog (rank-faded so a lamp enters and leaves the set at zero)
    { camTmp.copy(cam.position); const fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
      const cand = []; for (let i = 0; i < NL; i++) { const Lm = LAMPS[i], dx = Lm.x - camTmp.x, dy = Lm.y - camTmp.y, dz = Lm.z - camTmp.z, d = Math.hypot(dx, dy, dz); if (dx * fwd.x + dy * fwd.y + dz * fwd.z < -2) continue; cand.push([d, i]); }
      cand.sort((a, b) => a[0] - b[0]); const dA = cand[6] ? cand[6][0] : 1e9, dB = cand[10] ? cand[10][0] : 1e9;
      for (let k = 0; k < 10 && k < cand.length; k++) { const [d, i] = cand[k], w = dB > dA ? 1 - ss(dA, dB, d) : 1; setLamp(L.near[k], V(LAMPS[i].x, LAMPS[i].y + .1, LAMPS[i].z), .6 * w * (LAMPS[i].boost || 1)); } }
    pushSegs();
    for (const a of ['position', 'aK', 'aS']) { core.geometry.attributes[a].needsUpdate = true; halo.geometry.attributes[a].needsUpdate = true; }
    motes.geometry.attributes.position.needsUpdate = true; motes.geometry.attributes.aK.needsUpdate = true; gTex.needsUpdate = true;
  }
  function setupA(t) {
    setMoon(-4.5, -12, 30);
    film.look.exposure = look0.exposure * 1.22; hemi.intensity = .42;
    film.dofCfg.focus = cam.position.distanceTo(WK.g.position) ; film.dofCfg.aperture = 1.6;
    // the walker's lamp: its light goes along the walls with him
    const fp = lampOnHand(WK, 0, wkLamp, 1, L.hand); DYN[0].set(fp.x, fp.y, fp.z, 1.6);
    // motes: a few, only in the walker's lamplight
    for (let i = 0; i < 24; i++) { const r = MSEED[i], a = r[1] * 6.283, rr = .25 + r[2] * .9, y = .4 + ((r[0] + t * .03 * (1 + r[3])) % 1) * 1.6;
      moteSet(i, [fp.x + Math.cos(a) * rr, y, fp.z + Math.sin(a) * rr, .55 * Math.exp(-rr * rr / .6) * ss(.4, .7, y) * (1 - ss(1.7, 2.0, y))]); }
  }
  function setupB(t) {
    setMoon(-4.5, -38, 22);
    // the three doors: rooms lit, the same warm spill before each, a warm light on the people at each door (from the room behind)
    for (const [k, i] of [['E1', 2], ['E2', 3], ['E3', 4]]) { POOL[i].set(-1.4, 0, EV[k].z, 1.9); POOLN[i].set(-1, 0, 0, 0); }
    DYN[2].set(-.7, 1.45, E1z, 1.2); DYN[3].set(-.7, 1.45, E2z, 1.2); DYN[4].set(-.7, 1.5, E3z, 1.2);
    setLamp(L.door, V(-.9, 1.4, E1z), .4); setLamp(L.room, V(-.9, 1.4, E2z), .4); setLamp(L.knock, V(-.9, 1.4, E3z), .4);
    STRDOOR.leaf.rotation.y = -1.45 * eio((t - (T.stranger[0] - .2)) / 1.6);
    // the bread and the bowl on their paths (the hands reach for them); the stranger's staff in his hand, its foot on the ground
    it4.bread.m.visible = true; it4.bread.m.position.copy(breadAt(t)).add(V(0, .02, 0));
    it4.bowl.m.visible = true; it4.bowl.m.position.copy(bowlAt(t)).add(V(0, -.035, 0)); it4.bowl.m.rotation.set(0, 0, 0);
    { const h = handW(E3S.g, 1); it4.staff.m.visible = true; it4.staff.m.position.set(h.x, .77, h.z); }
    // focus: on the door whose act is happening (pulled from one to the next with the camera)
    const tgt = V(-1.8, 1.05, lerp(lerp(E1z, E2z, ss(T.bread[2], T.water[0] + .4, t)), E3z, ss(T.water[2] + .4, T.stranger[0] + .6, t)));
    film.dofCfg.focus = cam.position.distanceTo(tgt); film.dofCfg.aperture = 1.9;
  }
  // the rising lights: sources = the bearers' lamps (world positions this frame) + the nearest door lamps along the lane ahead
  const ORBS = BLAMPS.slice(0, 9).map(b => b.i);
  const G0 = V(-4.5, 6.0, -55.5), G1 = V(-4.5, 10.8, -58.5);
  function orbs(t) { const src = LB.map(F => F.fp || V(-4.5, 1, -50)).concat(ORBS.map(i => V(LAMPS[i].x, LAMPS[i].y + .12, LAMPS[i].z)));
    const t0 = T.rise[0] - 3.2, list = []; let arrived = 0;
    src.forEach((p0, i) => { const ts = t0 + .3 * i + (i % 3) * .12, D = 3.4 + .35 * (i % 4), u = (t - ts) / D;
      if (u <= 0) { list.push({ p: p0, k: 0 }); return; }
      const e = eio(u), c1 = V(lerp(p0.x, G0.x, .35), p0.y + 2.6 + .4 * (i % 3), lerp(p0.z, G0.z, .3)), q = p0.clone().lerp(c1, e).lerp(c1.clone().lerp(G0, e), e);
      const arr = ss(.82, 1, u); arrived += arr; list.push({ p: q, k: ss(0, .15, u) * (1 - arr) }); });
    const share = arrived / src.length, lift = eio((t - (t0 + .3 * src.length + 3.6)) / (T.end - (t0 + .3 * src.length + 3.6)));
    return { list, gk: share, lift, G: G0.clone().lerp(G1, lift) }; }
  function setupC(t) {
    setMoon(-4.5, -56, 30);
    // the lamp-bearers' lamps
    LB.forEach((F, i) => { const fp = lampOnHand(F, 0, lbLamps[i], 1, L.lb[i]); DYN[i].set(fp.x, fp.y, fp.z, 1.25); F.fp = fp; });
    // the joined light: each door lamp's light runs to the middle of the lane (near → far), the river runs along it to the far end
    const rz = riverZ(t), fall = 1;
    river.front = t < T.river[0] ? -1 : clamp(RIVER.z0 - rz, -1, river.L + 3); river.k = 3.0 * ss(T.river[0], T.river[0] + .9, t) * fall * (1 - .35 * ss(T.rise[0], T.rise[1], t)); river.w = 1.5;
    BLAMPS.forEach(b => { const tau = (t - b.t0) / 1.15, s = b.s; s.front = tau <= 0 ? -1 : (s.L + 3) * sine(tau); s.k = 4.5 * ss(0, .45, tau); s.w = .85;
      const fl = 1 + .25 * bump(b.t0 - .2, b.t0 + 1.1, t) + .5 * ss(b.t0, b.t0 + 1, t); core.geometry.attributes.aK.setX(b.i, fl); halo.geometry.attributes.aK.setX(b.i, fl); LAMPS[b.i].boost = fl; });
    // the rise (owner #132 「뒤에서 떠오르는 거야? 3D 위치에서 떠오르는 게 아닌 것 같은」): a light leaves each lamp — the four the people hold
    // and the door lamps along the lane in front of us — at its world position, rises between the walls (depth-tested, its own point
    // light on the walls and the ground as it passes), and they gather into one light above the alley in front of the far houses; then
    // it rises into the stars. No beam from behind the far buildings.
    const ORB = orbs(t), gk = ORB.gk, Gp = ORB.G;
    ORB.list.forEach((o, i) => { if (o.k <= .001) return; dynFlame(o.p, 1.4 * o.k, 1.5, .5); DYN[4 + i].set(o.p.x, o.p.y, o.p.z, 1.6 * o.k); });
    if (gk > 0) { sunCore.visible = sunHalo.visible = true; for (const m of [sunCore, sunHalo]) { m.position.copy(Gp); m.quaternion.copy(cam.quaternion); }
      sunCore.scale.setScalar(.35 + .75 * gk + .5 * ORB.lift); sunHalo.scale.setScalar(.9 + 1.3 * gk + .6 * ORB.lift + .6 * ss(T.end - 3, T.end, t)); sunCore.material.color.copy(col('#fff2d6', 2.6 * gk)); sunHalo.material.color.copy(col('#ffb460', .5 * gk)); }
    WU.uPt.value.set(Gp.x, Gp.y, Gp.z, (22 + 22 * ORB.lift + 30 * ss(T.end - 3, T.end, t)) * gk);   // inverse-square: the walls near it, not the whole alley   // it grows as it rises (the climax never dims)
    setLamp(L.gate, Gp, .12 * gk); setLamp(L.rest, V(-4.5, .6, rz), .35 * ss(T.river[0], T.river[0] + 4.2, t));
    const dawn = gk, on = gk;
    sky.u.sunDir.value.copy(Gp).sub(cam.position).normalize();
    sky.u.sunGlow.value.copy(col('#ffcf8a', .05 * gk));
    starU.uGl.value.set(sky.u.sunDir.value.x, sky.u.sunDir.value.y, sky.u.sunDir.value.z, gk); starU.uLk.value = 0;
    film.atmos.color.copy(FOG0.c); (film.atmos.colorUp || film.atmos.color).copy(FOG0.u);
    hemi.color.copy(HEMI0.s); hemi.groundColor.copy(HEMI0.g); gateGlowM.color.copy(col('#ffc27a', 0));
    film.look.exposure = look0.exposure * (1.1 + .12 * clamp((t - T.rise0) / (T.end - T.rise0)));   // (no big exposure ramp: it washed the whole alley beige — the light itself grows)   // the light grows to the end (never dims at the climax)
    moonL.intensity = .7; hemi.intensity = .32; film.atmos.density = atm0.density * .28;
    for (let i = 0; i < 24; i++) { const r = MSEED[i], u = (r[0] + t * .05 * (1 + r[3])) % 1, a = r[1] * 6.283, rr = .3 + r[2] * 1.4;   // a few motes round the gathered light
      moteSet(i, [Gp.x + Math.cos(a) * rr, Gp.y - 1.2 + u * 2.4, Gp.z + Math.sin(a) * rr, .5 * gk * bump(0, 1, u)]); }
    // focus: on the lamp-bearers, then deeper into the lane as the light rises
    film.dofCfg.focus = lerp(cam.position.distanceTo(V(-4.5, 1.3, -50)), cam.position.distanceTo(V(-4.5, 6, -70)), ss(T.rise[0], T.rise[0] + 4, t)); film.dofCfg.aperture = 1.6;
  }

  // ---------------------------------------------------------------- draw
  function frame(t, shot) { setup(shot, t); S.updateMatrixWorld(true); if (!window.__NOREN) { renderMask(); film.render(t); } }
  function draw(ctx, t, shot) { frame(t, shot); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(film.canvas, 0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(maskCv, 0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = false; ctx.drawImage(starCv, 0, 0, W, H); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'source-over'; ctx.restore(); }
  // numbers for the motion-continuity table: camera position/direction, emission (lamps lit, flow front, motes)
  function stats(t, shot) { window.__NOREN = true; try { setup(shot, t); } finally { window.__NOREN = false; }
    const fwd = V(0, 0, -1).applyQuaternion(cam.quaternion); let mk = 0; for (let i = 0; i < NM; i++) mk += motes.geometry.attributes.aK.getX(i);
    let fl2 = 0; for (const s of segs) if (s.k > 0) fl2 += clamp(s.front, 0, s.L); let lamps = 0; for (let i = 0; i < NL + NDY; i++) lamps += core.geometry.attributes.aK.getX(i) > .3 ? 1 : 0;
    return { p: cam.position.toArray(), d: fwd.toArray(), fov: cam.fov, motes: mk, flow: fl2, lamps, col: colM.uniforms.uTop.value }; }
  function joints(t, shot) { window.__NOREN = true; try { setup(shot, t); } finally { window.__NOREN = false; } const out = {}; for (const F of FIG) { if (!F.g.visible) continue; const U = F.g.userData, q = [];
      const dir = m => V(0, 1, 0).applyQuaternion(m.quaternion).toArray();
      for (const A of U.arms) { q.push(dir(A.up), dir(A.fo)); } for (const Lg of U.legs) { q.push(dir(Lg.thigh), dir(Lg.shin)); }
      q.push(F.g.quaternion.toArray(), U.upper.quaternion.toArray(), U.neck.quaternion.toArray()); out[F.name] = q; } return out; }
  // reach check: how far each held thing is from the hands that hold it (m)
  function reach(t) { window.__NOREN = true; try { setup('b', t); } finally { window.__NOREN = false; }
    const d = (a, b) => +a.distanceTo(b).toFixed(3), br = breadAt(t), bw = bowlAt(t);
    return { bread: [d(handW(E1W.g, 1), br), d(handW(E1P.g, 1), br)], bowl: [d(handW(E2M.g, 0).lerp(handW(E2M.g, 1), .5), bw), d(handW(E2T.g, 0).lerp(handW(E2T.g, 1), .5), bw)] }; }
  S.updateMatrixWorld(true);
  return { film, draw, frame, stats, joints, reach, T, camAt, info: { houses: HOUSES.length, doors: DOORS.length, lamps: LAMPS.length, wins: WINS.length, blamps: BLAMPS.length, aw: [AWd.cx, AWd.cz, AWd.n] } };
}
