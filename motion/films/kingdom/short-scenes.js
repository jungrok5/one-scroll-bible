// short-scenes.js — 「kingdom」 10-3 C: three short scenes the round-10 script added (rounds/r10-pilot/batch3.md §C). One module, three scenes:
//   room   2부 N111  film 162.2 → 170.1 (7.9 s)  "베드로의 집에서는, / 열병으로 누워 있던 장모가 일어나 / 손님들을 섬겼습니다."  (W2, re-timed 2026-11-28)
//   road   6부 N150  film 709.0 → 714.0 (5.0 s)  "함께 죽겠다던 그 곁에, 베드로는 없었습니다."           (was 699.2: every `at` from N135b on moved +9.8 s)
//   alley  7부 N159  film 828.7 → 835.5 (6.8 s)  "제자들과, 베드로. / 세 번 부인한 그 사람의 이름이 따로 불렸습니다."  (was 818.9, +9.8 s)
// (windows = [line, next line] from script.json `at`; every visual time comes from beats(B); only the page names the windows.)
//
// ROOM — director's approach 1 「빈 자리, 그리고 물동이」 (director3-plan.md C1), as cut down by batch3-director-fix2.md C (관리자 2026-11-26 "그래"):
//   the bed, the body and the empty mat are gone (five rounds showed code-drawn beds and bodies fail; light, shadow and far shapes work).
//   Mk 1:31 / Lk 4:39 — she rose and served them. Two shots:
//   1 (r0 → p2, N111's first piece): a dark stone room toward its door, the day in a thin line round the shut door's edges; the door opens (T.open,
//     the leaf swings in) and the light floods across the floor toward us as a real wedge (the doorway traced along a low sun onto the floor,
//     reaching out with T.reach), lighting the haze and dust. Dolly in. Refs: Ford 「The Searchers」 (the door opening on the dark room).
//     Engine: the WebGL2 ray-cast room of approach 1 (walls, beams, floor, door leaf, courtyard beyond, haze, fixed dither) without the bench.
//   2 (p2 → end): the sunlit courtyard wall, large and clear: her shadow — a woman in a veil, a water jar on her shoulder — crosses it right → left
//     in ~3 s with a natural walk (planted feet, legs inside the robe and the hem following them, the free arm swinging, the jar steady); the
//     light through the madder veil falls a little warmer. Then the wall with only the light. Push in. Refs: Lee Chang-dong 「밀양」's patch of
//     sun, the shadow walls of part 5 approach 1. Painted wall (lime wash on mud plaster, plinth stones, beaten earth) in 2D, fixed in the frame.
//   Jesus is not drawn.
// ROOM test R-A (council 2026-11-28, rounds/r10-pilot/council/test-brief.md §C; plan.md 장모 방, bold.md R-A — this replaces the above):
//   1 (r0 → p2): the same ray-cast room, now from floor height (lens .5 m) 35° off the door's axis, the door on the left third; the shut
//     door shows one line of day at its free edge only; it opens over 1.2 s and the low sun lays a parallelogram wedge diagonally across
//     the floor (parallel light, no cone), ending above the caption band; the shaft in the air only faint; no flash to white. Dolly in.
//   2 (p2 → end): the sunlit courtyard wall, shadows only (bw-rooster-b.js's method: a baked plaster surface lit per pixel by a grazing sun
//     from the right, one shadow mask in wall space read back through a penumbra — hard at the wall's foot, softer higher up).
//     Her shadow sits low by the wall, one hand propped on the mat; a hand-and-forearm shadow comes in from the right edge (from above),
//     her hand lifts to it, it takes her hand (Mk 1:31), and she rises with it; it lets go and goes out the way it came; she walks left,
//     dips to the tall water jar by the wall, lifts it and carries it out in front of her, one arm under it, the other hand at its neck.
//     Camera: slow push, a small tilt up with the rise, then a truck left with her walk (away from the side the hand came from).
//     Jesus rule: only his hand and forearm (≤ ~.45 m visible, at the right edge, never central); no body, head or profile shadow.
//   ?nohand=1 (RENDER_QUERY=nohand=1): the same shot without the hand — she pushes herself up from her knee (the fallback of §C 4).
// ROOM c7 (2026-12-03, 관리자 "장모방 그대로 해봐"; default, ?caster=d): approach 1 「빈 자리, 그리고 물동이」 again, on c6's room and figure —
//   A she lies under the striped blanket, the sun comes out and the door's light reaches the bed; cut in: B the bed empty in that light
//   (pressed sheet, dented cushion, blanket thrown back, sandals gone); cut: C she walks into the doorway's light, the jar on her hip.
//   See roomFrameD. ?caster=c = c6.
// ROAD — part 6's Gothic charcoal (kit-charcoal.js = motion-skills canvas-film/kits/charcoal, vendored; charcoal-calvary.js's hand:
//   rubbed tone, eraser lifts, vine strokes, the paper tooth moving with the camera; one red point = the title board, far). After
//   「Rebecca」 (OPUSCAR 13) and 「Schindler's List」's one red. The hill with the three crosses very small at the top edge; the road comes
//   down from it toward us, empty; the wind lifts dust off the road (puffs born at an even rate, each 2.6 s) and bends the dry grass
//   on its edges in two gusts; a pale lifted pool of light lies on the empty road where someone should be (the light on the line's
//   subject: the absence). Camera: slow push-in 1.00 → 1.07 toward that pool.
// ALLEY — continues part 5's last shot (bw-rooster-p1.js S5): ALLEY_END (camera, light edge, head) imported; the alley ray-caster and
//   Peter's drawing are copied from bw-rooster-p1.js (ALLEY shader, drawPeterAlley, mass(), grain — not exported there), his pose is the
//   module's own poseAlley at S5's end (imported through its build()). It starts in the same black and white with the same frame; the
//   edge of the dawn light comes on down the left wall (from ALLEY_END.lightEdgeH), reaches his head cloth on 「베드로」 and goes on over
//   his shoulders; colour returns with that light (gold on the wall at the edge first, then on his head cloth #3b4f6b and his shoulder);
//   he lifts his head a little from his forearm (back view, no face). Camera: S5's dolly-in continued, slower (×1.75 → ×1.90).
//   Ends with the light on him (N160 is the night lake, cool blue).
// Skills used (C:/Project/motion-skills, read, nothing edited): canvas-film (SCENE-RULES, BODY-CHECK: fixed lengths / one bend side /
//   planted contacts; LESSONS: no close hands or faces, the light on the line's subject), canvas-film/kits/charcoal (via kit-charcoal.js),
//   cinematic-3d (per-pixel ray cast + in-scatter haze + bloom/grain finish, done here in one WebGL2 pass as in bw-rooster-p1),
//   cinecode references/camera-moves.md (dolly in / push in, one move per shot, eased), doodle-styles `charcoal` (lifted light, rubbed dark).
//
// Sound cue table (film seconds; for the sound stage):
//   ROOM 162.2–170.1 (test R-A; times through beats: r0 = 162.2, p2 / p3 = N111's second / third piece)
//     r0           a dark room: a fevered breath off screen, one fly; the day outside heard faint through the door
//     T.open[0]    the wooden bar lifted, the door creaks open (1.2 s); N44's village pours in (dusty road, a child, a dog, far voices)
//     p2           the courtyard: swallows, a far voice; her breath, slow
//     T.clasp      a hand taken: skin and cloth, very close, soft (no swell); T.rise: cloth, one breath in, bare feet finding the stones
//     T.walk0      her light steps on the yard's stones (~1.9 steps/s); the jar lifted off the ground (clay on stone) at the grab, its water sloshing once
//     music        part 2's 'wonder' cue (strings) opens one chord in shot 2;  L41 / Q41 follows (hard cut)
//   ROAD 709.0–714.0  wind only: a low steady wind; gust 1 at T.gust[0] (1.8 s, dry grass hiss, dust ticks on stone); gust 2 at T.gust2[0];
//     no footsteps, no voices; far, very faint: nothing from the hill (silence is the point)
//   ALLEY 828.7–835.5  the alley's room tone from part 5 (wet stone drip, far city), then
//     T.edge  (≈ a0+.3 → a1-.8)  a held high string, very soft, rising with the light (not a swell)
//     T.lift  (≈ q1-.35, 1.6 s)  his breath in as the head lifts (a man's breath, close, no sob); cloth on stone as the forearm stays
//     T.color (≈ a0+.9 → a1-.3)  a first bird far off at ≈ a0+2.5 (dawn), a second at ≈ a1-1.5
// API: const S = await import('./short-scenes.js'); const T = S.beats(B); const R = await S.build(W, H, { P5B });
//      R.draw(ctx, scene, t, T)  (scene 'room' | 'road' | 'alley', t = FILM seconds, pure in t);  R.measure(T) → tables for the report.
import * as P5 from './bw-rooster-p1.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const sine = x => -(Math.cos(Math.PI * clamp(x)) - 1) / 2;
const rngOf = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const VW = 1080, VH = 1920;
export const IDS = ['N111', 'L41', 'Q41', 'N150', 'N25', 'N159', 'N160'];
export const WINDOWS = { room: ['N111', 'L41'], road: ['N150', 'N25'], alley: ['N159', 'N160'] };

// ---------------------------------------------------------------- the one table
export function beats(B) {
  const pc = B.pc || {}, T = { ...B };
  // ROOM: the second piece 「열병으로 누워 있던 장모가 일어났습니다」 starts the rise
  // ROOM (approach 1): the plan's seconds (162.2 / 163.4 / 164.3 / ≈164.9 …) mapped through the line and its second piece p2:
  //   r1 = r0 → p2 (the door opens at 44 % of r1, its light stops on the blanket at 78 %, the breath slows from there to the cut);
  //   r2 = p2 → r1: pan left 3.0 s; her shadow at p2 + 1.5 (「장모가」) for 1.4 s; she herself crosses at p2 + 2.25 for 1.2 s; the light stays.
  // test R-A (2026-11-28): three pieces now (W2); shot 1 = the door, shot 2 = the hand, the rise and the jar on the courtyard wall
  const r0 = B.N111, r1 = B.L41, p2 = pc.N111 ? pc.N111[1] : r0 + 2.2, p3 = pc.N111 && pc.N111[2] ? pc.N111[2] : p2 + 3.3;
  T.room = [r0, r1]; T.p2 = p2; T.p3 = p3;
  T.open = [r0 + .3, r0 + 1.5];   // 1.2 s (lighting: no flash to white)
  T.hand = [p2 + .05, p2 + .85]; T.lift = [p2 + .4, p2 + .9]; T.clasp = p2 + .9; T.rise = [p2 + 1.0, p2 + 2.4]; T.let = [p2 + 2.3, p2 + 2.85]; T.walk0 = T.rise[1];   // fix: the rise 1.4 s, one ease
  // ROAD
  const d0 = B.N150, d1 = B.N25; T.road = [d0, d1]; T.gust = [d0 + .5, d0 + 2.6]; T.gust2 = [d0 + 2.7, d0 + 4.9];
  // ALLEY: the name is said at the end of the first piece 「제자들과, 베드로.」; the head lifts as the second piece begins
  const a0 = B.N159, a1 = B.N160, q1 = pc.N159 ? pc.N159[1] : a0 + 2.2;
  T.alley = [a0, a1]; T.q1 = q1; T.edge = [a0, a1 - .5]; T.atHead = q1 - .45; T.lift = [q1 - .35, q1 + 1.3]; T.color = [a0 + .5, a1 - .4];
  return T;
}

// the action sheet (motion/films/actions.mjs; SOUND.md): what moves on screen in the three windows, B = beats(b) (film seconds = block
// time of SHORTS). ROOM follows the default caster 'd' (c9: roomFrameD / camD / poseC7 / endD in build()); its inline numbers are
// copied from those functions (named per entry: keep in step). Each window's actions stay inside it.
export function actions(B) {
  if (!B || !Array.isArray(B.room) || !Array.isArray(B.road) || !Array.isArray(B.alley) || !Array.isArray(B.gust) || !Array.isArray(B.edge)) return [];
  const T = B, out = [];
  const add = (win, t, len, kind, what) => { const a = Math.max(t, win[0]), b = Math.min(t + len, win[1]); if (b < a || (len > 0 && b - a < .05)) return; out.push({ t: a, len: len > 0 ? b - a : 0, kind, what }); };
  // ROOM — roomFrameD(): shot B (the empty bed) from room[0] to the cut c = p3 − .8 (cutsD); tt = t − room[0]: the sun comes out
  // swell = sine((tt − 2.3) / 1.8), its wedge reaches the bed with reach = sine((tt − 2.4) / 1.9); shot C: she walks (poseC7: begun
  // C7.pre = 1.0 s before the cut, .95 m/s, step .55 m → a step every .58 s), the jar on her hip; endD = ss(room[1] − .8, room[1] − .03)
  { const r0 = T.room[0], c = T.p3 - .8, W1 = T.room;
    add(W1, r0 + 2.3, 1.8, 'light', 'the sun comes out: the light through the open doorway swells in the dark room (dust lit in the air)');
    add(W1, r0 + 2.4, 1.9, 'light', 'the wedge of sunlight runs from the door across the floor onto the empty bed');
    add(W1, c, 0, 'cut', 'room: cut from the empty bed to her walking into the doorway light (an in-module cut, not in a shot table — cutsD)');
    add(W1, c, T.room[1] - c, 'act', 'she walks toward the door into its light, the clay water jar on her hip (bare feet on beaten earth, a step every ~0.6 s; water moving in the jar)');
    add(W1, T.room[1] - .8, .77, 'light', 'the doorway light fills the whole frame to white'); }
  // ROAD — roadFrame(): wind() gusts sin² over T.gust and T.gust2: the grass bends, dust lifts off the road (DU puffs, sheets)
  add(T.road, T.gust[0], T.gust[1] - T.gust[0], 'act', 'a gust of wind runs down the empty road: the dry grass on its edges bends, dust lifts off it (dry grass hiss, dust)');
  add(T.road, T.gust2[0], T.gust2[1] - T.gust2[0], 'act', 'a second gust: grass bends again, dust blows across the road in sheets (wind, grass hiss)');
  // ALLEY — alleyFrame(): the light edge hbN over T.edge (at his head cloth on T.atHead), the colour wk = ss(color[0], color[0] + 2.6),
  // his head poseAlleyN k = ss(T.lift[0], T.lift[1])
  add(T.alley, T.edge[0], T.edge[1] - T.edge[0], 'light', 'the edge of the dawn light slides down the alley wall toward Peter crouched against it');
  add(T.alley, T.color[0], 2.6, 'light', 'warm colour returns with the light: gold on the wall at its edge, then on his head cloth and shoulder');
  add(T.alley, T.atHead, 0, 'light', 'the light reaches his head cloth');
  add(T.alley, T.lift[0], T.lift[1] - T.lift[0], 'act', 'Peter lifts his head a little from his forearm on the wall (a breath in, cloth on stone)');
  return out.sort((a, b) => a.t - b.t);
}

// ---------------------------------------------------------------- shared GL bits (VS, NOISE: as bw-rooster-p1.js)
const NOISE = `float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), u.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), u.x), u.y); }
  float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
  float fb3(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 3; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s / .875; }`;
const VS = `#version 300 es
  in vec2 aP; uniform vec4 uRect; out vec2 vUv; void main(){ vUv = aP * .5 + .5; gl_Position = vec4(uRect.xy + aP * uRect.zw, 0., 1.); }`;

