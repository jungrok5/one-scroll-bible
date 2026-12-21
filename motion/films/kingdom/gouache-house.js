// gouache-house.js — 「kingdom」 4부 삭개오 (round 10, batch 10-4 B; film 437.0 (N33) → 467.8 (Q19b)): the house of Zacchaeus at night
//   N33  「사람들은 죄인의 집에 들어갔다며 수군거렸지만, / 삭개오는 기뻐하며 그 왕을 모셔 들였습니다.」 · N33b 「그리고 삭개오가 일어나 말했습니다.」 ·
//   Q19  눅 19:8 「주여 보시옵소서 내 소유의 절반을 가난한 자들에게 주겠사오며 / 만일 누구의 것을 속여 빼앗은 일이 있으면 네 갑절이나 갚겠나이다」 ·
//   N33c 「예수님이 말씀하셨습니다.」  (Q19b at 467.8 is nocturne3d.js — a cut to the street, low and from the side)
// History: built 2026-11-22 for the old part 7 (pilot sample-part7b.html). Round 10-4 (2026-12-04, page sample-r10-zacchaeus.html)
// fixes the blind check part7b-pilot3:
//   * MAJOR the big purse flew in from the upper left and floated over the lamp → B3 is a mid-distance side view: his own 3D hands
//     (dark, rim lit) rest on the purses and push them; every purse SLIDES on the table under a hand; the big purse is on the table
//     from the start, by his side, and is pushed after the others (no purse ever leaves the table top).
//   * MAJOR the seated guest's head became a navy bell, and he was white outside and orange inside → one pair of materials for him
//     everywhere (oatmeal robe #c8b694, grey-brown mantle and head cloth #8a7a66, as shared.md and watercolour-jericho.js); in B4 he is
//     seen from the street through the door: a small back in the doorway (≤ 8 % of the frame), the head lifts.
//   * MINOR his torso a yellow fireball, a mannequin rise, a mask face → B2: the lamp is BEHIND him (a silhouette, rim lit), seen from
//     behind-right; a sit-to-stand with body mechanics (feet drawn back, lean forward over the feet, a hand pushing on the table, hips
//     up, then upright).
//   * MINOR in B4 the hand without an upper arm (a glove) → no close hands: B4 is from the street, he is small in the lamplight.
//   * MINOR at the door his head was lost in the door light and his arms were sticks → he stands at the wall right of the door (his
//     head against the moonlit plaster), smaller gestures; robeMan's open sleeve tubes closed (hollow rings, part7c-pilot2).
//   * MINOR the tipped purse buried in the others → it lies in front, mouth to the lamp; MINOR white smudge on a shelf jar → the jars'
//     paint field is the room's (big .8, not 6).
//   * bugs: three statements were swallowed by trailing // comments (zKey never added to the scene; the B3 bloom/bk settings; the
//     sleeve placement) — fixed or removed.
// Shots (one slow move each; clean cuts):
//   B1 street  N33   dolly in past the murmurers toward the open door; the guest goes in; Zacchaeus (at the wall right of the door) welcomes
//                    him with an open arm and follows him in; the lamps come up and spill onto the street.
//   B2 rise    N33b  inside, low from behind-right: he rises from his stool against the lamp — pedestal up with him.
//   B3 table   Q19   side-on at the table, mid distance: his hands push the three purses across toward the guest (out of frame left);
//                    on 「네 갑절이나 갚겠나이다」 he draws the big purse across after them; it tips, coins run out on the lit wood. Push-in.
//   B4 look    N33c  from the night street through the door: the guest's back in the doorway lifts his head to the small man standing in
//                    the lamplight beyond. Slow push-in.
// Sound cues (film s, length): 437.0 night street, crickets, murmur bed (to 446.4) · 439.0 whisper (2 s) · 442.5 footsteps to the door
//   (1.5) · 443.2 door creak (0.8) · 444.5 lamp flare, room warms (2) · 446.8 stool scrape (0.4) · 447.2 robe rustle as he stands (2.5) ·
//   451.9 leather purses sliding on wood (2.5) · 453.9 coins spilling (2.5) · 458.4 big purse dragged (2) · 460.4 coins pour (2.5) ·
//   464.4 night air from the street (3.4).
// Look (new for this film): opaque night gouache — solid flat colour masses in a few value bands, a hard warm–cool split (the
// lamplit room in umber/orange, the night street in teal-blue), dry-brush broken edges, a matte paper surface, chalky lights laid
// on top of the darks (gouache paints light over dark). film_ref: 「용서받지 못한 자」 (1992, OPUSCAR 65) — Frederic Remington's
// blue-green nocturnes lit by warm windows; 「아라비아의 로렌스」 (1962, OPUSCAR 35) — Terpning's poster gouache warm–cool split
// (the first film's 「출애굽」 Passover door, motion/pilot/exodus.html, is the channel's own gouache bar); Georges de La Tour's
// single-lamp interiors for the table. Built as 3D blocking (lib3d/cine.js: fog, lamp in-scatter, bloom, DOF, vignette) and then
// repainted by a gouache pass that is FIXED in the frame (no per-frame noise — owner: no flicker):
//   pass 1  Kuwahara (r 6) → flat loaded masses; value posterised into bands in a perceptual scale, the band threshold dragged by
//           a fixed brush field (hard edges that break along the stroke); colour pulled toward two gouache ramps — the cool night
//           ramp and the warm lamp ramp — by each pixel's own warmth (the warm–cool split is decided by the light, not by a mask)
//   pass 2  dry brush: the paint sampled along a fixed stroke field so every boundary between two masses breaks into bristle
//           streaks; dry skips where the tooth is low; chalky opaque lights on the light masses; matte cold-press paper; the lens
//           bloom of the 3D render laid back on top (the lamp still blooms past the paint).
// Shots (cinecode camera-moves; one slow move each; cut in and out moving — the speed never stalls inside a shot):
//   B1 street   767.8–779.2  push in (dolly, ~0.47 m/s, slow) past the murmurers toward the door. Foreground: two knots of people
//               at the low walls, heads bent together (one whispers behind his hand, one turns to look at the door). Beyond: the
//               guest (oatmeal cloak, grey-brown head cloth — only ever from behind) walks up the street to the open door; the small
//               man (rust head cloth) at the door beckons him; on 「삭개오는 기뻐하며…」 he opens his arm to the door, the guest goes in,
//               he follows him in, and the light inside comes up (the lamps lit) and spills out onto the street.
//   B2 rise     779.2–784.3  inside, behind the seated guest (his back, lower right, dark): pedestal up with the small man as he
//               rises from his knees at the table, the lamp beside him, the blue night of the open door behind him.
//   B3 table    784.3–801.0  close on the table from its end (push-in, slow): his two hands (painted 2D shapes — 3D hands look crude
//               close; owner) come in and push the stacked purses across toward the guest; coins slide out of the tipped purse; on the
//               second half (「네 갑절이나 갚겠나이다」) the hands bring the tax tally board and the big purse after them — it tips and
//               more coins run out. The lamp's pool spreads over them all the while.
//   B4 look     801.0–805.8  over the guest's shoulder (a dark soft shape, low left): he raises his head to the small man standing in
//               the lamplight; push-in toward Zacchaeus; the light on him grows.
// People: people3d.js (robeMan, two-bone IK, fixed limb lengths, elbows down/out; walk() with planted feet). Zacchaeus is small
// (h 1.48, Lk 19:3) with the rust head cloth (#8a3b24) in every shot; the guest is the same build and clothes as the other men,
// back view only, never central-big, no glow. No long hair on any man; adult men keep a beard line.
// Skills read: canvas-film STYLE-INDEX (35 Terpning poster gouache, 14 Welsh valley gouache), kits/storybook (night gouache: flat
// opaque fills, rough edges, chalky dry-brush tooth — method), kits/lamplit + kits/oilpaint example.caravaggio (one lamp in the dark),
// oil-paint-world (pass structure, as roof-table-3d.js), cinematic-3d (lib3d/cine.js), cinecode camera-moves (dolly in, pedestal,
// push-in on detail, over-the-shoulder push).
// API: const GH = await (await import('./gouache-house.js')).build(W, H);  GH.draw(ctx, t, B, shot)  t = FILM seconds,
//      shot = 'b1' | 'b2' | 'b3' | 'b4' (the page's scene table picks it); B = { N33, N33b, Q19, N33c, Q19b, pc: { id: [piece times] } }.
//      GH.measure(B, t0, t1) → { joints, cam } (no GPU work) for the body / motion-continuity checks. Pure in t.
import { Film, THREE, V, col, rng } from '../lib3d/cine.js';
import * as K from '../lib3d/kit.js';
import * as P from './people3d.js';

const { clamp, lerp, ss } = P;
const face = (dx, dz) => Math.atan2(-dx, -dz);   // rotation.y that turns a figure (facing −z) toward (dx, dz)
const sine = x => -(Math.cos(Math.PI * clamp(x)) - 1) / 2;
// camera progress through a shot: the speed runs 0.85 → 1.15 of its mean (it never starts from or drops to zero inside a shot —
// motion-continuity: cut in moving, cut out moving)
const prog = x => { x = clamp(x); return .85 * x + .15 * x * x; };
const NOPASS = typeof location !== 'undefined' && /[?&]nopass=1/.test(location.search);   // debug: the 3D frame without the gouache pass

export function beats(B) {
  const pc = B.pc || {}, T = {};
  T.b1 = B.N33; T.b2 = B.N33b; T.b3 = B.Q19; T.b4 = B.N33c; T.end = B.Q19b;
  T.n33b = (pc.N33 && pc.N33[1]) || B.N33 + 5.5;   // 「삭개오는 기뻐하며 그 왕을 모셔 들였습니다」
  T.q19b = (pc.Q19 && pc.Q19[1]) || B.Q19 + 7.8;   // 「만일 누구의 것을 속여 빼앗은 일이 있으면 네 갑절이나 갚겠나이다」
  // B1 — the guest reaches the threshold a little after the second piece begins; the small man beckons through the first piece
  T.door = T.n33b + 1.5;                              // the guest at the threshold
  T.beck = [B.N33 - .6, T.n33b + .5];                 // beckoning (already under way when the shot opens)
  T.welcome = [T.n33b - .4, T.n33b + 1.9];            // the open arm toward the door (it takes over from the beckoning in the same 0.9 s)
  T.zTurn = [T.door + .15, T.door + 1.15];            // he turns (stepping) to the door …
  T.zWalk = T.door + .95;                             // … and follows him in
  T.lampUp = [T.n33b + .6, T.n33b + 4.6];             // the light inside comes up as they go in
  T.whisper = [B.N33 - 1, B.N33b];                    // the murmurers lean in and out the whole first shot
  T.turnLook = [B.N33 + 1.0, B.N33 + 3.2];            // one of them turns his head to the door
  // B2 — sit to stand (3.2 s): feet drawn back, lean forward over them, the hand on the table pushes, hips up, upright
  T.rise = [B.N33b + .35, B.N33b + 3.55];
  // B3 — two events, one per half of the verse
  T.in1 = [B.Q19 - .1, B.Q19 + 1.2];                  // the hands come onto the three purses
  T.push1 = [B.Q19 + 1.1, B.Q19 + 4.3];               // they push them across
  T.spill1 = [B.Q19 + 2.4, B.Q19 + 7.4];              // coins slide out of the tipped purse (until the second half: no still stretch)
  T.back1 = [B.Q19 + 4.6, T.q19b - .2];               // the hands go back to the big purse by his side
  T.push2 = [T.q19b + .1, T.q19b + 3.8];              // and push it across after the rest
  T.spill2 = [T.q19b + 2.6, T.q19b + 6.0];            // (2026-12-05: it no longer tips — unused by the room's table; kept for the old insert)
  T.glow = [B.Q19 + .3, B.Q19b];                      // the lamp's pool spreads (one smooth rise over B3–B4)
  // B4
  T.look = [B.N33c + .2, B.N33c + 2.2];               // the guest raises his head
  // round 2 — the insert (N33b → Q19): the press as he rises, the two sweeps, the spills
  T.ins = [B.N33b, B.N33c]; T.press = [B.N33b + .2, B.N33b + 3.9];
  T.ip1 = [B.Q19 + 1.0, B.Q19 + 4.2]; T.ispill1 = [B.Q19 + 2.6, B.Q19 + 6.4]; T.ib = [B.Q19 + 5.0, T.q19b - .1];
  T.ip2 = [T.q19b + .3, T.q19b + 3.8]; T.ispill2 = [T.q19b + 3.0, T.q19b + 6.2];
    return T;
}

