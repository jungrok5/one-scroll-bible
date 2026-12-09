// Audit every effect a film uses — the audio itself and the prompt that made it (「kingdom」 2026-12-09 관리자 #206: "끼리리릭은 낚시줄
// 감는 소리나 태엽 감는 소리에 가까운데 이상하다 … 일레븐랩스에서는 왜 그렇게 나온 거지? 원인을 찾아서 앞으론 개선되게 해 줘 … 만들어 둔 효과음들도 다 검토해").
// The rope snap (K015, 1 s, "snapping under strain … fibrous crack, then a lurch of wood and a small splash") came back in both takes as
// 12–15 evenly spaced clicks in one second — a fishing reel / clockwork ratchet. Causes: three sounds asked for in one second (ElevenLabs'
// own guide: "one clear sound per generation — several sounds in one prompt blur together"), and words that describe tension, not the
// sound ("under strain", "fibrous"), which the model renders as rope fibres popping one by one. Picking takes by loudness numbers could
// not see it. So this tool listens for the pattern and reads the prompts:
//
//   node motion/films/sfx-audit.mjs <film> [--json] [--all]       every effect in sound/cues.json (unique files), worst first
//   node motion/films/sfx-audit.mjs --files a.mp3 b.mp3 …          just these files (sfx-cues.mjs pick uses the same measure)
//
// audio  ratchet = a run of evenly spaced clicks (period 10–150 ms) — reel, clockwork, zipper, creak; seconds of it in the file
// prompt several = more than one sound in one prompt · short = more sounds than seconds · words = tension/creak words that invite a
//        ratchet or squeak (strain, fibrous, creak, squeak, tension, winding, ratchet, grind, scrape, rasp, crank)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..');
const json = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));

// ---- audio: evenly spaced clicks -------------------------------------------------------------------------------------------
const R = 24000, HOP = 48; // 2 ms frames
export function ratchet(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(R), '-af', 'highpass=f=800', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  const b = r.stdout; if (!b?.length) return { dur: 0, ratchet_s: 0, r_max: 0 };
  const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = Math.floor(x.length / HOP);
  const e = new Float32Array(n); let pk = -200; // dB
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * HOP; j < (i + 1) * HOP; j++) s += x[j] * x[j]; e[i] = 10 * Math.log10(s / HOP + 1e-12); pk = Math.max(pk, e[i]); }
  // clicks: a 2 ms frame that is a local maximum ≥ 6 dB over the median of the 100 ms around it, within 35 dB of the file's peak,
  // and strong: within 10 dB of the loudest frame in the 300 ms around it (the small bumps between the clicks of a reel are not clicks)
  const on = [];
  for (let i = 1; i < n - 1; i++) {
    if (e[i] < pk - 35 || e[i] < e[i - 1] || e[i] < e[i + 1]) continue;
    const w = Array.from(e.subarray(Math.max(0, i - 25), Math.min(n, i + 25))).sort((p, q) => p - q);
    let top = -1e9; for (let k = Math.max(0, i - 75); k < Math.min(n, i + 75); k++) top = Math.max(top, e[k]);
    if (e[i] - w[w.length >> 1] >= 6 && e[i] >= top - 10 && (!on.length || i - on[on.length - 1] >= 4)) on.push(i);
  }
  // a ratchet = 7+ strong clicks in a row, 10–150 ms apart, the spacing changing smoothly (×0.8–1.25 from one gap to the next — a reel
  // or clockwork slowing down still counts) and lasting ≥ 0.25 s (one creak is a 0.1 s burst of such clicks — 「kingdom」 R05-a, a real
  // stool creak; K015 ran 0.6 s); random crackle (fire, coins, water) changes its spacing at random, so such a run is rare there
  const t = on.map(i => i * HOP / R);
  const runs = (lo, hi) => { let best = [0, 0], run = 1, start = 0, prev = 0;
    for (let k = 1; k < t.length; k++) {
      const d = t[k] - t[k - 1], inr = d >= lo && d <= hi, ok = inr && (!prev || (d / prev >= .8 && d / prev <= 1.25));
      if (ok) run++; else { run = inr ? 2 : 1; start = inr ? k - 1 : k; }
      prev = inr ? d : 0;
      if (run > best[0]) best = [run, t[k] - t[start]];
    }
    return best; };
  // a repeat = 5+ like hits 150–600 ms apart, evenly spaced: right for steps, knocks, hammering — wrong when one action was asked
  // (「kingdom」 P11 "standing up from a stool" came back as eight even knocks)
  const best = runs(.01, .15);
  // judder = the most strong clicks inside any 0.5 s, spacing ignored: a stool dragged in stutters (끄르르륵, 「kingdom」 #208 R03, 18 clicks
  // in 1.5 s at random spacing) is not even, so the ratchet run misses it
  let dense = 0; for (let k = 0, j = 0; k < t.length; k++) { while (t[k] - t[j] > .5) j++; dense = Math.max(dense, k - j + 1); }
  // hits for the repeat check: 10 ms frames (a knock rises over 20–40 ms, too slow for the 2 ms click finder), a local maximum over
  // ±60 ms, ≥ 10 dB over the median of the 300 ms around it and within 10 dB of the loudest frame in the 600 ms around it
  const F = 5, m = Math.floor(n / F), E = new Float32Array(m); for (let i = 0; i < m; i++) { let s = -1e9; for (let k = i * F; k < (i + 1) * F; k++) s = Math.max(s, e[k]); E[i] = s; }
  const hit = [];
  for (let i = 0; i < m; i++) {
    let lm = true; for (let k = Math.max(0, i - 6); k <= Math.min(m - 1, i + 6); k++) if (E[k] > E[i]) { lm = false; break; }
    if (!lm || E[i] < pk - 35) continue;
    const w = Array.from(E.subarray(Math.max(0, i - 15), Math.min(m, i + 15))).sort((p, q) => p - q);
    let top = -1e9; for (let k = Math.max(0, i - 30); k < Math.min(m, i + 30); k++) top = Math.max(top, E[k]);
    if (E[i] - w[w.length >> 1] >= 10 && E[i] >= top - 10) hit.push(i * F * HOP / R);
  }
  t.length = 0; t.push(...hit); const rep = runs(.15, .6);
  return { dur: +(x.length / R).toFixed(2), clicks: on.length, ratchet_n: best[0] >= 7 && best[1] >= .25 ? best[0] : 0, ratchet_s: best[0] >= 7 && best[1] >= .25 ? +best[1].toFixed(2) : 0, run_max: best[0],
    repeat_n: rep[0] >= 5 ? rep[0] : 0, repeat_s: rep[0] >= 5 ? +rep[1].toFixed(2) : 0, dense };
}

