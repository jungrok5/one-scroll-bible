// lamp-room3d.js — 「kingdom」 8부, N173 · N174 (관리자 2026-12-05 #155 · #156): the two lamplit shots rebuilt at figure scale.
//   #155 "떡 나누는거 … 떡을 잡고있는 손의 모양이나 방향 같은거 이상한데" · #156 "손으로 글쓰는거 팔목 잘린 부분 다 보여서 이상하더라" —
//   the hand close-ups of lamp-scroll-end.js ('bread', 'pen') read as flat gloves with a cut wrist. No hand close-up any more: the
//   people are whole, small in a dark room, and the one lamp is the light of the shot (the first film's way: light as the protagonist,
//   small figures, restraint). Same 3D figures and paint as the tax collector's table (roof-table-3d.js: people3d.js robed figures with
//   two-bone IK — a hand that holds something is AT its grip — Kuwahara oil pass, OIL.varnish), lit at night by a clay lamp.
//   'bread' (N173, u 0 = film N173): one lamp on a low table, six seated round it, the near two as backlit shapes; the man across the
//            table tears a flat loaf in two and hands half to the man at the end of the table; on the right a cup goes across. The
//            camera trucks slowly along the near side (one move).
//   'pen'   (N174, u 0 = film N174 − 0.6; drawn to u ≈ 6.8, then the page cuts to the scroll close-up of lamp-scroll-end.js 'pen'):
//            an old man from behind at a low desk under the lamp, a reed pen, the window over the desk with the night lake (the
//            close-up's own lake picture); he writes one line right → left, lifts the pen and lays it on the sheet (where the
//            close-up shows it lying). A slow push over his shoulder. His arm runs from his shoulder — no cut end anywhere.
//   Men wear tied head cloths; no faces (dark set-back heads); Jesus is not in these shots.
// API: const R = await (await import('./lamp-room3d.js')).build(W, H, { lake, sheet, ink });  R.draw(ctx, u, 'bread' | 'pen')
//      lake = the night-lake canvas, sheet = the pen sheet canvas, ink = the line's ink { cv, x0, y0, len, xr } (lamp-scroll-end.js S).
//      Pure in u.
import { Film, THREE, V, col, rng } from '../lib3d/cine.js';
import * as K from '../lib3d/kit.js';
import * as P from './people3d.js';

const { clamp, lerp, ss } = P;
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lv = (a, b, k) => a.clone().lerp(b, k);

// The shot's actions for the sound sheet (motion/films/actions.mjs, SOUND.md 만드는 방법 1): the same u seconds as bread(u) / penShot(u)
// below (B = the shot name the page hands draw). Keep in step with those functions when a timing there changes.
export function actions(B) {
  if (B === 'bread') return [
    { t: 0, len: 8.7, kind: 'act', what: 'the camera trucks slowly along the near side of the lamplit table (one move)' },
    { t: .5, len: 1.4, kind: 'act', what: 'the man across the table tears the flat loaf in two (dry crust, crumbs)' },
    { t: 2.0, len: 1.7, kind: 'act', what: 'he hands half the loaf to the man at the end of the table' },
    { t: 2.6, len: 1.0, kind: 'act', what: 'the clay cup is lifted from the table' },
    { t: 3.5, len: .5, kind: 'act', what: "the receiver's two hands take the half loaf" },
    { t: 3.6, len: 1.4, kind: 'act', what: 'the cup is carried across to the woman at the end' },
    { t: 4.6, len: .4, kind: 'act', what: 'she takes the cup in both hands' },
  ];
  if (B === 'pen') return [
    { t: .5, len: 4.9, kind: 'line', what: 'the old man writes one line right → left with a reed pen (penK: reed on papyrus, small pauses between words)' },
    { t: 5.4, len: .4, kind: 'act', what: 'the nib lifts from the sheet' },
    { t: 5.5, len: 1.0, kind: 'act', what: 'he lays the reed pen down on the sheet' },
    { t: 6.3, len: .9, kind: 'act', what: 'his hand withdraws to his knee; he straightens' },
  ];
  return [];
}

