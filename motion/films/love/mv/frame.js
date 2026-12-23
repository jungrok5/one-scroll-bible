/* frame.js — the theatre around the picture, shared by every part of the 「그만하고 싶은가요」 MV (S1–S6), so the outside of
   the gate is identical in every part. Taken from the first film's 「06 사사 시대」 (motion/pilot/judges.html: G, buildCurtains,
   buildSeats, the gate) — owner 2026-12-21 「응 이 틀로 전체 만들어줘」.

   ONE picture, 1440×1080 (4:3, the design space every part draws in), placed in a locked gate:
     landscape 1920×1080  gate { x: 240, y: 0,   w: 1440, h: 1080 }  deep-red velvet drapes full height on both sides
     portrait  1080×1920  gate { x: 20,  y: 560, w: 1040, h: 780 }   drape + gold-edged scalloped valance above, theatre
                                                                    seats below catching faint spill from the screen
   The frame never moves. Camera moves (a push-in) happen INSIDE the picture only. The kit's own proscenium (curtains,
   valance, apron, plaque) is never drawn — the outer theatre is the frame. No words in the picture (the lyrics are burned
   in afterwards by motion/films/song/build.mjs; the end card's title too).

   LYRIC-SAFE AREAS (build.mjs burns two lines of karaoke lyrics here — keep them clear):
     landscape: over the bottom of the gate, y ≈ 820–1040 of 1080 (= picture y, since the gate is the full height;
                measured on the first burn-in 2026-12-21: two lines, bottoms at 920 and 1024). Keep every key prop, hand
                and face above y ≈ 800 at ALL times, push-ins included — check where things land on SCREEN, not in picture
                space. The band itself stays dark ground; a soft ground pool of light may reach into it, nothing with edges.
                (S1/S2 do it by lifting the h camera 70 px and aiming the push-in at y 540 instead of 670 — elijah.js.)
     portrait:  just below the gate, on the seats, y ≈ 1340–1570 of 1920. The top seat rows are kept dark and calm here
                (frame.js dims them); nothing in the picture can reach this band, but do not add effects that spill onto
                the seats there.
     ?safe=1 on any part page draws both bands as thin outlines, for checking.

   API (global window.Frame; load after lib.js and kit-shadowstage.js):
     Frame.FW, Frame.FH            1440, 1080 — the picture's design space
     Frame.G                       the gate on screen for this orientation
     Frame.run({ T0, dur, init, picture, lit })
                                   the part's Pilot.run: builds the picture canvas, calls ShadowStage.init({ W: 1440,
                                   H: 1080 }), then init(); every frame calls picture(fc, t, song) with fc = the
                                   picture's 2d context (1440×1080, already cleared to black), t = local time 0…dur,
                                   song = T0 + t (absolute song seconds — time beats as songTime − T0).
                                   lit(t) → 0..1 how bright the picture is (spill on drapes/seats; default .5).
                                   picture omitted → an empty black gate (the stand-in for a part not made yet).
     Frame.card(g)                 the judges-style card frame (black, double rule, stepped corners with fans, bottom
                                   rule with a dot) drawn into the picture — EMPTY: build.mjs writes the title on it.
     Frame.compose(ctx, film, lit) the theatre + the picture in its gate (Frame.run calls it). */
