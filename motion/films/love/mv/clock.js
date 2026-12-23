/* clock.js — another sung version's clock (English …). pts = [[original song s, this version's s], …] → a smooth monotone curve
   (PCHIP, so the picture never jumps in speed), both ways. Used by render.mjs --ver (node) and frame.js (page). */
(function (G) {
  function pchip(X, Y) {
    const n = X.length, h = [], d = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) { h[i] = X[i + 1] - X[i]; d[i] = (Y[i + 1] - Y[i]) / h[i]; }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : (a + b) / (a / d[i - 1] + b / d[i]); }
    return x => { if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1];
      let i = 0; while (x > X[i + 1]) i++;
      const u = (x - X[i]) / h[i], v = 1 - u;
      return Y[i] * v * v * (1 + 2 * u) + Y[i + 1] * u * u * (3 - 2 * u) + h[i] * u * v * (m[i] * v - m[i + 1] * u); };
  }
  G.SongClock = pts => { const o = pts.map(p => p[0]), n = pts.map(p => p[1]), toOrig = pchip(n, o);
    // toNew is the numeric inverse of toOrig, so the two always agree
    const toNew = s => { let a = n[0], b = n[n.length - 1]; for (let k = 0; k < 50; k++) { const c = (a + b) / 2; if (toOrig(c) < s) a = c; else b = c; } return (a + b) / 2; };
    return { toOrig, toNew }; };
})(typeof window === 'undefined' ? globalThis : window);
