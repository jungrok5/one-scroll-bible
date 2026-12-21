/* cast.js — the figures, props and sky every part of the 「그만하고 싶은가요」 MV shares, so the man, the visitor, the broom
   shrub and the coal fire look the same in S1–S6. Built on ShadowStage (kit-shadowstage.js, patched copy) in the 1440×1080
   picture space of frame.js. Load after lib.js, kit-shadowstage.js, frame.js.

   Motion rules (owner liked the v2 test; borrowed from 「kingdom」's shadow play): figures move ON ONES with continuous eased
   moves (no on2), jointed limbs with fixed bone lengths, planted feet (walk phase = distance ÷ stride, stop with closeStep,
   never blend a walk into a stand), a turn is the puppeteer's flip (the cut-out narrows to its edge and comes back mirrored).
   Light only ever from a source; the ONE saturated colour in the whole MV is the coals' ember red Cast.EMBER (#d8533a).
   A raised gesture swings on the arc about the shoulder: blend K.armTo's angle and reach, never the hand's x/y (a straight
   line from the shin up passes in front of the knees — the arm looks cut off and the elbow flips; owner #11).
   Ink on ink vanishes: keep figures' bodies against the sky / far layers, two figures ~1/3 body width apart, heads apart.

   const K = ShadowStage, man = Cast.Man({ G, s }), vis = Cast.Visitor({ G, s }) — G = the ground line (picture y), s = scale
   (1.25 ≈ 256 px standing on a 1080 picture).
   man.stride(x0, x1)                      a stride for a tired walk that stops with both feet down
   man.walk(t, W)                          tired walk, W = { t0, t1, x0, x1, stride, ease = .3 } (short stride, head low,
                                           heavy arms, bag bobbing); returns pose F (facing right)
   man.stop(W, k)                          the close-step after the walk (k 0..1 over ~.45 s), facing right
   man.standLeft(W)                        standing after the turn, facing left, same planted feet
   man.seated(x, feet, lean, nod, hipUp=17)  sitting on the ground facing left, knees up, hands round the shins
                                           (lean .95 nod .6 = slumped head on knees; lean .28 nod -.05 = sitting up)
   man.crouch(x, feet)                     half-way down (sinking to sit)
   man.lying(x, feet, { ang, pillow })     lying back toward the shrub, knees up (asleep); pillow = head on his arm
   man.walkAt(x, W)                        the same walk pose at position x (time the path yourself: pauses, eased starts)
   man.draw(ctx, F, { rim, flip, sx, clip })  person + shoulder bag; flip 0..1 = the turn (narrow → mirrored); sx −1 draws
                                           the pose mirrored about the hip; clip at G
   vis.pose(x, lean)                       the visitor ("누군가"): faceless hooded robe, kneeling on both knees facing right
   vis.handTarget(M)                       where its hand rests on the man's shoulder
   vis.draw(ctx, F, { appear, pal, rim })  appear 0..1: out of the haze (far-layer tint → ink)
   Cast.broom(x, gy, s, seed) → B; Cast.drawBroom(ctx, B)   the lone broom shrub (retama: thin whippy stems, short base)
   Cast.Fire({ x, y, s, loafDx, loafAt }) → fire; fire.draw(ctx, t, { glow, appear, pal, loaf })  coals on stones + a flat round loaf on
                                           the stones (loaf 0..1 = how much is left) + a water jar; fire.rim(glow, t, reach)
                                           → the rim light for person(); fire.loafTop → [x, y]
   Cast.glow(t, on, off, offDur)          coal glow: lights with the kit's stutter at `on`, dies over offDur from `off`
   Cast.town({ y, seed, scale }) → T; Cast.drawTown(ctx, T, pal, k(i), dy)   far town flat that keeps its windows
   Cast.night(ctx, t, { k, G, stars, moon: [x, y, r, a], cloud }) → pal       sky (time of day k 0..3), stars, moon, cloud
   Cast.toHex(rgbArray), Cast.EMBER */
