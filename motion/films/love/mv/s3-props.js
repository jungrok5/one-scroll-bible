/* s3-props.js — the Horeb cave set shared by S3 (from 79.6) and S4 of the 「그만하고 싶은가요」 MV, so S4 picks up exactly where
   S3 leaves off. Load after lib.js, kit-shadowstage.js, frame.js, cast.js. Global window.Cave.

   The cut-away: the mountain in cross-section fills the right of the picture (warm-black rock with a rugged outer slope
   rising from the mouth's lip, teeth hanging from the chamber's ceiling); through and above the mouth, the night outside
   (sky, moon, stars, far hills, two small broom shrubs). The chamber is near-black; the moon throws one pale patch through
   the mouth onto the back wall, and he sits against that patch so the ink figure still reads (light only from a source).
   Floor = ground line G (picture y 740; the landscape lyric band is screen y ≈ 820–1040, so with the inside camera
   (focus (640, 660), Z ≤ 1.5) the floor stays above screen y 780).
   Everything is a function of SONG time s (events are fixed song times, so S4 sees the pebbles landed, the light on).

   Cave.init()                     build paths (call from the page's init after ShadowStage.init)
   Cave.G, Cave.S, Cave.L          floor y, the man's scale, the small light [x, y]
   Cave.MAN, Cave.WALK, Cave.STAND, Cave.XT, Cave.XM, Cave.FEET   the man (same Cast.Man), his walk in, where he sits
   Cave.cam(ctx, Z)                the inside camera (the frame's outer gate never moves)
   Cave.portrait(ctx)              portrait-only tighter framing (×1.28) — S3 uses it outside too
   Cave.jit(s, layer)              earthquake jolt [dx, dy] of a layer: 'sky' | 'far' | 'rock' | 'floor'
   Cave.env(s)                     { wind, quake, fire, light, R, pulse } at song time s
   Cave.back(ctx, s, o)            everything behind the man: outside, chamber wall + its light (o.man → his shadow on the
                                   wall, o.mem → the broom-tree shadow memory, o.hand → the hand on his shadow's shoulder),
                                   rock, floor, pebbles
   Cave.front(ctx, s)              in front: the fire's paper flames, wind streaks and dust, the small light
   Cave.rim(s)                     the rim light for MAN.draw at song time s (fire, then the small light) */