// ================================================================ ROOM shader — approach 1 「빈 자리, 그리고 물동이」 (director3-plan.md C1, E3)
// World metres, y up. A real camera: position uO, yaw uYaw (− = left), pitch uPitch (− = down), focal uF px about the frame centre.
// Peter's house: back wall z = uZB with the door (uDoor: x0, x1, top) at its left; the stone bench-bed along the back wall (box uB0–uB1)
// carries a height field: in r1 (uState 0) a woman's body under a raw-wool blanket (three hills: shoulder, hip, knee; the madder veil on the
// roll at the right) breathing by uBreath; in r2 (uState 1) the empty straw mat, pressed where she lay, the blanket pushed to the foot.
// The door's light: traced back along the sun to the door plane, inside the open part of the doorway (the leaf's free edge moves with uOpen),
// and only as far along the beam as uReach (the light floods in across the floor and climbs onto the bed). Haze marched in that light.
// Through the door: a courtyard, its far wall in sun (#f4e0b8), the left part in shade. Fixed per-pixel dither, no frame noise.
const ROOM = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; ${NOISE}
  uniform vec2 uRes; uniform vec3 uO, uSun, uB0, uB1; uniform float uYaw, uPitch, uF, uT, uGain, uVig, uXL, uXR, uZB, uYC, uOpen, uReach, uSunI, uHaze, uState, uBreath, uShoulder, uZc, uLeaf;
  uniform vec4 uDoor, uSlit, uNiche, uWin; uniform float uLW, uSwell, uOcc, uSpill, uSky, uSlip, uSheet7; uniform vec3 uDc, uDn;
  const vec3 SUNC = vec3(1., .902, .69);
  float stones(vec2 q, float sx, float sy){ float yy = q.y + (fb3(q * 1.3) - .5) * .1; vec2 b = vec2(q.x, yy) / vec2(sx, sy); float row = floor(b.y); b.x += hh(vec2(row, 3.)) * 2. + (vn(vec2(q.x * 1.7, row)) - .5) * .5;
    vec2 f = fract(b); return smoothstep(-.02, .1, min(min(f.x, 1. - f.x) * 1.6, min(f.y, 1. - f.y)) + (fb3(q * 11.) - .5) * .22); }
  float wallH(vec2 q){ float m = smoothstep(.84, .96, fb3(q * .55 + 3.1) + .22 * fb3(q * 2.3)); return mix(.55 + .25 * fb3(q * 3.1) + .12 * fb3(q * 17.), .3 + .55 * stones(q, .36, .21), m); }
  float floorH(vec2 q){ float m = smoothstep(.6, .7, fb3(q * .9 + 7.)); return mix(.45 + .35 * fb3(q * 2.2) + .15 * fb3(q * 13.), .4 + .5 * stones(q * vec2(1., 1.4), .5, .4), m); }
  float g2(float x, float c, float w){ float u = (x - c) / w; return exp(-u * u); }
  // the bed's height field above the mattress line (metres), and what lies there: 0 straw, 1 wool blanket, 2 madder veil, 3 linen roll
  float ell(vec2 q, vec2 c, vec2 r, float H){ vec2 d = (q - c) / r; float u = 1. - dot(d, d); return u > 0. ? H * sqrt(u) : 0.; }
  float smax(float a, float b, float k){ float h = clamp(.5 + .5 * (a - b) / k, 0., 1.); return mix(b, a, h) + k * h * (1. - h); }
  // fix 1 (b3-room-d1): the bed holds a readable lying woman — feet, shins, bent knees, thigh, hip, waist, shoulder, neck, the head on the raised
  // roll — under a raw-wool blanket that drapes down to the straw; the madder veil round the head and over the roll. Body coordinates: x along the
  // bed (q.x, head to the right), z across it about uZc. In r2 the same footprint is pressed into the straw and the blanket lies thrown back at the foot.
  // c7 (2026-12-03, 빈 침대판 다시): a low wooden bed (frame = the box uB0–uB1, four legs below it), a straw mattress in a linen sheet with
  // rounded edges, a linen bolster across the head end (the LEFT end, by the door), and in r1 (uState 0) a woman lying on her side facing
  // us under a striped wool blanket (shoulder, ribs, waist dip, hip high point, thigh, knees drawn up toward us, shins, feet), the madder
  // veil over her head and shoulder, her forearm out on the blanket and the hand resting in front of her; the shoulder rises and falls
  // with uBreath. In r2 (uState 1) the bed she left: her shape pressed into the sheet, the bolster dented where her head lay, the blanket
  // thrown back toward the foot in folds (its turned-back edge running diagonally across the bed).
  // Bed coordinates: u along the bed from its head end (x = uB0.x), v across it from uZc (v < 0 toward the lens).
  float el3(vec2 p, vec2 r, float H){ return ell(p, vec2(0.), r, H); }
  float elr(vec2 p, vec2 c, float an, vec2 r, float H){ vec2 d = p - c; float cs = cos(an), sn = sin(an); return el3(vec2(cs * d.x + sn * d.y, -sn * d.x + cs * d.y), r, H); }
  float smx(float a, float b, float k){ return smax(a, b, k * smoothstep(.0, .04, min(a, b)) + 1e-4); }   // (c7) soft union only where both parts are there: 0 off her
  float bodyH(vec2 uv){ float u = uv.x, v = -uv.y, k = .1, br = 1. + .1 * uBreath, h = 0.;   // (v mirrored: her knees come toward us) few, long forms: cloth over a body
    h = smx(h, el3(vec2(u - .8, v), vec2(.36, .165), .27 * (1. + .03 * uBreath)), k);   // the trunk, shoulder to hip
    h = smx(h, el3(vec2(u - .6, v), vec2(.18, .165), .31 * br), k);               // the shoulder (side-lying: as high as the shoulders are wide)
    h = smx(h, el3(vec2(u - 1.12, v - .01), vec2(.18, .17), .32), k);             // the hip, the high point
    h = smx(h, elr(vec2(u, v), vec2(1.33, .08), -.38, vec2(.23, .12), .2), k);     // thigh, out toward us
    h = smx(h, elr(vec2(u, v), vec2(1.7, .1), .32, vec2(.23, .095), .15), k);     // the shin coming back to the feet
    return h; }
  float capB(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float k = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.), d = length(pa - ba * k); return d < r ? sqrt(r * r - d * d) * .85 : 0.; }   // a limb's bump on what it lies on
  float bedH(vec2 q0, out float kind){ float L = uB1.x - uB0.x, Wd = (uB1.z - uB0.z) * .5, u = q0.x - uB0.x, v = q0.y - uZc, h; kind = 0.;
    float de = min(min(u, L - u), min(v + Wd, Wd - v)), mat = .1 * sqrt(clamp(de / .07, 0., 1.)) + .004 * sin(u * 31. + v * 7.) * smoothstep(.02, .1, de);   // the mattress, rounded at its edges
    float pde = min(min(u - .05, .37 - u), .34 - abs(v)), pil = .085 * sqrt(clamp(pde / .06, 0., 1.)) * step(0., pde);   // a flat linen cushion across the head end
    if (uState < .5) {
      float body = bodyH(vec2(u, v)), ridge = bodyH(vec2(u, clamp(v, -.14, .02)));
      float cover = smoothstep(.4, .46, u) * smoothstep(.0, .06, de), drape = ridge * pow(clamp(1. - abs(v + .04) / .5, 0., 1.), 1.6);   // the wool falls off her toward the bed's edges
      float bl = cover * (smax(body, drape, .05) + .012 + .009 * sin(u * 19. + 5. * v + 1.7 * fb3(vec2(u, v) * 3.)) * smoothstep(.05, .2, drape) + .02 * smoothstep(.47, .44, u) * step(.4, u));   // folds; the hem turned over at her shoulder
      float head = el3(vec2(u - .21, v + .03), vec2(.115, .1), .15), neck = el3(vec2(u - .37, v + .01), vec2(.08, .075), .2);
      float veil = max(max(head > 0. ? pil + head : 0., neck), body > .01 && u < .47 ? body + .008 : 0.);   // the veil over her head, neck and the top of her shoulder (the blanket from there down)
      veil += veil > 0. ? .005 * sin(v * 40. + u * 14.) : 0.;
      float base = max(bl, veil), fa = capB(vec2(u, v), vec2(.8, -.15), vec2(1.0, -.27), .042), hd = capB(vec2(u, v), vec2(1.0, -.27), vec2(1.11, -.31), .036);   // forearm (sleeve) and hand, lying on what is under them
      float arm = fa > 0. ? base + fa : 0., hand = hd > 0. ? base + hd : 0.;
      h = max(max(max(base, pil), arm), hand);
      kind = hand > 0. && hand >= h - .002 ? 4. : arm > 0. && arm >= h - .002 ? 5. : veil > 0. && veil >= h - .002 ? 2. : bl > .02 && bl >= h - .002 ? 1. : pil > .02 && pil >= h - .003 ? 3. : 0.;
      h += mat; }
    else if (uSheet7 > .5) {   // c9 (관리자 #121): shot C keeps c7's bed exactly (her shape pressed into the sheet, the rolled blanket)
      float body = bodyH(vec2(u, v)), press = -.05 * smoothstep(.0, .14, body) + .014 * smoothstep(.0, .02, body) * (1. - smoothstep(.02, .08, body));   // her shape pressed into the sheet (rim pushed up)
      press += .008 * sin(u * 23. + 9. * v + 3. * fb3(vec2(u, v) * 4.)) * smoothstep(.0, .1, body);   // the sheet creased where she lay
      float dent = pil - .045 * exp(-pow((u - .21) / .08, 2.) - pow((v + .03) / .12, 2.));   // the bolster keeps the dent of her head
      float e = 1.02 + .3 * (v + Wd) / (2. * Wd), side = smoothstep(e - .03, e + .05, u);   // the turned-back edge runs diagonally
      float heap = side * (.035 + .045 * smoothstep(e + .05, e + .45, u) + .055 * exp(-pow((u - e - .06) / .06, 2.)) + .02 * sin(u * 16. + 4. * sin(v * 6.)) * smoothstep(e + .1, e + .3, u) + .012 * sin(v * 13. + u * 5.)) * smoothstep(.0, .05, de);
      h = mat + max(press, max(dent, heap));
      kind = heap > .012 && heap > dent && heap > press ? 1. : dent > .02 && dent >= heap ? 3. : clamp(-press * 8., 0., .4); }   // (sheet: kind 0…0.4 = how pressed: the creased hollow is darker)
    else {   // c8 (관리자 #118 "검은 흔적은 빼 줘"): no trace of a body — the linen only rumpled (a broad soft unevenness and a few long shallow creases), nothing dark, no outline
      float rum = .006 * (fb3(vec2(u, v) * 2.2 + 4.) - .5) + .0035 * sin(u * 17. + 7. * v + 2.5 * fb3(vec2(u, v) * 3.)) * smoothstep(.35, .75, fb3(vec2(u, v) * 1.6 + 9.));
      float dent = pil - .03 * exp(-pow((u - .21) / .09, 2.) - pow((v + .03) / .13, 2.));   // the bolster keeps a soft dent
      float sl = .07 * uSlip, us = u - sl;   // (c8) the thrown-back blanket slips a little toward the foot (uSlip 0 → 1 over shot B)
      float e = .8 + sl + .5 * (v + Wd) / (2. * Wd), side = smoothstep(e - .1, e + .16, u);   // the turned-back edge runs diagonally (c8: a gentle slope, no lit cliff)
      float crest = (.022 + .01 * sin(v * 9. + 1.3) + .006 * sin(v * 23. + 2.)) * exp(-pow((u - e - .08) / .1, 2.));   // (c8) a low soft fold, not a rolled cylinder (no cone at its end)
      float heap = side * ((.03 + .04 * smoothstep(e + .05, e + .45, u)) * (1. - .12 * uSlip) + crest + .016 * sin(us * 16. + 4. * sin(v * 6.)) * smoothstep(e + .1, e + .3, u) + .01 * sin(v * 13. + us * 5.)) * smoothstep(.0, .03, de);
      h = mat + rum * smoothstep(.0, .06, de) + max(dent, heap);
      kind = heap > .012 && heap > dent ? 1. : dent > .02 && dent >= heap ? 3. : 0.; }
    return h; }
  float bedHs(vec2 q){ float k; return bedH(q, k); }
  // the door's light at P (0..1)
  float doorLight(vec3 P){ float s, k, xf, pe, a0, a1, qa, qy;
    if (uLW > .5) { s = (P.x - uXL) / uSun.x; if (s < 0.) return 0.; vec3 Q = P - uSun * s; qa = Q.z; qy = Q.y; a0 = uWin.x; a1 = uWin.y; }
    else { s = (uZB - P.z) / (-uSun.z); if (s < 0.) return 0.; vec3 Q = P - uSun * s; qa = Q.x; qy = Q.y; a0 = uDoor.x; a1 = uDoor.y; }
    pe = .012 + .02 * s; xf = mix(a1, a0, uOpen);
    k = smoothstep(xf - pe, xf + pe, qa) * (1. - smoothstep(a1 - pe, a1 + pe, qa)) * (1. - smoothstep(uDoor.z - pe, uDoor.z + pe, qy)) * step(-.02, qy) * smoothstep(.0, .25, uOpen);   // (no light through the shut door)
    k *= smoothstep(uReach + .05, uReach - .5, s);
    if (k > 0.) { vec3 dir = -uSun, iv = 1. / dir, t0 = (uB0 - P) * iv, t1 = (vec3(uB1.x, uB1.y + uOcc, uB1.z) - P) * iv, a = min(t0, t1), b = max(t0, t1); float tn = max(max(a.x, a.y), a.z), tf = min(min(b.x, b.y), b.z); if (tn < tf && tf > .02 && tn < s && tn > .01) k = 0.; }
    // (optional) one shoulder's shadow at the light's edge: someone standing just outside the door, head never in the light's reach of the frame
    if (uShoulder > 0.) { float a = xf + .05; k *= 1. - uShoulder * .85 * smoothstep(a - .025, a + .025, qa) * (1. - smoothstep(a + .16, a + .21, qa)) * (1. - smoothstep(1.22, 1.32, qy)); }
    return k; }
  vec3 court(vec3 o3, vec3 d){   // the sunlit courtyard beyond the door
    float zw = uZB + .42 + 2., tW = (zw - o3.z) / d.z, tG = d.y < 0. ? -o3.y / d.y : 1e9; vec3 c; float shade;
    if (tG < tW) { vec3 P = o3 + d * tG; shade = smoothstep(uDoor.x - .5, uDoor.x + .4, P.x + (P.z - uZB) * .15); c = vec3(1., .86, .66) * (.9 + .25 * fb3(P.xz * 1.4)) * mix(.42, 1., shade); }
    else { vec3 P = o3 + d * tW; if (P.y > 3.4 + .3 * fb3(vec2(P.x * .8, 1.))) c = vec3(1., .97, .9) * 1.9;
      else { shade = smoothstep(uDoor.x - 1.6, uDoor.x - .5, P.x); c = vec3(.957, .878, .722) * (1.35 + .2 * fb3(P.xy * vec2(1.6, 2.6)) + .25 * wallH(P.xy * 1.3)) * mix(.45, 1., shade); } }
    return c * .6; }   // test R-A: the yard seen through the door stays below white
  vec3 camDir(vec2 p){ vec3 v = normalize(vec3((p.x - uRes.x * .5) / uF, -(p.y - uRes.y * .5) / uF, 1.)); float cp = cos(uPitch), sp = sin(uPitch), cy = cos(uYaw), sy = sin(uYaw);
    v = vec3(v.x, v.y * cp + v.z * sp, -v.y * sp + v.z * cp); return vec3(v.x * cy + v.z * sy, v.y, -v.x * sy + v.z * cy); }
  void main(){ vec2 fc = gl_FragCoord.xy; fc.y = uRes.y - fc.y; vec3 O = uO, d = camDir(fc);
    float tt = d.z > 0. ? (uZB - O.z) / d.z : 1e9; int id = 0; vec3 N = vec3(0., 0., -1.);
    if (d.x < 0.) { float t = (uXL - O.x) / d.x; if (t < tt) { tt = t; id = 1; N = vec3(1., 0., 0.); } }
    if (d.x > 0.) { float t = (uXR - O.x) / d.x; if (t < tt) { tt = t; id = 2; N = vec3(-1., 0., 0.); } }
    if (d.y < 0.) { float t = -O.y / d.y; if (t < tt) { tt = t; id = 3; N = vec3(0., 1., 0.); } }
    if (d.y > 0.) { float t = (uYC - O.y) / d.y; if (t < tt) { tt = t; id = 4; N = vec3(0., -1., 0.); } }
    // the bed's wooden frame (the box below the mattress line) and (c7) its four legs
    for (int lg = 0; lg < 5; lg++) { vec3 B0 = uB0, B1 = uB1;
      if (lg > 0) { float lx = (lg & 1) == 1 ? uB0.x + .04 : uB1.x - .11, lz = lg > 2 ? uB0.z + .04 : uB1.z - .11; B0 = vec3(lx, 0., lz); B1 = vec3(lx + .07, uB0.y, lz + .07); }
      vec3 iv = 1. / d, t0 = (B0 - O) * iv, t1 = (B1 - O) * iv, a = min(t0, t1), b = max(t0, t1); float tn = max(max(a.x, a.y), a.z), tf = min(min(b.x, b.y), b.z);
      if (tn < tf && tn > 0. && tn < tt) { tt = tn; id = 5; N = tn == a.x ? vec3(-sign(d.x), 0., 0.) : tn == a.y ? vec3(0., -sign(d.y), 0.) : vec3(0., 0., -sign(d.z)); } }
    // the mattress / blanket height field above it (marched)
    float bk = -1.; { vec3 bmin = vec3(uB0.x, uB1.y - .002, uB0.z), bmax = vec3(uB1.x, uB1.y + .55, uB1.z), iv = 1. / d, t0 = (bmin - O) * iv, t1 = (bmax - O) * iv, a = min(t0, t1), b = max(t0, t1);
      float tn = max(max(a.x, a.y), a.z), tf = min(min(b.x, b.y), b.z);
      if (tn < tf && tf > 0. && tn < tt) { tn = max(tn, 0.); float pt = tn;
        float lo = -1., hi = -1.;   // (c7) march to the first step under the surface, then refine once outside the loop (the D3D compiler unrolls loops: one copy of bedH per step, not seven)
        for (int i = 0; i < 64; i++) { float t = mix(tn, tf, float(i) / 63.); vec3 P = O + d * t; if (P.y <= uB1.y + bedHs(P.xz)) { lo = pt; hi = t; break; } pt = t; }
        if (hi > 0.) { for (int j = 0; j < 6; j++) { float m = (lo + hi) * .5; vec3 Q = O + d * m; if (Q.y <= uB1.y + bedHs(Q.xz)) hi = m; else lo = m; }
          if (hi < tt) { tt = hi; id = 6; vec3 Q = O + d * hi; float e = .006; N = normalize(vec3(-(bedHs(Q.xz + vec2(e, 0.)) - bedHs(Q.xz - vec2(e, 0.))) / (2. * e), 1., -(bedHs(Q.xz + vec2(0., e)) - bedHs(Q.xz - vec2(0., e))) / (2. * e))); bedH(Q.xz, bk); } } } }
    // the door leaf, hinged at the doorway's left edge, swung into the room by uLeaf (rad)
    { vec3 hA = vec3(uDoor.x, 0., uZB - .02), ax = vec3(cos(uLeaf), 0., -sin(uLeaf)), nL = vec3(-ax.z, 0., ax.x); float dn = dot(d, nL);
      if (abs(dn) > 1e-4) { float t = dot(hA - O, nL) / dn; vec3 P = O + d * t; float u = dot(P - hA, ax); if (t > 0. && t < tt && u > 0. && u < uDoor.y - uDoor.x && P.y < uDoor.z) { tt = t; id = 7; N = dn < 0. ? nL : -nL; } } }
    vec3 P = O + d * tt, col = vec3(0.);
    bool door = id == 0 && P.x > uDoor.x && P.x < uDoor.y && P.y < uDoor.z;
    if (door) {
      float tz = (uZB + .42 - O.z) / d.z, tj = 1e9;
      if (d.x < 0.) tj = min(tj, (uDoor.x - O.x) / d.x); if (d.x > 0.) tj = min(tj, (uDoor.y - O.x) / d.x); if (d.y > 0.) tj = min(tj, (uDoor.z - O.y) / d.y);
      if (tj < tz) { vec3 Q = O + d * tj; float k = smoothstep(uZB, uZB + .42, Q.z); col = vec3(.62, .52, .4) * (.05 + .95 * k * k) * (.8 + .4 * fb3(Q.zy * 5.)) * mix(.1, 1., uOpen); }
      else col = court(O + d * tz, d) * mix(.02, 1., uOpen) * uSwell;   // (c) the yard brightens as the sun comes out of the cloud
    } else {
      vec2 q; vec3 Tg, Bt; float h, hx, hy, e = .006, amp = .9;
      if (id == 0 || (id == 5 || id == 7) && abs(N.z) > .5) { q = P.xy; Tg = vec3(1., 0., 0.); Bt = vec3(0., 1., 0.); }
      else if (id == 1 || id == 2 || id == 5 && abs(N.x) > .5) { q = P.zy; Tg = vec3(0., 0., 1.); Bt = vec3(0., 1., 0.); }
      else { q = P.xz; Tg = vec3(1., 0., 0.); Bt = vec3(0., 0., 1.); }
      vec3 alb;
      if (id == 6) { // c7: 0 linen sheet, 1 striped wool blanket, 2 madder veil, 3 linen bolster, 4 skin, 5 sleeve
        float n = fb3(P.xz * vec2(9., 30.)), uu = P.x - uB0.x - .07 * uSlip + .025 * sin((P.z - uZc) * 9. + 2. * fb3(P.xz * 3.)), fs = fract(uu * 3.3);
        float red = smoothstep(.0, .012, fs) * (1. - smoothstep(.075, .087, fs)) + smoothstep(.17, .178, fs) * (1. - smoothstep(.2, .208, fs)), dk = smoothstep(.11, .118, fs) * (1. - smoothstep(.135, .143, fs));
        vec3 wool = mix(mix(vec3(.4, .27, .16), vec3(.46, .11, .07), red), vec3(.13, .11, .13), dk) * (.84 + .22 * fb3((P.xz - vec2(.07 * uSlip, 0.)) * vec2(40., 12.)));
        alb = bk > 4.5 ? vec3(.36, .24, .17) * (.85 + .2 * n) : bk > 3.5 ? vec3(.58, .4, .29) : bk > 2.5 ? vec3(.46, .4, .32) * (.88 + .15 * n) * (1. - .25 * smoothstep(.02, .06, abs(fract((P.z - uZc) * 6.) - .5))) : bk > 1.5 ? vec3(.5, .19, .13) * (.85 + .2 * n) : bk > .5 ? wool : (N.y < .75 ? vec3(.36, .28, .19) * (.8 + .3 * fb3(P.xz * vec2(60., 6.))) : vec3(.44, .39, .32) * (.86 + .16 * fb3(P.xz * vec2(30., 8.))) * (1. - 1.3 * bk));   // the mattress's sides: straw ticking
        amp = 0.; hx = hy = 0.; }
      else if (id == 7) { alb = vec3(.32, .22, .14) * (.7 + .4 * fb3(P.xy * vec2(3., 40.))); amp = 0.; hx = hy = 0.; }
      else if (id == 3) { h = floorH(q); hx = floorH(q + vec2(e, 0.)) - h; hy = floorH(q + vec2(0., e)) - h; alb = vec3(.5, .41, .32) * (.62 + .5 * h);
        vec2 bc = (uB0.xz + uB1.xz) * .5, bh = (uB1.xz - uB0.xz) * .5, dq = abs(P.xz - bc) - bh; float sdb = length(max(dq, 0.)) + min(max(dq.x, dq.y), 0.); alb *= 1. - .8 * (1. - smoothstep(-.15, .12, sdb)); }   // c7: dark under the bed
      else if (id == 4) { float bm = smoothstep(.06, .0, abs(fract(P.z / .7) - .5) - .36); alb = mix(vec3(.12, .09, .07), vec3(.3, .24, .18), bm) * (.7 + .5 * fb3(P.xz * vec2(6., 1.))); hx = hy = 0.; amp = 0.; }
      else if (id == 5) { alb = vec3(.36, .25, .16) * (.7 + .3 * fb3(q * vec2(2., 30.)) + .15 * fb3(q * vec2(40., 4.))) * (abs(N.y) > .5 ? .8 : 1.); hx = hy = 0.; amp = 0.; }   // c7: oiled wood, the grain along the rails
      else { h = wallH(q); hx = wallH(q + vec2(e, 0.)) - h; hy = wallH(q + vec2(0., e)) - h; alb = vec3(.29, .255, .225) * (.55 + .62 * h);   // dark lime plaster #2b2622–#4a4038
        { float cx = (uNiche.x + uNiche.y) * .5, hw = (uNiche.y - uNiche.x) * .5, u = (P.x - cx) / hw, top = uNiche.w - hw * (1. - sqrt(max(0., 1. - u * u)));
          float inN = (1. - smoothstep(.96, 1., abs(u))) * smoothstep(uNiche.z - .005, uNiche.z + .005, P.y) * (1. - smoothstep(top - .01, top + .01, P.y));
          alb *= 1. - inN * (.45 + .25 * smoothstep(uNiche.z, top, P.y)); }   // the wall niche: an arched recess, darker toward its top
        if (id == 0 && P.y < .3) alb *= .8; }
      float leak = 0.; if (id == 7) { vec3 hA2 = vec3(uDoor.x, 0., uZB - .02), ax2 = vec3(cos(uLeaf), 0., -sin(uLeaf)); float lu = dot(P - hA2, ax2), wd = uDoor.y - uDoor.x;
        leak = smoothstep(wd - .022, wd, lu) * (1. - smoothstep(uDoor.z - .06, uDoor.z, P.y)) * (1. - smoothstep(.0, .12, uOpen)) * .8; }   // test R-A: one line of day at the shut door's free edge only (no glowing outline)
      vec3 Nb = amp > 0. ? normalize(N - (Tg * hx + Bt * hy) / e * amp * .08) : N;
      float s = id == 4 ? 0. : doorLight(P), sd = s * max(dot(Nb, -uSun), 0.);
      // the slit of the shutter, high on the back wall: a thin line of day and its faint fill
      vec3 Sc = vec3((uSlit.x + uSlit.y) * .5, (uSlit.z + uSlit.w) * .5, uZB - .05), Ls = Sc - P; float ds = length(Ls); Ls /= ds; float fillS = (.25 + .75 * max(dot(Nb, Ls), 0.)) * max(-Ls.z, .2) / (1. + ds * ds / 2.5);
      // the open door's daylight spill (soft, grows as the door opens) and the warm bounce off the lit floor and bed
      vec3 Ld = uDc - P; float dd = length(Ld); Ld /= dd; float dl = max(dot(Nb, Ld), 0.) * max(dot(-Ld, uDn), 0.) / (1. + dd * dd / 1.4) * uOpen;
      col = alb * (vec3(.03, .027, .026) + SUNC * uSunI * sd + vec3(1., .86, .7) * .13 * fillS + vec3(1., .82, .6) * .28 * uSpill * dl + vec3(1., .74, .5) * .05 * uSunI * smoothstep(2.5, 4.5, uReach) * (.4 + .6 * max(Nb.y, 0.)));
      col += alb * vec3(.92, .88, .82) * uSky * (.35 + .65 * max(dot(Nb, Ld), 0.)) * (id == 6 || id == 5 ? 1. : .45);   // (c7) the cloudy day through the doorway: a broad soft light from its side (strongest on the bed)
      col += vec3(1., .85, .6) * 1.4 * leak;
      if (id == 0) { float fx = smoothstep(uSlit.x - .03, uSlit.x + .03, P.x) * (1. - smoothstep(uSlit.y - .03, uSlit.y + .03, P.x)), fy = smoothstep(uSlit.z - .012, uSlit.z + .012, P.y) * (1. - smoothstep(uSlit.w - .012, uSlit.w + .012, P.y));
        float slats = 1. - .75 * (1. - smoothstep(.0, .012, abs(fract((P.x - uSlit.x) / ((uSlit.y - uSlit.x) / 3.)) - .5) - .44));
        vec2 sc = vec2((uSlit.x + uSlit.y) * .5, (uSlit.z + uSlit.w) * .5), dv = (P.xy - sc) / vec2(.55, .22);
        col = mix(col, vec3(1., .9, .72) * .62 * slats, fx * fy) + vec3(1., .86, .66) * .035 * exp(-dot(dv, dv)); }   // a soft shuttered slit, not a lamp
    }
    // haze in the door's light (fixed dither per pixel), and a faint glow round the slit
    float hz = 0., j = hh(fc * .73 + 3.1), tm = min(tt, 14.); for (int i = 0; i < 26; i++) { float s = (float(i) + j) / 26. * tm; vec3 Q = O + d * s; if (Q.z > uZB) break; float k = doorLight(Q); if (k <= 0.) continue; hz += k * (.45 + 1.1 * fb3(vec2(Q.x * 1.6 + Q.z * .7 + uT * .06, Q.y * 2.2 - uT * .04))); }
    col += SUNC * hz * tm / 26. * uHaze * uSunI;
    vec3 c = 1. - exp(-col * uGain); c = pow(c, vec3(.4545)); c = mix(c, c * vec3(1.04, .99, .9), .5);
    vec2 v = (fc / uRes - vec2(.5, .47)) * vec2(1.05, .9); c *= 1. - uVig * smoothstep(.25, .78, length(v));
    o = vec4(c, 1.); }`;

// ================================================================ ROOM shot 2 (test R-A): the courtyard wall, after bw-rooster-b.js BAKE + WALL
// Wall space in metres: x right, y up, y = 0 the wall's foot (below it, the yard's beaten earth). Texel v = 0 at the top (y = uWin.w), as a canvas.
// Baked once: rg = normal, b = albedo, a = how much mud shows through the lime wash.
const COURT_BAKE = `#version 300 es
  precision highp float; uniform vec4 uWin; uniform vec2 uSz; out vec4 o; ${NOISE}
  float plaster(vec2 q){ return fb(q * vec2(1.2, 1.7)) * .5 + fb3(vec2(q.x * 2.4 + .7 * fb3(q * 1.1), q.y * 6.5)) * .22 + fb3(q * 55.) * .07 - smoothstep(.84, .95, fb3(q * 21. + 3.)) * .06; }
  float earth(vec2 q){ return fb(q * vec2(2.5, 7.)) * .45 + fb3(q * 38.) * .22 + smoothstep(.72, .86, fb3(q * 13.)) * .3; }
  float Hh(vec2 q){ return q.y >= 0. ? plaster(q) : earth(q); }
  void main(){ vec2 f = gl_FragCoord.xy, q = vec2(mix(uWin.x, uWin.z, f.x / uSz.x), mix(uWin.w, uWin.y, f.y / uSz.y)); float e = (uWin.z - uWin.x) / uSz.x;
    float hx = Hh(q + vec2(e, 0.)) - Hh(q - vec2(e, 0.)), hy = Hh(q + vec2(0., e)) - Hh(q - vec2(0., e)), amp = q.y >= 0. ? .016 : .02;
    vec3 N = normalize(vec3(-hx / (2. * e) * amp, -hy / (2. * e) * amp, 1.)); float al, mud;
    if (q.y >= 0.) { float foot = 1. - smoothstep(.0, .32, q.y); mud = smoothstep(.62, .82, fb(q * .9 + 9.)) * .7 + foot * .45; al = (.86 + .16 * fb3(q * 3.)) * (1. - .2 * foot); }
    else { mud = 0.; al = .74 + .32 * fb3(q * 6.); }
    o = vec4(N.xy * .5 + .5, clamp(al * .85, 0., 1.), clamp(mud, 0., 1.)); }`;
// Per frame: a low sun grazing the wall from the right (the relief shows), its strength falling off to the left; the shadow mask's
// r = her (penumbra widening with height: hard at the foot), g = the hand (one softness), b = her veil (a little madder light comes through);
// the eave's shadow as a slanted soft edge along the top; a dark seam where wall meets ground.
const COURT = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; ${NOISE}
  uniform sampler2D tS, tM; uniform vec2 uRes; uniform vec4 uWin; uniform vec3 uCam, uL; uniform float uSunI, uGain, uVig, uEave, uLodJ, uFill, uGrad;
  const vec2 PO[8] = vec2[8](vec2(-.61,.33), vec2(.2,-.72), vec2(.78,.27), vec2(-.2,.88), vec2(-.87,-.38), vec2(.45,.66), vec2(-.34,-.28), vec2(.28,.06));
  vec3 shd(vec2 uv, float la, float lb){ vec2 tx = 1. / vec2(textureSize(tM, 0)); vec3 s = vec3(0.); float ra = pow(2., la) * .9, rb = pow(2., lb) * .9;
    for (int i = 0; i < 8; i++){ vec4 a = textureLod(tM, uv + PO[i] * ra * tx, la), b = textureLod(tM, uv + PO[i] * rb * tx, lb); s += vec3(a.r, b.g, a.b); } return s / 8.; }
  void main(){ vec2 fc = gl_FragCoord.xy; fc.y = uRes.y - fc.y; vec2 p = vec2((fc.x - uRes.x * .5) / uCam.z + uCam.x, uCam.y - (fc.y - uRes.y * .5) / uCam.z);
    vec2 uv = vec2((p.x - uWin.x) / (uWin.z - uWin.x), (uWin.w - p.y) / (uWin.w - uWin.y));
    vec4 s = texture(tS, uv); vec3 N = vec3(s.rg * 2. - 1., 0.); N.z = sqrt(max(.05, 1. - dot(N.xy, N.xy)));
    bool wall = p.y >= 0.; vec3 L = normalize(uL);
    vec3 alb = wall ? mix(vec3(.96, .87, .71), vec3(.8, .64, .47), s.a) * s.b : vec3(.72, .58, .43) * s.b;
    float ndl = wall ? max(dot(N, L), 0.) / L.z : clamp(.95 + 2.2 * dot(N.xy, vec2(.8, -.45)), .3, 1.6) * .82;
    float grad = mix(uGrad, 1., smoothstep(-1.7, 1.1, p.x));
    vec3 S3 = shd(uv, mix(.3, 2.9, smoothstep(.0, 1.7, max(p.y, 0.))), uLodJ);
    float eave = wall ? smoothstep(-.05, .05, p.y - (uEave + .1 * p.x + .012 * sin(p.x * 11.) + .006 * sin(p.x * 37.))) : 0.;
    float occ = clamp(max(max(S3.x, S3.y), eave), 0., 1.);
    vec3 col = alb * (vec3(1., .9, .74) * uSunI * ndl * grad * (1. - .94 * occ) + vec3(.6, .47, .37) * uFill);
    col += alb * vec3(.05, .016, .006) * uSunI * grad * S3.z * (1. - eave);
    col *= 1. - .32 * exp(-abs(p.y) / .03);
    vec3 c = 1. - exp(-col * uGain); c = pow(c, vec3(.4545)); vec2 v = (fc / uRes - vec2(.5, .45)) * vec2(1.05, .92); c *= 1. - uVig * smoothstep(.25, .8, length(v));
    o = vec4(c, 1.); }`;