(function () {
  const { clamp, mix, rgb, rng } = Pilot;
  const F = {}, V = Pilot.ori === 'v';
  F.FW = 1440; F.FH = 1080; F.V = V;
  F.G = V ? { x: 20, y: 560, w: 1040, h: 780 } : { x: 240, y: 0, w: 1440, h: 1080 };
  F.LYRICS = V ? { y0: 1340, y1: 1570 } : { y0: 820, y1: 1040 };   // screen px, see LYRIC-SAFE AREAS
  let curtainsC = null, seatsC = null;

  function buildCurtains() {
    const W = Pilot.W, H = Pilot.H, G = F.G, c = Pilot.canvas(W, H), g = c.getContext('2d');
    const drape = (x0, w, y0, h, dir) => { for (let i = 0; i < w; i += 2) { const f = .5 + .5 * Math.sin(i * .09 + 1) * Math.sin(i * .021), sp = dir ? clamp(1 - Math.abs((dir > 0 ? x0 + w - (x0 + i) : i) / w) * 1.6) : 0;
        g.fillStyle = rgb(mix([22, 4, 6], [96, 18, 24], f * .7 + sp * .3)); g.fillRect(x0 + i, y0, 2, h); } };
    if (V) {
      drape(0, W, 0, G.y - 10, 0); g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(W / 2, G.y - 20 - i * 4, W * .7, 30, 0, 0, Math.PI); g.fill(); }
      const vg = g.createLinearGradient(0, 0, 0, G.y); vg.addColorStop(0, 'rgba(0,0,0,.75)'); vg.addColorStop(1, 'rgba(0,0,0,.05)'); g.fillStyle = vg; g.fillRect(0, 0, W, G.y);
      for (let i = 0; i < 8; i++) { const x = i * W / 7.5; g.fillStyle = 'rgb(70,12,18)'; g.beginPath(); g.ellipse(x, G.y - 36, W / 15, 46, 0, 0, Math.PI); g.fill(); g.strokeStyle = 'rgba(200,160,90,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, G.y - 36, W / 15, 46, 0, 0, Math.PI); g.stroke(); }
    } else {
      drape(0, G.x, 0, H, 1); drape(G.x + G.w, W - G.x - G.w, 0, H, -1);
      const gl = g.createLinearGradient(0, 0, 0, H); gl.addColorStop(0, 'rgba(0,0,0,.6)'); gl.addColorStop(.3, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    }
    return c;
  }
  function buildSeats() {
    const W = Pilot.W, c = Pilot.canvas(W, Pilot.H - F.G.y - F.G.h), g = c.getContext('2d');
    for (let row = 0; row < 5; row++) { const y = 60 + row * 110, s = 1 + row * .25; for (let i = -1; i < 9; i++) { const x = i * 140 * s + (row % 2) * 70 + 40;
        g.fillStyle = 'rgb(14,8,8)'; g.beginPath(); g.ellipse(x, y + 60 * s, 60 * s, 70 * s, 0, Math.PI, 0); g.lineTo(x + 60 * s, y + 200 * s); g.lineTo(x - 60 * s, y + 200 * s); g.fill();
        g.strokeStyle = 'rgba(150,120,90,.28)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 60 * s, 60 * s, 70 * s, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } }
    // the lyric band (screen y 1340–1560): the top rows stay dark and calm under the words
    const y0 = 1340 - F.G.y - F.G.h - 10, y1 = 1560 - F.G.y - F.G.h + 40,   /* fixed: the seats look the same in every render */ dg = g.createLinearGradient(0, y0, 0, y1);
    dg.addColorStop(0, 'rgba(0,0,0,.35)'); dg.addColorStop(.25, 'rgba(0,0,0,.5)'); dg.addColorStop(.8, 'rgba(0,0,0,.5)'); dg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = dg; g.fillRect(0, Math.max(0, y0), W, y1 - Math.max(0, y0));
    return c;
  }
  F.init = function () { curtainsC = buildCurtains(); if (V) seatsC = buildSeats(); };

  // the theatre + the picture in its gate. lit 0..1: how much light the picture throws on the drapes / seats
  F.compose = function (ctx, film, lit = .5) {
    const G = F.G, W = Pilot.W, H = Pilot.H;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(curtainsC, 0, 0);
    if (!V) { for (const [x0, d] of [[G.x, -1], [G.x + G.w, 1]]) { const sp = ctx.createLinearGradient(x0, 0, x0 + d * 220, 0); sp.addColorStop(0, `rgba(230,200,160,${.16 * lit})`); sp.addColorStop(1, 'rgba(230,200,160,0)'); ctx.fillStyle = sp; ctx.fillRect(Math.min(x0, x0 + d * 220), 0, 220, H); } }
    else { ctx.drawImage(seatsC, 0, G.y + G.h); const sp = ctx.createLinearGradient(0, G.y + G.h, 0, G.y + G.h + 300); sp.addColorStop(0, `rgba(230,200,160,${.12 * lit})`); sp.addColorStop(1, 'rgba(230,200,160,0)'); ctx.fillStyle = sp; ctx.fillRect(0, G.y + G.h, W, 300); }
    ctx.save(); const rr = 34 * G.w / F.FW; ctx.beginPath(); ctx.roundRect(G.x, G.y, G.w, G.h, rr); ctx.clip();
    if (film) ctx.drawImage(film, G.x, G.y, G.w, G.h); else { ctx.fillStyle = '#000'; ctx.fillRect(G.x, G.y, G.w, G.h); }
    ctx.lineWidth = 16 * G.w / F.FW; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.filter = 'blur(6px)'; ctx.beginPath(); ctx.roundRect(G.x, G.y, G.w, G.h, rr); ctx.stroke(); ctx.filter = 'none'; ctx.restore();
    if (/[?&]safe=1/.test(location.search)) { ctx.strokeStyle = 'rgba(0,255,160,.8)'; ctx.lineWidth = 2; ctx.strokeRect(V ? 20 : G.x, F.LYRICS.y0, V ? W - 40 : G.w, F.LYRICS.y1 - F.LYRICS.y0); }
  };

  // the judges card frame, EMPTY (build.mjs puts the title on it). Draw into the picture (1440×1080).
  F.card = function (g, a = 1) {
    const FW = F.FW, FH = F.FH, m = 70, r = `rgba(232,226,212,${.9 * a})`;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b0a09'; g.fillRect(0, 0, FW, FH); g.strokeStyle = r; g.fillStyle = r;
    g.lineWidth = 2.4; g.strokeRect(m, m, FW - 2 * m, FH - 2 * m); g.lineWidth = 1.2; g.strokeRect(m + 14, m + 14, FW - 2 * m - 28, FH - 2 * m - 28);
    for (let i = 0; i < 4; i++) { const cx = i % 2 ? FW - m - 14 : m + 14, cy = i < 2 ? m + 14 : FH - m - 14, sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1;
      g.beginPath(); g.moveTo(cx, cy + sy * 50); g.lineTo(cx + sx * 25, cy + sy * 50); g.lineTo(cx + sx * 25, cy + sy * 25); g.lineTo(cx + sx * 50, cy + sy * 25); g.lineTo(cx + sx * 50, cy); g.stroke();
      for (let k = 0; k < 5; k++) { const an = (sx > 0 ? 0 : Math.PI) + (sy > 0 ? 1 : -1) * (k * Math.PI / 10) * (sx > 0 ? 1 : -1); g.beginPath(); g.moveTo(cx + sx * 25, cy + sy * 25); g.lineTo(cx + sx * 25 + Math.cos(an) * 46 * sx * sx, cy + sy * 25 + Math.sin(an) * 46); g.stroke(); } }
    g.beginPath(); g.moveTo(FW / 2 - 120, FH - m - 70); g.lineTo(FW / 2 + 120, FH - m - 70); g.stroke(); g.beginPath(); g.arc(FW / 2, FH - m - 70, 6, 0, 6.283); g.fill();
    g.restore();
  };

  // a part's Pilot.run. picture(fc, t, song) draws the 1440×1080 picture; omit it for an empty black gate.
  F.run = function (o) {
    let film = null, fc = null;
    // another sung version (render.mjs --ver): window.MV_CLOCK = { pts, t0, dur } — this part's place on that version's clock; the
    // picture itself stays on the original song's clock, so no scene code changes
    const VC = window.MV_CLOCK, clk = VC && SongClock(VC.pts), T0 = o.T0 || 0;
    const loc = clk ? t => Math.max(0, Math.min(o.dur - 1e-3, clk.toOrig(VC.t0 + t) - T0)) : t => t;
    Pilot.run({ W: Pilot.W, H: Pilot.H, dur: VC ? VC.dur : o.dur, fonts: [], init: async () => {
      F.init();
      if (window.ShadowStage) ShadowStage.init({ W: F.FW, H: F.FH, gather: 0, accent: '#d8533a', seed: 7, ...(o.kit || {}) });
      if (o.picture) { film = Pilot.canvas(F.FW, F.FH); fc = film.getContext('2d'); }
      if (o.init) await o.init();
    }, draw: (ctx, t1) => { const t = loc(t1);
      if (fc) { fc.setTransform(1, 0, 0, 1, 0, 0); fc.globalAlpha = 1; fc.globalCompositeOperation = 'source-over'; fc.filter = 'none'; fc.fillStyle = '#000'; fc.fillRect(0, 0, F.FW, F.FH);
        fc.save(); o.picture(fc, t, (o.T0 || 0) + t); fc.restore(); }
      F.compose(ctx, film, o.lit ? clamp(o.lit(t)) : .5);
    } });
  };
  window.Frame = F;
})();
