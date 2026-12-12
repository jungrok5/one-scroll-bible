// Foley from the simulation: the stained-glass window's own events → sound, on the frame each happens (「kingdom」 #252, 관리자 2026-12-12:
// "스테인드글라스 깨질 때랑 다시 붙을 때 효과음이 영상 내용대로 잘 나오도록 해줘 — 전엔 안 그랬거든"). Before, the fall and the rewind each had ONE long
// effect laid by eye (X018 "panes hit the floor" 5 s from 163.0 — the first breaks are at 161.9; X020 a 12 s "tape rewinds" whoosh while
// ~200 panes snap home one by one from 167.6 to 178.5). Here every event is read from the module the picture is drawn with:
//   fall   — each pane's release from the lead (cells[].rel, tape s) and each landing break (bodies gen ≥ 2 born, tape s), on the
//            slow-motion tape → film clock (tapeToFilm, as glass-shatter3.js) and the edit table (window.__CLIPS, block → film)
//   rewind — each pane's home time (cells[].home, the module's own plan(B)) on every P2 clip that plays the rewind (N43, K01, S2)
// then mixes one short glass sound per event (a few takes, pitch and level by pane size, events closer than 40 ms merged) into
// sound/audio/<id>.wav and writes them as cues (spec: sound/glass-foley.json).
//   node motion/films/glass-foley.mjs <film> [--events]      → sound/glass-events.json (+ print)
//   node motion/films/glass-foley.mjs <film> --mix           → sound/audio/GF-*.wav + cues.json music untouched, sfx GF-* replaced
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { execSync, spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), film = args.find(a => !a.startsWith('--'));
if (!film) { console.error('usage: glass-foley.mjs <film> [--events|--mix]'); process.exit(1); }
const D = join(HERE, film), S = join(D, 'sound'), rd = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const EV = join(S, 'glass-events.json');

// the module's slow-motion clock (glass-shatter3.js tapeToFilm — keep in step)
const lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function tapeToFilm(x) { let s = 0; const N = 240 * 16;
  for (let k = 0; k <= N; k++) { if (s >= x) return k / 240; const u = k / 240, rt = u < .25 ? 1 : u < 1.7 ? lerp(1, .3, ss(.25, .45, u)) : lerp(.3, 1, ss(1.7, 2.9, u)); s += rt / 240; }
  return 16 + (x - s); }
// block → film through every P2 clip whose block range holds b (a block second can play more than once)
const films = (clips, b) => { const out = []; for (const [blk, an] of clips) { if (blk !== 'P2') continue;
  for (let i = 0; i < an.length - 1; i++) { const [f0, o0] = an[i], [f1, o1] = an[i + 1]; if (b >= Math.min(o0, o1) && b <= Math.max(o0, o1) && o1 !== o0) out.push(f0 + (f1 - f0) * (b - o0) / (o1 - o0)); } } return out; };

async function readEvents() {
  const require = createRequire(import.meta.url); let chromium;
  try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(join(execSync('npm root -g').toString().trim(), 'playwright'))); }
  const OLD = rd(join(D, 'rounds', 'script-7.json')), B2 = Object.fromEntries(OLD.lines.map(l => [l.id, l.at]));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
  try { const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await page.goto(pathToFileURL(join(D, 'film.html')).href + '?render=1&o=v');
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
    return await page.evaluate(async B2 => {
      const M = await import('./glass-shatter3.js'), inst = await M.build(1080, 1920), c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
      inst.draw(c.getContext('2d'), 200, B2);   // plan(B2): the cells' home times
      const T = inst.beats(), F = inst.F;
      return { clips: window.__CLIPS, brk: T.brk, rew: T.rew,
        cells: F.cells.map(x => ({ i: x.i, rel: x.rel, settle: x.settle, home: x.home, area: x.area, stay: !!x.stay })),
        breaks: F.bodies.filter(b => b.gen >= 2).map(b => ({ born: b.born, area: b.area, root: b.root, parent: b.parent })) };
    }, B2);
  } finally { await browser.close(); }
}

if (!args.includes('--mix')) {
  const r = await readEvents(), ev = [];
  const blockOfTape = x => r.brk + tapeToFilm(x);
  for (const c of r.cells) if (!c.stay) for (const t of films(r.clips, blockOfTape(c.rel))) ev.push({ t, kind: 'release', size: c.area });
  // a landing break: the first gen-2 shard of each parent at its born time (the hit), size = the shards of that break together
  const byHit = new Map(); for (const b of r.breaks) { const k = b.parent + '@' + b.born.toFixed(3); const h = byHit.get(k) || { born: b.born, size: 0 }; h.size += b.area; byHit.set(k, h); }
  for (const h of byHit.values()) for (const t of films(r.clips, blockOfTape(h.born))) ev.push({ t, kind: 'break', size: h.size });
  for (const c of r.cells) if (!c.stay && c.home != null) for (const t of films(r.clips, c.home)) ev.push({ t, kind: 'home', size: c.area });
  ev.sort((a, b) => a.t - b.t);
  const sum = {}; for (const e of ev) { const k = e.kind + ' ' + Math.floor(e.t); sum[k] = (sum[k] || 0) + 1; }
  writeFileSync(EV, JSON.stringify({ made: new Date().toISOString(), brk: r.brk, rew: r.rew, events: ev.map(e => ({ ...e, t: +e.t.toFixed(3), size: +e.size.toFixed(4) })) }, null, 0) + '\n');
  console.log(`${ev.length} events → ${EV}`); for (const [k, n] of Object.entries(sum)) console.log('  ', k, n);
}

