// Music cue sheet from one theme song's arrangements (「kingdom」, 2026-12-06 — Suno 주제곡 「빈손」 + 부별 편곡).
//   node motion/films/theme-cues.mjs <film> [--dry]
// Reads sound/music-plan.json (files, part → arrangement, windows W1–W5) and sound/plan-shorts-music.json cue_map (K01…, part,
// from, to) and writes sound/cues.json { dur, music, sfx } — sfx kept from an existing cues.json. Each part plays its arrangement
// onward from where the part's previous cue stopped, every cue starting on a phrase (a section start, or a 4-bar grid when the file
// has no sections) so a cue cut out for a Short starts on a phrase; consecutive cues overlap by xfade s (fade in xfade, fade out
// fout). A window (music in the lead, no narration) empties every cue under it and lays its own source there. Level: db = target
// LUFS − the file's LUFS (under narration plan.under_lufs + part_db; a window its own lufs).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), [film, ...rest] = process.argv.slice(2), dry = rest.includes('--dry');
if (!film) { console.error('usage: node motion/films/theme-cues.mjs <film> [--dry]'); process.exit(2); }
const S = join(HERE, film, 'sound'), json = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const P = json(join(S, 'music-plan.json')), M = json(join(S, 'plan-shorts-music.json')).cue_map.cues;
const old = existsSync(join(S, 'cues.json')) ? json(join(S, 'cues.json')) : {};
const D = +(json(join(HERE, film, 'script.json')).dur || P.dur || M[M.length - 1].to);
const X = P.xfade ?? 1.5, FO = P.fout ?? 2.5, r2 = v => Math.round(v * 100) / 100;
const phrases = f => f.sections || Array.from({ length: Math.ceil(f.dur / (960 / f.bpm)) }, (_, i) => r2(i * 960 / f.bpm));
// the phrase start at or after p (and one that leaves room for len); past the end → back to the second phrase
const pick = (f, p, len) => { const ph = phrases(f).filter(s => s + len <= f.dur - 1); if (!ph.length) return 0;
  const a = ph.find(s => s >= p - 2); return a ?? ph[Math.min(1, ph.length - 1)]; };
// cue time minus the windows → the pieces that still play under narration
const W = P.windows || [];
const minus = (a, b) => W.reduce((segs, w) => segs.flatMap(([s, e]) => e <= w.from || s >= w.to ? [[s, e]] :
  [...(s < w.from ? [[s, w.from]] : []), ...(e > w.to ? [[w.to, e]] : [])]), [[a, b]]);
const music = [], ptr = {};
for (const c of M) {
  const src = P.parts[c.part], f = P.files[src]; if (!f) throw new Error(`part ${c.part}: no file "${src}"`);
  for (const [s, e] of minus(c.from, c.to)) {
    if (e - s < 2) continue;
    const first = s === 0, last = e >= D - .05, at = first ? 0 : s - X / 2, len = (last ? D : e + X / 2) - at + (last ? 0 : FO - X / 2);
    const off = pick(f, ptr[src] ?? 0, len); ptr[src] = off + len - FO;
    const db = r2(P.under_lufs + (P.part_db?.[c.part] || 0) - f.lufs);
    music.push({ id: `${c.id}${s > c.from ? 'b' : ''}`, file: f.file, at: r2(at), off: r2(off), len: r2(len), fin: first ? .5 : X, fout: last ? 1.5 : FO, db, part: c.part, src });
  }
}
for (const w of W) {
  const f = P.files[w.src], at = w.from - X, len = (w.end ? D - at : w.to + X - at + FO - X);
  music.push({ id: w.id, file: f.file, at: r2(at), off: r2(w.off), len: r2(len), fin: X, fout: w.end ? 1.5 : FO, db: r2(w.lufs - f.lufs), window: true, src: w.src, ...(w.swell ? { swell: w.swell } : {}) });
}
music.sort((a, b) => a.at - b.at);
for (const m of music) { const f = Object.values(P.files).find(x => x.file === m.file); if (m.off + m.len > f.dur + .05) console.log(`! ${m.id}: ${m.off}+${m.len} > ${f.dur} (${m.src}) — the file runs out`); }
const out = { dur: D, note: `theme-cues.mjs ← sound/music-plan.json + plan-shorts-music.json cue_map (${new Date().toISOString().slice(0, 10)}). 효과음은 따로.`, bus: old.bus || {}, music, sfx: old.sfx || [], ducks: old.ducks || [] };
for (const m of music) console.log(`${m.id.padEnd(5)} ${String(m.at).padStart(7)} → ${String(r2(m.at + m.len)).padStart(7)}  ${m.src.padEnd(8)} off ${String(m.off).padStart(6)}  ${m.db > 0 ? '+' : ''}${m.db} dB${m.window ? '  ◆ ' + (m.swell || 'window') : ''}`);
if (!dry) { writeFileSync(join(S, 'cues.json'), JSON.stringify(out, null, 1) + '\n'); console.log(`→ ${join(S, 'cues.json')} (${music.length} music cues)`); }
