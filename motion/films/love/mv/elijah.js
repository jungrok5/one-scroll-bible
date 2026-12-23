/* elijah.js — S1 + S2 of the 「그만하고 싶은가요」 MV as ONE continuous scene (song 0–68.2), drawn on the song clock so the
   join at 40.9 is seamless. s1.html (0–40.9) and s2.html (40.9–68.2) both run it. Part-owned (not a shared file).
   The look and beats are the v2 test the owner liked (「마음에 든다」), re-timed to the words (coordinator 2026-12-21, option b).
   1 Kings 19:3–8. All beats in SONG seconds (lyric times: sound/theme/mv-lyrics.json).

   verse 1    0–27.3   the lamp behind the screen comes up on dusk. A worn-out man (coat, shoulder bag) walks in past a far
                       town whose windows light one by one (none is his). L02 「돌아보니 광야였죠」: he stops and looks back
                       (the cut-out flips) — the windows go out, the town sinks, bare wilderness hills rise. L03 「로뎀나무 그늘
                       아래」: he walks on to a lone broom shrub. L04 「이제 그만 됐다 울었죠」: he turns, sinks down, head on his
                       knees, shoulders shaking (19:4 "It is enough").
   pre 1      27.3–40.9 night; he has fallen asleep. L05 「누군가 날 어루만지며」: a kneeling figure comes out of the haze, a hand
                       on his shoulder, the slow push-in. L06 「일어나서 먹으라 하셨죠」: he stirs. L07 「머리맡엔 구운 떡과 물 한 병」:
                       coals glow on stones (the one red), a flat loaf on hot stones and a jar by him (19:5–6).
   chorus 1   40.9–64.2 L09 「나 혼자라 느끼나요」: he lifts his head (the hand lets go — heads apart). L10 「로뎀나무 아래」: he
                       looks up into the branches. L11: he looks at the one beside him. L12 「다 말하지 않아도」: the hand points
                       him to the loaf; he takes a piece. L13 「그분은 다 아셨죠」: he eats, stars come out, he looks up.
   interlude  64.2–68.2 he lies down again, head on his arm (19:6); the coals die, the camera eases back, the lamp dims to a
                       near-black gate by 68.2 (S3 starts from there). */