// ---------------------------------------------------------------- --mix: one grain per event, summed in Node (900 events: too many for an ffmpeg graph)
if (args.includes('--mix')) {
  const SR = 48000, spec = rd(join(S, 'glass-foley.json')), E = rd(EV).events;
  const pcm = f => { const b = execSync(`ffmpeg -v error -i "${f}" -ac 1 -ar ${SR} -f f32le -`, { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
  // grains: each take cut at its onsets (a take that ticks five times gives five grains — ElevenLabs rarely makes ONE tick)
  const grains = {};
  for (const [kind, files] of Object.entries(spec.takes)) { grains[kind] = [];
    for (const f of files) { const x = pcm(join(S, f)), W = 240, env = []; for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let j = i; j < i + W; j++) s += x[j] * x[j]; env.push(10 * Math.log10(s / W + 1e-12)); }
      const on = []; for (let k = 1; k < env.length; k++) if (env[k] > spec.onset_db && env[k] - env[k - 1] > 6 && (!on.length || k - on[on.length - 1] > 6)) on.push(k);
      for (const [n, k] of on.entries()) { const a = Math.max(0, k * W - 120), b = Math.min(x.length, n + 1 < on.length ? on[n + 1] * W - 120 : a + SR * spec.max_len[kind], a + SR * spec.max_len[kind]);
        const g = x.slice(a, b), fade = Math.min(g.length, SR * .04); for (let i = 0; i < fade; i++) g[g.length - 1 - i] *= i / fade; let pk = 0; for (const v of g) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < g.length; i++) g[i] /= pk || 1;
        if (g.length > SR * .03) grains[kind].push(g); } }
    console.log(kind, grains[kind].length, 'grains'); }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const seg of spec.segments) {
    const ev = E.filter(e => e.t >= seg.from && e.t < seg.to && seg.kinds.includes(e.kind)), len = seg.to - seg.from + 1.5, out = new Float32Array(Math.ceil(len * SR));
    const maxA = Math.max(...ev.map(e => e.size)), busy = new Map();   // density: events in the same 50 ms share their loudness (√n)
    for (const e of ev) { const k = Math.floor(e.t / .05); busy.set(k, (busy.get(k) || 0) + 1); }
    for (const e of ev) { const G = grains[e.kind]; if (!G.length) continue; const g = G[Math.floor(rnd() * G.length)];
      const rate = Math.pow(2, (spec.pitch[e.kind] || 0) / 12 + (rnd() - .5) * .35 - .25 * Math.sqrt(e.size / maxA)), gain = spec.gain[e.kind] * (.3 + .7 * Math.sqrt(e.size / maxA)) / Math.sqrt(busy.get(Math.floor(e.t / .05)));
      // ±25 ms and ±25 % per pane (2026-12-13: K01's panes seat on an even schedule — five snaps evenly in 0.75 s read as a ratchet, sound gate #206; 25 ms is under what the eye ties to a frame)
      const gj = gain * (.75 + .5 * rnd()), o = Math.max(0, Math.round((e.t + (rnd() - .5) * .05 - seg.from) * SR)); for (let i = 0; ; i++) { const p = i * rate, j = Math.floor(p); if (j + 1 >= g.length || o + i >= out.length) break; out[o + i] += gj * (g[j] + (g[j + 1] - g[j]) * (p - j)); } }
    let pk = 0; for (const v of out) pk = Math.max(pk, Math.abs(v)); const sc = pk > .9 ? .9 / pk : 1; const buf = Buffer.alloc(out.length * 4); for (let i = 0; i < out.length; i++) buf.writeFloatLE(out[i] * sc, i * 4);
    const raw = join(S, 'audio', seg.id + '.f32'), mp3 = join(S, 'audio', seg.id + '.mp3'); writeFileSync(raw, buf);
    execSync(`ffmpeg -v error -y -f f32le -ar ${SR} -ac 1 -i "${raw}" -af "aecho=0.8:0.6:60|130:0.25|0.15" -c:a libmp3lame -b:a 192k "${mp3}"`); execSync(`node -e "require('fs').unlinkSync(process.argv[1])" "${raw}"`);
    console.log(`${seg.id}: ${ev.length} events ${seg.from}–${seg.to} → ${mp3}`); }
}