// ---- prompt: the guide's rules -----------------------------------------------------------------------------------------------
// prompts / actions that ask for repetition themselves — a run of even hits is what they want (plural or -ing forms only:
// "a soft wooden knock" is one knock — 「kingdom」 P11 asked for one and got eight)
export const REPEATS = /\b(steps|footsteps|walking|marching|knocks|knocking|hammering|drips|dripping|galloping|clapping|chimes|chiming|ticking|heartbeats?|drumming|drums|pounding|chopping|crackl\w*|wading|strides|striding|running|one by one|one after (another|the other)|each in turn|\d+ (knocks|steps|strokes|hits|blows)|(two|three|four|several|many) (knocks|steps|strokes|hits|blows))\b/i;
const RISKY = /\b(strain\w*|fibrous|fibres?|fibers?|creak\w*|squeak\w*|tension|taut|winding|wind(s|ing)? up|ratchet\w*|grind\w*|scrap(e|ing)|rasp\w*|crank\w*|stretch\w*)\b/gi;
export function lintPrompt(p, dur) {
  if (!p) return [];
  const out = [], body = p.replace(/\b(close|close-mic|distant|outdoors?|indoors?|quiet|soft|warm|clearly audible|no \w+)\b/gi, '');
  const parts = body.split(/,\s*then\b|\bthen\b|;|:|\s\+\s|,\s*and\b|\bfollowed by\b|\bas\b/i).map(s => s.trim()).filter(s => s.length > 6);
  if (parts.length >= 3) out.push(`several: ${parts.length} sounds in one prompt`);
  if (dur && parts.length >= 2 && dur < parts.length * .9) out.push(`short: ${parts.length} sounds in ${dur} s`);
  const w = [...new Set((p.match(RISKY) || []).map(s => s.toLowerCase()))]; if (w.length) out.push(`words: ${w.join(', ')}`);
  // naming the sound you do not want brings it in — describe the sound you want instead
  const neg = [...p.matchAll(/\b(?:not|no|without|never)\s+(?:a\s+|any\s+)?([a-z-]+)/gi)].map(m => m[0]); if (neg.length) out.push(`negation: ${neg.join(', ')}`);
  return out;
}

