// The narration's words on the film's clock — sound/words-<lang>.json { source, made, words: [{ text, start, end, line }] } in film seconds.
// It is what word-sync.mjs reads to light each gold word and turn each caption/verse piece on its spoken word (「kingdom」 #184, 관리자
// 2026-12-07: "가장 좋은 형태로 … 다음 영상에서도 적용되도록. 이미 해설은 받아쓰기 했잖아 — 그때꺼 안 남아있어?").
// No second transcription: the voice check (check-voice.mjs --build → motion/out/<film>-<lang>-voicecheck.mp3, every trimmed take end to end,
// sound/place-<lang>-check.json) is transcribed once with word times (ElevenLabs Scribe → sound/scribe-<lang>.json) to check the reading,
// and the same words are moved here onto the film: a word heard at s in line L of the check file is at place.at[L] + (s − check.at[L]),
// because sound.mjs places the very same trimmed take (TRIM below = check-voice.mjs = sound.mjs) at place.at[L].
//   node motion/films/words.mjs <film> [lang=ko]            → sound/words-<lang>.json
//   node motion/films/words.mjs <film> [lang] --check       → exit 1 when it is missing or stale (a take whose trimmed length no longer
//        matches the transcribed one, a line placed since, squeeze/tempo on a line): lists the lines to transcribe again — only those
// Re-recorded lines: check-voice.mjs <film> <lang> --build --only <id,…> → transcribe that small file → scribe-<lang>-<n>.json beside the first;
// every scribe-<lang>*.json is read (newest wins per line), so nothing already paid for is transcribed twice.
// A film transcribed whole from its mixed voice track (motion/out/<film>-voice.wav, 「그리스도」·「메시아」) keeps that words-<lang>.json as is.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), CHECK = args.includes('--check');
const [film, lang = 'ko'] = args.filter(a => !a.startsWith('--'));
if (!film) { console.error('usage: words.mjs <film> [lang] [--check]'); process.exit(2); }
const S = join(HERE, film, 'sound'), json = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.10,areverse';
const OUTF = join(S, `words-${lang}.json`), placeF = join(S, lang === 'ko' ? 'place.json' : `place-${lang}.json`);
const r3 = v => Math.round(v * 1000) / 1000;

// every transcript of a check file: scribe-<lang>.json, scribe-<lang>-2.json … each names its check placement ({ source, place?, words })
const scribes = readdirSync(S).filter(f => new RegExp(`^scribe-${lang}(-\\d+)?\\.json$`).test(f))
  .map(f => ({ f, mt: statSync(join(S, f)).mtimeMs, j: json(join(S, f)) })).sort((a, b) => a.mt - b.mt);
if (!scribes.length) { if (existsSync(OUTF)) { console.log(`words-${lang}.json: kept (transcribed whole from the mixed voice track — no check transcript to rebuild it from)`); process.exit(0); }
  console.error(`sound/scribe-${lang}.json 없음 — check-voice.mjs ${film} ${lang} --build 뒤 그 mp3를 Scribe로 받아쓰기(단어 시각 포함)`); process.exit(1); }
if (!existsSync(placeF)) { console.error(`${placeF} 없음`); process.exit(1); }
const place = json(placeF);

// trimmed length of a take now (the take the mix uses) — compared with the length it had in the check file
const durCache = {};
const lenNow = id => { const f = join(S, 'voice', id + '.mp3'); if (!existsSync(f)) return null; if (id in durCache) return durCache[id];
  const r = execFileSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', TRIM, '-f', 'wav', '-'], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
  // RIFF wav: data bytes / (rate · channels · 2)
  const rate = r.readUInt32LE(24), ch = r.readUInt16LE(22), bits = r.readUInt16LE(34); let off = 12, data = 0;
  while (off < r.length - 8) { const id4 = r.toString('ascii', off, off + 4), sz = r.readUInt32LE(off + 4); if (id4 === 'data') { data = Math.min(sz, r.length - off - 8); break; } off += 8 + sz; }
  return (durCache[id] = data / (rate * ch * bits / 8)); };

// per line: the newest transcript that holds it, the words heard inside its slot of that check file
const byLine = {};
for (const s of scribes) {
  const cpF = join(S, s.j.place || `place-${lang}-check.json`); if (!existsSync(cpF)) { console.error(`${s.f}: its check placement ${cpF} is missing`); continue; }
  const cp = json(cpF), ids = Object.keys(cp.at).sort((a, b) => cp.at[a] - cp.at[b]), GAP = +(String(cp.note || '').match(/([\d.]+) s apart/)?.[1] ?? 1.5);
  const words = (s.j.words || s.j.transcripts?.[0]?.words || []).filter(w => (w.type || 'word') === 'word' && String(w.text).trim());
  ids.forEach((id, i) => { const a = cp.at[id], b = ids[i + 1] ? cp.at[ids[i + 1]] : cp.dur;
    const len = b - a - GAP;   // the trimmed take's length when it was transcribed (check-voice adds the gap after the last take too)
    byLine[id] = { src: s.f, len, words: words.filter(w => w.start >= a - .15 && w.start < b - .05).map(w => ({ text: w.text, s: w.start - a, e: w.end - a })) }; });
}

const ids = Object.keys(place.at).sort((a, b) => place.at[a] - place.at[b]), redo = [], out = [];
for (const id of ids) {
  const L = byLine[id]; if (!L) { redo.push(`${id} (never transcribed)`); continue; }
  if (place.squeeze?.[id] || place.tempo?.[id]) { redo.push(`${id} (squeezed/tempo — its words moved inside the take)`); continue; }
  const now = lenNow(id); if (now == null) { redo.push(`${id} (no sound/voice/${id}.mp3)`); continue; }
  // ≤ 0.06 s: the same take, its level changed (sound-edit level, #176) so TRIM's −45 dB edge moved a few ms — the words stay within 2 frames
  if (Math.abs(now - L.len) > .06) { redo.push(`${id} (take is ${now.toFixed(2)} s, transcribed ${L.len.toFixed(2)} s — re-recorded)`); continue; }
  for (const w of L.words) out.push({ text: w.text, start: r3(place.at[id] + w.s), end: r3(place.at[id] + w.e), line: id });
}
const fresh = existsSync(OUTF) && statSync(OUTF).mtimeMs >= Math.max(statSync(placeF).mtimeMs, ...scribes.map(s => s.mt));
if (CHECK) {
  if (redo.length) { console.log(`words-${lang}: ${redo.length} line(s) to transcribe again — check-voice.mjs ${film} ${lang} --build --only <ids>\n  ` + redo.join('\n  ')); process.exit(1); }
  if (!fresh) { console.log(`words-${lang}.json is missing or older than ${placeF.split(/[\\/]/).pop()} — node motion/films/words.mjs ${film} ${lang}`); process.exit(1); }
  console.log(`words-${lang}: ${out.length} words, every line current`); process.exit(0);
}
writeFileSync(OUTF, JSON.stringify({ source: `words.mjs: ${scribes.map(s => s.f).join(', ')} moved onto ${placeF.split(/[\\/]/).pop()}`, lang, words: out }, null, 0).replace(/\},\{/g, '},\n{') + '\n');
console.log(`→ ${OUTF}: ${out.length} words over ${ids.length - redo.length}/${ids.length} lines`);
if (redo.length) { console.log(`${redo.length} line(s) not current — transcribe only these again:\n  ` + redo.join('\n  ')); process.exit(1); }