(function () {
  const { clamp, lerp, ss, eo, eio, rng, mix, rgb, hex } = Pilot;
  const K = ShadowStage, C = K.C, TAU = Math.PI * 2;
  const Cast = {};
  Cast.EMBER = '#d8533a';
  // the slumped sit under the shrub / in the cave: sitting on the ground hugging his knees, the back only a little forward and the
  // head dropped onto the knees (owner 2026-12-21: lean .95 nod .6 read as lying face-down — 「쪼그려 앉아 고개를 숙인 느낌」)
  Cast.SLUMP = { lean: .5, nod: .85 };
  const toHex = Cast.toHex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');

  // ---------------------------------------------------------------- sky
  Cast.night = function (ctx, t, o) {
    const pal = K.sky(ctx, o.k, { y1: o.G });
    if (o.stars > 0) K.stars(ctx, o.stars, t, { y1: o.G - 260 });
    if (o.moon) { const [mx, my, mr, ma = .95] = o.moon; K.moon(ctx, mx, my, mr, pal, ma); }
    if (o.cloud) { const [cx, cy, cw] = o.cloud; K.cloud(ctx, cx, cy, cw, mix(pal.mid, pal.far, .4), 5); }
    return pal;
  };

  // ---------------------------------------------------------------- far town (the kit's townPath recipe, keeping its windows)
  Cast.town = function (o) {
    const W = K.W, H = K.H, p = new Path2D(), r = rng(o.seed), s = o.scale, x0 = -20, x1 = W + 20, hill = 22, sd = o.seed, wins = [];
    const hy = x => o.y - hill * (Pilot.fbm(x * .004 + sd * 3.7, sd * .9, 3) - .5) * 2;
    const base = []; for (let x = x0; x <= x1; x += 14) base.push([x, hy(x)]); base.push([x1, H + 300], [x0, H + 300]);
    K.addPoly(p, K.jag(base, 1, sd + 9, 10));
    let x = x0 + r() * 30, n = 0;
    const win = (wx, wy) => wins.push({ x: wx, y: wy, w: 8 * s, h: 10 * s });
    while (x < x1) {
      const kind = r(), w = (28 + r() * 30) * s, h = (22 + r() * 34) * s, y = Math.max(hy(x), hy(x + w)) + 6;
      if (kind < .1 && n > 1) {
        const tw = 18 * s, th = h + 40 * s;
        K.addPoly(p, K.jag([[x, y], [x, y - th], [x + tw / 2, y - th - 26 * s], [x + tw, y - th], [x + tw, y]], .7, 40 + n, 6));
        win(x + tw / 2 - 3.5 * s, y - th + 10 * s); x += tw + 4 * s;
      } else if (kind < .36) {
        const tr = (9 + r() * 9) * s, ty = hy(x + tr) - (12 + r() * 8) * s;
        K.addPoly(p, K.jag(K.circlePts(x + tr, ty, tr, 14), .7, 60 + n, 5)); K.addPoly(p, [[x + tr - 1.5 * s, ty], [x + tr + 1.5 * s, ty], [x + tr + 1.5 * s, hy(x + tr) + 6], [x + tr - 1.5 * s, hy(x + tr) + 6]]); x += 2 * tr + (r() < .5 ? 2 : 14) * s;
      } else if (kind < .52) {
        const cx = x + w * (.2 + r() * .5);
        K.addPoly(p, K.jag([[x, y], [x, y - h], [cx, y - h], [cx, y - h - 10 * s], [cx + 7 * s, y - h - 10 * s], [cx + 7 * s, y - h], [x + w, y - h], [x + w, y]], .7, 80 + n, 6));
        win(x + w * .22, y - h * .62); if (w > 40 * s) win(x + w * .62, y - h * .62); x += w + (r() < .5 ? 2 : 16) * s;
      } else {
        const rh = (12 + r() * 16) * s;
        K.addPoly(p, K.jag([[x, y], [x, y - h], [x + w / 2, y - h - rh], [x + w, y - h], [x + w, y]], .7, 100 + n, 6));
        if (w > 42 * s) { win(x + w * .2, y - h * .6); win(x + w * .62, y - h * .6); } else win(x + w / 2 - 3.5 * s, y - h * .6);
        x += w + (r() < .55 ? 2 : 18 + r() * 30) * s;
      }
      if (r() < .14) x += (30 + r() * 60) * s;
      n++;
    }
    return { path: p, wins: wins.filter(w => w.x > 10 && w.x < W - 20), scale: s };
  };
  // drawTown: the flat (haze colour pal.far) lowered by dy, window i lit k(i) 0..1 (use K.lightOn for the stutter)
  Cast.drawTown = function (ctx, T, pal, k, dy = 0) {
    ctx.save(); ctx.translate(0, dy);
    K.layer(ctx, T.path, pal.far, { liftA: .12 });
    T.wins.forEach((w, i) => { const a = k(i); if (a <= 0) return;
      K.halo(ctx, w.x + w.w / 2, w.y + w.h / 2, 26 * T.scale, K.GLOW, .5 * a);
      ctx.fillStyle = rgb(mix(pal.far, hex(C.amber), .92 * a)); ctx.fillRect(w.x, w.y, w.w, w.h); });
    ctx.restore();
  };

  // ---------------------------------------------------------------- the broom shrub (retama)
  Cast.broom = function (x, gy, sc, seed = 17) {
    const p = new Path2D(), r = rng(seed), fleck = new Path2D();
    K.addPoly(p, K.jag([[x - 15 * sc, gy + 4], [x - 9 * sc, gy - 14 * sc], [x - 12 * sc, gy - 30 * sc], [x - 3 * sc, gy - 24 * sc], [x + 2 * sc, gy - 36 * sc],
      [x + 7 * sc, gy - 22 * sc], [x + 14 * sc, gy - 28 * sc], [x + 10 * sc, gy - 12 * sc], [x + 16 * sc, gy + 4]], .8, seed, 5));
    const stem = (sx, sy, a0, len, w0, bend, droop, depth) => {
      const N = 14, L = [], R = []; let px = sx, py = sy, a = a0;
      const pts = [[px, py]];
      for (let i = 1; i <= N; i++) { const u = i / N; a = a0 + bend * u + droop * u * u * Math.sign(Math.sin(a0) || 1); px += Math.sin(a) * len / N; py -= Math.cos(a) * len / N; pts.push([px, py]); }
      for (let i = 0; i <= N; i++) {
        const q = pts[i], nq = pts[Math.min(N, i + 1)], pq = pts[Math.max(0, i - 1)], dx = nq[0] - pq[0], dy = nq[1] - pq[1], d = Math.hypot(dx, dy) || 1;
        const w = lerp(w0, .55 * sc, Math.pow(i / N, .8));
        L.push([q[0] - dy / d * w, q[1] + dx / d * w]); R.unshift([q[0] + dy / d * w, q[1] - dx / d * w]);
      }
      K.addPoly(p, L.concat(R));
      for (let i = 7; i <= N; i += 3) if (r() < .14) { const q = pts[i]; fleck.ellipse(q[0] + (r() - .5) * 4 * sc, q[1] + (r() - .5) * 4 * sc, 1.6 * sc, 3 * sc, r() * 3, 0, TAU); fleck.closePath(); }
      if (depth > 0) { const k = r() < .55 ? 1 : 0;
        for (let j = 0; j < k; j++) { const at = 4 + Math.floor(r() * 6), q = pts[at], side = r() < .5 ? -1 : 1;
          stem(q[0], q[1], a0 + bend * at / N + side * (.35 + r() * .35), len * (.32 + r() * .22), w0 * .45, bend * .5, droop * .6, depth - 1); } }
    };
    for (let i = 0, n = 34; i < n; i++) {
      const u = i / (n - 1), a0 = lerp(-1.0, .72, Math.pow(u, 1.1)) + (r() - .5) * .16;
      const len = (175 + r() * 135) * sc * (1 - .22 * Math.abs(a0));
      stem(x + (r() - .5) * 18 * sc, gy - (18 + r() * 16) * sc, a0 * .45, len, (1.7 + r() * 1.1) * sc, a0 * .55, (.35 + r() * .6) * Math.min(1, Math.abs(a0) * 1.6 + .2), 1);
    }
    return { p, fleck };
  };
  Cast.drawBroom = function (ctx, B, col = C.house) { K.layer(ctx, B.p, col, { liftA: .14, lift: [3, 4] }); ctx.fillStyle = col; ctx.fill(B.fleck); };

  // ---------------------------------------------------------------- the man (today's tired person = Elijah)
  const DRESS = { head: 'short', dress: 'coat' };
  Cast.Man = function ({ G, s }) {
    const M = { G, s, DRESS };
    M.stride = (x0, x1, nominal = 84) => K.stopStride(Math.abs(x1 - x0), nominal * s);
    M.walk = (t, W) => M.walkAt(K.walkAlong(t, W.t0, W.t1, W.x0, W.x1, W.stride, W.ease ?? .3).x, W);
    // walkAt(x, W): the tired-walk pose at position x on the path W (phase = distance from W.x0 ÷ stride) — for paths you
    // time yourself (pauses, eased starts); stop on a both-feet-down phase (distance = (n + .05) × stride, see stride())
    M.walkAt = function (x, W) {
      const f = W.x1 >= W.x0 ? 1 : -1, ph = Math.abs(x - W.x0) / W.stride;
      const F = Object.assign(K.walk(x, G, s, f, ph, W.stride, { lift: 8, lean: .13 }), DRESS);
      const sw = 5.5 * Math.sin(TAU * ph) * s, shN = K.shoulder(F, 1), shF = K.shoulder(F, 0);
      F.hands = [[shF[0] + f * 3 * s + f * sw, shF[1] + 71 * s], [shN[0] + f * 2 * s - f * sw, shN[1] + 71 * s]];
      F.tilt = .38 * f; F.bob = Math.sin(2 * TAU * ph);
      return F;
    };
    const endWalk = W => K.walk(W.x1, G, s, W.x1 >= W.x0 ? 1 : -1, Math.abs(W.x1 - W.x0) / W.stride, W.stride, { lift: 8, lean: .13 });
    M.stop = function (W, k) { const F = Object.assign(K.closeStep(endWalk(W), k), DRESS); F.ang = .09 * F.f; F.tilt = .42 * F.f; return F; };
    M.standLeft = function (W) {
      const E = K.closeStep(endWalk(W), 1), fx = E.feet.map(q => q[0]).sort((a, b) => b - a);
      return Object.assign(K.stand((fx[0] + fx[1]) / 2, G, s, -1, { lean: .06 }), DRESS, { feet: [[fx[0], G], [fx[1], G]], hip: [E.hip[0], E.hip[1]], tilt: -.3 });
    };
    M.kneeOf = function (F, i) {
      const { P } = K.frame(F), B = K.BODY, hp = P(i ? 3 : -3, 2), ank = [F.feet[i][0], F.feet[i][1] - B.ANK * F.s];
      return K.ik(hp, ank, B.THIGH * F.s, B.SHIN * F.s, (a, b) => a[1] < b[1] ? a : b);
    };
    M.handsOnShins = function (F) { F.hands = [0, 1].map(i => { const [kn, an] = M.kneeOf(F, i); return [lerp(kn[0], an[0], .3) + F.f * 6 * s, lerp(kn[1], an[1], .3) - 2 * s]; }); return F; };
    M.seated = function (x, feet, lean, nod, hipUp = 17) {
      const F = Object.assign({ s, f: -1, gy: G, hip: [x, G - hipUp * s], ang: -lean, feet: feet.map(q => q.slice()), toes: [0, 0], sit: true,
        hands: [null, null], tilt: -nod, sway: 0, hem: hipUp < 30 ? .62 : .4 }, DRESS);
      return M.handsOnShins(F);
    };
    M.crouch = (x, feet) => { const F = M.seated(x, feet, .62, .25, 48); F.sit = false; return F; };
    // lying back toward the shrub (facing up), knees up, hands on the chest — asleep
    // lying(x, feet, { ang = 1.42, pillow = false }): pillow → the near arm bent up under his head (head on an arm)
    M.lying = function (x, feet, o = {}) {
      const ang = o.ang ?? 1.42, F = Object.assign({ s, f: -1, gy: G, hip: [x, G - 11 * s], ang, feet: feet.map(q => q.slice()), toes: [0, 0], sit: true,
        hands: [null, null], tilt: .1, sway: 0, hem: ang }, DRESS);
      const { P } = K.frame(F); F.hands = [P(10, 34), o.pillow ? P(-14, 90) : P(12, 40)];
      return F;
    };
    // the shoulder bag: hangs from his back hip by gravity, rests on the ground when he sits
    M.bag = F => (c, col) => {
      const { P } = K.frame(F), a = P(-13, 8), bw = 26 * s, bh = 21 * s, b = F.bob || 0;
      let top = a[1] + 2 * s + b * 1.2 * s; const gx = a[0] - F.f * (6 * s);
      top -= Math.max(0, top + bh - G);
      c.fillStyle = col;
      const sh = P(-10, 58); c.lineWidth = 2.4 * s; c.strokeStyle = col; c.beginPath(); c.moveTo(gx - F.f * 3 * s, top + 2 * s); c.lineTo(sh[0] - F.f * 2 * s, sh[1]); c.stroke();
      c.fill(K.addPoly(new Path2D(), K.jag([[gx - bw / 2, top], [gx + bw / 2, top], [gx + bw / 2 + 1.5 * s, top + bh], [gx - bw / 2 - 1.5 * s, top + bh]], .6, 9, 5)));
      c.fillRect(gx - bw / 2 - 1, top - 1, bw * .55, 6 * s);
    };
    M.draw = function (ctx, F, o = {}) {
      if (o.bag !== false && !F.hold) F.hold = M.bag(F);
      ctx.save();
      if (o.clip !== false) { ctx.beginPath(); ctx.rect(-K.W, -K.H, 3 * K.W, G + 3 + K.H); ctx.clip(); }
      const u = o.flip || 0;
      if (u > 0 && u < 1) { const hx = F.hip[0]; ctx.translate(hx, 0); ctx.scale(Math.max(.07, Math.abs(Math.cos(Math.PI * u))), 1); ctx.translate(-hx, 0); }
      if (o.sx != null && o.sx !== 1) { const hx = F.hip[0]; ctx.translate(hx, 0); ctx.scale(o.sx, 1); ctx.translate(-hx, 0); }   // sx −1: the cut-out mirrored (e.g. looking back), about the hip
      K.person(ctx, F, { rim: o.rim });
      ctx.restore();
    };
    // head centre (for keeping two heads apart)
    M.head = F => { const { P } = K.frame(F), tilt = F.ang + (F.tilt || 0), N = P(3, 64), hu = [Math.sin(tilt), -Math.cos(tilt)]; return [N[0] + hu[0] * 22 * F.s, N[1] + hu[1] * 22 * F.s]; };
    return M;
  };

  // ---------------------------------------------------------------- the visitor (누군가 — a faceless hooded silhouette)
  Cast.Visitor = function ({ G, s }) {
    const V = { G, s };
    // kneeling on both knees, sitting back on the heels (nothing reaches forward along the ground), facing right
    V.pose = (x, lean, f = 1) => ({ s, f, gy: G, hip: [x, G - 40 * s], ang: lean * f, feet: [[x - f * 22 * s, G - 2 * s], [x - f * 16 * s, G - 2 * s]], toes: [.6, .6],
      kneel: [true, true], hands: [null, null], tilt: .12 * f, sway: 0, head: 'hood', dress: 'coat' });
    V.handTarget = M => K.frame(M).P(5, 54);
    V.rest = F => { const sh = K.shoulder(F, 1); return [sh[0] + F.f * 10 * s, sh[1] + 64 * s]; };
    V.draw = function (ctx, F, o = {}) {
      const a = o.appear ?? 1, col = o.pal ? toHex(mix(mix(o.pal.mid, o.pal.far, .5), hex(C.ink), a)) : C.ink;
      K.person(ctx, F, { col, rim: a > .6 ? o.rim : null });
    };
    V.head = F => { const { P } = K.frame(F), tilt = F.ang + (F.tilt || 0), N = P(3, 64), hu = [Math.sin(tilt), -Math.cos(tilt)]; return [N[0] + hu[0] * 22 * F.s, N[1] + hu[1] * 22 * F.s]; };
    return V;
  };

  // ---------------------------------------------------------------- the coal fire, the loaf, the jar (the ONE accent)
  Cast.glow = (t, on, off = Infinity, offDur = 2) => K.lightOn(t, on, .7) * (1 - eio((t - off) / offDur));
  Cast.Fire = function ({ x, y, s, loafDx = 30, loafAt = null }) {
    const Fi = { x, y, s }, stones = new Path2D();
    [[-30, 3, 13, 8], [-14, 7, 12, 7], [4, 8, 13, 7], [22, 6, 12, 7], [36, 2, 11, 7], [-36, -3, 9, 6], [40, -4, 9, 6]].forEach(([dx, dy, rx, ry], i) =>
      K.addPoly(stones, K.jag(K.circlePts(x + dx * s, y + dy * s, rx * s, 14, ry * s), 1, 90 + i, 5)));
    const jar = new Path2D(), jx = x + 70 * s, jb = y + 8 * s;
    K.addPoly(jar, K.jag([[jx - 10 * s, jb], [jx - 15 * s, jb - 12 * s], [jx - 14 * s, jb - 24 * s], [jx - 7 * s, jb - 31 * s], [jx - 5 * s, jb - 38 * s], [jx - 8 * s, jb - 41 * s],
      [jx + 8 * s, jb - 41 * s], [jx + 5 * s, jb - 38 * s], [jx + 7 * s, jb - 31 * s], [jx + 14 * s, jb - 24 * s], [jx + 15 * s, jb - 12 * s], [jx + 10 * s, jb]], .6, 7, 5));
    // the loaf: a flat round bread baked on the hot stones (19:6), lying on the stones beside the coals (loafDx, in s
    // units from the fire's centre; + = toward the jar) — a low dome with a rounded top (not a rim/bowl), two score marks.
    // loafAt [x, y] instead puts it on its own flat hot stone there (e.g. within the man's reach: "at his head", 19:6)
    const lx = loafAt ? loafAt[0] : x + loafDx * s, ly = loafAt ? loafAt[1] - 4 * s : y - 5 * s, LW = 20 * s, LH = (loafAt ? 6.5 : 8) * s, side = Math.sign(x - lx) || 1;
    const slab = loafAt ? [[-11, 6, 14, 7], [11, 7, 13, 6], [1, 9, 10, 5]].reduce((p, [dx, dy, rx, ry], i) => K.addPoly(p, K.jag(K.circlePts(lx + dx * s, ly + dy * s, rx * s, 14, ry * s), 1.2, 77 + i, 5)), new Path2D()) : null;   // two or three stones, not a plate
    Fi.loafTop = [lx, ly - LH];
    const loafPath = k => { const p = new Path2D(), w = LW * (.45 + .55 * k), h = LH * (.7 + .3 * k), cx = lx + side * (1 - k) * 6 * s;
      p.moveTo(cx - w, ly + 2 * s); p.bezierCurveTo(cx - w, ly - h * .9, cx - w * .5, ly - h * 1.25, cx, ly - h * 1.25); p.bezierCurveTo(cx + w * .5, ly - h * 1.25, cx + w, ly - h * .9, cx + w, ly + 2 * s); p.closePath(); return p; };
    Fi.rim = (glow, t, reach = 330 * s) => ({ x, y: y - 20 * s, a: glow * (.92 + .08 * Math.sin(t * 7.3)), reach });
    Fi.draw = function (ctx, t, o = {}) {
      const g = o.glow || 0, ap = o.appear ?? 1, loaf = o.loaf ?? 1;
      if (ap <= 0 && g <= 0) return;
      if (g > 0) { const fl = .9 + .1 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1);
        K.halo(ctx, x, y - 6 * s, 230 * s, K.GLOW, .75 * g * fl); K.groundPool(ctx, x, y - 18 * s, 300 * s, 70 * s, 1.5 * g * fl); }
      const ink = o.pal ? rgb(mix(o.pal.mid2, hex(C.ink), ap)) : C.ink;
      ctx.fillStyle = rgb(mix(hex(C.ink), [255, 190, 120], .55 * g)); ctx.save(); ctx.translate(-2.2 * s, 0); ctx.fill(jar); ctx.restore();
      ctx.fillStyle = ink; ctx.fill(jar); ctx.fillRect(jx + 9 * s, jb - 34 * s, 3.5 * s, 14 * s);
      ctx.save(); ctx.translate(0, -2 * s); ctx.fillStyle = rgb(mix(hex(C.ink), [255, 170, 100], .6 * g)); ctx.fill(stones); ctx.restore();
      ctx.fillStyle = ink; ctx.fill(stones);
      if (g > 0) { const r = rng(5);
        for (let i = 0; i < 9; i++) {
          const cx = x + (-24 + i * 6 + (r() - .5) * 4) * s, cy = y - (2 + r() * 5) * s, rr = (4 + r() * 3.5) * s, fl = .75 + .25 * Math.sin(t * (3 + r() * 4) + i * 1.7);
          if (!loafAt && Math.abs(cx - lx) < LW * .8) continue;   // no coal under the loaf
          ctx.fillStyle = rgb(mix(hex(C.ink), hex(Cast.EMBER), g * fl)); ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * .7, 0, 0, TAU); ctx.fill();
          if (i % 2) { ctx.fillStyle = rgb(hex(C.amber), g * fl * .85); ctx.beginPath(); ctx.ellipse(cx, cy - rr * .2, rr * .42, rr * .3, 0, 0, TAU); ctx.fill(); }
        } }
      if (slab) { ctx.save(); ctx.translate(side * 2 * s, -2 * s); ctx.fillStyle = rgb(mix(hex(C.ink), [255, 170, 100], .45 * g)); ctx.fill(slab); ctx.restore(); ctx.fillStyle = ink; ctx.fill(slab); }
      if (loaf > .02) {
        const lp = loafPath(loaf);
        ctx.save(); ctx.translate(side * 2.4 * s, -1.5 * s); ctx.fillStyle = rgb(mix(hex(C.ink), [255, 180, 110], .6 * g)); ctx.fill(lp); ctx.restore();   // glow on its coal side
        ctx.fillStyle = ink; ctx.fill(lp);
        if (g > 0) { ctx.strokeStyle = rgb(mix(hex(C.ink), [255, 190, 120], .35 * g)); ctx.lineWidth = 1.4 * s; ctx.beginPath();
          for (const d of [-.35, .1]) { ctx.moveTo(lx + d * LW * loaf - 4 * s, ly - LH * .75); ctx.lineTo(lx + d * LW * loaf + 4 * s, ly - LH * .95); } ctx.stroke(); }
      }
    };
    // a broken-off piece of the loaf, held at hand point p
    Fi.piece = (ctx, p, col = C.ink) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 2 * s, 9 * s, 4.5 * s, -.2, 0, TAU); ctx.fill(); };
    return Fi;
  };

  window.Cast = Cast;
})();
