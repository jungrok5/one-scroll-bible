// Place a script round's new and re-recorded narration on the film's clock — after script-edit.mjs --write and the new takes.
//   node motion/films/voice-place.mjs <film> <spec.json>            dry run: every run of new lines, its room, the time to insert
//   node motion/films/voice-place.mjs <film> <spec.json> --write    time-insert.mjs --write with the computed inserts, then the new
//                                                                   lines' `at` in script.json and sound/place.json
// spec (optional keys): { "gap": 0.8, "gap_quote": 1.2, "lead": ["<id of a run's first line>"], "after": { "<id>": { "line": "<any script id>", "off": 6, "tail"?: 2.5 } }, "chapter_breath": 5,
//                         "remove": [{ "before": "<id>", "sec": 3, "why": "…" }] }
//   "after": that line starts a run of its own at <line>.at + off (after an on-screen-only verse, whose reading time the voice does not show).
//   A run of new lines (spoken, not yet in place.json) goes right after the line before it (+gap). "lead": the run goes right before the
//   line after it instead (a lead-in: 「…이렇게 말씀해 두셨습니다」 → the verse). When the run does not fit, the time is inserted before
//   the next placed line (time-insert.mjs moves every film-time number after it, in every file). A re-recorded line keeps its start;
//   if its new take runs into the next line, time goes in there too. "remove": close up a silence a dropped line left (negative insert).
//   The tail before a chapter (C<n>) keeps its old breath. Labels ride 0.2 s before their quote. Lines no longer spoken leave place.json.
// Lengths = the trimmed takes (fit-voice.mjs TRIM, as sound.mjs places them), cached in sound/take-len.json.
// Why: 「kingdom」 #250 (2026-12-12) — 19 new lines and 7 re-recorded ones across the film; placing them by hand line by line was the
// slow, error-prone part of a script round.
import { readFileSync, writeFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), write = args.includes('--write');
const [film, specF] = args.filter(a => !a.startsWith('--'));
if (!film || !specF) { console.error('usage: voice-place.mjs <film> <spec.json> [--write]'); process.exit(1); }
const D = join(HERE, film), S = join(D, 'sound');
const rd = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const spec = rd(specF), GAP = spec.gap ?? 0.8, GAPQ = spec.gap_quote ?? 1.2, LEAD = new Set(spec.lead || []), AFTER = spec.after || {}, BREATH = spec.chapter_breath ?? 5;
const TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.10,areverse';
const LF = join(S, 'take-len.json'), LC = existsSync(LF) ? rd(LF) : {}, TMP = join(tmpdir(), 'voice-place'); mkdirSync(TMP, { recursive: true });
const len = f => { const k = f.replace(/\\/g, '/').split('/sound/').pop(), m = statSync(f).mtimeMs; if (LC[k]?.m === m) return LC[k].len;
  const w = join(TMP, 'x.wav'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-af', TRIM, '-ac', '1', '-ar', '16000', w]);
  const v = +(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]).toString()).toFixed(2); LC[k] = { m, len: v }; return v; };

const script = rd(join(D, 'script.json')), place = rd(join(S, 'place.json')), takes = rd(join(S, 'takes.json')).take || {};
const spoken = l => (l.kind === 'narr' || l.kind === 'quote') && l.voice !== null;
const L = script.lines.filter(spoken), ids = new Set(L.map(l => l.id));
const voiceF = id => join(S, 'voice', id + '.mp3');
// the old ends (every take that was placed, dropped ones included) — the breath before a chapter is measured on these
const oldEnd = {}; for (const [id, at] of Object.entries(place.at)) { const t = takes[id] && existsSync(join(S, 'takes-ko', `${id}-a.mp3`)) ? join(S, 'takes-ko', `${id}-a.mp3`) : voiceF(id); if (existsSync(t)) oldEnd[id] = at + len(t); }
const gone = Object.keys(place.at).filter(id => !ids.has(id));
const ln = {}; for (const l of L) { if (!existsSync(voiceF(l.id))) { console.error('no take', l.id); process.exit(1); } ln[l.id] = len(voiceF(l.id)); }
writeFileSync(LF, JSON.stringify(LC, null, 1) + '\n');
const gapAfter = l => l.kind === 'quote' ? GAPQ : GAP;
const lineById = Object.fromEntries(script.lines.map(l => [l.id, l]));

