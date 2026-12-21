// What each language's narrator reads (README §4 step 2, the text sent to ElevenLabs): the line's own reviewed text from
// films/<film>/i18n/<lang>.json — quotes verbatim from that language's Bible — with '/' breaks removed. A line's `voice` wins;
// where the Korean voice reads only the part after '…' (line 01 of 「침묵의 400년」), so does every language.
//   node motion/films/voice-lines.mjs <film> <lang…>  → films/<film>/sound/voice-lines-<lang>.json ({id: text}) + a listing
// (2026-11-01: moved here from a scratch script used for the en/es/pt-BR dubs.)
// ko (2026-12-06 「kingdom」): the Korean narrator reads script.json itself — every narr/quote line whose voice is not null,
// its `voice` else its `text`, '/' and '(…)' marks dropped (「그리스도」 Q1 read the parenthesised words without the brackets).
// Before place.json exists (first recording) the order is the script's `at`. Numbers must already be Hangul in script.json
// (세 번 / 삼천 명 — native or Sino-Korean depends on the counter, so it is a writer's choice, not a conversion): a line
// with an Arabic digit stops the run.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { said } from './said.mjs';

const [film, ...langs] = process.argv.slice(2);
if (!film || !langs.length) { console.log('usage: voice-lines.mjs <film> <lang…>'); process.exit(1); }
const D = join(dirname(fileURLToPath(import.meta.url)), film);
const j = f => JSON.parse(readFileSync(join(D, f), 'utf8').replace(/^﻿/, ''));
const s = j('script.json'), spoken = l => (l.kind === 'narr' || l.kind === 'quote') && l.voice !== null;
// Lines = the spoken lines of script.json, in script order. (Until 2026-12-12 the list came from place.json, so after a script
// round 「kingdom」 #250 — 19 added, 8 dropped — new lines were silently left out and dropped ones reported MISSING.)
const ids = s.lines.filter(spoken).map(l => l.id);
for (const L of langs) {
  const fromScript = L === 'ko' && !existsSync(join(D, 'i18n/ko.json'));
  const pk = fromScript ? Object.fromEntries(s.lines.map(l => [l.id, { text: l.voice ?? l.text }])) : j(`i18n/${L}.json`), out = {};
  for (const id of ids) {
    const ko = s.lines.find(l => l.id === id); if (!pk[id]) { console.log(`${L} ${id}: MISSING in i18n/${L}.json`); continue; }
    let t = fromScript ? pk[id].text.replace(/[()]/g, '') : said(ko, pk[id]);
    t = t.replace(/\s*\/\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);   // a quote that starts mid-verse is still read as a sentence
    if (L === 'ko' && /\d/.test(t)) { console.log(`ko ${id}: digits — write the number in Hangul in script.json: ${t}`); process.exitCode = 1; }
    out[id] = t;
  }
  if (process.exitCode) process.exit();
  const F = join(D, 'sound', `voice-lines-${L}.json`);
  // what to (re)record: lines with no take, or whose take reads another text (takes-<lang>/said.json from fetch-takes.mjs; the take in
  // use = takes.json take[id], else the newest letter there is), and lines no longer spoken
  const SAID = join(D, 'sound', `takes-${L}`, 'said.json'), TK = join(D, 'sound', 'takes.json');
  const heard = existsSync(SAID) ? JSON.parse(readFileSync(SAID, 'utf8')) : null,   // not `said` — that name is the import used above (TDZ crash for non-ko, 2026-12-17)
    use = L === 'ko' && existsSync(TK) ? JSON.parse(readFileSync(TK, 'utf8')).take || {} : {};
  const takeOf = id => use[id] || Object.keys(heard).filter(k => k.startsWith(id + '-') && k.length === id.length + 2).sort().pop()?.slice(-1);
  const prev = heard ? Object.fromEntries(Object.keys(heard).map(k => k.slice(0, -2)).map(id => [id, heard[`${id}-${takeOf(id)}`]])) : null;
  const redo = prev ? Object.fromEntries(Object.entries(out).filter(([id, t]) => prev[id] !== t)) : null;
  writeFileSync(F, JSON.stringify(out, null, 1) + '\n');
  for (const id in out) console.log(L, id, out[id]);
  console.log('→', F);
  if (redo) {
    const gone = Object.keys(prev).filter(id => !(id in out));
    const R = join(D, 'sound', `voice-redo-${L}.json`);
    writeFileSync(R, JSON.stringify(redo, null, 1) + '\n');
    console.log(`\n녹음할 줄 ${Object.keys(redo).length}개 (${[...Object.values(redo).join('')].length}자) → ${R}`);
    for (const id in redo) { const has = Object.keys(heard).find(k => k.slice(0, -2) === id && heard[k] === redo[id]);
      console.log(`  ${prev[id] === undefined ? '+' : '~'} ${id} ${redo[id]}${has ? `   ← 이미 녹음됨 ${has}: takes.json take.${id} = "${has.slice(-1)}"` : ''}`); }
    if (gone.length) console.log(`더 읽지 않는 줄 ${gone.length}개 (테이크는 두되 place.json에서 빼기): ${gone.join(' ')}`);
  }
}
