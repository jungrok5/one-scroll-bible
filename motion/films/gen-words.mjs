// Word times for re-recorded lines without paying for a transcription: ElevenLabs returns each speech generation's word alignment
// (in the creative_get_flow_run_status result, `media[].words`). This writes them as one more "check transcript" that words.mjs reads
// like a Scribe file — sound/scribe-<lang>-<n>.json + its placement sound/place-<lang>-check-<n>.json (takes end to end, 1.5 s apart).
//   node motion/films/gen-words.mjs <film> <lang> <session.jsonl | status.json …>      (lines: every take in takes.json whose
//   generation id — takes-<lang>/gen.json — has an alignment in the given files and that no scribe file holds at its current length)
// then: node motion/films/words.mjs <film> <lang> → words-<lang>.json; node motion/films/word-sync.mjs <film> → sync-<lang>.json.
// The alignment is of the INPUT text (it cannot catch a misread word — narration-notes.md); listen to new lines once.
// Why: 「kingdom」 #250 (2026-12-12) — 26 new/re-recorded lines; the first Scribe pass of this film cost 5,225 credits (its estimate said 319).
import { readFileSync, writeFileSync, existsSync, readdirSync, createReadStream } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), [film, lang, ...src] = process.argv.slice(2);
if (!film || !lang || !src.length) { console.error('usage: gen-words.mjs <film> <lang> <session.jsonl | status.json …>'); process.exit(1); }
const S = join(HERE, film, 'sound'), json = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const TK = lang === 'ko' ? json(join(S, 'takes.json')).take : null, gen = json(join(S, `takes-${lang}`, 'gen.json'));
const GAP = 1.5, r3 = v => Math.round(v * 1000) / 1000;

// generation id → words, from status results (a transcript is streamed line by line; it can be larger than a string may be)
const align = {};
const take = v => { if (typeof v === 'string') { if (v.includes('"media"') && v.includes('"words"')) try { take(JSON.parse(v)); } catch {} return; }
  if (Array.isArray(v)) { v.forEach(take); return; } if (!v || typeof v !== 'object') return;
  if (v.generation_id && Array.isArray(v.words)) align[v.generation_id] = v.words.filter(w => (w.type || 'word') === 'word' && String(w.text).trim());
  for (const x of Object.values(v)) take(x); };
for (const f of src) {
  if (!f.endsWith('.jsonl')) { take(json(f)); continue; }
  const rl = createInterface({ input: createReadStream(f, 'utf8'), crlfDelay: Infinity });
  for await (const line of rl) { if (!line.includes('"words') || !line.includes('generation_id')) continue; try { take(JSON.parse(line)); } catch {} }
}

// lines already in a scribe file at the length they have now are left alone (words.mjs keeps the newest file per line)
const voice = id => join(S, 'voice', id + '.mp3');
const lead = f => {   // seconds of silence TRIM removes at the start (it keeps 0.03 s)
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'silencedetect=n=-45dB:d=0.03', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const m = e.match(/silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)/); return m && +m[1] <= .01 ? Math.max(0, +m[2] - .03) : 0; };
const lenT = f => { const r = execFileSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.10,areverse', '-f', 'wav', '-'], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
  const rate = r.readUInt32LE(24), ch = r.readUInt16LE(22), bits = r.readUInt16LE(34); let off = 12, data = 0;
  while (off < r.length - 8) { const id4 = r.toString('ascii', off, off + 4), sz = r.readUInt32LE(off + 4); if (id4 === 'data') { data = Math.min(sz, r.length - off - 8); break; } off += 8 + sz; }
  return data / (rate * ch * bits / 8); };

const ids = Object.keys(TK || {}).filter(id => existsSync(voice(id)) && align[gen[`${id}-${TK[id]}`]]);
const at = {}, words = []; let t = 0;
for (const id of ids) {
  const g = gen[`${id}-${TK[id]}`], f = voice(id), off = lead(f), len = lenT(f);
  at[id] = r3(t);
  for (const w of align[g]) words.push({ text: w.text, start: r3(t + Math.max(0, w.start - off)), end: r3(t + Math.min(len, w.end - off)), type: 'word' });
  t += len + GAP;
}
if (!ids.length) { console.log('no take with an alignment in the given files'); process.exit(0); }
// only lines whose current take is not what the newest scribe file has — words.mjs reads every file, newest wins per line
const n = 1 + readdirSync(S).filter(f => new RegExp(`^scribe-${lang}(-\\d+)?\\.json$`).test(f)).length;
const PF = `place-${lang}-check-${n}.json`, SF = `scribe-${lang}-${n}.json`;
writeFileSync(join(S, PF), JSON.stringify({ note: `gen-words.mjs: the takes end to end, ${GAP} s apart (word times = the generation's alignment, trimmed)`, dur: r3(t), at }, null, 1) + '\n');
writeFileSync(join(S, SF), JSON.stringify({ source: 'ElevenLabs generation alignment (input text) — gen-words.mjs', place: PF, words }) + '\n');
console.log(`${SF} + ${PF}: ${ids.length} lines, ${words.length} words — next: node motion/films/words.mjs ${film} ${lang}`);
