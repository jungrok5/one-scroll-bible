// Can the effects be HEARD in the narrated film, and how far under the voice is the music? — measured on the stems as sound.mjs lays them.
// 「kingdom」 2026-12-08 관리자 #202 "효과음 거의 안 들려 … 배치가 안 된 게 아닌가 싶을 정도": 168 of 207 effects sat more than 6 dB under
// music + voice (137 more than 10 dB) — the levels had been set against the music alone (sfx-stick.mjs) while 88 % of the effects play
// under narration, which runs ~5 dB over the music in a long film. This measures against what is really playing at that moment.
//   node motion/films/sfx-heard.mjs <film> [--json] [--list] [--fit]
// margin = the effect's loudest 100 ms − the level (1 s around it) of music + voice. Masked = margin < −10 dB (the ear loses it).
// music_under_voice = the voice's median 2 s level − the music's median over the same voiced windows (LU-ish, unweighted RMS).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { music, renderCues, fileOfFor } from './music-bus.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..'), a = process.argv.slice(2), film = a[0];
if (!film) { console.error('usage: sfx-heard.mjs <film> [--json] [--list]'); process.exit(2); }
const S = join(HERE, film, 'sound'), C = JSON.parse(readFileSync(join(S, 'cues.json'), 'utf8')), R = 24000, fo = fileOfFor(ROOT, S), D = C.dur || 180;
const M = music(C, fo, R, 1).x, X = C.sfx?.length ? renderCues(C.sfx, C, R, 1, fo, 'sfx') : new Float32Array(M.length);
const vf = join(ROOT, 'motion', 'out', `${film}-voice.wav`);
let V = new Float32Array(M.length);
if (existsSync(vf)) { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', vf, '-ac', '1', '-ar', String(R), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }).stdout; V = new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.length)); }
else console.error(`(${vf} 없음 — 목소리 없이 잰다; sound.mjs를 먼저)`);
const lv = (x, s, e) => { let t = 0; const i0 = Math.max(0, Math.floor(s * R)), i1 = Math.min(x.length, Math.floor(e * R)); for (let i = i0; i < i1; i++) t += x[i] * x[i]; return 10 * Math.log10(t / Math.max(1, i1 - i0) + 1e-12); };
const pk = (x, s, e) => { let m = -120; for (let t = s; t + .1 <= e; t += .05) m = Math.max(m, lv(x, t, t + .1)); return m; };
const rows = (C.sfx || []).map(c => { const s = c.at, e = c.at + Math.max(.2, c.len || 1.5), p = pk(X, s, e), mu = lv(M, s - .5, e + .5), vo = lv(V, s - .5, e + .5);
  return { id: c.id, at: +s.toFixed(2), what: (c.what || '').slice(0, 70), margin: +(p - 10 * Math.log10(10 ** (mu / 10) + 10 ** (vo / 10))).toFixed(1), voiced: vo > -45 }; });
const q = (arr, f) => { if (!arr.length) return null; const s = [...arr].sort((x, y) => x - y); return +s[Math.floor(f * (s.length - 1))].toFixed(1); };
const mg = rows.map(r => r.margin);
// music under voice: 2 s windows where the voice speaks
const mw = [], vw = []; for (let t = 0; t + 2 <= Math.min(D, V.length / R); t += 2) { const v = lv(V, t, t + 2); if (v > -40) { vw.push(v); mw.push(lv(M, t, t + 2)); } }
const out = { film, effects: rows.length, margin: [q(mg, .1), q(mg, .5), q(mg, .9)], masked: rows.filter(r => r.margin < -10).length,
  masked_share: rows.length ? +(rows.filter(r => r.margin < -10).length / rows.length).toFixed(2) : 0, under_voice: rows.filter(r => r.voiced).length,
  music_under_voice: vw.length ? +(q(vw, .5) - q(mw, .5)).toFixed(1) : null, buried: [...rows].sort((p, r) => p.margin - r.margin).slice(0, 12) };
// --fit: write each effect's level correction into sfx-plan.json (items[i].fit / beds[j].fit, dB) so its margin lands in the window
// sfx-plan.json fit = { spot: [lo, hi], soft: [lo, hi], max_up, max_down } (default spot −3…+4, soft −7…0) — heard, never sticking out;
// then `sfx-cues.mjs build` lays them. One pass is exact: the margin is against music + voice, which the effects do not change.
if (a.includes('--fit')) {
  const PF = join(S, 'sfx-plan.json'), P = JSON.parse(readFileSync(PF, 'utf8').replace(/^﻿/, '')), F = { spot: [-3, 4], soft: [-7, 0], max_up: 12, max_down: 8, ...(P.fit || {}) };
  const all = [...P.items, ...(P.beds || [])], byId = new Map((P.beds || []).map(b => [b.id, b])); let up = 0, down = 0;
  for (const r of rows) { const x = /^X\d+$/.test(r.id) ? all[+r.id.slice(1)] : byId.get(r.id); if (!x) continue;
    // a place bed (crowd, wind, water — sfx-plan beds) under narration sits UNDER the voice like the music, never pulled up to it:
    // 「kingdom」 #218 관리자 2026-12-10 "삭개오 씬에 시장 소리가 커서 나래이션이 묻힌다" — the soft window had raised the noon-market
    // crowd bed P07 by +10.7 dB so it sat within 7 dB of the narration (bed_voiced default −16…−10)
    const bed = !/^X\d+$/.test(r.id), soft = x.sound?.soft || x.p === 'n' || bed,
      [lo, hi] = bed && r.voiced ? (F.bed_voiced || [-16, -10]) : soft ? F.soft : F.spot;
    const d = r.margin < lo ? lo - r.margin : r.margin > hi ? hi - r.margin : 0; if (!d) continue;
    const f = Math.round(Math.max(-F.max_down, Math.min(F.max_up, (x.fit || 0) + d)) * 10) / 10; if (f === (x.fit || 0)) continue;
    f > (x.fit || 0) ? up++ : down++; x.fit = f; }
  writeFileSync(PF, JSON.stringify(P, null, 1) + '\n');
  console.log(`fit → sfx-plan.json: ${up} up, ${down} down — now run sfx-cues.mjs build ${film}, then sfx-heard again`); process.exit(0); }
if (a.includes('--json')) { console.log(JSON.stringify(out)); process.exit(0); }
console.log(`${film}: 효과음 ${out.effects}개 · 음악+목소리 대비 margin p10/p50/p90 ${out.margin.join(' / ')} dB · 묻힘(<−10 dB) ${out.masked}개(${Math.round(out.masked_share * 100)}%) · 해설 밑 ${out.under_voice}개`);
console.log(`음악은 목소리보다 ${out.music_under_voice} dB 아래(목소리가 나오는 2초 창의 가운데값)`);
// is the narration clear? per music cue: median of voice − (music + effects) over its 2 s windows of solid speech (voice > −30 dB)
// 「kingdom」 #218: the noon market (B1 oud·qanun·darbuka + crowd bed) left the voice only 2.3 dB over the bed; the lake pilot A 5.9
{ const VC = 4, bad = [];
  for (const m of C.music || []) { if (m.layer) continue; const w = [];
    for (let t = m.at; t + 2 <= m.at + (m.len || 0); t += 1) { const v = lv(V, t, t + 2); if (v <= -30) continue;
      const bedL = 10 * Math.log10(10 ** (lv(M, t, t + 2) / 10) + 10 ** (lv(X, t, t + 2) / 10)); w.push(v - bedL); }
    if (w.length >= 3) { const md = q(w, .5); if (md < VC) bad.push(`${m.id}@${m.at} ${md} dB(${w.length})`); } }
  console.log(`해설이 또렷한가 — 목소리 − (음악+효과음) 가운데값 ${VC} dB 미만인 음악 큐: ${bad.length ? bad.join(' · ') : '없음'}`); }
// --cues: every music cue's median voice − music over its voiced 2 s windows (2026-12-13: the film-wide median says "music too low under the
// voice" while single cues mask it — this shows which cues to raise and which to lower)
if (a.includes('--cues') || a.includes('--fit-music')) { const all = [];
  for (const m of C.music || []) { if (m.layer) continue; const w = []; for (let t = m.at; t + 2 <= m.at + (m.len || 0); t += 1) { const v = lv(V, t, t + 2); if (v > -40) w.push(v - lv(M, t, t + 2)); }
    if (w.length >= 2) all.push([m.id, m.at, m.db, q(w, .5), w.length]); }
  // --fit-music: pull each cue (≥ 3 voiced windows) into the window [LO, HI] dB under the voice (--fit-music [LO HI], default 4 5.5) — db += md − HI when quieter (≤ +5),
  // db −= 4 − md when louder (≤ −4); writes cues.json (m.db, m.fit_voice note). Run sound.mjs, then sfx-heard again.
  if (a.includes('--fit-music')) { const ch = [], fi = a.indexOf('--fit-music'), LO = +a[fi + 1] || 4, HI = +a[fi + 2] || 5.5;   // window [LO, HI] dB under the voice (default 4–5.5: the gate wants the film median ≤ 5)
    for (const [id, , , md, n] of all) { if (n < 3) continue; const m = C.music.find(x => x.id === id), d = md > HI ? Math.min(5, md - HI) : md < LO ? -Math.min(4, LO - md) : 0;
      if (Math.abs(d) < .3) continue; m.db = +(m.db + d).toFixed(1); m.fit_voice = `${md} dB under the voice → ${d > 0 ? '+' : ''}${d.toFixed(1)} dB (sfx-heard --fit-music)`; ch.push(`${id} ${d > 0 ? '+' : ''}${d.toFixed(1)}`); }
    writeFileSync(join(S, 'cues.json'), JSON.stringify(C, null, 1) + '\n'); console.log(`fit-music → cues.json: ${ch.join(' · ') || '바꿀 것 없음'}`); }
  all.sort((x, y) => y[3] - x[3]); console.log('음악 큐별 목소리 − 음악(가운데값, 목소리 창 수) — 위가 조용한 큐:'); for (const [id, at, db, md, n] of all) console.log(`  ${id.padEnd(8)} @${String(at).padStart(7)}  db ${String(db).padStart(5)}  ${String(md).padStart(5)} dB (${n})`); }
for (const r of (a.includes('--list') ? [...rows].sort((p, r2) => p.margin - r2.margin) : out.buried)) console.log(`  ${String(r.at).padStart(7)}s  ${String(r.margin).padStart(6)} dB  ${r.id}  ${r.what}`);