export async function build(W, H, src = {}) {
  const vert = H > W;
  const film = new Film({
    W, H, dur: 1e4, fov: vert ? 50 : 36, near: .05, far: 60,
    atmos: { density: .045, falloff: 0, base: 0, start: .4, color: col('#2c1a0e', .5), colorUp: col('#2a1a10', .5), max: 30, scatter: 1, anisotropy: .6, phaseMix: .6 },
    bloom: { strength: .1, radius: 1.1, tint: col('#ffd9a8') },
    dof: { focus: 4, aperture: 2, maxCoc: 16 },
    look: { exposure: 1.0, contrast: 1.12, saturation: .95, lift: col('#2e1d0f'), shadowTint: col('#f2dcc0'), highTint: col('#fff0d4'), vignette: .5, grain: .05, ca: .25 },
  });
  film.canvas.style.display = 'none';
  const S = film.scene, cam = film.camera, R = film.renderer;
  const hashGLSL = `float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), u.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), u.x), u.y); }
    float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }`;

  // ---------------------------------------------------------------- materials (as roof-table-3d.js): plaster, earth, wood; robes with a rim of light
  const RIM = { uRimP: { value: [V(), V()] }, uRimC: { value: [col('#ffcf96', 1), col('#9fb0d8', 1)] }, uRimK: { value: [1, 0] } };
  const rimify = (m, key, k = 1) => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, RIM); sh.uniforms.uRimS = { value: k };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRimP[2]; uniform vec3 uRimC[2]; uniform float uRimK[2]; uniform float uRimS;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 vp = -vViewPosition, Vd = normalize(vViewPosition); float fr = pow(1. - clamp(dot(normal, Vd), 0., 1.), 4.5);
            for (int i = 0; i < 2; i++){ vec3 Lp = (viewMatrix * vec4(uRimP[i], 1.)).xyz, dl = Lp - vp;
              float dir = smoothstep(-.2, .65, dot(normal, normalize(dl)));
              totalEmissiveRadiance += uRimC[i] * fr * dir * uRimK[i] * uRimS * .35 / (1. + dot(dl, dl) * .15); } }`); };
    m.customProgramCacheKey = () => 'lr-rim-' + key; return m; };
  const surfM = (base, key, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: base, roughness: .95, ...o });
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;\n' + hashGLSL)
        .replace('#include <map_fragment>', `#include <map_fragment>
          { vec3 N = normalize(vWN); vec2 q = abs(N.y) > .7 ? vWP.xz : (abs(N.x) > abs(N.z) ? vWP.zy : vWP.xy);
            float big = fb(q * .8 + 3.1), fine = fb(q * 6.1), st = smoothstep(.5, .66, fb(q * 2.2 + 7.));
            diffuseColor.rgb *= mix(.72, 1.12, big) * mix(.88, 1.06, fine) * (1. - st * .18); }`); };
    m.customProgramCacheKey = () => 'lr-surf-' + key; return m; };
  const M = { plaster: surfM('#7a644e', 'pl'), plaster2: surfM('#6c5644', 'pl2'), earth: surfM('#6a4e36', 'ea'), wood: surfM('#5a3c22', 'wd'), dark: surfM('#3a2818', 'dk'),
    reed: surfM('#5a4028', 'rd', { side: THREE.DoubleSide }), cloth: surfM('#b8a07a', 'cl'), clay: surfM('#7a4a2a', 'cy'), bread: surfM('#cf9654', 'br', { side: THREE.DoubleSide }), crumb: surfM('#d8b888', 'cr'),
    parch: surfM('#d6bf94', 'pa') };
  const robeCols = ['#3a281c', '#4a2216', '#30281e', '#4e3a24', '#2a221a', '#3e3022', '#4a1e14', '#322c22'];
  const robes = robeCols.map((c, i) => rimify(K.std(col(c, .62), { roughness: .95, side: THREE.DoubleSide }), 'r' + i));   // night: darker than the day room's
  const mantleCols = ['#6e5228', '#4a4a2a', '#5a2a1e', '#857a66', '#46342a', '#3a3632', '#6a4a30', '#544632'];
  const mantles = mantleCols.map((c, i) => rimify(K.std(col(c, .55), { roughness: .95, side: THREE.DoubleSide }), 'm' + i));
  const faceM = K.std('#1c120a', { roughness: 1 });
  const mk = o => P.robeMan({ face: faceM, ...o, kind: 'sit', mat: o.mat || robes[0] });
  const box = (w, h, d, x, y, z, m, parent) => { const b = new THREE.Mesh(K.roundedBox(w, h, d, Math.min(.03, w / 4, h / 4, d / 4), 2), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
  const face = (dx, dz) => Math.atan2(-dx, -dz);
  const shade = o => { o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return o; };
  // a clay saucer lamp (lathe), its spout toward −x; the flame is a small hot shape on the spout + a real light + its glow in the haze
  function clayLamp(parent, x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.045, .004], [.062, .018], [.064, .03], [.05, .034], [.03, .03]].map(([r, h]) => new THREE.Vector2(r, h)), 24), M.clay); g.add(body);
    const spout = new THREE.Mesh(new THREE.CapsuleGeometry(.016, .05, 3, 8), M.clay); spout.rotation.z = Math.PI / 2 + .25; spout.position.set(-.07, .028, 0); g.add(spout);
    shade(g);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), K.glow('#ffd896', 9)); fl.scale.set(.012, .034, .012); fl.position.set(-.105, .066, 0); g.add(fl);
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), K.glow('#fff4dc', 14)); core.scale.set(.004, .01, .004); core.position.set(-.105, .052, 0); g.add(core);
    const pos = V(x - .105, y + .07, z).add(parent.position);   // (world: the light lives in the scene)
    const L = film.lamp(pos, '#ffbe78', { power: .2, size: .5, light: 2.2, distance: 9, shadow: true, fog: 1 });
    return { g, fl, core, L, pos };
  }

  // ================================================================ BREAD (room A at the origin)
  const A = new THREE.Group(); S.add(A);
  const AX = 3.4, AZ0 = -2.4, AZ1 = 5.6, AH = 2.75, TY = .4;   // room half-width, back / front wall z, ceiling; table top height
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * AX, AZ1 - AZ0), M.earth); fl.rotation.x = -Math.PI / 2; fl.position.z = (AZ0 + AZ1) / 2; fl.receiveShadow = true; A.add(fl);
    const wall = (w, h, x, y, z, ry, m) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; A.add(p); return p; };
    // the back wall with a small high window (moonlight); side walls; the front wall behind the camera
    const WX0 = .95, WX1 = 1.38, WY0 = 1.5, WY1 = 2.0;
    wall(WX0 + AX, AH, (-AX + WX0) / 2, AH / 2, AZ0, 0, M.plaster); wall(AX - WX1, AH, (WX1 + AX) / 2, AH / 2, AZ0, 0, M.plaster);
    wall(WX1 - WX0, WY0, (WX0 + WX1) / 2, WY0 / 2, AZ0, 0, M.plaster); wall(WX1 - WX0, AH - WY1, (WX0 + WX1) / 2, (AH + WY1) / 2, AZ0, 0, M.plaster);
    wall(AZ1 - AZ0, AH, -AX, AH / 2, (AZ0 + AZ1) / 2, Math.PI / 2, M.plaster2); wall(AZ1 - AZ0, AH, AX, AH / 2, (AZ0 + AZ1) / 2, -Math.PI / 2, M.plaster2);
    wall(2 * AX, AH, 0, AH / 2, AZ1, Math.PI, M.plaster);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * AX, AZ1 - AZ0), M.reed); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, AH, (AZ0 + AZ1) / 2); A.add(ceil);
    for (let x = -AX + .35; x <= AX - .3; x += .62) box(.15, .18, AZ1 - AZ0, x, AH - .09, (AZ0 + AZ1) / 2, M.wood, A);
    box(.08, .06, .62, (WX0 + WX1) / 2, WY0 - .03, AZ0 + .05, M.wood, A);   // the sill
    const night = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshBasicMaterial({ color: col('#0f1628', .6) })); night.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, AZ0 - .6); A.add(night);
    const r = rng(14); for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(.004 + r() * .004, 6, 4), K.glow('#dfe6ff', 1 + r() * 1.5)); st.position.set((WX0 + WX1) / 2 + (r() - .5) * .9, (WY0 + WY1) / 2 + (r() - .3) * .7, AZ0 - .58); A.add(st); }
    // the low table: top, legs; a cloth runner; bowls, cups, the other loaf, a jug; cushions under the six; jars by the walls
    box(1.9, .05, .78, 0, TY - .025, 0, M.wood, A); for (const [x, z] of [[-.85, -.32], [.85, -.32], [-.85, .32], [.85, .32]]) box(.07, TY - .05, .07, x, (TY - .05) / 2, z, M.wood, A);
    box(1.3, .008, .4, -.05, TY + .004, 0, M.cloth, A);
    for (const [x, z] of [[-.55, .12], [.62, .1]]) { const bw = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.clay); bw.position.set(x, TY + .09, z); bw.castShadow = true; A.add(bw); }
    for (const [x, z] of [[-.2, .2], [.75, -.12]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.036, .028, .08, 10), M.clay); c.position.set(x, TY + .04, z); c.castShadow = true; A.add(c); }
    { const j = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.06, .01], [.085, .08], [.07, .16], [.03, .2], [.034, .24], [0, .24]].map(([a, b]) => new THREE.Vector2(a, b)), 16), M.clay); j.position.set(.32, TY, -.22); shade(j); A.add(j); }
    for (let i = 0; i < 4; i++) { const j = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 10), M.dark); j.scale.set(1, 1.45, 1); j.position.set(-AX + .35, .28, -1.6 + i * .5 + r() * .15); shade(j); A.add(j); }
    box(1.8, .38, .4, AX - .25, .19, -1.0, M.wood, A);
  }
  // the people: two across the table (the bread, the cup), one at each end, two on the near side (their backs to us)
  const SEAT = [
    { key: 'brk', x: -.4, z: -.74, ry: Math.PI, o: { h: 1.72, head: 'cloth', broad: 1.05 }, robe: 3, mant: 0 },
    { key: 'cup', x: .48, z: -.76, ry: Math.PI, o: { h: 1.66, head: 'cloth' }, robe: 1, mant: 5 },
    { key: 'rcv', x: -1.24, z: -.04, ry: -Math.PI / 2, o: { h: 1.7, head: 'cloth' }, robe: 5, mant: 6 },
    { key: 'drk', x: 1.24, z: .0, ry: Math.PI / 2, o: { h: 1.55, head: 'veil', broad: .84 }, robe: 0, mant: 4 },
    { key: 'mid', x: .06, z: -.86, ry: Math.PI, o: { h: 1.56, head: 'veil', broad: .84 }, robe: 7, mant: 1 },
    // the near two at the corners (their backs to us, dark against the light) frame the table without hiding it
    { key: 'n1', x: -1.52, z: .86, ry: -.99, o: { h: 1.72, head: 'cloth', broad: 1.08 }, robe: 4, mant: 2 },
    { key: 'n2', x: 1.28, z: .74, ry: .99, o: { h: 1.2, head: 'cloth', child: true, broad: .9 }, robe: 2, mant: 1 },
  ];
  const PA = {}; for (const q of SEAT) { const p = mk({ ...q.o, mat: robes[q.robe], cloth: mantles[q.mant] }); p.position.set(q.x, .05, q.z); p.rotation.y = q.ry; p.userData.ph = q.x * .37 + q.z; A.add(p); PA[q.key] = p; }
  for (const q of SEAT) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.27, .29, .06, 16), M.dark); c.position.set(q.x, .03, q.z); c.receiveShadow = true; A.add(c); }
  const lampA = clayLamp(A, .12, TY, .02); lampA.I = 2.3;
  // the flat loaf, torn in two: two halves, each a half disc with a ragged straight edge (extruded), lying in the man's hands facing us
  const halfGeo = side => { const s = new THREE.Shape(), Rr = .12, r = rng(side > 0 ? 3 : 9);
    s.moveTo(0, -Rr); for (let i = 1; i <= 20; i++) { const a = -Math.PI / 2 + i / 20 * Math.PI; s.lineTo(side * Math.cos(a) * Rr, Math.sin(a) * Rr); }
    for (let i = 1; i < 12; i++) { const y = Rr - i / 12 * 2 * Rr; s.lineTo(side * (.006 + (r() - .5) * .018), y); } s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -.011); return g; };
  const halves = [halfGeo(-1), halfGeo(1)].map(g => { const m = new THREE.Mesh(g, M.bread); m.castShadow = true; m.receiveShadow = true; A.add(m); return m; });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.038, .03, .085, 12), M.clay); cup.castShadow = true; A.add(cup);
  const moonA = new THREE.DirectionalLight(col('#8a9cd0'), .14); moonA.position.set(1.2, 5, -6); moonA.target.position.set(-.3, 0, .5); A.add(moonA, moonA.target);
  const hemiA = new THREE.HemisphereLight(col('#4a3e44'), col('#2a1a0e'), .62); A.add(hemiA);
  // the lamp's light thrown back off the plaster (no source of its own): keeps the side walls out of black in the wide frame (#154 both-orientations)
  for (const sx of [-1, 1]) { const b = new THREE.PointLight(col('#c88a52'), .55, 4.2, 1.4); b.position.set(sx * 2.3, 1.15, .9); A.add(b); }

  // ================================================================ PEN (room B, 40 m to the side)
  const Bm = new THREE.Group(); Bm.position.set(40, 0, 0); S.add(Bm);
  const BX0 = -1.8, BX1 = 2.9, BZ0 = -1.45, BZ1 = 3.2, BH = 2.6;
  const WIN = { cx: .3, w: .74, y0: .78, ys: 1.5 };   // the arched window over the desk (round head on top of ys)
  const DESK = { x: .1, z: -.58, w: 1.05, d: .52, y: .37 };
  const SH = { w: .82 };   // the sheet's width on the desk (its depth from the texture's aspect)
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(BX1 - BX0, BZ1 - BZ0), M.earth); fl.rotation.x = -Math.PI / 2; fl.position.set((BX0 + BX1) / 2, 0, (BZ0 + BZ1) / 2); fl.receiveShadow = true; Bm.add(fl);
    // the back wall with the arched window cut through it (extruded, .3 m thick)
    const s = new THREE.Shape(); s.moveTo(BX0, 0); s.lineTo(BX1, 0); s.lineTo(BX1, BH); s.lineTo(BX0, BH); s.closePath();
    const hp = new THREE.Path(), r0 = WIN.w / 2; hp.moveTo(WIN.cx - r0, WIN.y0); hp.lineTo(WIN.cx + r0, WIN.y0); hp.lineTo(WIN.cx + r0, WIN.ys);
    for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI; hp.lineTo(WIN.cx + Math.cos(a) * r0, WIN.ys + Math.sin(a) * r0); } hp.closePath(); s.holes.push(hp);
    const wg = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 8 }); const wm = new THREE.Mesh(wg, M.plaster); wm.position.z = BZ0 - .3; wm.castShadow = wm.receiveShadow = true; Bm.add(wm);
    const side = (x, ry, m) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(BZ1 - BZ0, BH), m); p.position.set(x, BH / 2, (BZ0 + BZ1) / 2); p.rotation.y = ry; p.receiveShadow = true; Bm.add(p); };
    side(BX0, Math.PI / 2, M.plaster2); side(BX1, -Math.PI / 2, M.plaster2);
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(BX1 - BX0, BH), M.plaster); p.position.set((BX0 + BX1) / 2, BH / 2, BZ1); p.rotation.y = Math.PI; Bm.add(p); }
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(BX1 - BX0, BZ1 - BZ0), M.reed); ceil.rotation.x = Math.PI / 2; ceil.position.set((BX0 + BX1) / 2, BH, (BZ0 + BZ1) / 2); Bm.add(ceil);
    for (let x = BX0 + .3; x <= BX1 - .2; x += .6) box(.14, .16, BZ1 - BZ0, x, BH - .08, (BZ0 + BZ1) / 2, M.wood, Bm);
    box(WIN.w + .12, .05, .36, WIN.cx, WIN.y0 - .025, BZ0 - .12, M.wood, Bm);   // the sill
    // beyond the window: the night lake of the close-up (its own picture), far enough to move a little against the frame
    if (src.lake) { const t = new THREE.CanvasTexture(src.lake); t.colorSpace = THREE.SRGBColorSpace; const lw = 2.6, lh = lw * src.lake.height / src.lake.width;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: t, color: col('#ffffff', 1.25) })); pl.position.set(WIN.cx + .05, WIN.ys - .1, BZ0 - 2.2); Bm.add(pl); }
    // the low desk; a cushion; a jar and a basket of scrolls in the dark
    box(DESK.w, .045, DESK.d, DESK.x, DESK.y - .022, DESK.z, M.wood, Bm); for (const [dx, dz] of [[-.46, -.2], [.46, -.2], [-.46, .2], [.46, .2]]) box(.06, DESK.y - .045, .06, DESK.x + dx, (DESK.y - .045) / 2, DESK.z + dz, M.wood, Bm);
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(.27, .29, .06, 16), M.dark); cu.position.set(.16, .03, .02); cu.receiveShadow = true; Bm.add(cu);
    const jr = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.1, .02], [.15, .2], [.12, .42], [.06, .5], [.07, .56], [0, .56]].map(([a, b]) => new THREE.Vector2(a, b)), 18), M.clay); jr.position.set(-.85, 0, -1.05); shade(jr); Bm.add(jr);
  }
  // the sheet on the desk (the close-up's own page: its texture, with the line being written in plain ink on top) + its two rolls
  const sheetTex = src.sheet ? new THREE.CanvasTexture(src.sheet) : null; if (sheetTex) { sheetTex.colorSpace = THREE.SRGBColorSpace; sheetTex.anisotropy = 8; }
  const SD = src.sheet ? SH.w * src.sheet.height / src.sheet.width : .25;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(SH.w, SD), sheetTex ? new THREE.MeshStandardMaterial({ map: sheetTex, roughness: .9, alphaTest: .3 }) : M.parch);
  sheet.rotation.x = -Math.PI / 2; sheet.position.set(DESK.x, DESK.y + .003, DESK.z + .02); sheet.receiveShadow = true; Bm.add(sheet);
  for (const sd of [-1, 1]) { const rl = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, SD + .03, 14), M.parch); rl.rotation.x = Math.PI / 2; rl.position.set(DESK.x + sd * (SH.w / 2 + .02), DESK.y + .024, DESK.z + .02); shade(rl); Bm.add(rl);
    for (const e of [-1, 1]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .05, 8), M.wood); k.rotation.x = Math.PI / 2; k.position.set(rl.position.x, rl.position.y, rl.position.z + e * (SD / 2 + .04)); shade(k); Bm.add(k); } }
  // sheet texture px → desk point (group frame)
  const onSheet = (px, py) => V(DESK.x + (px / (src.sheet ? src.sheet.width : 1) - .5) * SH.w, DESK.y + .005, DESK.z + .02 + (py / (src.sheet ? src.sheet.height : 1) - .5) * SD);
  // the line in plain ink, revealed right → left as the pen moves (a strip over the sheet, the close-up's own ink canvas)
  let inkU = null;
  if (src.ink && src.sheet) { const I = src.ink, t = new THREE.CanvasTexture(I.cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const a = onSheet(I.x0, I.y0), b = onSheet(I.x0 + I.cv.width, I.y0 + I.cv.height);
    inkU = { tInk: { value: t }, uCut: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: inkU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 vUv; uniform sampler2D tInk; uniform float uCut; void main(){ if (vUv.x < uCut) discard; vec4 c = texture2D(tInk, vUv); gl_FragColor = vec4(vec3(.05, .03, .015), c.a * .92); }' });
    const g = new THREE.Mesh(new THREE.PlaneGeometry(b.x - a.x, b.z - a.z), m); g.rotation.x = -Math.PI / 2; g.position.set((a.x + b.x) / 2, DESK.y + .006, (a.z + b.z) / 2); Bm.add(g);
    inkU.x1 = (I.xr) / I.cv.width; inkU.len = I.len / I.cv.width; inkU.tip = k => onSheet(I.x0 + I.xr - I.len * k, I.y0 + I.yt + I.gs * .5); }
  const lampB = clayLamp(Bm, .4, DESK.y, -.76); lampB.I = .9;
  // the old man: seated on the near side, his back to us, stooped over the sheet; a reed pen in his right hand
  const old = mk({ h: 1.7, broad: 1.04, head: 'cloth', mat: robes[2], cloth: mantles[3] }); old.position.set(.2, .05, -.02); old.rotation.y = 0; old.userData.ph = .3; Bm.add(old);
  const pen = new THREE.Group(); Bm.add(pen);
  { const reed = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0045, .2, 6), M.reed); reed.position.y = .1; reed.castShadow = true; pen.add(reed);
    const nib = new THREE.Mesh(new THREE.ConeGeometry(.0035, .014, 6), M.dark); nib.rotation.x = Math.PI; nib.position.y = -.007; pen.add(nib); }
  const ink = new THREE.Mesh(new THREE.CylinderGeometry(.03, .034, .045, 12), M.clay); ink.position.set(DESK.x + .48, DESK.y + .022, DESK.z + .1); ink.castShadow = true; Bm.add(ink);
  const moonB = new THREE.SpotLight(col('#8ea2d8'), 1.4, 6, .5, .8, 1.5); moonB.position.set(WIN.cx, 1.9, BZ0 - 1.2); moonB.target.position.set(.2, .6, .2); Bm.add(moonB, moonB.target);
  const hemiB = new THREE.HemisphereLight(col('#3c3440'), col('#1c120a'), .36); Bm.add(hemiB);

  // ================================================================ the oil pass (as roof-table-3d.js)
  const FS = (frag, uniforms) => { const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); return { m, sc, u: m.uniforms }; };
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const rtA = new THREE.WebGLRenderTarget(film.w, film.h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const oilP = FS(`varying vec2 vUv; uniform sampler2D tIn; uniform vec2 px; uniform float frame, grain;
    ${hashGLSL}
    float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
    void main(){
      const int R = 4; vec3 m[4]; vec3 s2[4]; for (int k = 0; k < 4; k++){ m[k] = vec3(0.); s2[k] = vec3(0.); }
      for (int y = 0; y <= R; y++) for (int x = 0; x <= R; x++){
        vec3 a = texture2D(tIn, vUv + vec2(-x, -y) * px).rgb, b = texture2D(tIn, vUv + vec2(x, -y) * px).rgb, c = texture2D(tIn, vUv + vec2(x, y) * px).rgb, d = texture2D(tIn, vUv + vec2(-x, y) * px).rgb;
        m[0] += a; s2[0] += a * a; m[1] += b; s2[1] += b * b; m[2] += c; s2[2] += c * c; m[3] += d; s2[3] += d * d; }
      float n = float((R + 1) * (R + 1)), best = 1e9; vec3 col = vec3(0.);
      for (int k = 0; k < 4; k++){ vec3 mu = m[k] / n, v = abs(s2[k] / n - mu * mu); float sv = v.r + v.g + v.b; if (sv < best){ best = sv; col = mu; } }
      float l = lum(col), gx = lum(texture2D(tIn, vUv + vec2(3., 0.) * px).rgb) - lum(texture2D(tIn, vUv - vec2(3., 0.) * px).rgb), gy = lum(texture2D(tIn, vUv + vec2(0., 3.) * px).rgb) - lum(texture2D(tIn, vUv - vec2(0., 3.) * px).rgb);
      float ang = atan(gy, gx) + 1.5708; if (abs(gx) + abs(gy) < .012) ang = .9 + .4 * (vn(vUv * 6.) - .5);
      vec2 p = gl_FragCoord.xy, d = vec2(cos(ang), sin(ang)), e = vec2(-d.y, d.x); vec2 q = vec2(dot(p, d) / 13., dot(p, e) / 2.6);
      float br = vn(q) * .65 + vn(q * 2.1 + 7.) * .35, load = smoothstep(.12, .6, l);
      col *= 1. + (br - .5) * mix(.05, .16, load);
      col += vec3(1., .94, .82) * smoothstep(.72, .95, br) * smoothstep(.45, .85, l) * .05;
      col += (hh(p + frame * 1.37) - .5) * grain;
      gl_FragColor = vec4(col, 1.);
    }`, { tIn: { value: null }, px: { value: new THREE.Vector2(1 / film.w, 1 / film.h) }, frame: { value: 0 }, grain: { value: .02 } });
  const realSRT = R.setRenderTarget.bind(R);
  function renderAll(t) {
    R.setRenderTarget = (tg, ...a) => realSRT(tg === null ? rtA : tg, ...a);
    try { film.render(t); } finally { R.setRenderTarget = realSRT; }
    oilP.u.tIn.value = rtA.texture; oilP.u.frame.value = film.frame; realSRT(null); R.render(oilP.sc, ocam);
  }

  // ================================================================ the shots
  // camera keys [u, [px, py, pz, lx, ly, lz, fov, exposure, focus, aperture]] → cubic Hermite, Catmull-Rom tangents (C1, still at the ends)
  const spline = (Kk, t) => { if (t <= Kk[0][0]) return Kk[0][1].slice(); const n = Kk.length; if (t >= Kk[n - 1][0]) return Kk[n - 1][1].slice();
    let i = 0; while (t > Kk[i + 1][0]) i++; const [t0, a] = Kk[i], [t1, b] = Kk[i + 1], h = t1 - t0, u = (t - t0) / h;
    const tan = j => j <= 0 || j >= n - 1 ? Kk[j][1].map(() => 0) : Kk[j + 1][1].map((v, c) => (v - Kk[j - 1][1][c]) / (Kk[j + 1][0] - Kk[j - 1][0]));
    const ma = tan(i), mb = tan(i + 1), h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u;
    return a.map((v, c) => h00 * v + h10 * h * ma[c] + h01 * b[c] + h11 * h * mb[c]); };
  const setCam = (cv, off) => { cam.position.set(cv[0], cv[1], cv[2]).add(off); cam.up.set(0, 1, 0); cam.lookAt(V(cv[3], cv[4], cv[5]).add(off)); cam.fov = cv[6]; cam.updateProjectionMatrix();
    film.look.exposure = cv[7]; film.dofCfg.focus = cv[8]; film.dofCfg.aperture = cv[9]; };
  const flick = u => 1 + .05 * Math.sin(u * 7.3) * Math.sin(u * 2.9 + 1) + .03 * Math.sin(u * 17.1) + .02 * Math.sin(u * 31.3);
  function lampLife(Lp, u, k = 1) { const f = flick(u); Lp.L.light.intensity = (Lp.I || 2.2) * f * k; Lp.L.power = .22 * f * k; Lp.fl.scale.set(.012, .034 * (.92 + .16 * (f - 1) / .1 + .04 * Math.sin(u * 11)), .012); Lp.fl.position.x = -.105 + .002 * Math.sin(u * 3.3); }
  const ZERO = V();
  const inR = (p, w) => w.clone().applyMatrix4(p.matrix.clone().invert());   // group point → that figure's root frame
  const restH = s => [V(-.17 * s, .3 * s, -.3 * s), V(.17 * s, .3 * s, -.28 * s)];

  // ---- 'bread' (u 0 = N173; drawn to ~8.7, the last 1.2 s under the dissolve to 'pen')
  const CAM_BREAD = vert
    ? [[0, [-1.05, 1.62, 3.4, -.62, .66, -.35, 50, 1.7, 3.9, 1.6]], [8.7, [-.62, 1.5, 2.95, -.55, .62, -.35, 50, 1.7, 3.4, 1.6]]]
    : [[0, [-.75, 1.58, 4.15, -.35, .52, -.35, 36, 1.7, 4.6, 1.6]], [8.7, [.05, 1.46, 3.7, -.22, .52, -.35, 36, 1.7, 4.1, 1.6]]];
  function bread(u) {
    A.visible = true; Bm.visible = false; lampA.L.light.visible = true; lampB.L.light.visible = false; lampB.L.power = 0; moonA.visible = hemiA.visible = true; moonB.visible = hemiB.visible = false;
    lampLife(lampA, u + 3);
    for (const p of Object.values(PA)) p.updateMatrix();
    const B = PA.brk, s = B.userData.s;
    // the loaf in his two hands, facing us (B's root frame); torn apart 0.5–1.9; then the right-hand half (his right = our left)
    // goes to the man at the left end: carried 2.0–3.7, both of the receiver's hands on it 3.5–4.0, B lets go at 4.0
    const C0 = V(0, .58 * s, -.36 * s), tear = eio((u - .5) / 1.4), gap = .012 + .085 * tear, tilt = .32 * tear;
    const toG = v => v.clone().applyMatrix4(B.matrix);
    const pass = eio((u - 2.0) / 1.7), home = eio((u - 4.0) / 1.6), back = eio((u - 4.0) / 1.4);
    const E = PA.rcv, es = E.userData.s;
    // grips (B's root frame): each hand a little behind its half (fingers behind, toward him), 6 cm in from the outer edge
    const gL = C0.clone().add(V(-gap - .06, -.01 * tear, .014)), gR = C0.clone().add(V(gap + .06, -.01 * tear, .014));
    const hand0 = toG(gR), meet = V(-.9, .6, -.3), held = V(-.98, .55, -.08);
    const grip = u < 4.0 ? lv(hand0, meet, pass) : lv(meet, held, home);   // the passed half's grip point (group)
    const qB = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, B.rotation.y, 0)), qE = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5, E.rotation.y, 0));
    // B's own half: torn off to his left, then brought to the middle in front of him (he holds it with both hands)
    const own = lv(C0.clone().add(V(-gap, -.01 * tear, 0)), C0.clone().add(V(-.05, -.07, 0)), back);
    halves[0].quaternion.copy(qB).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.15, 0, tilt * (1 - back))));
    halves[0].position.copy(toG(own));
    // the passed half: its grip follows the hands; its body hangs from the grip (origin = the torn edge, 6 cm in from the grip)
    halves[1].quaternion.copy(qB).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.15, 0, -tilt))).slerp(qE, eio((u - 2.4) / 2.6));
    halves[1].position.copy(grip.clone().sub(V(.06, 0, 0).applyQuaternion(halves[1].quaternion)));
    const cen1 = V(.05, 0, 0).applyQuaternion(halves[1].quaternion).add(halves[1].position), up1 = V(0, 1, 0).applyQuaternion(halves[1].quaternion);
    // B: his right hand on the passed half until 4.0, then both hands on his own half
    const bR = u < 2.0 ? gR : u < 4.0 ? inR(B, grip).add(V(0, -.01, .012)) : lv(inR(B, meet), own.clone().add(V(-.005, -.01, .014)), back);
    const bL = lv(gL, own.clone().add(V(-.09, -.01, .014)), back);
    P.pose(B, { breath: P.breath(u, .2), lean: -.08 - .06 * tear - .08 * Math.sin(clamp((u - 2) / 2.4) * Math.PI), twist: -.32 * Math.sin(clamp((u - 1.9) / 3.2) * Math.PI), side: 0,
      head: [-.32 + .1 * pass * (1 - home), -.35 * Math.sin(clamp((u - 1.8) / 3.6) * Math.PI)], hands: [bL, bR] });
    // the receiver: his hands come up from his lap (blended, no snap) to the half, take it, bring it in
    const rk = ss(2.4, 3.6, u), eh = cen1.clone().add(V(0, -.03, 0)), eL = inR(E, eh.clone().addScaledVector(up1, .045)), eR = inR(E, eh.clone().addScaledVector(up1, -.045));   // under the half, palms up
    P.pose(E, { breath: P.breath(u, .6), lean: -.1 - .12 * rk * (1 - home * .6), head: [-.2 - .2 * rk, .5 * (1 - rk) * Math.min(1, u / 2)], hands: restH(es).map((v, i) => lv(v, i ? eR : eL, rk)) });
    // the cup on the right: lifted by the man across (his left hand = toward the end), handed to the woman at the end 3.6–5.0
    const Cp = PA.cup, cs = Cp.userData.s, D = PA.drk, ds = D.userData.s;
    const c0 = V(.32, TY + .045, -.18), c1 = V(.5, .6, -.36), c2 = V(.86, .6, -.24), c3 = V(1.02, .62, -.04);
    const lift = eio((u - 2.6) / 1.0), carry = eio((u - 3.6) / 1.4), dtake = ss(4.6, 5.0, u), dHome = eio((u - 5.0) / 1.6);
    const cupPos = u < 3.6 ? lv(c0, c1, lift) : u < 5.0 ? lv(c1, c2, carry) : lv(c2, c3, dHome);
    cup.position.copy(cupPos); cup.rotation.set(0, 0, 0);
    const reachC = ss(2.0, 2.6, u) * (1 - ss(5.0, 5.8, u));
    const cL = u < 5.0 ? inR(Cp, cupPos.clone().add(V(-.028, 0, -.032))) : inR(Cp, c2.clone().add(V(-.06, -.05, -.04)));   // his hand round the cup's far side
    P.pose(Cp, { breath: P.breath(u, .4), lean: -.1 - .12 * Math.sin(clamp((u - 2.2) / 3.6) * Math.PI), twist: .28 * Math.sin(clamp((u - 2.8) / 3.0) * Math.PI), head: [-.25, .3 * carry * (1 - dHome)],
      hands: [lv(restH(cs)[0], cL, reachC), restH(cs)[1]] });
    const dk = ss(3.9, 4.8, u);
    P.pose(D, { breath: P.breath(u, .8), lean: -.08 - .1 * dk, head: [-.22 - .12 * dk, -.35 * (1 - dk)], hands: restH(ds).map((v, i) => lv(v, inR(D, cupPos.clone().add(V(.03, -.012, i ? .036 : -.036))), dk)) });
    P.pose(PA.mid, { breath: P.breath(u, .5), lean: -.12, head: [-.3, lerp(-.25, .3, ss(2.6, 4.6, u))], hands: restH(PA.mid.userData.s) });
    // the near two (backs to us): breathing; heads follow the bread, then the cup
    const N1 = PA.n1, N2 = PA.n2;
    P.pose(N1, { breath: P.breath(u, .1), lean: -.1, head: [-.15, lerp(-.15, .2, ss(2, 4, u)) + .05 * Math.sin(u * .6)], hands: restH(N1.userData.s) });
    P.pose(N2, { breath: P.breath(u, .9), lean: -.05, head: [-.1, lerp(.2, -.25, ss(3.2, 5.2, u))], hands: restH(N2.userData.s) });
    RIM.uRimP.value[0].copy(lampA.pos); RIM.uRimK.value[0] = 2.6 * flick(u + 3); RIM.uRimC.value[0].copy(col('#ffc890'));
    RIM.uRimP.value[1].set(1.15, 1.8, AZ0 - .2); RIM.uRimK.value[1] = .5; RIM.uRimC.value[1].copy(col('#8ea2d8'));
    setCam(spline(CAM_BREAD, u), ZERO);
    renderAll(u);
  }

  // ---- 'pen' (u 0 = N174 − 0.6; the page cuts away at PEN_CUT)
  const CAM_PEN = vert
    ? [[0, [1.2, 1.66, 1.45, .14, .5, -.62, 56, 1.4, 2.4, 1.8]], [7.2, [1.02, 1.58, 1.15, .14, .48, -.62, 56, 1.4, 2.1, 1.8]]]
    : [[0, [1.6, 1.66, 1.42, .1, .4, -.6, 46, 1.4, 2.6, 1.8]], [7.2, [1.36, 1.56, 1.12, .12, .38, -.6, 46, 1.4, 2.25, 1.8]]];
  const penK = u => { const k = clamp((u - .5) / 4.9); return clamp(k + .012 * Math.sin(k * 40)); };   // the line: right → left, a little pause between words
  const REST = onSheet(src.sheet ? (490 + 960) * 1.35 : 0, src.sheet ? (560 - 190) * 1.35 : 0);   // where the pen is laid: on the sheet below the line's right end (lamp-scroll-end.js PEN_REST)
  function penShot(u) {
    A.visible = false; Bm.visible = true; lampA.L.light.visible = false; lampA.L.power = 0; lampB.L.light.visible = true; moonA.visible = hemiA.visible = false; moonB.visible = hemiB.visible = true;
    lampLife(lampB, u + 5);
    old.updateMatrix(); const s = old.userData.s;
    const k = penK(u), lay = eio((u - 5.5) / 1.0), withdraw = eio((u - 6.3) / .9);
    const tip0 = inkU ? inkU.tip(k) : V(.25, DESK.y, DESK.z);
    const stroke = .004 * Math.max(0, Math.sin(u * 21)) * (1 - ss(5.2, 5.5, u)) + .05 * ss(5.4, 5.8, u) * (1 - lay);   // the nib lifts a hair between strokes; then up
    const tip = tip0.clone().add(V(0, stroke, 0));
    // the reed: from the nib up and back toward his hand; laid flat on the sheet at REST, pointing away from him
    const qW = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(.32, .82, .48).normalize()), qL = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(.55, .02, -.83).normalize());
    const restPos = REST.clone().add(V(-.03, .004, .04));
    pen.position.copy(lv(tip, restPos, lay)); pen.quaternion.copy(qW).slerp(qL, lay);
    const grip = V(0, .075, 0).applyQuaternion(pen.quaternion).add(pen.position);
    if (inkU) inkU.uCut.value = inkU.x1 - inkU.len * k;
    // his right hand at the grip (it lets go and comes back to his knee after laying the pen down); the left flat on the sheet's left
    const rest = restH(s), rH = lv(inR(old, grip.clone().add(V(.012, .01, .012))), rest[1], withdraw), lH = inR(old, onSheet(src.sheet ? src.sheet.width * .2 : 0, src.sheet ? src.sheet.height * .55 : 0).add(V(0, .02, .02)));
    const bob = .01 * Math.sin(u * 2.1);
    P.pose(old, { breath: P.breath(u, .3), lean: -.32 + .12 * withdraw + bob, twist: .04 * Math.sin(u * .9) - .05 * k, side: .03, head: [-.3 + .12 * withdraw, -.06 + .1 * k], hands: [lv(lH, rest[0], withdraw * .4), rH] });
    RIM.uRimP.value[0].copy(lampB.pos); RIM.uRimK.value[0] = 3.0 * flick(u + 5); RIM.uRimC.value[0].copy(col('#ffc890'));
    RIM.uRimP.value[1].set(WIN.cx, WIN.ys, BZ0 - .2).add(Bm.position); RIM.uRimK.value[1] = .9; RIM.uRimC.value[1].copy(col('#8ea2d8'));
    setCam(spline(CAM_PEN, u), Bm.position);
    renderAll(u);
  }
  // the flame seen through the lens (as lamp-scroll-end.js bloom()): a soft halo, a hot core, a faint anamorphic streak; hidden behind
  // whatever stands in front of it (a depth test against the scene's own depth at the flame)
  const glow = (ctx, x, y, r, c, a) => { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.25, `rgba(${c},${a * .4})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const fp = V(), ray = new THREE.Raycaster(), rd = V();
  const occl = g => { const out = []; g.traverse(o => { if (o.isMesh && !(o.material && o.material.isMeshBasicMaterial)) out.push(o); }); return out; };
  let OCC = null;
  function flameVis(Lp) {   // the share of five rays from the lens to the flame (its centre and four points round it) that nothing stops
    if (!OCC) OCC = { a: occl(A), b: occl(Bm) }; const list = Lp === lampA ? OCC.a : OCC.b; let n = 0;
    for (const [dx, dy] of [[0, 0], [.012, 0], [-.012, 0], [0, .016], [0, -.01]]) { const p = Lp.pos.clone().add(V(dx, dy, 0)); rd.copy(p).sub(cam.position); const d = rd.length(); rd.divideScalar(d);
      ray.set(cam.position, rd); ray.far = d - .02; if (!ray.intersectObjects(list, false).length) n++; }
    return n / 5; }
  function flameGlow(ctx, Lp, u) {
    fp.copy(Lp.pos).project(cam); if (fp.z > 1 || fp.z < -1) return; const x = (fp.x + 1) / 2 * W, y = (1 - fp.y) / 2 * H, d = cam.position.distanceTo(Lp.pos), sc = Math.min(W, H) / 1080 * 2.2 / d, f = flick(u);
    // occlusion: the scene depth at the flame (the oil pass keeps no depth: read the film's own depth target)
    const vis = flameVis(Lp);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x, y, 520 * sc, '255,160,80', .16 * f * vis); glow(ctx, x, y, 150 * sc, '255,190,110', .32 * f * vis); glow(ctx, x, y, 34 * sc, '255,240,210', .55 * f * vis);
    ctx.translate(x, y); ctx.scale(1, .02); glow(ctx, 0, 0, 900 * sc, '255,190,120', .1 * f * vis); ctx.restore(); }
  function draw(ctx, u, which) {
    const Lp = which === 'pen' ? lampB : lampA;
    if (which === 'pen') penShot(u); else bread(u);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(film.canvas, 0, 0, W, H); ctx.restore();
    if (window.OIL) OIL.varnish(ctx, .45);
    flameGlow(ctx, Lp, u);
  }
  S.updateMatrixWorld(true);
  return { film, draw };
}
