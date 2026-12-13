#!/usr/bin/env node
// text-fit — how a film's on-screen words wrap at a text scale, before changing the size (관리자 #255 「kingdom」 2026-12-13:
// "글자 크기 10–15 % 올려보면 — 잘 안 보인다고"). Bigger words wrap to more lines, and a block that grows upward past F.SAFE covers the art.
// It wraps every narration (Film.sub) and verse (Film.quote) in script.json the way lib-film.js does — the real font, in Chromium — at
// scale 1 and at each scale asked, portrait and landscape, and reports the lines per block and the blocks that rise over the safe band.
//   node motion/films/text-fit.mjs <film> [scale …]      e.g.  node motion/films/text-fit.mjs kingdom 1.1 1.12 1.15
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(join(execSync('npm root -g').toString().trim(), 'playwright'))); }

const argv = process.argv.slice(2), flag = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? Number(argv.splice(i, 2)[1]) : d; };
// widths as lib-film.js has them: portrait F.vw (0.8 W), landscape narration 0.72 W, landscape verse 0.7 W — try wider ones with the flags
const WID = { vw: flag('vw', .8), hw: flag('hw', .72), qw: flag('qw', .7) };
const [film, ...sc] = argv;
if (!film) { console.error('usage: text-fit.mjs <film> [scale …]'); process.exit(1); }
const scales = [1, ...sc.map(Number).filter(x => x > 0 && x !== 1)];
const lines = JSON.parse(readFileSync(`motion/films/${film}/script.json`, 'utf8')).lines.filter(l => (l.kind === 'narr' || l.kind === 'quote') && l.text);

const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
const page = await browser.newPage();
// the film's own font link (film.html line 7) — a locally installed face measures differently (first run: every block a line too long)
const link = (readFileSync(`motion/films/${film}/film.html`, 'utf8').match(/<link[^>]+fonts\.googleapis[^>]+>/) || [''])[0];
await page.setContent(`${link}<canvas id=c></canvas>`);
await page.evaluate(async t => { await document.fonts.load("600 40px 'Noto Serif KR'", t); await document.fonts.ready; }, lines.map(l => l.text).join(''));
const res = await page.evaluate(({ lines, scales, WID }) => {
  const ctx = document.getElementById('c').getContext('2d'), chars = s => [...s];
  // lib-film.js F.wrap / F.wrapEven, as they are
  const wrap = (s, maxW) => { const out = []; for (const seg of String(s).split(/\s*\/\s*/)) { if (ctx.measureText(seg).width <= maxW) { out.push(seg); continue; }
    const words = /\s/.test(seg) ? seg.split(/(?<=[^\S ])/) : chars(seg); let cur = '';   // break after any space but a no-break one
    for (const w of words) { if (cur && ctx.measureText(cur + w).width > maxW) { out.push(cur.trim()); cur = w.trimStart(); } else cur += w; }
    if (cur.trim()) out.push(cur.trim()); } return out; };
  const wrapEven = (s, maxW) => String(s).split(/\s*\/\s*/).flatMap(seg => { const a = wrap(seg, maxW); if (a.length < 2) return a;
    for (let w = ctx.measureText(seg).width / a.length; w <= maxW; w += 8) { const b = wrap(seg, w); if (b.length === a.length) return b; } return a; });
  const out = [];
  for (const ori of ['v', 'h']) { const V = ori === 'v', W = V ? 1080 : 1920, H = V ? 1920 : 1080, subBottom = V ? H * .74 : H - 104, SAFE = V ? H * .64 : H - 270;
    for (const s of scales) for (const l of lines) {
      const quote = l.kind === 'quote', size = Math.round((quote ? (V ? 58 : 54) : (V ? 62 : 56)) * s), lh = size * 1.55;
      ctx.font = `600 ${size}px 'Noto Serif KR',serif`;
      // portrait: a text with '/' goes piece by piece — the tallest piece is the block; landscape: sub joins to one line or even lines
      let blocks; const wd = s === 1 ? { vw: .8, hw: .72, qw: .7 } : WID;   // scale 1 = what is on screen today
      if (V) blocks = String(l.text).split(/\s*\/\s*/).filter(Boolean).map(p => wrapEven(p, W * wd.vw).length);
      else if (quote) blocks = [wrapEven(l.text, W * wd.qw).length];
      else { const segs = l.text.split(/\s*\/\s*/), mw = W * wd.hw;
        blocks = [(segs.length <= 2 ? (ctx.measureText(segs.join(' ')).width <= mw ? [1] : wrapEven(l.text, mw)) : wrapEven(segs.join(' '), mw)).length]; }
      const n = Math.max(...blocks), base = quote ? subBottom + 40 - 50 : subBottom, top = base - (n - 1) * lh - size * .8;
      // gold words (hl) split over two lines by a plain wrap: lib-film.js now binds them (no-break spaces), so these are the blocks whose
      // line breaks move — re-render their ranges (#255 frame check: Q10·Q19·Q5 had lost their gold)
      let hlSplit = false;
      if (quote && l.hl) { const parts = V ? String(l.text).split(/\s*\/\s*/).filter(p => p.includes(l.hl)) : [String(l.text).replace(/\s*\/\s*/g, ' ')];
        hlSplit = parts.some(p => !wrapEven(V ? p : l.text, V ? W * wd.vw : W * wd.qw).some(x => x.includes(l.hl))); }
      out.push({ ori, s, id: l.id, kind: l.kind, n, over: Math.max(0, Math.round(SAFE - top)), hlSplit }); } }
  return out; }, { lines, scales, WID });
await browser.close();

for (const ori of ['v', 'h']) {
  console.log(`\n${ori === 'v' ? '세로 1080×1920' : '가로 1920×1080'}`);
  const at = s => res.filter(r => r.ori === ori && r.s === s), b = Object.fromEntries(at(1).map(r => [r.id, r]));
  for (const s of scales) { const a = at(s), hist = {}; for (const r of a) hist[r.n] = (hist[r.n] || 0) + 1;
    const grew = a.filter(r => r.n > b[r.id].n), over = a.filter(r => r.over > 0);
    console.log(`  ×${s.toFixed(2)}  줄 수 ${Object.entries(hist).map(([n, c]) => `${n}줄 ${c}`).join(' · ')}  | 줄이 는 것 ${grew.length}  | 안전선 위로 ${over.length}` +
      (grew.length ? `\n         늘어남: ${grew.map(r => `${r.id} ${b[r.id].n}→${r.n}`).join(', ')}` : '') +
      (over.length ? `\n         넘음: ${over.map(r => `${r.id}(${r.n}줄 +${r.over}px)`).join(', ')}` : '') +
      (a.some(r => r.hlSplit) ? `\n         금빛 강조가 두 줄로 갈림(lib-film: 짧은 강조는 한 줄로 묶어 줄 나눔이 바뀌고, 긴 강조는 두 줄에 걸쳐 금빛 — 이 성구 구간은 다시 렌더): ${a.filter(r => r.hlSplit).map(r => r.id).join(', ')}` : '')); }
}
