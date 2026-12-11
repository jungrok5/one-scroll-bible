#!/usr/bin/env node
// shot-sync.mjs <film> [--json] [--ori h|v] — does every shot move with its words? (관리자 #189, 2026-12-07: proposal 4)
// When a line moves (a re-take, a rewrite, a longer pause), the shot that shows it must move with it — or the picture and the
// words slide apart and the film has to be re-cut by hand and rendered again. Films with an edit table (CLIPS, 「kingdom」 on):
//   fixed   — a film-side anchor that does not move when every line moves: the page is opened, all line times are shifted by +1 s
//             and CLIPS is rebuilt; an anchor that stays put is a literal second, not A('<line>', ±s). (0 and DURATION are allowed.)
//   claimed — the lines a clip's own comment names before its colon ("// N01 N03: …"; "old N07" = an older script's line, skipped;
//             a "// #233 …" part is a feedback note, not a claim) must be on screen in
//             that clip: the line's span (its start → the next line) overlaps the clip by ≥ min(1 s, half the line) — a shot may start
//             a beat into its line (N43 → the rewind at +0.9 s); a line that slid out of its shot does not overlap.
//   gaps    — every spoken line starts inside some clip.
// Writes motion/out/<film>-shots-sync.json { ok, hash, fixed[], claimed[], gaps[] } — the picture gate reads it (stamp = render
// fingerprint v2, so an edit to film.html, script.json or the voice times makes it stale).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ctx, srcHash } from './pipeline/stages.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out'), args = process.argv.slice(2);
const film = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--ori');
if (!film) { console.error('usage: shot-sync.mjs <film> [--json] [--ori h|v]'); process.exit(1); }
const D = join(HERE, film), html = readFileSync(join(D, 'film.html'), 'utf8'), asJson = args.includes('--json');
const review = JSON.parse(readFileSync(join(D, 'review.json'), 'utf8')), ORI = args.includes('--ori') ? args[args.indexOf('--ori') + 1] : (review.format === 'long' ? 'h' : 'v');
const h0 = srcHash(ctx(film), { v: 2 }), TOL = .05;
const outFile = join(OUT, `${film}-shots-sync.json`);
const done = r => { writeFileSync(outFile, JSON.stringify({ ...r, hash: h0, v: 2, ori: ORI, at: new Date().toISOString() }, null, 1) + '\n');
  if (asJson) console.log(JSON.stringify(r)); else {
    for (const f of r.fixed || []) console.log(`✗ 고정 시각  ${f.blk} #${f.clip} 앵커 ${f.k}: ${f.t}s — 줄을 옮겨도 안 움직인다 (A('<줄>', ±초)로)`);
    for (const f of r.claimed || []) console.log(`✗ 샷 밖     ${f.id} ${f.at}s — 주석은 ${f.blk} #${f.clip}(${f.from}–${f.to}s)이라는데 그 밖이다`);
    for (const f of r.gaps || []) console.log(`✗ 빈 곳     ${f.id} ${f.at}s — 어느 샷에도 들지 않는다`);
    console.log(r.skip ? `– ${r.skip}` : `${r.ok ? '✓' : '✗'} ${film}: 샷 ${r.clips}개 · 줄 이름 ${r.named}개 확인 · 고정 ${r.fixed.length} · 샷 밖 ${r.claimed.length} · 빈 곳 ${r.gaps.length}  → ${outFile}`); }
  process.exit(r.ok ? 0 : 2); };