// ---- prompts of every effect we own (this film, earlier films, the first film) ----------------------------------------------
// keyed by where the file lives ("<film>/<name>", "pilot/<name>"): names repeat across films and kinds — 「kingdom」 effect N02 took a
// narration line N02 of another film as its prompt until 2026-12-09 (#208). Speech-model entries are voices, not effects: skipped
function promptIndex() {
  const idx = new Map(), add = (f, k) => { if (!existsSync(f)) return; for (const e of json(f).entries || []) if (e.name && e.prompt && !/^eleven_(v\d|multilingual|flash|turbo)/.test(e.model || '')) idx.set(k + '/' + e.name, e); };
  for (const d of readdirSync(HERE, { withFileTypes: true })) if (d.isDirectory()) add(join(HERE, d.name, 'sound', 'prompts.json'), d.name);
  const pd = join(ROOT, 'motion', 'pilot', 'audio', 'prompts'); if (existsSync(pd)) for (const f of readdirSync(pd)) if (f.endsWith('.json')) add(join(pd, f), 'pilot');
  return idx;
}
const ownerOf = f => (f.replace(/\\/g, '/').match(/motion\/films\/([^/]+)\/sound\//) || [, 'pilot'])[1];

// run as a command only when called directly — sfx-cues.mjs imports ratchet / lintPrompt / REPEATS
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) main();
function main() {
const a = process.argv.slice(2);
if (a[0] === '--files') {
  for (const f of a.slice(1)) console.log(basename(f), JSON.stringify(ratchet(f)));
  process.exit(0);
}
const film = a[0]; if (!film) { console.error('usage: sfx-audit.mjs <film> [--json] [--all] | --files a.mp3 …'); process.exit(2); }
const S = join(HERE, film, 'sound'), C = json(join(S, 'cues.json')), P = existsSync(join(S, 'sfx-plan.json')) ? json(join(S, 'sfx-plan.json')) : { items: [] };
const idx = promptIndex(), planPrompt = new Map();
for (const x of [...(P.items || []), ...(P.beds || [])]) if (x.sound?.new) planPrompt.set(x.sound.new.id, { prompt: x.sound.new.prompt, dur: x.sound.new.dur });
const byFile = new Map(); for (const c of C.sfx || []) { const k = c.file; if (!byFile.has(k)) byFile.set(k, []); byFile.get(k).push(c); }
const rows = [];
for (const [f, cs] of byFile) {
  const id = basename(f).replace(/\.\w+$/, ''), e = idx.get(ownerOf(f) + '/' + id), pp = planPrompt.get(id), prompt = e?.prompt || pp?.prompt || '', dur = e?.params?.duration_seconds ?? pp?.dur;
  const au = ratchet(join(ROOT, f)), lint = lintPrompt(prompt, dur), flags = [...(au.ratchet_n ? [`ratchet: 딸깍 ${au.ratchet_n}번이 ${au.ratchet_s} s 동안 고르게`] : []),
    ...(au.repeat_n && !REPEATS.test(prompt + ' ' + (cs[0].what || '')) ? [`repeat: 같은 타격 ${au.repeat_n}번이 ${au.repeat_s} s 동안 고르게 — 프롬프트는 한 번의 동작`] : []), ...lint];
  rows.push({ id, file: f, uses: cs.length, at: cs.map(c => c.at), ko: cs[0].ko || '', what: (cs[0].what || '').slice(0, 60), prompt, dur, ...au, flags });
}
const bad = r => r.flags.some(s => /^(ratchet|repeat)/.test(s));
rows.sort((p, q) => (bad(q) - bad(p)) || q.flags.length - p.flags.length || q.run_max - p.run_max);
if (a.includes('--json')) { console.log(JSON.stringify(rows, null, 1)); process.exit(0); }
const mm = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
console.log(`${film}: 효과음 파일 ${rows.length}개 (큐 ${C.sfx.length}) · 소리 이상(딸깍 반복·고른 되풀이) ${rows.filter(bad).length} · 프롬프트 경고 ${rows.filter(r => r.flags.some(s => !/^(ratchet|repeat)/.test(s))).length}`);
for (const r of rows) if (r.flags.length || a.includes('--all'))
  console.log(`  ${r.id.padEnd(12)} ×${r.uses} ${r.at.slice(0, 4).map(mm).join(' ')}${r.at.length > 4 ? ' …' : ''}  ${r.flags.join(' · ') || '-'}  | ${r.ko || r.what}`);
}