(function () {
  const { clamp, lerp, ss, eo, eio, rng, mix, rgb, hex, noise } = Pilot;
  const K = ShadowStage, C = K.C, TAU = Math.PI * 2;
  const FW = Frame.FW, FH = Frame.FH;
  const Cave = {};
  const G = Cave.G = 740, S = Cave.S = 1.15;
  const L = Cave.L = [418, 540];                 // the small light: just outside the mouth, at a standing man's head height
  const LC = Cave.LC = [255, 244, 222];          // its colour: warm white (soft, not the lamp amber)
  const LIP = Cave.LIP = [470, G - 300];
  Cave.F = [640, 660];
  Cave.EV = { wind: [95.7, 97.45], quake: [97.3, 98.45], fire: [98.1, 99.45], light: 100.2 };
  const MOONP = [760, G - 150];                  // the moon's pale patch on the back wall
  let R = null;

  const bump = (s, a, up, hold, down) => ss(a, a + up, s) * (1 - ss(a + up + hold, a + up + hold + down, s));
  const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  function densify(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      for (let j = 0; j < n; j++) out.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); }
    out.push(pts[pts.length - 1]); return out;
  }

  Cave.init = function () {
    const r = rng(51);
    // the ceiling, lip → back wall → floor (irregular), with teeth hanging from it
    const CP = [LIP, [500, 418], [545, 400], [600, 374], [660, 362], [720, 342], [790, 334], [850, 348], [905, 332], [980, 340], [1050, 364], [1110, 400],
      [1150, 452], [1178, 520], [1192, 600], [1196, 680], [1190, G + 3]];
    const ceil = [];
    densify(CP, 11).forEach(p => { ceil.push(p); if (p[0] > 560 && p[0] < 1120 && p[1] < 420 && r() < .2) { const d = 12 + r() * 34, w = 6 + r() * 5;
      ceil.push([p[0] + w * .3, p[1] + d * .5], [p[0] + w * .55, p[1] + d], [p[0] + w * .85, p[1] + d * .35]); } });
    const slope = [LIP, [474, 412], [486, 382], [505, 352], [522, 330], [548, 316], [566, 290], [590, 264], [628, 244], [650, 214], [690, 192], [722, 162], [760, 150],
      [790, 120], [830, 96], [860, 72], [900, 44], [930, 24], [965, -40]];
    const hollow = K.addPoly(new Path2D(), [[462, G + 3], [462, LIP[1] + 2], ...ceil.slice(1)]);
    const rock = K.addPoly(new Path2D(), K.jag([...slope, [FW + 40, -40], [FW + 40, G + 6], [1190, G + 6], ...ceil.slice().reverse()], 2.2, 61, 8));
    // a few darker strata on the back wall, stones on the floor
    const seams = new Path2D(), rs = rng(53);
    for (let i = 0; i < 6; i++) { const x = 560 + rs() * 560, y = G - 330 + rs() * 260, w = 80 + rs() * 140, a = (rs() - .5) * .3;
      K.addPoly(seams, K.jag([[x, y], [x + w * .5, y + Math.sin(a) * w * .5 - 4], [x + w, y + Math.sin(a) * w], [x + w * .5, y + Math.sin(a) * w * .5 + 3]], .8, 70 + i, 6)); }
    const stones = new Path2D();
    [[600, 12, 7], [646, 7, 4], [1010, 15, 9], [1052, 8, 5], [1140, 12, 7], [210, 9, 5], [36, 12, 6]].forEach(([x, rx, ry], i) => K.addPoly(stones, K.jag(K.circlePts(x, G + 1, rx, 12, ry), .8, 80 + i, 4)));
    // pebbles that drop from the ceiling in the earthquake (they stay on the floor afterwards)
    const pebbles = [];
    for (let i = 0; i < 10; i++) { const x = 560 + rs() * 560; let y0 = 380; for (const q of ceil) if (Math.abs(q[0] - x) < 7) { y0 = q[1]; break; }
      pebbles.push({ x, y0: y0 + 4, at: Cave.EV.quake[0] + .06 + i * .09, r: 4 + rs() * 6, rot: rs() * 6, dx: (rs() - .5) * 36, seed: 90 + i }); }
    // outside
    const far = K.hillPath({ y: G - 118, amp: 44, freq: .005, seed: 21, x0: -40, x1: 900, bottom: G + 10 });
    const ridge = K.hillPath({ y: G - 32, amp: 11, freq: .011, seed: 25, x0: -40, x1: 900, bottom: G + 10 });
    const floor = K.flatGround({ y: G, bottom: FH + 8, seed: 12 });
    const shrubs = [[120, .55, 23], [330, .42, 29]].map(([x, sc, sd]) => ({ B: Cast.broom(x, G, sc, sd), x }));
    const memShrub = Cast.broom(0, 0, 1.25, 17);
    // windblown paper scraps (bits of shrub) — the wind blows left → right, over the mountain
    const scraps = [0, 1, 2, 3, 4, 5, 6].map(i => ({ p: K.addPoly(new Path2D(), K.jag(K.circlePts(0, 0, 14 + (i % 3) * 6, 10, 9 + (i % 4) * 3), 4, 110 + i, 4)),
      at: 95.8 + i * .2, y: 150 + ((i * 97) % 380), sp: 1250 + (i % 3) * 180, roll: i % 3 === 0 }));
    const scratch = Pilot.canvas(FW, FH);
    R = { hollow, rock, seams, stones, pebbles, far, ridge, floor, shrubs, memShrub, scraps, scratch, sx: scratch.getContext('2d'), ceil };
    // the man: same Cast.Man as S2; his walk in, where he stops, turns and sits
    const MAN = Cave.MAN = Cast.Man({ G, s: S });
    Cave.WALK = { t0: 79.3, t1: 81.6, x0: 560, x1: 750, stride: MAN.stride(560, 750) };
    Cave.STAND = MAN.standLeft(Cave.WALK); Cave.XT = Cave.STAND.hip[0]; Cave.FEET = Cave.STAND.feet; Cave.XM = Cave.XT + 34 * S;
  };

  // portrait only: the lyrics sit on the seats below the gate there, so the dark ground band the landscape keeps for them
  // is not needed — frame tighter (×1.28 about (640, 300)) so the figures read bigger on a phone. Inside the picture only.
  Cave.VZ = Frame.V ? 1.28 : 1;
  Cave.portrait = function (ctx) { if (!Frame.V) return; ctx.translate(640, 300); ctx.scale(Cave.VZ, Cave.VZ); ctx.translate(-640, -300); };
  Cave.cam = function (ctx, Z) { const [fx, fy] = Cave.F; ctx.translate(fx, fy); ctx.scale(Z, Z); ctx.translate(-fx, -fy); };
  // the theatre flats rattle on the 1/15 s grid, each layer on its own (the outer frame never moves)
  Cave.jit = function (s, layer) {
    const q = Cave.env(s).quake; if (q <= 0) return [0, 0];
    const amp = { sky: 3, far: 7, rock: 14, floor: 9 }[layer] * q, j = Math.floor(s * 15), k = { sky: 1, far: 2, rock: 3, floor: 4 }[layer];
    return [amp * hash(j, k), .6 * amp * hash(j, k + 10)];
  };
  Cave.env = function (s) {
    const E = Cave.EV;
    const wind = ss(E.wind[0], E.wind[0] + .3, s) * (1 - ss(E.wind[1] - .45, E.wind[1], s));
    const quake = ss(E.quake[0], E.quake[0] + .08, s) * (1 - ss(E.quake[1] - .4, E.quake[1], s));
    const fire = ss(E.fire[0], E.fire[0] + .3, s) * (1 - ss(E.fire[1] - .45, E.fire[1], s));
    const light = eio((s - E.light) / 1.8);
    const R = 1 + .25 * eio((s - 104) / 5) + .8 * eio((s - 127.5) / 4.5);   // grows a little at L20, then (S4, L26) envelops him
    return { wind, quake, fire, light, R, pulse: .93 + .07 * Math.sin(s * 2.1) };
  };
  Cave.rim = function (s) {
    const e = Cave.env(s);
    if (e.fire > .02) return { x: 240, y: G - 130, a: .9 * e.fire * (.9 + .1 * Math.sin(s * 23)), reach: 1000 };
    if (e.light > 0) return { x: L[0], y: L[1], a: Math.min(.6, .42 * e.light * e.R), reach: 520 + 140 * e.R };
    return null;
  };

  // the man's shadow on the chamber wall: his silhouette enlarged and set to the right of him (the light is low, to his left)
  function wallXform(F, lx) { const fx = F.hip[0], m = 1.3, dx = 130 + (fx - lx) * .55; return [m, fx + dx - m * fx, G - m * G, fx + dx]; }

  Cave.back = function (ctx, s, o = {}) {
    const e = Cave.env(s), tw = s < 99.45 ? s : s < 102.6 ? 99.45 : s - 3.15;   // the stars hold still in the stillness
    const pal = K.skyAt(3), J = l => Cave.jit(s, l), wt = s - Cave.EV.wind[0];
    // ---- outside: sky, moon, stars, the wind's clouds and scraps
    let j = J('sky'); ctx.save(); ctx.translate(j[0], j[1]);
    K.sky(ctx, 3, { y1: G });
    K.stars(ctx, 1, tw, { y1: G - 220 });
    K.moon(ctx, 190, 150, 30, pal, .92);
    K.cloud(ctx, 30 + 4 * (tw - 80), 300, 240, mix(pal.mid, pal.far, .4), 5);
    if (e.wind > 0) {
      [[-500, 110, 380, 1700], [-700, 210, 300, 1450], [-420, 330, 340, 1300], [-900, 420, 260, 1600], [-1300, 160, 320, 1500]].forEach(([x0, y, w, v], i) => {
        ctx.save(); ctx.globalAlpha = Math.min(1, e.wind * 1.5); K.cloud(ctx, x0 + v * wt, y, w, mix(pal.mid2, pal.far, .35 + .1 * (i % 3)), 7 + i); ctx.restore(); });
      for (const sc of R.scraps) { const u = s - sc.at; if (u < 0 || u > 1.4) continue;
        const x = -60 + sc.sp * u, y = sc.roll ? G - 16 - Math.abs(Math.sin(u * 9)) * 60 : sc.y - 140 * u + 30 * Math.sin(u * 8 + sc.y);
        ctx.save(); ctx.translate(x, y); ctx.rotate(u * 11); ctx.fillStyle = C.ink; ctx.fill(sc.p); ctx.restore(); }
    }
    ctx.restore();
    j = J('far'); ctx.save(); ctx.translate(j[0], j[1]);
    K.layer(ctx, R.far, mix(pal.far, pal.mid, .28), { liftA: .1 });
    K.layer(ctx, R.ridge, pal.mid2, { liftA: .15 });
    ctx.restore();
    // the two outside shrubs, bent by the wind (skewed about their base; the wind blows to the right)
    j = J('floor');
    for (const { B, x } of R.shrubs) { const g = e.wind * (.75 + .25 * Math.sin(s * 17 + x)), q = e.quake * hash(Math.floor(s * 15), x) * .08;
      ctx.save(); ctx.translate(j[0], j[1]); ctx.transform(1, 0, -(g + q), 1, (g + q) * G, 0); Cast.drawBroom(ctx, B, C.ground); ctx.restore(); }
    // ---- the chamber: near-black, with the moon's pale patch on the back wall
    j = J('rock'); ctx.save(); ctx.translate(j[0], j[1]);
    const wg = ctx.createLinearGradient(460, 0, 1200, 0);
    wg.addColorStop(0, 'rgb(30,27,42)'); wg.addColorStop(.5, 'rgb(20,17,26)'); wg.addColorStop(1, 'rgb(12,10,14)');
    ctx.fillStyle = wg; ctx.fill(R.hollow);
    ctx.save(); ctx.clip(R.hollow);
    ctx.save(); ctx.translate(MOONP[0], MOONP[1]); ctx.rotate(-.18); ctx.scale(1, .72);
    const mg = ctx.createRadialGradient(0, 0, 0, 0, 0, 290); mg.addColorStop(0, 'rgba(128,126,176,.62)'); mg.addColorStop(.55, 'rgba(110,108,160,.34)'); mg.addColorStop(1, 'rgba(110,108,160,0)');
    ctx.fillStyle = mg; ctx.fillRect(-290, -290, 580, 580); ctx.restore();
    ctx.fillStyle = 'rgba(10,8,12,.16)'; ctx.fill(R.seams);
    const vg = ctx.createLinearGradient(0, 330, 0, 520); vg.addColorStop(0, 'rgba(0,0,0,.45)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = vg; ctx.fillRect(440, 320, 800, 200);
    ctx.restore();
    // the light on the wall (the fire, then the small light) and the shadows cut out of it
    if (e.fire > .01 || e.light > .01) {
      const lc = K.lightBegin(); lc.save(); lc.clip(R.hollow);   // (ctx already carries the rock's jolt; lightEnd draws under it)
      if (e.light > 0) { const a = e.light * e.pulse, rr = 380 * Math.min(1.7, e.R), g = lc.createRadialGradient(L[0], L[1], 0, L[0], L[1], rr);
        g.addColorStop(0, rgb(LC, .2 * a)); g.addColorStop(.4, rgb(LC, .07 * a)); g.addColorStop(1, rgb(LC, 0)); lc.fillStyle = g; lc.fillRect(0, 0, FW, FH);
        // where the light falls on the back wall: one soft pool, centred where his shadow lands (the shadows are cut out of it)
        if (o.man) { const cx = wallXform(o.man, L[0])[3], cy = G - 175, pg = lc.createRadialGradient(cx, cy, 0, cx, cy, 270);
          pg.addColorStop(0, rgb(LC, .34 * a)); pg.addColorStop(.55, rgb(LC, .2 * a)); pg.addColorStop(1, rgb(LC, 0));
          lc.save(); lc.translate(cx, cy); lc.scale(1.2, 1); lc.translate(-cx, -cy); lc.fillStyle = pg; lc.fillRect(cx - 280, cy - 280, 560, 560); lc.restore(); } }
      if (e.fire > 0) { const a = e.fire * (.9 + .1 * Math.sin(s * 23)), g = lc.createRadialGradient(240, G - 130, 0, 240, G - 130, 860);
        g.addColorStop(0, rgb(K.GLOW, .55 * a)); g.addColorStop(.4, rgb(K.GLOW, .26 * a)); g.addColorStop(1, rgb(K.GLOW, 0)); lc.fillStyle = g; lc.fillRect(0, 0, FW, FH); }
      const sx = R.sx, cut = (alpha, blur, bx, by, bw, bh) => { lc.save(); lc.globalCompositeOperation = 'destination-out'; lc.globalAlpha = alpha; lc.filter = `blur(${blur}px)`;
        lc.drawImage(R.scratch, bx, by, bw, bh, bx, by, bw, bh); lc.restore(); };
      if (o.man) {
        const F = o.man, lx = e.fire > e.light ? 240 : L[0], [m, tx, ty, cx] = wallXform(F, lx);
        sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, FW, FH);
        sx.setTransform(m, 0, 0, m, tx, ty); if (!F.hold) F.hold = Cave.MAN.bag(F); K.body(sx, F, '#000', '#000');
        sx.setTransform(1, 0, 0, 1, 0, 0);
        cut(.88, 2.5, Math.max(0, cx - 300), Math.max(0, G - 440), 600, 460);
        // the memory (S4): the broom shrub behind his shadow, and a hand resting on his shadow's shoulder
        if ((o.mem || 0) > 0) { sx.clearRect(0, 0, FW, FH); sx.save(); sx.translate(cx + 170, G + 4); sx.fillStyle = '#000'; sx.fill(R.memShrub.p); sx.fill(R.memShrub.fleck); sx.restore();
          cut(.72 * o.mem, 3, Math.max(0, cx - 300), 0, 900, G + 10); }
        if ((o.hand || 0) > 0) {
          sx.clearRect(0, 0, FW, FH);
          const sh = K.shoulder(F, 1), Q = [m * sh[0] + tx, m * sh[1] + ty], back = 1 - eo(Math.min(1, o.hand * 1.4));
          const dir = [-.6, -.8], len = 120 * S * m, off = len * .6 * back, H = [Q[0] + dir[0] * off - 3 * S, Q[1] + dir[1] * off - 3 * S], Ab = [H[0] + dir[0] * len, H[1] + dir[1] * len];
          sx.fillStyle = '#000'; const w0 = 7 * S * m, w1 = 5 * S * m, dx = H[0] - Ab[0], dy = H[1] - Ab[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
          sx.beginPath(); sx.moveTo(Ab[0] + nx * w0, Ab[1] + ny * w0); sx.lineTo(H[0] + nx * w1, H[1] + ny * w1); sx.lineTo(H[0] - nx * w1, H[1] - ny * w1); sx.lineTo(Ab[0] - nx * w0, Ab[1] - ny * w0); sx.fill();
          sx.beginPath(); sx.ellipse(H[0] + 3 * S * m, H[1] - 1 * S * m, 9 * S * m, 6 * S * m, -.5, 0, TAU); sx.fill();   // the hand, cupped over the shoulder
          cut(.85 * Math.min(1, o.hand * 1.2), 2.5, Math.max(0, Q[0] - 360), Math.max(0, Q[1] - 160), 420, 420);
        }
      }
      lc.restore(); K.lightEnd(ctx, 0);
    }
    // ---- the rock (its slope edge catches the sky, or the fire, or the small light)
    const edge = e.fire > .05 ? `rgba(255,170,100,${.8 * e.fire})` : e.light > .05 ? `rgba(240,228,205,${.35 * e.light})` : 'rgba(150,150,205,.26)';
    K.layer(ctx, R.rock, C.house, { liftA: .35, lift: [7, 9], edge });
    // dust trickling from the ceiling in the earthquake
    if (e.quake > 0) { ctx.save(); ctx.fillStyle = `rgba(150,140,160,${.45 * e.quake})`;
      for (let i = 0; i < 14; i++) { const x = 580 + ((i * 173) % 540), y0 = 360 + (i % 4) * 8, ph = ((s - Cave.EV.quake[0]) * 1.6 + i * .13) % 1;
        ctx.fillRect(x + ph * 4, y0 + ph * 300, 2.2, 14 + 10 * ph); } ctx.restore(); }
    ctx.restore();
    j = J('floor'); ctx.save(); ctx.translate(j[0], j[1]);
    K.layer(ctx, R.floor, C.ground, { liftA: 0 });
    ctx.fillStyle = C.ground; ctx.fill(R.stones);
    for (const p of R.pebbles) { const u = s - p.at; if (u < 0) continue;
      const fall = G - 2 - p.r - p.y0, tf = Math.sqrt(2 * fall / 2600), x = p.x + p.dx * Math.min(1, u / tf);
      let y; if (u < tf) y = p.y0 + 1300 * u * u; else { const b = u - tf; y = G - 1 - p.r * .75 - Math.max(0, 70 * b - 1000 * b * b); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + Math.min(u, tf) * 6); ctx.fillStyle = C.ink; ctx.fill(K.addPoly(new Path2D(), K.jag(K.circlePts(0, 0, p.r, 9, p.r * .75), .6, p.seed, 3))); ctx.restore(); }
    ctx.restore();
  };

  // one paper flame tongue: a curved teardrop from the ground
  function tongue(ctx, x, h, w, sway, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w, G + 4);
    ctx.bezierCurveTo(x - w * 1.05, G - h * .45, x - w * .5 + sway * .3, G - h * .7, x + sway, G - h);
    ctx.bezierCurveTo(x + w * .35 + sway * .55, G - h * .62, x + w * 1.05, G - h * .42, x + w, G + 4); ctx.closePath(); ctx.fill();
  }
  Cave.front = function (ctx, s) {
    const e = Cave.env(s), E = Cave.EV;
    // ---- the fire: red paper flames sweep across the outside, left to right, and die down (besides the coals, the only
    //      place the ember red appears in the whole MV)
    if (s > E.fire[0] && s < E.fire[1] + .1) {
      const j = Cave.jit(s, 'floor'); ctx.save(); ctx.translate(j[0], j[1]);
      K.halo(ctx, 230, G - 140, 620, K.GLOW, .85 * e.fire); K.groundPool(ctx, 240, G, 560, 70, 1.4 * e.fire);
      const fl = Math.floor(s * 30);
      const rows = [{ n: 9, h: 330, w: 34, col: Cast.EMBER, k: 0 }, { n: 8, h: 200, w: 27, col: C.amberLo, k: 1 }, { n: 7, h: 100, w: 18, col: C.amber, k: 2 }];
      for (const row of rows) for (let i = 0; i < row.n; i++) {
        const u = i / (row.n - 1), x = -10 + u * 420 + (row.k % 2) * 22 + 18 * hash(i, row.k), base = .45 + .55 * Math.abs(hash(i + 7, row.k + 3)), st = E.fire[0] + .32 * u, en = E.fire[1] - .5 + .35 * u;
        const env = ss(st, st + .22, s) * (1 - ss(en, en + .3, s)); if (env <= 0) continue;
        const h = row.h * env * base * (.55 + .3 * Math.sin(Math.PI * clamp(u * .9 + .05)) + .5 * Pilot.noise(i * 1.7 + row.k * 9, fl * .21));
        const sway = 26 * (Pilot.noise(i * 2.3 + row.k, fl * .17 + 4) - .5) * 2 + 12;
        tongue(ctx, x, h, row.w * (.6 + .5 * base) * (.75 + .25 * env), sway, row.col);
      }
      // a few burning paper bits lifting off
      for (let i = 0; i < 6; i++) { const u = s - E.fire[0] - .15 - i * .14; if (u < 0 || u > .9) continue;
        ctx.fillStyle = rgb(hex(i % 2 ? C.amber : Cast.EMBER), 1 - u / .9); ctx.beginPath(); ctx.ellipse(40 + i * 68 + 30 * u, G - 160 - 260 * u, 5, 3, u * 6 + i, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    // ---- wind streaks across the outside (paper swooshes)
    if (e.wind > 0) {
      ctx.save(); ctx.strokeStyle = `rgba(210,210,245,${.42 * e.wind})`; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const u = ((s - E.wind[0]) * 1.5 + i * .29) % 1, x = -160 + u * 820, y = 200 + i * 52 + 20 * Math.sin(i * 3 + s * 4), len = 150 + 50 * (i % 3);
        ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len * .5, y - 14, x + len, y + 2); ctx.stroke(); }
      ctx.restore();
    }
    // ---- the small light at the mouth (the still small voice: no figure, only light)
    if (e.light > 0) {
      const a = e.light * e.pulse, rr = e.R;
      K.groundPool(ctx, L[0] + 60, G, 330 * rr, 56, .9 * a, LC);
      K.halo(ctx, L[0], L[1], 280 * rr, LC, .2 * a);
      K.halo(ctx, L[0], L[1], 170 * rr, LC, .85 * a);
      const g = ctx.createRadialGradient(L[0], L[1], 0, L[0], L[1], 16); g.addColorStop(0, `rgba(255,253,246,${a})`); g.addColorStop(.45, rgb(LC, .7 * a)); g.addColorStop(1, rgb(LC, 0));
      ctx.fillStyle = g; ctx.fillRect(L[0] - 16, L[1] - 16, 32, 32);
    }
  };
  Cave.bump = bump;
  window.Cave = Cave;
})();
