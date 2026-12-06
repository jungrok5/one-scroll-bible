// Did the narrator say what the script says? Compares a speech-to-text transcript of a language's voice track
// (motion/out/<film>-<lang>-voice.wav, transcribed with word times — ElevenLabs Scribe) line by line with the words
// that language's narrator was given (the reviewed i18n text, '…' rule as in sound.mjs). Quotes must be the Bible verbatim,
// so any missing, extra or changed word is listed; matching lines print nothing.
//   node motion/films/check-voice.mjs <film> <lang> <transcript.json>
// transcript.json: a saved creative_get_flow_run_status result ({ transcripts: [{ text, words: [{ text, start, end }] }] }),
// or { words: [...] } — the first transcript is used unless the file holds several (then pass --pick <n>).
// Korean before the mix exists (2026-12-06 「kingdom」, 144 lines): the words come from script.json (voice-lines.mjs ko rule) and
//   node motion/films/check-voice.mjs <film> ko --build
// lays the trimmed takes sound/voice/<id>.mp3 end to end with 1.5 s of silence (motion/out/<film>-ko-voicecheck.mp3, one file
// to transcribe instead of 144) and writes their start times to sound/place-ko-check.json; then pass --place place-ko-check.json.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { said } from './said.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), pi = args.indexOf('--pick');
const pick = pi > -1 ? +args.splice(pi, 2)[1] : 0, ppi = args.indexOf('--place'), pfile = ppi > -1 ? args.splice(ppi, 2)[1] : null;
const build = args.includes('--build'); if (build) args.splice(args.indexOf('--build'), 1);
// --only <id,…> with --build: just those takes (re-recorded lines) → <film>-<lang>-voicecheck-<n>.mp3 + sound/place-<lang>-check-<n>.json;
// transcribe that small file and save it as sound/scribe-<lang>-<n>.json with "place": "place-<lang>-check-<n>.json" — words.mjs reads
// every scribe-<lang>*.json (newest wins per line), so lines already transcribed are never paid for twice (#184, 2026-12-07)
const oi = args.indexOf('--only'), only = oi > -1 ? new Set(args.splice(oi, 2)[1].split(',').map(x => x.trim()).filter(Boolean)) : null;
const [film, lang, tf] = args;
const json = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const S = join(HERE, film, 'sound'), script = json(join(HERE, film, 'script.json'));
if (build) {
  const TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.10,areverse';   // = sound.mjs
  // 0.6 s between takes (was 1.5: Scribe bills the silence too — 「kingdom」 143 gaps ≈ 215 s of a 950 s file, #187); words still fall
  // in their own line: check-voice reads a line from 0.3 s before its start, words.mjs inside its slot
  const GAP = 0.6, ids = script.lines.filter(l => (l.kind === 'narr' || l.kind === 'quote') && l.voice !== null).sort((a, b) => a.at - b.at).map(l => l.id).filter(id => !only || only.has(id));
  if (only) { const miss = [...only].filter(id => !ids.includes(id)); if (miss.length) { console.error('not a voiced line: ' + miss.join(', ')); process.exit(1); } }
  let n = ''; if (only) { let k = 2; while (existsSync(join(S, `place-${lang}-check-${k}.json`))) k++; n = '-' + k; }
  const O = join(HERE, '..', 'out', `${film}-${lang}-voicecheck${n}`); mkdirSync(O, { recursive: true });
  const at = {}, list = []; let t = 0;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=mono`, '-t', String(GAP), join(O, 'gap.wav')]);
  for (const id of ids) {
    const w = join(O, id + '.wav'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(S, 'voice', id + '.mp3'), '-af', TRIM, '-ac', '1', '-ar', '44100', w]);
    at[id] = +t.toFixed(3); t += +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], { encoding: 'utf8' }) + GAP;
    list.push(`file '${w.replace(/\\/g, '/')}'`, `file '${join(O, 'gap.wav').replace(/\\/g, '/')}'`);
  }
  writeFileSync(join(O, 'list.txt'), list.join('\n') + '\n');
  const out = join(HERE, '..', 'out', `${film}-${lang}-voicecheck${n}.mp3`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(O, 'list.txt'), '-c:a', 'libmp3lame', '-b:a', '96k', out]);
  writeFileSync(join(S, `place-${lang}-check${n}.json`), JSON.stringify({ note: `check-voice --build: trimmed takes end to end, ${GAP} s apart (${out.split(/[\\/]/).slice(-3).join('/')})`, dur: +t.toFixed(2), at }, null, 1) + '\n');
  console.log(`${ids.length} lines, ${t.toFixed(1)} s → ${out}, sound/place-${lang}-check${n}.json`);
  if (n) console.log(`transcribe it (word times) → sound/scribe-${lang}${n}.json with "place": "place-${lang}-check${n}.json" → words.mjs ${film} ${lang}`);
  process.exit(0);
}
const place = json(join(S, pfile || `place-${lang}.json`)), K = Object.fromEntries(script.lines.map(l => [l.id, l]));
const P = lang === 'ko' && !existsSync(join(HERE, film, 'i18n', 'ko.json')) ? Object.fromEntries(script.lines.map(l => [l.id, { text: l.voice ?? l.text }]))
  : json(join(HERE, film, 'i18n', lang + '.json')), T = json(tf);
const tr = T.transcripts ? T.transcripts[pick] : T, words = (tr.words || []).filter(w => (w.type || 'word') === 'word' && w.text.trim());
// one transcription for both jobs (#187): a transcript of the check file is also the word times of the film (words.mjs → word-sync.mjs),
// so it is kept as sound/scribe-<lang>[-n].json beside its check placement — nobody has to remember to save it, nothing is transcribed twice
{ const m = (pfile || '').match(/^place-([\w-]+?)-check(-\d+)?\.json$/), keep = m && join(S, `scribe-${m[1]}${m[2] || ''}.json`);
  if (keep && resolve(tf) !== resolve(keep)) { writeFileSync(keep, JSON.stringify({ source: tf.split(/[\\/]/).pop(), place: pfile, words: tr.words || [] }) + '\n');
    console.log(`kept the word times → sound/${keep.split(/[\\/]/).pop()} (then: words.mjs ${film} ${m[1]} → word-sync.mjs ${film} ${m[1]})`); } }
const norm = s => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s']/gu, ' ').replace(/\s+/g, ' ').trim();
const heardAs = id => said(K[id], P[id]).replace(/\//g, ' ');
const ids = Object.keys(place.at).sort((a, b) => place.at[a] - place.at[b]);
let bad = 0;
ids.forEach((id, i) => {
  const a = place.at[id] - 0.3, b = ids[i + 1] ? place.at[ids[i + 1]] - 0.1 : 1e9;
  const heard = norm(words.filter(w => w.start >= a && w.start < b).map(w => w.text).join(' ')), want = norm(heardAs(id));
  if (heard === want) return;
  if (lang === 'ko' && heard.replace(/[\s']/g, '') === want.replace(/[\s']/g, '')) return;   // Korean spacing (띄어쓰기) and 'quote' marks differ in transcripts — same syllables = same words
  // word diff (LCS)
  const x = want.split(' '), y = heard.split(' '), L = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let p = x.length - 1; p >= 0; p--) for (let q = y.length - 1; q >= 0; q--) L[p][q] = x[p] === y[q] ? L[p + 1][q + 1] + 1 : Math.max(L[p + 1][q], L[p][q + 1]);
  const out = []; let p = 0, q = 0;
  while (p < x.length || q < y.length) {
    if (p < x.length && q < y.length && x[p] === y[q]) { out.push(x[p]); p++; q++; }
    else if (q < y.length && (p >= x.length || L[p][q + 1] >= L[p + 1][q])) { out.push(`+[${y[q]}]`); q++; }
    else { out.push(`-[${x[p]}]`); p++; }
  }
  bad++; console.log(`${id} [${K[id].kind}]  ${out.join(' ')}`);
});
console.log(bad ? `${lang}: ${bad} line(s) differ — listen to them (a transcription slip or a real misreading)` : `${lang}: every line heard as written`);