// runs of new lines between placed ones; re-recorded lines whose new take is longer
const inserts = [], plan = [], rows = [];
const planAt = id => { const y = plan.find(q => q.id === id); return y.abs ?? (place.at[y.from] ?? lineById[y.from].at) + y.add + y.off; };
let i = 0;
while (i < L.length) {
  if (place.at[L[i].id] != null) {
    // a re-recorded line (its take is not the first one) that grew: time goes in after it, at most what it grew, only if it now crowds the next
    const l = L[i], nx = L.slice(i + 1).find(x => place.at[x.id] != null), end = place.at[l.id] + ln[l.id], a = join(S, 'takes-ko', `${l.id}-a.mp3`);
    const grew = takes[l.id] && takes[l.id] !== 'a' && existsSync(a) ? ln[l.id] - len(a) : 0;
    if (nx && L[i + 1] === nx && grew > 0 && end + gapAfter(l) > place.at[nx.id] + .05) { const sec = +Math.min(grew, end + gapAfter(l) - place.at[nx.id]).toFixed(1); if (sec > 0) inserts.push({ before: nx.id, sec, why: `${l.id} 새 테이크 ${ln[l.id]}s (+${grew.toFixed(1)}s)가 ${nx.id}에 닿음` }); }
    i++; continue; }
  // a run: new spoken lines in a row; a line named in spec.after starts its own run (it follows an on-screen-only line, e.g. a silent verse)
  let j = i + 1; while (j < L.length && place.at[L[j].id] == null && !AFTER[L[j].id]) j++;
  const run = L.slice(i, j), last = run[run.length - 1], P = L.slice(0, i).reverse().find(x => place.at[x.id] != null || plan.some(y => y.id === x.id));
  // the room ends at the next script line of any kind (a chapter, a label, a silent beat moves with the time put in before it)
  const si = script.lines.indexOf(lineById[last.id]), Nx = script.lines.slice(si + 1).find(x => !(spoken(x) && place.at[x.id] == null)), nAt = Nx ? (place.at[Nx.id] ?? Nx.at) : Infinity;
  const af = AFTER[run[0].id], start0 = af ? lineById[af.line].at + af.off : (place.at[P.id] ?? planAt(P.id)) + ln[P.id] + gapAfter(P);
  const need = run.reduce((s, l, k) => s + ln[l.id] + (k < run.length - 1 ? gapAfter(l) : 0), 0);
  const chapter = Nx && /^C\d+$/.test(Nx.id);
  const oldTail = Nx ? nAt - Math.max(...Object.entries(oldEnd).filter(([id]) => place.at[id] < nAt - .01).map(([, e]) => e)) : GAP;
  // before a chapter: the old breath, at most BREATH (a long music hold before a chapter keeps BREATH of it; the rest takes the new words)
  const tail = af?.tail ?? (Nx ? (chapter ? Math.min(Math.max(GAP, oldTail), BREATH) : gapAfter(last)) : GAP);
  const room = nAt - start0 - tail, short = +(need - room).toFixed(2), add = short > 0 ? Math.ceil(short * 10) / 10 : 0;
  const lead = LEAD.has(run[0].id);
  const own = add ? inserts.length : -1;
  if (add) inserts.push({ before: Nx.id, sec: add, why: `${run.map(l => l.id).join(' ')} (${need.toFixed(1)}s, 자리 ${room.toFixed(1)}s)` });
  // offsets: from the anchor before (after-mode, spec.after) or back from the next line (lead-mode, which moves with the insert)
  let t = lead ? -(tail + need) : 0;
  for (const l of run) { plan.push(lead ? { id: l.id, from: Nx.id, off: +t.toFixed(2), add } : { id: l.id, abs: +(start0 + t).toFixed(2), s0: start0, own }); t += ln[l.id] + gapAfter(l); }
  rows.push(`${lead ? '앞당김' : af ? `${af.line}+${af.off}` : '뒤에'} ${P.id} → [${run.map(l => `${l.id} ${ln[l.id]}s`).join(', ')}] → ${Nx ? `${Nx.id} ${nAt}` : '끝'}` +
    ` · 필요 ${need.toFixed(1)}s, 자리 ${room.toFixed(1)}s${chapter ? ` (장 앞 숨 ${tail.toFixed(1)}s)` : ''}${add ? ` → +${add}s` : ''}`);
  i = j;
}
for (const r of spec.remove || []) inserts.push({ before: r.before, sec: -Math.abs(r.sec), why: r.why || '빠진 줄 자리 닫기' });
console.log(rows.join('\n'));
console.log('\n넣을 시간:'); for (const x of inserts) console.log(`  ${x.sec > 0 ? '+' : ''}${x.sec}s  ${x.before} 앞 — ${x.why}`);
const total = inserts.reduce((s, x) => s + x.sec, 0);
console.log(`합계 ${total >= 0 ? '+' : ''}${total.toFixed(1)}s · dur ${script.dur} → ${(script.dur + total).toFixed(1)} · place에서 뺄 줄: ${gone.join(' ') || '없음'}`);
// check: every spoken line on the new clock — no take runs into the next (a removal can close a gap too far)
{ const P0 = inserts.map(x => ({ t: lineById[x.before].at, sec: x.sec })), sh = (t, own = -1) => P0.filter((p, k) => k !== own && t >= p.t - .6).reduce((a, p) => a + p.sec, 0);
  const at = id => { const y = plan.find(q => q.id === id); if (!y) return place.at[id] + sh(place.at[id]);
    return y.abs != null ? y.abs + sh(y.s0, y.own) : (place.at[y.from] ?? lineById[y.from].at) + sh(place.at[y.from] ?? lineById[y.from].at) + y.off; };
  const T = L.map(l => ({ id: l.id, a: at(l.id), e: at(l.id) + ln[l.id] })).sort((x, y) => x.a - y.a); let bad = 0;
  for (let k = 1; k < T.length; k++) { const g = T[k].a - T[k - 1].e; if (g < .3) { if (g < .2) bad++; console.log(`  ⚠ ${T[k - 1].id} 끝 ${T[k - 1].e.toFixed(2)} → ${T[k].id} ${T[k].a.toFixed(2)} (틈 ${g.toFixed(2)}s)`); } }
  console.log(bad ? `겹침·틈 0.2s 미만 ${bad}곳 — remove를 줄이거나 시간을 더 넣을 것` : '새 시계에서 겹치는 줄 없음 (틈 ≥ 0.2s; 0.2–0.3s는 표시만)');
  if (bad && write) process.exit(1); }
