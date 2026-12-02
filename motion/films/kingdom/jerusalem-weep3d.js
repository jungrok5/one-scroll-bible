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
  // v11 (simplify, checker t11): four shots. JN = the JB camera's own telephoto push into the city (no new set); JE = one shot from N136 to
  // the end: a closer, higher angle behind him — the sunset, the lamps, then he walks down the lit road (the camera stays)
  T.cuts = [B.N133, T.n134b, B.N135b, B.N136];
  T.names = ['JA', 'JB', 'JN', 'JE'];
  T.crane = [B.N133, B.N134 + .1];          // JA: the crane lands as his shadow stops
  T.jStop = B.N134 + .1;                     // on 「그런데」 his last step lands — one shadow stops, the others flow on
  T.jDec = 1.6;                              // he slows over two steps
  T.bow = [B.N134 + .7, B.N134 + 2.5];       // a slight bow of the head (read in his shadow, then his small back)
  T.drop = B.N134 + 2.0;                     // the shoulders drop once
  T.hold = B.Q108b;                          // JB: the push eases to a creep here — the ruin is the same frame
  // v8 (owner 2026-11-29 "무너진 상태에서 30초까지"): the ruin stays to the end of Q108b; the return just before N135b, behind a smoke bank
  T.ret = [B.N135b - 3.2, B.N135b + .7];      // v11b: the bank rolls in from the left from 28.8 s (whole by 30.6) … and rolls on off to the right by 32.7 s
  T.swap = B.N135b - 1.2;                    // the city is whole again here, hidden behind the bank at its thickest
  T.ruin = [B.Q108b, T.swap];
  T.walk6 = B.N136 + 3.6;                    // v11: he sets off as the gate lights (so the walk is long enough to read), on through N137
  T.zoom = [B.N135b - 1.0, B.N136];           // v11b: one camera from the ruin on: as the bank rolls off, the lens pushes over his shoulder into the city (no cut)
  T.sunset = [B.N136 + .2, B.N137 - .4];     // J6: the Mount's shadow edge from the near slope to the Temple's gold
  T.dark = [B.C13 - 2.0, B.C13];
  return T;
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
  const GU = { uShK: { value: 0 }, uShD: { value: 0 }, uShO: { value: new THREE.Vector2() }, uShDir: { value: new THREE.Vector2(0, -1) }, uSunG: { value: V(0, .05, -1) }, uSheen: { value: .2 }, uRd: { value: RD.map(([x, z]) => new THREE.Vector2(x, z)) }, uRoadGlow: { value: 0 }, uJp: { value: new THREE.Vector2(0, 1e4) }, uJd: { value: new THREE.Vector2(0, -1) } };
  const groundM = key => { const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(.44, .36, .25), roughness: 1 });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, GU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform vec3 uSunG; uniform float uSheen, uShK, uShD, uRoadGlow; uniform vec2 uShO, uShDir, uJp, uJd; uniform vec2 uRd[${RD.length}];\n` + hashGLSL + `
        float roadD(vec2 p){ float d = 1e9; for (int i = 1; i < ${RD.length}; i++){ vec2 a = uRd[i - 1], b = uRd[i], ab = b - a; float k = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); d = min(d, length(p - a - ab * k)); } return d; }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 vd = normalize(vWP - cameraPosition); float b = pow(max(dot(vd, uSunG), 0.), 5.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .72, .45) * b * uSheen;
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
  const realSRT = R.setRenderTarget.bind(R);
  function renderAll(t) {
    R.setRenderTarget = (tg, ...a) => realSRT(tg === null ? rtA : tg, ...a);
    try { film.render(t); } finally { R.setRenderTarget = realSRT; }
    if (NOPASS) { film.copyLinear(rtA.texture, null); return; }
    pastelP.u.tIn.value = rtA.texture; realSRT(null); R.render(pastelP.sc, ocam);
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
  const NB = 760, bkPos = new Float32Array(NB * 3), bkSz = new Float32Array(NB), bkA = new Float32Array(NB), bkSd = new Float32Array(NB), BANK = [];
  { const r = rng(3030); for (let i = 0; i < NB; i++) { BANK.push({ D: 170 + r() * 130, L: -52 + r() * 122, y: -25 + r() * 95, s: 14 + r() * 13, sd: r() * 50, ph: r() }); bkSd[i] = BANK[i].sd; } }   // billows ~1/4 of the frame wide, so the front reads as it rolls in
  const bkU = { uPx: { value: 1000 }, uC: { value: col('#5e4636', 1) }, uC2: { value: col('#c8925c', 1) }, uE: { value: col('#b0582a', 1) }, uK: { value: 0 } };
  const bank = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(bkPos, 3)); g.setAttribute('aSz', new THREE.BufferAttribute(bkSz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(bkA, 1)); g.setAttribute('aS', new THREE.BufferAttribute(bkSd, 1));
    const m = new THREE.ShaderMaterial({ uniforms: bkU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSz, aA, aS; uniform float uPx; varying float vA, vS; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aSz / -mv.z, 1., 1800.); vA = aA; vS = aS; }`,
      fragmentShader: `uniform vec3 uC, uC2, uE; uniform float uK; varying float vA, vS; ${hashGLSL} void main(){ vec2 c = gl_PointCoord - .5; float n = fb(c * 2.6 + vS), m = fb(c * 6.1 - vS);
        float a = smoothstep(.5, .1, length(c) + (n - .5) * .5); if (a <= 0.) discard; float sh = .5 + .8 * fract(vS * .618) ;   // each billow its own shade
        vec3 k = mix(uC, uC2, uK * (.6 + .4 * smoothstep(.2, -.4, c.y))) * sh * (.8 + .4 * m); k = mix(k, uE * (1.1 + .5 * fract(vS * 1.37)), (1. - uK) * .55 * smoothstep(-.1, .45, c.y));   // the fires light their undersides
        gl_FragColor = vec4(k, a * vA * (.75 + .25 * n)); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; S.add(p); return p; })();
  const bankBase = { pos: V(), dir: V() };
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
  function bankAt(t) { const a = T.ret[0], b = T.ret[1], on = t > a - .1 && t < b + 1.2; bank.visible = on; if (!on) return 0;
    if (!bankBase.set) { const c0 = cam.position.clone(), q0 = cam.quaternion.clone(), u0 = cam.up.clone(), p = camFlow(a); bankBase.pos.copy(p.pos); bankBase.dir.copy(p.dirH); bankBase.set = true;
      cam.position.copy(c0); cam.quaternion.copy(q0); cam.up.copy(u0); cam.updateMatrixWorld(); }   // v11b: camFlow moves the camera while it solves (jScrX) — put it back (this was the one-frame jump at 29.63 s)
    let cover = 0; const px = (H / 2) / Math.tan(cam.fov * D2R / 2);
    // v11b: the bank is one mass that TRAVELS: it rolls in from off the left edge (the top a little ahead), churns while it covers the whole
    // frame (the swap happens only then), and rolls on off the right edge, the trailing edge ragged (each billow its own speed). Nothing fades
    // in the frame: a billow's alpha only ramps while it is still off-screen (arrival) or long gone (exit).
    const sw = T.swap + .1;
    BANK.forEach((q, i) => { const hy = clamp((q.y + 25) / 95), f1 = fract1(q.sd * 3.77), dt = t - a;
      const u = clamp((dt - .2 * (1 - hy) - .12 * q.ph) / 1.75), arr = -116 * Math.pow(1 - u, 1.15);   // its front crosses the frame over ~1 s (29.0 → 30.0), then it settles
      const ds = Math.max(0, t - sw), out = (12 + 30 * ds) * ds * (.45 + .45 * hy + 1.0 * f1);
      const p = bankBase.pos.clone().addScaledVector(bankBase.dir, q.D).addScaledVector(RIGHT, q.L + arr + 7 * dt + out + 2.2 * Math.sin(q.sd + t * .9)); p.y = q.y + 1.2 * dt + 2.5 * Math.sin(q.sd * 1.7 + t * .7) + 3 * ds * ds * (.4 + q.ph);
      const k = ss(a - .05, a + .25, t) * (1 - ss(2.6, 3.0, ds));
      bkPos[i * 3] = p.x; bkPos[i * 3 + 1] = p.y; bkPos[i * 3 + 2] = p.z; bkSz[i] = q.s * (1 + .1 * dt + .25 * ds); bkA[i] = .8 * k; cover += k * ss(-40, -8, arr) * (1 - ss(40, 90, out)); });
    bkU.uPx.value = px; bkU.uK.value = 0; const g = bank.geometry; g.attributes.position.needsUpdate = g.attributes.aSz.needsUpdate = g.attributes.aA.needsUpdate = true;
    return clamp(cover / NB * 1.25); }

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
    return (J.position.clone().add(V(0, 1.5, 0)).project(camS).x + 1) / 2 * W; };
  // after Q108b: the push slows to a creep and his place in the frame is held (a solved truck — he never slides to the edge); then on N136 a
  // crane up and back so the road down into the valley and the gate come into view; from N137 the camera stays where it is
  const E1 = 1.5, VS = .35;
  // from N137 the camera stays where it is (it does not follow him): only a slow rise in place, so the road he walks opens a little
  // v11 N135b: a cut to a long lens on the same slope (no new set) — his figure is not in it; the lens pushes (fov ZF[0] → ZF[1]) and drifts
  // sideways into the city: roofs and the Temple stacked in warm haze, cooking smoke rising from the roofs, swifts over it
  const FZ = 8;   // v11b: the lens turns right and up off his shoulder (he leaves the frame low-left) and pushes onto the roofs south of the Temple, their cooking smoke against the low sun, in haze
  const trap = (u, a, b) => { u = clamp(u); const vm = 1 / (1 - a / 2 - (1 - b) / 2); return vm * (u < a ? u * u / (2 * a) : u <= b ? a / 2 + (u - a) : a / 2 + (b - a) + (u - b) - (u - b) * (u - b) / (2 * (1 - b))); };   // ease in, steady, ease out
  const zoomK = t => trap((t - T.zoom[0]) / (T.zoom[1] - T.zoom[0]), .25, .99);   // still pushing at the cut to N136
  // v11c N135b: from the JB frame the lens pans LEFT off the Temple (his small figure leaves by the right edge at ≤ 7 %, the fov still 26°),
  // while the camera cranes up and trucks left; then it narrows onto the roofs and keeps travelling, so the rows of roofs slide past each
  // other (parallax), cooking smoke rising, a few tiny people on the roofs and in the lanes; the Temple and the sun pass off to the right.
  const roofAt = (x, z) => hT(x, z) + 6;
  function camFlow(t) {
    const c = camFlowAt(t); if (t <= T.zoom[0]) return c;
    const tz = T.zoom[0], span = T.zoom[1] - tz, w = trap((t - tz) / 2.6, .35, .65), m = trap((t - tz) / span, .2, .99), z = trap((t - tz - 2.0) / (span - 2.0), .25, .99);
    const pos = c.pos.clone().addScaledVector(RIGHT, -46 * m).addScaledVector(c.dirH, 6 * m); pos.y += 13 * m;   // low: the rows of roofs stack as silhouettes in the haze (a high look-down read as a grid)
    const lx = lerp(-95, -285, m), lz = lerp(-545, -600, m), Lc = V(lx, roofAt(lx, lz), lz);
    const d0 = c.look.clone().sub(c.pos).normalize(), d1 = Lc.clone().sub(pos).normalize(), dir = d0.lerp(d1, w).normalize();
    const fov = 26 * Math.pow(FZ / 26, z), dirH = V(dir.x, 0, dir.z).normalize();
    return { pos, look: pos.clone().addScaledVector(dir, 600), dirH, fov, z, w, Lc };
  }
  function camFlowAt(t) {
    const h0 = T.hold; if (t < h0) { const c = camV7(t), pos = posOf(c), a = aimFrom(pos, 26, JBXT, jbYT(t)); return { pos, look: a.look, dirH: a.dirH, fov: 26 }; }
    const c0 = camV7(h0), c1 = camV7(h0 - .05), vd = (c0.d - c1.d) / .05, vh = (c0.h - c1.h) / .05;
    const tc = Math.min(t, T.cuts[3]), tau = tc - h0, ex = 1 - Math.exp(-tau / E1);
    let d = c0.d - VS * tau + (vd + VS) * E1 * ex, hh = c0.h + vh * E1 * ex;
    const n6 = T.cuts[3], u6 = sine(clamp((tc - n6) / 6.0));
    d += 13 * u6; hh += .4 * u6;
    // his target x: the v7 path's own position and speed at Q108b, eased to a hold, then over to the right third for the sunset
    if (!camFlow.x0) { const p0 = posOf(c0), p1 = posOf(c1); camFlow.x0 = jScrX(p0, aimFrom(p0, 26, JBXT, JBYT).look); camFlow.vx = (camFlow.x0 - jScrX(p1, aimFrom(p1, 26, JBXT, JBYT).look)) / .05; }
    const TE = 2.2, xa = tau < TE ? camFlow.x0 + camFlow.vx * (tau - tau * tau / (2 * TE)) : camFlow.x0 + camFlow.vx * TE / 2;
    const xt = lerp(lerp(xa, xa + 40, sine(clamp((tc - T.cuts[2]) / 7))), 430, u6), yT = lerp(JBYT, 400, u6);
    // solve the truck X so he sits at xt (secant, three steps)
    let X0 = c0.X, X1 = c0.X + .6, f0 = jScrX(posOf({ d, X: X0, h: hh }), aimFrom(posOf({ d, X: X0, h: hh }), 26, JBXT, yT).look) - xt;
    for (let i = 0; i < 3; i++) { const p1 = posOf({ d, X: X1, h: hh }), f1 = jScrX(p1, aimFrom(p1, 26, JBXT, yT).look) - xt; if (Math.abs(f1 - f0) < 1e-6) break; const X2 = X1 - f1 * (X1 - X0) / (f1 - f0); X0 = X1; f0 = f1; X1 = X2; }
    const pos = posOf({ d, X: X1, h: hh }), a = aimFrom(pos, 26, JBXT, yT); return { pos, look: a.look, dirH: a.dirH, fov: 26 };
  }
  // the sunset's sun: from F (his feet) the sun slides down the hills' line toward the Temple's porch and sets through the slot under its south
  // wing (az −1.9° from F→Temple, between the porch's body and the hills; skyline measured by raycasts 2026-11-29: hills 1.52° at −2.2°)
  const F6 = V(JSTOP.x, JSTOP.y + .3, JSTOP.z), D6 = V(30 - F6.x, 0, -575 - F6.z).normalize();
  const SUNPATH = [[0, -3.35, 1.86], [3.0, -2.6, 1.66], [5.8, -2.32, 1.45], [7.6, -2.25, .85], [9.6, -2.2, -.2], [12, -2.2, -.9]];   // the last light lingers ~1.5 s on his slope
  const sun6 = x => { let i = 1; while (i < SUNPATH.length - 1 && SUNPATH[i][0] < x) i++; const [a, za, ea] = SUNPATH[i - 1], [b, zb, eb] = SUNPATH[i], u = sine(clamp((x - a) / (b - a))); return [lerp(za, zb, u), lerp(ea, eb, u)]; };
  // the lamps of N136 (chosen once from where the camera is when they light): in frame, apart from each other (never a pair like two eyes)
  let LAMP6 = null;
  function pickLamps() { const c = camE(T.cuts[3] + 5), cam2 = cam.clone(); cam2.fov = c.fov; cam2.position.copy(c.pos); cam2.lookAt(c.look); cam2.updateMatrixWorld(); cam2.updateProjectionMatrix();
    const yT = TTOP.clone().project(cam2), yG = V(GATE.x, hT(GATE.x, GATE.z), GATE.z).project(cam2), y0 = (1 - yT.y) / 2 * H - 30, y1 = (1 - yG.y) / 2 * H + 10;   // v11: the city band of the JE frame
    // lamps on roofs and at doors of houses the camera can actually see (a ray from the lens reaches them), in the city band of the frame
    const rc = new THREE.Raycaster(), occ = [...CITYHIDE, PLATREF.v].filter(o => o.isMesh), cand = [];
    for (const h of HOUSES) { const p = V(h.x, h.top + .7, h.z + h.d / 2 - .3), q = p.clone().project(cam2), x = (q.x + 1) / 2 * W, y = (1 - q.y) / 2 * H;
      if (!(q.z < 1 && x > 50 && x < W - 50 && y > y0 && y < y1)) continue; const dv = p.clone().sub(c.pos), dist = dv.length(); rc.set(c.pos, dv.normalize()); rc.far = dist - 1.5;
      if (rc.intersectObjects(occ, false).length) continue; cand.push({ p, x, y }); }
    const r = rng(2468), out = []; cand.sort(() => r() - .5); for (const q of cand) { if (out.length >= 56) break; if (out.every(o => Math.hypot(o.x - q.x, (o.y - q.y) * 1.6) > 34)) out.push(q); }
    const free = LAMPS.map((L, i) => i).filter(i => !LAMPS[i].gate);
    LAMP6 = out.map((o, n) => { const i = free[n]; lampPos.set([o.p.x, o.p.y, o.p.z], i * 3); return { i, at: 2.0 + n * (16.5 / Math.max(1, out.length - 1)) + r() * .25 }; });   // on through N137: lamps keep coming on
    lamps.geometry.attributes.position.needsUpdate = true; }

  STAGE.JB = t => {
    if (!LAMP6 && t >= T.cuts[3] - .001) pickLamps();   // before the camera is set (it moves the camera to choose)
    setVis(SIDE, false); setVis(CROWD, false); J.visible = true; jPose(t, T.walk6 && t >= T.walk6 ? 'J7' : 'JB');
    const C = camFlow(t), pos = C.pos; setFov(C.fov); setCam(pos, C.look); const dir = C.dirH;
    const dT = V(TTOP.x - pos.x, 0, TTOP.z - pos.z).normalize();
    const elB = t < T.hold ? lerp(1.8, 5.2, craneK(t)) : 1.8;   // v11: at the cut the sun stands where JA left it (≈5° up) and sinks toward the Temple through the crane
    setSun(sunAt(rotY(dT, -3.4), elB), Math.max(4.5, elB), V(JSTOP.x, JSTOP.y, JSTOP.z).addScaledVector(DIRC, -12), 40, 3.4);
    SKY.sunColor.value.copy(col('#fff4d8', 28)); SKY.sunGlow.value.copy(col('#ff9858', 1.5)); SKY.top.value.copy(col('#8a4a2e', .45)); SKY.horizon.value.copy(col('#ff9450', .85)); SKY.mid.value.copy(col('#c8643a', .5)); hemi.intensity = .03; goldM.emissiveIntensity = .5; sunLamp.power = 2200; film.bloomCfg.strength = .13;
    film.dofCfg.focus = C.Lc ? lerp(pos.distanceTo(J.position), pos.distanceTo(C.Lc), ss(0, 1, C.w)) : pos.distanceTo(J.position); film.dofCfg.aperture = .5;
    smoke.visible = t > T.swap; SMKK = 1; cityPeopleAt(t, t > T.swap && t < T.cuts[3]);   // v11: the living city — cooking smoke from its roofs (hidden in the ruin; it starts behind the smoke bank)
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
    // ---- N136 / N137: the sunset (u: 0 → 1 over N136's first seconds; the sun then sinks on its path)
    const n6 = T.cuts[3];
    if (t >= n6 - .001) {
      const x6 = t - n6, u = sine(clamp(x6 / 9)), ul = ss(0, 2.5, x6), [az, el] = sun6(x6);
      const seen = sunAt(rotY(D6, az), el), lightEl = Math.max(lerp(4.5, el, ul), 2.6 * ss(1.7, .8, el));
      // continuity at N136: the JB sun (from the camera) → the same sun measured from his feet
      const sd = sunAt(rotY(dT, -3.4), 1.8).lerp(seen, ss(0, 1.2, x6)).normalize();
      setSun(sd, lightEl, F6.clone().addScaledVector(D6, 30), lerp(40, 110, ul), lerp(3.4, 9, ul));
      { const c = sunL.shadow.camera; sunL.position.copy(sunL.target.position).addScaledVector(V(SUN.x, Math.tan(lightEl * D2R) * Math.hypot(SUN.x, SUN.z), SUN.z).normalize(), lerp(1200, 2800, ul)); if (c.far !== 3600) { c.far = 3600; c.updateProjectionMatrix(); } }
      sunL.shadow.normalBias = .02; sunL.shadow.bias = -.0003;
      const lowSun = ss(1.6, .2, el);   // the disc going behind the hills
      sunL.color.copy(lerp3(col('#ffc890'), col('#ff9050'), u)); sunL.intensity *= 1 - .78 * ss(1.76, 1.3, el);   // the afterglow keeps a soft light from the west (his shadow stays, toward the lens)   // the big disc sinks over seconds: the light is mostly gone before the hills' hard edge crosses the slope
      SKY.sunColor.value.copy(lerp3(col('#fff4d8', 28), col('#ffb070', 14), u)); SKY.sunGlow.value.copy(lerp3(col('#ff9858', 1.5), col('#ff7a40', 1.2), u));
      SKY.top.value.copy(lerp3(col('#8a4a2e', .45), col('#3a2418', .32), u)); SKY.mid.value.copy(lerp3(col('#c8643a', .5), col('#9a4a26', .42), u)); SKY.horizon.value.copy(lerp3(col('#ff9450', .85), col('#e0703a', .7), u));
      film.atmos.colorUp.copy(lerp3(col('#d8885a', .62), col('#8a5232', .5), u)); hemi.intensity = lerp(.03, .045, u); hemi.color.copy(col('#a07850')); hemi.groundColor.copy(col('#3a2a1e'));
      sunLamp.power = 2200 * (1 - .7 * lowSun); lamp.god = .32 * (1 - .6 * lowSun); goldM.emissiveIntensity = .5 * (1 - lowSun); CRIM.value.multiplyScalar(1 - lowSun);
      film.dofCfg.focus = pos.distanceTo(J.position); film.dofCfg.aperture = .45;
      // v9 (checker: N136–N137 must read as hope) — lamps: dozens of warm window lights coming on one after another through N136 and N137,
      // each big enough to read on a phone (core ≈ 8 px), scattered (never a pair like two eyes)
      lamps.visible = true; lampA.fill(0);
      for (const q of LAMP6) lampA[q.i] = ss(q.at, q.at + .6, x6) * (.88 + .12 * Math.sin(t * 7 + q.i) * Math.sin(t * 3.3 + q.i * 1.7));
      lamps.geometry.attributes.aA.needsUpdate = true; lampU.uPx.value = (H / 2) / Math.tan(cam.fov * D2R / 2);
      // the gate: warm light from inside its two arches (the source is the lit passage), on the arch faces and the road before it
      const gk = ss(4.2, 6.2, x6) * (.94 + .06 * Math.sin(t * 5.1) * Math.sin(t * 2.3));
      ARCHM.color.copy(col('#1c140e')).lerp(col('#ffb066', 1.7), gk); gateLight.power = 40 * gk; if (gateLight.light) gateLight.light.intensity = 1400 * gk;
      GU.uRoadGlow.value = .14 * ss(3.0, 9.0, x6);   // the pale road from his feet toward the gate holds the afterglow
      // after the sun: a warm afterglow, gold into rose, that stays bright (the frame never goes black); the end a deeper gold
      const dusk = ss(n6 + 6, n6 + 14, t), dk = ss(T.end - 4.2, T.end, t); miU.uC.value.lerp(col('#e8a490'), dusk);
      SKY.top.value.lerp(col('#8a6474', .6), dusk); SKY.mid.value.lerp(col('#e8a476', 1.0), dusk); SKY.horizon.value.lerp(col('#ffc27c', 1.55), dusk);
      SKY.sunGlow.value.multiplyScalar(1 - .45 * dusk); SKY.sunColor.value.multiplyScalar(1 - dusk);
      film.atmos.colorUp.lerp(col('#c88c74', .6), dusk); film.atmos.color.lerp(col('#d09868', .6), dusk); hemi.intensity = lerp(hemi.intensity, .1, dusk); hemi.color.copy(col('#c09080'));
      film.look.exposure = lerp(1, .95, dusk) * lerp(1, .24, dk);   // v11: the end a dark gold (mean luma ≈ 55–60) SKY.clouds.value = lerp(SKY.clouds.value, .5, dusk); pastelP.u.violet.value = lerp(.3, 0, u); pastelP.u.gild.value = lerp(.35, .5, u) + .12 * dk;
      film.look.contrast = lerp(1.38, 1.22, u); lamp.shimmer = .15 * (1 - u);
    }
    // the sun is dimmed only by what is actually in front of it
    const sv = sunVisibility((H / 2) / Math.tan(cam.fov * D2R / 2)), svk = .12 + .88 * sv;
    SKY.sunColor.value.multiplyScalar(sv * sv); SKY.sunGlow.value.multiplyScalar(svk); sunLamp.power *= sv; sunL.intensity *= .15 + .85 * sv; lamp.god *= sv; RIMU.uRimC.value.multiplyScalar(.35 + .65 * sv);
    for (const gr of BGRP) if (gr.src.isMeshBasicMaterial) gr.m.color.copy(gr.src.color).multiplyScalar(sv);
    STAGE.sunVis = sv;
  };
  // ---- JE · N136 → the end (v11, one shot; the camera stays): closer and higher than JB, a little to his right, so the road runs from his
  //      feet down into the valley and up to the gate. The sun sets behind the Temple, the lamps come on, the gate glows; then he walks down the
  //      lit road (feet planted, 1.95 m/s) from ≈7–8 % of the frame height toward the gate's light. A slight rise during N136, then a hair of drift.
  const JE = { d: [33, 30], x: [3.2, 2.8], h: [3.4, 3.8], fov: 40, xT: 610, yT: [420, 430] };   // he ≈7.8 % at the start, ≈3.9 % at the end, his feet level with the gate's light
  function camE(t) { const x6 = t - T.cuts[3], k = sine(clamp(x6 / 5.5)), dr = Math.max(0, t - T.walk6) * .045;
    const pos = V(JSTOP.x, 0, JSTOP.z).addScaledVector(DIRC, -lerp(JE.d[0], JE.d[1], k)).addScaledVector(RIGHT, lerp(JE.x[0], JE.x[1], k) + dr); pos.y = hT(pos.x, pos.z) + lerp(JE.h[0], JE.h[1], k) + .25 * dr;
    const a = aimFrom(pos, JE.fov, JE.xT, lerp(JE.yT[0], JE.yT[1], k)); return { pos, look: a.look, dirH: a.dirH, fov: JE.fov }; }
  let CASTERS = null;
  const castOthers = on => { if (!CASTERS) { const mine = new Set(); J.traverse(o => mine.add(o)); CASTERS = []; S.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && o.castShadow && !mine.has(o)) CASTERS.push(o); }); } for (const o of CASTERS) o.castShadow = on; };
  STAGE.JE = t => { STAGE.JB(t); castOthers(false);   // v11b: only he casts (his long shadow toward the lens); no hard-edged light wedge from the city's skyline
    cityPeopleAt(t, false); J.visible = true; const C = camE(t); setFov(C.fov); setCam(C.pos, C.look); sunLamp.pos.copy(cam.position).addScaledVector(SUN, 1400); lampU.uPx.value = (H / 2) / Math.tan(cam.fov * D2R / 2); film.atmos.density = .00065;
    film.dofCfg.focus = C.pos.distanceTo(J.position); film.dofCfg.aperture = .32;
    GU.uJp.value.set(J.position.x, J.position.z); GU.uJd.value.set(DIRC.x, DIRC.z); GU.uRoadGlow.value *= 3.2;   // the lit road runs from the gate to his feet (nothing lit behind him)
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
  STAGE.JN = t => STAGE.JB(t);

  function stage(t) {
    const nm = shotOf(t);
    skyGold(); WINK.value = 0; film.bloomCfg.strength = .08; for (const q of RIMSEG) q.m.visible = true; sunL.color.copy(col('#ffc890')); hemi.intensity = .55; hemi.color.copy(col('#b4a8b8')); hemi.groundColor.copy(col('#6e5236')); goldM.emissiveIntensity = .12; CRIM.value.copy(col('#ffd58a', .9));
    film.look.saturation = 1; film.look.contrast = 1; film.atmos.color.copy(ATM0); film.atmos.colorUp.copy(ATMU0); sunLamp.power = 2000; sunL.shadow.normalBias = .012; sunL.shadow.bias = -.0002;   // shadow-has-caster: shadows sit on the feet (a larger bias lifted them off)
    TFAR.castShadow = TNEAR.castShadow = false; ridge.visible = false; ashL.intensity = 0; shaft.visible = false; ashPts.visible = false; ruinSmoke.visible = false; lamps.visible = false; lampA.fill(0); lamps.geometry.attributes.aA.needsUpdate = true;
    gateLamps.forEach(g => { g.power = 0; }); smkU.uC.value.copy(col('#d8c4b0', 1)); JRIM.uRimJ.value = 1;
    if (CASTERS) castOthers(true); setTreesNear(nm !== 'JA' && t > T.swap); resetLayers(); setFarCity(false); setRuin(false); farAt(t, false);
    for (const c of CLOAKS) c.visible = nm === 'JA';
    dust.visible = false; TUFTS.visible = true; smoke.visible = false; motes.visible = false;   // shadow-has-caster: no sourceless light; roof smoke without a fire goes
    film.dofCfg.maxCoc = 22; film.atmos.scatter = 1; bank.visible = false; ashU.uFade.value = 1; ARCHM.color.copy(col('#1c140e')); gateLight.power = 0; if (gateLight.light) gateLight.light.intensity = 0; GU.uRoadGlow.value = 0; SKY.time && (SKY.time.value = t * 12); mistAt(t, nm); { const c = sunL.shadow.camera; if (c.far !== 2500) { c.far = 2500; c.updateProjectionMatrix(); } }
    applyBurn(null, 0, t, 0); STAGE[nm](t);
    birdsAt(t, nm !== 'JA', null, 9 * Math.min(1, cam.fov / 26) * lerp(1, .6, clamp((26 - cam.fov) / 13)));   // v11b: in the push the swifts stay small (they do not grow with the lens) motes.visible = false;   // v8: the birds stay through the ruin (they vanished in mid-air)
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
    return { shot: nm, p: cam.position.toArray(), d: d.toArray(), fov: cam.fov, sunEl: Math.asin(SUN.y) / D2R, ruin: inRuin(t) ? 1 : 0 }; }
  // where things land in the frame (px) at t — for framing checks (J: top of the head cloth; Jfeet; the Temple's gold top; the sun)
  function proj(t, TB, pts) { T = TB; const nm = stage(t); S.updateMatrixWorld(true);
    const named = { J: J.position.clone().add(V(0, 1.78, 0)), Jsh: J.position.clone().add(V(0, 1.45, 0)), Jfeet: J.position.clone(), temple: TTOP.clone(), sun: cam.position.clone().addScaledVector(SUN, 900) };
    const out = { shot: nm }; for (const [k, p] of Object.entries(named)) { const q = p.clone().project(cam); out[k] = [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H), +q.z.toFixed(3)]; }
    (pts || []).forEach((p, i) => { const q = V(...p).project(cam); out['p' + i] = [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; });
    return out; }
  S.updateMatrixWorld(true);
  return { film, draw, probe, proj, JE, people: { J, CROWD, SIDE }, get sunVis() { return STAGE.sunVis; } };
}