(function () {
  const { clamp, lerp, ss, eo, eio, rng, mix, rgb, hex } = Pilot;
  const K = ShadowStage, C = K.C, FW = Frame.FW, FH = Frame.FH;
  const LY = { G: 838, s: 1.25, sA: 1.3, x0: -100, xEnd: 830, moon: [330, 300, 46], town: 1.25, zoom: 2.1 };
  const G = LY.G, S = LY.s, SA = LY.sA;
  const BT = {
    lamp: .15,
    walkA: [.6, 8.4], look: [9.0, 9.4], lookBack: [13.5, 13.9], walkB: [14.2, 19.6],
    stop: 19.6, turn: [20.15, 20.55], crouch: [20.75, 21.75], slump: [21.75, 22.55], sob: [22.6, 25.8],
    winOn: [1.0, 6.5], winOff: [9.4, 11.8], townDown: [10.4, 13.2], hillsUp: [10.8, 13.8],
    angel: [28.0, 29.5], hand: [29.4, 30.4], stir: [31.3, 33.3], fireIn: [34.3, 35.5], fire: 35.0,
    lift: [45.3, 46.9], letGo: [45.6, 46.6], branches: [48.6, 49.4], branchesDown: [50.2, 50.9], toHim: [51.1, 51.9], toHimEnd: [54.3, 55.0],
    offer: [55.8, 56.8], offerBack: [58.2, 59.0],
    reach: [56.9, 57.9], take: 57.9, bite1: [58.4, 59.1], lap1: [59.6, 60.3], bite2: [60.6, 61.2], lap2: [61.6, 62.2],
    lookUp: [62.2, 62.9], lookDown: [63.3, 63.9], stars2: [58.6, 62.8],
    lie: [64.4, 66.2], coalsOff: 64.9, coalsDur: 2.6, dim: [65.4, 68.2], pullBack: [64.2, 68.2],
  };
  const PUSH = { at: 28.6, dur: 5.0 };
  // landscape: the lyrics burn in over screen y 820–1040 (frame.js), so the h camera sits 70 px higher (feet above 800 in the
  // wide shots) and the push-in lands its focus at y 540, not 670 (coals, loaf, jar, hands above 800). Portrait as it was.
  const CAM = Frame.V ? { lift: 0, ty: FH * .62 } : { lift: 70, ty: 540 };
  let MAN, VIS, FIRE, LAND, TOWN, SHRUB, WALK, XP, XT, XM, XS, XA, XF, YF, FEET, LIT_ORDER = [], OFF_ORDER = [], STARS2 = [];

  // position along a path with an eased start (a) and stop (d): a trapezoid speed profile, 0..1
  const ramp = (u, a, d) => { u = clamp(u); const v = 1 / (1 - a / 2 - d / 2);
    return u < a ? v * u * u / (2 * a) : u > 1 - d ? 1 - v * (1 - u) * (1 - u) / (2 * d) : v * (u - a / 2); };
  const k01 = (s, [a, b]) => eio((s - a) / (b - a));

  // ---------------- the man ----------------
  const SLN = Cast.SLUMP.lean, SLD = Cast.SLUMP.nod, SL = () => MAN.seated(XM, FEET, SLN, SLD), UP = () => MAN.seated(XM, FEET, .28, -.05);
  function walkX(s) {
    if (s < BT.walkA[1]) return lerp(LY.x0, XP, ramp((s - BT.walkA[0]) / (BT.walkA[1] - BT.walkA[0]), 0, .3));
    return lerp(XP, LY.xEnd, ramp((s - BT.walkB[0]) / (BT.walkB[1] - BT.walkB[0]), .2, .3));
  }
  // the cut-out's x-scale: 1, flipped to look back (−1) at L02, back to 1 to walk on; and the turn at the shrub
  function manSX(s) {
    const k = k01(s, BT.look) - k01(s, BT.lookBack), c = Math.cos(Math.PI * k);
    return Math.sign(c || 1) * Math.max(.07, Math.abs(c));
  }
  function man(s) {
    if (s < BT.walkA[1] || (s >= BT.walkB[0] && s < BT.stop)) return MAN.walkAt(walkX(s), WALK);
    if (s < BT.walkB[0]) {   // the pause: both feet down where walk A ended; he looks back at the town
      const F = Object.assign(K.fromWalk(MAN.walkAt(XP, WALK)), MAN.DRESS), lk = k01(s, [BT.look[0], BT.look[1] + .6]) * (1 - k01(s, [BT.lookBack[0] - .5, BT.lookBack[0]]));
      F.tilt = lerp(.38, .02, lk); F.ang = lerp(.06, .02, lk); return F;
    }
    if (s < (BT.turn[0] + BT.turn[1]) / 2) return MAN.stop(WALK, (s - BT.stop) / .45);
    let F = MAN.standLeft(WALK);
    if (s < BT.crouch[0]) return F;
    if (s < BT.slump[0]) {
      const k = k01(s, BT.crouch), C2 = MAN.crouch(XM, FEET);
      F = K.mix(F, C2, k); F.sit = false; F.hands = [0, 1].map(i => C2.hands[i] && k > .55 ? [lerp(F.hands[i][0], C2.hands[i][0], ss(.55, 1, k)), lerp(F.hands[i][1], C2.hands[i][1], ss(.55, 1, k))] : F.hands[i]);
      return F;
    }
    if (s < BT.slump[1]) { const C2 = MAN.crouch(XM, FEET); C2.sit = true; F = K.mix(C2, SL(), k01(s, BT.slump)); F.hands = SL().hands; F.sit = true; return F; }
    if (s < BT.lift[0]) {
      // weeping (three slow heaves of the shoulders), then asleep (slow breath); at L06 he stirs and settles again
      const sob = s < BT.sob[1] ? Math.max(0, Math.sin(2 * Math.PI * (s - BT.sob[0]) / 1.05)) * (1 - ss(BT.sob[1] - 1.2, BT.sob[1], s)) * (s > BT.sob[0] ? 1 : 0) : 0;
      const breath = .012 * Math.sin(2 * Math.PI * s / 3.6) * ss(BT.sob[1], BT.sob[1] + 1, s);
      const st = Math.sin(Math.PI * clamp((s - BT.stir[0]) / (BT.stir[1] - BT.stir[0])));
      return MAN.seated(XM, FEET, SLN - .05 * sob + breath - .04 * st, SLD + .05 * sob - .1 * st);
    }
    if (s < BT.reach[0]) {
      // the lift in two moves: the back straightens first (the bowed head comes back, away from the visitor), then the head rises
      const u = (s - BT.lift[0]) / (BT.lift[1] - BT.lift[0]);
      F = MAN.seated(XM, FEET, lerp(SLN, .28, eio(u / .7)), lerp(SLD, -.05, eio((u - .35) / .65)));
      const br = k01(s, BT.branches) * (1 - k01(s, BT.branchesDown)), him = k01(s, BT.toHim) * (1 - k01(s, BT.toHimEnd));
      F.tilt += .42 * br + .16 * him; F.ang += .05 * br;   // f = −1: + tilt lifts the face
      return F;
    }
    // he leans to the loaf, takes a piece, eats (two bites), looks up at the stars, then lies back down
    const rk = k01(s, BT.reach) * (1 - eio((s - BT.take) / .6));
    F = MAN.seated(XM, FEET, lerp(.28, .86, rk), lerp(-.05, .2, rk));
    const lap = MAN.handsOnShins(MAN.seated(XM, FEET, .28, -.05)).hands[1];
    const loaf = [FIRE.loafTop[0], FIRE.loafTop[1] + 2 * S];
    const { P } = K.frame(F), tilt = F.ang + (F.tilt || 0), N = P(3, 64), hu = [Math.sin(tilt), -Math.cos(tilt)], hf = [F.f * Math.cos(tilt), F.f * Math.sin(tilt)];
    const mouth = [N[0] + hu[0] * 16 * S + hf[0] * 15 * S, N[1] + hu[1] * 16 * S + hf[1] * 15 * S + 6 * S];
    const bite = k01(s, BT.bite1) - k01(s, BT.lap1) + k01(s, BT.bite2) - k01(s, BT.lap2);
    let hand;
    if (s < BT.take) hand = [lerp(lap[0], loaf[0], rk), lerp(lap[1], loaf[1], rk)];
    else { const back = eio((s - BT.take) / .6), from = [lerp(loaf[0], lap[0], back), lerp(loaf[1], lap[1], back)]; hand = [lerp(from[0], mouth[0], bite), lerp(from[1], mouth[1], bite)]; }
    F.hands[1] = hand;
    F.piece = s >= BT.take && s < BT.lap2[1] ? hand : null;
    const lu = k01(s, BT.lookUp) * (1 - k01(s, BT.lookDown));
    F.tilt = lerp(F.tilt, .45, lu); F.ang = lerp(F.ang, -.12, lu);
    const lk = k01(s, BT.lie);
    if (lk > 0) { const L = MAN.lying(XM - 10 * S, FEET, { ang: 1.34, pillow: true }); F = K.mix(F, L, lk); F.sit = true; F.hem = lerp(.62, .9, lk); F.piece = null; }
    return F;
  }
  function visitor(s, M) {
    const k = k01(s, BT.hand), up = eio((s - BT.lift[0] + .45) / (BT.lift[1] - BT.lift[0]));   // sits back just before he lifts his head
    const off = k01(s, BT.offer), back = k01(s, BT.offerBack), bow = eio((s - BT.lie[0] - .4) / 1.8);
    const st = Math.sin(Math.PI * clamp((s - BT.stir[0] + .2) / (BT.stir[1] - BT.stir[0])));   // gives him room as he stirs
    const F = VIS.pose(XA, lerp(.2, .5, k) - .42 * up - .1 * off + .1 * back + .1 * bow - .1 * st);
    const tg = VIS.handTarget(M), rest = VIS.rest(F), sh = K.shoulder(F, 1), letGo = k01(s, BT.letGo);
    const onShoulder = [lerp(rest[0], tg[0], k * (1 - letGo)), lerp(rest[1], tg[1] - 3 * S, k * (1 - letGo))];
    const over = [FIRE.loafTop[0] - 18 * S, FIRE.loafTop[1] - 30 * S];   // the open hand held out over the loaf
    let h = [lerp(onShoulder[0], over[0], off), lerp(onShoulder[1], over[1], off)];
    h = [lerp(h[0], rest[0], back), lerp(h[1], rest[1], back)];
    K.reach(F, 1, h); K.reach(F, 0, [sh[0] + 22 * SA, sh[1] + 62 * SA]);
    if (off > .2 && back < .8) K.lookAt(F, FIRE.loafTop, .5); else K.lookAt(F, K.frame(M).P(10, 86), .5);
    return F;
  }
  function winK(s, i) {
    if (LIT_ORDER[i] == null) return 0;
    let k = K.lightOn(s, LIT_ORDER[i], .4); const off = OFF_ORDER[i];
    if (s >= off) { const st = [.45, .8, .2, .35, .08], j = Math.floor((s - off) * 15); k *= j < st.length ? st[j] : 0; }
    return k;
  }

  function init() {
    MAN = Cast.Man({ G, s: S }); VIS = Cast.Visitor({ G, s: SA });
    const stride = MAN.stride(LY.x0, LY.xEnd, 64);                     // a short, tired stride
    WALK = { x0: LY.x0, x1: LY.xEnd, stride };
    XP = LY.x0 + 6.05 * stride;                                       // the pause (looking back): both feet down
    const SL0 = MAN.standLeft(WALK); XT = SL0.hip[0]; FEET = SL0.feet;
    XM = XT + 34 * S; XS = XM + 96 * S;                               // the shrub a little behind him (room for his head when he lies down)
    XA = XM - 60 * S;   // the kneeling figure: as far left as its hand can still rest on his shoulder while he is slumped
    for (let x = XM - 60 * S; x > XM - 260 * S; x -= 2) { const M = SL(), q = VIS.handTarget(M), a = K.shoulder(VIS.pose(x, .5), 1);
      if (Math.hypot(q[0] - a[0], q[1] - 3 * S - a[1]) < .97 * (K.BODY.UARM + K.BODY.FARM) * SA) XA = x; }
    XF = (XA + 12 * SA + FEET[1][0] - 20 * S) / 2; YF = G + 30 * S;
    FIRE = Cast.Fire({ x: XF, y: YF, s: S, loafAt: [XM - 78, G + 10] });   // the loaf on hot stones within his reach ("at his head")
    TOWN = Cast.town({ y: G - 76, seed: 6, scale: LY.town });
    const r = rng(13), idx = TOWN.wins.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const lit = idx.slice(0, Math.min(14, idx.length));
    lit.forEach((wi, n) => { LIT_ORDER[wi] = lerp(BT.winOn[0], BT.winOn[1], n / (lit.length - 1)); });
    const off = lit.slice(); for (let i = off.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [off[i], off[j]] = [off[j], off[i]]; }
    off.forEach((wi, n) => { OFF_ORDER[wi] = lerp(BT.winOff[0], BT.winOff[1], n / (off.length - 1)); });
    LAND = {
      bare: K.hillPath({ y: G - 150, amp: 70, freq: .0026, seed: 11, bottom: FH + 300 }),
      hills: K.hillPath({ y: G - 22, amp: 13, freq: .006, seed: 5 }),
      ground: K.flatGround({ y: G, bottom: FH + 200, seed: 8 }),
    };
    SHRUB = Cast.broom(XS, G, S, 17);
    const rs = rng(41);
    for (let i = 0; i < 7; i++) STARS2.push({ x: 140 + rs() * (FW - 280), y: 50 + rs() * 150, r: 1.8 + rs() * 1.4, at: lerp(BT.stars2[0], BT.stars2[1], i / 6), ph: rs() * 6 });
    window.__dbg = { XP, XA, XM, XF, YF, XS, stride };
  }

  const glow = s => Cast.glow(s, BT.fire, BT.coalsOff, BT.coalsDur);
  const lamp = s => K.lightOn(s, BT.lamp, 1.4);
  function picture(ctx, t, s) {
    const zk = eio((s - PUSH.at) / PUSH.dur) * (1 - .45 * k01(s, BT.pullBack)), Z = 1 + (LY.zoom - 1) * zk;
    const camOn = zk > 0 || CAM.lift > 0;
    if (camOn) { const fx = (XA + XM) / 2 + 4 * S, fy = G - 40 * S;
      ctx.save(); ctx.translate(lerp(fx, FW / 2, zk), lerp(fy - CAM.lift, CAM.ty, zk)); ctx.scale(Z, Z); ctx.translate(-fx, -fy); }
    const pal = K.sky(ctx, K.skyTrack(s, [[0, 2.0], [12, 2.35], [22, 2.75], [30, 3]]), { y1: G });
    K.stars(ctx, ss(14, 32, s), s, { y1: G - 260 });
    const [mx, my, mr] = LY.moon; K.moon(ctx, mx, my + 110 - 150 * eo(clamp(s / 68)), mr, pal, .95);
    K.cloud(ctx, mx + 330 - 6 * s, my + 120, 300, mix(pal.mid, pal.far, .4), 5);
    const up = 230 * (1 - k01(s, BT.hillsUp));
    ctx.save(); ctx.translate(0, up); K.layer(ctx, LAND.bare, mix(pal.far, pal.mid, .28), { liftA: .1 }); ctx.restore();
    const down = 250 * k01(s, BT.townDown);
    if (down < 249) Cast.drawTown(ctx, TOWN, pal, i => winK(s, i), down);
    K.layer(ctx, LAND.hills, pal.mid2, { liftA: .18 });
    Cast.drawBroom(ctx, SHRUB);
    K.layer(ctx, LAND.ground, C.ground, { liftA: 0 });
    const M = man(s), ap = ss(BT.angel[0], BT.angel[1], s), fap = ss(BT.fireIn[0], BT.fireIn[1], s), g = glow(s), rim = FIRE.rim(g, s);
    ctx.save(); ctx.beginPath(); ctx.rect(-FW, -FH, 3 * FW, G + 3 + FH); ctx.clip();
    if (g > .02) K.smoke(ctx, XF + 4 * S, YF - 40 * S, s, { start: BT.fire + .4, every: 1.5, life: 3.4, rise: 44 * S, drift: 2, size: S * .8, col: `rgba(255,214,160,${.26 * g})`, w: 1.8 * S });
    ctx.restore();
    MAN.draw(ctx, M, { rim, flip: clamp((s - BT.turn[0]) / (BT.turn[1] - BT.turn[0])), sx: s < BT.walkB[0] ? manSX(s) : 1 });
    if (M.piece) FIRE.piece(ctx, M.piece);
    if (ap > 0 && !/noangel/.test(location.search)) VIS.draw(ctx, visitor(s, M), { appear: ap, pal, rim });
    const eaten = (s >= BT.take ? .3 : 0) + .12 * eio((s - BT.bite1[0]) / .5) + .12 * eio((s - BT.bite2[0]) / .5);
    FIRE.draw(ctx, s, { glow: g, appear: fap, pal, loaf: 1 - eaten });
    if (camOn) ctx.restore();
    for (const st of STARS2) { const a = K.lightOn(s, st.at, .5) * (.75 + .25 * Math.sin(s * 2.3 + st.ph)) * (1 - ss(BT.dim[0], BT.dim[1] - .6, s));
      if (a <= 0) continue; ctx.fillStyle = `rgba(255,248,230,${.92 * a})`; ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(255,248,230,${.35 * a})`; ctx.fillRect(st.x - 6, st.y - .7, 12, 1.4); ctx.fillRect(st.x - .7, st.y - 6, 1.4, 12); }
    K.post(ctx);
    // the lamp behind the screen comes up at the start, and dims at the end of the interlude
    const dark = Math.max(1 - lamp(s), .95 * k01(s, BT.dim));
    if (dark > 0) { ctx.fillStyle = `rgba(0,0,0,${dark})`; ctx.fillRect(0, 0, FW, FH); }
  }
  const lit = s => (.5 + .3 * glow(s)) * lamp(s) * (1 - .9 * k01(s, BT.dim));

  window.__heads = s => { const M = man(s), A = visitor(s, M), a = MAN.head(M), b = VIS.head(A); return Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])); };
  window.Elijah = { BT, init, picture, lit, run: (T0, dur) => Frame.run({ T0, dur, init, picture, lit: t => lit(T0 + t) }) };
})();