// ---------------------------------------------------------------- the edit table as written (one entry per source line)
const m = html.match(/\n\s*CLIPS = \[\n([\s\S]*?)\n\s*\];/);
if (!m) done({ ok: true, skip: 'CLIPS 편집표가 없는 영상 — 해당 없음', fixed: [], claimed: [], gaps: [] });
const entries = m[1].split('\n').filter(s => /^\s*(S1\(|id\(|\[)/.test(s)).map(s => {
  // claims = the ids before the first ':' of each '//' part; a part that starts with '#' is a feedback note (2026-12-11: a note
  // "#233 A2: … N29 …" made N29 a claim of the wrong shot and failed the gate) — explanations after the colon may name any line
  const ids = s.indexOf('//') < 0 ? [] : s.slice(s.indexOf('//') + 2).split('//').map(x => x.trim()).filter(x => !x.startsWith('#'))
    .flatMap(x => [...x.split(':')[0].matchAll(/(old\s+)?\b([A-Z]{1,2}\d{1,3}[a-z]?)\b/g)].filter(m => !m[1]).map(m => m[2]));
  return { blk: (s.match(/['"]([A-Z0-9]+)['"]/) || [])[1], ids }; });

// ---------------------------------------------------------------- the running page: anchors now, and with every line +1 s
const require = createRequire(join(HERE, '..', 'render.mjs')); let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(join(execSync('npm root -g').toString().trim(), 'playwright'))); }
const [W, H] = ORI === 'h' ? [1920, 1080] : [1080, 1920];
const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--allow-file-access-from-files', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
let P;
try { const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto(pathToFileURL(join(D, 'film.html')).href + `?render=1&o=${ORI}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  P = await page.evaluate(() => {
    const G = n => { try { return (0, eval)(n); } catch { return undefined; } }, L = (window.Film || {}).lines || {};
    const anchors = () => (G('CLIPS') || []).map(c => ({ blk: c[0], f: c[1].map(p => p[0]) }));
    const now = anchors(), at = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v.at]));
    let moved = null;
    if (typeof G('buildClips') === 'function') { for (const k in L) L[k].at += 1; try { G('buildClips')(); moved = anchors(); } finally { for (const k in L) L[k].at = at[k]; G('buildClips')(); } }
    const spoken = Object.entries(L).filter(([, v]) => v.kind === 'narr' || v.kind === 'quote').map(([k]) => k);
    return { now, moved, at, spoken, dur: window.DURATION };
  });
} finally { await browser.close(); }

// ---------------------------------------------------------------- checks
const r2 = x => Math.round(x * 100) / 100, fixed = [], claimed = [], gaps = [];
if (P.moved) P.now.forEach((c, i) => c.f.forEach((t, k) => { const d = P.moved[i].f[k] - t;
  if (Math.abs(d - 1) > .01 && t > TOL && Math.abs(t - P.dur) > TOL) fixed.push({ clip: i, blk: c.blk, k, t: r2(t) }); }));
const range = c => [Math.min(...c.f), Math.max(...c.f)];
if (entries.length !== P.now.length) console.error(`(주석 대조 생략: 편집표 줄 ${entries.length}개 ≠ 샷 ${P.now.length}개 — 한 줄에 샷 하나로 적는다)`);
const order = Object.entries(P.at).sort((x, y) => x[1] - y[1]), end = Object.fromEntries(order.map(([k, t], j) => [k, j + 1 < order.length ? order[j + 1][1] : P.dur]));
let named = 0;
if (entries.length === P.now.length) entries.forEach((e, i) => { const [a, b] = range(P.now[i]);
  for (const id of e.ids) { if (P.at[id] == null) continue; named++;
    const t0 = P.at[id], t1 = Math.max(end[id], t0 + .5), ov = Math.min(b, t1) - Math.max(a, t0);
    if (ov < Math.min(1, (t1 - t0) / 2) - TOL) claimed.push({ id, at: r2(P.at[id]), clip: i, blk: P.now[i].blk, from: r2(a), to: r2(b) }); } });
for (const id of P.spoken) { const t = P.at[id]; if (!P.now.some(c => { const [a, b] = range(c); return t >= a - TOL && t <= b + TOL; })) gaps.push({ id, at: r2(t) }); }
done({ ok: !fixed.length && !claimed.length && !gaps.length, clips: P.now.length, named, shots: P.now.map((c, i) => ({ i, blk: c.blk, from: r2(range(c)[0]), to: r2(range(c)[1]) })), fixed, claimed, gaps, ...(P.moved ? {} : { warn: 'buildClips가 없어 고정 시각은 못 쟀다' }) });
