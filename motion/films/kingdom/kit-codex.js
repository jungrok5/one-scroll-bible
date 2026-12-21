/* CODEX — a Leonardo codex plan: brown iron-gall ink drawing itself on aged paper. Made for one-scroll-bible 「kingdom」
   (2026-11, the temple veil scene): as the charcoal sheet of the cross scene turns over like a page, a plan of the Herodian
   temple draws itself — faint red-chalk construction first (an axis, a compass circle, diagonals), then every wall outlined
   and hatched (poché), small circles for the columns, tiny furniture, and last one heavier red line (the veil). No letters
   anywhere. The plan then stood up into a lit 3D temple (three.js, kept in the film: `veil-temple.js`); the sheet canvas this
   kit builds is the texture that 3D ground was printed with.
   Everything is drawn in WORLD units (metres of the thing drawn, x across and z down the sheet), mapped to the screen by a
   view; a stroke has a start and end on one drawing clock p (0..1), so the whole plan is drawn by moving p.
   API:
     Codex.pen(seed = 1203) → pen                       a stroke list and its hand: pen.strokes, and
       pen.mk(pts, w, c, a, t0, t1, jit = .1)           one stroke through points [[x, z]…]: densified every ~1.6 units with a seeded wobble of
                                                       ±jit/2 across the line; w its width (units), c [r,g,b], a alpha, drawn from p = t0 to t1
       pen.block(x0, x1, z0, z1, o)                    a wall: outline (closed, a touch over) then 45° poché hatching clipped to the block,
                                                       drawn while it is outlined. o: { w, t0, d (.1), sp (.6, the hatch spacing), hatch (true),
                                                       c (INK), a (.9), jit (.14), hw (.12), ha (.55), hjit (.03) }
     Codex.ring(cx, cz, rx, rz, n, a0 = 0, turn = 2π) → pts      n + 1 points round an ellipse (compass circles, column bases)
     Codex.paper(w, h, o) → canvas                      aged cream paper: mottling, foxing, water-stain rings, fibres. o: { ppm (px per unit:
                                                       sizes the spots), seed (77), base (PAPER) }. Build once (a 2400 × 3840 sheet ≈ 1 s).
     Codex.drawInk(g, strokes, map, ppm, p)             the strokes up to drawing progress p through map(x, z) → [px, py] at ppm px per unit:
                                                       a faint wide bleed, the line, and a wet nib at the end of the one being drawn
     Codex.sheet(paper, strokes, tex) → canvas          the finished drawing on the paper (tex = { X0, Z0, ppm }: the paper's world origin)
     Codex.view(PL, pivotZ, k) → { s, map, inv }        a framing of the sheet: PL = { s (px per unit), cx, cy (screen px of x = 0, z = Zc), Zc },
                                                       zoomed k× about the point (0, pivotZ) — inv(sx, sy) → [x, z]
     Codex.burn(W, H) → canvas                          the warm burnt vignette laid over the sheet
     Codex.frame(ctx, W, H, paper, tex, V, strokes, p, burn)   one frame: the paper seen through view V, the ink up to p, the burn
     Codex.pageTurn(ctx, front, back, k, W, H)          the page turn into it: front (W × H canvas, the scene before) folds away along a line
                                                       sweeping from the lower right to the upper left over back (the sheet), the flap showing
                                                       the back of the paper; k 0..1 (eased inside)
     Codex.PAPER '#ddcdab' · Codex.INK [59,36,20] iron-gall brown · Codex.CHALK [168,82,52] red chalk · Codex.RED [150,28,24] the one red line
   Kit: motion-skills canvas-film/kits/codex (kit.js + STYLE.md); a film vendors this file unchanged as kit-codex.js.
   Load after lib.js (Pilot). Exposes window.Codex. Pure functions of their arguments (seek-safe): seeded randomness only, no
   network, no images. */
