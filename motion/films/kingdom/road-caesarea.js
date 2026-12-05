/* road-caesarea.js — 「kingdom」 3부 가이사랴 빌립보 N120–N124, film 265.3 → 320.0 (batch 10-4 A, rounds/r10-pilot/batch4.md).
   SOURCE: a copy of motion/films/christ/road-pastel.js (「그리스도」, owner-approved magic-hour road; 관리자 2026-11-11 rejected the
   rock/cave composition, so the "큰 바위" of the screen notes is dropped). Prefixes renamed rd → rc / RDP → RCP so both can load in one
   page; the christ file is untouched. Every owner note in the inherited header below still applies.
   Changes for this film:
     · colours: Peter = this film's Peter (undyed tunic #a58f6f, indigo head cloth #3b4f6b — shared.md; in 「그리스도」 madder robe +
       ochre cloth), Jesus = oatmeal robe #c8b694 + grey-brown head cloth #8a7a66 (there grey robe + cream cloth)
     · roadCaesarea(ctx, t, B): the four modes on this film's lines, every time from B (script `at` + '/' piece times), hard cuts on line
       onsets (four clearly different compositions; no dissolves = no ghosting):
         confess  N120 265.3 → N122 291.5 (26.2 s): the 「그리스도」 confess clock warped by a monotone spline (rcMono): they walk at full
                  pace, he stops and turns at the question piece (≈269.3), Peter steps into the warmest light on N121, the band settles
                  round him during Q105 (six half-steps, each man on his own beat, turning toward him), N121b the gold spreads from where he
                  stands over the whole hillside (overlay + a little screen, a long soft falloff; the low sun and the horizon warm up) while
                  the camera pulls back and rises over the fields. Camera keys over real seconds (own push-in ≤ .2/s, pull-back ≤ .15/s)
         foretell N122 → N123 (11.4 s): the 「그리스도」 clock at .78 (u −.3 → 8.6)
         protest  N123 → N124 (11.9 s): monotone clock — hurry past (stride scaled to the pace, not a slow-motion run), turn, arms spread
                  barring him, the grip as Q106 begins, the tug, then a beat of the two standing; the camera, light, wind and pleading
                  pulse run on real seconds (rcProtest rt)
         alone    N124 → 320.0 (5.2 s): as 「그리스도」, real time; ends violet dusk, the road pale → cuts to the woodcut road of N126
     · next to: N119 (258.3) is the lone figure on the darkening hill (crowd-evening3d 'mountain'); N126 (320.0) the woodcut road
       (woodcut-road.js) — this block starts wide, gold, many small men, and ends violet on an empty curve of road.
   Skills: canvas-film (SCENE-RULES, BODY-CHECK: IK arms, fixed limb lengths), feeling-pastel / soft pastel look inherited from
   road-pastel.js, cinecode camera-moves (slow push-in, pull-back + pedestal rise), motion-continuity (monotone time warps, smootherstep).
   SOUND CUES (film seconds; start – end):
     265.3–320.0  wind in dry grass, constant, a little stronger on N121b and in 'alone'
     265.3–269.9  the band's footsteps on the dusty road (13 men), dying out as they stop 268.6–269.9
     269.0–270.0  Jesus stops and turns (a robe's rustle, far)
     273.2–274.9  Peter's two steps forward on dust; 273.0–275.4 a low warm swell (the light finds him)
     276.8 · 277.7 · 278.6 · 279.5 · 280.4 · 281.2  one half-step each (1.5 s), men drawing in round Peter
     282.9–291.0  the gold spreads: a slow rising warm pad, no hit; 291.5 hard cut
     291.5–302.9  the band walking (slow, uneven), Jesus' steady far steps; stops 293.7–295.2, 295.7–297.7, 296.0–297.8, 297.8–299.5
                  (a man halts and starts again); 298.8– Peter's quickening steps; 302.9 hard cut
     302.9–305.1  Peter's hurried steps L→R; Jesus' steps slowing to a stop 305.4; 304.5–305.0 Peter turns (cloth swish)
     304.6–305.5  arms flung open (sleeves); 305.5–307.5 pleading (breath, sleeves)
     307.7–308.7  his step in; 307.8–309.4 the grip (cloth); 308.6–311.7 the tug (small cloth pulls); 311.7–314.8 stillness, only wind
     314.8–320.0  the band's steps walking away (fading); 316.0–317.4 the first star (a faint high tone)
   ── inherited header (「그리스도」 road-pastel.js) ── */
/*  road-pastel.js — 「그리스도」 3부, 가이사랴 빌립보로 가는 길 (막 8:27 "길에서 제자들에게 물어"; 마 16:13–23), 매직 아워 소프트 파스텔.
   Soft pastel on grey-violet toned paper (after the first film's patriarch scene and Lemo-Opuscar 93 'Nomadland'): chalky strokes,
   the sky going gold → rose → violet. The light carries the feeling: the gold of the confession, the sun going down beside Jerusalem
   at the first word of the passion, the violet of Peter's protest, the first star over Peter left behind on the road.
   The people are men (관리자 2026-11-14 "다 머리가 길어서 여자처럼 보이는데" + 관점 검수 4차): square shoulders, belted straight robes,
   head cloths tied with a dark band and ending at the shoulders, or short dark hair; beards; staffs. Peter is the same in every mode
   (RC_PETER: the broadest, madder robe, ochre head cloth). Jesus (RC_JESUS) never shows a face — back view, or the face in the shade
   of the cloth, no nose, no beard line; never big in the middle of the frame. In 'foretell' he is seen from behind; in 'protest' (side view) only
   as a hooded shape — the cloth drawn forward over his head, a soft round silhouette with no face, nose or brow line.
   Peter's head-cloth band sits above the brow on the cloth, never across the eyes (관리자 2026-11-14: it read as a blindfold).
   One world seen from a rise (high view): golden fields falling away to the north-east, Mount Hermon far off with snow; a dirt road
   winding up through the fields and over a crest toward the south, where the horizon darkens (Jerusalem). The sun is low behind
   us (left), so the band is lit from the side, their shadows run ahead of them up the road.
     'confess'  (u 0–7.7, film 51.4–): the band walking up the road, Jesus in front; u≈1 he stops and turns to them, they stop
                (마 16:15); u 3.5 Peter steps out of the band toward him and the warmest sunlight falls on that spot — the brightest moment.
     'foretell' (u 0–8.0, 59.1–): its own view from behind the band (마 16:21 "예루살렘에 올라가"; 막 10:32 "예수께서 그들 앞에서 가시는데";
                관리자 2026-11-14 "다들 가만히 서있는데 걸어가는장면일까?"): a walking scene throughout — Jesus, small, his back to us, walks
                steadily on ahead up a straight road toward a small Jerusalem on the horizon (walls, towers, the gate tower with light in its
                arch — the gate of N06); the twelve follow on the road in a loose file two abreast, slower and hesitant (each slows and picks up
                on his own beat, never still), so the empty stretch of road between him and them widens; the low sun goes down beside the
                city and the city comes out of the haze as a silhouette. He goes clearly smaller (D 11 → 21, no camera push); four of the band stop
                a moment and start again; from u 5.4 Peter breaks out of the group and hurries after him, gaining (into 'protest').
     'protest'  (u 0–4.3, 67.1–): a wide side view of the road (관리자 2026-11-14 승인), rose → violet, Jerusalem small on the right horizon and
                the last light between them and it: Jesus walks right toward the city and stops; Peter hurries past him, turns round in the
                road right in front of him and, turned to him from the side, spreads both arms wide, palms open, pleading (u 1.2–2.1;
                관리자 9차: never square to the camera), then steps in and holds his arm (u 2.1–).
     'alone'    (u 0–4.6, 71.4–): violet dusk; Jesus and the band walk on up the road, growing small; Peter stands a few steps
                behind, alone on the road; the first star.
   Each mode draws for u from -0.8 to its length + 0.8 (dissolves). Closed form: rcScene(ctx, u, mode) depends only on (u, mode).
   No words are drawn. Needs Pilot (lib.js). */
const RCP = {};
// motion-meter probe (motion/films/motion-meter.mjs): records what a frame drew for the tracked bodies, only while the meter asks
// (window.__probeFrame is set by the meter before each seek) — nothing is done in a normal render
const rcProbe = (b, i, o) => { const f = typeof window !== 'undefined' && window.__probeFrame; if (!f) return; const id = b.jesus ? 'jesus' : b.peter ? 'peter' : i === 1 ? 'd1' : i === 3 ? 'd3' : null; if (id) f[id] = o; };

function rcLayout() {
  const W = Pilot.W, H = Pilot.H, V = Pilot.ori === 'v';
  const L = V ? { hz: H * .36, road: [[.12, 1.16], [.26, .88], [.38, .7], [.46, .61], [.55, .535], [.65, .482], [.76, .443], [.87, .405], [.96, .379]], fh: H * .052, lead: .435, herm: [-.3, .78, .26, .283], band: .585, crest: .379, sy: .17 }
              : { hz: H * .4, road: [[.06, 1.2], [.2, .93], [.32, .77], [.41, .68], [.5, .615], [.6, .565], [.72, .515], [.84, .47], [.95, .425]], fh: H * .088, lead: .525, herm: [-.2, .62, .24, .29], band: .72, crest: .425, sy: .19 };
  return Object.assign(L, { W, H, V, S: 1.25, X0: -.2 * W, X1: 1.2 * W, Y1: 1.15 * H });
}
// colours of the light by time of day T (0 gold · .45 rose · .7 violet · 1 dusk)
const RC_C = {
  top: [[0, '#6a72a8'], [.3, '#62609c'], [.55, '#55488a'], [.75, '#443a7c'], [1, '#33366a']],
  mid: [[0, '#eec48c'], [.3, '#eaae8c'], [.5, '#d88a8e'], [.72, '#9a6a98'], [1, '#4a3f7a']],
  hor: [[0, '#fbe2a0'], [.3, '#f8cc90'], [.5, '#f4a890'], [.7, '#d08898'], [.85, '#8a6a98'], [1, '#5a4c88']],
  land: [[0, '#fff8e8'], [.3, '#ffead4'], [.5, '#f4d0c4'], [.7, '#d0b2c8'], [.85, '#b4a8cc'], [1, '#a69ec8']],
  light: [[0, '#ffe2a0'], [.35, '#ffcc90'], [.55, '#f8a890'], [.75, '#d090b0'], [1, '#a890c0']],
  snow: [[0, '#fff6e6'], [.35, '#ffe6d0'], [.55, '#ffc0c0'], [.75, '#c0a8d0'], [1, '#8a84b8']],
};
// the same two in every mode: Peter = the broadest, madder robe, an ochre head cloth with a dark band, a dark beard; Jesus = a pale robe and
// cream head cloth, never a face (뒷모습·먼 실루엣·역광만 — 관점 검수 4차 예수님 표현 규칙)
// 「kingdom」: this film's colours (rounds/r10-pilot/shared.md) so they are the same two men as at the lake and in the rooster scenes —
// Peter an undyed tunic #a58f6f and the indigo head cloth #3b4f6b (in 「그리스도」 a madder robe and an ochre cloth); Jesus the oatmeal robe
// #c8b694 and the grey-brown head cloth #8a7a66 (there a grey robe and a cream cloth)
const RC_PETER = { body: '#a58f6f', hc: '#3b4f6b', band: '#262230', hair: '#2e2622', w: 1.1 };
const RC_JESUS = { body: '#c8b694', hc: '#8a7a66', band: '#463a32', w: .98, shade: '#5a4a50' };
// a figure's colours under the light (land = the light's colour, multiplied in)
function rcLook(b, o, land) { const t = c => Pilot.rgb(Pilot.hex(c).map((v, k) => v * land[k] / 255));
  if (b.hc) o.hcCol = t(b.hc); o.bandCol = t(b.band || '#3e2e2c'); o.hairCol = t(b.hairCol || '#3a2a26'); o.skin = t('#b48a6e'); o.shadeCol = t(RC_JESUS.shade); if (b.jesus) o.noFace = true; return o; }

// a man of the band in units of his height (feet at the origin, y up negative), through a map P(x, y) → canvas (관리자 2026-11-14 "다 머리가
// 길어서 여자처럼 보이는데" + 관점 검수 4차): broad square shoulders, a belted robe that falls straight (no bell), arms at his sides, a head
// cloth that ends at the shoulders and is tied with a dark band (or short dark hair), a beard. The robe ends at the shin and the legs show
// under it, stepping (ph = walk phase, walk 0 standing … 1 walking); face +1 right, -1 left; back 0 (we see his face) … 1 (his back);
// lean tips the top forward; staff = a staff held in the right hand. noFace (Jesus): the face is never drawn — the opening of the head
// cloth stays in shade, no nose, no beard. Parts: q = the silhouette (robe colour), hd = skin (neck, hands), hf = the face, hr = hair and
// beard, hc = head cloth, hb = the band round the head cloth and the belt, arm = the sleeves (a shade darker).
// a closed smooth shape through pts (quadratic through the midpoints), wound the same way as rcLimb so overlapping parts never cut holes
function rcSmooth(p, pts) { let a = 0; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; a += x0 * y1 - x1 * y0; } if (a < 0) pts = pts.slice().reverse();
  const n = pts.length, m = i => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2]; p.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], ...m(i)); p.closePath(); }