if (!write) process.exit(0);

// 1) place.json: drop what is no longer spoken; 2) time-insert; 3) the new lines' at (script + place), labels before their quotes
const p0 = rd(join(S, 'place.json')); for (const id of gone) delete p0.at[id]; writeFileSync(join(S, 'place.json'), JSON.stringify(p0, null, 1) + '\n');
const TI = join(dirname(specF), 'time-insert.json');
writeFileSync(TI, JSON.stringify({ why: `voice-place.mjs ${film} (${new Date().toISOString().slice(0, 10)})`, inserts }, null, 1) + '\n');
if (inserts.length) execFileSync('node', [join(HERE, 'time-insert.mjs'), film, TI, '--write'], { stdio: 'inherit' });
const s2 = rd(join(D, 'script.json')), p2 = rd(join(S, 'place.json')), by = Object.fromEntries(s2.lines.map(l => [l.id, l]));
// after-mode lines sit before their own insert point: they move only with the inserts before them (time-insert's rule, EPS 0.6)
// a run moves with the inserts before its start, never with its own (it is what overflowed the next line)
const pts = inserts.map(x => ({ t: lineById[x.before].at, sec: x.sec })), shiftOf = (t, own = -1) => pts.filter((p, k) => k !== own && t >= p.t - .6).reduce((a, p) => a + p.sec, 0);
for (const x of plan) { const at = +(x.abs != null ? x.abs + shiftOf(x.s0, x.own) : (p2.at[x.from] ?? by[x.from].at) + x.off).toFixed(2); p2.at[x.id] = at; by[x.id].at = at; }
for (let k = 0; k < s2.lines.length - 1; k++) { const l = s2.lines[k], q = s2.lines[k + 1]; if (l.kind === 'label' && q.kind === 'quote' && plan.some(x => x.id === q.id)) l.at = +(q.at - .2).toFixed(2); }
s2.lines.sort((a, b) => 0);   // keep the script's order (ids are its order; `at` is the clock)
writeFileSync(join(D, 'script.json'), JSON.stringify(s2, null, 1) + '\n');
p2.at = Object.fromEntries(Object.entries(p2.at).sort((a, b) => a[1] - b[1]));
writeFileSync(join(S, 'place.json'), JSON.stringify(p2, null, 1) + '\n');
for (const x of plan) console.log(`  ${x.id} ${p2.at[x.id]}`);
console.log(`wrote script.json + place.json (${plan.length} lines placed) · next: words for the new lines, word-sync, film.html DUR/CLIPS, sound`);
