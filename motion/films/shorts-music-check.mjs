#!/usr/bin/env node
// shorts-music-check.mjs <film> [--plan plan-score.json] [--json] — does every scene short start and end where the music does?
// (rules music-shorts-boundaries; 관리자 2026-12-07 「kingdom」 #194 "OST 때는 쇼츠 자르는 것도 애매했잖아 — 이전처럼 하면 이 부분도 다시 확인해 봤어?")
// Shorts are written as line ids (sound/plan-shorts-music.json scene_shorts.list: from_id → to_id), so their times follow the script:
// start = from_id − 0.3 s, end = the line after to_id. The music is cues.json music (layers aside), or --plan <plan>.
//   start — a cue must begin at or up to its intro_s (a bed under a chapter title) before the short (or ≤ 1.5 s before);
//   end   — a cue must end within ±2.5 s of the short's end (the music resolves there), not run on through it;
//   len   — ≤ targets.json clips.short_max_s (60).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), film = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--plan');
if (!film) { console.error('usage: shorts-music-check.mjs <film> [--plan plan-score.json] [--json]'); process.exit(1); }
const S = join(HERE, film, 'sound'), J = f => JSON.parse(readFileSync(f, 'utf8'));
// default = what is heard: cues.json music (score-cues.mjs writes it from the plan, intro_s carried); --plan = a plan before it is built
// (2026-12-07: the default used to be plan-score.json, which went stale the moment plan-score.v2.json replaced it)
const planF = args.includes('--plan') ? join(S, args[args.indexOf('--plan') + 1]) : null;
const cues = (planF ? J(planF).cues : J(join(S, 'cues.json')).music).filter(c => !c.layer);
const SP = J(join(S, 'plan-shorts-music.json')), byId = Object.fromEntries((SP.cue_map?.cues || []).map(c => [c.id, c]));
const sc = J(join(HERE, film, 'script.json')), L = (sc.lines || sc).slice().sort((a, b) => a.at - b.at);
let MAX = 60; try { MAX = J(join(HERE, 'pipeline', 'targets.json')).clips?.short_max_s || 60; } catch { }
const at = id => L.find(l => l.id === id)?.at, after = id => { const i = L.findIndex(l => l.id === id); return L[i + 1] ? L[i + 1].at : sc.dur || cues.reduce((m, c) => Math.max(m, c.at + c.len), 0); };
const r1 = x => Math.round(x * 10) / 10, out = [];
for (const s of SP.scene_shorts?.list || []) {
  const f0 = at(s.from_id), ec = s.end_cue && cues.find(c => c.id === s.end_cue), to = ec ? ec.at + ec.len : after(s.to_id), why = [];   // end_cue: the short ends where that cue resolves
  if (f0 == null || at(s.to_id) == null) { out.push({ id: s.id, picked: !!s.picked, why: [`줄이 원고에 없다: ${s.from_id} → ${s.to_id}`] }); continue; }
  const from = f0 - .3, len = to - from;
  const st = cues.filter(c => c.at <= from + .05 && from - c.at <= Math.max(1.5, (c.intro_s ?? byId[c.id]?.intro_s ?? 0) + .5));   // intro_s = a melody-less bed before the short
  if (!st.length) { const c = cues.filter(c => c.at < from && c.at + c.len > from).pop(); why.push(`시작 ${r1(from)}s가 큐 ${c ? c.id + `(${r1(c.at)}s 시작)` : '?'} 한가운데 — 음악이 중간에서 시작`); }
  // a cue resolves where its fade-out begins as much as where its tail ends (the tail past it is only the cross-fade into the next cue,
  // score-cues.mjs min_overlap — 2026-12-07 C2: W2b resolves at 692.2, its 1 s joint into K17 runs to 693.3)
  const en = cues.filter(c => Math.min(Math.abs(c.at + c.len - to), Math.abs(c.at + c.len - (c.fout || 0) - to)) <= 2.5);
  if (!en.length) { const c = cues.filter(c => c.at < to - 2.5 && c.at + c.len > to + 2.5).pop(); why.push(`끝 ${r1(to)}s에 맺히는 큐가 없다${c ? ` — ${c.id}(${r1(c.at)}–${r1(c.at + c.len)}s)가 그 너머로 이어짐(음악이 잘림)` : ''}`); }
  if (len > (s.max_s || MAX) + .5) why.push(`길이 ${r1(len)}s > ${s.max_s || MAX}s`);   // max_s: a longer short the owner allowed
  out.push({ id: s.id, picked: !!s.picked, from: r1(from), to: r1(to), len: r1(len), title: s.title, ok: !why.length, why });
}
if (args.includes('--json')) console.log(JSON.stringify(out));
else { for (const o of out) console.log(`${o.ok ? '✓' : '✗'} ${o.id.padEnd(4)} ${o.picked ? '쇼츠' : '후보'} ${String(o.from).padStart(7)}–${String(o.to).padEnd(7)} ${String(o.len).padStart(5)}s  ${o.title || ''}${o.why.length ? '\n     - ' + o.why.join('\n     - ') : ''}`);
  const bad = out.filter(o => !o.ok && o.picked); console.log(`\n쇼츠 ${out.filter(o => o.picked).length}편 중 음악과 안 맞는 것 ${bad.length} (후보 ${out.filter(o => !o.ok && !o.picked).length})`); }
process.exit(out.some(o => !o.ok && o.picked) ? 2 : 0);