function rcLimb(p, a, b, w0, w1) { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); p.moveTo(a[0] + Math.cos(ang - Math.PI / 2) * w0, a[1] + Math.sin(ang - Math.PI / 2) * w0); p.arc(b[0], b[1], w1, ang - Math.PI / 2, ang + Math.PI / 2); p.arc(a[0], a[1], w0, ang + Math.PI / 2, ang + Math.PI * 1.5); p.closePath(); }
function rcPerson(P, o) {
  const { w = 1, lean: l = 0, face: f = 1, staff = false, hem = 1, ph = 0, walk = 0, back = 0, hair = false, beard = true, noFace = false, wind = 0 } = o;
  const q = new Path2D(), hd = new Path2D(), hf = new Path2D(), hr = new Path2D(), hc = new Path2D(), hb = new Path2D(), arm = new Path2D();
  const add = (pts, ...also) => addC(pts.map(([x, y]) => P(x, y)), ...also), addC = (pts, ...also) => { let a = 0; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; a += x0 * y1 - x1 * y0; } if (a < 0) pts.reverse();
    const n = pts.length, m = i => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2]; for (const t of [q, ...also]) { t.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) t.quadraticCurveTo(pts[i][0], pts[i][1], ...m(i)); t.closePath(); } };
  const circ = (cx, cy, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const s1 = Math.hypot(P(1, 0)[0] - P(0, 0)[0], P(1, 0)[1] - P(0, 0)[1]), bob = -.014 * Math.abs(Math.sin(ph)) * walk;
  const lx = y => l * (-y), sw = .022 * Math.sin(ph) * walk * f + (o.hemSway || 0), hy = -.045 - .085 * walk + bob, front = back < .5;
  // legs: from the hips under the robe to the feet; the stance leg sweeps back while the other swings forward
  const sl = .36 * Math.sin(ph) * (o.stride != null ? o.stride : walk), hip = -.36 + bob, LL = .36;   // (kingdom #141) stride: a stopped man keeps his last stride
  const feetA = [];   // the feet as drawn (for the motion meter)
  for (const [s, side] of [[sl, -1], [-sl, 1]]) { const H0 = P(side * .04 + lx(-.36), hip), F = P(side * .04 + Math.sin(s) * LL * (o.legF != null ? o.legF : f) * (1 - .6 * (o.legB != null ? o.legB : back)), hip + Math.cos(s) * LL);   // (kingdom #141) the feet stay under the ankles whatever the lean
    const lift = Math.max(0, Math.sin(ph + (side < 0 ? 0 : Math.PI))) * walk * .03, Fl = [F[0], F[1] - lift * s1];
    feetA.push(Fl); rcLimb(q, H0, Fl, .036 * s1, .03 * s1); q.moveTo(Fl[0] + .05 * s1 * f, Fl[1]); q.ellipse(Fl[0] + .02 * s1 * f, Fl[1], .05 * s1, .022 * s1, 0, 0, 6.283); }
  q.feet = feetA;
  if (o.profile) return rcProfile(P, o, { q, hd, hf, hr, hc, hb, arm, add, circ, bob, s1 });
  // the robe: square shoulders wider than the hem, nipped at the belt, straight down
  // (kingdom #143) breath: the chest, shoulders and head rise a little; the hips and feet stay
  const br = o.breath || 0, B = (x, y) => [x + lx(y), y + bob - br * Math.min(1, Math.max(0, (-y - .45) / .38))];
  add([[sw, hy + .01], [-.168 * w * hem + sw, hy], B(-.162 * w + sw * .5, -.26), B(-.145 * w, -.5), B(-.162 * w, -.62), B(-.178 * w, -.715), B(-.182 * w, -.752), B(-.165 * w, -.788), B(-.115 * w, -.808), B(-.05, -.83),
    B(.05, -.83), B(.115 * w, -.808), B(.165 * w, -.788), B(.182 * w, -.752), B(.178 * w, -.715), B(.162 * w, -.62), B(.145 * w, -.5), B(.162 * w + sw * .5, -.26), [.168 * w * hem + sw, hy]]);
  add([B(-.15 * w, -.54), B(.15 * w, -.54), B(.152 * w, -.497), B(-.152 * w, -.497)], hb);                       // the belt
  add([B(.05 * w, -.505), B(.085 * w, -.5), B(.08 * w, -.39), B(.058 * w, -.39)], hb);                            // its end hanging
  // arms (sleeves) from the shoulders, hanging, a little swing; the right hand on the staff if he has one
  // noArms: no arms at all (drawn by the caller); handT: the sleeve flares a little to its cuff and the hand comes out of it shaped —
  // a slim wrist, the palm, the fingers tapering, the thumb along its inner edge (관점 검수 6차: a capsule arm and a round hand read as
  // a log and a lump)
  const hands = [], joints = [];
  if (!o.noArms) for (const side of [-1, 1]) { const sh = P(...B(side * .148 * w, -.745)), sx = Math.sin(ph) * walk * side * .014;
    const rc = o.reach && o.reach[side < 0 ? 0 : 1], tg = rc ? P(...rc) : staff && side === 1 ? P(...B(.205 * w, -.56)) : P(...B(side * (.18 * w) + sx, -.405 - .8 * br));   // reach: a hand's target (#143: the hanging hand rises with the breath)
    const a = rcIK(sh, tg, .18 * s1, .172 * s1, o.bend ? o.bend[side < 0 ? 0 : 1] : -side);
    if (o.handT) { const dx = a.wr[0] - a.el[0], dy = a.wr[1] - a.el[1], d = Math.hypot(dx, dy) || 1, c = [dx / d, dy / d], pn = [-c[1], c[0]], Q = (t, y) => [a.wr[0] + c[0] * t * s1 + pn[0] * y * s1, a.wr[1] + c[1] * t * s1 + pn[1] * y * s1];
      const E = (k, wd) => [a.el[0] + pn[0] * k * wd * s1, a.el[1] + pn[1] * k * wd * s1];
      addC([E(-1, .046), Q(-.03, -.05), Q(.006, -.056), Q(.014, -.05), Q(.014, .05), Q(.006, .056), Q(-.03, .05), E(1, .046)], arm);   // the forearm's sleeve, flaring to the cuff
      rcLimb(q, sh, a.el, .05 * s1, .046 * s1); rcLimb(arm, sh, a.el, .05 * s1, .046 * s1);   // the upper arm
      addC([Q(-.004, -.016), Q(.02, -.02), Q(.05, -.021), Q(.08, -.012), Q(.096, .0), Q(.086, .012), Q(.054, .019), Q(.02, .018), Q(-.004, .015)], hd);   // the hand: wrist, palm, fingers
      { const t0 = Q(.024, side * .014), t1 = Q(.054, side * .026); rcLimb(hd, t0, t1, .008 * s1, .0055 * s1); rcLimb(q, t0, t1, .008 * s1, .0055 * s1); }   // the thumb, on the inner side
      joints.push({ sh, el: a.el, wr: a.wr, Q }); continue; }
    rcLimb(q, sh, a.el, .052 * s1, .046 * s1); rcLimb(q, a.el, a.wr, .046 * s1, .038 * s1);
    rcLimb(arm, sh, a.el, .052 * s1, .046 * s1); rcLimb(arm, a.el, a.wr, .046 * s1, .038 * s1); hands.push(a.wr); joints.push({ sh, el: a.el, wr: a.wr }); }
  for (const [x, y] of hands) { hd.moveTo(x + .03 * s1, y + .012 * s1); hd.ellipse(x, y + .012 * s1, .028 * s1, .034 * s1, 0, 0, 6.283); q.moveTo(x + .03 * s1, y + .012 * s1); q.ellipse(x, y + .012 * s1, .028 * s1, .034 * s1, 0, 0, 6.283); }
  if (staff) { const hx = hands[1][0], st = [[hx + .012 * s1, P(0, -.02)[1]], [hx + .012 * s1 + l * .2 * s1, P(0, -1.06 + bob)[1]], [hx - .012 * s1 + l * .2 * s1, P(0, -1.06 + bob)[1]], [hx - .012 * s1, P(0, -.02)[1]]];
    q.moveTo(...st[0]); st.slice(1).forEach(p => q.lineTo(...p)); q.closePath(); }
  // the head: neck, then the face (on the side he looks to), short hair or the head cloth, the band, the beard
  const hx = lx(-.9) + .012 * f + (o.headX || 0), hy0 = -.9 + bob - (o.breath || 0), fcx = hx + .026 * f;   // headX: the head shifted a little (seen from behind: a slight turn)
  add([[hx - .034, hy0 + .045], [hx + .034, hy0 + .045], [hx + .036, -.815 + bob - (o.breath || 0)], [hx - .036, -.815 + bob - (o.breath || 0)]], hd);   // the neck
  if (hair) for (const sd of [-1, 1]) if (!front || sd * f < .3) add(circ(hx + sd * .06, hy0 + .01, .014, .022, 8), hd);   // ears (short hair)
  if (front) { add(circ(fcx, hy0 + .006, .052, .064), hf); if (!noFace && Math.abs(f) > .55) add([[fcx + .044 * f, hy0 - .008], [fcx + .068 * f, hy0 + .016], [fcx + .046 * f, hy0 + .03]], hf); }
  else add(circ(hx, hy0, .058, .066), hd);
  if (hair) {   // short dark hair: a cap over the top and the back of the head, the nape bare
    if (front) add([[hx - .062, hy0 + .01 - .03 * Math.max(0, f)], [hx - .066, hy0 - .03], [hx - .04, hy0 - .066], [hx, hy0 - .074], [hx + .04, hy0 - .066], [hx + .066, hy0 - .03], [hx + .062, hy0 + .01 - .03 * Math.max(0, -f)], [fcx + .04, hy0 - .03], [fcx - .04, hy0 - .03]], hr);
    else add([[hx - .05, hy0 + .042], [hx - .056, hy0], [hx - .066, hy0 - .03], [hx - .045, hy0 - .066], [hx, hy0 - .076], [hx + .045, hy0 - .066], [hx + .066, hy0 - .03], [hx + .056, hy0], [hx + .05, hy0 + .042]], hr); }
  else {   // the head cloth: over the crown, falling straight past the jaw to the shoulders and no further; the band round the head ABOVE
    // the brow, on the cloth over the forehead (관리자 2026-11-14: at eye level it crossed the face like a blindfold); seen from the front
    // the crown always stops at the brow so the face shows under it
    const t = wind;
    if (front && (o.faceOpen || !noFace)) add([[hx - .082, hy0 - .01], [hx - .08, hy0 - .05], [hx - .045, hy0 - .08], [hx, hy0 - .088], [hx + .045, hy0 - .08], [hx + .08, hy0 - .05], [hx + .082, hy0 - .01], [fcx + .045, hy0 - .032], [fcx - .045, hy0 - .032]], hc);   // faceOpen: the crown stops at the brow (near views: the face shows)
    else add(circ(hx - .01 * f * (1 - back), hy0 - .014, .076, .07), hc);
    if (front) for (const sd of [-1, 1]) add([[hx + sd * .08, hy0 - .03], [fcx + sd * .043, hy0 - .032], [fcx + sd * .048, hy0 + .07], [fcx + sd * .062, -.792 + bob - br], [hx + sd * .122 + t, -.786 + bob - br], [hx + sd * .098, hy0 + .03]], hc);
    else add([[hx - .08, hy0 - .03], [hx + .08, hy0 - .03], [hx + .1, hy0 + .04], [hx + .124 + t, -.784 + bob - br], [hx - .124 + t, -.784 + bob - br], [hx - .1, hy0 + .04]], hc);
    add([[hx - .079, hy0 - .066], [hx, hy0 - .08], [hx + .079, hy0 - .066], [hx + .081, hy0 - .05], [hx, hy0 - .063], [hx - .081, hy0 - .05]], hb); }
  if (front && beard && !noFace) add([[fcx - .05, hy0 + .004], [fcx - .046, hy0 + .058], [fcx + .02 * f, hy0 + .102], [fcx + .046, hy0 + .058], [fcx + .05, hy0 + .004], [fcx + .024, hy0 + .032], [fcx - .024, hy0 + .032]], hr);
  Object.assign(q, { hd, hf, hr, hc, hb, arm, noFace, joints }); return q;   // joints: each arm's shoulder, elbow, wrist on the canvas (left, right)
}
// the same man seen square from the side (the 'protest' close view): chest toward f, a straight back, the belt; the head cloth over the
// crown and down the back of the neck to the shoulders, the band at the brow; Peter's beard juts from the jaw. noFace: the cloth comes
// forward round the face, the face stays in shade — no nose, no chin, no beard line.
function rcProfile(P, o, k) {
  const { lean: l = 0, face: f = 1, hem = 1, ph = 0, walk = 0, beard = true, noFace = false } = o, { q, hd, hf, hr, hc, hb, arm, add, circ, bob } = k;
  const X = (x, y) => (x * f) + l * (-y) * 1.05, hy = -.04 - .09 * walk + bob, sw = .025 * Math.sin(ph) * walk * f;
  add([[X(.13 * hem, hy + .004) + sw, hy + .004], [X(.148 * hem, hy - .02) + sw, hy - .02], [X(.145, -.3), -.3 + bob], [X(.14, -.5), -.5 + bob], [X(.15, -.62), -.62 + bob], [X(.13, -.72), -.72 + bob], [X(.085, -.79), -.79 + bob], [X(.04, -.825), -.825 + bob],
    [X(-.04, -.835), -.835 + bob], [X(-.11, -.79), -.79 + bob], [X(-.145, -.7), -.7 + bob], [X(-.14, -.5), -.5 + bob], [X(-.15, -.3), -.3 + bob], [X(-.156 * hem, hy - .02) + sw, hy - .02], [X(-.138 * hem, hy + .004) + sw, hy + .004]]);
  add([[X(.145, -.545), -.545 + bob], [X(.15, -.5), -.5 + bob], [X(-.145, -.5), -.5 + bob], [X(-.14, -.545), -.545 + bob]], hb);
  const px = l * .9 + .022 * f, py = -.905 + bob;
  // (kingdom 10-4 fix) headK < 1: a smaller head for adult proportions (the blind check measured 1:4.7 — dolls); scaled about the head,
  // set down so it still sits on the neck; the cloth's fall keeps its points at the shoulders (only points at head height are scaled)
  const HK = o.headK || 1, pyH = py + .072 * (1 - HK), hp = ([x, y]) => [px + (x - px) * HK, pyH + (y - py) * HK];
  const addH = (pts, ...also) => add(pts.map(hp), ...also), addHF = (pts, ...also) => add(pts.map(q => q[1] < py + .03 ? hp(q) : q), ...also);
  add([[px - .03 * f, py + .05], [px + .03 * f, py + .05], [X(.04, -.82), -.82 + bob], [X(-.03, -.82), -.82 + bob]], hd);   // the neck
  addH(circ(px, py, .064, .072), hf);
  if (o.hood) {   // hood: the cloth drawn forward over the head — one soft round shape, no face, no brow, no nose, no chin (관리자 2026-11-14 측면 구도)
    addH(circ(px + .014 * f, py - .004, .086, .09), hc);
    addHF([[px + .07 * f, py + .02], [px + .066 * f, py + .08], [X(.115, -.79), -.79 + bob], [X(-.13, -.76), -.76 + bob], [px - .118 * f, py + .04], [px - .08 * f, py - .05]], hc);
    // the dark band round the cloth above the brow, as every man in this film wears it (관리자 2026-11-15 "그래 고쳐": without it the
    // pale hood beside bearded, banded Peter read as a veiled woman — rules.json figures-gender-legible)
    addH([[px + .1 * f, py - .036], [px + .094 * f, py - .062], [px + .02 * f, py - .088], [px - .07 * f, py - .084], [px - .108 * f, py - .056], [px - .104 * f, py - .032], [px - .068 * f, py - .058], [px + .02 * f, py - .062]], hb);
    Object.assign(q, { hd, hf: null, hr, hc, hb, arm, noFace: true, hs: null }); return q; }
  if (!noFace) { addH([[px + .055 * f, py - .022], [px + .088 * f, py + .012], [px + .06 * f, py + .028]], hf);   // the nose
    if (beard) addH([[px + .03 * f, py + .026], [px + .066 * f, py + .046], [px + .07 * f, py + .085], [px + .04 * f, py + .122], [px - .012 * f, py + .11], [px - .05 * f, py + .06], [px - .046 * f, py + .01], [px - .01 * f, py + .04]], hr); }
  // the crown of the cloth down to the brow, the face (brow, nose, beard) under it; noFace: the cloth round the whole head …
  addH(noFace ? circ(px - .01 * f, py - .008, .078, .082) : [[px + .064 * f, py - .034], [px + .06 * f, py - .074], [px + .01 * f, py - .102], [px - .064 * f, py - .09], [px - .092 * f, py - .045], [px - .094 * f, py + .03], [px - .05 * f, py + .024], [px - .02 * f, py - .028], [px + .03 * f, py - .036]], hc);
  addHF([[px + .02 * f, py - .095], [px - .085 * f, py - .062], [px - .118 * f, py + .04], [X(-.135, -.73), -.73 + bob], [X(-.05, -.8), -.8 + bob], [px - .035 * f, py + .06]], hc);
  const hs = new Path2D(); if (noFace) addH(circ(px + .034 * f, py + .02, .031, .047), hs);   // … and its opening in shade, a rim of cloth in front
  // the band: on the cloth above the brow (관리자 2026-11-14: at eye level it read as a blindfold)
  if (noFace) addH([[px + .015 * f, py - .06], [px - .02 * f, py - .078], [px - .116 * f, py - .05], [px - .118 * f, py - .026], [px - .02 * f, py - .054], [px + .017 * f, py - .038]], hb);
  else addH([[px + .066 * f, py - .052], [px + .062 * f, py - .072], [px - .01 * f, py - .098], [px - .088 * f, py - .068], [px - .092 * f, py - .048], [px - .01 * f, py - .076]], hb);
  Object.assign(q, { hd, hf: noFace ? null : hf, hr, hc, hb, arm, noFace, hs: noFace ? hs : null }); return q;
}
// a soft rim: the shape minus itself shifted with the light, on a scratch canvas, strongest on head and shoulders and gone down the
// body, drawn twice (blurred, then crisp) so the chalk edge has no cut-out line
function rcRim(g, path, Lt, d, light, a, box) {
  const c = RCP.rimC, r = c.getContext('2d'), [bx, by, bw, bh] = box.map(Math.round), top = by, len = bh;
  r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'source-over'; r.clearRect(bx - 2, by - 2, bw + 4, bh + 4); r.fillStyle = '#fff'; r.fill(path);
  r.globalCompositeOperation = 'destination-out'; r.translate(Lt[0] * d, Lt[1] * d); r.fill(path); r.setTransform(1, 0, 0, 1, 0, 0);
  r.globalCompositeOperation = 'source-in'; const gr = r.createLinearGradient(0, top, 0, top + len * .75); gr.addColorStop(0, light); gr.addColorStop(.45, light); gr.addColorStop(1, 'rgba(0,0,0,0)'); r.fillStyle = gr; r.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (d >= 4) { const sc2 = RCP.rimS, s2 = sc2.getContext('2d'); s2.setTransform(1, 0, 0, 1, 0, 0); s2.clearRect(0, 0, sc2.width, sc2.height); s2.filter = `blur(${(d * .5).toFixed(1)}px)`; s2.drawImage(c, bx - 2, by - 2, bw + 4, bh + 4, 0, 0, bw + 4, bh + 4); s2.filter = 'none';   // the blur on a small canvas (big figures only)
    g.globalAlpha = .55 * a; g.drawImage(sc2, 0, 0, bw + 4, bh + 4, bx - 2, by - 2, bw + 4, bh + 4); }
  g.globalAlpha = (d >= 4 ? .6 : .85) * a; g.drawImage(c, bx - 2, by - 2, bw + 4, bh + 4, bx - 2, by - 2, bw + 4, bh + 4); g.restore();
}
// a figure in pastel: robe, sleeves a shade darker, skin, the face (in shade for Jesus), hair and beard, head cloth, band and belt; the soft
// rim; a few folds. Lt = the direction the light travels
function rcParts(g, path, o, body) {
  const skin = o.skin || '#9a7a68';
  g.fillStyle = body; g.fill(path);
  if (path.hb) { g.fillStyle = o.bandCol || '#3e2e2c'; g.fill(path.hb); }
  if (path.arm) { g.fillStyle = body; g.fill(path.arm); g.fillStyle = `rgba(28,16,30,${o.armShade || .18})`; g.fill(path.arm); }
  if (path.hd) { g.fillStyle = skin; g.fill(path.hd); }
  if (path.hf) { g.fillStyle = path.noFace ? (o.shadeCol || '#4a3a48') : skin; g.fill(path.hf); }
  if (path.hr) { g.fillStyle = o.hairCol || '#3a2a26'; g.fill(path.hr); }
  if (path.hc) { g.fillStyle = o.hcCol || body; g.fill(path.hc); }
  if (path.hb && path.hc) { g.save(); g.clip(path.hc); g.fillStyle = o.bandCol || '#3e2e2c'; g.fill(path.hb); g.restore(); }   // the band sits on the cloth
  if (path.hs) { g.fillStyle = o.shadeCol || '#4a3a48'; g.fill(path.hs); }
  if (path.hands) { g.fillStyle = skin; g.fill(path.hands); }
}
function rcFigure(g, path, P, o, body, light, Lt, d, rimA = 1) {
  const s = Math.hypot(P(1, 0)[0] - P(0, 0)[0], P(1, 0)[1] - P(0, 0)[1]), xs = [P(-.75, 0)[0], P(.75, 0)[0]], ys = [P(0, -1.12)[1], P(0, .06)[1]];
  g.save(); rcParts(g, path, o, body);
  if (s > 30) { g.clip(path); g.strokeStyle = o.fold || 'rgba(40,30,56,.28)'; g.lineCap = 'round'; const { w = 1, lean: l = 0, face: f = 1 } = o;   // a few folds, no texture strokes
    for (const [x0, x1, y0, wd] of [[-.06, -.1, -.47, .012], [.06, .1, -.47, .011], [.13, .15, -.4, .009]]) {
      const A = P(x0 * w + l * .5, y0), B = P(x1 * w, -.12), C = P((x0 + x1) / 2 * w + .02 * f + l * .25, (y0 - .12) / 2); g.lineWidth = Math.max(1, wd * s); g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...C, ...B); g.stroke(); } }
  g.restore();
  if (rimA > 0 && d < 14 && !o.softRim) {   // a small figure: the cheap rim (light, then the shape again shifted with the light), faded down the body
    const top = Math.min(...ys); g.save(); g.clip(path); g.globalAlpha = rimA; g.fillStyle = light; g.fill(path); g.globalAlpha = 1; g.translate(Lt[0] * d, Lt[1] * d); rcParts(g, path, o, body); g.translate(-Lt[0] * d, -Lt[1] * d);
    const fg = g.createLinearGradient(0, top + .3 * s, 0, top + .8 * s); fg.addColorStop(0, body.replace(/,[^,]*\)$/, ',0)')); fg.addColorStop(1, body); g.fillStyle = fg; g.fillRect(Math.min(...xs), top + .3 * s, Math.abs(xs[1] - xs[0]), 1.2 * s); g.restore(); return; }   // the fade from the body colour at alpha 0 (from transparent black it darkened the chest and left the lower body pale: 7차 "semi-transparent")
  if (rimA > 0) rcRim(g, path, Lt, d, light, rimA, [Math.min(...xs), Math.min(...ys), Math.abs(xs[1] - xs[0]), Math.abs(ys[1] - ys[0])]);
}
function rcCam(keys, u) {   // Catmull-Rom through [t, fx, fy, z] keys, held outside
  let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)], t = Pilot.clamp((u - k1[0]) / (k2[0] - k1[0]));
  return [1, 2, 3].map(j => { const p1 = k1[j], p2 = k2[j], d1 = k1 === k0 ? (p2 - p1) : (p2 - k0[j]) / 2 * (k2[0] - k1[0]) / (k2[0] - k0[0]) * 2, d2 = k3 === k2 ? (p2 - p1) : (k3[j] - p1) / 2 * (k2[0] - k1[0]) / (k3[0] - k1[0]) * 2;
    const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p1 + (t3 - 2 * t2 + t) * d1 + (-2 * t3 + 3 * t2) * p2 + (t3 - t2) * d2; });
}
function rcIK(s, t, a, b, bend) {
  const dx = t[0] - s[0], dy = t[1] - s[1], dd = Math.hypot(dx, dy), d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, dd)), ang = Math.atan2(dy, dx);
  const c = (a * a + d * d - b * b) / (2 * a * d), e = ang + bend * Math.acos(Math.max(-1, Math.min(1, c)));
  const el = [s[0] + Math.cos(e) * a, s[1] + Math.sin(e) * a], k = d / (dd || 1); return { el, wr: [s[0] + dx * k, s[1] + dy * k] };
}
// pastel strokes clipped to a path (or a rect): n strokes of length len at angle ang ± jitter, colours picked from cols
function rcHatch(x, r, box, n, cols, ang, len, wd, alpha, clip) {
  x.save(); if (clip) x.clip(clip); x.lineCap = 'round'; const [x0, y0, x1, y1] = box;
  for (let i = 0; i < n; i++) { const px = x0 + r() * (x1 - x0), py = y0 + r() * (y1 - y0), a = ang + (r() - .5) * .35, l = len * (.6 + r() * .8);
    x.globalAlpha = alpha * (.4 + r() * .6); x.strokeStyle = cols[(r() * cols.length) | 0]; x.lineWidth = wd * (.6 + r() * .8); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  x.restore();
}

async function buildRoadCaesarea() {
  const { rng, canvas, fbm, clamp, lerp } = Pilot, L = rcLayout(), { W, H, V, S, hz, X0, X1, Y1 } = L, R0 = V ? W : H;
  RCP.L = L;
  // the road: a smooth curve through its points, sampled by arc length
  { const pts = L.road.map(([x, y]) => [x * W, y * H]), sm = [];
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < 40; k++) { const t = k / 40, t2 = t * t, t3 = t2 * t; sm.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
    sm.push(pts[pts.length - 1]); const len = [0]; for (let i = 1; i < sm.length; i++) len.push(len[i - 1] + Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1]));
    RCP.rs = sm; RCP.rl = len; }
  RCP.wd = y => lerp(.008 * W, (V ? .2 : .13) * W, clamp((y - hz) / (H - hz)) ** 1.15);   // road width by depth
  RCP.hs = y => L.fh * clamp((y - hz) / (L.sy * H), .16, 2.2);                               // figure height by depth
  RCP.aAtY = yy => { const s = RCP.rs; for (let i = 0; i < s.length; i++) if (s[i][1] <= yy) return RCP.rl[i]; return RCP.rl[s.length - 1]; };   // the road runs from the bottom up

  const ox = X0, oy = hz - .02 * H, LW = Math.round((X1 - X0) * S), LH = Math.round((Y1 - oy) * S);
  RCP.land = { ox, oy, w: X1 - X0, h: Y1 - oy };
  // the land (fields, olive groves, the road), painted once in the daylight colours; tinted per frame by the light
  { const c = canvas(LW, LH), x = c.getContext('2d'), r = rng(7); x.scale(S, S); x.translate(-ox, -oy);
    const gr = x.createLinearGradient(0, hz, 0, Y1); gr.addColorStop(0, '#b8a07c'); gr.addColorStop(.12, '#c4a066'); gr.addColorStop(1, '#8a6a42'); x.fillStyle = gr; x.fillRect(X0, hz, X1 - X0, Y1 - hz);   // the land starts at the horizon (the far hills show above it)
    const cols = ['#c9a56a', '#b8955e', '#9c7a4c', '#d8b97c', '#c08a6e', '#7d6448', '#e3c48a', '#efd29a', '#6e5440', '#c9738a', '#4a4470', '#8a9a5a'];
    const wts = [14, 14, 12, 10, 8, 8, 8, 5, 6, 3, 4, 5], tot = wts.reduce((a, b) => a + b);
    const pick = () => { let v = r() * tot; for (let i = 0; i < wts.length; i++) { v -= wts[i]; if (v < 0) return cols[i]; } return cols[0]; };
    const hgt = Y1 - hz;
    { const g2 = x.createLinearGradient(0, hz, 0, hz + .06 * H); g2.addColorStop(0, 'rgba(150,140,180,.7)'); g2.addColorStop(1, 'rgba(150,140,180,0)'); x.fillStyle = g2; x.fillRect(X0, hz, X1 - X0, .06 * H); }   // the far land, bluer
    for (let i = 0; i < 70000; i++) { const y = hz + Math.pow(r(), .6) * hgt, d = (y - hz) / hgt, px = X0 + r() * (X1 - X0), len = 2 + d * 60 * (.6 + r() * .8), wd = .7 + d * 5 * (.6 + r() * .6);
      const fld = fbm(px * .004 + 3, y * .009, 3); x.globalAlpha = (.4 + r() * .5) * (.55 + .45 * Math.min(1, d * 8)); x.strokeStyle = fld > .62 && r() < .5 ? '#a8a060' : fld < .36 && r() < .5 ? '#e6c88c' : pick(); x.lineWidth = wd; x.lineCap = 'round';
      const lean = (r() - .5) * .5; x.beginPath(); x.moveTo(px, y); x.lineTo(px + lean * len, y - len); x.stroke(); }
    // a dusk-blue shadow band or two breaking the plain into planes
    x.globalAlpha = 1; x.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 8; i++) { const px = X0 + r() * (X1 - X0), py = hz + .05 * hgt + r() * (hgt * .5), rr = (.2 + .25 * r()) * R0; const gg = x.createRadialGradient(px, py, 0, px, py, rr);
      gg.addColorStop(0, 'rgba(120,108,150,.4)'); gg.addColorStop(1, 'rgba(120,108,150,0)'); x.fillStyle = gg; x.fillRect(px - rr, py - rr, 2 * rr, 2 * rr); }
    x.globalCompositeOperation = 'source-over';
    // the crest the road goes over (a light seam of grass on its brow)
    // the road: a pale dusty band, strokes along it, darker ruts and edges
    { const s = RCP.rs, left = [], right = [];
      for (let i = 0; i < s.length; i++) { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, hw = RCP.wd(s[i][1]) / 2;
        left.push([s[i][0] + nx * hw, s[i][1] + ny * hw]); right.push([s[i][0] - nx * hw, s[i][1] - ny * hw]); }
      const p = new Path2D(); left.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); for (let i = right.length - 1; i >= 0; i--) p.lineTo(...right[i]); p.closePath(); RCP.roadPath = p;
      x.fillStyle = '#d4b88a'; x.fill(p);
      x.save(); x.clip(p); for (let i = 0; i < 12000; i++) { const k = r() * (s.length - 2) | 0, a = s[k], b = s[k + 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (r() - .5) * .9, hw = RCP.wd(a[1]) / 2, off = (r() - .5) * 2.1 * hw, d = clamp((a[1] - hz) / (H - hz));
        const nx = -Math.sin(ang), ny = Math.cos(ang), px = a[0] + nx * off, py = a[1] + ny * off, l = (1.5 + 16 * d) * (.4 + r());   // short dusty dabs in all directions, not planks
        x.globalAlpha = .3 + .4 * r(); x.strokeStyle = ['#e8d0a0', '#f0dcb0', '#c4a478', '#b09070', '#dcc090', '#c8a0a0'][(r() * 6) | 0]; x.lineWidth = .8 + 5 * d * r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); x.stroke(); }
      x.globalAlpha = .4; x.strokeStyle = '#8a6c50'; for (const fr of [-.28, .28]) { x.lineWidth = 1; x.beginPath(); s.forEach((a, i) => { const b = s[Math.min(s.length - 1, i + 1)], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hw = RCP.wd(a[1]) / 2, px = a[0] - Math.sin(ang) * hw * fr * 2, py = a[1] + Math.cos(ang) * hw * fr * 2;
        x.lineWidth = .5 + 3 * clamp((a[1] - hz) / (H - hz)); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); }
      x.restore(); x.globalAlpha = 1;
      // the edges: grass tufts leaning over
      for (const side of [left, right]) for (let i = 0; i < side.length; i += 2) { const [px, py] = side[i], d = clamp((py - hz) / (H - hz)); for (let k = 0; k < 3; k++) { x.globalAlpha = .5; x.strokeStyle = ['#8a7048', '#a8905c', '#6e5a48'][(r() * 3) | 0]; x.lineWidth = .6 + 3 * d;
        const l = (2 + 26 * d) * (.5 + r()); x.beginPath(); x.moveTo(px + (r() - .5) * 6 * d, py); x.lineTo(px + (r() - .5) * l * .6, py - l); x.stroke(); } } }
    RCP.landC = c;
    const bx0 = (V ? .4 : .36) * W, by0 = (V ? .37 : .44) * H, bw = (V ? .5 : .5) * W, bh = (V ? .28 : .34) * H, SH = 3.6, hc = canvas(Math.round(bw * SH), Math.round(bh * SH)), hx = hc.getContext('2d'), r2 = rng(97);
    hx.imageSmoothingQuality = 'high'; hx.drawImage(c, (bx0 - ox) * S, (by0 - oy) * S, bw * S, bh * S, 0, 0, hc.width, hc.height); hx.scale(SH, SH); hx.translate(-bx0, -by0); hx.lineCap = 'round';
    for (let i = 0; i < 26000; i++) { const y = by0 + r2() * bh, d = Math.max(0, (y - hz) / hgt), px = bx0 + r2() * bw, len = 2 + d * 60 * (.6 + r2() * .8), wd = .5 + d * 3 * (.6 + r2() * .6);
      hx.globalAlpha = .3 + .4 * r2(); hx.strokeStyle = pick(); hx.lineWidth = wd; const lean = (r2() - .5) * .5; hx.beginPath(); hx.moveTo(px, y); hx.lineTo(px + lean * len, y - len); hx.stroke(); }
    hx.save(); hx.clip(RCP.roadPath); hx.fillStyle = 'rgba(212,184,138,.55)'; hx.fillRect(bx0, by0, bw, bh); const sR = RCP.rs;
    for (let i = 0; i < 14000; i++) { const k = r2() * (sR.length - 2) | 0, a = sR[k]; if (a[1] < by0 - 10 || a[1] > by0 + bh + 10) continue; const b = sR[k + 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (r2() - .5) * .9, hw = RCP.wd(a[1]) / 2, off = (r2() - .5) * 2.1 * hw, d = clamp((a[1] - hz) / (H - hz));
      const px = a[0] - Math.sin(ang) * off, py = a[1] + Math.cos(ang) * off, l = (1 + 8 * d) * (.4 + r2()); hx.globalAlpha = .3 + .4 * r2(); hx.strokeStyle = ['#e8d0a0', '#f0dcb0', '#c4a478', '#b09070', '#dcc090', '#c8a0a0'][(r2() * 6) | 0]; hx.lineWidth = .4 + 2 * d * r2(); hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); hx.stroke(); }
    hx.restore(); RCP.landHi = { c: hc, x: bx0, y: by0, w: bw, h: bh }; }
  // the far hills along the horizon (violet), and Mount Hermon far to the north with snow (body and snow apart: the snow takes the
  // alpenglow); drawn at a slower parallax
  { const c = canvas(LW, Math.round(.22 * H * S)), x = c.getContext('2d'), r = rng(11); x.scale(S, S); x.translate(-ox, -(hz - .2 * H));
    const ridge = (base, amp, f, seed) => { const p = new Path2D(); p.moveTo(X0, hz + 4); for (let px = X0; px <= X1; px += 10) p.lineTo(px, base - amp * fbm(px * f + seed, seed, 4)); p.lineTo(X1, hz + 4); p.closePath(); return p; };
    const p0 = ridge(hz - .004 * H, .03 * H, .0035, 1.3), p1 = ridge(hz + .002 * H, .016 * H, .006, 4.1);
    x.fillStyle = '#8a7cae'; x.fill(p0); rcHatch(x, r, [X0, hz - .05 * H, X1, hz + 4], 2400, ['#9a8cbc', '#7a6c9e', '#c9a0b0'], -.45, 14, 2.5, .35, p0);
    x.fillStyle = '#76689c'; x.fill(p1); rcHatch(x, r, [X0, hz - .03 * H, X1, hz + 4], 1600, ['#8a7cae', '#5e5288', '#c08aa0'], 2.6, 12, 2.5, .3, p1);
    RCP.hills = { c, y0: hz - .2 * H }; }
  { const [hx0, hx1, px, py] = L.herm, c = canvas(LW, Math.round(.25 * H * S)), sn = canvas(LW, Math.round(.25 * H * S)), x = c.getContext('2d'), s = sn.getContext('2d'), r = rng(17);
    for (const g of [x, s]) { g.scale(S, S); g.translate(-ox, -(hz - .22 * H)); }
    const top = X => { const t = (X / W - hx0) / (hx1 - hx0), k = (px - hx0) / (hx1 - hx0), gs = (c, s) => Math.exp(-(((t - c) / s) ** 2));   // a long massif: several shoulders and a broad summit, not a cone
      const e = Math.min(1, .78 * gs(k, .2) + .42 * gs(k - .22, .13) + .36 * gs(k + .19, .15) + .2 * gs(k + .38, .1)) * Math.min(1, t * 6, (1 - t) * 6);
      return hz - (hz - py * H) * Math.max(0, e) * (.92 + .1 * fbm(X * .008, 2, 3)) - .004 * H * fbm(X * .04, 5, 3); };
    const p = new Path2D(); p.moveTo(hx0 * W, hz + 2); for (let X = hx0 * W; X <= hx1 * W; X += 6) p.lineTo(X, Math.min(hz + 2, top(X))); p.lineTo(hx1 * W, hz + 2); p.closePath();
    x.fillStyle = '#a49cc6'; x.fill(p); rcHatch(x, r, [hx0 * W, py * H, hx1 * W, hz], 2200, ['#b4acd2', '#9088b8', '#c8b8d8'], -.6, 12, 2.2, .35, p);
    s.save(); s.clip(p); for (let i = 0; i < 2600; i++) { const X = hx0 * W + r() * (hx1 - hx0) * W, t0 = top(X), dep = (hz - t0) * (.12 + .3 * fbm(X * .02, 9, 3) ** 2), y = t0 + r() * dep;
      s.globalAlpha = (.5 + .5 * r()) * (1 - (y - t0) / (dep + 1)); s.strokeStyle = '#fff'; s.lineWidth = 1.2 + 2 * r(); s.beginPath(); s.moveTo(X, y); s.lineTo(X + (r() - .5) * 8, y + 4 + 8 * r()); s.stroke(); } s.restore();
    RCP.herm = { c, sn, y0: hz - .22 * H }; RCP.snowT = canvas(LW, Math.round(.25 * H * S)); }
  // chalk cloud bands (white, tinted per frame) and the paper
  { const c = canvas(Math.round(1.4 * W), Math.round(hz)), x = c.getContext('2d'), r = rng(31);
    for (let b = 0; b < 8; b++) { const y0 = (.08 + .8 * r()) * hz, x0 = r() * W, len = (.4 + .7 * r()) * W;
      for (let i = 0; i < 300; i++) { const px = x0 + r() * len, py = y0 + (r() - .5) * .012 * H + Math.sin(px * .004) * .006 * H; x.globalAlpha = .05 + r() * .13; x.strokeStyle = '#fff'; x.lineWidth = 2 + r() * 6; x.lineCap = 'round';
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + .03 * W + r() * .09 * W, py + (r() - .5) * 3); x.stroke(); } }
    RCP.clouds = c; RCP.cloudT = canvas(c.width, c.height); }
  { const c = canvas(W, Math.round(hz * 1.1)), x = c.getContext('2d'), r = rng(41); rcHatch(x, r, [0, 0, W, c.height], 5000, ['#fff', '#fff', '#2a2050'], -.5, 26, 4, .07); RCP.skyHatch = c; }
  RCP.paper = Pilot.speckle(W, H, 60, 9, .7);
  { const c = canvas(256, 256), x = c.getContext('2d'), r = rng(51); for (let i = 0; i < 2200; i++) { x.globalAlpha = .25 + .6 * r(); x.fillStyle = '#000'; x.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 1.5); } RCP.grain = c; }
  RCP.fl = canvas(W, H); RCP.rimC = canvas(W, H); RCP.rimS = canvas(Math.ceil(W * .9), Math.ceil(H * .45)); RCP.shC = canvas(W, H); RCP.pc = canvas(W, H);
  // the band: [rank behind Jesus (arc px), side offset (× road width), options]; Jesus first, Peter in the first row
  { const fh = L.fh, rows = [[1.75, -.34], [1.6, .0], [2.15, .42], [2.45, -.3], [2.5, .04], [1.9, .36], [3.3, -.28], [3.35, .05], [3.3, .36], [4.1, -.3], [4.15, .02], [4.1, .34]];   // four rows of three
    const r = rng(13);
    const hl = RCP.hs(L.lead * H); RCP.hl = hl;
    // the twelve: [robe, head cloth colour or 'h' (short dark hair, no cloth), staff, shoulder width] — Peter (the second) always RC_PETER
    const LOOK = [['#6a564e', 'h', false, 1.04], null, ['#5a4c62', '#d8c8a8', true, 1], ['#74604a', 'h', false, 1.06], ['#564a5c', '#cdbb9c', false, .98], ['#6c5052', '#b8a890', true, 1.02],
      ['#625a5a', 'h', false, 1], ['#6a564e', '#e2d6c2', false, 1.05], ['#5a4c62', 'h', true, 1], ['#74604a', '#cdbb9c', false, 1.03], ['#564a5c', 'h', false, .98], ['#6c5052', '#d8c8a8', true, 1.04]];
    RCP.band = [{ back: 0, side: 0, o: { w: RC_JESUS.w, noFace: true }, jesus: true, body: RC_JESUS.body, hc: RC_JESUS.hc, band: RC_JESUS.band }].concat(rows.map(([b, sd], i) => {
      const k = LOOK[i] || [RC_PETER.body, RC_PETER.hc, false, RC_PETER.w], hair = k[1] === 'h';
      return { back: b * hl * 1.1, side: sd, o: { w: k[3], hem: .97 + .08 * r(), staff: k[2], lean: .01 + .025 * r(), hair }, peter: i === 1, body: k[0], hc: hair ? null : k[1], band: i === 1 ? RC_PETER.band : '#3e2e2c', hairCol: i === 1 ? RC_PETER.hair : ['#3a2a26', '#2e2420', '#4a362c'][i % 3] }; }));
    RCP.band.forEach(b => { b.ph0 = r() * 6.283; }); RCP.aLead = RCP.aAtY(L.lead * H); }   // muted robes (earth, dusty blue, madder), not black
  // 'protest' — a wide side view of the road (관리자 2026-11-14 승인; three rounds from behind failed: from behind, the man truly in front of
  // him is hidden, so Peter ended up beside him and it read as two men walking side by side). A low camera (half a man high: their upper
  // bodies stand against the sky); the road crosses the frame left → right at their depth Zs, then bends away toward the small city on the
  // right horizon, where the last light is. A point X across, Z deep (body heights) is at x = cx + X·f/Z, y = hz + cH·f/Z.
  { const hS = V ? .14 * H : .155 * H, fyS = V ? .552 * H : .64 * H, cH = .5, hzS = fyS - cH * hS, Zs = 8, f = hS * Zs, cx = .5 * W, cityX = (V ? .83 : .78) * W;
    const pr = (X, Z) => [cx + X * f / Z, hzS + cH * f / Z];
    RCP.sv = { hS, fyS, cH, hz: hzS, Zs, f, cx, cityX, glowX: (V ? .68 : .66) * W };
    const c = canvas(Math.round(W * 1.12), Math.round(H * 1.12)), x = c.getContext('2d'), r = rng(67), Wd = c.width, Hd = c.height; x.translate((Wd - W) / 2, (Hd - H) / 2);
    const ridge = new Path2D(); ridge.moveTo(-.1 * W, hzS + 4);   // the far hills, low on the right where the city and the last light are
    for (let px = -.1 * W; px <= 1.1 * W; px += 8) { const dip = Math.exp(-(((px - cityX + .07 * W) / (.26 * W)) ** 2)); ridge.lineTo(px, hzS - (.026 * H * fbm(px * .004, 13, 4) + .009 * H) * (1 - .82 * dip)); }
    ridge.lineTo(1.1 * W, hzS + 4); ridge.closePath();
    x.fillStyle = '#7a6c9e'; x.fill(ridge); rcHatch(x, r, [-.1 * W, hzS - .06 * H, 1.1 * W, hzS + 4], 2200, ['#8a7cae', '#5e5288', '#b08aa8'], -.45, 14, 2.6, .33, ridge);
    const gr = x.createLinearGradient(0, hzS, 0, H * 1.06); gr.addColorStop(0, '#a89070'); gr.addColorStop(.12, '#b8955e'); gr.addColorStop(1, '#7a5a3a'); x.fillStyle = gr; x.fillRect(-.1 * W, hzS, 1.2 * W, H);
    { const g2 = x.createLinearGradient(0, hzS, 0, hzS + .035 * H); g2.addColorStop(0, 'rgba(150,140,180,.65)'); g2.addColorStop(1, 'rgba(150,140,180,0)'); x.fillStyle = g2; x.fillRect(-.1 * W, hzS, 1.2 * W, .035 * H); }
    const cols = ['#c9a56a', '#b8955e', '#9c7a4c', '#d8b97c', '#c08a6e', '#7d6448', '#e3c48a', '#6e5440', '#c9738a', '#4a4470', '#8a9a5a'];
    for (let i = 0; i < 38000; i++) { const y = hzS + Math.pow(r(), .7) * (H * 1.06 - hzS), d = (y - hzS) / (H - hzS), px = -.1 * W + r() * 1.2 * W, len = 2 + d * 55 * (.6 + r() * .8), wd = .6 + d * 3.4 * (.6 + r() * .6);
      x.globalAlpha = (.3 + r() * .4) * (.55 + .45 * Math.min(1, d * 8)); x.strokeStyle = cols[(r() * cols.length) | 0]; x.lineWidth = wd; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, y); x.lineTo(px + (r() - .5) * .5 * len, y - len); x.stroke(); }
    // the road: straight across the whole frame at Zs (a bend away toward the city read as a pale wedge; the city stands on the horizon beyond)
    const hw = 1.1, cl = []; for (let X = -70; X < 70; X += Math.abs(X) > 8 ? 1 : .1) cl.push([X, Zs, 0]);
    const ed = (q, o) => pr(q[0] - Math.sin(q[2]) * o, q[1] + Math.cos(q[2]) * o), nFar = cl.length - 1;
    const rp = new Path2D(); cl.forEach((q, i) => i ? rp.lineTo(...ed(q, -hw)) : rp.moveTo(...ed(q, -hw))); for (let i = cl.length - 1; i >= 0; i--) rp.lineTo(...ed(cl[i], hw)); rp.closePath();
    x.globalAlpha = 1; x.fillStyle = '#d0b488'; x.fill(rp);
    const dz = q => cH * f / q[1] / (H - hzS);   // nearness (as the other views)
    x.save(); x.clip(rp); for (let i = 0; i < 14000; i++) { const k = (r() * nFar) | 0, q = cl[Math.min(cl.length - 2, k)], q2 = cl[Math.min(cl.length - 1, k + 1)], o = (r() - .5) * 2.15 * hw;
      const [px, py] = ed(q, o), [qx, qy] = ed(q2, o), ang = Math.atan2(qy - py, qx - px) + (r() - .5) * .9, d = dz(q), l = (1.2 + 20 * d) * (.4 + r());
      x.globalAlpha = .3 + .4 * r(); x.strokeStyle = ['#e8d0a0', '#f0dcb0', '#c4a478', '#b09070', '#dcc090', '#c8a0a0'][(r() * 6) | 0]; x.lineWidth = .7 + 5 * d * r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); x.stroke(); }
    x.globalAlpha = .34; x.strokeStyle = '#8a6c50'; for (const fr of [-.32, .32]) { x.beginPath(); cl.forEach((q, i) => { const [px, py] = ed(q, fr * hw); x.lineWidth = .5 + 3 * dz(q); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); }
    x.restore();
    for (const sd of [-1, 1]) for (let i = 0; i < cl.length; i += cl[i][1] > 20 ? 3 : 1) { const q = cl[i], [px, py] = ed(q, sd * hw), d = dz(q); for (let k = 0; k < 2; k++) { x.globalAlpha = .5; x.strokeStyle = ['#8a7048', '#a8905c', '#6e5a48'][(r() * 3) | 0]; x.lineWidth = .6 + 3 * d;
      const l = (2 + 26 * d) * (.5 + r()); x.beginPath(); x.moveTo(px + (r() - .5) * 8 * d, py); x.lineTo(px + (r() - .5) * l * .6, py - l); x.stroke(); } }
    x.globalAlpha = 1; RCP.sland = c; }
  // 'foretell' — its own view, from a little above and behind the band: the road runs straight away to the horizon, into the gate of a
  // small Jerusalem on a rise (walls, towers, the gate tower with its arch — the gate of 2부 N06 seen from far off); the low sun beside it.
  // Depth D in body heights; a man D away stands e = Q/D below the horizon, e/2.2 tall (the camera is 2.2 men high).
  { const c = canvas(Math.round(W * 1.12), Math.round(H * 1.12)), x = c.getContext('2d'), r = rng(83), Wd = c.width, Hd = c.height; x.translate((Wd - W) / 2, (Hd - H) / 2);
    const hp = V ? H * .35 : H * .43, vx = V ? W * .64 : W * .6, Q = (V ? .13 : .14) * H * 10, Xr = -.8, U = V ? W : H, F = RCP.fv = { hp, vx, Q, Xr, U, ox: -(Wd - W) / 2, oy: -(Hd - H) / 2 };
    F.at = (X, D) => { const e = Q / D; return [vx + X * e / 2.2, hp + e, e / 2.2]; };
    F.rx = e => Xr - 1.4 * Math.exp(-Math.max(-2, Q / Math.max(e, 1e-3) - 3) / 2.5);   // the road's centre (it sweeps in from the lower left), half-width .65
    const ridge = new Path2D(); ridge.moveTo(-.1 * W, hp + 4);   // the far hills, low where the city stands, with the city's own rise
    for (let px = -.1 * W; px <= 1.1 * W; px += 8) { const g1 = Math.exp(-(((px - vx) / (.2 * U)) ** 2)), g2 = Math.exp(-(((px - vx) / (.17 * U)) ** 2)); ridge.lineTo(px, hp - (.024 * H * fbm(px * .004, 7, 4) + .008 * H) * (1 - .85 * g1) - .007 * U * g2); }
    ridge.lineTo(1.1 * W, hp + 4); ridge.closePath();
    x.fillStyle = '#7e70a2'; x.fill(ridge); rcHatch(x, r, [-.1 * W, hp - .06 * H, 1.1 * W, hp + 4], 2200, ['#8e80b2', '#66588e', '#b48ca8'], -.45, 14, 2.6, .33, ridge);
    const gr = x.createLinearGradient(0, hp, 0, H * 1.06); gr.addColorStop(0, '#b4a07c'); gr.addColorStop(.15, '#bf9c62'); gr.addColorStop(1, '#7a5a3a'); x.fillStyle = gr; x.fillRect(-.1 * W, hp, 1.2 * W, H);
    { const g2 = x.createLinearGradient(0, hp, 0, hp + .05 * H); g2.addColorStop(0, 'rgba(150,140,180,.65)'); g2.addColorStop(1, 'rgba(150,140,180,0)'); x.fillStyle = g2; x.fillRect(-.1 * W, hp, 1.2 * W, .05 * H); }
    const cols = ['#c9a56a', '#b8955e', '#9c7a4c', '#d8b97c', '#c08a6e', '#7d6448', '#e3c48a', '#6e5440', '#c9738a', '#4a4470', '#8a9a5a'];
    for (let i = 0; i < 42000; i++) { const y = hp + Math.pow(r(), .6) * (H * 1.06 - hp), d = (y - hp) / (H - hp), px = -.1 * W + r() * 1.2 * W, len = 2 + d * 55 * (.6 + r() * .8), wd = .6 + d * 3.4 * (.6 + r() * .6);
      x.globalAlpha = (.3 + r() * .4) * (.55 + .45 * Math.min(1, d * 8)); x.strokeStyle = cols[(r() * cols.length) | 0]; x.lineWidth = wd; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, y); x.lineTo(px + (r() - .5) * .5 * len, y - len); x.stroke(); }
    // the road: straight away into the gate, pale dust, two ruts, grass at its edges
    const eB = H * 1.08 - hp, edge = (X, e) => [vx + (F.rx(e) + X) * e / 2.2, hp + e], es = [0]; for (let e = .5; e < eB; e *= 1.03) es.push(e); es.push(eB);
    const rp = new Path2D(); es.forEach((e, i) => i ? rp.lineTo(...edge(-.8, e)) : rp.moveTo(...edge(-.8, e))); es.slice().reverse().forEach(e => rp.lineTo(...edge(.8, e))); rp.closePath(); F.road = rp;
    x.globalAlpha = 1; x.fillStyle = '#d2b68a'; x.fill(rp);
    x.save(); x.clip(rp); for (let i = 0; i < 14000; i++) { const e = Math.pow(r(), 1.6) * eB, d = e / (H - hp), X = (r() - .5) * 1.7, [px, py] = edge(X, e), l = (1.2 + 18 * d) * (.4 + r()), ang = -Math.PI / 2 + (r() - .5) * 1.4;   // dabs along the road
      x.globalAlpha = .3 + .4 * r(); x.strokeStyle = ['#e8d0a0', '#f0dcb0', '#c4a478', '#b09070', '#dcc090', '#c8a0a0'][(r() * 6) | 0]; x.lineWidth = .7 + 5 * d * r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); x.stroke(); }
    x.globalAlpha = .38; x.strokeStyle = '#8a6c50'; for (const fr of [-.28, .28]) { x.beginPath(); for (let e = 2; e < eB; e *= 1.08) { const [px, py] = edge(fr, e); x.lineWidth = .5 + 3 * e / (H - hp); e === 2 ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); }
    x.restore();
    for (const sd of [-1, 1]) for (let e = 3; e < eB; e *= 1.012) { const [px, py] = edge(sd * .8, e), d = e / (H - hp); for (let k = 0; k < 2; k++) { x.globalAlpha = .5; x.strokeStyle = ['#8a7048', '#a8905c', '#6e5a48'][(r() * 3) | 0]; x.lineWidth = .6 + 3 * d;
      const l = (2 + 26 * d) * (.5 + r()); x.beginPath(); x.moveTo(px + (r() - .5) * 8 * d, py); x.lineTo(px + (r() - .5) * l * .6, py - l); x.stroke(); } }
    x.globalAlpha = 1; RCP.fland = c;
    // Jerusalem: one silhouette (wall with merlons, towers, the gate tower and its arch, the temple's block behind) — drawn per frame
    const cb = hp - .004 * H, CW = .3 * U, x0 = vx - CW / 2, p = new Path2D(), R = (a, b, w, h) => p.rect(a, b, w, h), mer = (a, w, top, n) => { for (let i = 0; i < n; i++) R(a + (i + .25) * w / n, top - .006 * U, w / n * .5, .0062 * U); };
    R(x0, cb - .026 * U, CW, .036 * U); mer(x0, CW, cb - .026 * U, 19);
    for (const [tx, tw, th] of [[-.5, .032, .042], [-.36, .028, .038], [.29, .028, .04], [.49, .034, .045]]) { const a = vx + tx * CW - tw * U / 2; R(a, cb - th * U, tw * U, (th + .01) * U); mer(a, tw * U, cb - th * U, 3); }
    { const a = vx - .2 * CW - .036 * U; R(a, cb - .054 * U, .072 * U, .06 * U); R(a + .014 * U, cb - .064 * U, .044 * U, .012 * U); }
    { const a = vx - .032 * U; R(a, cb - .064 * U, .064 * U, .074 * U); mer(a, .064 * U, cb - .064 * U, 4); }
    const ar = new Path2D(), aw = .016 * U; ar.moveTo(vx - aw, cb + .002 * U); ar.lineTo(vx - aw, cb - .024 * U); ar.arc(vx, cb - .024 * U, aw, Math.PI, 0); ar.lineTo(vx + aw, cb + .002 * U); ar.closePath();
    RCP.city = { p, ar, cb, CW }; }
}

