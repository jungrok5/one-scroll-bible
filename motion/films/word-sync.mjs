// Word-level sync (after mromidev/claude-animated-shorts: "every visual reaction lands 0–3 frames before its word").
// From the narration's words on the film clock (sound/words-<lang>.json, words.mjs) it writes sound/sync-<lang>.json
//   { "<line id>": { hlAt?: s, cuts?: [s|null, …] } }
// and lib-film.js reads it on load, so every film gets it with no number typed into film.html:
//   hlAt  — the gold word lights from (its spoken start − 0.05 s): Film.hlk(id, t, a, b) gives the page its 0..1
//   cuts  — on a phone, a verse or caption shown piece by piece ('/' in its text) turns to piece i+1 when that piece's first word is
//           spoken (− 0.12 s, read a beat early); null where the piece is not spoken as written (digits read as words, context before
//           '…') — lib-film keeps the length share there
// It also checks the picture: the gold moments the page really draws (sound/actions.json, measured by actions.mjs) against the words.
// 「kingdom」 #184 (관리자 2026-12-07 "가장 좋은 형태로 … 다음 영상에서도 적용되도록"); before it, 「메시아」 typed CUTS/hlAt into film.html by hand.
//   node motion/films/word-sync.mjs <film> [lang=ko] [--json]       (--json: the check report only, for the sound gate)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), JSONOUT = args.includes('--json');
const [film, lang = 'ko'] = args.filter(a => !a.startsWith('--'));
const HL_LEAD = 0.05, CUT_LEAD = 0.12;
const d = join(HERE, film || ''), wf = join(d, 'sound', `words-${lang}.json`), json = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
if (!film || !existsSync(wf)) { console.error(`${wf} 없음 — node motion/films/words.mjs ${film} ${lang}`); process.exit(1); }
const words = (json(wf).words || []).filter(w => (w.type || 'word') === 'word' && String(w.text).trim()).sort((a, b) => a.start - b.start);
const S = json(join(d, 'script.json')), lines = Array.isArray(S) ? S : S.lines;
const I18N = lang === 'ko' ? {} : (existsSync(join(d, 'i18n', lang + '.json')) ? json(join(d, 'i18n', lang + '.json')) : {});
const shown = l => (I18N[l.id]?.text ?? l.text) || '', hlOf = l => I18N[l.id]?.hl ?? l.hl;
// Korean: ㅐ/ㅔ, ㅒ/ㅖ and ㅙ/ㅚ/ㅞ sound alike and speech-to-text swaps them (「kingdom」 Q18 「네 집에」 heard as 「내 집에」) — fold them
// syllable by syllable, so a letter still points at its own word
const VFOLD = { 1: 5, 3: 7, 10: 15, 11: 15 };
const fold = ch => { const c = ch.codePointAt(0) - 0xAC00; if (c < 0 || c > 11171) return ch; const L = Math.floor(c / 588), V = Math.floor(c / 28) % 21, T = c % 28;
  return VFOLD[V] == null ? ch : String.fromCodePoint(0xAC00 + L * 588 + VFOLD[V] * 28 + T); };