// ================================================================ ALLEY shader — copied from bw-rooster-p1.js (ALLEY + the alley bake), with the dawn colour added:
// uWarm turns the light gold (strongest at the moving edge), uSat brings colour back (in the light first: lit wall, the slit), uHb the edge (m on the left wall)
const BAKE_ALLEY = `#version 300 es
  precision highp float; uniform vec2 uMarg; out vec4 o; ${NOISE}
  // bw-rooster-p1.js surfaces[3] is baked with kind 2 (stone), amp 1.5
  float stone(vec2 p){ float yy = p.y + (fb(p * .0021) - .5) * 58.; vec2 b = vec2(p.x, yy) / vec2(312., 172.); float row = floor(b.y); b.x += hh(vec2(row, 3.)) * 2. + (vn(vec2(p.x * .0026, row)) - .5) * .42; vec2 f = fract(b), id = floor(b);
    float e = min(min(f.x, 1. - f.x) * 1.82, min(f.y, 1. - f.y)) + (fb(p * .022) - .5) * .17; return smoothstep(-.01, .085, e) * .2 + (.36 + .2 * hh(id + .7)) + fb(p * .0085 + id) * .38 + fb(p * .05) * .16 - .1; }
  void main(){ vec2 p = gl_FragCoord.xy - uMarg; float e = 1.5, h = stone(p), hx = stone(p + vec2(e, 0.)) - stone(p - vec2(e, 0.)), hy = stone(p + vec2(0., e)) - stone(p - vec2(0., e));
    vec3 N = normalize(vec3(-hx * 1.5, -hy * 1.5, 1.)); float big = fb(p * .0021 + 3.1), al = (.56 + .5 * h) * mix(.72, 1.18, big);
    o = vec4(N.xy * .5 + .5, clamp(al * .72, 0., 1.), h); }`;