function rcScene(ctx, u, mode = 'confess', O = {}) {   // O (kingdom): rt = real seconds into the shot, cam = camera keys over rt, T, glow, spread, settle
  const { clamp, lerp, ss, ramp, rgb, mix, hex } = Pilot, L = RCP.L, { W, H, V, hz } = L, R0 = V ? W : H;
  const T = O.T != null ? O.T : mode === 'confess' ? .05 + .1 * ss(-.8, 8.5, u) : mode === 'foretell' ? .15 + .45 * ss(0, 8, u) : mode === 'protest' ? .62 + .12 * ss(-.8, 5, u) : .78 + .22 * ss(-.8, 5.2, u);
  const C = k => ramp(RC_C[k], T);
  if (mode === 'protest') return rcProtest(ctx, u, T, C, O.rt != null ? O.rt : u);
  if (mode === 'foretell') return rcForetell(ctx, u, T, C);
  // camera (world → screen) with parallax per layer
  const K = V ? { confess: [[-.8, .55 * W, .5 * H, 1.22], [2.2, .6 * W, .505 * H, 1.4], [3.4, .755 * W, .438 * H, 4.0], [6.5, .75 * W, .442 * H, 4.2], [8.5, .6 * W, .518 * H, 1.42]], alone: [[-.8, .62 * W, .5 * H, 1.22], [5.4, .6 * W, .512 * H, 1.36]] }
              : { confess: [[-.8, .5 * W, .56 * H, 1.22], [2.2, .54 * W, .565 * H, 1.4], [3.4, .69 * W, .522 * H, 3.1], [6.5, .685 * W, .525 * H, 3.25], [8.5, .55 * W, .575 * H, 1.42]], alone: [[-.8, .58 * W, .56 * H, 1.22], [5.4, .56 * W, .57 * H, 1.36]] };   // nearer than before (the people 1.3–1.4×), always moving: a slow push in, a slow pull back
  const rt = O.rt != null ? O.rt : u;
  let [fx, fy, z] = O.cam ? rcCam(O.cam, rt) : rcCam(K[mode], u); fx = clamp(fx, L.X0 + W / 2 / z, L.X1 - W / 2 / z); fy = clamp(fy, H / 2 / z, L.Y1 - H / 2 / z);
  const camP = (g, p) => { const zp = 1 + (z - 1) * p; if (p < 1) { g.translate(W / 2, H / 2 + (hz - fy) * z); g.scale(zp, zp); g.translate(-(W / 2 + (fx - W / 2) * p), -hz); return; }   // far layers: zoom less, but stay standing on the land's horizon
    g.translate(W / 2, H / 2); g.scale(zp, zp); g.translate(-(W / 2 + (fx - W / 2) * p), -(H / 2 + (fy - H / 2) * p)); };
  const sc = (x, y) => [W / 2 + (x - fx) * z, H / 2 + (y - fy) * z];
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  // the sky (gold → rose → violet; looking away from the sun: the rose band and the earth's blue shadow rise on the horizon at dusk)
  { const [, hy] = sc(0, hz), g = ctx.createLinearGradient(0, hy - H * .75, 0, hy); g.addColorStop(0, rgb(mix(C('top'), [14, 14, 36], ss(.8, 1, T) * .4))); g.addColorStop(.55, rgb(C('top'))); g.addColorStop(.84, rgb(C('mid'))); g.addColorStop(1, rgb(C('hor')));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const es = ss(.5, 1, T); if (es > 0) { const g2 = ctx.createLinearGradient(0, hy - .07 * H * es, 0, hy); g2.addColorStop(0, 'rgba(90,84,140,0)'); g2.addColorStop(1, `rgba(80,76,136,${.55 * es})`); ctx.fillStyle = g2; ctx.fillRect(0, hy - .07 * H * es, W, .07 * H * es + 2); }
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .55; ctx.drawImage(RCP.skyHatch, 0, Math.min(0, hy - RCP.skyHatch.height)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  // the southern horizon (right, where the road goes) darkens as the passion is told
  const south = mode === 'alone' ? .55 : 0;
  // stars: the first one in 'alone'
  if (mode === 'alone') { const a = ss(1.2, 2.6, u), tw = .85 + .15 * Math.sin(u * 6); if (a > 0) { const x = W * (V ? .7 : .74), y = H * (V ? .14 : .16), g = ctx.createRadialGradient(x, y, 0, x, y, 40);
    g.addColorStop(0, `rgba(255,248,230,${.9 * a * tw})`); g.addColorStop(.12, `rgba(255,240,220,${.45 * a})`); g.addColorStop(1, 'rgba(255,240,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - 40, y - 40, 80, 80);
    ctx.fillStyle = `rgba(255,252,240,${a})`; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 6.283); ctx.fill(); ctx.globalAlpha = .5 * a; ctx.fillRect(x - 12, y - .7, 24, 1.4); ctx.fillRect(x - .7, y - 12, 1.4, 24); ctx.globalAlpha = 1; } }
  // clouds, tinted by the light, drifting
  { const cg = RCP.cloudT.getContext('2d'), cw = RCP.cloudT.width, ch = RCP.cloudT.height; cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, cw, ch); cg.drawImage(RCP.clouds, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = rgb(mix(mix(C('hor'), [255, 230, 210], .35), C('mid'), ss(.6, 1, T))); cg.fillRect(0, 0, cw, ch);
    const tt = rt + { confess: 0, alone: 20 }[mode]; ctx.save(); camP(ctx, .15); ctx.globalAlpha = .85 - .35 * ss(.7, 1, T); ctx.drawImage(RCP.cloudT, -.2 * W - tt * 4, 0, cw, hz); ctx.restore(); }
  // Hermon far off (snow with the alpenglow), the far hills, then the land
  { const hm = RCP.herm, lw = RCP.land.w, lh = hm.c.height / L.S; ctx.save(); camP(ctx, .25); ctx.globalAlpha = .62; ctx.drawImage(hm.c, RCP.land.ox, hm.y0, lw, lh);
    const sg = RCP.snowT.getContext('2d'); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, RCP.snowT.width, RCP.snowT.height); sg.drawImage(hm.sn, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = rgb(C('snow')); sg.fillRect(0, 0, RCP.snowT.width, RCP.snowT.height);
    ctx.globalAlpha = .75; ctx.drawImage(RCP.snowT, RCP.land.ox, hm.y0, lw, lh); ctx.globalAlpha = 1; ctx.restore(); }
  { const hl = RCP.hills; ctx.save(); camP(ctx, .55); ctx.drawImage(hl.c, RCP.land.ox, hl.y0, RCP.land.w, hl.c.height / L.S); ctx.restore(); }
  ctx.save(); camP(ctx, 1); ctx.drawImage(RCP.landC, RCP.land.ox, RCP.land.oy, RCP.land.w, RCP.land.h);
  { const a = ss(1.5, 2.3, z); if (a > 0) { const lh = RCP.landHi; ctx.globalAlpha = a; ctx.drawImage(lh.c, lh.x, lh.y, lh.w, lh.h); ctx.globalAlpha = 1; } }   // the sharp patch in the close-up
  // moving cloud shadows over the fields (cool), the band's spot kept in the sun
  { const tt = rt + { confess: 0, alone: 20 }[mode], r = Pilot.rng(71); ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 5; i++) { const px = L.X0 + ((r() * 1.6 + tt * .012) % 1.6) * W, py = hz + (.06 + .5 * r()) * (H - hz), rr = (.18 + .2 * r()) * R0;
      const g = ctx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, `rgba(140,128,170,${.35 * (1 - ss(.7, 1, T))})`); g.addColorStop(1, 'rgba(140,128,170,0)'); ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, 2 * rr, 1.6 * rr); }
    ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  // the light falls over the whole land: multiply toward dusk; the south darkens
  { const [, hy] = sc(0, hz); ctx.globalCompositeOperation = 'multiply'; const lg = ctx.createLinearGradient(0, hy - .04 * H, 0, hy + .06 * H); lg.addColorStop(0, 'rgba(255,255,255,1)'); lg.addColorStop(1, rgb(C('land'))); ctx.fillStyle = lg; ctx.fillRect(0, hy - .04 * H, W, H);
    if (south > 0) { const [sx, sy] = sc(L.road[8][0] * W, L.crest * H), rr = .75 * R0 * z, g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr); g.addColorStop(0, `rgba(70,60,110,${south})`); g.addColorStop(1, 'rgba(70,60,110,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = 'source-over'; }
  // warm low sun from behind-left across the land (gone by dusk)
  // (kingdom) the low sun a little stronger as the gold spreads (N121b)
  { const a = (.3 + .14 * (O.spread || 0)) * (1 - ss(.45, .8, T)); if (a > 0) { ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(0, 0, W, H * .4); g.addColorStop(0, rgb(C('light'), a)); g.addColorStop(.6, rgb(C('light'), 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; } }

  // the band on the road
  const B = RCP.band, at = a => { const s = RCP.rs, l = RCP.rl; let lo = 0, hi = l.length - 1; a = clamp(a, 0, l[hi]); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (l[m] < a) lo = m; else hi = m; }
    const k = (a - l[lo]) / ((l[hi] - l[lo]) || 1), p = [lerp(s[lo][0], s[hi][0], k), lerp(s[lo][1], s[hi][1], k)], dx = s[hi][0] - s[lo][0], dy = s[hi][1] - s[lo][1], dl = Math.hypot(dx, dy) || 1; return { p, n: [-dy / dl, dx / dl] }; };
  const vel = RCP.hl * .75, walkF = (uu, ts) => uu <= 0 ? uu : uu < ts ? uu - uu * uu / (2 * ts) : ts / 2;
  const peterStep = mode === 'confess' ? ss(3.3, 4.5, u) : 1, light = rgb(C('light')), Lt = [.94, .34];
  const shLen = mode === 'confess' ? 2.5 : 0, shA = mode === 'alone' ? 0 : .17 * (1 - ss(.62, .78, T)), shD = V ? [.82, -.57] : [.86, -.5];
  const items = B.map((b, i) => {
    let a, walk = 0, face = 1, ph, back = 1;   // walking up the road we see their backs
    if (mode === 'confess') { const ts = 1.1 + .07 * b.back / L.fh; a = RCP.aLead - b.back * (1 - .06 * ss(.6, 2, u)) + vel * (walkF(u, ts) - .55); const wv = u < ts ? 1 - u / ts : 0; walk = clamp(wv * 1.4); ph = b.ph0 + (a / (RCP.hl * .55)) * Math.PI;
      back = 1 - .2 * ss(ts * .8, ts + .6, u); face = .6 + .4 * Math.sin(rt * .5 + b.ph0) * ss(ts, ts + 1, u);   // stopped, they look up to him
      if (b.jesus) { const k = ss(.85, 1.7, u); face = lerp(1, -1, k); back = lerp(1, .58, k); }   // he turns to them only so far that we still see the back of his head (7차: turned to us, the face in the cloth read as a dark oval)
      if (b.peter) { a += b.back * .5 * peterStep; walk = Math.max(walk, Math.sin(Math.PI * peterStep) * .9); ph = b.ph0 + (a / (RCP.hl * .55)) * Math.PI; back = lerp(back, .3, peterStep); face = lerp(face, 1, peterStep); }
      // (kingdom) during the quote some of the band take half a step in toward Peter, each on his own beat, legs stepping
      const st = O.settle && O.settle[i]; if (st) { const k = ss(st[0], st[0] + 1.5, rt); a += RCP.hl * st[1] * k; walk = Math.max(walk, Math.sin(Math.PI * k) * .75); ph = b.ph0 + (a / (RCP.hl * .55)) * Math.PI; } }
    else { const rest = RCP.aLead - b.back * .94 + RCP.hl * 1.6; if (b.peter) { a = RCP.aLead - RCP.hl * 3; ph = b.ph0; walk = 0; }   // the band has walked on; Peter stays a few steps behind the last of them
      else { const a0 = rest + RCP.hl * .6 + vel * .95 * (u + .8), aMax = RCP.rl[RCP.rl.length - 1] - RCP.hl * (.4 + .45 * b.back / RCP.hl), k = RCP.hl * .9;   // (kingdom #141) the last 2–3 steps ease out before the road's end (no dead stop)
        a = aMax - k * Math.log1p(Math.exp((aMax - a0) / k)); walk = 1 / (1 + Math.exp(-(aMax - a0) / k)); ph = b.ph0 + (a / (RCP.hl * .55)) * Math.PI; } }
    const { p, n } = at(a), hw = RCP.wd(p[1]) / 2, side = b.peter && mode !== 'confess' ? -.1 : b.peter ? lerp(b.side, -.1, peterStep) : b.side;
    const lat = side * Math.max(hw * 1.6, RCP.hl * 1.6), X = p[0] + n[0] * lat, Y = p[1] + n[1] * lat;
    // (kingdom #141 → #143 관리자 "초반에 사람들이 너무 좌우로 움직인다") alive at rest without rocking: a slow small breath (chest and
    // shoulders rise, ~4.4 s), ONE slow weight shift per man (a quarter of the old sway, over ~3.5 s, then he stays), and two slow head
    // turns (each out, a hold, back); no continuous side-to-side oscillation. In confess the few moves sit where the camera is wide
    // (u 4.5–12 and 19.5–26: there a breath alone is under a pixel); in the close-up between, the breath shows. alone is a 5 s shot.
    const life = 1 - ss(0, .5, walk), sg = i % 2 ? 1 : -1, al = mode === 'alone', j = (i * 7) % 5;
    const th = al ? .4 + (i * 1.3) % 1.2 : 4.5 + .55 * j, tb = al ? 2.4 : 5.5, tw = al ? 1.2 + (i * .9) % 1.4 : 6.6 + .35 * j, th2 = al ? 3.2 : 19.5 + .5 * j, tb2 = al ? 9 : 4.6;
    const breath = life * .007 * Math.sin(rt * 1.43 + b.ph0 * 2.3), lean = (b.o.lean || 0) + life * .0125 * sg * ss(tw, tw + 3.5, rt);
    const headX = life * (.011 * -sg * (ss(th, th + 2, rt) - ss(th + tb, th + tb + 2, rt)) + .009 * sg * (ss(th2, th2 + 2, rt) - ss(th2 + tb2, th2 + tb2 + 2, rt)));
    return { b, i, X, Y, h: RCP.hs(Y), walk, face, ph, back, lean, headX, breath, stride: mode === 'alone' && !b.peter ? 1 : null }; }).sort((a, b) => a.Y - b.Y);
  if (mode === 'confess' && O.settle) { const P1 = items.find(it => it.b.peter);   // … and turn toward him (their backs still to us)
    if (P1) for (const it of items) { const st = O.settle[it.i]; if (!st) continue; const k = ss(st[0] + .3, st[0] + 1.8, rt); it.face = lerp(it.face, Math.sign(P1.X - it.X) || 1, k); it.back = lerp(it.back, .62, k); } }
  // Peter's step into the warmest light (confess) — under the shadows, so a shadow stays with its man while the light grows (7차: the
  // screen glow washed Jesus's shadow out before the figure)
  const glow = mode === 'confess' ? (O.glow != null ? O.glow : ss(3.2, 4.6, u) * (1 - .3 * ss(6.2, 8, u))) : 0, spread = O.spread || 0, P0 = items.find(it => it.b.peter);
  if (glow > 0 && P0) { const [px, py] = sc(P0.X, P0.Y - P0.h * .3), rr = .2 * R0 * z; ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(px, py, 0, px, py, rr);
    g.addColorStop(0, `rgba(255,214,140,${.75 * glow})`); g.addColorStop(.4, `rgba(255,190,120,${.3 * glow})`); g.addColorStop(1, 'rgba(255,170,100,0)'); ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, 2 * rr, 2 * rr);
    const [fx2, fy2] = sc(P0.X, P0.Y), pr = P0.h * z * 1.3, g3 = ctx.createRadialGradient(fx2, fy2, 0, fx2, fy2, pr); g3.addColorStop(0, `rgba(255,226,160,${.7 * glow})`); g3.addColorStop(1, 'rgba(255,200,130,0)');
    ctx.save(); ctx.translate(fx2, fy2); ctx.scale(1, .4); ctx.translate(-fx2, -fy2); ctx.fillStyle = g3; ctx.fillRect(fx2 - pr, fy2 - pr, 2 * pr, 2 * pr); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; }   // a pool of sun on the road where he stands
  // (kingdom N121b) the gold spreads out from where he stands over the whole hillside: a warm wash with a soft brighter front, in world
  // units (in the close view it fills the frame at once; the pull-back shows its edge still travelling out over the far fields)
  if (spread > 0 && P0) { const [px, py] = sc(P0.X, P0.Y), R = lerp(.12, 1.9, ss(0, 1, spread)) * R0 * z, a = ss(0, .2, spread), [, hy] = sc(0, hz);
    ctx.save(); ctx.beginPath(); ctx.rect(0, hy - .02 * H, W, H); ctx.clip(); ctx.translate(px, py); ctx.scale(1, .6); ctx.translate(-px, -py);
    // overlay lifts the fields' own colours (the pastel strokes keep their texture), a little screen for the glow; a long soft falloff, no edge
    for (const [op, k] of [['overlay', .38], ['screen', .14]]) { ctx.globalCompositeOperation = op; const g = ctx.createRadialGradient(px, py, 0, px, py, R);
      g.addColorStop(0, `rgba(255,206,130,${k * a})`); g.addColorStop(.5, `rgba(255,200,126,${k * a * .85})`); g.addColorStop(.8, `rgba(255,196,124,${k * a * .4})`); g.addColorStop(1, 'rgba(255,196,124,0)');
      ctx.fillStyle = g; ctx.fillRect(px - R, py - R, 2 * R, 2 * R); }
    ctx.restore();
    // the far hills and the snow catch it last: a warm band along the horizon grows
    const hb = ss(.35, 1, spread); if (hb > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(px, hy); ctx.scale(1, .12); const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.1 * W); g2.addColorStop(0, `rgba(255,214,150,${.2 * hb})`); g2.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g2; ctx.fillRect(-1.2 * W, -1.2 * W, 2.4 * W, 2.4 * W); ctx.restore(); } }
  // shadows: long and running up the road ahead of each (from the low sun behind us) — every one his own silhouette, long and slim, the
  // same direction and the same depth for all (관리자 2026-11-14: Jesus's and Peter's were pale blobs pointing elsewhere; the pool of
  // light under Peter washed theirs out, so in the pool they are drawn a little stronger)
  if (shLen > 0 && shA > 0) { const sh = RCP.shC, sg = sh.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, sh.width, sh.height); sg.fillStyle = 'rgb(84,72,124)';
    const nrm = [-shD[1], shD[0]];
    for (const it of items) { const [px, py] = sc(it.X, it.Y), h = it.h * z, Ls = h * shLen * .62;   // his own silhouette laid down along the road from his feet
      const Ps = (x, y) => [px + shD[0] * (-y) * Ls + nrm[0] * x * h * .75, py + shD[1] * (-y) * Ls + nrm[1] * x * h * .75 + .015 * h];
      sg.fill(rcPerson(Ps, Object.assign({}, it.b.o, { face: 1, back: 1, ph: it.ph, walk: it.walk, staff: false }))); }
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.min(.62, shA * 2.6 * (1 + .45 * glow)); ctx.drawImage(sh, 0, 0, W, H); ctx.restore(); }   // one layer: where shadows overlap it is no darker
  // the figures, on their own layer (grained like pastel), nearest last
  const fl = RCP.fl, g = fl.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  const rimA = 1 - .55 * ss(.6, .95, T), land = C('land');
  for (const it of items) { const [px, py] = sc(it.X, it.Y), h = it.h * z, P = (x, y) => [px + x * h, py + y * h], o = rcLook(it.b, Object.assign({}, it.b.o, { face: it.face, ph: it.ph, walk: it.walk, back: it.back, wind: .01 * Math.sin(rt * 2.1 + it.b.ph0), lean: it.lean, headX: it.headX, breath: it.breath, stride: it.stride }), land);
    // a thin rim on the lit side only (관리자 2026-11-14: the wide offset rim read as a white double outline round Jesus and Peter)
    const path = rcPerson(P, o); rcFigure(g, path, P, o, rgb(mix(Pilot.hex(it.b.body).map((c, k) => c * land[k] / 255), [236, 190, 130], it.b.peter ? .45 * glow : .22 * spread)), light, Lt, Math.max(1.1, .011 * h), clamp(rimA * (it.b.peter || it.b.jesus ? .6 : .85)));
    rcProbe(it.b, it.i, { x: px, y: py, h, head: P(it.lean * .9 + .012 * it.face + it.headX, -.9 - it.breath), feet: path.feet, hands: (path.joints || []).map(j => j.wr), walk: it.walk, shot: mode, cam: [W / 2 - fx * z, H / 2 - fy * z, z] });
    if (it.b.jesus) RCP.lastJesus = [px, py, h]; }
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .12; g.fillStyle = g.createPattern(RCP.grain, 'repeat'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  ctx.drawImage(fl, 0, 0);
  if (glow > 0 && P0) { const [px, py] = sc(P0.X, P0.Y - P0.h * .5), rr = .55 * R0, g = ctx.createRadialGradient(px, py, .04 * R0, px, py, rr); g.addColorStop(0, 'rgb(255,255,255)'); const gs = glow * (1 - .85 * spread); g.addColorStop(1, `rgb(${255 - 28 * gs | 0},${255 - 28 * gs | 0},${255 - 18 * gs | 0})`);   // the rest a shade under: he is the brightest (until the light spreads over all)
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const g4 = ctx.createRadialGradient(px, py, 0, px, py, .7 * R0); g4.addColorStop(0, `rgba(255,210,140,${.18 * glow})`); g4.addColorStop(1, 'rgba(255,200,130,0)'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g4; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  rcExpose(ctx, T);
  rcFinish(ctx, T, L.band);
  ctx.restore();
}

// exposure: the bright gold frames are held down (the picture lives in the middle values); the dusk is left as it is
function rcExpose(ctx, T) { const e = Pilot.lerp(.76, 1, Pilot.ss(.2, .75, T)); if (e < 1) { const { W, H } = Pilot, v = Math.round(255 * e); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${v},${v},${Math.min(255, v + 6)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; } }
// the paper, the words' band kept calm, a soft vignette
function rcFinish(ctx, T, band) {
  const { W, H } = Pilot, V = Pilot.ori === 'v';
  { const y0 = H * (band - .01), y1 = H * (band + (V ? .07 : .06)), g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(40,32,70,0)'); g.addColorStop(1, 'rgba(40,32,70,.5)'); ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0); ctx.fillStyle = 'rgba(40,32,70,.5)'; ctx.fillRect(0, y1, W, H - y1); }
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .5; ctx.drawImage(RCP.paper, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const vg = ctx.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .45, W / 2, H * .45, Math.hypot(W, H) * .62); vg.addColorStop(0, 'rgba(24,18,44,0)'); vg.addColorStop(1, 'rgba(24,18,44,.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

// 'protest' (마 16:22 "베드로가 예수를 붙들고 항변하여 … 주여 그리 마옵소서 이 일이 결코 주께 미치지 아니하리이다"), a wide side view of the
// road (관리자 2026-11-14 승인 — three rounds from behind failed: there the man truly in front of him is hidden, so Peter ended up beside
// him and it read as two men walking side by side). Rose → violet; Jerusalem small on the right horizon, the last light on the horizon
// between them and the city. Jesus, small, walks right toward the city — seen from the side only as a hooded shape (the cloth drawn forward
// over his head: a soft round silhouette, no face, no nose or brow line at any frame) — slows and stands still. Peter comes hurrying from
// behind (from the left: out of 'foretell'), passes him, turns round in the road right in front of him — facing him, seen from the side —
// and stops with both arms spread wide, palms open toward him, leaning in, barring the way (u 1.2–2.3, "주여 그리 마옵소서"); then steps
// in and takes hold of him — one hand on his arm at the elbow, the other on his
// forearm — leaning in, pleading, his head shaking a little (u 2.4–, "이 일이 결코 주께 미치지 아니하리이다"). Both small (≈ 14–15% of
// the frame's height) and left of centre; the gap between them and their gestures read at once against the sky.
const rcRem = (a, b, u) => u < b ? (b - u) - (rcSsI(a, b, b) - rcSsI(a, b, u)) : 0;   // the way still to go when a pace of 1 eases to 0 over a → b
function rcProtest(ctx, u, T, C, rt = u) {   // (kingdom) u = the warped action clock, rt = real seconds into the shot (camera, light, wind, the pleading pulse); RCP.pq = { pace, quiet, len }
  const { ss, clamp, lerp, rgb, mix } = Pilot, L = RCP.L, { W, H, V } = L, SV = RCP.sv, hS = SV.hS, hz = SV.hz, fy = SV.fyS;
  const xJs = (V ? .3 : .36) * W, gapB = .66 * hS, gapP = .6 * hS;   // close enough to hold him, a strip of road still between them   // where he stops; Peter's place barring him, then holding him
  const PQ = RCP.pq || { pace: 1, quiet: 99, len: 5 }, z = 1 + .11 * ss(-.5, PQ.len + .5, rt), ax = xJs + .3 * hS, ay = fy - .5 * hS, S = (x, y) => [ax + (x - ax) * z, ay + (y - ay) * z];   // a slow push in
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  const [, hy] = S(0, hz), lastA = 1 - .35 * ss(PQ.len * .45, PQ.len, rt);
  // the sky: rose → violet, the last light low on the right
  { const g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, rgb(C('top'))); g.addColorStop(.55, rgb(C('mid'))); g.addColorStop(1, rgb(C('hor'))); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .5; ctx.drawImage(RCP.skyHatch, 0, Math.min(0, hy - RCP.skyHatch.height)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  { const cg = RCP.cloudT.getContext('2d'), cw = RCP.cloudT.width, ch = RCP.cloudT.height; cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, cw, ch); cg.drawImage(RCP.clouds, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = rgb(mix(C('hor'), [255, 220, 210], .3)); cg.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = .7; ctx.drawImage(RCP.cloudT, -.2 * W - (rt + 4) * 5, hy - L.hz * 1.02, cw, L.hz); ctx.globalAlpha = 1; }
  const [gx, gy] = S(SV.glowX, hz);
  { ctx.globalCompositeOperation = 'screen'; const R = (V ? .5 : .36) * W, g = ctx.createRadialGradient(gx, gy, 0, gx, gy, R); g.addColorStop(0, `rgba(255,204,150,${.7 * lastA})`); g.addColorStop(.3, `rgba(240,150,130,${.26 * lastA})`); g.addColorStop(1, 'rgba(200,120,140,0)');
    ctx.fillStyle = g; ctx.fillRect(gx - R, gy - R, 2 * R, 2 * R);
    ctx.save(); ctx.translate(gx, gy); ctx.scale(1, .14); const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, .8 * W); g2.addColorStop(0, `rgba(255,196,150,${.4 * lastA})`); g2.addColorStop(1, 'rgba(255,190,150,0)'); ctx.fillStyle = g2; ctx.fillRect(-W, -W, 2 * W, 2 * W); ctx.restore();
    ctx.globalCompositeOperation = 'source-over'; }
  { const pl = RCP.sland, [x0, y0] = S(-(pl.width - W) / 2, -(pl.height - H) / 2); ctx.drawImage(pl, x0, y0, pl.width * z, pl.height * z); }
  // the small city on the horizon at the road's end — the same Jerusalem as in 'foretell': a dark silhouette, the last light in its gate
  { const ct = RCP.city, Fv = RCP.fv, k = (V ? .5 : .62) * z, col = mix(mix(C('hor'), C('mid'), .35), [56, 42, 82], .86), [cx, cy] = S(SV.cityX, hz + .002 * H);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, hy + 1); ctx.clip(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-Fv.vx, -ct.cb);
    ctx.fillStyle = rgb(col); ctx.fill(ct.p); ctx.fillStyle = rgb(mix(C('light'), [255, 236, 196], .3), .9 * lastA); ctx.fill(ct.ar); ctx.restore(); }
  ctx.globalCompositeOperation = 'multiply'; { const g = ctx.createLinearGradient(0, hy - .01 * H, 0, hy + .08 * H); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, rgb(C('land'))); ctx.fillStyle = g; ctx.fillRect(0, hy - .01 * H, W, H); } ctx.globalCompositeOperation = 'source-over';
  { const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, .3 * H); g.addColorStop(0, `rgba(255,200,160,${.26 * lastA})`); g.addColorStop(1, 'rgba(255,190,150,0)'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, gy, W, .3 * H); ctx.globalCompositeOperation = 'source-over'; }

  // where they are: Jesus walks at .6 body heights a second and eases to a stop at u 1.5; Peter hurries at 1.9 and stops at u 1.3 in front
  // of him, turned round (u 1.0–1.3); at u 2.3–2.85 he steps in close
  const xJ = xJs - .6 * hS * rcRem(.7, 1.5, u), wJ = 1 - ss(.75, 1.5, u), phJ = 12 * xJ / hS;
  const zP = 1.03, hP = hS * zP, fyP = fy + SV.cH * hS * (zP - 1), step = ss(2.05, 2.6, u), xP = xJs + gapB + 1.9 * hS * rcRem(.95, 1.3, u) - (gapB - gapP) * step;   // (kingdom 10-4 fix) he comes back toward him from the right, already facing him: no turn, no pose blend
  const run = 1 - ss(.95, 1.3, u), phP = 9 * xP / hS, turn = ss(1.0, 1.32, u), spread = ss(1.08, 1.5, u), hold = ss(2.1, 2.75, u);
  const life = ss(2.5, 3.1, u) * (1 - ss(PQ.quiet, PQ.quiet + 1.6, rt)), ph6 = rt * 4.6, tug = life * (.5 + .5 * Math.sin(ph6 - .7));
  const land = C('land'), tint = (c, k = .22) => rgb(mix(Pilot.hex(c).map((v, j) => v * land[j] / 255), [52, 40, 74], k)), light = rgb(mix(C('light'), [255, 224, 186], .45), 1);
  const Pj = (x, y) => S(xJ + x * hS, fy + y * hS), Pp = (x, y) => S(xP + x * hP, fyP + y * hP), loc = ([cx, cy]) => [((cx - ax) / z + ax - xP) / hP, ((cy - ay) / z + ay - fyP) / hP];
  const sJ = hS * z, sP = hP * z;
  // Jesus: from the side, hooded; his near arm hangs and swings; once Peter takes hold, his forearm is drawn out a little toward him
  const jo = { w: RC_JESUS.w, profile: true, hood: true, face: 1, ph: phJ, walk: wJ, lean: .008 * wJ, hem: 1.03, wind: .01 * Math.sin(rt * 2.1), headK: .72, armShade: .45, stride: 1 };   // (kingdom #141) stride 1: he stops on his last step, feet planted   // (kingdom 10-4 fix) adult head size; the sleeve a clear shade darker so the arm reads
  const jesus = rcPerson(Pj, jo), shJ = Pj(.008 * wJ * .8 * 1.05, -.765);
  const tgJ = Pj(lerp(.17 + .06 * Math.sin(phJ + Math.PI) * wJ, .33 + .012 * tug, hold), lerp(-.47, -.52 - .006 * tug, hold)), aJ = rcIK(shJ, tgJ, .18 * sJ, .172 * sJ, 1);
  { const p = new Path2D(); rcLimb(p, shJ, aJ.el, .05 * sJ, .046 * sJ); rcLimb(p, aJ.el, aJ.wr, .046 * sJ, .038 * sJ); jesus.addPath(p); jesus.arm.addPath(p);
    const hd = new Path2D(); hd.ellipse(aJ.wr[0], aJ.wr[1] + .01 * sJ, .026 * sJ, .032 * sJ, 0, 0, 6.283); jesus.hd.addPath(hd); jesus.addPath(hd); }
  rcLook({ jesus: true, hc: RC_JESUS.hc, band: RC_JESUS.band }, jo, land); jo.hcCol = rgb(mix(Pilot.hex(RC_JESUS.hc).map((v, j) => v * land[j] / 255), [52, 40, 74], .22));   // backlit: the hood a shade down too
  // Peter running (from the side, leaning into it, the near arm swinging) …
  const poR = { w: RC_PETER.w, profile: true, face: 1, beard: true, ph: phP, walk: (.75 + .5 * Math.min(1, PQ.pace)) * run, lean: (.03 + .05 * Math.min(1, PQ.pace)) * run, hem: 1 };   // (kingdom) a hurried stride at the slower pace, not a slow-motion run
  const peterR = null;   // (kingdom 10-4 fix: the running and front-view poses are not drawn — one pose only, moving continuously)
  if (peterR) { const sh = Pp(.08 * run * .8 * 1.05, -.765), tg = Pp(.05 + .15 * Math.sin(phP + Math.PI) * run, -.48 + .05 * run), a = rcIK(sh, tg, .18 * sP, .172 * sP, 1), p = new Path2D();
    rcLimb(p, sh, a.el, .05 * sP, .046 * sP); rcLimb(p, a.el, a.wr, .046 * sP, .038 * sP); peterR.addPath(p); peterR.arm.addPath(p);
    const hd = new Path2D(); hd.ellipse(a.wr[0], a.wr[1] + .01 * sP, .026 * sP, .032 * sP, 0, 0, 6.283); peterR.hd.addPath(hd); peterR.addPath(hd); rcLook({ hc: RC_PETER.hc, band: RC_PETER.band, hairCol: RC_PETER.hair }, poR, land); }
  // … then turning round to him: for a moment seen a little from the front, his head to him, the arms starting to open
  const pl = -.03 * spread - .1 * hold - .015 * tug, rest = [[-.18, -.405], [.18, -.405]], wide = [[-.56, -.6], [.56, -.6]];   // wide: past his reach, so the arms are straight
  const toSh = loc(Pj(.17 + .006 * tug, -.6)), toWr = loc(aJ.wr);   // his arm at the elbow (higher up the hand rose by his face like a wave), his forearm
  const reach = [0, 1].map(s => { const sp = [lerp(rest[s][0], wide[s][0], spread), lerp(rest[s][1], wide[s][1], spread)], h2 = s ? [toWr[0] - .01, toWr[1]] : toSh; return [lerp(sp[0], h2[0], hold), lerp(sp[1], h2[1], hold)]; });
  const poF = { w: RC_PETER.w, face: lerp(.6, -.85, turn), back: 0, beard: true, handT: true, reach, bend: [-1, 1 - 2 * ss(.1, .5, hold)], lean: pl, hem: 1,
    ph: Math.PI / 2 + Math.PI * step, walk: lerp(.45 * spread, .8, Math.sin(Math.PI * step)), headX: (-.008 + .006 * Math.sin(ph6 * 1.3)) * life, wind: .01 * Math.sin(rt * 2.3 + 2) };
  // (that front view only carries the moment of the turn, u 1.0–1.15) — then he is seen from the side, turned to Jesus (f -1, his beard
  // toward him; 관리자 9차: square to the camera with both arms straight out he read as a frozen scarecrow): leaning in, both arms spread
  // wide from the shoulders at an angle — the near arm toward him, the far arm back (a three-quarter spread), elbows a little bent, the
  // wide sleeves hanging from the forearms, palms open toward him — pumping a little as he pleads (never still); then (u 2.1–) his near
  // hand on Jesus's forearm and his far hand on his arm at the elbow, as before
  const k1 = ss(1.0, 1.06, u), k2 = ss(1.05, 1.15, u), peterF = null; if (peterF) rcLook({ hc: RC_PETER.hc, band: RC_PETER.band, hairCol: RC_PETER.hair }, poF, land);
  let peterS = null, farS = null; const poS = { w: RC_PETER.w, profile: true, face: -1, beard: true, hem: 1, headK: .72, stride: .9, ph: phP + Math.PI * step, walk: Math.max(.8 * Math.sin(Math.PI * step), (.75 + .4 * Math.min(1, PQ.pace)) * run), wind: .01 * Math.sin(rt * 2.3 + 2) };
  { const f = -1, live = ss(1.3, 1.75, u) * (1 - hold), pu = Math.sin(rt * 5.2), pu2 = Math.sin(rt * 2.5 + .8);   // the pleading pulse
    // (kingdom #141) anticipation: a small draw-back of the arms and a lean away just before each move; follow-through: a little past, then settle
    const bmp = (a0, w) => { const k = clamp((u - a0) / w); return Math.sin(Math.PI * k) ** 2; }, ant1 = bmp(.88, .24), ov1 = bmp(1.45, .32) * (1 - hold), ant2 = bmp(1.9, .17), ov2 = bmp(2.68, .3);
    const l = -(.055 * spread + .036 * live * (.5 + .5 * pu) + .06 * hold + .015 * tug + .045 * run - .03 * ant1 - .025 * ant2 + .02 * ov1 + .02 * ov2); poS.lean = l;
    const bob = -.014 * Math.abs(Math.sin(poS.ph)) * poS.walk, shL = [[.012 * f + l * .755 * 1.05, -.755 + bob], [-.035 * f + l * .775 * 1.05, -.775 + bob]];   // near, far shoulder (local)
    const gripL = [[toWr[0] + .01, toWr[1] - .004], toSh], wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
    const arms = [0, 1].map(s => { const sh = shL[s], gp = gripL[s], gA = Math.atan2(gp[1] - sh[1], gp[0] - sh[0]), gR = Math.min(.35, Math.hypot(gp[0] - sh[0], gp[1] - sh[1]));
      // polar targets round the shoulder: hanging (down) → spread (near: forward toward him a little above the shoulder; far: back, higher) →
      // the grip (the far arm swings down and forward, its elbow bend easing through straight so it never flips)
      const aW = s ? -.12 - .1 * pu2 * live : Math.PI - .02 + .11 * pu * live, aG = gA + 2 * Math.PI * (gA < 0);   // wrists about shoulder high, the arms out
      const A = lerp(lerp(Math.PI / 2 + (s ? -1 : 1) * .35 * Math.sin(phP) * run, aW, spread), aG, hold) + (s ? 1 : -1) * (.32 * ant1 + .2 * ant2) + (s ? -1 : 1) * .12 * ov1, R = lerp(lerp(.33, .335 - .01 * pu * live, spread), gR, hold) - .07 * ant2;
      const tg = Pp(sh[0] + Math.cos(A) * R, sh[1] + Math.sin(A) * R), a = rcIK(Pp(...sh), tg, .18 * sP, .172 * sP, s ? lerp(1, -1, hold) : lerp(-1, -.55, hold));
      const fa = Math.atan2(a.wr[1] - a.el[1], a.wr[0] - a.el[0]), open = -Math.PI / 2 + (s ? -.6 * f : .7 * f) + .1 * pu * live;   // palms toward him: the fingers up and forward (near) / up and out (far)
      return { sh: Pp(...sh), el: a.el, wr: a.wr, hA: open + wrapA(fa + .15 * (s ? -1 : 1) - open) * hold }; });
    RCP.pHands = arms.map(q => q.wr);
    // a sleeve: the upper arm tapering to the elbow, the forearm to the wrist, the wide cuff hanging under the forearm as it rises
    const sleeve = (p, J) => { const u1 = [J.el[0] - J.sh[0], J.el[1] - J.sh[1]], u2 = [J.wr[0] - J.el[0], J.wr[1] - J.el[1]], n1 = Math.hypot(...u1) || 1, n2 = Math.hypot(...u2) || 1;
      const c1 = [u1[0] / n1, u1[1] / n1], c2 = [u2[0] / n2, u2[1] / n2], up = c => { const n = [c[1], -c[0]]; return n[1] <= 0 ? n : [-n[0], -n[1]]; }, N1 = up(c1), N2 = up(c2), Ne = up([(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2]);
      const h1 = Math.abs(c1[0]), h2 = Math.abs(c2[0]), k = sP, at = (b, n, w, g = 0) => [b[0] + n[0] * w * k, b[1] + n[1] * w * k + g * k];
      const m1 = [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], m2 = [(J.el[0] + J.wr[0]) / 2, (J.el[1] + J.wr[1]) / 2];
      const pts = [at(J.sh, N1, .062), at(m1, N1, .052), at(J.el, Ne, .045), at(m2, N2, .04), at(J.wr, N2, .037), at(J.wr, N2, -.04, .085 * h2), at(m2, N2, -.046, .05 * h2), at(J.el, Ne, -.05, .025 * h1), at(m1, N1, -.056, .03 * h1), at(J.sh, N1, -.064, .012)];
      rcSmooth(p, pts); };
    // an open hand out of the cuff: the wrist, the palm, the fingers together, the thumb apart
    const hand = (p, J) => { const c = [Math.cos(J.hA), Math.sin(J.hA)], pn = [-c[1], c[0]], Q = (t, y) => [J.wr[0] + (c[0] * t + pn[0] * y) * sP, J.wr[1] + (c[1] * t + pn[1] * y) * sP];
      rcSmooth(p, [Q(-.012, -.017), Q(.02, -.022), Q(.05, -.02), Q(.085, -.011), Q(.098, .002), Q(.086, .013), Q(.052, .02), Q(.02, .02), Q(-.012, .016)]);
      const sd = J.hA > -Math.PI / 2 ? -1 : 1; rcLimb(p, Q(.022, sd * .016), Q(.05, sd * .036), .008 * sP, .0055 * sP); };
    peterS = rcPerson(Pp, poS); const sl = new Path2D(), hn = new Path2D(); sleeve(sl, arms[0]); hand(hn, arms[0]); peterS.addPath(sl); peterS.arm.addPath(sl); peterS.addPath(hn); peterS.hd.addPath(hn);
    farS = new Path2D(); const fs = new Path2D(), fh = new Path2D(); sleeve(fs, arms[1]); hand(fh, arms[1]); farS.addPath(fs); farS.addPath(fh); farS.arm = fs; farS.hd = fh;
    rcLook({ hc: RC_PETER.hc, band: RC_PETER.band, hairCol: RC_PETER.hair }, poS, land); }
  // long soft shadows to the left along the road from their feet (the last light is low on the right, beyond them)
  for (const [P0, s0] of [[Pj, sJ], [Pp, sP]]) { const [px, py] = P0(0, .01), Ls = 1.9 * s0; ctx.save(); ctx.translate(px, py); ctx.scale(1, .05); const sg = ctx.createLinearGradient(0, 0, -Ls, 0);
    sg.addColorStop(0, `rgba(54,42,86,${.42 * lastA})`); sg.addColorStop(.6, `rgba(54,42,86,${.2 * lastA})`); sg.addColorStop(1, "rgba(54,42,86,0)"); ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(-Ls / 2 + .06 * s0, 0, Ls / 2, .16 * s0 / .05 * .3, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
  // the figures (Jesus, then Peter, nearer by a step), a thin rim of the last light on the side toward it
  const fl = RCP.fl, g = fl.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  const rimA = clamp(.95 - .35 * ss(PQ.len * .45, PQ.len, rt)), Lt = [-1, .12];
  rcFigure(g, jesus, Pj, jo, rgb(mix(Pilot.hex(RC_JESUS.body).map((v, j) => v * land[j] / 255 * .86), [60, 46, 74], .3)), light, Lt, Math.max(1.1, .012 * sJ), rimA);
  const drawP = (x, path, o) => { if (path === peterS) rcFigure(x, farS, Pp, o, tint(RC_PETER.body, .34), light, Lt, Math.max(1.1, .012 * sP), rimA);   // the far arm behind him
    rcFigure(x, path, Pp, o, tint(RC_PETER.body), light, Lt, Math.max(1.1, .012 * sP), rimA); };
  // the turn: running → the front view → turned to him from the side (on a scratch layer each, so none shows through itself)
  // (the leading pose drawn last and solid, the others under it at up to twice their weight — so the body never goes see-through mid-turn)
  const layers = [[peterR, poR, run > 0 ? 1 - k1 : 0], [peterF, poF, k1 * (1 - k2)], [peterS, poS, 1]].filter(([p, , a]) => p && a > 0).sort((a, b) => a[2] - b[2]);
  if (layers.length === 1) drawP(g, layers[0][0], layers[0][1]);
  else { const pc = RCP.pc, q = pc.getContext('2d');
    layers.forEach(([path, o, a], i) => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); drawP(q, path, o);
      g.globalAlpha = i === layers.length - 1 ? 1 : Math.min(1, 2 * a); g.drawImage(pc, 0, 0); g.globalAlpha = 1; }); }
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .1; g.fillStyle = g.createPattern(RCP.grain, 'repeat'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  ctx.drawImage(fl, 0, 0);
  RCP.lastPose = { xJ, xP, gap: (xP - xJ) / hS };
  { const J = RCP.band.find(b => b.jesus), Pe = RCP.band.find(b => b.peter);
    rcProbe(J, 0, { x: Pj(0, 0)[0], y: Pj(0, 0)[1], h: sJ, head: Pj(.02, -.9), feet: jesus.feet, hands: [aJ.wr], walk: wJ, shot: 'protest', cam: [ax * (1 - z), ay * (1 - z), z] });
    if (peterS) rcProbe(Pe, 2, { x: Pp(0, 0)[0], y: Pp(0, 0)[1], h: sP, head: Pp(-.02, -.9), feet: peterS.feet, hands: RCP.pHands, walk: poS.walk, shot: 'protest', cam: [ax * (1 - z), ay * (1 - z), z], act: hold > .05 ? 'grip' : spread > .05 ? 'spread' : null, layers: layers.length }); }
  rcExpose(ctx, T);
  rcFinish(ctx, T, L.band);
  ctx.restore();
}

// 'foretell' (마 16:21 "그때로부터 예수께서 … 예루살렘에 올라가 …"; 막 10:32 "예수께서 그들 앞에서 가시는데 … 따르는 자들은 두려워하더라"), from
// behind the band (관리자 2026-11-14 "이 들판장면에서 너무 다들 가만히 서있는데 걸어가는장면일까?"): a walking scene from first frame to last.
// He walks on ahead up the road toward the small city on the horizon, steady, his back to us; the twelve follow on the road in a loose file
// two abreast (some at its edges), slower and hesitant — each slows and picks up again on his own beat, never standing still — so the gap
// between him and them opens; the low sun goes down beside Jerusalem and the city comes out of the haze as a silhouette, light in its gate.
// From u 5.4 Peter quickens out of the group toward him (he stops him in the road in 'protest'). D is depth (∝ distance), X across in body heights.
// The twelve: [X off the road's middle (the road is ±.8), D behind the first of them] by band index (1–12; 2 = Peter, in the first rank).
const RC_FILE = [null, [-.5, 0], [.12, .06], [.55, .28], [-.18, .33], [-.62, .58], [.26, .63], [.62, .86], [-.3, .92], [.08, 1.16], [-.64, 1.22], [.5, 1.44], [-.14, 1.5]];
const rcSsI = (a, b, t) => { if (t <= a) return 0; const w = b - a, x = Math.min(1, (t - a) / w); return w * (x ** 3 - x ** 4 / 2) + Math.max(0, t - b); };   // ∫ smoothstep
function rcForetell(ctx, u, T, C) {
  const { ss, clamp, lerp, rgb, mix } = Pilot, L = RCP.L, { W, H, V } = L, F = RCP.fv, { hp, vx, U } = F;
  const pz = ss(-.8, 8.8, u), z = 1 + .04 * pz, ax = vx - .07 * W, ay = hp + .07 * H;   // the camera: hardly a push (a push in cancelled his going away: 관리자 2026-11-14)
  const S = (x, y) => [ax + (x - ax) * z, ay + (y - ay) * z], cam = g => g.setTransform(z, 0, 0, z, ax - ax * z, ay - ay * z);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  const [, hy] = S(0, hp);
  // the sky, warm toward the sun
  { const g = ctx.createLinearGradient(0, hy - H * .62, 0, hy); g.addColorStop(0, rgb(C('top'))); g.addColorStop(.5, rgb(mix(C('top'), C('mid'), .5))); g.addColorStop(.85, rgb(C('mid'))); g.addColorStop(1, rgb(C('hor'))); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .5; ctx.drawImage(RCP.skyHatch, 0, Math.min(0, hy - RCP.skyHatch.height)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  // the low sun beside the city, going down toward the hills; its glow spreads along the horizon (the light is the one moving thing up there)
  const [sx, sy] = S(vx - (V ? .2 : .16) * U + .03 * U * pz, hp - (.06 - .046 * pz) * U), sun = C('light');
  { ctx.globalCompositeOperation = 'screen'; const R = (V ? .75 : .6) * W, g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R); g.addColorStop(0, rgb(sun, .8)); g.addColorStop(.12, rgb(sun, .42)); g.addColorStop(.45, rgb(mix(sun, C('mid'), .5), .14)); g.addColorStop(1, rgb(sun, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(1, .16); const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, W * .9); g2.addColorStop(0, rgb(sun, .5)); g2.addColorStop(1, rgb(sun, 0)); ctx.fillStyle = g2; ctx.fillRect(-W, -W, 2 * W, 2 * W); ctx.restore();
    ctx.globalCompositeOperation = 'source-over'; const rs = .021 * U * z; ctx.fillStyle = rgb(mix(sun, [255, 248, 228], .6)); ctx.beginPath(); ctx.arc(sx, sy, rs, 0, 6.283); ctx.fill(); }
  // clouds drifting, lit from below by the sun
  { const cg = RCP.cloudT.getContext('2d'), cw = RCP.cloudT.width, ch = RCP.cloudT.height; cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, cw, ch); cg.drawImage(RCP.clouds, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = rgb(mix(C('hor'), [255, 226, 200], .35)); cg.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = .8; ctx.drawImage(RCP.cloudT, -.2 * W - (u + 8) * 5, hy - L.hz * 1.05, cw, L.hz); ctx.globalAlpha = 1; }
  // the hills and the land, then the city on its rise
  ctx.save(); cam(ctx); ctx.drawImage(RCP.fland, F.ox, F.oy);
  { const ct = RCP.city, k = ss(.6, 4.6, u), col = mix(mix(C('hor'), C('mid'), .35), [56, 42, 82], .42 + .5 * k);
    ctx.fillStyle = rgb(col); ctx.fill(ct.p);
    ctx.fillStyle = rgb(mix(sun, [255, 236, 196], .3), .35 + .55 * k); ctx.fill(ct.ar);   // the light through its gate
    const g = ctx.createRadialGradient(vx, ct.cb - .02 * U, 0, vx, ct.cb - .02 * U, .05 * U); g.addColorStop(0, rgb(sun, .3 * k)); g.addColorStop(1, rgb(sun, 0)); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(vx - .05 * U, ct.cb - .07 * U, .1 * U, .1 * U); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  // the light on the land: the far fields shine toward the sun, the near ground is in the band's own shade (backlight); the road catches
  // the low sun all the way to the gate
  { ctx.globalCompositeOperation = 'multiply'; const lg = ctx.createLinearGradient(0, hy, 0, H); lg.addColorStop(0, rgb(C('land'))); lg.addColorStop(.25, rgb(mix(C('land'), [196, 176, 206], .3))); lg.addColorStop(1, rgb(mix(C('land'), [150, 128, 168], .55))); ctx.fillStyle = lg; ctx.fillRect(0, hy, W, H - hy);
    ctx.globalCompositeOperation = 'screen'; const sg = ctx.createLinearGradient(0, hy, 0, hy + .14 * H); sg.addColorStop(0, rgb(sun, .45)); sg.addColorStop(1, rgb(sun, 0)); ctx.fillStyle = sg; ctx.fillRect(0, hy, W, .14 * H);
    ctx.save(); cam(ctx); ctx.clip(F.road); ctx.setTransform(1, 0, 0, 1, 0, 0); const rg = ctx.createLinearGradient(0, hy, 0, hy + .3 * H); rg.addColorStop(0, rgb(mix(sun, [255, 240, 210], .4), .55)); rg.addColorStop(1, rgb(sun, 0)); ctx.fillStyle = rg; ctx.fillRect(0, hy, W, .3 * H); ctx.restore();
    ctx.globalCompositeOperation = 'source-over'; }
  // the band, all walking: he goes ahead at a steady pace (D .5/s); the twelve behind at .2/s, each slowing and picking up on his own slow
  // beat (speed 1 ± .5, never below a step). Seen from this high camera a man D away only clears the heads of men D′ away if D > 1.8 D′,
  // so he walks about twice as deep as their first rank (11.6 vs 6 → 16.4 vs 8): an empty stretch of road between him and them, widening.
  // Peter quickens out of them from u 5.4
  const landF = mix(C('land'), [168, 146, 184], .28), light = rgb(mix(sun, [255, 232, 196], .3)), rx = D => F.rx(F.Q / D), u0 = -.8;
  // (관리자 2026-11-14: he and the band kept the same distance, the band hardly moved — now he goes clearly smaller, D 11 → 21; the band
  // walks at a fifth of his pace; four of them stop for a moment and start again (막 10:32 "따르는 자들은 두려워하더라"), so the empty road
  // between him and them clearly widens; from u 5.4 (film 64.5) Peter breaks out and hurries after him, plainly gaining on the band and on him)
  const STOP = { 3: [3.0, 4.5], 4: [3.2, 4.6], 7: [1.4, 2.6], 10: [4.6, 5.9] }, bumpI = (a, b, t) => rcSsI(a, a + .4, t) - rcSsI(b, b + .4, t);
  const items = RCP.band.map((b, i) => { const fr = k => (b.ph0 * k) % 1;
    let D, X, walk, back = 1, face, lean = (b.o.lean || 0) * .6, ph, stride = null, legF = null, legB = null;
    if (b.jesus) { D = 11 + 1.1 * (u - u0); X = rx(D) - .04; walk = 1; face = .35; lean = .004; ph = b.ph0 + 5.5 * D; }
    // (kingdom #141) a man who stops keeps his last stride (feet planted); his sway pauses while he stands; Peter walks on steadily
    else { const [l0, db] = RC_FILE[i], vg = .22, om = 6.283 * (.12 + .07 * fr(3.7)), phi = b.ph0 * 2, st = STOP[i], hs = st ? 0 : (b.peter ? .1 * (1 - ss(4.6, 5.4, u)) : .36 + .14 * fr(5.3));   // (kingdom #141) Peter steady
      const bump = st ? ss(st[0], st[0] + .4, u) - ss(st[1], st[1] + .4, u) : 0, sf = (1 + hs * Math.sin(om * u + phi)) * (1 - bump);   // this man's pace now (1 = the band's)
      D = 6 - db + vg * (u - u0) - vg * hs / om * (Math.cos(om * u + phi) - Math.cos(om * u0 + phi)) - (st ? vg * (bumpI(st[0], st[1], u) - bumpI(st[0], st[1], u0)) : 0);
      walk = clamp(st ? 1 - bump : .45 + .55 * sf); stride = st ? 1 : null; ph = b.ph0 + 24 * D; X = rx(D) + l0 + .05 * Math.sin(.45 * (st ? u - (bumpI(st[0], st[1], u) - bumpI(st[0], st[1], u0)) : u) + b.ph0);   // (kingdom #141) the sway pauses while he stands
      const uE = st ? u - (bumpI(st[0], st[1], u) - bumpI(st[0], st[1], u0)) : u; face = .3 * Math.sin(uE * .6 + b.ph0); back = .9 + .1 * Math.sin(uE * .5 + b.ph0);
      if (st) { legF = face; legB = back; face = lerp(face, i % 2 ? -1 : 1, bump); back = lerp(back, .45, bump); }   // his legs keep their stance while he turns to look   // stopped, he looks aside (the two in the first ranks at each other)
      if (b.peter) { const k = ss(5.4, 6.6, u), ex = 2.4 * rcSsI(5.4, 6.0, u); D += ex; ph += 7 * ex; X = rx(D) + lerp(l0, .1, k); walk = Math.max(walk, ss(5.2, 5.7, u)); lean = lerp(lean, .03, k); back = 1; face = lerp(face, .2, k); } }
    const [x, y, h] = F.at(X, D); return { b, i, x, y, h, D, walk, back, face, lean, ph, stride, legF, legB }; }).sort((a, b) => b.D - a.D);
  const fl = RCP.fl, g = fl.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  const rimA = clamp(.95 - .4 * ss(.5, .9, T));
  for (const it of items) { const [px, py] = S(it.x, it.y), h = it.h * z, P = (x, y) => [px + x * h, py + y * h];
    g.fillStyle = 'rgba(40,30,60,.28)'; g.beginPath(); g.ellipse(px + .03 * h, py + .02 * h, .26 * h, .045 * h, 0, 0, 6.283); g.fill();   // short shade at the feet, toward us
    const o = rcLook(it.b, Object.assign({}, it.b.o, { face: it.face, back: it.back, ph: it.ph, walk: it.walk, lean: it.lean, wind: .012 * Math.sin(u * 2.3 + it.b.ph0), stride: it.stride, legF: it.legF, legB: it.legB }), landF);
    const dx = px - sx, dy = py - .8 * h - sy, dl = Math.hypot(dx, dy) || 1;
    const path = rcPerson(P, o); rcProbe(it.b, it.i, { x: px, y: py, h, head: P(0, -.9), feet: path.feet, hands: (path.joints || []).map(j => j.wr), walk: it.walk, shot: 'foretell', cam: [ax * (1 - z), ay * (1 - z), z] });
    rcFigure(g, path, P, o, rgb(Pilot.hex(it.b.body).map((c, k) => c * landF[k] / 255 * (it.b.jesus ? .9 : 1))), light, [dx / dl, dy / dl], Math.max(1.2, .024 * h), rimA);
    if (it.b.jesus) RCP.lastJesus = [px, py, h]; }
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .1; g.fillStyle = g.createPattern(RCP.grain, 'repeat'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  ctx.drawImage(fl, 0, 0);
  rcExpose(ctx, T);
  rcFinish(ctx, T, L.band);
  ctx.restore();
}

// ── 「kingdom」 10-4: the four modes on this film's lines ─────────────────────────────────────────────────────────────────────────
// Every time below comes from B (script.json `at` + the '/' piece times, built by the page); only the shot boundaries are line onsets.
// The shots join by hard cuts on the line onsets (each mode is a clearly different composition: high rise → behind the band → side view
// → the high rise at dusk), no dissolves (관리자 10-3: no ghosting).
// a monotone cubic (Fritsch–Carlson) through [x, y] keys, held outside: a clock that slows and quickens smoothly, never runs back
function rcMono(K, x) {
  const n = K.length; if (x <= K[0][0]) return K[0][1]; if (x >= K[n - 1][0]) return K[n - 1][1];
  const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  let i = 0; while (x > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], s = (x - K[i][0]) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * K[i][1] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * K[i + 1][1] + (s3 - s2) * h * m[i + 1];
}
const rcSS5 = (a, b, x) => { const t = Pilot.clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };   // smootherstep (camera/light starts and ends soft)
function rcBeats(B) {
  if (RCP.beatsOf === B) return RCP.beats; const { W, H } = Pilot, V = Pilot.ori === 'v', T0 = B.T0, r = x => x - T0;
  const turn = r(B.pc.N120[1]) - .2, step0 = r(B.N121) + .4, q = r(B.Q105), sp = r(B.N121b), te = r(B.N122);
  const Z = {   // confess: [rt, u of the 「그리스도」 clock] — walk at full pace, he stops and turns at the question, Peter steps out on N121
    uC: [[0, 1 - turn], [turn, 1.0], [step0, 3.3], [step0 + 1.7, 4.5], [te, 6.2]],
    // the camera over the shot (rt): wide from the rise → a slow push in while they walk → onto Peter as he steps into the light (≤ .2/s)
    // → held close and drifting through the quote → N121b a slow pull back and rise over the fields while the light spreads (≤ .15/s)
    cam: V ? [[0, .55 * W, .5 * H, 1.18], [turn, .585 * W, .5 * H, 1.3], [r(B.N121), .66 * W, .475 * H, 1.7], [q + .6, .75 * W, .456 * H, 3.2], [sp, .755 * W, .452 * H, 3.7], [sp + 3.6, .7 * W, .43 * H, 2.45], [te + .4, .64 * W, .42 * H, 1.5]]
           : [[0, .5 * W, .56 * H, 1.18], [turn, .53 * W, .56 * H, 1.3], [r(B.N121), .6 * W, .54 * H, 1.6], [q + .6, .69 * W, .522 * H, 2.6], [sp, .69 * W, .52 * H, 3.0], [sp + 3.6, .64 * W, .51 * H, 2.0], [te + .4, .55 * W, .48 * H, 1.12]],
    // the band settles round him during the quote: [start rt, half-step in body heights] by band index (1 = beside him in the first rank)
    settle: { 1: [q + .6, .45], 6: [q + 1.5, .4], 3: [q + 2.4, .5], 4: [q + 3.3, .35], 5: [q + 4.2, .4], 8: [q + 5.0, .3] },
    glow: [r(B.N121) + .2, r(B.N121) + 2.6], spread: [sp - .2, te - .5], te };
  const q6 = B.Q106 - B.N123, len = B.N124 - B.N123;
  const P = {   // protest: [rt, u] — the hurry past and the turn (pace ≈ .75), the arms spread barring him to the end of N123 (the pleading pulse
    // runs on real time), the step in and the grip as the quote begins ("주여 그리 마옵소서"), the tug, then a beat of the two standing
    uP: [[0, -.3], [2.2, 1.35], [q6 - .2, 1.98], [q6 + 1.6, 2.8], [len, 3.6]], quiet: len - 3.1, len };
  const F = { k: 8.9 / (B.N123 - B.N122) };   // foretell: the 「그리스도」 clock at .78 (u −.3 → 8.6): Peter breaks out of the band at u 5.4
  RCP.beatsOf = B; RCP.beats = { Z, P, F }; return RCP.beats;
}
function roadCaesarea(ctx, t, B) {
  const { ss } = Pilot, { Z, P, F } = rcBeats(B);
  if (t < B.N122) { const rt = t - B.T0;
    return rcScene(ctx, rcMono(Z.uC, rt), 'confess', { rt, cam: Z.cam, T: .04 + .1 * ss(0, Z.te, rt), glow: ss(Z.glow[0], Z.glow[1], rt), spread: rcSS5(Z.spread[0], Z.spread[1], rt), settle: Z.settle }); }
  if (t < B.N123) return rcScene(ctx, -.3 + (t - B.N122) * F.k, 'foretell');
  if (t < B.N124) { const rt = t - B.N123, u = rcMono(P.uP, rt), pace = (rcMono(P.uP, rt + .05) - rcMono(P.uP, rt - .05)) / .1;
    RCP.pq = { pace, quiet: P.quiet, len: P.len };
    return rcScene(ctx, u, 'protest', { rt, T: .62 + .12 * ss(-.5, P.len, rt) }); }
  return rcScene(ctx, t - B.N124, 'alone');
}

// ── the sound sheet (motion/films/actions.mjs, SOUND.md 만드는 방법 1) ──────────────────────────────────────────────────────────────
// roadCaesarea.actions(B) → [{ t, len, kind, what }] in FILM seconds (B = the page's BCAES, the block's clock is film time). Every time
// is read back through the same clocks roadCaesarea() draws with (rcBeats(B): confess Z.uC over rt, foretell u = −.3 + (t − N122)·F.k,
// protest P.uP over rt, alone u = t − N124): an action at u of a mode's own clock is placed at the film second where that clock reaches
// u. The u's are the modes' own: confess — the walk dies out as u reaches ts ≈ 1.1–1.2, he turns ss(.85, 1.7), Peter's step = rt
// [N121 + .4, + 1.7] (u 3.3 → 4.5), the half-steps settle[i] over 1.5 s; foretell — rcForetell's STOP table (copied below) and Peter
// out from u 5.2 / 5.4; protest — rcProtest: his stop ss(.75, 1.5), Peter's run to u 1.3, turn ss(1.0, 1.32), arms ss(1.08, 1.5), the
// pleading from 1.3 until the hold, the step ss(2.05, 2.6), the grip ss(2.1, 2.75), the tug from ss(2.5, 3.1) to P.quiet + 1.6 (rt);
// alone — the first star ss(1.2, 2.6). Keep in step with those functions when a beat there changes.
function rcInv(f, y, a, b) {   // the first x in [a, b] where the non-decreasing f reaches y (bisection)
  if (f(a) >= y) return a; if (f(b) < y) return b;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) >= y) b = m; else a = m; } return b; }
roadCaesarea.actions = function (B) {
  if (!B || typeof B !== 'object' || !B.pc || !B.pc.N120 || ![B.T0, B.N121, B.Q105, B.N121b, B.N122, B.N123, B.Q106, B.N124, B.END].every(v => typeof v === 'number')) return [];
  const { Z, P, F } = rcBeats(B), out = [], A = (t, t1, kind, what) => out.push({ t, len: Math.max(0, t1 - t), kind, what });
  // confess (N120 → N122)
  const tc = u => B.T0 + rcInv(rt => rcMono(Z.uC, rt), u, 0, Z.te), turn = Z.cam[1][0], q = B.Q105 - B.T0, sp = B.N121b - B.T0;
  A(B.T0, tc(1.15), 'act', 'the band of thirteen walks up the dusty road (many footsteps), dying out as they stop');
  A(tc(.85), tc(1.7), 'act', 'Jesus, in front, stops and turns toward them (a robe\'s rustle, far)');
  A(B.N121 + .4, B.N121 + 2.1, 'act', 'Peter takes two steps forward out of the band (dust)');
  A(B.T0 + Z.glow[0], B.T0 + Z.glow[1], 'light', 'the warmest sunlight falls on the spot where Peter stands');
  for (const [i, [a]] of Object.entries(Z.settle).sort((x, y) => x[1][0] - y[1][0])) A(B.T0 + a, B.T0 + a + 1.5, 'act', `a man of the band (${i}) takes a half-step in toward Peter, turning to him`);
  A(B.T0 + Z.spread[0], B.T0 + Z.spread[1], 'light', 'the gold spreads from where Peter stands over the whole hillside; the low sun and the horizon warm');
  A(B.T0 + sp, Math.min(B.N122, B.T0 + Z.te + .4), 'act', 'the camera pulls back and rises over the fields');
  // foretell (N122 → N123)
  const tf = u => B.N122 + (u + .3) / F.k, STOP = { 3: [3.0, 4.5], 4: [3.2, 4.6], 7: [1.4, 2.6], 10: [4.6, 5.9] };   // rcForetell's STOP (u)
  A(B.N122, B.N123, 'act', 'seen from behind: Jesus walks steadily on ahead toward the city; the band follows slowly, hesitant (uneven footsteps)');
  A(tf(.6), tf(4.6), 'light', 'the city comes out of the haze as a silhouette; the light in its gate\'s arch grows');
  for (const [i, [a, b]] of Object.entries(STOP).sort((x, y) => x[1][0] - y[1][0])) A(tf(a), tf(b + .4), 'act', `a man in the band (${i}) halts, looks aside, and walks on`);
  A(tf(5.2), B.N123, 'act', 'Peter breaks out of the band and hurries after him (quickening steps)');
  // protest (N123 → N124)
  const tp = u => B.N123 + rcInv(rt => rcMono(P.uP, rt), u, 0, P.len);
  A(B.N123, tp(1.3), 'act', 'Peter hurries past Jesus along the road (hurried steps on dust)');
  A(tp(.75), tp(1.5), 'act', 'Jesus\' steps slow to a stop');
  A(tp(1.0), tp(1.32), 'act', 'Peter turns round in the road in front of him (cloth swish)');
  A(tp(1.08), tp(1.5), 'act', 'Peter flings both arms wide, palms open, barring the way (sleeves)');
  A(tp(1.3), tp(2.1), 'act', 'Peter pleads, arms open (breath, sleeves)');
  A(tp(2.05), tp(2.6), 'act', 'Peter steps in to him');
  A(tp(2.1), tp(2.75), 'act', 'Peter grips his arm (cloth)');
  A(tp(2.5), B.N123 + P.quiet + 1.6, 'act', 'small pleading tugs at his arm, then stillness');
  // alone (N124 → N126)
  A(B.N124, B.END, 'act', 'violet dusk: the band walks on up the road, growing small (fading steps); Peter stands alone');
  A(B.N124 + 1.2, B.N124 + 2.6, 'light', 'the first star comes out');
  return out;
};