const norm = s => [...String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')].map(fold).join('');
const r2 = v => Math.round(v * 100) / 100;

// a line's words: tagged by words.mjs (line), else the words between its voice start and the next voiced line's
const spokenLines = lines.filter(l => (l.kind === 'narr' || l.kind === 'quote') && l.voice !== null).sort((a, b) => a.at - b.at);
const tagged = words.some(w => w.line);
const wordsOf = (l, i) => tagged ? words.filter(w => w.line === l.id)
  : words.filter(w => w.start >= l.at - .3 && w.start < (spokenLines[i + 1]?.at ?? 1e9) - .1);
// the transcript as one string of letters, each letter pointing at its word — Korean spacing and punctuation never matter
const stream = ws => { let s = ''; const map = []; for (const w of ws) { const n = norm(w.text); for (let k = 0; k < n.length; k++) map.push(w); s += n; } return { s, map }; };
const find = (st, text, from = 0) => { const n = norm(text); if (!n) return -1;
  for (const k of [Math.min(n.length, 8), Math.min(n.length, 5), Math.min(n.length, 3)]) { const at = st.s.indexOf(n.slice(0, k), from); if (at >= 0) return at; }
  return -1; };

const sync = {}, report = [];
spokenLines.forEach((l, i) => {
  const ws = wordsOf(l, i); if (!ws.length) { report.push({ id: l.id, note: '받아쓰기에 이 줄의 말이 없다' }); return; }
  const st = stream(ws), pieces = shown(l).split(/\s*\/\s*/).filter(Boolean), o = {};
  if (pieces.length > 1) { let from = 0; const cuts = [];
    // piece 0 may be context the voice skips ('…' rule): start searching where the voice really starts
    const p0 = find(st, pieces[0]); if (p0 >= 0) from = p0 + 1;
    for (const p of pieces.slice(1)) { const at = find(st, p, from);
      if (at < 0) { cuts.push(null); continue; }
      cuts.push(r2(st.map[at].start - CUT_LEAD)); from = at + 1; }
    // keep only increasing, at least 0.6 s apart — anything else is a mis-hit, left to the length share
    let last = -1e9; for (let k = 0; k < cuts.length; k++) { if (cuts[k] == null) continue; if (cuts[k] < last + .6) cuts[k] = null; else last = cuts[k]; }
    if (cuts.some(c => c != null)) o.cuts = cuts; }
  const hl = hlOf(l);
  if (hl) { const at = st.s.indexOf(norm(hl));
    if (at < 0) report.push({ id: l.id, hl, note: '해설에서 금빛 말을 찾지 못했다(받아쓰기·띄어 읽기 확인)' });
    else { o.hlAt = r2(st.map[at].start - HL_LEAD); report.push({ id: l.id, hl, spoken: r2(st.map[at].start), want: o.hlAt }); } }
  if (Object.keys(o).length) sync[l.id] = o;
});

// what the page really draws: the gold moments actions.mjs measured from the running film.html
const AF = join(d, 'sound', 'actions.json'), A = existsSync(AF) ? json(AF).actions || [] : null;
for (const r of report) { if (r.want == null || !A) continue;
  const g = A.filter(x => x.kind === 'gold' && new RegExp(`\\bof ${r.id}\\b`).test(x.what)).sort((x, y) => Math.abs(x.t - r.want) - Math.abs(y.t - r.want))[0];
  r.drawn = g ? g.t : null; r.delta = g ? r2(g.t - r.want) : null; }

if (JSONOUT) { console.log(JSON.stringify(report)); process.exit(0); }
const SF = join(d, 'sound', `sync-${lang}.json`);
// a published film (targets.sound.word_sync_published) is measured only: a sync file would change its picture at the next render
const PUB = (json(join(HERE, 'pipeline', 'targets.json')).sound?.word_sync_published || []).includes(film);
if (PUB && !existsSync(SF) && !args.includes('--write')) {
  for (const r of report) if (r.note || (r.delta != null && Math.abs(r.delta) > .1)) console.log(`  ${r.id} 「${r.hl ?? ''}」 ${r.note ?? `말 ${r.spoken}s · 그림의 금빛 ${r.drawn ?? '없음'} (${r.delta > 0 ? '+' : ''}${r.delta}s)`}`);
  console.log(`${film}: 공개된 영상 — 재기만 했다(sync-${lang}.json 안 씀; 다시 낼 때만 --write)`); process.exit(0); }
// unchanged → leave the file alone, and stamp what it was made from in sync-<lang>.src.json (hash of words + script, hash of the
// output): the stage-5 gate compares these hashes, not file times — an identical rewrite used to make actions.json look stale and
// asked for a needless re-measure, and a label-only script edit looked like an unsynced voice (2026-12-16 「kingdom」)
{ const txt = JSON.stringify({ _: `word-sync.mjs from words-${lang}.json — hlAt: gold word (spoken − ${HL_LEAD} s) · cuts: piece i+1 turns (its first word − ${CUT_LEAD} s), null = length share`, ...sync }, null, 0).replace(/,"/g, ',\n"') + '\n';
  const H = x => createHash('sha256').update(x).digest('hex').slice(0, 16), src = H(readFileSync(wf) + '\0' + readFileSync(join(d, 'script.json')));
  writeFileSync(SF.replace(/\.json$/, '.src.json'), JSON.stringify({ src, out: H(txt), at: new Date().toISOString() }) + '\n');
  if (existsSync(SF) && readFileSync(SF, 'utf8') === txt) { console.log(`sync-${lang}.json 그대로(내용 같음) — 파일을 다시 쓰지 않음`); process.exit(0); }
  writeFileSync(SF, txt); }
const nc = Object.values(sync).filter(o => o.cuts).length, nh = Object.values(sync).filter(o => o.hlAt != null).length;
const pc = Object.values(sync).flatMap(o => o.cuts || []), hit = pc.filter(c => c != null).length;
console.log(`→ ${SF}: ${nh} gold words · ${nc} lines turn piece by piece on the voice (${hit}/${pc.length} turns from words, the rest by length)`);
for (const r of report) if (r.note || (r.delta != null && Math.abs(r.delta) > .1) || (A && r.drawn == null && r.want != null))
  console.log(`  ${r.id} 「${r.hl ?? ''}」 ${r.note ?? `말 ${r.spoken}s · 그림의 금빛 ${r.drawn ?? '없음'}${r.delta != null ? ` (${r.delta > 0 ? '+' : ''}${r.delta}s)` : ''}`}`);