const ALLEY = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; ${NOISE}
  uniform sampler2D tS; uniform vec2 uRes, uVP; uniform vec3 uCam, uLd; uniform float uF, uEye, uWL, uWR, uWH, uZE, uHb, uT, uGain, uVig, uAmb, uIb, uWarm, uSat; uniform vec3 uOcc;
  vec4 tex(vec2 w) { return texture(tS, w * 250. / vec2(1360., 2200.)); }
  vec3 dawn(float y) { return mix(vec3(.66, .68, .71), vec3(.2, .21, .22), smoothstep(.0, 5., y)) * mix(vec3(1.), vec3(1.16, .98, .78), uWarm * .8); }
  const vec2 SLX = vec2(-.32, .26); const float SLH = 5.2;
  void main(){ vec2 fc = gl_FragCoord.xy; fc.y = uRes.y - fc.y; vec2 p = (fc - uRes * .5) / uCam.z + uCam.xy;
    vec3 d = vec3((p.x - uVP.x) / uF, -(p.y - uVP.y) / uF, 1.);
    float tL = d.x < 0. ? -uWL / d.x : 1e9, tR = d.x > 0. ? uWR / d.x : 1e9, tF = d.y < 0. ? uEye / -d.y : 1e9;
    if (uEye + tL * d.y > uWH) tL = 1e9; if (uEye + tR * d.y > uWH) tR = 1e9;
    float tt = min(min(tL, tR), tF); vec3 col = vec3(0.); float litK = 0.;
    if (tt > uZE) { float y = uEye + uZE * d.y, x = uZE * d.x;
      if (y < 0.) col = vec3(0.);
      else if (y < uWH && x > -uWL && x < uWR) { bool slit = x > SLX.x && x < SLX.y && y < SLH; vec4 s = tex(vec2(x * 1.4 + 9., y)); col = slit ? dawn(y) * 1.25 : s.b * vec3(uAmb) * (1.2 + 2.4 * exp(-pow((x - (SLX.x + SLX.y) * .5) / .7, 2.))); litK = slit ? .8 : 0.;
      } else col = vec3(.03, .031, .034) * (1. + 1.8 * smoothstep(.0, .25, d.y));
    } else {
      vec3 P = vec3(0., uEye, 0.) + d * tt; float endK = exp(-(uZE - P.z) / 5.), slitK = exp(-pow(P.x / 1.1, 2.)) * exp(-(uZE - P.z) / 7.);
      if (tt == tF) { vec4 s = tex(vec2(P.x * 1.5 + 3., P.z * 1.5)); vec2 n = s.rg * 2. - 1.; float al = s.b * .6, wet = smoothstep(.45, .75, fb(P.xz * vec2(2.2, .9) + 3.)), gut = smoothstep(.1, .02, abs(P.x + .05));
        col = al * vec3(uAmb) * (.35 + .05 * smoothstep(.9, .0, abs(P.x))) * (1. + .3 * slitK) * (1. - .45 * gut);
        vec3 r = vec3(d.x, -d.y, 1.); vec3 refl = vec3(0.);
        if (r.x < 0.) { float zl = P.z + (-uWL - P.x) / r.x, yl = (zl - P.z) * r.y; if (zl < uZE && yl < uWH) refl = mix(vec3(.84, .86, .9), vec3(1., .8, .52), uWarm) * uIb * .12 * smoothstep(uHb - .05, uHb + .05, yl); }
        col += refl * mix(.01, .1, max(wet, gut * .8)) * (.6 + .4 * (1. - abs(n.x)));
        litK = .35 * length(refl) * 4.;
      } else { bool lw = tt == tL; vec4 s = tex(vec2(P.z, P.y) + (lw ? vec2(0.) : vec2(31., 7.))); vec2 n = s.rg * 2. - 1.; vec3 N = normalize(vec3(lw ? 1. : -1., n.y * 1.4, n.x * 1.4)); float al = s.b, sky = .3 + .7 * smoothstep(.0, uWH, P.y);
        float door = (!lw && P.z > 9.2 && P.z < 10.4 && P.y < 2.25) ? .25 : 1.;
        col = al * vec3(uAmb) * sky * (1. + 2.6 * endK + 1.5 * slitK) * (lw ? 1. : .55) * door;
        if (lw) { float soft = .03 + .02 * max(0., uWH - P.y), k = smoothstep(uHb - soft, uHb + soft, P.y);
          // the dawn turns gold, most at the moving edge (the first light), less above it
          vec3 lc = mix(vec3(.84, .86, .9), vec3(1.28, .74, .32), uWarm * (.45 + .55 * exp(-max(0., P.y - uHb) / 1.1)));
          col += al * lc * uIb * max(dot(N, uLd), 0.) * k; litK = k; }
      }
      if (tt < uZE) { vec3 Q = vec3(0., uEye, 0.) + d * tt; float occ = exp(-pow((Q.z - uOcc.z) / .55, 2.) - pow(max(0., Q.y - uOcc.y) / 1.0, 2.) - pow((Q.x - uOcc.x) / .6, 2.) * (tt == tF ? 1. : 0.)); col *= 1. - .55 * occ * (tt == tR ? 0. : 1.); }
      col += vec3(.6, .62, .66) * .014 * smoothstep(8., uZE, tt);
    }
    vec3 c = 1. - exp(-col * uGain); c = pow(c, vec3(.4545)); vec2 v = (fc / uRes - vec2(.5, .44)) * vec2(1.05, .92); c *= 1. - uVig * smoothstep(.22, .74, length(v));
    float lum = dot(c, vec3(.3, .59, .11)), sat = clamp(uSat * (.5 + 1.1 * clamp(litK, 0., 1.)), 0., 1.);
    o = vec4(mix(vec3(lum), c, sat), 1.); }`;

// ---------------------------------------------------------------- 2D craft (spline, hull, limb: copied from bw-rooster-p1.js)
function spline(g, P, close = true) { const n = P.length, at = i => close ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]; g.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (close) g.closePath(); }
const blob = (g, P) => { g.beginPath(); spline(g, P); g.fill(); };
function limb(g, ax, ay, ra, bx, by, rb) { const a = Math.atan2(by - ay, bx - ax); g.beginPath(); g.arc(ax, ay, ra, a + Math.PI / 2, a - Math.PI / 2); g.arc(bx, by, rb, a - Math.PI / 2, a + Math.PI / 2); g.closePath(); g.fill(); }
function hull(P) { const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
const fillHull = (g, P) => { const Hh = hull(P).filter((q, i, A) => { const n = A[(i + 1) % A.length]; return Math.hypot(n[0] - q[0], n[1] - q[1]) > 2.5; }); g.beginPath(); spline(g, Hh); g.fill(); };
// 2D two-bone IK: elbow/knee on the side `side` picks (a function scoring the two solutions: the lower score wins)
function ik2(S, W, l1, l2, pick) { let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1e-5; const mx = (l1 + l2) * .999; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d, bx = S[0] + ux * a, by = S[1] + uy * a;
  const e1 = [bx - uy * h, by + ux * h], e2 = [bx + uy * h, by - ux * h]; return { E: pick(e1) <= pick(e2) ? e1 : e2, W: [S[0] + dx, S[1] + dy] }; }
const ang2 = (A, B, C) => { const a = Math.atan2(A[1] - B[1], A[0] - B[0]), c = Math.atan2(C[1] - B[1], C[0] - B[0]); return Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))); };
const add2 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const hermite = (keys, x) => { const n = keys.length; if (x <= keys[0][0]) return keys[0][1]; if (x >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (x > keys[i + 1][0]) i++; const [a, va] = keys[i], [b, vb] = keys[i + 1], h = b - a, u = (x - a) / h, m = (p, q) => (keys[q][1] - keys[p][1]) / (keys[q][0] - keys[p][0]), m0 = i > 0 ? m(i - 1, i + 1) : 0, m1 = i < n - 2 ? m(i, i + 2) : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * va + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * vb + (u3 - u2) * h * m1; };

export async function build(W, H, opt = {}) {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const glc = mk(VW, VH), gl = glc.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('webgl2 is required');
  const prog = (fs) => { const sh = (ty, src) => { const q = gl.createShader(ty); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const cache = {}; return { p, u: n => cache[n] ?? (cache[n] = gl.getUniformLocation(p, n)) }; };
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const PR = prog(ROOM), PB = prog(BAKE_ALLEY), PA = prog(ALLEY);
  // the alley's stone, baked once (as bw-rooster-p1.js surfaces[3]: mirrored repeat, mipmapped)
  const MARG = 140, SW = VW + MARG * 2, SH = VH + MARG * 2;
  const alleyTex = (() => { const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SW, SH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.viewport(0, 0, SW, SH); gl.useProgram(PB.p);
    gl.uniform4f(PB.u('uRect'), 0, 0, 1, 1); gl.uniform2f(PB.u('uMarg'), MARG, MARG); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    return tx; })();
  // offscreen frame + scratch layers
  const off = mk(VW, VH), o = off.getContext('2d'), hzC = mk(VW, VH), hzx = hzC.getContext('2d');
  const tA = mk(VW, VH), ta = tA.getContext('2d'), tB = mk(VW, VH), tb = tB.getContext('2d'), tC = mk(VW, VH), tcx = tC.getContext('2d');
  const bl = mk(VW >> 2, VH >> 2), blx = bl.getContext('2d');
  // fine film grain, fixed in the frame (bw-rooster-p1.js)
  const grainC = mk(VW >> 1, VH >> 1); { const q = grainC.getContext('2d'), im = q.createImageData(grainC.width, grainC.height), r = rngOf(4177); for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 96; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); }
  const grain = (g, a) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = a; g.drawImage(grainC, 0, 0, VW, VH); g.restore(); };
  const camT = (g, c) => g.setTransform(c[2], 0, 0, c[2], VW / 2 - c[0] * c[2], VH / 2 - c[1] * c[2]);
  const toScr = (c, p) => [(p[0] - c[0]) * c[2] + VW / 2, (p[1] - c[1]) * c[2] + VH / 2];
  // a dark mass with an optional rim on its lit side (bw-rooster-p1.js mass(), drawn in base px under camera c)
  function mass(out, c, fn, { blur = 0, rim = null, alpha = 1, fill = '#040404' } = {}) { ta.setTransform(1, 0, 0, 1, 0, 0); ta.clearRect(0, 0, VW, VH); ta.fillStyle = fill; camT(ta, c); fn(ta);
    out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = alpha; if (blur > .05) out.filter = `blur(${blur.toFixed(2)}px)`; out.drawImage(tA, 0, 0);
    if (rim) { tb.setTransform(1, 0, 0, 1, 0, 0); tb.globalCompositeOperation = 'source-over'; tb.clearRect(0, 0, VW, VH); tb.drawImage(tA, 0, 0); tb.globalCompositeOperation = 'source-in'; tb.fillStyle = rim.c; tb.fillRect(0, 0, VW, VH); tb.globalCompositeOperation = 'destination-out'; tb.drawImage(tA, rim.dx, rim.dy); tb.globalCompositeOperation = 'source-over';
      out.globalCompositeOperation = 'lighter'; out.filter = `blur(${(rim.blur ?? Math.max(1.1, blur * .8)).toFixed(2)}px)`; out.globalAlpha = alpha * rim.a; out.drawImage(tB, 0, 0); }
    out.restore(); }
  // a soft bloom: the bright parts, blurred at quarter size, screened back
  function bloom(g, k, thr = 'brightness(.55) contrast(2.6)') { blx.setTransform(1, 0, 0, 1, 0, 0); blx.filter = `${thr} blur(7px)`; blx.clearRect(0, 0, bl.width, bl.height); blx.drawImage(off, 0, 0, bl.width, bl.height); blx.filter = 'none';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = k; g.imageSmoothingEnabled = true; g.drawImage(bl, 0, 0, VW, VH); g.restore(); }
  // landscape guard (10-5 이어 붙이기, 관리자 #153): the landscape crop of the portrait frame sat at .36 of the overhang, which cut Peter at the
  // bottom of the alley and put N159 on his head; the alley alone crops lower (.53: his head at about a third, his body to the frame's foot).
  // Portrait (H > W) is unchanged.
  function present(ctx, scene) { const sc = Math.max(W / VW, H / VH), dw = VW * sc, dh = VH * sc; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(off, (W - dw) / 2, (H - dh) * (H > W ? .5 : scene === 'alley' ? .53 : .36), dw, dh); ctx.restore(); }

  // ============================================================== ROOM — test R-A (council 2026-11-28, test-brief.md §C): the door, then the hand and the rise in shadow
  // Shot 1 (r0 → p2, N111's first piece): the dark stone room from floor height (lens .5 m), 35° off the door's axis, the door on the left third.
  //   The shut door: one line of day at its free edge. It opens over 1.2 s (T.open); the sun (az 50°, el 45°, parallel) lays the doorway on the
  //   floor as a parallelogram wedge running diagonally to the right, ending above the caption band. The shaft in the air is faint. Dolly in.
  // Shot 2 (p2 → end): the courtyard wall in the sun, shadows only (see the header).
  const RM = { XL: -2.7, XR: 2.9, ZB: 3.6, YC: 2.7, door: [-1.62, -.82, 1.9], b0: [60, 0, 60], b1: [61, .45, 61], zc: 60, slit: [60, 61, 60, 61], niche: [60, 61, 60, 61] };
  const CASTER = (typeof location !== 'undefined' && (location.search.match(/[?&]caster=([abcd])/) || [])[1]) || 'd';   // d = c9 (관리자 #121: c8's empty bed + c7's walk; below) / was c7 (관리자 2026-12-03 "장모방 그대로 해봐": the empty bed, below); c = c6   // c (default, 관리자 2026-11-29 "응 네제안대로 해"): the door shot all through, she herself in it; a / b: the wall cut (below) — kept for comparison; it
  { const a = (CASTER === 'c' ? -12 : 50) * Math.PI / 180, e = (CASTER === 'c' ? 30 : 45) * Math.PI / 180; RM.sun = [Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e)]; if (CASTER === 'c') RM.door = [-1.75, -.75, 1.95];
    if (CASTER === 'd') { const a2 = 42 * Math.PI / 180, e2 = 32 * Math.PI / 180; RM.sun = [Math.sin(a2) * Math.cos(e2), -Math.sin(e2), -Math.cos(a2) * Math.cos(e2)]; RM.door = [-1.75, -.75, 1.95]; RM.b0 = [-.55, .1, 1.95]; RM.b1 = [1.45, .3, 2.85]; RM.zc = 2.4; RM.sunB = RM.sun; } }   // (c7) the sun from the door's left: the light runs from the door to the right, across the floor onto the bed   // (c6) a 1 m courtyard door, the light running from it almost straight toward the lens   // the light's travel: in through the door, down, to the right and toward us
  const R1 = { O: [.7, .5, .85], target: [-.45, .5, RM.ZB], pitch: -4 * Math.PI / 180, F: 1150 };   // floor-height lens, 35° off the door's axis (probe: wedge 1046–1272 px, door x 166–415)
  R1.yaw = Math.atan2(R1.target[0] - R1.O[0], R1.target[2] - R1.O[2]);
  function camRoomAt(t, T) { if (CASTER === 'c') return camC6(t, T); if (CASTER === 'd') return camD(t, T);
    const u = clamp((t - T.room[0]) / (T.p2 - T.room[0])), d = .2 * (.3 * u + .7 * sine(u));   // dolly in (already moving at the cut in)
    return { O: [R1.O[0] + Math.sin(R1.yaw) * d, R1.O[1], R1.O[2] + Math.cos(R1.yaw) * d], yaw: R1.yaw, pitch: R1.pitch, F: R1.F, shot: t < T.p2 ? 1 : 2 }; }
  const projC = (c, P) => { const vx = P[0] - c.O[0], vy = P[1] - c.O[1], vz = P[2] - c.O[2], cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), x1 = vx * cy - vz * sy, z1 = vx * sy + vz * cy, cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), y2 = vy * cp - z1 * sp, z2 = vy * sp + z1 * cp;
    return [VW / 2 + c.F * x1 / z2, VH / 2 - c.F * y2 / z2, c.F / z2]; };
  function doorLightJS(P, open, reach) { const d = RM.sun, s = (RM.ZB - P[2]) / (-d[2]); if (s < 0) return 0; const Qx = P[0] - d[0] * s, Qy = P[1] - d[1] * s, xf = lerp(RM.door[1], RM.door[0], open);
    return (Qx > xf && Qx < RM.door[1] && Qy > 0 && Qy < RM.door[2] ? 1 : 0) * clamp((reach - s) / .5) * ss(0, .25, open); }
  const openAt = (t, T) => sine((t - T.open[0]) / (T.open[1] - T.open[0]));
  const reachAt = () => 9;   // test R-A: no light running across the floor — the wedge opens with the door, as parallel light does
  const MOTES_R = Array.from({ length: 70 }, (_, i) => { const r = rngOf(331 + i * 17); r(); return [r(), r(), r(), r() * TAU, .4 + .6 * r()]; });
  function roomFrame(t, T) {
    if (CASTER === 'd') return roomFrameD(t, T);
    if (t >= T.p2 && CASTER !== 'c') return wallFrame(t, T);
    const c = camRoomAt(t, T), open = CASTER === 'c' ? .92 : openAt(t, T), reach = CASTER === 'c' ? reachC(t, T) : reachAt(t, T), EX = CASTER === 'c' ? RAC : RA;
    const swell = CASTER === 'c' ? .16 + .84 * sine((t - T.open[0]) / 1.6) : 1;   // (c) the door stands ajar from the start and never moves; the sun comes out of a cloud: the light swells over 1.6 s
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, VW, VH); gl.disable(gl.BLEND); gl.useProgram(PR.p);
    const u1 = (n, v) => gl.uniform1f(PR.u(n), v), u3 = (n, v) => gl.uniform3f(PR.u(n), v[0], v[1], v[2]);
    gl.uniform4f(PR.u('uRect'), 0, 0, 1, 1); gl.uniform2f(PR.u('uRes'), VW, VH); u3('uO', c.O); u1('uYaw', c.yaw); u1('uPitch', c.pitch); u1('uF', c.F);
    u1('uXL', RM.XL); u1('uXR', RM.XR); u1('uZB', RM.ZB); u1('uYC', RM.YC); u1('uT', t); u1('uOpen', open); u1('uReach', reach); u1('uLeaf', CASTER === 'c' ? 1.35 : open * 1.3);
    u1('uSunI', EX.sunI * swell); u1('uHaze', EX.haze); u1('uGain', EX.gain); u1('uSwell', swell); u1('uVig', .5); u1('uState', 0); u1('uBreath', 0); u1('uShoulder', 0); u1('uZc', RM.zc); u1('uOcc', .08); u1('uSpill', 1); u1('uSky', 0);
    gl.uniform4f(PR.u('uDoor'), RM.door[0], RM.door[1], RM.door[2], 0); gl.uniform4f(PR.u('uSlit'), ...RM.slit); gl.uniform4f(PR.u('uNiche'), ...RM.niche); u3('uSun', RM.sun); u1('uLW', 0);
    gl.uniform4f(PR.u('uWin'), 0, 0, 0, 0); u3('uDc', [(RM.door[0] + RM.door[1]) / 2, .95, RM.ZB]); u3('uDn', [0, 0, -1]); u3('uB0', RM.b0); u3('uB1', RM.b1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none'; o.drawImage(glc, 0, 0); o.restore();
    const id = g => g.setTransform(1, 0, 0, 1, 0, 0);
    // dust in the light only (fixed motes drifting; a constant count), soft by their distance
    o.save(); id(o); o.globalCompositeOperation = 'lighter';
    for (const [a, b, cc, ph, br] of MOTES_R) { const P = [lerp(-1.8, 1.2, a) + .05 * Math.sin(t * .31 + ph), lerp(.05, 1.9, b) + .04 * Math.sin(t * .23 + ph * 1.7), lerp(1.4, 3.55, cc)];
      const k = doorLightJS(P, open, reach); if (k <= .01) continue; const q = projC(c, P); if (q[2] <= 0) continue; const df = 1.3 + Math.abs(q[2] - 300) * .004, al = .22 * br * k;
      const gr = o.createRadialGradient(q[0], q[1], 0, q[0], q[1], df * 2.2); gr.addColorStop(0, `rgba(255,232,186,${al})`); gr.addColorStop(1, 'rgba(255,232,186,0)'); o.fillStyle = gr; o.fillRect(q[0] - df * 2.2, q[1] - df * 2.2, df * 4.4, df * 4.4); }
    o.restore();
    if (CASTER === 'c') { herC(t, T, c, open, swell, reach);
      { const gd = o.createLinearGradient(0, 1150, 0, VH); gd.addColorStop(0, 'rgb(255,255,255)'); gd.addColorStop(.45, 'rgb(196,192,188)'); gd.addColorStop(1, 'rgb(150,146,142)'); o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'multiply'; o.fillStyle = gd; o.fillRect(0, 1150, VW, VH - 1150); o.restore(); }   // (c6) the caption zone kept darker than the lit floor above it
      // the end: she reaches the bright doorway and its light fills the frame — the bridge to the next scene's bright village (Lk 7)
      const ke = ss(T.room[1] - .8, T.room[1] - .03, t); if (ke > 0) { const q = projC(c, [(RM.door[0] + RM.door[1]) / 2, 1.0, RM.ZB]), rr = lerp(260, 2100, sine(ke)), gr = o.createRadialGradient(q[0], q[1], 0, q[0], q[1], rr);
        gr.addColorStop(0, `rgba(255,244,222,${.95 * ke})`); gr.addColorStop(.55, `rgba(255,236,205,${.75 * ke})`); gr.addColorStop(1, `rgba(255,230,196,${.35 * ke * ke})`);
        o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'screen'; o.fillStyle = gr; o.fillRect(0, 0, VW, VH); o.restore(); } }
    bloom(o, .3, 'brightness(.5) contrast(2.8)'); grain(o, .1);
    return { c, open, reach };
  }
  const RA = { sunI: 2.0, haze: .05, gain: 1.75 }, RAC = { sunI: 2.5, haze: .1, gain: 2.65 };   // RAC: (c) — a dark room, lifted by the door's light and its bounce (mean ≥ 60)
  // ---- caster c, round c6 (2026-12-03; fix of c4, same 2D backlit-silhouette technique — rule fix-round-no-technique-switch):
  //   the door shot all through. She is a dark silhouette with a thin rim of the door's light, drawn flat (filled hulls and capsules,
  //   no shading) from a small jointed skeleton set in the room's metres and projected through the room camera, so her feet, her
  //   shadow and the jar sit on the room's own floor. Beats (scene seconds, r0 = 0; p2 = 2.2, p3 = 5.5):
  //   0–1.95 huddled on her mat in the dark beyond the light, knees drawn up, arms round her shins, head bowed onto her knees, the
  //     veil over head and back; she breathes. The sun comes out (0.3–1.9) and the light runs along the floor to her (≈2.0).
  //   1.95–2.5 she lifts her head; 2.35–2.85 her right hand goes to the jar; 2.85–4.15 she rises with it in one movement
  //     (lean over the feet, hips up, stand; the jar hangs from her hand in front of her, upright).
  //   4.1– she walks: a short left-turning arc (her steps turn her from profile to her back), then straight out through the
  //     middle of the bright doorway and 2–3 steps into the yard, the jar at her right side; her shadow lies from her feet toward
  //     the lens. The last 0.8 s the doorway's light fills the frame.
  //   Sun (c): az −12°, el 24° — the light runs from the door almost straight toward the lens. Camera: low and close at her side
  //   (lens .5 m), a slow crane up and back onto the door's axis during the rise, nearly still while she walks (planted feet hold).
  const reachC = (t, T) => .6 + 1.0 * clamp((t - T.room[0] - .3) / 1.7) + 5.4 * ss(T.room[0] + 1.8, T.room[0] + 3.0, t);
  const v3 = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], lerp: (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)] };
  v3.len = a => Math.hypot(a[0], a[1], a[2]); v3.nrm = a => v3.mul(a, 1 / (v3.len(a) || 1));
  function ik3(A, B, l1, l2, pole) { let d = v3.sub(B, A), L = v3.len(d); const mx = (l1 + l2) * .998; if (L > mx) { d = v3.mul(d, mx / L); L = mx; }
    const u = v3.mul(d, 1 / L), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), p = v3.nrm(v3.sub(pole, v3.mul(u, v3.dot(pole, u))));
    return { E: v3.add(v3.add(A, u, a), p, h), W: v3.add(A, d) }; }
  // monotone cubic through keys [[t, v], …] (no overshoot; zero slope at the ends and wherever the motion turns back)
  function mono(keys, x) { const n = keys.length; if (x <= keys[0][0]) return keys[0][1]; if (x >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (x > keys[i + 1][0]) i++;
    const d = k => (keys[k + 1][1] - keys[k][1]) / (keys[k + 1][0] - keys[k][0]), m = k => { if (k <= 0 || k >= n - 1) return 0; const a = d(k - 1), b = d(k); return a * b <= 0 ? 0 : 2 / (1 / a + 1 / b); };
    const [a, va] = keys[i], [b, vb] = keys[i + 1], h = b - a, u = (x - a) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * va + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * vb + (u3 - u2) * h * m(i + 1); }
  const mono3 = (keys, x) => [0, 1, 2].map(j => mono(keys.map(q => [q[0], q[1][j]]), x));
  const C6 = { seat: [-1.82, 0, 1.85], rho: .4, L: .55, thigh: .42, shin: .40, torso: .43, up1: .29, fore: .26, jarS: .8, w0: 4.15, V: 1.14, acc: .7 };
  C6.S0 = [C6.seat[0] + .2, 0, C6.seat[2]]; C6.lift = [.02 + C6.L, .02];   // the right foot (j 1) steps first
  const ARC6 = C6.rho * Math.PI / 2, UP = [0, 1, 0];
  const fwdH = h => [Math.sin(h), 0, Math.cos(h)], rgtH = h => [Math.cos(h), 0, -Math.sin(h)];
  // her path from where she stands up: a quarter arc turning left (profile → back), then straight along x = −1.22 through the door
  function pathC6(s) { s = Math.max(0, s); if (s <= ARC6) { const th = s / C6.rho; return { p: [C6.S0[0] + C6.rho * Math.sin(th), 0, C6.S0[2] + C6.rho - C6.rho * Math.cos(th)], h: Math.PI / 2 - th }; }
    return { p: [C6.S0[0] + C6.rho, 0, C6.S0[2] + C6.rho + (s - ARC6)], h: 0 }; }
  const walkS6 = tt => { const u = (tt - C6.w0) / C6.acc; if (u <= 0) return 0; return u < 1 ? C6.V * C6.acc * (u * u * u - u * u * u * u / 2) : C6.V * C6.acc * .5 + C6.V * (tt - C6.w0 - C6.acc); };
  const plant6 = (j, m) => { const P = pathC6(C6.lift[j] + 2 * C6.L * m + 1.2 * C6.L); return { p: v3.add(P.p, rgtH(P.h), j ? .09 : -.09), h: P.h }; };
  function foot6(j, s, init) { const L = C6.L, lift = C6.lift[j], sw = .8 * L; if (s <= lift) return { p: init.p, h: init.h, lift: 0, st: -1 };
    const m = Math.floor((s - lift) / (2 * L)), q = s - lift - m * 2 * L, A = m > 0 ? plant6(j, m - 1) : init, B = plant6(j, m);
    if (q < sw) { const k = q / sw, e = sine(k); return { p: v3.lerp(A.p, B.p, e), h: lerp(A.h, B.h, e), lift: Math.sin(Math.PI * k), st: 0 }; }
    return { p: B.p, h: B.h, lift: 0, st: m + 1 }; }
  function poseC6(t, T) { const tt = t - T.room[0], s = walkS6(tt), P = pathC6(s), h = P.h, f = fwdH(h), r = rgtH(h), seat = C6.seat, f0 = [1, 0, 0], r0 = [0, 0, -1];
    const L6 = (p, a, b, c) => v3.add(v3.add(v3.add(p, f0, a), UP, b), r0, c);   // seat-local (forward, up, right) → world
    const wk = ss(C6.w0, C6.w0 + C6.acc, tt), sm = C6.lift[1] + 1.2 * C6.L;   // walking weight; s at the right foot's first mid-stance
    const breath = .02 * Math.sin(TAU * tt / 2.7) * (1 - ss(1.9, 2.4, tt));
    const pf = mono([[0, 0], [2.85, 0], [3.45, .11], [4.15, .2]], tt), py = mono([[0, .14], [2.85, .14], [3.45, .44], [4.15, .87]], tt);
    const lam = mono([[0, .4], [1.95, .4], [2.5, .3], [2.85, .55], [3.45, .8], [4.15, .07]], tt) + breath + .03 * wk;
    const gam = mono([[0, .98], [1.95, .98], [2.5, .25], [2.85, .5], [3.45, .32], [4.15, .1]], tt);
    const af = mono([[0, .4], [2.6, .4], [3.1, .19], [4.15, .2]], tt), fl = .025 * Math.sin(Math.PI * clamp((tt - 2.6) / .5));
    // pelvis: the rise's offset plus the path's travel; the walk's bob (highest at mid-stance) and a little sway onto the stance foot
    const bob = wk * .026 * (.5 - .5 * Math.cos(TAU * (s - sm) / C6.L)), sway = wk * .012 * Math.cos(Math.PI * (s - sm) / C6.L);
    const pel = v3.add(v3.add(v3.add(L6(seat, pf, 0, 0), v3.sub(P.p, C6.S0)), UP, py - bob), r, sway);
    const sd = v3.add(v3.mul(UP, Math.cos(lam)), f, Math.sin(lam)), fsp = v3.sub(v3.mul(f, Math.cos(lam)), v3.mul(UP, Math.sin(lam)));
    const Sc = v3.add(pel, sd, C6.torso), hdA = lam + gam, hu = v3.add(v3.mul(UP, Math.cos(hdA)), f, Math.sin(hdA)), hf = v3.sub(v3.mul(f, Math.cos(hdA)), v3.mul(UP, Math.sin(hdA)));
    const Hc = v3.add(v3.add(Sc, sd, .03), hu, .13);
    // feet: seat-local before the walk, then planted along the path (the planted foot never moves)
    const init = j => ({ p: L6(seat, af, 0, j ? .09 : -.09), h: Math.PI / 2 });
    const feet = [0, 1].map(j => { const F = s > 0 ? foot6(j, s, { p: L6(seat, .2, 0, j ? .09 : -.09), h: Math.PI / 2 }) : { ...init(j), lift: 0, st: -1 };
      const A = v3.add(F.p, UP, .065 + .07 * F.lift + (s > 0 ? 0 : fl)), ff = fwdH(F.h); return { A, ff, lift: F.lift, st: F.st, g: F.p }; });
    const legs = feet.map((F, j) => { const Hj = v3.add(pel, r, j ? .09 : -.09), q = ik3(Hj, F.A, C6.thigh, C6.shin, v3.add(f, UP, .5)); return { H: Hj, K: q.E, A: q.W, ff: F.ff, lift: F.lift }; });
    const ShL = v3.add(v3.add(Sc, r, -.17), sd, -.02), ShR = v3.add(v3.add(Sc, r, .17), sd, -.02);
    // the jar: on the floor in front of her right foot, then hanging from her right hand (upright); in front of her while she rises,
    // at her right side once she walks (so it always stays clear of her body on screen)
    const jarFloor = L6(seat, .66, .164, .14), carry = ss(0, .6, s);
    const wRseat = mono3([[0, [.37, .3, .045]], [2.35, [.37, .3, .045]], [2.85, [.66, .44, .14]], [3.45, [.6, .58, .16]], [4.15, [.5, .86, .15]]], tt);
    const wRwalk = v3.add(v3.add(v3.add([pel[0], 0, pel[2]], f, lerp(.3, .05, carry)), UP, lerp(.86, .76, carry) - bob), r, lerp(.15, .35, carry));
    const wR = s > 0 ? wRwalk : L6(seat, wRseat[0] + pf * 0, wRseat[1], wRseat[2]);
    const swing = wk * .24 * Math.cos(Math.PI * (s - (C6.lift[1] + .8 * C6.L)) / C6.L);
    const wLseat = mono3([[0, [.37, .3, -.045]], [2.4, [.37, .3, -.045]], [2.85, [.02, .05, -.25]], [3.45, [.3, .42, -.12]], [4.15, [.24, .78, -.2]]], tt);
    const wLwalk = v3.add(v3.add(ShL, v3.add(v3.mul(UP, -Math.cos(swing)), f, Math.sin(swing)), .54), r, -.02);
    const wL = s > 0 ? v3.lerp(v3.add(v3.add(v3.add([pel[0], 0, pel[2]], f, .04), UP, .78), r, -.2), wLwalk, ss(0, .4, s)) : L6(seat, wLseat[0], wLseat[1], wLseat[2]);
    const out6 = 1 - .75 * ss(2.35, 2.85, tt), arm = (S, W, side) => { const q = ik3(S, W, C6.up1, C6.fore, v3.add(v3.add(v3.mul(r, side * out6), f, -.35 - .65 * (1 - out6)), UP, -.4)); return { S, E: q.E, W: q.W }; };   // elbows out while she hugs her knees, then back (hanging arms stay close)
    const aR = arm(ShR, wR, 1), aL = arm(ShL, wL, -1);
    const jk = ss(2.8, 2.9, tt), jar = v3.lerp(jarFloor, v3.add(aR.W, UP, -.276), jk);
    return { tt, s, h, f, r, pel, sd, fsp, Sc, Hc, hu, hf, legs, feet, aR, aL, jar, ShL, ShR, lam, wk, drape: mono([[0, .85], [2.5, .85], [4.15, .5]], tt) }; }
  // the silhouette's parts (3D), drawn through a projector pj(P) → [x, y, px per metre]: capsules, convex hulls, the jar
  const ring = (c, a, b, ra, rb, n = 14) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU; return v3.add(v3.add(c, a, ra * Math.cos(q)), b, rb * Math.sin(q)); });
  function partsC6(J) { const { pel, sd, fsp, f, r, Sc, Hc, hu, hf, legs, aR, aL } = J, caps = [], hulls = [];
    for (const l of legs) { caps.push([l.H, l.K, .075, .058], [l.K, l.A, .054, .04]);
      const heel = v3.add(v3.add(l.A, l.ff, -.045), UP, -.03 + .03 * l.lift), toe = v3.add(v3.add(l.A, l.ff, .15), UP, -.05 + .015 * l.lift); caps.push([heel, toe, .034, .022]); }
    for (const a of [aR, aL]) { const d = v3.nrm(v3.sub(a.W, a.E)); caps.push([a.S, a.E, .056, .046], [a.E, a.W, .043, .032], [a.W, v3.add(a.W, d, .085), .03, .02]); }
    caps.push([Sc, v3.add(Hc, hu, -.06), .052, .046]);
    // robe: hips (and their seat on the floor), knees, the hem round each ankle
    const robe = [...ring(v3.add(pel, sd, .1), r, f, .165, .12), ...ring(v3.add(pel, sd, -.02), r, f, .175, .13), ...(pel[1] < .25 ? ring([pel[0], 0, pel[2]], r, f, .16, .12) : [])];
    for (const l of legs) robe.push(...ring(l.K, r, f, .075, .075, 10), ...ring(v3.add(l.A, UP, .06), r, f, .095, .1, 12));
    hulls.push(robe);
    hulls.push([...ring(v3.add(pel, sd, .05), r, fsp, .145, .105), ...ring(v3.add(pel, sd, .16), r, fsp, .135, .1), ...ring(v3.add(pel, sd, .32), r, fsp, .16, .11), ...ring(Sc, r, fsp, .19, .09)]);   // torso
    const head = []; for (let i = 0; i <= 10; i++) { const b = -.96 + 1.92 * i / 10, k = Math.sqrt(1 - b * b); head.push(...ring(v3.add(Hc, hu, .1 * b), r, hf, .066 * k, .076 * k, 20)); }
    head.push(v3.add(v3.add(Hc, hf, .094), hu, -.005), v3.add(v3.add(Hc, hf, .06), hu, -.085), v3.add(v3.add(Hc, hf, .015), hu, -.095)); hulls.push(head);   // brow, nose, chin
    const vc = v3.add(v3.add(Hc, hf, -.035), hu, .016), veil = []; for (let i = 0; i <= 8; i++) { const b = -.5 + 1.47 * i / 8, k = Math.sqrt(Math.max(0, 1 - b * b)); veil.push(...ring(v3.add(vc, hu, .11 * b), r, hf, .102 * k, .102 * k, 20)); }
    veil.push(v3.add(v3.add(Hc, r, .112), hu, -.075), v3.add(v3.add(Hc, r, -.112), hu, -.075));
    const back = v3.mul(fsp, -1); for (const sgn of [1, -1]) veil.push(v3.add(v3.add(v3.add(Sc, back, .085), r, .215 * sgn), sd, .03), v3.add(v3.add(v3.add(v3.add(pel, sd, C6.torso * (1 - J.drape)), back, .13), r, .2 * sgn), UP, 0));
    hulls.push(veil);
    return { caps, hulls }; }
  const jarRings = (c, k) => { const R = (y, rr) => ring(v3.add(c, UP, y * k), [1, 0, 0], [0, 0, 1], rr * k, rr * k, 12); return [[...R(-.205, .07), ...R(-.1, .124), ...R(0, .138), ...R(.1, .12), ...R(.158, .07)], [...R(.16, .041), ...R(.288, .06)]]; };
  function drawC6(g, J, pj, shadow) { const { caps, hulls } = partsC6(J), poly = Q => { const Hh = hull(Q); if (Hh.length < 3) return; g.beginPath(); Hh.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); const k = Q.reduce((a, q) => a + q[2], 0) / Q.length; g.lineJoin = "round"; g.lineWidth = .036 * k; g.strokeStyle = g.fillStyle; g.stroke(); };
    for (const [A, B, ra, rb] of caps) { const a = pj(A), b = pj(B); if (a[2] <= 0 || b[2] <= 0) continue; limb(g, a[0], a[1], ra * a[2], b[0], b[1], rb * b[2]); }
    for (const Q of hulls) poly(Q.map(pj));
    if (shadow) for (const Q of jarRings(J.jar, C6.jarS)) poly(Q.map(pj));
    else { const q = pj(J.jar); g.save(); g.translate(q[0], q[1]); g.scale(q[2] * C6.jarS, -q[2] * C6.jarS); jarShape(g, [0, 0], J.jarTilt || 0); g.restore(); } }   // the jar never turns on screen: always round
  function camC6(t, T) { const tt = t - T.room[0];
    const O = mono3([[0, [-1.6, .5, -.42]], [2.2, [-1.59, .51, -.3]], [4.8, [-1.27, 1.02, -.5]], [7.9, [-1.25, 1.0, -.42]]], tt), tg = mono3([[0, [-1.58, .36, 1.85]], [2.2, [-1.57, .37, 1.85]], [4.8, [-1.22, .3, 3.6]], [7.9, [-1.22, .31, 3.6]]], tt);
    const dx = tg[0] - O[0], dy = tg[1] - O[1], dz = tg[2] - O[2]; return { O, yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), F: 1150, shot: 1 }; }
  const MAT6 = (() => { const c = v3.add(C6.seat, [1, 0, 0], .2); return [[-.55, -.33], [.62, -.33], [.62, .33], [-.55, .33]].map(([a, b]) => [c[0] + a, .004, c[2] - b]); })();
  const depC = (c, P) => { const vx = P[0] - c.O[0], vy = P[1] - c.O[1], vz = P[2] - c.O[2], z1 = vx * Math.sin(c.yaw) + vz * Math.cos(c.yaw); return vy * Math.sin(c.pitch) + z1 * Math.cos(c.pitch); };
  const nearClip = (Q, c, zn = .35) => { const out = []; for (let i = 0; i < Q.length; i++) { const A = Q[i], B = Q[(i + 1) % Q.length], da = depC(c, A) - zn, db = depC(c, B) - zn; if (da >= 0) out.push(A); if ((da >= 0) !== (db >= 0)) out.push(v3.lerp(A, B, da / (da - db))); } return out; };   // floor polygons cut at the lens
  function herC(t, T, c, open, swell = 1, reach = 9, J0 = null, noMat = false, drawF = drawC6) { const J = J0 || poseC6(t, T), pj = P => projC(c, P), sun = RM.sun, kS = 1 / -sun[1], zF = drawF === drawC8 ? RM.ZB + sun[2] * RM.door[2] * kS - .05 : -1e9, pjS = P => { let Fp = [P[0] + sun[0] * P[1] * kS, 0, P[2] + sun[2] * P[1] * kS]; if (Fp[2] < zF) Fp = v3.lerp([P[0], 0, P[2]], Fp, clamp((P[2] - zF) / Math.max(1e-6, P[2] - Fp[2])));   /* (c8) the shadow stops at the light's far edge (beyond it there is no light to cast it): nothing folds back into the wedge */ const d1 = depC(c, Fp); if (d1 < .35) { const G0 = [P[0], 0, P[2]], d0 = depC(c, G0); Fp = v3.lerp(G0, Fp, clamp((d0 - .35) / Math.max(1e-6, d0 - d1))); } return projC(c, Fp); };
    const d = RM.door, xf = lerp(d[1], d[0], open), lit = swell, Pq = P => { const q = pj(P); return [q[0], q[1]]; };
    const doorQ = [[d[0], 0], [d[1], 0], [d[1], d[2]], [d[0], d[2]]].map(([x, y]) => Pq([x, y, RM.ZB]));
    const pathPoly = (g, Q) => { g.beginPath(); Q.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
    // the mat (straw, a little lighter than the floor where the light lies on it)
    if (!noMat) { o.save(); o.setTransform(1, 0, 0, 1, 0, 0); pathPoly(o, MAT6.map(Pq)); o.globalCompositeOperation = 'multiply'; o.fillStyle = 'rgb(186,168,140)'; o.filter = 'blur(1.5px)'; o.fill();
    o.globalCompositeOperation = 'source-over'; o.globalAlpha = .05 + .04 * lit; o.fillStyle = 'rgb(140,118,84)'; o.fill(); o.restore(); }
    // contact shade under her and under the jar (always; it comes from her, not from the sun)
    { const gp = [J.pel[0], 0, J.pel[2]], sit = 1 - ss(2.9, 3.6, J.tt), cg = v3.add(gp, J.f, .14 * sit + .02), Q = ring(cg, J.f, J.r, .2 + .3 * sit, .16 + .12 * sit, 18).map(Pq), Qj = ring([J.jar[0], 0, J.jar[2]], [1, 0, 0], [0, 0, 1], .13, .13, 12).map(Pq);
      o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'multiply'; o.filter = 'blur(7px)'; o.fillStyle = 'rgba(70,60,50,.55)'; pathPoly(o, Q); o.fill(); o.globalAlpha = 1 - ss(2.85, 3.3, J.tt); pathPoly(o, Qj); o.fill(); o.restore(); }
    // her shadow: the figure pressed down along the sun onto the floor, kept only where the door's light lies (the wedge, cut by its
    // front as it runs out, so the shadow grows with the light and never pops) and in the doorway (the yard beyond)
    if (lit > 0) { const zc = RM.ZB + RM.sun[2] * reach, P4 = [[xf, 0], [d[1], 0], [d[1], d[2]], [xf, d[2]]].map(([x, hh]) => [x + sun[0] * hh * kS, RM.ZB + sun[2] * hh * kS]), cl = [];
      for (let i = 0; i < 4; i++) { const A = P4[i], B = P4[(i + 1) % 4], ia = A[1] >= zc, ib = B[1] >= zc; if (ia) cl.push(A); if (ia !== ib) { const q = (zc - A[1]) / (B[1] - A[1]); cl.push([lerp(A[0], B[0], q), zc]); } }
      tcx.setTransform(1, 0, 0, 1, 0, 0); tcx.globalCompositeOperation = 'source-over'; tcx.clearRect(0, 0, VW, VH); tcx.fillStyle = 'rgb(52,40,31)'; drawF(tcx, J, pjS, true);
      o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.beginPath(); const cn = nearClip(cl.map(([x, z]) => [x, 0, z]), c); if (cn.length > 2) cn.map(Pq).forEach((q, i) => i ? o.lineTo(q[0], q[1]) : o.moveTo(q[0], q[1])); o.closePath();
      doorQ.forEach((q, i) => i ? o.lineTo(q[0], q[1]) : o.moveTo(q[0], q[1])); o.closePath(); o.clip('nonzero');
      o.globalCompositeOperation = 'multiply'; o.filter = 'blur(1.6px)'; o.globalAlpha = .92 * lit; o.drawImage(tC, 0, 0); o.restore(); }
    // her body: dark, the floor's bounce lifting the lower part a little; a thin warm rim from the doorway behind her
    const kl = Math.max(...[.3, .7, 1.1].map(y => doorLightJS([J.pel[0], y, J.pel[2]], open, reach))), rimA = (.42 + .58 * kl) * (.45 + .55 * lit);
    const top = pj(v3.add(J.Hc, UP, .15))[1], bot = pj([J.pel[0], 0, J.pel[2]])[1], sg = ta.createLinearGradient(0, top, 0, bot);
    sg.addColorStop(0, `rgb(${lerp(22, 36, lit) | 0},${lerp(17, 28, lit) | 0},${lerp(14, 22, lit) | 0})`); sg.addColorStop(.6, `rgb(${lerp(17, 26, lit) | 0},${lerp(13, 20, lit) | 0},${lerp(11, 16, lit) | 0})`); sg.addColorStop(1, 'rgb(15,12,10)');
    ta.setTransform(1, 0, 0, 1, 0, 0); ta.clearRect(0, 0, VW, VH); ta.fillStyle = sg; drawF(ta, J, pj, false);
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0);
    if (J.pel[2] > RM.ZB - .35) { const yl = (x) => lerp(doorQ[0][1], doorQ[1][1], (x - doorQ[0][0]) / (doorQ[1][0] - doorQ[0][0])); o.beginPath();   // past the door plane only the doorway shows her
      doorQ.forEach((q, i) => i ? o.lineTo(q[0], q[1]) : o.moveTo(q[0], q[1])); o.closePath(); o.moveTo(-50, yl(-50)); o.lineTo(-50, VH + 50); o.lineTo(VW + 50, VH + 50); o.lineTo(VW + 50, yl(VW + 50)); o.closePath(); o.clip('nonzero'); }
    o.filter = 'blur(.7px)'; o.drawImage(tA, 0, 0); o.filter = 'none';
    tb.setTransform(1, 0, 0, 1, 0, 0); tb.globalCompositeOperation = 'source-over'; tb.clearRect(0, 0, VW, VH); tb.drawImage(tA, 0, 0); tb.globalCompositeOperation = 'source-in'; tb.fillStyle = 'rgb(255,222,178)'; tb.fillRect(0, 0, VW, VH);
    tb.globalCompositeOperation = 'destination-out'; for (const [dx, dy] of [[0, 2.2], [1.7, 1.1], [-1.7, 1.1]]) tb.drawImage(tA, dx, dy); tb.globalCompositeOperation = 'source-over';
    o.globalCompositeOperation = 'lighter'; o.filter = 'blur(.8px)'; o.globalAlpha = rimA * .75; o.drawImage(tB, 0, 0); o.restore();
    return { J }; }
  // ---- caster d, round c7 (2026-12-03; 관리자 "장모방 그대로 해봐" — director's approach 1 「빈 자리, 그리고 물동이」 rebuilt on c6's room
  //   and c6's figure; same techniques: the ray-cast room, the bed in the same shader, her as c6's flat silhouette). Three shots
  //   (scene seconds, r0 = 0, p2 ≈ 2.2, p3 ≈ 5.5; cuts from cutsD):
  //   A 0 → p2 + .75   a high three-quarter view: the low wooden bed in the middle, the door ajar at the upper left; a cloudy moment —
  //     only the doorway's soft light. She lies on her side, her back to us, under a striped wool blanket, the madder veil over her
  //     head and shoulder, one hand out on the blanket; her shoulder rises and falls. On p2 the sun comes out: the door's light runs
  //     across the floor as a wedge and climbs onto the bed. A slow push in.
  //   B → p3 − .8      cut in (closer, higher, from further round): the same bed in the same light — empty. The blanket thrown back
  //     toward the foot, her shape pressed into the sheet, the bolster dented where her head lay, the sandals gone. Slow push in.
  //   C → end          c6's view down the door's axis: she walks away from us into the doorway's light, the water jar on her right
  //     hip (the arm bent round it), the empty bed at the right; planted feet, her shadow from her feet. The last .8 s the light
  //     fills the frame (the bridge to the next scene).
  //   Why a cut and not a change inside one shot: a lying body that becomes an empty bed in view reads as magic however it is
  //   hidden (a melt, or a white flash doing the same job). A cut-in on the light's arrival is the plain film ellipsis — we saw
  //   her lie there; the light came; she is up.
  //   c8 (2026-12-04, 관리자 #118 "누워 있는 모습은 빼고, 침대만 보여 주다가 걸어가는 장면으로"): shot A (the lying woman) is gone — two shots,
  //   B (0 → p3 − .8, ≈4.7 s) then C. B now opens the scene and carries the light's arrival itself: a dim cloudy room, a very slow push
  //   in, dust drifting in the doorway's light, the thrown-back blanket slipping a little toward the foot; the sun comes out from ≈2.3 s
  //   and the door's wedge runs over the floor and onto the bolster and the sheet by ≈4.0–4.3 s (「…장모가 일어나」), held to the cut
  //   (light comes — she is up). The sheet keeps no trace of her body. The two shots stay far apart (B high and close, C on the door's axis).
  //   C's sun is cheated onto the door's axis (az 6°, el 36°; B keeps az 42°, el 32°): she walks inside the door's light from the first frame,
  //   her shadow from her feet straight back toward the lens; the bed beside her is then in the doorway's soft light only (wood, stripes).
  //   c9 (2026-12-04, 관리자 #121 "장모는 이전 버전의 걸어가는 부분 그대로 쓰자"): B as c8; C back to c7 exactly — c7 lens (SHD.C), c7 sun (az 42°, el 32°,
  //   the same as B), c6/c7 silhouette (drawC6), c7 shadow (no fold clamp), c7 bed (uSheet7: her shape pressed into the sheet, uSlip 0),
  //   c7 dust (MOTES_R), uSky .04, uBreath as c7. c8's C changes (SUN_C, SHD.C8, drawC8) are kept below unused, for comparison.
  //   Only the end white stays c8 (even to the bottom edge; c7 left the lower 40 % a brown band).
  const RAD = { sunI: 2.5, haze: .1, gain: 2.65 };
  const cutsD = T => ({ b: T.room[0], c: T.p3 - .8 });
  const SUN_C = (() => { const a = 6 * Math.PI / 180, e = 36 * Math.PI / 180; return [Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e)]; })();
  // per shot: lens from → to, target from → to (metres); linear (a steady slow push; the cut carries the change)
  const SHD = { B: [[.53, 1.79, .07], [.38, 1.62, .45], [.17, .3, 2.08], [.13, .3, 2.12]],
    C: [[-1.25, 1.0, -.45], [-1.25, 1.0, -.2], [-1.22, .31, 3.6], [-1.22, .31, 3.6]],   // (c9 = c7) on the door's axis
    C8: [[-.98, 1.15, -.92], [-.98, 1.15, -.67], [-.63, .31, 3.6], [-.63, .31, 3.6]] };   // (c8, unused in c9) turned 5° right of c7: the door left of centre, the bed's length and its striped blanket in frame
  function camD(t, T) { const k = cutsD(T), [nm, a, b] = t < k.c ? ['B', T.room[0], k.c] : ['C', k.c, T.room[1]], S = SHD[nm], u = clamp((t - a) / (b - a));
    const O = v3.lerp(S[0], S[1], u), tg = v3.lerp(S[2], S[3], u), dx = tg[0] - O[0], dy = tg[1] - O[1], dz = tg[2] - O[2];
    return { O, yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), F: 1150, shot: nm }; }
  // her walk (shot C): straight along x = C7.x toward the door at a steady pace, begun 1 s before the cut (so the cut lands mid-stride);
  // the feet planted as c6's (a planted foot never moves), the right foot first
  const C7 = { x: -1.22, z0: .8, V: .95, L: .55, pre: 1.0 };
  const path7 = s => [C7.x, 0, C7.z0 + Math.max(0, s)], lift7 = [.02 + C7.L, .02];
  const plant7 = (j, m) => v3.add(path7(lift7[j] + 2 * C7.L * m + 1.2 * C7.L), [1, 0, 0], j ? .09 : -.09);
  function foot7(j, s) { const L = C7.L, lift = lift7[j], sw = .8 * L, init = v3.add(path7(0), [1, 0, 0], j ? .09 : -.09); if (s <= lift) return { p: init, lift: 0, st: -1 };
    const m = Math.floor((s - lift) / (2 * L)), q = s - lift - m * 2 * L, A = m > 0 ? plant7(j, m - 1) : init, B = plant7(j, m);
    if (q < sw) { const k = q / sw; return { p: v3.lerp(A, B, sine(k)), lift: Math.sin(Math.PI * k), st: 0 }; }
    return { p: B, lift: 0, st: m + 1 }; }
  function poseC7(t, T) { const tt = t - T.room[0], s = Math.max(0, t - (cutsD(T).c - C7.pre)) * C7.V, f = [0, 0, 1], r = [1, 0, 0];
    const sm = lift7[1] + 1.2 * C7.L, bob = .026 * (.5 - .5 * Math.cos(TAU * (s - sm) / C7.L)), sway = .012 * Math.cos(Math.PI * (s - sm) / C7.L);
    const pel = v3.add(v3.add(path7(s), UP, .87 - bob), r, sway), lam = .1, gam = .1;
    const sd = v3.add(v3.mul(UP, Math.cos(lam)), f, Math.sin(lam)), fsp = v3.sub(v3.mul(f, Math.cos(lam)), v3.mul(UP, Math.sin(lam)));
    const Sc = v3.add(pel, sd, C6.torso), hdA = lam + gam, hu = v3.add(v3.mul(UP, Math.cos(hdA)), f, Math.sin(hdA)), hf = v3.sub(v3.mul(f, Math.cos(hdA)), v3.mul(UP, Math.sin(hdA)));
    const Hc = v3.add(v3.add(Sc, sd, .03), hu, .13);
    const feet = [0, 1].map(j => { const F = foot7(j, s); return { A: v3.add(F.p, UP, .065 + .07 * F.lift), ff: f, lift: F.lift, st: F.st, g: F.p }; });
    const legs = feet.map((F, j) => { const Hj = v3.add(pel, r, j ? .09 : -.09), q = ik3(Hj, F.A, C6.thigh, C6.shin, v3.add(f, UP, .5)); return { H: Hj, K: q.E, A: q.W, ff: F.ff, lift: F.lift }; });
    const ShL = v3.add(v3.add(Sc, r, -.17), sd, -.02), ShR = v3.add(v3.add(Sc, r, .17), sd, -.02);
    // the jar on her right hip, its top leaning out a little; the right arm bent round it (elbow out and back, the hand under its belly in front)
    const jar = v3.add(v3.add(v3.add(pel, r, .25), UP, .04 - .3 * bob), f, .02), wR = v3.add(v3.add(v3.add(jar, r, .05), f, .1), UP, -.07);
    const arm = (S, W, pole) => { const q = ik3(S, W, C6.up1, C6.fore, pole); return { S, E: q.E, W: q.W }; };
    const swing = .24 * Math.cos(Math.PI * (s - (lift7[1] + .8 * C7.L)) / C7.L), wL = v3.add(v3.add(ShL, v3.add(v3.mul(UP, -Math.cos(swing)), f, Math.sin(swing)), .54), r, -.02);
    const aR = arm(ShR, wR, v3.add(v3.add(r, f, -.6), UP, -.1)), aL = arm(ShL, wL, v3.add(v3.add(r, f, -.35), UP, -.4));
    return { tt, s, h: 0, f, r, pel, sd, fsp, Sc, Hc, hu, hf, legs, feet, aR, aL, jar, jarTilt: -.22, ShL, ShR, lam, wk: 1, drape: .5 }; }
  const feetC7 = (t, T) => { const c = camD(t, T), J = poseC7(t, T); return J.feet.map(F => ({ st: F.st, lift: +F.lift.toFixed(3), w: F.g.map(v => +v.toFixed(4)), q: projC(c, F.g).slice(0, 2).map(v => +v.toFixed(2)) })); };
  // c8 figure (shot C): c6's flat silhouette with a softer cut (관리자 #118 review: "두건·어깨가 직사각형 판자, 발이 검은 공") — the veil a round
  // dome over the head, the cloth straight down past the neck, then over rounded shoulders to a curved hem at mid-back; the robe's hem low
  // over the ankles with small feet under it; every hull drawn as a spline through its points (no straight-edged slabs)
  function partsC8(J) { const { pel, sd, fsp, f, r, Sc, Hc, hu, hf, legs, aR, aL } = J, caps = [], hulls = [], back = v3.mul(fsp, -1);
    for (const l of legs) { caps.push([l.H, l.K, .075, .058], [l.K, l.A, .05, .036]);
      const heel = v3.add(v3.add(l.A, l.ff, -.015), UP, -.045 + .02 * l.lift), toe = v3.add(v3.add(l.A, l.ff, .1), UP, -.056 + .012 * l.lift); caps.push([heel, toe, .02, .013]); }
    for (const a of [aR, aL]) { const d = v3.nrm(v3.sub(a.W, a.E)); caps.push([a.S, a.E, .05, .042], [a.E, a.W, .04, .03], [a.W, v3.add(a.W, d, .08), .027, .018]); }
    const robe = [...ring(v3.add(pel, sd, .1), r, f, .165, .12), ...ring(v3.add(pel, sd, -.02), r, f, .175, .13)];
    for (const l of legs) robe.push(...ring(l.K, r, f, .08, .08, 10), ...ring(v3.add(l.A, UP, -.012), r, f, .1, .1, 12));
    hulls.push(robe);
    hulls.push([...ring(v3.add(pel, sd, .05), r, fsp, .145, .105), ...ring(v3.add(pel, sd, .2), r, fsp, .14, .1), ...ring(v3.add(Sc, sd, -.07), r, fsp, .16, .1)]);   // torso (the veil makes the shoulders)
    const head = []; for (let i = 0; i <= 8; i++) { const b = -.35 + 1.3 * i / 8, k = Math.sqrt(Math.max(0, 1 - b * b)); head.push(...ring(v3.add(Hc, hu, .1 * b), r, hf, .094 * k, .1 * k, 18)); }
    head.push(...ring(v3.add(Hc, hu, -.07), r, hf, .102, .1, 14), ...ring(v3.add(Hc, hu, -.13), r, hf, .125, .11, 14), ...ring(v3.add(Sc, sd, .03), r, hf, .16, .11, 14));   // the veil flaring from the head down to the shoulders
    hulls.push(head);
    const mantle = [...ring(v3.add(v3.add(Sc, sd, .045), back, .03), r, back, .07, .04, 10)];
    for (const sg of [1, -1]) mantle.push(...ring(v3.add(v3.add(v3.add(Sc, r, .145 * sg), sd, -.045), back, .03), r, sd, .06, .06, 14));
    const hemC = v3.add(v3.add(pel, sd, C6.torso * .5), back, .1);
    for (let i = 0; i <= 8; i++) { const x = -1 + 2 * i / 8; mantle.push(v3.add(v3.add(hemC, r, .175 * x), sd, -.035 * (1 - x * x))); }
    hulls.push(mantle);
    return { caps, hulls }; }
  function drawC8(g, J, pj, shadow) { const { caps, hulls } = partsC8(J), poly = Q => { const Hh = hull(Q).filter((q, i, A) => { const n = A[(i + 1) % A.length]; return Math.hypot(n[0] - q[0], n[1] - q[1]) > 3; }); if (Hh.length < 3) return; g.beginPath(); spline(g, Hh); g.fill(); };
    for (const [A, B, ra, rb] of caps) { const a = pj(A), b = pj(B); if (a[2] <= 0 || b[2] <= 0) continue; limb(g, a[0], a[1], ra * a[2], b[0], b[1], rb * b[2]); }
    for (const Q of hulls) poly(Q.map(pj));
    if (shadow) for (const Q of jarRings(J.jar, C6.jarS)) poly(Q.map(pj));
    else { const q = pj(J.jar); g.save(); g.translate(q[0], q[1]); g.scale(q[2] * C6.jarS, -q[2] * C6.jarS); jarShape(g, [0, 0], J.jarTilt || 0); g.restore(); } }
  // dust (c8): more motes, drifting slowly down and sideways (each wraps round its own range, faded at the wrap: no pop)
  const MOTES_D = Array.from({ length: 150 }, (_, i) => { const r = rngOf(911 + i * 23); r(); return [r(), r(), r(), r() * TAU, .4 + .6 * r(), .6 + .8 * r()]; });
  // the end (c8): the doorway's light opens out from the door and then the whole frame goes evenly to warm white (the page fades its caption band with it)
  const endD = (t, T) => ss(T.room[1] - .8, T.room[1] - .03, t);
  function roomFrameD(t, T) { const c = camD(t, T), sh = c.shot, tt = t - T.room[0], open = .92, B = sh === 'B';
    RM.sun = RM.sunB;   // (c9) both shots in c7's sun (c8 cheated C's onto the door's axis: SUN_C, now unused); set per frame: pure in t
    // B: a cloudy room (the doorway's soft light only), the sun out from ≈2.3 s; its wedge runs from the door over the floor onto the bed by ≈4.2 s
    const swell = B ? .2 + .08 * ss(0, 2.4, tt) + .72 * sine((tt - 2.3) / 1.8) : 1, reach = B ? .15 + .55 * ss(0, 2.6, tt) + 2.4 * sine((tt - 2.4) / 1.9) : 9, sunUp = B ? ss(2.3, 4.0, tt) : 1;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, VW, VH); gl.disable(gl.BLEND); gl.useProgram(PR.p);
    const u1 = (n, v) => gl.uniform1f(PR.u(n), v), u3 = (n, v) => gl.uniform3f(PR.u(n), v[0], v[1], v[2]);
    gl.uniform4f(PR.u('uRect'), 0, 0, 1, 1); gl.uniform2f(PR.u('uRes'), VW, VH); u3('uO', c.O); u1('uYaw', c.yaw); u1('uPitch', c.pitch); u1('uF', c.F);
    u1('uXL', RM.XL); u1('uXR', RM.XR); u1('uZB', RM.ZB); u1('uYC', RM.YC); u1('uT', t); u1('uOpen', open); u1('uReach', reach); u1('uLeaf', 1.35);
    u1('uSunI', (B ? 1.6 : RAD.sunI) * swell); u1('uHaze', RAD.haze); u1('uGain', RAD.gain); u1('uSwell', B ? .25 + .75 * swell : 1); u1('uVig', .5); u1('uState', 1); u1('uBreath', B ? 0 : Math.sin(TAU * tt / 2.9)); u1('uShoulder', 0); u1('uZc', RM.zc);
    u1('uOcc', .1); u1('uSpill', B ? lerp(2.2, 1.4, sunUp) : 1.4); u1('uSky', B ? lerp(.12, .04, sunUp) : .04); u1('uSlip', B ? ss(.5, 4.3, tt) : 0); u1('uSheet7', B ? 0 : 1);   // (c9) C: c7's values   // the cloudy doorway's soft light keeps the bed readable before the sun
    gl.uniform4f(PR.u('uDoor'), RM.door[0], RM.door[1], RM.door[2], 0); gl.uniform4f(PR.u('uSlit'), ...RM.slit); gl.uniform4f(PR.u('uNiche'), ...RM.niche); u3('uSun', RM.sun); u1('uLW', 0);
    gl.uniform4f(PR.u('uWin'), 0, 0, 0, 0); u3('uDc', [(RM.door[0] + RM.door[1]) / 2, .95, RM.ZB]); u3('uDn', [0, 0, -1]); u3('uB0', RM.b0); u3('uB1', RM.b1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none'; o.drawImage(glc, 0, 0); o.restore();
    // dust: bright in the door's light; a few faint ones in the doorway's soft light before the sun (lit by it, near the door)
    const dc = [(RM.door[0] + RM.door[1]) / 2, 1.0, RM.ZB - .3];
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'lighter';
    if (!B) for (const [a, b, cc, ph, br] of MOTES_R) { const P = [lerp(-1.8, 1.4, a) + .05 * Math.sin(t * .31 + ph), lerp(.05, 1.9, b) + .04 * Math.sin(t * .23 + ph * 1.7), lerp(1.0, 3.55, cc)];   // (c9) C: c7's dust
      const k = doorLightJS(P, open, reach) * swell; if (k <= .01) continue; const q = projC(c, P); if (q[2] <= 0) continue; const df = 1.3 + Math.abs(q[2] - 300) * .004, al = .22 * br * k;
      const gr = o.createRadialGradient(q[0], q[1], 0, q[0], q[1], df * 2.2); gr.addColorStop(0, `rgba(255,232,186,${al})`); gr.addColorStop(1, 'rgba(255,232,186,0)'); o.fillStyle = gr; o.fillRect(q[0] - df * 2.2, q[1] - df * 2.2, df * 4.4, df * 4.4); }
    if (B) for (const [a, b, cc, ph, br, sp] of MOTES_D) { const fy = ((b - .011 * sp * t) % 1 + 1) % 1, fx = ((a + .006 * sp * t) % 1 + 1) % 1, wrap = Math.sin(Math.PI * fy) * Math.sin(Math.PI * fx);
      const P = [lerp(-1.8, 1.5, fx) + .04 * Math.sin(t * .31 * sp + ph), lerp(.15, 2.0, fy) + .03 * Math.sin(t * .23 + ph * 1.7), lerp(1.3, 3.55, cc) + .04 * Math.sin(t * .19 + ph * 2.3)];
      const dd = Math.hypot(P[0] - dc[0], P[1] - dc[1], P[2] - dc[2]), k = (doorLightJS(P, open, reach) * swell + (B ? .2 * (1 - sunUp) * Math.exp(-dd * dd / 1.3) : 0)) * Math.min(1, wrap * 2.5); if (k <= .01) continue;
      const q = projC(c, P); if (q[2] <= 0 || q[0] < -20 || q[0] > VW + 20 || q[1] < -20 || q[1] > VH + 20) continue; const df = 1.3 + Math.abs(q[2] - 300) * .004, al = .22 * br * k;
      const gr = o.createRadialGradient(q[0], q[1], 0, q[0], q[1], df * 2.2); gr.addColorStop(0, `rgba(255,232,186,${al})`); gr.addColorStop(1, 'rgba(255,232,186,0)'); o.fillStyle = gr; o.fillRect(q[0] - df * 2.2, q[1] - df * 2.2, df * 4.4, df * 4.4); }
    o.restore();
    if (!B) herC(t, T, c, open, 1, 9, poseC7(t, T), true);   // (c9) c7's figure and shadow (drawC6; drawC8 unused)
    { const gd = o.createLinearGradient(0, 1150, 0, VH); gd.addColorStop(0, 'rgb(255,255,255)'); gd.addColorStop(.45, 'rgb(196,192,188)'); gd.addColorStop(1, 'rgb(150,146,142)'); o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'multiply'; o.fillStyle = gd; o.fillRect(0, 1150, VW, VH - 1150); o.restore(); }   // the caption zone kept darker
    const ke = endD(t, T); if (ke > 0) { const q = projC(c, [(RM.door[0] + RM.door[1]) / 2, 1.0, RM.ZB]), rr = lerp(260, 2100, sine(ke)), gr = o.createRadialGradient(q[0], q[1], 0, q[0], q[1], rr);
      gr.addColorStop(0, `rgba(255,244,222,${.95 * ke})`); gr.addColorStop(.55, `rgba(255,236,205,${.75 * ke})`); gr.addColorStop(1, `rgba(255,230,196,${.35 * ke * ke})`);
      o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'screen'; o.fillStyle = gr; o.fillRect(0, 0, VW, VH);
      o.globalCompositeOperation = 'source-over'; o.fillStyle = `rgba(255,242,222,${(.97 * Math.pow(ke, 1.6)).toFixed(4)})`; o.fillRect(0, 0, VW, VH); o.restore(); }   // the end: the doorway's light fills the frame, evenly to the bottom edge
    bloom(o, .3, 'brightness(.5) contrast(2.8)'); grain(o, .1 * (1 - .7 * ke));
    return { c, open, reach }; }
  // for the checks: the two feet's floor points on screen, and whether each is planted (st ≥ 1 = the n-th plant; −1 before the walk)
  const feetC6 = (t, T) => { const c = camC6(t, T), J = poseC6(t, T); return J.feet.map(F => ({ st: F.st, lift: +F.lift.toFixed(3), w: F.g.map(v => +v.toFixed(4)), q: projC(c, F.g).slice(0, 2).map(v => +v.toFixed(2)) })); };

  // ---- shot 2: the courtyard wall (bw-rooster-b.js's method). The wall is baked once; the shadows are drawn each frame into a mask in wall
  // space (metres, y up: the canvas is set to that) and read back through a penumbra in the shader.
  const NOHAND = CASTER === 'c' || (typeof location !== 'undefined' && /[?&]nohand=1/.test(location.search));
  // shadow-has-caster (rules.json, 관리자 2026-11-28 "그림자가 있는데 사람은 없다"): ?caster=a — the frame tight on the wall, no ground: her shadow's feet on the
  // frame's bottom edge (she stands in front of the wall, out of frame toward us), a lower grazing sun; ?caster=b — the R-A frame, and her own body near us
  // at the right (sun-side) edge as a dark, cut, out-of-focus silhouette moving with her shadow.
  const CW = { x0: -1.95, x1: 1.2, y0: -1.3, y1: 2.8, ppm: CASTER === 'a' ? 560 : 400 }; CW.w = Math.round((CW.x1 - CW.x0) * CW.ppm); CW.h = Math.round((CW.y1 - CW.y0) * CW.ppm);
  const K2 = 560, CY0 = (1290 - VH / 2) / K2;   // px per metre at zoom 1; the wall's foot at y 1290 (the caption band lies over the yard's ground)
  const PCB = prog(COURT_BAKE), PCW = prog(COURT);
  const courtTex = (() => { const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, CW.w, CW.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.viewport(0, 0, CW.w, CW.h); gl.useProgram(PCB.p);
    gl.uniform4f(PCB.u('uRect'), 0, 0, 1, 1); gl.uniform4f(PCB.u('uWin'), CW.x0, CW.y0, CW.x1, CW.y1); gl.uniform2f(PCB.u('uSz'), CW.w, CW.h); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D, tx); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return tx; })();
  const cmc = mk(CW.w, CW.h), cmg = cmc.getContext('2d'), cmTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, cmTex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const CL = CASTER === 'a' ? { sunI: .78, fill: .26, gain: 1, grad: .5, L: [.95, .24, .2], eave: 1.98, lodJ: 1.5 } : { sunI: .8, fill: .17, gain: 1, grad: .5, L: [.9, .3, .3], eave: 1.98, lodJ: 1.5 };   // shot 2 light (lighting: the wall 170 at the right → 110 at the left, warm brown shadows)

  const fillHullM = (g, P) => { const Hh = hull(P).filter((q, i, A) => { const n = A[(i + 1) % A.length]; return Math.hypot(n[0] - q[0], n[1] - q[1]) > .006; }); g.beginPath(); spline(g, Hh); g.fill(); };   // fillHull in metres
  // hands (metres; the wrist at the origin, +x along the hand)
  function handOpen(g, spread = 1) { blob(g, [[-.012, .028], [.03, .04], [.085, .045], [.105, .034], [.11, -.02], [.085, -.04], [.03, -.036], [-.012, -.026]]);
    for (const [y0, l, a] of [[.03, .095, .13], [.011, .106, .045], [-.008, .1, -.04], [-.026, .084, -.12]]) { const a1 = a * spread, x1 = .1 + Math.cos(a1) * l * .55, y1 = y0 + Math.sin(a1) * l * .55, x2 = .1 + Math.cos(a1 * 1.25) * l, y2 = y0 + Math.sin(a1 * 1.25) * l - .006;
      limb(g, .1, y0, .0105, x1, y1, .0095); limb(g, x1, y1, .0095, x2, y2, .0072); }
    limb(g, .025, -.03, .014, .066, -.074, .0115); limb(g, .066, -.074, .0115, .098, -.09, .0085); }   // the thumb, well apart (the V that makes it a hand, not a mitten)
  function handGrip(g) { blob(g, [[-.012, .03], [.04, .046], [.09, .05], [.124, .036], [.134, .0], [.124, -.034], [.09, -.05], [.04, -.044], [-.012, -.028]]);
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(.12 - i * .003, .033 - i * .022, .0155, 0, TAU); g.fill(); } limb(g, .03, -.038, .016, .086, -.062, .012); }
  function handLimp(g) { blob(g, [[-.01, .02], [.04, .028], [.085, .024], [.118, .011], [.136, -.004], [.118, -.017], [.07, -.024], [.02, -.022], [-.01, -.018]]); limb(g, .02, -.018, .0105, .052, -.042, .0078); }
  function jarShape(g, c, tilt) { g.save(); g.translate(c[0], c[1]); g.rotate(tilt);   // a tall water jar (.49 m): body, shoulder, neck, rim
    blob(g, [[0, -.205], [.07, -.19], [.124, -.1], [.138, .0], [.12, .1], [.07, .158], [.04, .185], [-.04, .185], [-.07, .158], [-.12, .1], [-.138, .0], [-.124, -.1], [-.07, -.19]]);
    g.fillRect(-.041, .16, .082, .11); g.fillRect(-.06, .262, .12, .026); g.restore(); }
  // the woman (side view, facing −x; metres, ground 0): legs inside the robe, the robe's hull from hip and knees to a hem above the ankles,
  // the torso, two arms (fixed lengths, two-bone IK), the head under a veil to the middle of the back
  function womanRA(g, J, part) { const { H, u, f, S, N, C, hd, legs, arms } = J, P = (a, b) => [H[0] + f[0] * a + u[0] * b, H[1] + f[1] * a + u[1] * b];
    if (part === 'body') {
      if ((J.lie || 0) > .02) { const lie = J.lie, R2 = [], ring2 = (c, r, n = 8) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; R2.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } };
        for (const [c, r] of [[H, .2], [S, .15], [legs[0].K, .1]]) { g.beginPath(); g.arc(c[0], c[1], r * lie, 0, TAU); g.fill(); }   // a hip high point, a dip at the waist, the shoulder: a woman's shape under the cover
        g.beginPath(); g.moveTo(legs[0].A[0], 0); for (const c of [legs[0].K, H, S]) g.lineTo(c[0], Math.min(c[1], .08)); g.lineTo(S[0], 0); g.closePath(); g.fill(); }   // the cover, gone as she sits up
      for (const l of legs) { limb(g, H[0], H[1], .085, l.K[0], l.K[1], .066); limb(g, l.K[0], l.K[1], .062, l.A[0], l.A[1], .042);
        blob(g, [[l.A[0] + .04, l.ft[1] + .012], [l.A[0] - .02, l.A[1] + .005], [l.A[0] - .14, l.ft[1] + .028], [l.A[0] - .165, l.ft[1] + .004], [l.A[0] + .05, l.ft[1]]]); }
      const R = [], ring = (c, r, n = 8) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; R.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } };
      ring(H, .155); for (const l of legs) R.push([l.A[0] - .085, l.ft[1] + .11], [l.A[0] + .09, l.ft[1] + .12]);
      fillHullM(g, R);
      fillHullM(g, [P(.135, .3), P(.115, .38), P(.06, .46), P(-.11, .47), P(-.15, .32), P(-.165, .12), P(-.17, -.02), P(.15, -.02), P(.15, .14)]);
      limb(g, S[0], S[1], .055, N[0], N[1], .05);
      for (const a of arms) { const q = ik2(a.S, a.W, .29, .26, a.pick); limb(g, a.S[0], a.S[1], .052, q.E[0], q.E[1], .044); limb(g, q.E[0], q.E[1], .042, q.W[0], q.W[1], .03);
        if (a.hand) { g.save(); g.translate(q.W[0], q.W[1]); g.rotate(Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]) + (a.droop || 0)); a.hand(g); g.restore(); } }
      g.beginPath(); g.ellipse(C[0], C[1], .092, .106, Math.atan2(hd[1], hd[0]) - Math.PI / 2, 0, TAU); g.fill();
      if (J.jar) jarShape(g, J.jar.c, J.jar.tilt);
    } else { const hf = [-hd[1], hd[0]], Q = (a, b) => [C[0] + hf[0] * a + hd[0] * b, C[1] + hf[1] * a + hd[1] * b], sw = J.vs || 0;
      const lie = J.lie || 0, dd = (() => { const v = [lerp(0, -u[0], lie), lerp(-1, -u[1] - .25, lie)], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; })();   // lying: the cloth spreads from her head along her shoulders and back on the mat
      const A = Q(-.11, -.05), bk = [-hf[0], -hf[1]], dr = (b, d, x = 0) => [A[0] + bk[0] * b + dd[0] * d * (1 + .5 * lie) + x, A[1] + bk[1] * b + dd[1] * d * (1 + .5 * lie)];
      blob(g, [Q(.102, .0), Q(.096, .09), Q(.0, .136), Q(-.098, .102), Q(-.128, -.03), dr(.04, .12, sw * .3), dr(.03, .3, sw), dr(-.04, .29, sw * .6), dr(-.07, .1), Q(-.02, -.11), Q(.07, -.07)]); } }
  // His hand: the forearm with a loose sleeve from the frame's edge, the hand open (reaching / letting go) or closed round hers
  function christHand(g, J) { const { W, E, ang, shape } = J; limb(g, E[0], E[1], .05, W[0], W[1], .034);
    const dx = W[0] - E[0], dy = W[1] - E[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux, M = [E[0] + ux * l * .45, E[1] + uy * l * .45];
    blob(g, [[E[0] + nx * .085 - ux * .1, E[1] + ny * .085 - uy * .1], [M[0] + nx * .066, M[1] + ny * .066], [M[0] + ux * .025 - nx * .02, M[1] + uy * .025 - ny * .02 - .015], [M[0] - nx * .08, M[1] - ny * .08 - .03], [E[0] - nx * .1 - ux * .1, E[1] - ny * .1 - uy * .1 - .02]]);
    g.save(); g.translate(W[0], W[1]); g.rotate(ang); shape(g); g.restore(); }

  // ---- the action (all from beats: T.hand, T.lift, T.clasp, T.rise, T.let, T.walk0; the jar's grab is where her walk reaches it)
  const WK = { Ls: .28, v: CASTER === 'c' ? .4 : .48, x0: .22 }, JAR0 = [-.12, .205], FEET0 = [.17, .25], FEETS = [-.02, .07];
  const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const hermite2 = (keys, x) => [hermite(keys.map(q => [q[0], q[1][0]]), x), hermite(keys.map(q => [q[0], q[1][1]]), x)];
  const CLASP = [[0, [.7, .84]], [.5, [.6, 1.06]], [1, [.62, 1.3]]];   // fix: the hands meet above the caption band   // her hand in His through the rise (kept within ~.45 m of the right edge)
  function walkTrack(t, T) { const sJ = WK.x0 - (JAR0[0] + .26), dip = s => { const d = (s - sJ) / .1; return Math.abs(d) < 1 ? .5 + .5 * Math.cos(Math.PI * d) : 0; };
    let s = 0, tg = null, tt = T.walk0; const dt = 1 / 240;
    while (tt < t) { const h = Math.min(dt, t - tt), v = (T.wv || WK.v) * ss(T.walk0, T.walk0 + .6, tt) * (1 - .72 * (T.nodip ? 0 : dip(s))) + .03; s += v * h; tt += h; if (tg === null && s >= sJ) tg = tt; }
    return { s, tg, dk: T.nodip ? 0 : dip(s), sJ }; }
  function footAt(s, j, init) { const Ls = WK.Ls, lift = j === 1 ? .02 : .02 + Ls, sw = .8 * Ls; if (s <= lift) return [init, 0];
    const m = Math.floor((s - lift) / (2 * Ls)), r = s - lift - m * 2 * Ls;
    const pl = n => n < 0 ? init : WK.x0 - (lift + sw + 2 * Ls * n) - .6 * Ls;   // planted .18 m ahead of the hip when it lands
    if (r < sw) { const k = r / sw; return [lerp(pl(m - 1), pl(m), sine(k)), .07 * Math.sin(Math.PI * k)]; } return [pl(m), 0]; }
  // fix: the rise has one ease (kr), no second one on top (that made it jump in 0.25 s)
  function poseRA(t, T) { const kq = clamp((t - T.rise[0]) / (T.rise[1] - T.rise[0])), kr = .3 * kq + .7 * sine(kq), walking = t > T.walk0, Wk = walking ? walkTrack(t, T) : { s: 0, tg: null, dk: 0, sJ: 1 }, s = Wk.s, dk = Wk.dk;
    let H = [lerp(.5, WK.x0, clamp(kr / .7)), lerp(.14, .93, clamp((kr - .06) / .94))], th = hermite([[0, .3], [.45, .62], [1, .04]], kr), bow = hermite([[0, .45], [.55, .26], [1, .08]], kr);
    let ks = 1; if (T.sit && t < T.rise[0]) { ks = sine(clamp((t - T.sit[0]) / (T.sit[1] - T.sit[0]))); H = [lerp(.42, .5, ks), lerp(.12, .14, ks)]; th = lerp(-1.3, .3, ks); bow = lerp(-.3, .45, ks); }   // (c) lying, then sitting up
    if (walking) { H = [WK.x0 - s + .07 * dk, .93 - .028 * (.5 - .5 * Math.cos(TAU * s / WK.Ls)) - .3 * dk]; th = .04 + .78 * dk; bow = .08 + .45 * dk; }   // fix: a diagonal back and a hanging head (a flat back + head read as a long, broken neck)
    const u = [-Math.sin(th), Math.cos(th)], f = [-Math.cos(th), -Math.sin(th)], S = add2(H, u, .45), N = add2(H, u, .53 - .04 * dk);
    const hd = [u[0] * Math.cos(bow) + f[0] * Math.sin(bow), u[1] * Math.cos(bow) + f[1] * Math.sin(bow)], C = add2(N, hd, .1);
    const fin = ss(T.lift[0], T.rise[0] + .25, t), legs = [0, 1].map(j => { const ft = walking ? footAt(s, j, FEET0[j]) : T.sit && t < T.rise[0] ? [lerp([-.4, -.33][j], FEETS[j], ss(.1, .85, ks)), .025 * Math.sin(Math.PI * ss(.1, .85, ks))] : [lerp(FEETS[j], FEET0[j], sine(fin)), .03 * Math.sin(Math.PI * fin)], q = ik2(H, [ft[0] + .03, ft[1] + .08], .47, .45, K => K[0] - .5 * K[1]); return { ft, A: q.W, K: q.E }; });
    const swg = walking ? Math.sin(TAU * s / (2 * WK.Ls)) * ss(T.walk0, T.walk0 + .5, t) : 0, hang = k => [S[0] + .04 + .1 * k, S[1] - .52];
    const clasp = hermite2(CLASP, kr), prop = [H[0] + .13, Math.max(.04, H[1] - .1)], kneeF = add2(legs[0].K, [-.03, .045]);
    const lift = ss(T.lift[0], T.lift[1], t), letGo = ss(T.let[0], T.let[0] + .55, t);
    // arm 1: propped on the mat → lifted to His hand → held through the rise → let go, it hangs and swings → to the jar's body
    let W1 = NOHAND ? lerp2(prop, kneeF, ss(T.rise[0] - .4, T.rise[0], t)) : t < T.rise[0] ? lerp2(prop, CLASP[0][1], lift) : clasp;
    if (NOHAND && t >= T.rise[0]) W1 = lerp2(kneeF, hang(swg), ss(.5, 1, kr));
    if (!NOHAND && t >= T.let[0]) W1 = lerp2(clasp, hang(swg), letGo);
    // arm 2: on her knee → pushing up from it → hangs and swings → to the jar's neck as she reaches it
    let W2 = t < T.rise[0] ? (T.sit ? lerp2(add2(add2(H, u, .26), f, .13), kneeF, ss(.3, 1, ks)) : kneeF) : lerp2(kneeF, hang(-swg), ss(.45, 1, kr)); const hw = T.sit ? (t < T.rise[0] ? ss(.55, 1, ks) : 1) : 1;
    const held = CASTER === 'c', jc0 = held ? [-.38, .205] : JAR0, cK = held ? sine(clamp((kr - .12) / .88)) : Wk.tg != null ? sine((t - Wk.tg) / .45) : 0, jc = lerp2(jc0, held ? [H[0] - .45, H[1] + .27] : [H[0] - .37, H[1] + .3], cK), jt = held ? 0 : .08 * cK;
    const neck = [jc[0] - Math.sin(jt) * .23, jc[1] + Math.cos(jt) * .23], back = [jc[0] + .07, jc[1] - .17];
    W2 = held ? lerp2(W2, neck, hw) : lerp2(W2, neck, walking ? ss(Wk.sJ - .14, Wk.sJ, s) : 0); W1 = held ? lerp2(W1, back, hw) : lerp2(W1, back, cK);   // (c) she holds the jar from the start, by her knees, and rises with it (no bending to pick it up)
    const pick = E => E[1] - .4 * E[0];
    const arms = [{ S, W: W1, pick, hand: handLimp, droop: t < T.clasp && !NOHAND ? -.45 * (1 - lift) - .25 : -.2 }, { S: add2(S, [.02, -.01]), W: W2, pick, hand: handLimp, droop: -.25 }];
    return { lie: 1 - ks, H, u, f, S, N, C, hd, legs, arms, jar: { c: jc, tilt: jt, carried: cK > 0 }, vs: .03 * Math.sin(TAU * s / WK.Ls + .9) - .04 * dk, kr, s, tg: Wk.tg, clasp }; }
  // His wrist follows her hand (from the right edge in, holding through the rise, then out the way it came); the elbow stays outside the frame
  function handRA(t, T, J) { if (NOHAND || t > T.let[0] + .7) return null; const off = [1.32, 1.08], hold = add2(J.clasp, [.13, .06]), come = sine((t - T.hand[0]) / (T.hand[1] - T.hand[0] + .05));
    let W = lerp2(off, add2(CLASP[0][1], [.13, .06]), come); if (t >= T.rise[0]) W = hold; if (t >= T.let[0]) W = lerp2(hold, [1.5, 1.95], sine((t - T.let[0] - .08) / .6));
    if (t < T.hand[0]) return null; const E = add2(W, [Math.cos(.49), Math.sin(.49)], .27), tgt = t < T.rise[0] ? lerp2(add2(W, [-.15, -.07]), CLASP[0][1], come) : J.clasp;
    const closed = t >= T.clasp - .08 && t < T.let[0] + .06, ang = Math.atan2(tgt[1] - W[1], tgt[0] - W[0]);
    return { W, E, ang, shape: closed ? handGrip : g => handOpen(g, t >= T.let[0] ? .6 : 1) }; }
  function camRA(t, T) { const u = clamp((t - T.p2) / (T.room[1] - T.p2)), z = lerp(1, 1.05, .35 * u + .65 * sine(u)), w = clamp((t - T.walk0) / (T.room[1] - T.walk0)), up = ss(T.rise[0] - .1, T.rise[1] + .4, t);
    if (CASTER === 'a') { const k = 900 * z; return [.25 - 1.25 * (.35 * w + .65 * sine(w)), 940 / k, k]; }   // 900 px/m: her seated head clears the caption band   // (a) the wall's foot held on the frame's bottom edge (y 1900), no tilt
    return [-.95 * (.35 * w + .65 * sine(w)), CY0 + .065 * up, K2 * z]; }   // a truck left with her walk (eases in, still moving at the cut), a tilt up with the rise, a slow push
  const MOTES_W = Array.from({ length: 26 }, (_, i) => { const r = rngOf(5101 + i * 23); r(); return [lerp(-1.9, 1.2, r()), lerp(.2, 2.2, r()), r() * TAU, .5 + .5 * r(), .9 + .3 * r()]; });
  function wallFrame(t, T) { const cam = camRA(t, T), J = poseRA(t, T), JH = handRA(t, T, J);
    // the shadow mask: her (r), her veil (r + b), His hand (g)
    const g = cmg; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, CW.w, CW.h);
    g.setTransform(CW.ppm, 0, 0, -CW.ppm, -CW.x0 * CW.ppm, CW.y1 * CW.ppm); g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgb(255,0,0)'; womanRA(g, J, 'body');
    for (const l of J.legs) { g.beginPath(); g.ellipse(l.ft[0] - .04, -.018 + l.ft[1] * .4, .075 * (1 - 4 * l.ft[1]), .02, 0, 0, TAU); g.fill(); }   // contact: her feet's short shadows on the ground at the wall's foot
    if (!J.jar.carried) { g.beginPath(); g.ellipse(JAR0[0] - .02, -.022, .15, .03, 0, 0, TAU); g.fill(); }
    if (J.kr < 1 && !J.s) { g.beginPath(); g.ellipse(J.H[0] - .05, -.02, .26, .03, 0, 0, TAU); g.fill(); }   // seated: her robe on the ground
    g.fillStyle = 'rgb(255,0,255)'; womanRA(g, J, 'veil');
    if (JH) { g.fillStyle = 'rgb(0,255,0)'; christHand(g, JH); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, VW, VH); gl.disable(gl.BLEND); gl.useProgram(PCW.p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, cmTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cmc); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1i(PCW.u('tM'), 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, courtTex); gl.uniform1i(PCW.u('tS'), 0);
    const f1 = (n, v) => gl.uniform1f(PCW.u(n), v); gl.uniform4f(PCW.u('uRect'), 0, 0, 1, 1); gl.uniform2f(PCW.u('uRes'), VW, VH); gl.uniform4f(PCW.u('uWin'), CW.x0, CW.y0, CW.x1, CW.y1);
    gl.uniform3f(PCW.u('uCam'), cam[0], cam[1], cam[2]); gl.uniform3f(PCW.u('uL'), ...CL.L); f1('uSunI', CL.sunI); f1('uFill', CL.fill); f1('uGain', CL.gain); f1('uGrad', CL.grad); f1('uVig', .42); f1('uEave', CL.eave); f1('uLodJ', CL.lodJ);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none'; o.drawImage(glc, 0, 0); o.restore();
    // dust drifting in the sun in front of the wall (nearer than the wall: a little more parallax)
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'lighter';
    for (const [x, y, ph, b, pz] of MOTES_W) { const X = x + .04 * Math.sin(t * .27 + ph), Y = y + .05 * Math.sin(t * .19 + ph * 1.3) + .02 * (t - T.p2), sx = (X - cam[0]) * cam[2] * pz + VW / 2, sy = VH / 2 - (Y - cam[1]) * cam[2] * pz;
      if (sx < -10 || sx > VW + 10 || Y > CL.eave - .05) continue; const r = 1.6 + 1.4 * b, al = .16 * b, gr = o.createRadialGradient(sx, sy, 0, sx, sy, r * 2); gr.addColorStop(0, `rgba(255,240,206,${al})`); gr.addColorStop(1, 'rgba(255,240,206,0)'); o.fillStyle = gr; o.fillRect(sx - r * 2, sy - r * 2, r * 4, r * 4); }
    o.restore();
    // (b) her body near us at the right edge, dark and soft, moving with its shadow (scale 1.6×, feet below the frame)
    if (CASTER === 'b') { const kb = cam[2] * 1.6; mass(o, [540, 960, 1], g => { g.setTransform(kb, 0, 0, -kb, 540 - cam[0] * kb + 470, 2060); const Jn = J.jar.carried ? J : { ...J, jar: null }; womanRA(g, Jn, 'body'); womanRA(g, Jn, 'veil'); }, { fill: '#130e0a', blur: 9, rim: { c: 'rgb(255,196,128)', dx: -6, dy: 2, a: .45, blur: 4 } }); }
    bloom(o, .22); grain(o, .09);
    return { cam, J, JH }; }
  // the hand's measured size against hers (for the report): visible forearm + hand length inside the frame, her standing height
  function handSize(t, T) { const J = poseRA(t, T), JH = handRA(t, T, J), cam = camRA(t, T); if (!JH) return null; const edge = cam[0] + VW / 2 / cam[2], tipX = JH.W[0] + Math.cos(JH.ang) * .21, tipY = JH.W[1] + Math.sin(JH.ang) * .21;
    const ex = Math.min(JH.E[0], edge), k = (ex - JH.W[0]) / (JH.E[0] - JH.W[0] || 1), ey = JH.W[1] + (JH.E[1] - JH.W[1]) * k; return { visible: +Math.hypot(ex - tipX, ey - tipY).toFixed(3), herStanding: 1.72, elbowOut: JH.E[0] > edge }; }

  // ============================================================== ROAD (charcoal)
  const C = window.Charcoal; let RD = null;
  function buildRoad() { if (RD) return RD; C.init({ tooth: 77, fog: 21 }); const SC = C.SC, Wd = C.W, Hd = C.H, V = Pilot.ori === 'v';
    // layout (authored at 1080×1920; landscape keeps the numbers around the centre)
    const ox = (Wd - 1080 * SC) / 2, X = x => ox + x * SC, Y = y => y * SC * (V ? 1 : 1);
    const crest = Y(V ? 360 : 300);
    // the road's centre line from the crest down to us, and its half width (perspective)
    const RC = [[560, 352], [536, 430], [505, 520], [540, 640], [610, 780], [590, 930], [500, 1080], [455, 1240], [500, 1420], [600, 1640], [680, 1960]].map(([x, y]) => [X(x), Y(y)]);
    const hwAt = y => lerp(5, 360, Math.pow(clamp((y - crest) / (Y(1960) - crest)), 1.45)) * SC;
    const cl = y => { for (let i = 1; i < RC.length; i++) if (y <= RC[i][1]) { const a = RC[i - 1], b = RC[i], k = (y - a[1]) / (b[1] - a[1]); return lerp(a[0], b[0], sine(k) * .2 + k * .8); } return RC[RC.length - 1][0]; };
    const edge = (sd, n = 60) => { const P = []; for (let i = 0; i <= n; i++) { const y = lerp(RC[0][1], RC[RC.length - 1][1], i / n); P.push([cl(y) + sd * hwAt(y) * (1 + .12 * (Pilot.noise(y * .01, sd + 3) - .5)), y]); } return P; };
    const L = edge(-1), R = edge(1);
    const plate = C.sheet(1.08), x = plate.getContext('2d'), R0 = Pilot.rng(150); let sd = 1500;
    // sky: heavy rubbed tone, dragged strokes, cloud masses; a paler band behind the hill
    // fix 1: one even tone over sky and ground first, the ground darkened on top of it (no overlap band, so no dark line on the crest)
    x.fillStyle = `rgba(${C.TONE},.6)`; x.fillRect(0, 0, Wd, Hd);
    for (let k = 0; k < 26; k++) { const y = R0() * crest * .95, x0 = -120 + R0() * Wd * .6; C.sweep(x, C.seg([x0, y], [x0 + (360 + R0() * 700) * SC, y + (R0() - .5) * 90 * SC], 8), (30 + R0() * 50) * SC, .04 + R0() * .06, sd++); }
    for (let k = 0; k < 8; k++) C.blob(x, R0() * Wd, R0() * crest * .7, (240 + R0() * 260) * SC, (80 + R0() * 70) * SC, .2, (R0() - .5) * .3);
    C.blob(x, Wd * .5, crest - 30 * SC, 820 * SC, 120 * SC, .4, 0, C.smudgeW); C.blob(x, Wd * .55, crest - 90 * SC, 600 * SC, 90 * SC, .3, 0, C.smudgeW);
    // the hill and the ground: dark slopes either side of the road
    const ridge = []; for (let i = 0; i <= 40; i++) { const xx = lerp(-80, Wd + 80, i / 40); ridge.push([xx, crest + 24 * SC * Math.pow((xx - X(560)) / (Wd * .5), 2) * 3 + (Pilot.noise(xx / Wd * 3, 4) - .5) * 22 * SC]); }
    C.smudgeFill(x, ridge.concat([[Wd + 80, Hd + 80], [-80, Hd + 80]]), .2, 151, 14);
    for (let k = 0; k < 40; k++) { const yy = lerp(crest + 30 * SC, Hd, Math.pow(R0(), .8)), xx = R0() * Wd; C.sweep(x, C.seg([xx - 160 * SC, yy], [xx + 160 * SC, yy + (R0() - .5) * 40 * SC], 6), (14 + R0() * 26) * SC, .06 + R0() * .08, sd++); }
    // a paler slope near us on the right (so the bottom is not one slab), lifted unevenly
    for (let k = 0; k < 10; k++) C.blob(x, lerp(Wd * .1, Wd * .95, R0()), lerp(crest + 200 * SC, Hd, R0()), (160 + R0() * 200) * SC, (40 + R0() * 40) * SC, .1 + R0() * .08, (R0() - .5) * .2, C.smudgeW);
    // the road: lifted out of the tone with the eraser, worn ruts in vine, stones
    C.lift(x, L.concat(R.slice().reverse()), .34);
    x.save(); C.poly(x, L.concat(R.slice().reverse())); x.clip();
    for (let k = 0; k < 70; k++) { const yy = lerp(crest, Hd, Math.pow(R0(), .7)), hw = hwAt(yy), xx = cl(yy) + (R0() - .5) * 1.6 * hw; C.sweep(x, C.seg([xx, yy - 30 * SC], [xx + (R0() - .5) * 20 * SC, yy + 70 * SC * (.4 + yy / Hd)], 4), Math.max(3, hw * .09), .05 + R0() * .05, sd++, C.stickW); }
    for (let k = 0; k < 9; k++) C.blob(x, cl(lerp(crest, Hd, R0())), lerp(crest + 100 * SC, Hd, R0()), 120 * SC, 40 * SC, .1, 0);
    for (const f of [-.42, .38]) { const pts = []; for (let i = 0; i <= 50; i++) { const yy = lerp(crest + 40 * SC, Hd + 20, i / 50); pts.push([cl(yy) + f * hwAt(yy), yy]); } C.vine(x, pts, 3 * SC, .32, sd++ , `rgba(${C.TONE},1)`, .15); }
    for (let k = 0; k < 60; k++) { const yy = lerp(crest + 60 * SC, Hd, Math.pow(R0(), .6)), hw = hwAt(yy), xx = cl(yy) + (R0() - .5) * 1.8 * hw, r = (2 + R0() * 7) * SC * (.3 + yy / Hd); x.fillStyle = `rgba(0,0,0,${.25 + R0() * .3})`; x.beginPath(); x.ellipse(xx, yy, r * 1.4, r * .7, 0, 0, TAU); x.fill(); }
    x.restore();
    for (const E of [L, R]) C.vine(x, E.filter((_, i) => i % 2 === 0), 3 * SC, .28, sd++, '#000', .3);
    // the three crosses on the crest (the middle a little taller); their title board gets the red point after develop
    // #278 (관리자 2026-12-13 "길 끝에 십자가 너무 작아서 안 보여"): 34/44/32 → 3× tall, strokes 2.5× and spread wider, with a paler
    // band of sky lifted behind them — on a phone they read as three crosses at the road's end, still far and small against the hill
    C.blob(x, X(560), crest - 85 * SC, 340 * SC, 85 * SC, .32, 0, C.smudgeW);
    const CR = [[X(440), 100], [X(560), 132], [X(680), 96]].map(([cx, h]) => { const base = crest + 24 * SC * Math.pow((cx - X(560)) / (Wd * .5), 2) * 3 + 3 * SC; return { x: cx, y: base, h: h * SC, a: h * .3 * SC }; });
    for (const k of CR) for (let pass = 0; pass < 2; pass++) { C.vine(x, [[k.x, k.y], [k.x, k.y - k.h]], 9 * SC, .97, sd++, '#000', 0); C.vine(x, [[k.x - k.a, k.y - k.h * .74], [k.x + k.a, k.y - k.h * .74]], 8.5 * SC, .97, sd++, '#000', 0); }   // two passes: one vine stroke left the middle crossbar broken
    // dry grass: tufts along both edges and in the near slopes, stems drawn per frame (they bend with the wind)
    const GR = [], gr = Pilot.rng(707);
    for (let i = 0; i < 170; i++) { const near = i < 110, yy = near ? lerp(Hd * .52, Hd * 1.02, Math.pow(gr(), .7)) : lerp(crest + 80 * SC, Hd * .55, gr()), sdx = gr() < .5 ? -1 : 1, hw = hwAt(yy);
      const bx = cl(yy) + sdx * hw * (1 + .05 + gr() * (near ? .9 : .5)), h = (near ? 40 + gr() * 70 : 10 + gr() * 18) * SC * (.4 + .9 * yy / Hd), n = near ? 3 + (gr() * 4 | 0) : 2;
      for (let j = 0; j < n; j++) GR.push({ x: bx + (gr() - .5) * 18 * SC * (yy / Hd), y: yy, h: h * (.7 + .5 * gr()), lean: (gr() - .4) * .35, w: (near ? 1.4 + gr() * 1.4 : .9 + gr() * .6) * SC, a: near ? .5 + gr() * .35 : .35 + gr() * .25, ph: gr() * TAU, seed: 9000 + GR.length, near }); }
    // dust puffs: born at an even rate (one every .4 s), each lives 2.6 s, lifted off the road and carried right by the wind
    const DU = Array.from({ length: 40 }, (_, i) => { const r = Pilot.rng(1300 + i * 7); r(); const yy = lerp(Hd * .42, Hd * .92, r()); return { b: i * .4, y: yy, x0: cl(yy) + (r() - .5) * 1.4 * hwAt(yy), s: (.6 + .7 * r()) * (.4 + yy / Hd), ph: r() * TAU }; });
    const pool = [cl(Y(1000)), Y(1000)];
    RD = { plate, CR, GR, DU, cl, hwAt, crest, pool, SC, Wd, Hd, X, Y }; return RD; }
  const wind = (t, T) => .55 + 1.0 * Math.pow(Math.sin(Math.PI * clamp((t - T.gust[0]) / (T.gust[1] - T.gust[0]))), 2) + .85 * Math.pow(Math.sin(Math.PI * clamp((t - T.gust2[0]) / (T.gust2[1] - T.gust2[0]))), 2);
  const zoomRoad = (t, T) => { const v = clamp((t - T.road[0]) / (T.road[1] - T.road[0])); return lerp(1, 1.13, .5 * v + .5 * sine(v)); };   // never at rest inside the shot
  function roadFrame(ctx, t, T) { const D = buildRoad(), SC = D.SC, Wd = D.Wd, Hd = D.Hd, zm = zoomRoad(t, T), tt = t - T.road[0], wd = wind(t, T);
    C.setCam({ zm, zc: [D.pool[0], D.pool[1] - 120 * SC], ox: 0, oy: 0 });
    const x = C.begin(); C.applyCam(x); C.drawSheet(x, D.plate);
    // clouds drifting with the wind (the sky lives without anything fast)
    { const r = Pilot.rng(88); for (let i = 0; i < 12; i++) { const span = Wd + 900 * SC, xx = ((r() * span + (9 + 6 * r()) * SC * tt * (1 + wd * .5)) % span) - 450 * SC, yy = r() * D.crest * .85, rx = (200 + r() * 240) * SC;
      C.blob(x, xx, yy, rx, rx * (.25 + .15 * r()), .1 + .08 * r(), (r() - .5) * .3, r() < .4 ? C.smudgeW : C.smudge); } }
    // the light: a pale pool lifted on the empty road where someone should be, and a soft slant toward it from a gap in the cloud
    { const br = .8 + .2 * Math.sin(tt * .9), p = D.pool; C.blob(x, p[0], p[1], 300 * SC, 90 * SC, .42 * br, -.05, C.smudgeW); C.blob(x, p[0] - 10 * SC, p[1] - 10 * SC, 170 * SC, 50 * SC, .35 * br, -.05, C.smudgeW);
      C.wedge(x, [[p[0] - 60 * SC, D.crest - 260 * SC], [p[0] + 90 * SC, D.crest - 260 * SC], [p[0] + 260 * SC, p[1] + 10 * SC], [p[0] - 250 * SC, p[1] + 10 * SC]], [p[0], D.crest - 250 * SC], [p[0], p[1]], .16 * br, { blur: 10, reach: 1, falloff: [[0, .3], [.6, .7], [1, .2]] }); }
    // dust lifting off the road in the wind
    for (const d of D.DU) { const age = ((tt - d.b) % 16 + 16) % 16; if (age > 2.6) continue; const k = age / 2.6, a = Math.sin(Math.PI * k) * .2 * (.5 + .7 * wd);
      const xx = d.x0 + (40 + 160 * wd) * SC * k * d.s + 14 * SC * Math.sin(age * 2 + d.ph), yy = d.y - (20 + 120 * k) * SC * d.s;
      C.blob(x, xx, yy, (40 + 120 * k) * SC * d.s, (16 + 40 * k) * SC * d.s, a, -.2, C.smudgeW); }
    // dust in sheets, blown across the road (long thin lifts moving with the wind; fixed in the world, only drifting with t)
    { const r = Pilot.rng(612); for (let i = 0; i < 14; i++) { const span = Wd + 1400 * SC, y0 = lerp(Hd * .36, Hd * .95, r()), v = (230 + 160 * r()) * SC, ph = r() * span, a0 = .16 + .08 * r();
      const xx = ((ph + v * (tt + .35 * wd * tt)) % span) - 700 * SC; for (let j = 0; j < 3; j++) C.blob(x, xx - j * 150 * SC, y0 - j * 8 * SC - 12 * SC * Math.sin(tt * 1.6 + i), (240 - 50 * j) * SC * (.5 + y0 / Hd), (18 + 6 * j) * SC * (.5 + y0 / Hd), a0 * (.55 + .6 * wd) * (1 - .25 * j), -.06, C.smudgeW); } }
    // grass bends with the wind (each stem a 3-point vine from its root; no re-seeding per frame, so no boil)
    for (const g of D.GR) { const sway = (wd * (.32 + .22 * Math.sin(tt * 2.7 - g.x * .011 / SC + g.ph * .3)) + .05 * Math.sin(tt * 1.3 + g.ph)) * (g.near ? 1 : .6), ang = g.lean + sway;   // waves run through the grass with the gust
      const pts = [[g.x, g.y], [g.x + Math.sin(ang * .5) * g.h * .5, g.y - Math.cos(ang * .5) * g.h * .5], [g.x + Math.sin(ang) * g.h, g.y - Math.cos(ang) * g.h * .96]];
      C.vine(x, pts, g.w, g.a, g.seed, '#000', 0); }
    C.fog(x, t, [[D.crest + 120 * SC, .32, 18 + 20 * wd], [D.crest + 380 * SC, .22, 26 + 30 * wd], [Hd * .7, .16, 34]]);
    // the one colour's place, taken under the drawing's camera; then the paper is developed with a FIXED tooth (the same grain every frame, fix 1)
    const k = D.CR[1], p = C.toScr([k.x, k.y - k.h * .9]), r = Pilot.rng(41);
    C.setCam({ zm: 1, zc: [Wd / 2, Hd / 2], ox: 0, oy: 0 }); C.develop(ctx);
    // the one colour: the title board on the middle cross, a red point (far, never close)
    C.pastel(ctx, [{ pts: C.pastelPath([p[0] - 6 * SC * zm, p[1]], [p[0] + 6 * SC * zm, p[1] + .5], 6.5 * SC * zm, 5.5 * SC * zm, 5, r), pr: 1 }].map(s => ({ pts: s.pts.map(q => ({ s: q.p, w: q.w, j1: q.j1, j2: q.j2 })), pr: s.pr })), 1);
    return { zm, wd }; }

  // ============================================================== ALLEY (part 5's S5 continued)
  // part 5's module: its build() fills ALLEY_END (camera, light edge, head) and gives poseAlley; one frame of S5 is drawn once as the reference
  const P5B = opt.P5B; const T5 = P5.beats(P5B); const R5 = await P5.build(VW, VH);
  const refC = mk(VW, VH), refx = refC.getContext('2d'); R5.draw(refx, T5.black[0] - .02, T5);   // also runs ensureEnd → ALLEY_END filled
  const AE = P5.ALLEY_END, AF = AE.focal, AH = AE.eye, AVP = AE.vanishing, AWL = 1.08, AWR = 1.08, AWH = 7.4, AZE = 26;
  const projA = P => [AVP[0] + AF * P[0] / P[2], AVP[1] + AF * (AH - P[1]) / P[2], AF / P[2]];
  const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], len: a => Math.hypot(a[0], a[1], a[2]), lerp: (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)] };
  V.nrm = a => V.mul(a, 1 / (V.len(a) || 1)); V.dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const Q0 = R5.poseAlley(T5.end, T5);   // S5's last pose (sunk on his heels, forehead on the left forearm flat on the wall)
  // his head lifts a little off the forearm (k 0..1): the head turns about the neck toward up and away from the wall; the neck rises 2 cm; a slow breath
  function poseAlleyN(t, T) { const k = ss(T.lift[0], T.lift[1], t) + .12 * sine((t - T.lift[1]) / (T.alley[1] - T.lift[1])), br = .005 * Math.sin((t - T.alley[0]) * TAU / 3.4) * ss(T.alley[0], T.alley[0] + 1, t);
    const N = V.add(Q0.N, [0, .02 * k + br, .006 * k]), up = V.nrm([.35, 1, -.05]), Bd = V.nrm(V.lerp(Q0.Bd, up, .38 * k)), C = V.add(N, V.mul(Bd, .15));
    const SL = V.add(Q0.SL, [0, br * .6 + .01 * k, 0]), SR = V.add(Q0.SR, [0, br * .6 + .01 * k, 0]);
    return { ...Q0, N, C, Bd, SL, SR, k }; }
  // Peter in the alley (bw-rooster-p1.js drawPeterAlley, copied; split into the tunic and the head cloth for the colour that returns)
  function drawPeterAlley(g, Q, part = 'all') { const p = projA, cap = (A, B, ra, rb) => { const a = p(A), b = p(B); limb(g, a[0], a[1], ra * a[2], b[0], b[1], rb * b[2]); }, ball = (A, r) => { const a = p(A); g.beginPath(); g.arc(a[0], a[1], r * a[2], 0, TAU); g.fill(); };
    if (part !== 'cloth') {
      const pts = [], add = A => { const a = p(A); pts.push([a[0], a[1]]); }, ring = (c, r, n = 10, ax1 = Q.left, ax2 = Q.f) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; add(V.add(c, V.add(V.mul(ax1, Math.cos(a) * r), V.mul(ax2, Math.sin(a) * r * .8)))); } };
      ring(V.add(Q.N, V.mul(Q.D, -.06)), .24, 12, Q.left, V.mul(Q.f, .55)); ring(V.add(Q.P, V.mul(Q.D, .22)), .19, 10); ring(Q.P, .18, 10);
      if (Q.dp > .001) for (const A of [Q.legL.E, Q.legR.E, Q.aL, Q.aR, V.add(Q.N, V.mul(Q.f, -.15)), V.add(V.lerp(Q.P, Q.N, .5), V.mul(Q.f, -.19)), V.add(Q.P, V.mul(Q.f, -.17))]) add(V.lerp(Q.P, A, Q.dp));
      const midA = V.mul(V.add(Q.aL, Q.aR), .5), midK = V.mul(V.add(Q.legL.E, Q.legR.E), .5), hemStand = V.add(midA, [0, .3, 0]), hemKneel = V.add(midK, [0, .1, 0]), hem = V.lerp(hemStand, hemKneel, Q.kneel);
      ring(hem, lerp(.18, .17, Q.kneel), 12, V.nrm(V.sub(Q.legR.E, Q.legL.E)), Q.f);
      fillHull(g, pts);
      { const gk = ss(.4, .85, Q.kneel); if (gk > .001) { pts.length = 0; const kc = midK, L2 = A => add(V.lerp(kc, A, gk)); for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; add(V.add(hem, V.add(V.mul(V.nrm(V.sub(Q.legR.E, Q.legL.E)), Math.cos(an) * .17), V.mul(Q.f, Math.sin(an) * .136)))); }
        for (const A of [V.add(Q.legL.E, [0, .08, 0]), V.add(Q.legR.E, [0, .08, 0]), V.add(Q.legL.E, [0, -.03, 0]), V.add(Q.legR.E, [0, -.03, 0]), V.add(Q.aL, [0, .07, 0]), V.add(Q.aR, [0, .07, 0]), V.add(Q.aL, [0, -.08, 0]), V.add(Q.aR, [0, -.08, 0]), V.add(Q.tL, [0, -.01, 0]), V.add(Q.tR, [0, -.01, 0]), V.add(Q.P, [0, -.12, 0]), V.lerp(midK, V.add(Q.P, V.mul(Q.D, .3)), Q.dp), V.lerp(midK, V.add(Q.P, V.add(V.mul(Q.D, .2), V.mul(Q.f, .12))), Q.dp), V.lerp(midK, V.add(Q.N, V.mul(Q.f, -.15)), Q.dp), V.lerp(midK, V.add(V.lerp(Q.P, Q.N, .5), V.mul(Q.f, -.19)), Q.dp), V.lerp(midK, V.add(Q.P, V.mul(Q.f, -.17)), Q.dp)]) L2(A);
        fillHull(g, pts); } }
      for (const [leg, a, tp, Hh] of [[Q.legL, Q.aL, Q.tL, Q.HL], [Q.legR, Q.aR, Q.tR, Q.HR]]) { cap(Hh, leg.E, .08, .062); cap(leg.E, a, .058, .046); cap(a, tp, .046, .032); }
      cap(V.add(Q.SL, V.mul(Q.left, .05)), V.sub(Q.SR, V.mul(Q.left, .05)), .095, .095); cap(Q.SL, Q.armL.E, .068, .058);   // broad, level shoulders
      cap(Q.armL.E, Q.armL.W, .056, .05); if (Q.kneel < .5) { cap(Q.SR, Q.armR.E, .062, .052); cap(Q.armR.E, Q.armR.W, .05, .042); }
      cap(Q.N, V.lerp(Q.N, Q.C, .5), .08, .077); }
    if (part !== 'tunic') { cap(V.lerp(Q.N, Q.C, .45), Q.C, .078, .075); ball(Q.C, .118); cap(V.add(Q.C, V.mul(Q.f, -.05)), V.add(V.lerp(Q.C, Q.N, .7), V.mul(Q.f, -.05)), .085, .066); } }   // fix 2: a short tied head cloth, ending above the shoulder line (never long like hair)
  // the light's lower edge in the alley: on the left wall at height Hb; on things off the wall it lies a little higher (the light comes over the right wall)
  const SLOPE = .42, litY = (X, Hb) => Hb + (X + AWL) * SLOPE;
  const hbN = (t, T) => { const e0 = AE.lightEdgeH, a = T.alley[0], q = clamp((t - T.edge[0]) / (T.edge[1] - T.edge[0]));
    // from S5's last edge down to his mid back: an even start (no jump), steady through the name, easing to a stop near the end
    // keyed so the edge is at the top of his head cloth at T.atHead (on 「베드로」)
    const yHead = Q0.C[1] + .118 - (Q0.C[0] + AWL) * SLOPE, yEnd = Q0.N[1] - .38 - (Q0.N[0] + AWL) * SLOPE, qh = clamp((T.atHead - T.edge[0]) / (T.edge[1] - T.edge[0]), .1, .9), kh = clamp((yHead - e0) / (yEnd - e0), .05, .95);
    return lerp(e0, yEnd, .25 * q + .75 * hermite([[0, 0], [qh, kh], [1, 1]], q)); };   // (a linear part: the edge never stops inside the shot)
  const camAlleyN = (t, T) => { const v = clamp((t - T.alley[0]) / (T.alley[1] - T.alley[0])), E = .5 * v + .5 * sine(v), c0 = AE.cam; return [lerp(c0[0], 452, E), lerp(c0[1], 842, E), c0[2] * Math.exp(Math.log(1.9 / 1.75) * E)]; };
  const MOTES_A = Array.from({ length: 40 }, (_, i) => { const r = rngOf(2207 + i * 31); r(); return [-.9 + r() * 1.8, 2.0 + r() * 4.5, 4.2 + r() * 7, r() * 6.28, .5 + r() * .5]; });
  function alleyFrame(t, T) { const cam = camAlleyN(t, T), Hb = hbN(t, T), Q = poseAlleyN(t, T), wk = ss(T.color[0], T.color[0] + 2.6, t) * .9 + .1 * ss(T.color[0] + 2.6, T.color[1], t), sat = ss(T.color[0], T.color[1], t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, VW, VH); gl.disable(gl.BLEND); gl.useProgram(PA.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, alleyTex); gl.uniform1i(PA.u('tS'), 0); gl.uniform4f(PA.u('uRect'), 0, 0, 1, 1);
    const f1 = (n, v) => gl.uniform1f(PA.u(n), v); gl.uniform2f(PA.u('uRes'), VW, VH); gl.uniform3f(PA.u('uCam'), cam[0], cam[1], cam[2]); gl.uniform2f(PA.u('uVP'), AVP[0], AVP[1]);
    f1('uF', AF); f1('uEye', AH); f1('uWL', AWL); f1('uWR', AWR); f1('uWH', AWH); f1('uZE', AZE); f1('uHb', Hb); f1('uT', t); f1('uGain', 1); f1('uVig', .55); f1('uAmb', .09); f1('uIb', 1.25 * (1 + 1.05 * wk)); f1('uWarm', wk); f1('uSat', sat);
    const Ld = V.nrm([.62, .6, .5]); gl.uniform3f(PA.u('uLd'), Ld[0], Ld[1], Ld[2]); gl.uniform3f(PA.u('uOcc'), Q.P[0] - .05, Q.N[1] - .2, Q.P[2] + .05); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none'; o.drawImage(glc, 0, 0); o.restore();
    const q = { k: cam[2] };
    // dust in the light only, soft by distance from his depth; warm as the colour returns
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'lighter';
    for (const [mx, my, mz, ph, b] of MOTES_A) { const X = mx + .06 * Math.sin(t * .23 + ph), Yy = my + .05 * Math.sin(t * .17 + ph * 2) - .03 * (t - T.alley[0] + 16), Z = mz, sh = Hb + (X + AWL) * (AWH - .6 - Hb) / (AWL + AWR); if (Yy < sh + .05) continue;
      const pp = toScr(cam, projA([X, Yy, Z])), df = Math.abs(1 / Z - 1 / 6) * 60 * q.k + 1.2, al = .12 * b * clamp((Yy - sh) / .3), cc = [lerp(220, 255, sat), lerp(224, 214, sat), lerp(230, 168, sat)].map(v => v | 0).join(',');
      const g = o.createRadialGradient(pp[0], pp[1], 0, pp[0], pp[1], df * 2.2); g.addColorStop(0, `rgba(${cc},${al})`); g.addColorStop(1, `rgba(${cc},0)`); o.fillStyle = g; o.fillRect(pp[0] - df * 2.2, pp[1] - df * 2.2, df * 4.4, df * 4.4); } o.restore();
    // Peter: deep shadow with S5's cold edge; as colour returns the dark takes a trace of his clothes
    const dk = (a, b) => { const A = [10, 10, 10], Bc = b; return `rgb(${A.map((v, i) => Math.round(lerp(v, Bc[i], a))).join(',')})`; };
    mass(o, cam, g => drawPeterAlley(g, Q, 'tunic'), { fill: dk(sat, [20, 16, 13]), blur: 1.4 });
    mass(o, cam, g => drawPeterAlley(g, Q, 'cloth'), { fill: dk(sat, [13, 14, 18]), blur: 1.4 });
    mass(o, cam, g => drawPeterAlley(g, Q), { fill: 'rgba(0,0,0,0)', blur: 1.4, rim: { c: 'rgb(90,94,98)', dx: -2.6, dy: 2.4, a: .6 * (1 - .6 * sat) } });
    // the dawn on him: above the light's edge (at his depth), lit cloth colours, strongest at the top; a gold rim on the upper edges
    { const z = Q.N[2], e1 = toScr(cam, projA([-1.0, litY(-1.0, Hb), z])), e2 = toScr(cam, projA([-.3, litY(-.3, Hb), z])), nx = e2[1] - e1[1], ny = -(e2[0] - e1[0]), nl = Math.hypot(nx, ny), ux = nx / nl, uy = ny / nl;   // (ux, uy) points up off the edge
      const sx = (e1[0] + e2[0]) / 2, sy = (e1[1] + e2[1]) / 2, soft = 7;
      // fix 1: his head cloth and body stay dark (never lit blue); the dawn touches only a thin warm rim along the head cloth's edge and his shoulder line
      // the rim: upper edges in the light, gold
      ta.setTransform(1, 0, 0, 1, 0, 0); ta.clearRect(0, 0, VW, VH); camT(ta, cam); ta.fillStyle = '#fff'; drawPeterAlley(ta, Q);
      tcx.setTransform(1, 0, 0, 1, 0, 0); tcx.globalCompositeOperation = 'source-over'; tcx.clearRect(0, 0, VW, VH); tcx.drawImage(tA, 0, 0); tcx.globalCompositeOperation = 'destination-out'; tcx.drawImage(tA, -4.2, 4.4);
      tcx.globalCompositeOperation = 'source-in'; tcx.fillStyle = `rgb(255,${lerp(236, 172, wk) | 0},${lerp(210, 84, wk) | 0})`; tcx.fillRect(0, 0, VW, VH);
      tcx.globalCompositeOperation = 'destination-in'; { const gr = tcx.createLinearGradient(sx - ux * soft, sy - uy * soft, sx + ux * soft, sy + uy * soft); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); tcx.fillStyle = gr; tcx.fillRect(0, 0, VW, VH); }
      tcx.globalCompositeOperation = 'source-over';
      { o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'lighter'; o.filter = 'blur(1.2px)'; o.globalAlpha = .95; o.drawImage(tC, 0, 0); o.restore(); } }
    // the near jamb on the right, black (as S5)
    mass(o, [540, 960, 1], (g) => { g.beginPath(); g.moveTo(1180, -50); const jx = lerp(880, 940, clamp((cam[2] - 1) / .75)); g.lineTo(jx, -50); for (let y = -50; y <= 1980; y += 60) g.lineTo(jx + 5 * Math.sin(y * .03), y); g.lineTo(1180, 1980); g.closePath(); g.fill(); }, { fill: '#040404', blur: 6, rim: { c: 'rgb(120,122,126)', dx: 3, dy: 0, a: .12 } });
    // the finish of S5 (bw-rooster-p1.js shoot(): a lift of the blacks, then the grain)
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'lighter'; o.fillStyle = 'rgb(6,6,6)'; o.fillRect(0, 0, VW, VH); o.restore(); grain(o, .13);
    return { cam, Hb, Q, sat, wk }; }

  // ============================================================== draw / measure
  function draw(ctx, scene, t, T) {
    if (scene === 'road') { roadFrame(ctx, t, T); return; }
    if (scene === 'room') roomFrame(t, T); else if (scene === 'alley') alleyFrame(t, T); else if (scene === 'ref') { o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.drawImage(refC, 0, 0); o.restore(); }
    present(ctx, scene); }
  // measurement for the report: every .25 s camera speed (px/s on screen at the focus) and zoom rate (%/s), emission; joints per frame
  function measure(T, dt = 1 / 30) { const rows = [], J = {}; let mx = { v: 0, t: 0, who: '' };
    const sp = (f, t, w) => { const a = f(t, T), b = f(Math.min(t + dt, w[1] - 1e-3), T); return [+(Math.hypot(b[0] - a[0], b[1] - a[1]) * a[2] / dt).toFixed(1), +(Math.abs(Math.log(b[2] / a[2])) / dt * 100).toFixed(2)]; };
    for (let t = T.room[0]; t < T.room[1] - .01; t += .25) { const a = camRoomAt(t, T), b = camRoomAt(Math.min(t + dt, T.room[1] - 1e-3), T);
      rows.push(['room', +t.toFixed(2), +(Math.abs(b.yaw - a.yaw) / dt * 180 / Math.PI).toFixed(2), +(Math.hypot(b.O[0] - a.O[0], b.O[2] - a.O[2]) / dt).toFixed(3), +reachAt(t, T).toFixed(2)]); }   // room: yaw °/s, dolly m/s, the light's reach m
    for (const [sc, f, w, em] of [['road', (t) => { const z = zoomRoad(t, T); return [540, 960, z]; }, T.road, () => 1 / .4], ['alley', camAlleyN, T.alley, () => 0]])
      for (let t = w[0]; t < w[1] - .01; t += .25) { const [v, z] = sp(f, t, w); rows.push([sc, +t.toFixed(2), v, z, +em(t).toFixed(2)]); }
    const note = (k, d, t) => { J[k] = Math.max(J[k] || 0, d); if (d > mx.v) mx = { v: d, t: +t.toFixed(2), who: k }; };
    let pa = null; for (let t = T.alley[0]; t < T.alley[1]; t += dt) { const Q = poseAlleyN(t, T), a = { pHeadLift: Math.acos(clamp(V.dot(Q.Bd, Q0.Bd), -1, 1)) }; if (pa) for (const k in a) note(k, Math.abs(a[k] - pa[k]), t); pa = a; }
    return { rows, maxJoint: { rad: +mx.v.toFixed(4), deg: +(mx.v * 180 / Math.PI).toFixed(2), t: mx.t, who: mx.who, per: Object.fromEntries(Object.entries(J).map(([k, v]) => [k, +(v * 180 / Math.PI).toFixed(2)])) },
      ALLEY_END: AE, room: { yaw: +(R1.yaw * 180 / Math.PI).toFixed(1), hand: [T.clasp, T.rise[0] + .6, T.rise[1]].map(t => handSize(t, T)) }, edge: { start: +hbN(T.alley[0], T).toFixed(3), end: +hbN(T.alley[1], T).toFixed(3) } }; }
  const endFade = (scene, t, T) => scene === 'room' && CASTER === 'd' ? endD(t, T) : 0;   // (c8) the page fades its caption band with the end white
  return { draw, measure, poseC6, camC6, feetC6, poseC7, camD, feetC7, cutsD, endFade, refC, alleyFrame, roomFrame, camRoomAt, projC, R1, RM, poseRA, handRA, camRA, handSize, RA, CL };
}
