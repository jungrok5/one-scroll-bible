// Apply a round's script changes from a spec file — set text, add lines, drop lines — and print the script "as heard".
//   node motion/films/script-edit.mjs <film> <spec.json>            dry run: changes + the whole narration as heard, in order
//   node motion/films/script-edit.mjs <film> <spec.json> --heard    only the as-heard text (for a blind retell test)
//   node motion/films/script-edit.mjs <film> <spec.json> --review   the owner's reading copy (markdown, changes marked ★)
//   node motion/films/script-edit.mjs <film> <spec.json> --write   write script.json (new lines get at = the anchor's at; run time-insert/retime after)
// spec: { "why": "...", "set": { "<id>": "<new text>" }, "drop": ["<id>"],
//         "add": [ { "after": "<id>", "line": { "id": "...", "kind": "narr|quote|label", "text": "...", "screen": "...", "usfm"?: "..." } } ] }
// Quotes: text must be cut from `node motion/narration/krv.mjs <usfm>` — check-quotes.mjs verifies after --write.
// Why: 「kingdom」 #248/#249 (2026-12-12) "다 보고 나서 '아 이게 하나님 나라구나'" — a round that rewrites many lines needs one
// reviewable spec (what changes, where) and the as-heard text for the retell test (rules one-sentence-answer), not hand edits.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const [film, specPath, flag] = process.argv.slice(2);
if (!film || !specPath) { console.error('usage: script-edit.mjs <film> <spec.json> [--heard|--write]'); process.exit(1); }
const SF = join(ROOT, 'motion', 'films', film, 'script.json');
const S = JSON.parse(readFileSync(SF, 'utf8'));
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
let L = S.lines.map(l => ({ ...l }));
const ids = new Set(L.map(l => l.id)), err = [];
const log = [];

for (const [id, text] of Object.entries(spec.set || {})) {
  const l = L.find(x => x.id === id);
  if (!l) { err.push(`set: no line ${id}`); continue; }
  log.push(`~ ${id}\n    전: ${l.text}\n    후: ${text}`); l.text = text;
}
for (const a of spec.add || []) {
  if (ids.has(a.line.id)) { err.push(`add: id ${a.line.id} already used (ids are translation keys — never reuse)`); continue; }
  const i = L.findIndex(x => x.id === a.after);
  if (i < 0) { err.push(`add: no anchor ${a.after}`); continue; }
  const nl = { id: a.line.id, part: L[i].part, kind: a.line.kind || 'narr', ...a.line, at: L[i].at, _new: true };
  // keep successive adds after the same anchor in spec order
  let j = i + 1; while (j < L.length && L[j]._new && L[j]._after === a.after) j++;
  nl._after = a.after; L.splice(j, 0, nl); ids.add(nl.id);
  log.push(`+ ${nl.id} (${a.after} 뒤) ${nl.kind}: ${nl.text}`);
}
for (const id of spec.drop || []) {
  const i = L.findIndex(x => x.id === id);
  if (i < 0) { err.push(`drop: no line ${id}`); continue; }
  log.push(`- ${id}: ${L[i].text}`); L.splice(i, 1);
}
if (err.length) { console.error(err.join('\n')); process.exit(1); }

const said = l => (l.kind === 'label' ? `[화면: ${l.text}]` : l.kind === 'quote' ? `「${l.text.replace(/ \/ /g, ' ')}」` : l.text.replace(/ \/ /g, ' '));
const heardL = L.filter(l => l.kind !== 'title' && l.voice !== null || l.kind === 'quote');
const heard = heardL.map(said);
if (flag === '--heard') { console.log(heard.join('\n')); process.exit(0); }
// --review: the owner's reading copy (markdown) — new/changed lines marked ★ bold, dropped lines listed at the end.
// Why: 2026-12-12 "원고 보내줘" — the owner reads the whole revised script as heard, with the changes visible at a glance.
if (flag === '--review') {
  const changed = new Set([...Object.keys(spec.set || {}), ...L.filter(l => l._new).map(l => l.id)]);
  const dropped = (spec.drop || []).map(id => S.lines.find(l => l.id === id)).filter(Boolean);
  const out = [`# ${S.title || film} — 고친 원고 (들리는 그대로)`, '',
    `**★ 굵은 줄** = 새로 넣거나 고친 줄 (${heardL.filter(l => changed.has(l.id)).length}줄) · 「」 = 성경 말씀(화면·낭독) · 빠지는 줄 ${dropped.length}개는 맨 끝`, ''];
  for (const l of heardL) out.push(changed.has(l.id) ? `★ **${said(l)}**` : said(l), '');
  out.push('---', '', '## 빠지는 줄', '', ...dropped.map(l => `- ~~${said(l)}~~`), '');
  console.log(out.join('\n')); process.exit(0);
}
console.log(log.join('\n'));
const syl = t => (t.match(/[가-힣]/g) || []).length;
const before = S.lines.filter(l => l.kind === 'narr' || l.kind === 'quote').reduce((n, l) => n + syl(l.text), 0);
const after = L.filter(l => l.kind === 'narr' || l.kind === 'quote').reduce((n, l) => n + syl(l.text), 0);
console.log(`\n음절 ${before} → ${after} (${after - before >= 0 ? '+' : ''}${after - before}, 약 ${((after - before) / 3.66).toFixed(0)}초)`);
if (flag === '--write') {
  S.lines = L.map(({ _new, _after, ...l }) => l);
  writeFileSync(SF, JSON.stringify(S, null, 1) + '\n');
  console.log(`wrote ${SF} — next: check-quotes.mjs ${film}, then time-insert / script-retime for the new lines`);
}