// ---- the sound sheet (motion/films/actions.mjs, SOUND.md): every on-screen action in the draw's clock (film s). B = the line times
// draw() is handed (film.html: BZAC); [] for anything else. Times from beats(B) (as draw computes them), each kept to the shot that shows
// it — film.html's ZSC: b1 N33 → N33b · b2 → Q19 · b3 → N33c · b4 → Q19b (the insert 'ins' and spill2 are not drawn in this film).
export function actions(B) {
  if (!B || typeof B !== 'object' || [B.N33, B.N33b, B.Q19, B.N33c, B.Q19b].some(x => typeof x !== 'number')) return [];
  const T = beats(B), sp = ([a, b]) => ({ t: a, len: b - a });
  const WIN = { b1: [T.b1, T.b2], b2: [T.b2, T.b3], b3: [T.b3, T.b4], b4: [T.b4, T.end], b34: [T.b3, T.end] };
  const L = [
    // b1 — the night street: the dolly in past the murmurers to the door
    ['b1', { ...sp(T.whisper), kind: 'act', what: 'the murmurers at the low walls lean together and whisper (a hushed mutter, one behind his hand)' }],
    ['b1', { ...sp(T.turnLook), kind: 'act', what: 'one of the murmurers turns his head to the door (cloth rustle)' }],
    ['b1', { ...sp(T.beck), kind: 'act', what: 'Zacchaeus at the wall by the door beckons the guest on (sleeve rustle)' }],
    ['b1', { t: T.b1, len: T.door - T.b1, kind: 'act', what: 'the guest walks up the night street to the open door and over the threshold (sandals on packed earth)' }],
    ['b1', { ...sp(T.welcome), kind: 'act', what: 'Zacchaeus opens his arm toward the door, welcoming him in' }],
    ['b1', { ...sp(T.zTurn), kind: 'act', what: 'he turns to the door, stepping' }],
    ['b1', { t: T.zWalk, len: T.b2 - T.zWalk, kind: 'act', what: 'he follows the guest in (small quick steps on earth, then the threshold)' }],
    ['b1', { ...sp(T.lampUp), kind: 'light', what: 'the lamps inside come up and their warm light spills out onto the street' }],
    // b2 — inside, against the lamp
    ['b2', { ...sp(T.rise), kind: 'act', what: 'Zacchaeus rises from his stool, a hand pushing on the table (stool scrape, robe rustle, a breath)' }],
    // b3 — side-on at the table
    ['b3', { ...sp(T.in1), kind: 'act', what: 'his hands come down onto the three leather purses' }],
    ['b3', { ...sp(T.push1), kind: 'act', what: 'he pushes the three purses across the table toward the guest (leather sliding on wood, coins shifting inside)' }],
    ['b3', { ...sp(T.spill1), kind: 'act', what: 'coins slide out of the lying purse and spread on the lit wood (coin clinks, sliding to rest)' }],
    ['b3', { ...sp(T.back1), kind: 'act', what: 'his hands lift back to the big purse by his side' }],
    ['b3', { t: T.push2[0] + .4, len: T.push2[1] - T.push2[0] - .4, kind: 'act', what: 'he pushes the big purse across after the others (heavy leather dragged on wood, coins inside)' }],   // same as push2K below — keep in step
    ['b34', { ...sp(T.glow), kind: 'light', what: "the lamp's pool spreads and warms over the table and the room" }],
    // b4 — from the street through the door
    ['b4', { t: T.b4 - .2, len: 1.6, kind: 'act', what: 'Zacchaeus, standing in the lamplight, opens his hands before him' }],   // same as zacRoom's b4 hands (sine((t − T.b4 + .2) / 1.6))
    ['b4', { ...sp(T.look), kind: 'act', what: 'the guest in the doorway lifts his head to him (cloth rustle)' }],
    ['b4', { t: T.look[0], len: T.end - T.look[0], kind: 'light', what: 'the light on Zacchaeus grows' }],   // same as zKey in setLights
  ];
  return L.flatMap(([s, a]) => { const [w0, w1] = WIN[s], t0 = Math.max(a.t, w0), t1 = Math.min(a.t + a.len, w1);
    return t1 > t0 ? [{ ...a, t: t0, len: t1 - t0 }] : []; });
}