(function () {
  const { clamp, lerp, eio, rng, fbm, canvas: mkC } = Pilot;
  const C = {};
  C.PAPER = '#ddcdab'; C.INK = [59, 36, 20]; C.CHALK = [168, 82, 52]; C.RED = [150, 28, 24];

  // ---------------------------------------------------------------- the pen: strokes in world units on one drawing clock
  C.pen = (seed = 1203) => {
    const strokes = [], Rk = rng(seed);   // { pts:[[x,z]…], len:[…], w, c:[r,g,b], a, t0, t1 }
    const mk = (pts, w, c, a, t0, t1, jit = .1) => {
      // densify every ~1.6 units with a small hand wobble across the line (seeded), then cumulative lengths
      const out = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 1.6)), nx = -(z1 - z0) / (L || 1), nz = (x1 - x0) / (L || 1);
        for (let k = 0; k < n; k++) { const f = k / n, wob = (Rk() - .5) * jit; out.push([lerp(x0, x1, f) + nx * wob, lerp(z0, z1, f) + nz * wob]); } }
      const last = pts[pts.length - 1]; out.push([last[0] + (Rk() - .5) * jit * .5, last[1] + (Rk() - .5) * jit * .5]);
      const len = [0]; for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
      strokes.push({ pts: out, len, w, c, a, t0, t1 });
    };
    // a wall: its outline in ink, then hatched (poché) inside while it is outlined
    const block = (x0, x1, z0, z1, o = {}) => {
      const { w, t0, d = .1, sp = .6, hatch = true, c = C.INK, a = .9, jit = .14, hw = .12, ha = .55, hjit = .03 } = o;
      mk([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0 - .2]], w, c, a, t0, t0 + d, jit);
      if (!hatch) return;
      // 45° hatching clipped to the block: x − z = c lines, sp apart
      const cs = [x0 - z1, x1 - z0], n = Math.floor((cs[1] - cs[0]) / sp);
      for (let k = 1; k < n; k++) { const cc = cs[0] + k * sp;   // points with x − z = cc inside the rectangle
        const xa = Math.max(x0, z0 + cc), xb = Math.min(x1, z1 + cc); if (xb - xa < .15) continue;
        const tt = t0 + d * .6 + (k / n) * .14; mk([[xa, xa - cc], [xb, xb - cc]], hw, c, ha, tt, tt + .02, hjit); }
    };
    return { strokes, mk, block };
  };
  C.ring = (cx, cz, rx, rz, n, a0 = 0, turn = Math.PI * 2) => { const c = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * turn; c.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); } return c; };

  // ---------------------------------------------------------------- paper: aged cream, mottled, foxing, fibres (built once)
  C.paper = (TW, TH, o = {}) => {
    const { ppm = 8, seed = 77, base = C.PAPER } = o;
    const paper = mkC(TW, TH), g = paper.getContext('2d'), R = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, TW, TH);
    // low-frequency mottling (eighth res, upscaled smooth)
    const lw = TW >> 3, lh = TH >> 3, lo = mkC(lw, lh), lg = lo.getContext('2d'), im = lg.createImageData(lw, lh);
    for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) { const n = .55 * fbm(i * .02, j * .02) + .3 * fbm(i * .09 + 7, j * .09) + .15 * fbm(i * .3, j * .3 + 3), k = (j * lw + i) * 4;
      const v = (n - .5) * 2; im.data[k] = 120 - v * 60; im.data[k + 1] = 95 - v * 55; im.data[k + 2] = 60 - v * 40; im.data[k + 3] = clamp(.06 + Math.abs(v) * .2) * 255; }
    lg.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(lo, 0, 0, TW, TH);
    // foxing: small brown spots, a few larger water stains
    for (let k = 0; k < 900; k++) { const x = R() * TW, y = R() * TH, r = (1 + R() * R() * 9) * ppm * .25, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(140,88,40,${.08 + R() * .16})`); gr.addColorStop(1, 'rgba(140,88,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let k = 0; k < 26; k++) { const x = R() * TW, y = R() * TH, r = (8 + R() * 30) * ppm; g.strokeStyle = `rgba(150,105,55,${.05 + R() * .06})`; g.lineWidth = 2 + R() * 4; g.beginPath(); g.ellipse(x, y, r, r * (.6 + R() * .4), R() * 3, 0, 6.283); g.stroke(); }
    // fibres: short faint strokes
    g.lineWidth = 1; for (let k = 0; k < 7000; k++) { const x = R() * TW, y = R() * TH, a = R() * 6.283, l = 3 + R() * 10; g.strokeStyle = `rgba(${R() < .5 ? '120,90,55' : '255,250,235'},${.06 + R() * .08})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return paper;
  };

  // ---------------------------------------------------------------- ink: the strokes into a 2D context through a world → px map, up to progress p
  C.drawInk = (g, strokes, map, ppm, p) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const s of strokes) {
      if (p <= s.t0) continue; const f = clamp((p - s.t0) / (s.t1 - s.t0)), L = s.len[s.len.length - 1] * f;
      const pts = []; for (let i = 0; i < s.pts.length; i++) { if (s.len[i] <= L) pts.push(s.pts[i]); else { const a = s.pts[i - 1], b = s.pts[i], k = (L - s.len[i - 1]) / (s.len[i] - s.len[i - 1]); pts.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]); break; } }
      if (pts.length < 2) continue;
      const path = () => { g.beginPath(); pts.forEach((q, i) => { const [x, y] = map(q[0], q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); };
      // the ink bleeds a little into the paper (a faint wide pass), then the line itself
      path(); g.strokeStyle = `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${s.a * .13})`; g.lineWidth = Math.max(1, s.w * ppm * 2.4); g.stroke();
      path(); g.strokeStyle = `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${s.a})`; g.lineWidth = Math.max(.8, s.w * ppm); g.stroke();
      if (f < 1) { const [x, y] = map(pts[pts.length - 1][0], pts[pts.length - 1][1]); g.fillStyle = `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${s.a * .9})`; g.beginPath(); g.arc(x, y, Math.max(1.2, s.w * ppm * .9), 0, 6.283); g.fill(); }   // the wet nib
    }
  };
  // the finished drawing on its paper (world → paper px); a 3D scene can use it as the texture of the ground it stands up from
  C.sheet = (paper, strokes, tex) => { const c = mkC(paper.width, paper.height), g = c.getContext('2d'); g.drawImage(paper, 0, 0); C.drawInk(g, strokes, (x, z) => [(x - tex.X0) * tex.ppm, (z - tex.Z0) * tex.ppm], tex.ppm, 1); return c; };

  // ---------------------------------------------------------------- the sheet on screen
  // a framing: x = 0, z = Zc at (cx, cy), s px per unit, zoomed k× about (0, pivotZ)
  C.view = (PL, pivotZ, k) => {
    const s = PL.s * k, pv = [PL.cx, PL.cy + (pivotZ - PL.Zc) * PL.s];
    const map = (x, z) => [pv[0] + (PL.cx + x * PL.s - pv[0]) * k, pv[1] + (PL.cy + (z - PL.Zc) * PL.s - pv[1]) * k];
    const inv = (sx, sy) => [((sx - pv[0]) / k + pv[0] - PL.cx) / PL.s, ((sy - pv[1]) / k + pv[1] - PL.cy) / PL.s + PL.Zc];
    return { s, map, inv };
  };
  C.burn = (W, H) => { const c = mkC(W, H), g = c.getContext('2d'), gr = g.createRadialGradient(W / 2, H * .42, Math.min(W, H) * .3, W / 2, H * .45, Math.max(W, H) * .75);
    gr.addColorStop(0, 'rgba(90,60,30,0)'); gr.addColorStop(1, 'rgba(90,60,30,.42)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return c; };
  C.frame = (ctx, W, H, paper, tex, V, strokes, p, burn) => {
    const [wx0, wz0] = V.inv(0, 0), [wx1, wz1] = V.inv(W, H);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
    ctx.drawImage(paper, (wx0 - tex.X0) * tex.ppm, (wz0 - tex.Z0) * tex.ppm, (wx1 - wx0) * tex.ppm, (wz1 - wz0) * tex.ppm, 0, 0, W, H);
    C.drawInk(ctx, strokes, V.map, V.s, p);
    if (burn) ctx.drawImage(burn, 0, 0); ctx.restore();
  };

  // ---------------------------------------------------------------- the page turn: the front sheet folds away along a line sweeping from the
  //   lower right to the upper left; the turned-over flap shows the back of the paper, with a soft shadow on the new sheet
  // polygon ∩ half-plane (Sutherland–Hodgman, one edge): keeps points where inside(q); f(q) is the signed distance
  function clipHalf(poly, inside, f) {
    const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = inside(a), ib = inside(b);
      if (ia) out.push(a); if (ia !== ib) { const fa = f(a), fb = f(b), k = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }
    return out;
  }
  C.pageTurn = (ctx, front, back, k, W, H) => {
    k = eio(k); const diag = Math.hypot(W, H), ang = Math.atan2(H, W * .8), nx = Math.cos(ang), ny = Math.sin(ang);
    // fold line: points q with (q − O)·n = d, d moves from beyond the corner (W,H) back past the origin
    const d = lerp(W * nx + H * ny + 40, -80, k), half = q => (q[0] * nx + q[1] * ny) - d;   // > 0: turned
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(back, 0, 0);
    // the part of the front sheet not yet turned
    const L = 3 * diag, px = nx * d, py = ny * d, tx = -ny, ty = nx;
    const keep = [[px + tx * L, py + ty * L], [px - tx * L, py - ty * L], [px - tx * L - nx * L, py - ty * L - ny * L], [px + tx * L - nx * L, py + ty * L - ny * L]];
    ctx.save(); ctx.beginPath(); keep.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip(); ctx.drawImage(front, 0, 0);
    // the flap's shadow on the front sheet near the fold
    const sg = ctx.createLinearGradient(px, py, px - nx * 120, py - ny * 120); sg.addColorStop(0, 'rgba(20,14,8,.35)'); sg.addColorStop(1, 'rgba(20,14,8,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore();
    // the flap: the turned region mirrored across the fold line (back of the paper: plain, lit across the curl)
    const frame = [[0, 0], [W, 0], [W, H], [0, H]], turned = clipHalf(frame, q => half(q) > 0, half);
    if (turned.length > 2) { const refl = turned.map(q => { const s = half(q); return [q[0] - 2 * s * nx, q[1] - 2 * s * ny]; });
      // shadow cast on the new sheet beyond the fold
      ctx.save(); ctx.beginPath(); turned.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip();
      const sh = ctx.createLinearGradient(px, py, px + nx * 160, py + ny * 160); sh.addColorStop(0, 'rgba(30,20,10,.45)'); sh.addColorStop(1, 'rgba(30,20,10,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.save(); ctx.beginPath(); refl.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
      const fg = ctx.createLinearGradient(px, py, px - nx * 260, py - ny * 260); fg.addColorStop(0, '#b9b2a6'); fg.addColorStop(.35, '#ddd7cc'); fg.addColorStop(1, '#cfc8bb');
      ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = 'rgba(60,50,40,.25)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
    ctx.restore();
  };

  window.Codex = C;
})();