export async function build(W, H) {
  const film = new Film({
    W, H, dur: 1e4, fov: 44, near: .02, far: 400,
    atmos: { density: .0017, falloff: .05, base: 0, start: 3, color: col('#0c1620', .55), colorUp: col('#08101a', .5), max: 400, scatter: .4, anisotropy: .6, phaseMix: .6 },   // (#138: Matthew 25's night — fog ×.28, in-scatter ×.4)
    bloom: { strength: .085, radius: 1.1, tint: col('#ffd9a8') },
    dof: { focus: 8, aperture: 2, maxCoc: 14 },
    look: { exposure: 1.25, contrast: 1.0, saturation: 1.0, lift: col('#020305'), shadowTint: col('#a6cad2'), highTint: col('#ffe6c4'), vignette: .3, grain: .014, ca: .12 },
  });
  Object.defineProperty(film, 'frame', { get: () => 0, set: () => {} });   // fixed dither (no per-frame shimmer)
  film.canvas.style.display = 'none';
  const S = film.scene, cam = film.camera, R = film.renderer;
  let T = null;
  const hashGLSL = `float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), u.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), u.x), u.y); }
    float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }`;

  // ---------------------------------------------------------------- materials
  // mud plaster / earth / wood with large painterly patches (after roof-table-3d.js surfM) — the gouache pass turns them into
  // flat patches of two or three values, which is what a gouache wall is
  // (#140: plain materials — the painterly patches are gone; the function keeps its name so the builders below are unchanged)
  const surfM = (base, key, o = {}, big = .8) => new THREE.MeshStandardMaterial({ color: base, roughness: .95, ...o });
  const surfM_old = (base, key, o = {}, big = .8) => { const m = new THREE.MeshStandardMaterial({ color: base, roughness: .95, ...o });
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;\n' + hashGLSL)
        .replace('#include <map_fragment>', `#include <map_fragment>
          { vec3 N = normalize(vWN); vec2 q = abs(N.y) > .7 ? vWP.xz : (abs(N.x) > abs(N.z) ? vWP.zy : vWP.xy);
            float big = fb(q * ${big.toFixed(2)} + 3.1), st = smoothstep(.52, .68, fb(q * 1.6 + 7.)), low = smoothstep(.9, 0., vWP.y);
            diffuseColor.rgb *= mix(.8, 1.12, big) * (1. - st * .14) * (1. - low * .16); }`); };
    m.customProgramCacheKey = () => 'gh-surf-' + key; return m; };
  const M = {
    wall: surfM('#8e9aa0', 'wall'), wall2: surfM('#7c8890', 'wall2'), wallFar: surfM('#5e6c78', 'wallF'), earth: surfM('#4a443c', 'earth', {}, .5),
    room: surfM('#a07c5a', 'room'), floor: surfM('#6a5038', 'floor', {}, 1.2), wood: surfM('#4a3220', 'wood'), woodL: surfM('#6a4a2c', 'woodL'),
    beam: surfM('#2e2016', 'beam'), dark: K.std('#1a1410', { roughness: 1 }),
  };
  const box = (w, h, d, x, y, z, m, parent = S, r = .02) => { const b = new THREE.Mesh(r > 0 ? K.roundedBox(w, h, d, Math.min(r, w / 4, h / 4, d / 4), 2) : new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };

  // ---------------------------------------------------------------- the sky: night teal with a sliver of moon (upper left)
  const MOON = V(-.42, .5, -.76).normalize();
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { lo: { value: col('#0b1626', .8) }, mid: { value: col('#03060d', .5) }, hi: { value: col('#000102', .3) }, moon: { value: MOON }, mk: { value: 0 } },   // (#138: Matthew 25's winter sky)
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD; uniform vec3 lo, mid, hi, moon; uniform float mk;
      void main(){ vec3 d = normalize(vD); float y = d.y;
        vec3 c = mix(lo, mid, smoothstep(-.02, .22, y)); c = mix(c, hi, smoothstep(.22, .75, y));
        float a = acos(clamp(dot(d, moon), -1., 1.));
        c += vec3(.18, .24, .3) * .35 * exp(-a * a / .02) * mk;                 // the moon's halo on the sky
        vec3 m2 = normalize(moon + vec3(.014, .012, .0));                       // the shadowed part of the disc: a sliver remains
        float disc = smoothstep(.0145, .0125, a), cut = smoothstep(.0128, .0142, acos(clamp(dot(d, m2), -1., 1.)));
        c = mix(c, vec3(3.2, 3.1, 2.7), disc * cut * mk);
        gl_FragColor = vec4(c, 1.); }` });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), skyM); skyMesh.frustumCulled = false; S.add(skyMesh);

  // ---------------------------------------------------------------- the street and the house of Zacchaeus (door centred at x 0, front face z 0)
  const ST = new THREE.Group(); S.add(ST);
  const DW = .82, DH = 2.08, WH = 3.0, WT = .45;   // door width / height, wall height / thickness
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M.earth); g.rotation.x = -Math.PI / 2; g.position.set(0, 0, 10); g.receiveShadow = true; ST.add(g);
    // the front wall with the doorway; a wooden lintel; the parapet with roof-beam ends sticking out
    box(4.5 - DW / 2, WH, WT, -(DW / 2 + (4.5 - DW / 2) / 2), WH / 2, -WT / 2, M.wall, ST, .04);
    box(4.5 - DW / 2, WH, WT, DW / 2 + (4.5 - DW / 2) / 2, WH / 2, -WT / 2, M.wall, ST, .04);
    box(DW + .02, WH - DH, WT, 0, DH + (WH - DH) / 2, -WT / 2, M.wall, ST, .02);
    box(DW + .5, .14, .2, 0, DH + .07, .05, M.wood, ST);
    box(9.2, .38, WT + .06, 0, WH + .19, -WT / 2, M.wall2, ST, .05);
    for (let i = 0; i < 11; i++) { const x = -4.1 + i * .82, b = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .32, 7), M.beam); b.rotation.x = Math.PI / 2; b.position.set(x, WH - .2, .05); b.castShadow = true; ST.add(b); }
    box(DW + .3, .1, .55, 0, .05, .2, M.wall2, ST, .02);   // the threshold stone
    // the door leaf, swung in against the inner wall
    const leaf = box(DW * .96, DH - .04, .06, 0, (DH - .04) / 2, 0, M.woodL, ST, .01); leaf.geometry.translate(DW * .48, 0, 0); leaf.position.set(-DW / 2 + .02, (DH - .04) / 2, -WT - .04); leaf.rotation.y = -1.75;
    // a water jar and a bench by the wall outside
    const jar = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.16, .03], [.22, .2], [.2, .42], [.1, .55], [.08, .6], [.11, .63]].map(([r, y]) => new THREE.Vector2(r, y)), 18), M.wood); jar.position.set(1.25, 0, .35); jar.castShadow = jar.receiveShadow = true; ST.add(jar);
    jar.material = surfM('#6e5444', 'jar');
    box(1.4, .42, .38, -1.6, .21, .3, M.wall2, ST, .05);
    // the neighbours: the left house stepped forward and taller, the right one set back and lower
    box(6, 3.6, 3, -7.5, 1.8, 1.2 - 1.5, M.wall2, ST, .05); box(6.2, .3, 3.1, -7.5, 3.75, -.3, M.wallFar, ST, .05);
    box(6, 2.7, 3, 7.5, 1.35, -1.0 - 1.5, M.wall2, ST, .05); box(6.2, .28, 3.1, 7.5, 2.84, -2.5, M.wallFar, ST, .05);
    box(.5, .7, .1, -6.2, 2.4, 1.23, M.dark, ST, .01);   // a small dark window next door
    // the town beyond the roofs (fog fades it), a date palm against the sky at the right
    const r = rng(7);
    for (let i = 0; i < 16; i++) { const w = 2.5 + r() * 3, h = 3.5 + r() * 3.2, x = -16 + i * 2.2 + r(), z = -8 - r() * 9; box(w, h, 3, x, h / 2, z, M.wallFar, ST, .05); }
    const palm = new THREE.Group(); palm.position.set(3.2, 0, -6.5); ST.add(palm);
    { const tg = new THREE.CylinderGeometry(.11, .2, 7.2, 8, 12); const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 3.6; p.setX(i, p.getX(i) + .35 * (y / 7.2) ** 2); } tg.translate(0, 3.6, 0); tg.computeVertexNormals();
      const tr = new THREE.Mesh(tg, M.beam); tr.castShadow = true; palm.add(tr);
      const fm = K.std('#1c2a2c', { roughness: 1, side: THREE.DoubleSide });
      for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + r() * .3, fg = new THREE.PlaneGeometry(2.4, .34, 12, 1), fp = fg.attributes.position;
        for (let j = 0; j < fp.count; j++) { const u = (fp.getX(j) + 1.2) / 2.4; fp.setY(j, fp.getY(j) * Math.sin(Math.PI * Math.min(1, u * 1.15)) - .95 * u * u * (.6 + .4 * Math.cos(i))); fp.setX(j, u * 2.4); }
        fg.computeVertexNormals(); const f = new THREE.Mesh(fg, fm); f.position.set(.35, 7.15, 0); f.rotation.set(0, a, .25 + r() * .3); palm.add(f); } }
    // the low walls of the foreground and the houses across the street (seen from inside through the door)
    box(1.6, .82, .4, -2.15, .41, 7.0, M.wall2, ST, .05); box(1.5, .78, .4, 2.1, .39, 7.4, M.wall2, ST, .05);
    for (let i = 0; i < 6; i++) { const h = 2.8 + (i % 3) * .5; box(3.2, h, 2, -8 + i * 3.25, h / 2, 17, M.wallFar, ST, .05); }
  }
  // ---------------------------------------------------------------- the room
  const RM = new THREE.Group(); S.add(RM);
  const TY = .72, TC = V(0, TY, -1.8);   // table top height, table centre (10-4: a raised counting table with stools)
  { box(6, .1, 5, 0, -.05, -2.7, M.floor, RM, 0);
    box(6, 2.9, .3, 0, 1.45, -5.3, M.room, RM, .02); box(.3, 2.9, 5, -3.1, 1.45, -2.75, surfM('#a07c5a', 'roomS', {}, .3), RM, .02); box(.3, 2.9, 5, 3.1, 1.45, -2.75, M.room, RM, .02);
    box(6.4, .2, 5.2, 0, 2.95, -2.75, M.beam, RM, 0);
    for (let i = 0; i < 7; i++) box(.16, .2, 5, -2.6 + i * .86, 2.78, -2.75, M.beam, RM, .02);
    // the low table, cushions round it, a niche with jars, a chest, a hanging cloth
    box(.86, .06, 1.12, TC.x, TY - .03, TC.z, M.woodL, RM, 0);   // (a plain box: roundedBox grows by its bevel and the top would sit 1.5 cm high)
    for (const [x, z] of [[-.37, -.5], [.37, -.5], [-.37, .5], [.37, .5]]) box(.07, TY - .06, .07, TC.x + x, (TY - .06) / 2, TC.z + z, M.wood, RM, .01);
    for (const [sx, z] of [[-.3, -.9], [.25, -2.8]]) { box(.46, .07, .4, sx, .43, z, M.woodL, RM, .01); for (const [x, dz] of [[-.18, -.14], [.18, -.14], [-.18, .14], [.18, .14]]) box(.05, .4, .05, sx + x, .2, z + dz, M.wood, RM, .005); }   // two stools
    for (const [x, z, c] of [[-1.9, -3.6, '#4e5a4a'], [1.6, -3.9, '#5a4a36']]) box(.62, .1, .5, x, .05, z, K.std(c, { roughness: 1 }), RM, .04);
    box(1.2, .9, .35, -1.6, 1.25, -5.1, M.beam, RM, .02);
    for (let i = 0; i < 3; i++) { const j = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), surfM('#7a5a40', 'jr')); j.scale.set(1, 1.3, 1); j.position.set(-2 + i * .38, 1.0, -5.0); j.castShadow = j.receiveShadow = true; RM.add(j); }
    box(1.1, .6, .6, 2.2, .3, -4.7, M.wood, RM, .03); box(1.14, .06, .64, 2.2, .52, -4.7, M.beam, RM, .01);
    box(1.4, 1.9, .04, -2.9, 1.4, -3.6, K.std('#5a3a2a', { roughness: 1 }), RM, .01).rotation.y = Math.PI / 2;
  }
  { // round 3: a shelf on the side wall with jars and a folded cloth (seen out of focus behind the table in B3)
    box(.24, .04, 1.3, -2.83, 1.12, -1.95, M.wood, RM, .01); box(.04, .18, .04, -2.83, 1.03, -1.4, M.wood, RM, .005); box(.04, .18, .04, -2.83, 1.03, -2.5, M.wood, RM, .005);
    const jarG = new THREE.LatheGeometry([[0, 0], [.08, .02], [.11, .1], [.1, .2], [.05, .27], [.045, .3], [.06, .32]].map(([r, y]) => new THREE.Vector2(r, y)), 18);
    [[-2.82, -1.45, 1.0, '#7a5a40'], [-2.82, -1.75, .8, '#6a4a34'], [-2.82, -2.1, 1.15, '#80603f'], [-2.82, -2.38, .7, '#5e4430']].forEach(([x, z, sc, c]) => { const j = new THREE.Mesh(jarG, surfM(c, 'jarS' + z, {}, .8)); j.position.set(x, 1.14, z); j.scale.setScalar(sc); j.castShadow = j.receiveShadow = true; RM.add(j); });   // (big 6 left a white smudge: part7b-pilot3)
    box(.06, .5, .5, -2.9, 1.75, -2.75, K.std('#5a3a2a', { roughness: 1 }), RM, .01); }
  // the lamp on the table: a clay oil lamp; the flame (HDR) and its in-scatter glow; a real light with shadows
  const LAMP = V(-.42, TY + .06, -2.22);   // at his end of the table, on the far side from B2/B3's lens: he stands against it (a silhouette)
  const lampG = new THREE.Group(); lampG.position.set(LAMP.x, TY, LAMP.z); RM.add(lampG);
  { const body = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 10), surfM('#7a5236', 'lamp')); body.scale.set(1, .42, .78); body.position.y = .025; body.castShadow = true; lampG.add(body);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.016, .022, .07, 8), body.material); sp.rotation.z = -Math.PI / 2 + .3; sp.position.set(.07, .035, 0); lampG.add(sp); }
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 8), K.glow('#ffd8a0', 14)); flame.scale.set(.75, 1.9, .75); flame.position.set(.1, .068, 0); lampG.add(flame);
  const lampL = new THREE.PointLight(col('#ffbf7a'), 2, 9, 1.6); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -.002; lampL.shadow.normalBias = .02; lampL.shadow.radius = 3; lampL.shadow.camera.near = .05; S.add(lampL);
  const lampF = film.lamp(V(LAMP.x + .1, TY + .07, LAMP.z), '#ffcf96', { power: 1, size: .16, fog: 1 });
  // a second lamp in the wall niche (lit as they come in — the room comes up), and the bounce of the lamplit room
  const niche = new THREE.PointLight(col('#ffb36a'), 0, 7, 1.7); niche.position.set(-1.6, 1.55, -4.75); S.add(niche);
  const nicheF = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), K.glow('#ffd8a0', 10)); nicheF.scale.set(.8, 1.8, .8); nicheF.position.set(-1.6, 1.5, -4.95); RM.add(nicheF);
  const nicheGl = film.lamp(V(-1.6, 1.5, -4.95), '#ffcf96', { power: 0, size: .3, fog: 1 });
  const bounce = new THREE.PointLight(col('#c98a52'), .5, 7, 1.4); bounce.position.set(0, 1.9, -2.6); S.add(bounce);
  const zKey = new THREE.SpotLight(col('#ffc890'), 0, 7, .55, .9, 1.2); zKey.position.set(-1.2, 2.1, -3.6); zKey.target.position.set(0, 1.1, -2.62); S.add(zKey, zKey.target);   // from behind him (the far side): a rim on his shoulders and head cloth; (the old line's S.add sat inside a trailing comment)
  // (10-4) B4: a warm rim on the guest's head cloth and shoulders from the lamp's side — from the street his back must read as a man
  // (a tied head cloth, level shoulders), not a dark bell
  const gRim = new THREE.SpotLight(col('#ffc88a'), 0, 6, .5, .7, 1.2); gRim.position.set(-.55, 1.75, -2.1); gRim.target.position.set(-.3, 1.15, -.9); S.add(gRim, gRim.target);
  // the light out through the door onto the street (the wall shadows it into the door's shape)
  const spill = new THREE.SpotLight(col('#ffbe78'), 0, 22, .62, .5, 1.3); spill.position.set(0, 1.65, -2.4); spill.target.position.set(0, 0, 4.5);
  spill.castShadow = true; spill.shadow.mapSize.set(1024, 1024); spill.shadow.bias = -.0008; spill.shadow.normalBias = .02; Object.assign(spill.shadow.camera, { near: .3, far: 22 }); S.add(spill, spill.target);
  // the moonlight (cool, from the upper left in front) and the sky's fill
  const moon = new THREE.DirectionalLight(col('#9ab8d0'), 1.2); moon.position.set(-9, 13, 11); moon.target.position.set(0, 0, 3);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -12, right: 12, top: 12, bottom: -10, near: 1, far: 60 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .03; S.add(moon, moon.target);
  const hemi = new THREE.HemisphereLight(col('#5d7d96'), col('#202a30'), .9); S.add(hemi);
  // the night through the door, seen from inside (a cool fill that rims the small man from behind)
  const doorCool = new THREE.SpotLight(col('#7d9ab4'), 0, 8, .7, .6, 1.2); doorCool.position.set(0, 1.3, .9); doorCool.target.position.set(0, .8, -2.2); S.add(doorCool, doorCool.target);
  // (owner 2026-12-05 「삭개오가 너무 시커매」) B2/B3: the lamplight thrown back by the plaster wall on the lens side — a soft warm fill on his near
  // side, so his robe, mantle and head cloth read (no shadow of its own: a bounce off a broad wall); falls off before the far wall
  const zFill = new THREE.PointLight(col('#e0a46c'), 0, 2.6, 2); zFill.position.set(1.45, 1.45, -2.5); S.add(zFill);

  // ---------------------------------------------------------------- the purses, the coins, the tally board
  const leather = ['#6e4628', '#4e301c', '#7a3a22', '#5e3e24'].map((c, i) => surfM(c, 'lea' + i, { roughness: .7 }, 9));
  const purseG = new THREE.LatheGeometry([[0, 0], [.036, .002], [.06, .013], [.068, .03], [.064, .048], [.05, .064], [.03, .077], [.017, .086], [.019, .091], [.028, .098], [.031, .106], [.024, .11]].map(([r, y]) => new THREE.Vector2(r, y)), 28, 0, Math.PI * 2);
  { const p = purseG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i));
      const gather = ss(.05, .085, y) * (1 - ss(.1, .119, y) * .5), frill = ss(.095, .119, y), sag = 1 + .07 * (1 - ss(0, .04, y)) - .03 * ss(.04, .07, y);
      const f = sag * (1 + .1 * gather * Math.sin(a * 9 + 1.3) + .2 * frill * Math.sin(a * 5 + y * 30) + .06 * Math.sin(a * 2 + 2) * Math.sin(y * 55) + .04 * Math.cos(a));   // lumps of coin inside, slumped to one side
      p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f * .9); p.setY(i, y - .006 * Math.cos(a) * (1 - ss(0, .06, y))); }
    purseG.computeVertexNormals(); }
  const cordM = K.std('#2a1a10', { roughness: 1 });
  const mkPurse = (sc, mi) => { const g = new THREE.Group(), m = new THREE.Mesh(purseG, leather[mi]); m.castShadow = m.receiveShadow = true; g.add(m);
    const c = new THREE.Mesh(new THREE.TorusGeometry(.018, .0045, 6, 16), cordM); c.rotation.x = Math.PI / 2; c.position.y = .088; g.add(c);
    for (const [ax, az, l] of [[.5, .3, .05], [-.2, .55, .04]]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .002, l, 5), cordM); e.geometry.translate(0, -l / 2, 0); e.position.set(.018, .088, 0); e.rotation.set(az, 0, ax); e.castShadow = true; g.add(e); }   // the tie's two loose ends
    g.scale.setScalar(sc); RM.add(g); return g; };
  // [x, z, scale, leather, lying?] — the three pushed first (one lies on its side, mouth toward the guest), then the big one
  const PURSES = [[-.03, -2.12, .85, 0, 0], [.1, -2.16, .75, 1, 0], [-.12, -2.05, .8, 2, 1], [.24, -2.22, 1.1, 3, 0]].map(([x, z, sc, mi, lie]) => ({ x, z, sc, lie, g: mkPurse(sc, mi) }));   // 10-4: three before him, the big one by his right hand — all on the table from the start
  const board = new THREE.Group(); RM.add(board);
  { box(.2, .014, .13, 0, .007, 0, M.woodL, board, .004); box(.17, .004, .1, 0, .015, 0, K.std('#2a2014', { roughness: .6 }), board, 0);
    const lm = K.std('#c8b48a', { roughness: .8 }); for (let i = 0; i < 4; i++) box(.12 - i * .02, .002, .006, -.01, .018, -.032 + i * .022, lm, board, 0); }
  const BOARD0 = V(-.02, TY, -1.86);
  const coinG = new THREE.CylinderGeometry(.019, .019, .004, 18), coinM = K.std('#e8b860', { roughness: .18, metalness: .6, emissive: col('#ffcf80', .32) });   // pale gold discs: the chalky lights of the table
  const rc = rng(31);
  const COINS = [];
  for (let i = 0; i < 24; i++) { const grp = i < 13 ? 0 : 1, m = new THREE.Mesh(coinG, coinM); m.castShadow = true; m.receiveShadow = true; RM.add(m);
    COINS.push({ m, grp, u: (() => { const k = grp ? i - 13 : i, N = grp ? 11 : 13, q = (k + .5) / N; return Math.acos(1 - 2 * q) / Math.PI; })(), ur: rc(), ang: (rc() - .5) * 1.9, d: .05 + rc() * .12, spin: (rc() - .5) * 6, tilt: rc() < .2 ? .3 : 0 }); }
  // the hands (B3, round 2 — main session: "dark silhouettes rim-lit by the lamp"): seen from the side, low across the table, with the
  // flame beyond them. Painted 2D shapes on cut-outs that face the camera (simple 3D hands look crude close — owner); the shapes
  // are only a clip — inside, dark umber laid in with strokes along the form, and the lamp's rim painted in warm dry strokes on the
  // edges that face the flame (the knuckles, the back of the fingers, the fingertips, the top of the wrist), never a clean contour.
  const HW = .42, HH = .42, FTU = .65, FTV = .18;   // FT = the palm's front edge, low, where it presses the purse   // the plane in metres; where the fingertips are in it (u from the left, v from the bottom)
  const handTex = (seed, dark) => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = rng(seed);
    // round 2b: a pushing hand — palm upright against the purse, fingers up and a little apart (each tip shows), the thumb out toward us
    const cap = (x0, y0, x1, y1, w) => { const p = new Path2D(), a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w, ny = Math.cos(a) * w; p.moveTo(x0 + nx, y0 + ny); p.lineTo(x1 + nx, y1 + ny); p.arc(x1, y1, w, a + Math.PI / 2, a - Math.PI / 2, true); p.lineTo(x0 - nx, y0 - ny); p.arc(x0, y0, w, a - Math.PI / 2, a + Math.PI / 2, true); p.closePath(); return p; };
    const arm = new Path2D(); arm.moveTo(-10, 110); arm.bezierCurveTo(70, 170, 150, 250, 214, 356); arm.lineTo(238, 470); arm.bezierCurveTo(160, 420, 70, 372, -10, 332); arm.closePath();
    const palm = new Path2D(); palm.moveTo(212, 360); palm.bezierCurveTo(226, 330, 240, 306, 258, 296); palm.lineTo(300, 300); palm.lineTo(326, 306); palm.bezierCurveTo(334, 340, 336, 400, 331, 446); palm.bezierCurveTo(328, 474, 318, 492, 300, 497); palm.bezierCurveTo(280, 495, 256, 485, 236, 470); palm.closePath();
    const FG = [[262, 306, 286, 214, 15], [278, 308, 306, 214, 15], [293, 312, 322, 228, 14], [306, 320, 335, 250, 12]], fingers = FG.map(f => cap(...f)), thumb = cap(264, 396, 214, 326, 15);
    const hand = new Path2D(); hand.addPath(palm); fingers.forEach(f => hand.addPath(f)); hand.addPath(thumb);
    const all = new Path2D(); all.addPath(arm); all.addPath(hand);
    const base = dark ? [26, 17, 12] : [36, 24, 16];
    g.save(); g.clip(all); g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, 512, 512);
    // the body: strokes along the form (the arm's length, then round the hand), a little warmer in the middle (bounce off the wood)
    g.lineCap = 'round';
    for (let i = 0; i < 200; i++) { const x = r() * 420, y = 40 + r() * 430; if (!g.isPointInPath(all, x, y)) continue;
      const a = x < 215 ? .62 + (r() - .5) * .3 : y < 320 ? -1.25 + (r() - .5) * .4 : 1.45 + (r() - .5) * .6, l = 14 + r() * 30, w = 3 + r() * 6, k = (r() - .5) * 16 + (y > 380 ? 10 : 0);
      g.strokeStyle = `rgba(${base[0] + 10 + k | 0},${base[1] + 7 + k * .7 | 0},${base[2] + 5 + k * .5 | 0},${.18 + r() * .22})`; g.lineWidth = w * 1.6;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.setLineDash([]);
    // the folds where the fingers bend (darker), a sleeve cuff at the wrist
    g.strokeStyle = 'rgba(10,6,4,.6)'; g.lineWidth = 3.5; for (const [x0, y0, x1, y1] of FG) { g.beginPath(); g.moveTo(x0 + 9, y0 - 4); g.lineTo(x1 + 9, y1 + 12); g.stroke(); }   // the shadow between the fingers
    g.fillStyle = `rgba(${base[0] + 20},${base[1] + 14},${base[2] + 9},.9)`; g.beginPath(); g.moveTo(196, 346); g.lineTo(222, 360); g.lineTo(246, 472); g.lineTo(220, 462); g.closePath(); g.fill();
    g.restore();
    // the rim: warm light paint dragged along the edges that face the flame (top and right), broken, thicker on the knuckles
    const rimPts = []; { const P = [[0, 114], [90, 190], [170, 280], [214, 352], [250, 292], [280, 206], [300, 202], [318, 216], [334, 236], [344, 262], [336, 330], [336, 390], [331, 446], [312, 490]];
      for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 10; k++) { const f = k / 10; rimPts.push([P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f, i]); } }
    g.save(); g.clip(all); g.lineCap = 'round';
    g.strokeStyle = `rgba(214,140,80,${dark ? .5 : .8})`; g.lineWidth = dark ? 6 : 9; g.lineJoin = 'round'; g.beginPath(); rimPts.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();   // one continuous band of lamplight on the edge (half of it falls inside the clip)
    for (const [x, y, i] of rimPts) { if (r() < .6) continue; const knuck = i >= 5 && i <= 12 ? 1 : .5, w = (3 + r() * 6) * knuck * (dark ? .7 : 1), l = 8 + r() * 14, a = Math.atan2(1, 1.2) + (r() - .5) * .8;
      const hot = r() < .35 * knuck; g.strokeStyle = hot ? `rgba(255,214,150,${.75 * (dark ? .6 : 1)})` : `rgba(226,150,86,${(.55 + r() * .3) * (dark ? .6 : 1)})`; g.lineWidth = w;
      g.beginPath(); g.moveTo(x - 2, y - 2); g.lineTo(x - 2 - Math.cos(a) * l * .3, y + Math.sin(a) * l * .3 + 3); g.stroke(); }
    g.restore();
    // the outer edge broken by a few short dragged strokes of the dark paint (no vector line)
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 700; i++) { const x = r() * 430, y = 30 + r() * 450; if (!g.isPointInPath(all, x, y)) continue; const a = r() * 6.283, l = 5 + r() * 9, x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
      if (g.isPointInPath(all, x2, y2)) continue; g.strokeStyle = `rgba(${base},${.5 + r() * .4})`; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); }
    g.restore();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; };
  const hands = [[73, 1], [71, 0]].map(([seed, dark]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(HW, HH), new THREE.MeshBasicMaterial({ map: handTex(seed, dark), alphaTest: .5, side: THREE.DoubleSide, color: col('#ffffff', 1), fog: false, depthTest: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -4 }));   // they write depth, so the macro depth of field keeps them sharp (without it they blurred into ghosts)
    m.renderOrder = 20; m.castShadow = true; m.visible = false; RM.add(m); return m; });
  // the sleeves (B3): dark robe masses that only touch the frame edge, out of focus
  const sleeveM = K.std('#2a1e16', { roughness: 1 });
  const sleeveA = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .5, 4, 12), sleeveM); sleeveA.rotation.set(-.9, 0, .25); sleeveA.visible = false; RM.add(sleeveA);
  const sleeveB = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .45, 4, 12), sleeveM); sleeveB.rotation.set(.15, 0, -.35); sleeveB.visible = false; RM.add(sleeveB);
  // dust in the lamp's light: a few dozen motes, only near the flame, drifting (no emission: a fixed set)
  const MOTES = 46, mr = rng(5), moteP = new Float32Array(MOTES * 3), moteS = new Float32Array(MOTES);
  const MOTE0 = []; for (let i = 0; i < MOTES; i++) MOTE0.push([(mr() - .5) * .9, mr() * .9, (mr() - .5) * .9, mr() * 6.28, .5 + mr()]);
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(moteP, 3)); moteGeo.setAttribute('aS', new THREE.BufferAttribute(moteS, 1));
  const moteM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uPx: { value: H / 1920 } },
    vertexShader: 'attribute float aS; varying float vA; uniform float uPx; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); float d = -mv.z; gl_PointSize = clamp(9. / d, 2., 26.) * uPx * aS; vA = aS; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float vA; uniform float uK; void main(){ vec2 q = gl_PointCoord - .5; float r = length(q); gl_FragColor = vec4(vec3(1., .8, .52) * smoothstep(.5, .1, r) * .35 * uK, 1.); }' });
  const motes = new THREE.Points(moteGeo, moteM); motes.frustumCulled = false; S.add(motes);

  // ---------------------------------------------------------------- people
  const robe = (c, k) => K.std(c, { roughness: .95, side: THREE.DoubleSide });
  const faceM = K.std('#24160e', { roughness: 1 }), zFace = K.std('#2e1c12', { roughness: 1 }), hairM = K.std('#1a120c', { roughness: 1 });
  const setHead = (g, m) => { const n = g.userData.neck.children; if (n[1]) n[1].material = m; if (n[3]) n[3].material = m; };   // recolour the head cloth only (cap + side cloth)
  const RUST = K.std('#8a3b24', { roughness: .95, side: THREE.DoubleSide });
  // robeMan's forearm sleeves are open tubes (end-on: hollow rings) — closed here
  const closeSleeves = g => { const U = g.userData; for (const A of U.arms) { A.fo.geometry.dispose(); A.fo.geometry = new THREE.CylinderGeometry(.085 * U.s, .06 * U.s, U.lb, 10, 1, false); } };
  const mkMan = o => { const g = P.robeMan({ face: faceM, head: 'cloth', ...o }); if (!o.child && o.head !== 'veil') P.headwear(g, 'cloth', { dark: hairM }); closeSleeves(g); g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); S.add(g); return g; };
  // Zacchaeus: small (1.48 m), deep blue-grey robe, ochre-brown mantle, the rust head cloth — the same man as watercolour-jericho.js
  const zac = mkMan({ h: 1.48, broad: 1.04, mat: robe('#3a4e68'), cloth: robe('#96683e'), face: zFace }); setHead(zac, RUST);
  { const n = zac.userData.neck.children, bd = n[n.length - 1]; bd.scale.multiplyScalar(.72); bd.position.y -= .012; bd.position.z -= .01; n[2].material = hairM; }   // a short beard, a dark cord
  { const U = zac.userData, k = 1.12; U.la *= k; U.lb *= k; for (const A of U.arms) { A.up.scale.y = k; A.fo.scale.y = k; A.hand.scale.multiplyScalar(1.8); } }   // a real arm (0.44 × height), a real hand (robeMan's is a doll's)
  // the guest: oatmeal robe, grey-brown mantle and head cloth (shared.md) — ONE pair of materials for the walking and the seated man
  const GROBE = robe('#c8b694'), GCLOTH = robe('#8a7a66');
  const guestW = mkMan({ h: 1.75, mat: GROBE, cloth: GCLOTH }); setHead(guestW, GCLOTH); guestW.userData.neck.children[2].material = GCLOTH;
  const guestS = mkMan({ h: 1.75, mat: GROBE, cloth: GCLOTH }); setHead(guestS, GCLOTH); guestS.userData.neck.children[2].material = GCLOTH;   // seated on a stool (rockSit), same body
  // #253 (owner 2026-12-12 「삭개오집 예수님 오른쪽 팔이랑 손이 뭔가 이상하더라 탁자아래있을때」): at the table robeMan's doll hand is an
  // upright dark capsule inside the wide sleeve — end-on it read as a hollow ring — and the bare shins hung under the table like a
  // third arm. The seated guest gets real hands (warm skin, laid flat along the forearm onto the table, see guestRoom) and the robe
  // falling from the knees to the floor over both shins (GDRAPE, placed on the shins every frame).
  const GSKIN = K.std('#6a4a32', { roughness: .95 });
  for (const A of guestS.userData.arms) { A.hand.material = GSKIN; A.hand.scale.set(1.7, 1.9, .75); }
  const GDRAPE = new THREE.Mesh(new THREE.CylinderGeometry(.16, .21, 1, 20, 1, false), GROBE); GDRAPE.material = GROBE; GDRAPE.castShadow = GDRAPE.receiveShadow = true; guestS.add(GDRAPE);
  // the murmurers: two knots by the low walls (men in head cloths, one woman veiled), dark robes
  const MUR = [[-1.0, 7.65, '#525a5c', 'cloth', 1.72], [-.56, 7.32, '#5e5242', 'cloth', 1.68], [-.92, 6.95, '#4a4c52', 'veil', 1.6], [.62, 7.85, '#5a5246', 'cloth', 1.74], [1.04, 7.52, '#4e565a', 'cloth', 1.66]]
    .map(([x, z, c, head, h], i) => { const g = mkMan({ h, mat: robe(c), cloth: robe(c), head }); g.position.set(x, 0, z); g.userData.ph = i * .23 + .1; return g; });
  const murCentre = [V(-.82, 0, 7.3), V(.83, 0, 7.68)];
  MUR.forEach((g, i) => { const c = murCentre[i < 3 ? 0 : 1]; g.userData.base = face(c.x - g.position.x, c.z - g.position.z); g.rotation.y = g.userData.base; });

  // ---------------------------------------------------------------- a hand for inserts (10-4 round 2; the same builder is in
  // gouache-house.js and nocturne3d.js). Robe-sleeve, wrist, a palm with knuckles, four three-joint fingers and a two-joint thumb,
  // each joint a pivot (curl), so the hand reads as a hand in silhouette (BODY-CHECK: fingers and thumb, no planks, no rings).
  // Local frame: the wrist at the origin, the fingers along +x, the back of the hand +y, the thumb on +z for a right hand (side 1).
  function makeHand({ s = 1, skin, sleeve, side = 1, sleeveLen = .55 }) {
    const g = new THREE.Group(), mk = (geo, m, p = g) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const palm = mk(K.roundedBox(.092 * s, .03 * s, .082 * s, .012 * s, 2), skin); palm.position.set(.046 * s, 0, 0);
    mk(new THREE.SphereGeometry(.03 * s, 10, 8), skin).scale.set(1.3, .75, 1.25);   // the heel of the hand / wrist
    const sl = mk(new THREE.CylinderGeometry(.036 * s, .046 * s, sleeveLen * s, 12, 1, false), sleeve); sl.rotation.z = Math.PI / 2; sl.position.set(-sleeveLen * s / 2 - .01 * s, .004 * s, 0);   // (round 2b: thinner — the fat sleeves read as pipes)
    const F = [];
    const LEN = [[.044, .028, .022], [.048, .031, .024], [.046, .029, .023], [.036, .023, .019]], ZS = [.027, .009, -.009, -.026];   // index … little (index on the thumb side)
    for (let f = 0; f < 4; f++) { let parent = g, x = .09 * s - (f === 3 ? .006 * s : 0); const joints = [];
      for (let k = 0; k < 3; k++) { const piv = new THREE.Group(); piv.position.set(k ? LEN[f][k - 1] * s : x, 0, k ? 0 : ZS[f] * s * side); parent.add(piv); joints.push(piv);
        const r = (.0098 - .0012 * k) * s, l = LEN[f][k] * s, c = mk(new THREE.CapsuleGeometry(r, Math.max(.001, l - 2 * r), 3, 7), skin, piv); c.rotation.z = Math.PI / 2; c.position.x = l / 2; parent = piv; }
      F.push(joints); }
    const th = []; { let parent = g; const L = [.04, .032];
      for (let k = 0; k < 2; k++) { const piv = new THREE.Group(); if (!k) { piv.position.set(.022 * s, -.006 * s, .036 * s * side); piv.rotation.y = -.75 * side; } else piv.position.set(L[0] * s, 0, 0); parent.add(piv); th.push(piv);
        const r = .0115 * s, l = L[k] * s, c = mk(new THREE.CapsuleGeometry(r, l - 2 * r, 3, 7), skin, piv); c.rotation.z = Math.PI / 2; c.position.x = l / 2; parent = piv; } }
    g.userData = { F, th, side };
    return g;
  }
  // curl 0 = flat … 1 = a loose fist; spread: fingers fanned; thumbIn: the thumb folded toward the palm; cup: the palm hollowed
  function poseHand(h, { curl = .15, spread = .1, thumbIn = .2, cup = 0, tip = 0 } = {}) {
    const { F, th, side } = h.userData;
    F.forEach((j, f) => { const c = curl * (1 + .12 * f); j[0].rotation.set(0, -side * spread * (f - 1.5) * .22, -c * .9 - cup * .3); j[1].rotation.z = -c * 1.1 - tip; j[2].rotation.z = -c * .8 - tip * .6; });
    th[0].rotation.z = -thumbIn * .6 - cup * .3; th[1].rotation.z = -thumbIn * .7;
  }
  // place a hand: wrist at W (world), fingers toward `dir`, the back of the hand toward `back`
  const _mx = new THREE.Matrix4();
  function placeHand(h, W, dir, back) {
    const x = dir.clone().normalize(), z = x.clone().cross(back).normalize(), y = z.clone().cross(x).normalize();
    _mx.makeBasis(x, y, z); h.quaternion.setFromRotationMatrix(_mx); h.position.copy(W); h.updateMatrixWorld(true);
  }
  // where a point of the hand is in the world (e.g. the palm centre, for what the hand holds)
  const handPoint = (h, lx, ly, lz) => V(lx, ly, lz).applyMatrix4(h.matrixWorld);
  // ================================================================ round 2 (2026-12-04, batch4b.md B): the INSERT — N33b → Q19
  // One lamp and the table, shallow focus. The lamp near the lens (low, a warm bokeh), the purses beyond it in its light (lit, never
  // against it), the dark room soft behind. N33b: a hand comes down flat on the table edge and presses — he rises — and lifts away.
  // Q19 first half: the hand comes in from the right and sweeps the three purses into the lamplight (they slide on the wood; the
  // lying one spills coins that glint); second half: it brings the big purse after them, which tips and pours. Dust in the beam.
  // The camera drifts slowly in and left; the focus racks from the hand on the table edge to the purses.
  const IL = V(-.12, TY, -2.2);                         // the insert's lamp (a second clay lamp: this one is the table's, by his hand)
  const ilampG = new THREE.Group(); ilampG.position.copy(IL); RM.add(ilampG); ilampG.visible = false;
  { const body = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 10), surfM('#7a5236', 'lamp2')); body.scale.set(1, .42, .78); body.position.y = .025; body.castShadow = true; ilampG.add(body);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.016, .022, .07, 8), body.material); sp.rotation.z = -Math.PI / 2 + .3; sp.position.set(.07, .035, 0); ilampG.add(sp);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 8), K.glow('#ffd8a0', 14)); fl.scale.set(.75, 1.9, .75); fl.position.set(.1, .068, 0); ilampG.add(fl); }
  const iFlameP = IL.clone().add(V(.1, .07, 0));
  const iLamp = new THREE.PointLight(col('#ffbf7a'), 0, 4, 1.6); iLamp.castShadow = true; iLamp.shadow.mapSize.set(1024, 1024); iLamp.shadow.bias = -.002; iLamp.shadow.normalBias = .02; iLamp.shadow.radius = 3; iLamp.shadow.camera.near = .03; iLamp.position.copy(iFlameP).add(V(0, .32, .05)); S.add(iLamp);   // (the light's origin a little above the flame: short shadows, not long cones at the lens)
  const iLampF = film.lamp(iFlameP.clone(), '#ffcf96', { power: 0, size: .1, fog: 1 });
  const SKIN = K.std('#6a442c', { roughness: .8 }), SLEEVE = K.std('#1e2a36', { roughness: 1 });   // his blue-grey robe, in shadow   // Zacchaeus' blue-grey robe
  const hand = makeHand({ s: 1.12, skin: SKIN, sleeve: SLEEVE, side: 1, sleeveLen: .6 }); hand.visible = false; S.add(hand);   // a short cuff (a long sleeve came at the lens as a dark cone)
  // the purses for the insert: [x, z, scale, leather, lying] — three together right of the lamp's pool, the big one further right
  const IP = [[-.06, -1.52, .85, 0, 0], [.07, -1.47, .75, 1, 0], [.0, -1.6, .8, 2, 1], [.25, -1.44, 1.05, 3, 0]].map(([x, z, sc, mi, lie]) => ({ x, z, sc, lie }));   // all on the table top (x ±.43, z −1.24…−2.36)
  const IPUSH1 = .36, IPUSH2 = .42;
  const iPush1 = t => IPUSH1 * sine((t - T.ip1[0]) / (T.ip1[1] - T.ip1[0])), iPush2 = t => IPUSH2 * sine((t - T.ip2[0]) / (T.ip2[1] - T.ip2[0]));
  function iPurse(i, t) { const p = IP[i], k1 = iPush1(t), k2 = iPush2(t), lag = [1, .92, 1.04][i] || 1;
    const dz = i < 3 ? k1 * lag + .05 * k2 : k2, tip = i === 3 ? ss(T.ip2[1] - .7, T.ip2[1] + .3, t) : 0;
    return { x: p.x - (i === 3 ? .3 * k2 : 0), z: p.z - dz, lie: i === 3 ? tip : p.lie, tip }; }   // pushed up the table (−z) into the lamp's pool
  const IMOUTH = [0, 0, .5, .2];   // the lying purses' mouths open toward the lamp (−x): the coins run into the light
  // the hand's path (world wrist + finger direction + back + pose), all from the beats
  function iHand(t) {
    const pr = (t - T.press[0]) / (T.press[1] - T.press[0]);
    if (t < T.ip1[0] - 1.3) {   // N33b: down flat on the near table edge, a press (fingers spread, the wrist lifts: he pushes himself up), away
      const into = sine(pr / .28), out = sine((pr - .72) / .28), press = Math.sin(Math.PI * clamp((pr - .25) / .5));
      const W = V(.16, TY + .025 + .5 * (1 - into) + .5 * out + .03 * press, -1.2 + .9 * (1 - into) + .9 * out);   // (enters and leaves past the frame's lower edge: no pop)
      return { show: pr > 0 && pr < 1, W, dir: V(-.12, -.06 - .2 * press, -1), back: V(0, 1, -.1 * press), pose: { curl: .18, spread: .12 + .22 * press, thumbIn: .12 } };
    }
    // Q19: in from the near edge to the backs of the three, sweep them up the table; back for the big one, sweep it; away
    const a = purseBackI(1, t), b = purseBackI(3, t), kIn = sine((t - (T.ip1[0] - 1.2)) / 1.2), kBack = sine((t - T.ib[0]) / (T.ib[1] - T.ib[0])), kOut = sine((t - T.ip2[1] - .2) / 1.3);
    const off = V(.04, .5, .9), W = L3(L3(a.clone().add(off), a, kIn), b, kBack).add(V(.05 * kOut, .5 * kOut + .08 * Math.sin(Math.PI * kBack), .95 * kOut));   // (in and out past the frame edge)
    return { show: t < T.ip2[1] + 1.5, W, dir: V(-.05, -.22, -1), back: V(0, 1, .2), pose: { curl: .42, spread: .08, thumbIn: .45, tip: .15 } };
  }
  const L3 = (a, b, k) => a.clone().lerp(b, k);
  function purseBackI(i, t) { const q = iPurse(i, t), sc = IP[i].sc; return V(q.x + .01, TY + .05, q.z + .06 * sc + .15); }   // the wrist, so the fingertips rest on the purse's near side
  function setInsert(t) {
    MUR.forEach(g => g.visible = false); zac.visible = guestS.visible = guestW.visible = false;
    lampG.visible = false; lampL.intensity = 0; lampF.power = 0; niche.intensity = .35; nicheGl.power = .12; nicheF.visible = true;
    ilampG.visible = true; const fl = 1 + .03 * Math.sin(t * 2.1) + .015 * Math.sin(t * 3.3 + 1), gl = ss(T.ins[0], T.ins[1], t);
    iLamp.intensity = (1.1 + .5 * gl) * fl; iLampF.power = .26 * fl;
    bounce.intensity = .8; bounce.position.set(.25, 1.5, -.95); spill.intensity = 0; moon.intensity = .3; hemi.intensity = .22; hemi.color.copy(col('#7a6050')); hemi.groundColor.copy(col('#2a1c14'));   // a soft warm fill from the near side (the room's bounce)
    doorCool.intensity = 0; zKey.intensity = 0; gRim.intensity = 0; zFill.intensity = 0;
    const fu = film.fogU; fu.uFogDensity.value = .003; fu.uFogColor.value.copy(col('#3a2a20', .55)); fu.uFogColorUp.value.copy(col('#3a2a20', .55)); film.atmos.density = fu.uFogDensity.value;
    // purses + coins (the room's own purse meshes, re-placed)
    PURSES.forEach((p, i) => { const a = iPurse(i, t), sc = p.sc; p.g.visible = true; p.g.position.set(a.x, TY + a.lie * .049 * sc, a.z);
      p.g.rotation.set(-Math.PI / 2 * a.lie, a.lie ? IMOUTH[i] : (i - 1.5) * .45, 0, 'YXZ'); });
    board.visible = false;
    for (const c of COINS) { const si = c.grp ? 3 : 2, win = c.grp ? T.ispill2 : T.ispill1, ts = lerp(win[0], win[1], c.u), tau = t - ts;
      if (tau <= 0) { c.m.visible = false; continue; }
      const a = iPurse(si, ts), sc = PURSES[si].sc, my = IMOUTH[si], mx = a.x - Math.sin(my) * .13 * sc, mz = a.z - Math.cos(my) * .13 * sc;
      const s = c.d * (1 - Math.exp(-tau / .8)), ca = my + c.ang * .85, dx = -Math.sin(ca), dz = -Math.cos(ca);
      c.m.visible = true; c.m.position.set(mx + dx * s, TY + .0021 + c.tilt * .005, mz + dz * s); c.m.rotation.set(c.tilt, c.spin * (1 - Math.exp(-tau / .8)), 0); }
    // the hand
    const h = iHand(t); hand.visible = h.show; if (h.show) { poseHand(hand, h.pose); placeHand(hand, h.W, h.dir, h.back); }
    // dust in the beam: round the insert's flame
    moteM.uniforms.uK.value = .9 + .4 * gl;
    for (let i = 0; i < MOTES; i++) { const [x, y, z, ph, sz] = MOTE0[i], a = t * .11 + ph, rr = Math.hypot(x, z);
      moteP[i * 3] = iFlameP.x + x * .8 + .04 * Math.sin(a); moteP[i * 3 + 1] = TY + .05 + ((y + t * .02 * sz) % .7); moteP[i * 3 + 2] = iFlameP.z + z * .8 - .2 + .04 * Math.cos(a * 1.3);
      moteS[i] = sz * (1 - ss(.28, .42, rr)); }
    moteGeo.attributes.position.needsUpdate = true; moteGeo.attributes.aS.needsUpdate = true;
    // the camera: low over the table edge, the lamp a bokeh low in frame; a slow drift in and left; focus racks hand → purses
    const u = sst2((t - T.ins[0]) / (T.ins[1] - T.ins[0]));
    const p = V(lerp(.32, .24, u), lerp(1.24, 1.2, u), lerp(-.62, -.7, u)), l = V(lerp(.02, -.02, u), .74, lerp(-1.72, -1.8, u));   // (#137: oblique — the hand shows beyond a soft sleeve)   // steep: the hand and purses in the picture area above the words   // oblique, from above the near edge: a slow drift in
    lookAt(p, l); cam.fov = 44; cam.near = .02; cam.updateProjectionMatrix();
    const fk = ss(T.ip1[0] - 2.6, T.ip1[0] - .6, t);   // the focus racks from the near edge (the press) to the purses
    film.dofCfg.focus = lerp(p.distanceTo(V(.16, TY, -1.25)), p.distanceTo(V(0, TY + .04, -1.75)), fk); film.dofCfg.aperture = 3.4; film.dofCfg.maxCoc = 34;
    film.look.exposure = 1.25; film.look.contrast = 1.12; film.look.lift.set(0, 0, 0); film.bloomCfg.strength = .07; pass2.u.bk.value = .7; pass1.u.ks.value = pxk * .6; pass1.u.ramp.value = .5; pass2.u.ground.value.set(.2, .13, .09);
    return { p, l };
  }
  const sst2 = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  // ---------------------------------------------------------------- the gouache pass (on the finished frame, display values)
  const FS = (frag, uniforms) => { const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); return { m, sc, u: m.uniforms }; };
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const rtOpt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  const rtA = new THREE.WebGLRenderTarget(film.w, film.h, rtOpt), rtB = new THREE.WebGLRenderTarget(film.w, film.h, rtOpt);
  const pxk = film.w / 1080;   // brush sizes are designed at 1080 wide
  const pass1 = FS(`varying vec2 vUv; uniform sampler2D tIn; uniform vec2 px; uniform float bands, ramp, sc, ks;
    ${hashGLSL}
    float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
    vec3 rampC(float v, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e, vec3 f){ v = clamp(v, 0., 1.) * 5.; return v < 1. ? mix(a, b, v) : v < 2. ? mix(b, c, v - 1.) : v < 3. ? mix(c, d, v - 2.) : v < 4. ? mix(d, e, v - 3.) : mix(e, f, v - 4.); }
    void main(){
      // Kuwahara (4 quadrants, radius 6): each pixel takes the mean of its calmest neighbourhood — flat loaded masses, edges kept
      const int R = 6; vec3 m[4]; vec3 s2[4]; for (int k = 0; k < 4; k++){ m[k] = vec3(0.); s2[k] = vec3(0.); }
      for (int y = 0; y <= R; y++) for (int x = 0; x <= R; x++){
        vec2 o = vec2(x, y) * px * ks;
        vec3 a = texture2D(tIn, vUv - o).rgb, b = texture2D(tIn, vUv + vec2(o.x, -o.y)).rgb, c = texture2D(tIn, vUv + o).rgb, d = texture2D(tIn, vUv + vec2(-o.x, o.y)).rgb;
        m[0] += a; s2[0] += a * a; m[1] += b; s2[1] += b * b; m[2] += c; s2[2] += c * c; m[3] += d; s2[3] += d * d; }
      float n = float((R + 1) * (R + 1)), best = 1e9; vec3 col = vec3(0.);
      for (int k = 0; k < 4; k++){ vec3 mu = m[k] / n, v = abs(s2[k] / n - mu * mu); float sv = v.r + v.g + v.b; if (sv < best){ best = sv; col = mu; } }
      vec2 p = gl_FragCoord.xy / sc; float l = max(lum(col), 1e-4);
      // value bands in a perceptual scale; the threshold is dragged by a fixed brush field, so a band edge is hard and breaks
      // along the stroke (never a smooth ramp, never a ruler line)
      float a = .62 + .3 * (vn(p * .0009 + 5.) - .5); vec2 d = vec2(cos(a), sin(a)), e = vec2(-d.y, d.x);
      float br = vn(p / 24.) * .6 + vn(p / 7. + 4.) * .4;
      float v = sqrt(l) * bands + (br - .5) * .16, i = floor(v), f = v - i, q = (i + smoothstep(.44, .56, f)) / bands, lq = q * q;
      vec3 c = col * (lq / l);
      // the two gouache ramps, chosen by the pixel's own warmth (the lamp decides the split): night teal-blue / lamp umber-orange
      float w = mix(.55, smoothstep(-.06, .18, col.r - col.b), smoothstep(.03, .14, lum(col)));   // (10-4 r2: a wide blend — the narrow edge flickered the dark floor brown ↔ blue-grey)
      vec3 cool = rampC(q * 1.02, vec3(.06, .09, .12), vec3(.11, .165, .22), vec3(.173, .255, .322), vec3(.29, .38, .44), vec3(.5, .59, .64), vec3(.86, .89, .88));
      vec3 warm = rampC(q * 1.02, vec3(.1, .06, .04), vec3(.227, .141, .094), vec3(.45, .26, .14), vec3(.79, .54, .32), vec3(.914, .647, .306), vec3(1., .93, .74));
      vec3 rp = mix(cool, warm, w);
      float chroma = length(col - vec3(lum(col)));
      c = mix(c, rp, ramp * (1. - smoothstep(.06, .2, chroma) * .55));   // a strongly coloured cloth (the rust head cloth) keeps its own hue
      gl_FragColor = vec4(c, 1.);
    }`, { tIn: { value: null }, px: { value: new THREE.Vector2(1 / film.w, 1 / film.h) }, bands: { value: 7.5 }, ramp: { value: .55 }, sc: { value: pxk }, ks: { value: pxk } });
  const pass2 = FS(`varying vec2 vUv; uniform sampler2D tB, tBloom; uniform vec2 px; uniform float sc, bk, chalk; uniform vec3 ground;
    ${hashGLSL}
    float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
    void main(){
      vec2 p = gl_FragCoord.xy / sc;
      // round 2 (main session: the all-over diagonal streaks read as rain): gouache is flat opaque masses with crisp-ish edges —
      // the dry brush lives only at the borders between masses, its angle changes from patch to patch, and the masses stay calm
      vec3 c0 = texture2D(tB, vUv).rgb;
      vec2 q3 = vec2(3., 0.) * px * sc, r3 = vec2(0., 3.) * px * sc;
      float eg = length(texture2D(tB, vUv + q3).rgb - texture2D(tB, vUv - q3).rgb) + length(texture2D(tB, vUv + r3).rgb - texture2D(tB, vUv - r3).rgb);
      float em = smoothstep(.04, .2, eg);                                    // 1 at a border between two masses, 0 inside a mass
      vec2 cell = floor(p / 90.); float a = 6.283 * hh(cell + 3.1) + 1.2 * (vn(p * .011) - .5);   // a different stroke angle per patch
      vec2 d = vec2(cos(a), sin(a)), e = vec2(-d.y, d.x);
      float s3 = vn(vec2(dot(p, d) / 22., dot(p, e) / .9) + 2.), s2 = vn(vec2(dot(p, d) / 14., dot(p, e) / 5.) + 7.);
      vec2 off = (d * (s3 - .5) * 10. + e * (s2 - .5) * 2.) * px * sc * em;    // the border dragged by the bristles — only at borders
      vec3 c = texture2D(tB, vUv + off).rgb;
      float tooth = vn(p * .42) * .45 + vn(p * 1.1 + 5.) * .3 + vn(p * .09 + 9.) * .25;
      float skip = em * smoothstep(.45, .28, tooth) * smoothstep(.4, .7, s3);   // a few dry skips at the borders
      c = mix(c, mix(c0, ground, .4), skip * .5);
      // chalky lights laid on top of the light masses (a pale opaque coat, a little uneven — never streaks)
      float l = lum(c), hi = smoothstep(.5, .85, l);
      c = mix(c, c * .8 + vec3(.98, .93, .82) * .22, hi * (.3 + .25 * s2) * chalk);
      // the matte body: a faint unevenness of the paint and the paper, nothing directional
      c *= 1. + (vn(p * .02 + 4.) - .5) * .05 + (tooth - .5) * .035;
      // the lens on top: the 3D render's bloom laid back over the paint (the lamp still blooms)
      vec3 bl = texture2D(tBloom, vUv).rgb; c += (vec3(1.) - exp(-bl * bk)) * vec3(1., .86, .66) * .5;
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
    }`, { tB: { value: null }, tBloom: { value: null }, px: { value: new THREE.Vector2(1 / film.w, 1 / film.h) }, sc: { value: pxk }, bk: { value: .9 }, chalk: { value: 1 }, ground: { value: V(.16, .14, .12) } });
  const realSRT = R.setRenderTarget.bind(R);
  function renderAll(raw = false) {
    R.setRenderTarget = (tg, ...a) => realSRT(tg === null ? rtA : tg, ...a);
    try { film.render(film.time); } finally { R.setRenderTarget = realSRT; }
    if (true) { film.copyLinear(rtA.texture, null); return; }   // (#140: no gouache anywhere — plain 3D; the old passes below are not run)   // owner #137: the insert in plain 3D (like Matthew 25), no gouache
    pass1.u.tIn.value = rtA.texture; realSRT(rtB); R.render(pass1.sc, ocam);
    pass2.u.tB.value = rtB.texture; pass2.u.tBloom.value = film.finishPass.u.tBloom.value; realSRT(null); R.render(pass2.sc, ocam);
  }

  // ---------------------------------------------------------------- motion helpers
  const lookAt = (pos, tgt) => { cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(tgt); };
  const rampI = u => u * u * u - u * u * u * u / 2;   // ∫₀ᵘ smoothstep
  // a gait time that eases in from standing (speed 0 → 1 over D seconds): the body moves exactly with walk().dist, so the feet stay planted
  const easeIn = (t, t0, D) => t <= t0 ? t0 : t0 + (t - t0 < D ? D * rampI((t - t0) / D) : D / 2 + (t - t0 - D));
  const arc = pts => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 400; return { c, L: c.getLength() }; };
  // heading = the chord over ±0.25 m of path (about a stride): the body turns smoothly through a bend instead of snapping to the tangent
  const along = (A, s) => { const u = clamp(s / A.L), p = A.c.getPointAt(u), d = .25 / A.L, q = A.c.getPointAt(Math.min(1, u + d)), r = A.c.getPointAt(Math.max(0, u - d)); return { p, ry: face(q.x - r.x, q.z - r.z), u }; };
  // the guest walks up the middle of the street, through the door, and bends left inside (out of sight behind the jamb)
  const GV = { T: 1.3, L: .48 }, gSpeed = GV.L / (GV.T / 2);
  const gA = arc([V(.12, 0, 9), V(.12, 0, 4.5), V(.11, 0, 1.2), V(.07, 0, -.25), V(-.3, 0, -.95), V(-1.0, 0, -1.33), V(-1.8, 0, -1.42)]);
  let gS0 = 0; { let best = 1e9; for (let i = 0; i <= 2000; i++) { const s = i / 2000 * gA.L, z = gA.c.getPointAt(i / 2000).z; if (Math.abs(z - .1) < best) { best = Math.abs(z - .1); gS0 = s; } } }   // arc length at the threshold
  function guestWalk(t) {
    const g = guestW, t0 = T.b1 - 3, w = P.walk(g, t, t0, GV), s = gS0 - gSpeed * (T.door - t0) + w.dist, a = along(gA, s);
    g.position.copy(a.p); g.rotation.y = a.ry; g.visible = a.u < .97;
    P.pose(g, { ...w, breath: P.breath(t, .3), head: [-.04 + .03 * Math.sin(t * .7), .04 * Math.sin(t * .5)] });
  }
  // the small man at the door: faces the street and beckons, opens his right arm to the door, then follows him in on a curve
  // (a tight turn in three steps: the path starts in the direction he faces, so heading = path tangent from the first step)
  const zA = arc([V(1.22, 0, .42), V(1.05, 0, .84), V(.55, 0, .95), V(.14, 0, .5), V(.03, 0, -.2), V(-.3, 0, -.95), V(-1.2, 0, -1.4)]);
  const ZV = { T: 1.0, L: .36 }, ZD = 1.4;   // a small man's shorter, quicker step; 0.9 s to get going
  function zacStreet(t) {
    const g = zac, s = g.userData.s, st = along(zA, 0);
    const X = [T.welcome[0], T.welcome[0] + .9], beckW = ss(T.beck[0], T.beck[0] + .6, t) * (1 - ss(X[0], X[1], t)), welW = ss(X[0], X[1], t) * (1 - ss(T.welcome[1] - .6, T.welcome[1], t));
    // beckoning: the right hand, palm up, drawn in toward the chest, ~1.15 s a cycle (eased by its own weight — no snap)
    const bk = .5 - .5 * Math.cos((t - T.beck[0]) * 5.46);
    const hB = V(.2 * s, lerp(1.0, 1.08, bk) * s, -lerp(.36, .24, bk) * s), hW = V(.44 * s, .95 * s, -.2 * s);   // smaller gestures (sticks at mid distance)
    const hw = clamp(beckW + welW), hand = hB.clone().multiplyScalar(beckW).add(hW.clone().multiplyScalar(welW)).divideScalar(Math.max(1e-4, beckW + welW));
    const idl = P.idle(t, .62, { s });
    let pose, pos = st.p, ry = st.ry;
    idl.feet = [{ u: .09 * s, lift: 0 }, { u: -.07 * s, lift: 0 }];   // (#138 meter: standing, the feet stay put)
    if (t < T.zWalk) pose = { ...idl, lean: -.03 - .05 * beckW, head: [.08 + .04 * beckW, -.1 * welW] };
    else { const tau = easeIn(t, T.zWalk, ZD), w = P.walk(g, tau, T.zWalk, ZV), a = along(zA, w.dist), kf = ss(T.zWalk, T.zWalk + .55, t);
      // the first step: the feet go from his standing stance to the gait's (eased, while the gait itself is still slow)
      const feet = w.feet.map((f, i) => ({ ...f, u: lerp(idl.feet[i].u, f.u, kf), lift: f.lift * kf }));
      pos = a.p; ry = a.ry; pose = { ...w, feet, bob: lerp(idl.bob, w.bob, kf), head: [.04, 0], breath: .5 }; g.visible = a.u < .97; }
    if (t < T.zWalk) g.visible = true;
    pose.hands = [null, hand]; pose.handsW = [0, sine(hw)];
    g.position.copy(pos); g.rotation.y = ry; P.pose(g, pose);
  }
  // the murmurers: heads bent together, leaning in and out on their own phases; one whispers behind his hand; one looks to the door
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function murmur(t) {
    MUR.forEach((g, i) => { const s = g.userData.s, ph = g.userData.ph, id = P.idle(t, ph, { s });
      const w = .5 + .5 * Math.sin(t * (.55 + .07 * i) + ph * 9), lean = -.14 - .12 * w;
      let head = [-.22 - .14 * w, .1 * Math.sin(t * .4 + ph * 5)], hands = [null, null], hw = [0, 0], twist = id.twist;
      if (i === 1) {   // whispering behind his hand: the hand beside his mouth, wherever the lean has put the head
        const cl = Math.cos(lean), sl = Math.sin(lean), hy = .7 * s * cl + .03 * s * sl, hz = .7 * s * sl - .03 * s * cl;
        hands[1] = V(.07 * s, .9 * s + hy - .07 * s, hz - .12 * s); hw[1] = .75 + .25 * w; }
      if (i === 3) { const k = ss(T.turnLook[0], T.turnLook[0] + 1.4, t) * (1 - ss(T.turnLook[1] + 1.2, T.turnLook[1] + 3, t)), rel = wrap(face(-g.position.x, -g.position.z) - g.rotation.y);
        head = [lerp(head[0], -.02, k), lerp(head[1], clamp(rel * .72, -1, 1), k)]; twist = lerp(twist, rel * .25, k); }
      g.rotation.y = g.userData.base; twist += .08 * Math.sin(t * .3 + ph * 4);   // (#138 meter: the sway in the body, the feet stay put)
      P.pose(g, { ...id, feet: [{ u: .09 * s, lift: 0 }, { u: -.07 * s, lift: 0 }], lean, twist, head, hands, handsW: hw }); });
  }
  // B2–B4: he sits on his stool across the table from the guest, rises (B2), pushes the purses (B3), stands in the lamplight (B4)
  const ZST = V(.25, 0, -2.8), ZB = V(.25, 0, -2.6),   /* (#138 meter: the stool in line with where he stands — he rises straight up and forward, no sideways slide) */ GT = V(-.3, 0, -.9);   // off one axis: from the door the guest never hides him   // his stool, where he stands at the table, the guest's stool
  const toL = (g, w) => { g.updateMatrix(); return w.clone().applyMatrix4(g.matrix.clone().invert()); };
  function zacRoom(t, shot) {
    const g = zac, s = g.userData.s; g.visible = true;
    const k = clamp((t - T.rise[0]) / (T.rise[1] - T.rise[0])), id = P.idle(t, .62, { s });
    // sit → stand: 0–.3 the feet come back under him and he leans over them · .3–.75 the hips leave the stool (the hand pushes on the
    // table) · .75–1 upright; the root moves forward with the weight
    const sit = P.rockSit(.47, s, { tuck: .1, lean: -.06 }), kf = sine(k / .3), kh = sine((k - .3) / .45), ku = sine((k - .75) / .25);
    const root = ZST.clone().lerp(ZB, sine((k - .25) / .6));
    g.position.copy(root); g.rotation.y = Math.PI;   // facing +z: toward the guest and the door
    // (#138 meter) the feet are tucked under him from the start and stay where they are on the floor while the body rises forward over them
    const eR = sine((k - .25) / .6) * ZB.distanceTo(ZST), feet = [{ u: .2 * s - eR, lift: 0, x: -.02 * s }, { u: .14 * s - eR, lift: 0, x: .02 * s }];
    const bob = lerp(sit.bob, -.03 * s, kh) + .03 * s * ku, lean = -.06 - .46 * kf * (1 - ku) + .02 * ku;
    const push = toL(g, V(-.06, TY + .02, -2.38)), pw = sine(k / .25) * (1 - sine((k - .62) / .25));
    let P2 = { ...id, feet, bob, lean, seated: 1 - kh, side: 0, twist: 0, breath: P.breath(t, .62), head: [lerp(-.25, .05, ku), 0], hands: [null, push], handsW: [0, pw] };
    if (shot === 'b3' || shot === 'b4') { const h = handsAt(t), ph = pushLean(t);
      P2 = { ...id, feet: [{ u: .12 * s, lift: 0 }, { u: -.1 * s, lift: 0 }], bob: -.02 * s * ph, lean: -.12 - .5 * ph, side: 0, twist: 0, head: [-.3 * ph + .06 * (1 - ph), 0], breath: P.breath(t, .62),
        hands: h.on ? [toL(g, h.pts[0]), toL(g, h.pts[1])] : [null, null], handsW: h.on ? [h.w, h.w] : [0, 0] };
      if (shot === 'b4') { const o = sine((t - T.b4 + .2) / 1.6); P2.hands = [V(-.2 * s, .8 * s, -.24 * s), V(.2 * s, .8 * s, -.24 * s)]; P2.handsW = [.85 * o, .85 * o]; P2.lean = -.06; P2.head = [lerp(-.15, .1, ss(T.look[0], T.look[1], t)), 0]; } }
    P.pose(g, P2);
  }
  function guestRoom(t, shot) {
    const g = guestS, s = g.userData.s; g.visible = true; g.position.copy(GT); g.rotation.y = 0;   // facing −z: toward him, his back to the door
    const sit = P.rockSit(.47, s, { tuck: .02, lean: -.08 }), lk = sine((t - T.look[0]) / (T.look[1] - T.look[0]));   // (#253: feet side by side — the drape covers both shins)
    const hands = [toL(g, V(-.44, TY + .015, -1.32)), toL(g, V(-.15, TY + .015, -1.3))];
    P.pose(g, { ...P.idle(t, .3, { s }), ...sit, breath: P.breath(t, .3), lean: lerp(-.16, -.02, lk), head: [lerp(-.3, .26, lk) + .015 * Math.sin(t * .6), .03 * Math.sin(t * .31)], hands, handsW: [1, 1] });   // he looks at what is laid before him, then lifts his head to the man
    // #253: each hand lies along its forearm, flat on the table, out past the sleeve (robeMan leaves it upright at the wrist)
    for (const A of g.userData.arms) { const d = A.T.clone().sub(A.E).normalize(); A.hand.quaternion.setFromUnitVectors(V(0, 1, 0), d); A.hand.position.copy(A.T).addScaledVector(d, .035 * s); A.hand.position.y -= .01 * s; }
    // #253: the robe from the knees to the floor over both shins (in g's frame, where the shins are)
    { const [L0, L1] = g.userData.legs, a = L0.shin.position.clone().add(L1.shin.position).multiplyScalar(.5), dir = V(0, 1, 0).applyQuaternion(L0.shin.quaternion).add(V(0, 1, 0).applyQuaternion(L1.shin.quaternion)).normalize().negate();   // (boneTo points the shin knee → ankle: up = −that)
      const top = a.clone().addScaledVector(dir, g.userData.ls / 2 + .075 * s), bot = a.clone().addScaledVector(dir, -g.userData.ls / 2); bot.y = .01;   // closed top just over the knees (an open one read as a bucket), the hem on the floor
      GDRAPE.position.copy(top).add(bot).multiplyScalar(.5); GDRAPE.quaternion.setFromUnitVectors(V(0, 1, 0), top.clone().sub(bot).normalize()); GDRAPE.scale.set(s, top.distanceTo(bot), s * .8);
      GDRAPE.visible = false; }   // #271 (owner 2026-12-13): the tube over the shins read as a knee and shin through the cloth — the robe itself now sits (people3d pose() P.seated, from rockSit)
  }
  // the purses, the coins and the hands in time — every purse slides on the table top under a hand
  const A1 = .2, A2 = .24;   // how far (m, toward the guest: +z) the first push moves the three purses, the second the big one
  const pushK = t => A1 * sine((t - T.push1[0]) / (T.push1[1] - T.push1[0])), push2K = t => A2 * sine((t - T.push2[0] - .4) / (T.push2[1] - T.push2[0] - .4));
  const pushLean = t => Math.max(sine((t - T.in1[0]) / 1.2) * (1 - .55 * sine((t - T.push1[1]) / 1.0)), .45 * sine((t - T.back1[0]) / 1.5), sine((t - T.push2[0]) / 1.2)) * (1 - sine((t - T.push2[1] - .2) / 1.4));
  const MOUTH = [0, 0, -2.5, Math.PI];   // the lying purses' mouths: purse 2 toward the lens side and the guest, the big one (when it tips) toward the guest
  function purseAt(i, t) {
    const p = PURSES[i], k1 = pushK(t), k2 = push2K(t), lag = i === 1 ? .9 : 1;
    const dz = i < 3 ? k1 * lag : k2;
    // (owner 2026-12-05 「두번째 큰 주머니 넘어지지않게」) the big purse never tips: it slides upright under his hands like the others and stays on the table top
    const tip = i === 2 ? ss(T.push1[0] + .6, T.push1[0] + 1.8, t) : 0;
    const lie = p.lie ? 1 : 0;
    return { x: p.x, z: p.z + dz, lie, tip };
  }
  function table(t) {
    PURSES.forEach((p, i) => { const a = purseAt(i, t), sc = p.sc;
      p.g.position.set(a.x, TY + a.lie * .049 * sc, a.z); p.g.visible = true;
      p.g.rotation.set(-Math.PI / 2 * a.lie * (i === 2 ? .88 + .12 * a.tip : 1), (p.lie || i === 3) ? MOUTH[i] : (i - 1.5) * .45, 0, 'YXZ'); });
    board.visible = false;
    // coins: each slides out of its purse's mouth at its own time (spread smoothly over the spill), decelerating to rest — in front, on the lit wood
    for (const c of COINS) { const si = c.grp ? 3 : 2, win = c.grp ? T.spill2 : T.spill1, ts = lerp(win[0], win[1], c.u), tau = t - ts;
      if (tau <= 0 || c.grp) { c.m.visible = false; continue; }   // (the big purse stays upright and closed: its coins no longer pour)
      const a = purseAt(si, ts), sc = PURSES[si].sc, my = MOUTH[si], mx = a.x - Math.sin(my) * .13 * sc + .012 * Math.sin(c.ur * 40), mz = a.z - Math.cos(my) * .13 * sc;
      const s = c.d * (1 - Math.exp(-tau / .8)), ca = my + c.ang * .85, dx = -Math.sin(ca), dz = -Math.cos(ca);
      c.m.visible = true; c.m.position.set(mx + dx * s, TY + .0021 + c.tilt * .005, mz + dz * s);
      c.m.rotation.set(c.tilt, c.spin * (1 - Math.exp(-tau / .8)), 0); }
  }
  // his hands (world): on the backs of the purses (their −z side) — the three, then the big one; they move between them on an arc
  function handsAt(t) {
    const back = (i, dx) => { const a = purseAt(i, t), sc = PURSES[i].sc; return V(a.x + dx, TY + .055 * sc, a.z - .075 * sc); };
    const first = [back(1, .02), back(0, -.04)], big = [back(3, .05), back(3, -.05)];   // [left, right]: facing +z his left is +x
    const kb = sine((t - T.back1[0]) / (T.back1[1] - T.back1[0])), lift = .1 * Math.sin(Math.PI * kb);
    const pts = [0, 1].map(i => first[i].clone().lerp(big[i], kb).add(V(0, lift, -.04 * Math.sin(Math.PI * kb))));
    const w = sine((t - T.in1[0]) / (T.in1[1] - T.in1[0])) * (1 - sine((t - T.push2[1] + .1) / 1.2));
    return { pts, w, on: w > 0 };
  }
  // ---- the night sky's stars and the sky-darkening mask (#138: the same code as nocturne3d.js, from nocturne25.js), over the finished frame
  const sky = { mesh: skyMesh };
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
  const starDome = null;   // (the in-render Milky Way glow of nocturne25 is not used here)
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
  // the shooting stars (owner 2026-12-05 「별똥별 지나가는거 보이먄 좋겠어」; nocturne25.js's way, copied): thin and quick, in the star layer that is
  // added after DOF, bloom and grade, hidden behind roofs by depth. [seconds after the shot's start, shot, from, to] — the ends in that shot's
  // screen (NDC, up = +1) at the start time, so each one is fixed in the sky; only the open sky over b1's roofline (b2–b4 see no sky).
  // nocturne3d.js carries on in c1–c2; across the block never two at once.
  // 2026-12-05 owner 「별똥별 너무 많아 — 마태도 1개만 있잖아」: one shooting star for the whole block, in c1 (nocturne3d.js); none here.
  const METEORS = [], MDUR = .75, mCam = new THREE.PerspectiveCamera(40, W / H, .05, 3000);
  function skyNight(t, shot) {
    for (const [dt, sh, a, b] of METEORS) { const ts = T[sh] + dt; if (sh !== shot || t < ts || t > ts + MDUR) continue; const c0 = CAM[sh](ts);
      mCam.fov = c0.fov; mCam.position.copy(c0.p); mCam.up.set(0, 1, 0); mCam.lookAt(c0.l); mCam.updateMatrixWorld(); mCam.updateProjectionMatrix();
      const dir = s2 => V(s2[0], s2[1], .5).unproject(mCam).sub(mCam.position).normalize();
      const u = (t - ts) / MDUR; starU.uMa.value.copy(dir(a)); starU.uMb.value.copy(dir(b)); starU.uMp.value = 1.1 * Math.min(1, u * 1.25); starU.uMk.value = Math.sin(Math.PI * clamp(u)); } }

  // ---------------------------------------------------------------- the shots
  function setLights(t, shot) {
    // room: the lamps are up (all shots after b1); street: the camera is outside under the moon (b1, b4 — b4 looks in through the door)
    const room = shot !== 'b1', street = shot === 'b1' || shot === 'b4';
    const up = room ? 1 : ss(T.lampUp[0], T.lampUp[1], t), gl = ss(T.glow[0], T.glow[1], t), fl = 1 + .035 * Math.sin(t * 2.1) + .02 * Math.sin(t * 3.3 + 1);   // the flame breathes slowly (no flicker)
    lampL.position.set(LAMP.x + .1, TY + .1, LAMP.z);
    lampL.intensity = (shot === 'b3' ? 1.1 + .5 * gl : room ? 1.6 + .7 * gl : lerp(.9, 2.2, up)) * fl; lampL.distance = room ? 6 + 3 * gl : 9;
    lampF.power = (shot === 'b3' ? .25 + .08 * gl : shot === 'b4' ? .3 : room ? .5 + .25 * gl : lerp(.45, 1.1, up)) * fl;   // (B4: the lamp is seen bare through the door — a small flame, not a blob)
    niche.intensity = (shot === 'b2' ? .5 : shot === 'b3' ? .45 : shot === 'b4' ? .7 : room ? 1.0 : 1.4 * up) * fl;
    nicheGl.power = (room ? .25 : .4 * up) * fl; nicheF.visible = room || up > .02;
    bounce.intensity = shot === 'b3' ? .3 + .15 * gl : shot === 'b2' ? .35 : room ? .55 + .2 * gl : lerp(.15, .6, up);   // (B2/B3: low fill — he is a rim-lit silhouette against the lamp)
    spill.intensity = street ? lerp(1.4, 7, up) * fl : 0;
    moon.intensity = street ? .8 : .3; hemi.intensity = street ? .34 : .16; hemi.color.copy(col(street ? '#5d7d96' : '#7a6050')); hemi.groundColor.copy(col(street ? '#0c1014' : '#140e0a'));   // (#138: Matthew 25's night)   // (1.9 turned the guest's oatmeal robe white under the chalky lights)
    doorCool.intensity = shot === 'b2' ? 1.2 : shot === 'b3' ? .9 : 0; doorCool.angle = .6; doorCool.target.position.set(0, 1.0, -2.6);   // the night through the door rims him from the front-left (cool on warm)
    zFill.intensity = (shot === 'b3' ? 1.15 : shot === 'b2' ? .6 : 0) * fl;   // (2026-12-05) his near side lit by the wall's bounce: not a black cut-out
    gRim.intensity = shot === 'b4' ? 7 : 0;
    zKey.intensity = shot === 'b2' ? 2.4 : shot === 'b3' ? 1.8 : shot === 'b4' ? 1.8 + 1.6 * ss(T.look[0], T.end, t) : 0;
    const fu = film.fogU; fu.uFogDensity.value = street ? .0017 : .0034; fu.uFogColor.value.copy(col(street ? '#0c1620' : '#1e140e', .55)); fu.uFogColorUp.value.copy(col(street ? '#08101a' : '#1e140e', .55));
    film.atmos.density = fu.uFogDensity.value;
    skyM.uniforms.mk.value = 0;
    moteM.uniforms.uK.value = room && shot !== 'b4' ? .25 + .25 * gl : 0;   // (#138: fewer, fainter — at night they read as stars)
    // the motes: drifting slowly round the flame, fading out at the edge of its pool
    for (let i = 0; i < MOTES; i++) { const [x, y, z, ph, sz] = MOTE0[i], a = t * .11 + ph, rr = Math.hypot(x, z);
      moteP[i * 3] = LAMP.x + .1 + x * Math.cos(t * .05) + .05 * Math.sin(a); moteP[i * 3 + 1] = TY + .05 + ((y + t * .025 * sz) % .9); moteP[i * 3 + 2] = LAMP.z + z + .05 * Math.cos(a * 1.3);
      moteS[i] = sz * (1 - ss(.3, .45, rr)); }
    moteGeo.attributes.position.needsUpdate = true; moteGeo.attributes.aS.needsUpdate = true;
  }
  const CAM = {
    b1: t => { const u = prog((t - T.b1) / (T.b2 + .6 - T.b1));
      return { p: V(lerp(.32, .06, u), lerp(1.52, 1.6, u), lerp(13.6, 8.6, u)), l: V(lerp(-.85, -.66, u), lerp(1.36, 1.3, u), 0), fov: lerp(45, 43, u),   /* (#138: the door right of centre — the guest never central) */ focus: lerp(13, 8.6, u), ap: 1.4 }; },
    b2: t => { const u = prog((t - T.b2) / (T.b3 - T.b2));   // low, behind-left of him (3.2 m): he rises against the lamp (pedestal up with him)
      return { p: V(lerp(2.8, 2.74, u), lerp(.82, 1.06, u), lerp(-4.05, -3.98, u)), l: V(.05, lerp(.8, 1.02, u), -2.65), fov: 44, focus: 2.95, ap: 2.0 }; },   // (the guest stays ≥ 18° outside the frame: never his front)
    b3: t => { const u = prog((t - T.b3) / (T.b4 - T.b3));   // side-on at mid distance (2.2 → 1.9 m): his hands push the purses toward the guest (out of frame left)
      return { p: V(lerp(2.62, 2.2, u), lerp(.98, .96, u), lerp(-2.22, -2.18, u)), l: V(-.1, lerp(.84, .82, u), lerp(-2.22, -2.18, u)), fov: 40, focus: lerp(2.62, 2.38, u), ap: 1.6 }; },
    b4: t => { const u = prog((t - T.b4) / (T.end - T.b4));   // from the night street through the door: the guest's back in the doorway, him in the lamplight
      return { p: V(lerp(.42, .38, u), lerp(1.3, 1.26, u), lerp(3.8, 3.45, u)), l: V(.02, lerp(1.0, 1.02, u), -2.2), fov: 42, focus: lerp(4.75, 4.4, u), ap: 1.6 }; },
  };
  function setState(t, shot) {
    if (!T) throw new Error('beats first');
    if (shot === 'ins') { film.time = t; const c = setInsert(t); return { p: c.p, l: c.l, fov: 34 }; }
    ilampG.visible = false; iLamp.intensity = 0; iLampF.power = 0; hand.visible = false; lampG.visible = true; bounce.position.set(0, 1.9, -2.6);
    const inside = shot !== 'b1';
    film.time = t;
    // people
    MUR.forEach(g => g.visible = true); murmur(t);
    if (inside) { guestW.visible = false; guestS.visible = true; zacRoom(t, shot); guestRoom(t, shot); }
    else { guestS.visible = false; guestW.visible = true; guestWalk(t); zacStreet(t); }
    table(t);
    hands.forEach(m => { m.visible = false; }); sleeveA.visible = false; sleeveB.visible = false;   // (the painted 2D hands and sleeve pipes of rounds 2–3: retired — his own hands do the pushing)
    setLights(t, shot);
    const c = CAM[shot](t); lookAt(c.p, c.l); cam.fov = c.fov; cam.near = shot === 'b1' || shot === 'b4' ? .1 : .02; cam.updateProjectionMatrix();
    film.dofCfg.focus = c.focus; film.dofCfg.aperture = c.ap; film.dofCfg.maxCoc = 14;
    film.look.exposure = shot === 'b3' ? 2.35 : shot === 'b4' ? 1.95 : inside ? 2.3 : 2.0;   // (#138: plain 3D night — b1–b3 sat at 20–24/255)
    film.bloomCfg.strength = shot === 'b3' ? .06 : shot === 'b4' ? .05 : .085; pass2.u.bk.value = shot === 'b3' ? .6 : .9; pass1.u.ks.value = pxk;   // (these two sat inside a trailing comment before 10-4)
    pass1.u.ramp.value = shot === 'b1' || shot === 'b4' ? .58 : .5; pass2.u.ground.value.set(inside ? .2 : .1, inside ? .13 : .14, inside ? .09 : .17);
    return c;
  }
  // motion-meter opt-in (motion/films/motion-meter.mjs): Zacchaeus, the guest and the murmurers, through a locked-off copy of each
  // shot's own camera (its slow push is a camera move, not body motion)
  const MC = {}; const wpos = o => o.getWorldPosition(V());
  function probeBodies(t, shot) { const f = window.__probeFrame; if (!f || !CAM[shot]) return;
    if (!MC[shot]) { const c = CAM[shot]({ b1: T.b1, b2: T.b2, b3: T.b3, b4: T.b4 }[shot] + .05), m = new THREE.PerspectiveCamera(c.fov, W / H, .02, 400); m.position.copy(c.p); m.lookAt(c.l); m.updateProjectionMatrix(); m.updateMatrixWorld(true); MC[shot] = m; }
    const mc = MC[shot], pr = v => { const q = v.clone().project(mc); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }, fpx = H / 2 / Math.tan(mc.fov * Math.PI / 360);
    const rec = (id, b) => { if (!b.visible) return; if (shot !== 'b1') { const q = b.position.clone().add(V(0, .9, 0)).project(cam); if (Math.abs(q.x) > 1.05 || Math.abs(q.y) > 1.05 || q.z > 1) return; } b.updateMatrixWorld(true); const U = b.userData, gp = pr(b.position);
      f[id] = { x: gp[0], y: gp[1], h: 1.7 * U.s * fpx / b.position.distanceTo(mc.position), head: pr(U.neck.localToWorld(V(0, .26 * U.s, .06 * U.s))), feet: U.legs.map(L => pr(wpos(L.foot))), hands: U.arms.map(A => pr(wpos(A.hand))), shot, layers: 1 }; };
    rec('gzac', zac); rec('guest', guestW.visible ? guestW : guestS); MUR.slice(0, 3).forEach((b, i) => rec('mur' + i, b)); }
  function draw(ctx, t, B, shot = 'b1') {
    if (!T) T = beats(B);
    starDome2.scale.setScalar(.24); maskDome.scale.setScalar(.24);   // (this film's far plane is 400 m: the 1500 m domes shrunk inside it)
    setState(t, shot); S.updateMatrixWorld(true); probeBodies(t, shot); starU.uT.value = t; starU.uMk.value = 0; skyNight(t, shot);
    if (!window.__NOREN) renderMask();
    renderAll(true);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(film.canvas, 0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(maskCv, 0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = false; ctx.drawImage(starCv, 0, 0, W, H); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  }
  // ---------------------------------------------------------------- checks (no GPU work): joint-angle changes per frame, camera speed per 0.25 s
  const people = { zac, guestW, guestS, m0: MUR[0], m1: MUR[1], m2: MUR[2], m3: MUR[3], m4: MUR[4] };
  const angles = g => { const U = g.userData, out = []; if (!g.visible) return null;
    U.arms.forEach(A => { if (!A.E) return; const u = A.E.clone().sub(A.S2).normalize(), f = A.T.clone().sub(A.E).normalize(); out.push(Math.acos(clamp(u.dot(f), -1, 1)), Math.atan2(u.x, -u.y), Math.atan2(u.z, -u.y)); });
    (U.legs || []).forEach(L => { const a = V(0, 1, 0).applyQuaternion(L.thigh.quaternion), b = V(0, 1, 0).applyQuaternion(L.shin.quaternion); out.push(Math.acos(clamp(a.dot(b), -1, 1)), Math.atan2(a.z, a.y)); });
    out.push(U.neck.rotation.x, U.neck.rotation.y, U.upper.rotation.x, U.upper.rotation.y, g.rotation.y); return out; };
  function measure(B, t0, t1, shotAt) {
    if (!T) T = beats(B);
    const fps = 30, prev = {}, maxd = {}, cams = []; let lastShot = null;
    for (let f = 0; t0 + f / fps < t1; f++) { const t = t0 + f / fps, shot = shotAt(t); setState(t, shot);
      for (const [k, g] of Object.entries(people)) { const a = angles(g); if (!a) { prev[k] = null; continue; }
        if (prev[k] && shot === lastShot) { let m = 0, j = -1; a.forEach((v, i) => { let d = Math.abs(v - prev[k][i]); if (d > Math.PI) d = 2 * Math.PI - d; if (d > m) { m = d; j = i; } }); if (!maxd[k] || m > maxd[k][0]) maxd[k] = [m, t, j]; }
        prev[k] = a; }
      lastShot = shot; }
    // camera per 0.25 s: speed (m/s) and turn rate (deg/s) by central differences inside the shot; coins leaving per 0.25 s; motes lit
    for (let t = t0 + .125; t < t1; t += .25) { const shot = shotAt(t), a = CAM[shot](t - .05), b = CAM[shot](t + .05);
      const sp = a.p.distanceTo(b.p) / .1, da = a.l.clone().sub(a.p).normalize(), db = b.l.clone().sub(b.p).normalize(), tr = Math.acos(clamp(da.dot(db), -1, 1)) * 57.3 / .1;
      const coins = COINS.filter(c => { if (c.grp) return false; const ts = lerp(T.spill1[0], T.spill1[1], c.u); return ts >= t - .125 && ts < t + .125; }).length;
      cams.push({ t: +t.toFixed(3), shot, speed: +sp.toFixed(4), turn: +tr.toFixed(3), coinsPerS: coins * 4, motes: shot === 'b1' ? 0 : MOTES }); }
    return { joints: Object.fromEntries(Object.entries(maxd).map(([k, [m, t, j]]) => [k, { deg: +(m * 57.3).toFixed(2), t: +t.toFixed(3), j }])), cam: cams };
  }

  S.updateMatrixWorld(true);
  return { film, draw, measure, beats: () => T, people, setState, dbg: { hand, iHand: t => iHand(t) } };
}
