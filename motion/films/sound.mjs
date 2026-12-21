// Sound for a short film: narration + music + effects → two mixes, and each muxed onto the rendered video.
//   node motion/films/sound.mjs <film> [v|h]        e.g.  node motion/films/sound.mjs silence400 v
//   node motion/films/sound.mjs <film> [v|h] --lang <lang>   another language's narration (2026-11-01, films README §4):
//     takes from sound/takes-<lang>/ placed by sound/place-<lang>.json (fit-voice.mjs: take, start, squeeze, tempo),
//     captions sound/<lang>.srt + .vtt from that language's i18n text, the narrated mix as motion/out/<film>-<lang>-narr.wav
//     + .mp3 (a YouTube audio track) and, when motion/out/film-<lang>-<v|h>.mp4 exists (the picture rendered with that
//     language's words), <film>-<lang>-<v|h>-narr.mp4. The sound-only mix has no words, so it is not made again.
// Reads motion/films/<film>/sound/:
//   voice/<lineId>.mp3   narration takes (ElevenLabs; ids in takes.json)      place.json  { dur, at: { lineId: film seconds } }
//   audio/<cueId>.mp3    music cues and effects                                cues.json   { dur, music: [...], sfx: [...] }
// Writes motion/out/<film>-narr.wav, <film>-sound.wav and, when motion/out/film-<v|h>.mp4 exists, <film>-<v|h>-narr.mp4
// and <film>-<v|h>-sound.mp4.
// The narrated mix does NOT pull the music down as a whole (the first film's narrated cut lost its music that way): only the
// band the voice lives in (1.2–4.5 kHz) is ducked by the voice, by up to ~6 dB; lows and highs dip ~2 dB at most. Levels are
// set per cue in cues.json so that under speech the voice sits ~6–7 LU above the music. Both mixes: −14 LUFS, −1.5 dBTP.
// Find where a generated cue actually swells (to place it on a picture beat): node motion/films/sound.mjs --envelope <file…>
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { music, fileOfFor } from './music-bus.mjs';
import { shown } from './said.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out'), args = process.argv.slice(2);
const json = f => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { maxBuffer: 1 << 28 });

if (args[0] === '--envelope') {   // RMS dB per 0.5 s and the biggest jump
  for (const f of args.slice(1)) {
    const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
    const x = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), W = 4000, db = [];
    for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let k = i; k < i + W; k++) s += x[k] * x[k]; db.push(10 * Math.log10(s / W + 1e-12)); }
    let jump = 0, at = 0; for (let i = 1; i < db.length; i++) if (db[i] - db[i - 1] > jump) { jump = db[i] - db[i - 1]; at = i * .5; }
    console.log(f.split(/[\\/]/).pop(), 'peak@' + db.indexOf(Math.max(...db)) * .5 + 's', 'jump +' + jump.toFixed(1) + 'dB@' + at + 's |', db.map(Math.round).join(' '));
  }
  process.exit(0);
}

const li = args.indexOf('--lang'), lang = li > -1 ? args.splice(li, 2)[1] : null;
const [film, ori] = args, S = join(HERE, film, 'sound'), T = join(OUT, film + '-sound-work' + (lang ? '-' + lang : '')); mkdirSync(T, { recursive: true });
// one mix of a film at a time: h and v share this work folder and <film>-narr/-sound.wav (「kingdom」 2026-12-07: a v mix started by
// rerender.mjs while an h mix ran left kingdom-sound.wav cut at 71 s)
{ const lock = join(T, '.lock'), alive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } };
  const held = existsSync(lock) ? +readFileSync(lock, 'utf8') : 0;
  if (held && held !== process.pid && alive(held)) { console.error(`✗ another sound.mjs (pid ${held}) is mixing ${film} — run one at a time`); process.exit(1); }
  writeFileSync(lock, String(process.pid)); process.on('exit', () => { try { if (+readFileSync(lock, 'utf8') === process.pid) writeFileSync(lock, ''); } catch { } }); }
const place = json(join(S, lang ? `place-${lang}.json` : 'place.json')), C = json(join(S, 'cues.json')), D = C.dur;
const tag = lang ? `${film}-${lang}` : film;   // output names

// 1. the narration track: each take trimmed of silence, evened toward −18.5 LUFS (70 % of the way, ±4 dB), laid at its time
const TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.10,areverse';
const SQUEEZE = 'silenceremove=stop_periods=-1:stop_duration=0.28:stop_threshold=-42dB:stop_silence=0.22';   // = fit-voice.mjs
const ids = Object.keys(place.at).sort((a, b) => place.at[a] - place.at[b]), info = [];
for (const id of ids) {
  const out = join(T, id + '.wav');
  const src = lang ? join(S, 'takes-' + lang, `${id}-${place.take[id]}.mp3`) : join(S, 'voice', id + '.mp3');
  const af = [TRIM, lang && place.squeeze?.[id] && SQUEEZE, lang && place.tempo?.[id] && `atempo=${place.tempo[id]}`, 'aresample=48000'].filter(Boolean).join(',');
  // rebuild when the take is newer than its trimmed copy (「메시아」 8c: a re-cut W3 kept playing the old take from this cache)
  if (!existsSync(out) || statSync(src).mtimeMs > statSync(out).mtimeMs) ff(['-i', src, '-af', af, '-ac', '2', '-ar', '48000', out]);
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], { encoding: 'utf8' }).trim();
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', out, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const I = +e.slice(e.lastIndexOf('Summary')).match(/I:\s+(-?[\d.]+) LUFS/)[1];
  info.push({ id, at: place.at[id], dur, gain: Math.max(-4, Math.min(4, (-18.5 - I) * .7)) });
}
info.forEach((x, i) => { const n = info[i + 1], end = x.at + x.dur; if (n && end > n.at - .15) console.log(`OVERLAP ${x.id} ends ${end.toFixed(2)} > ${n.id} at ${n.at}`); });
// subtitles (YouTube search can't read words drawn into the picture): every spoken line at its spoken time, plus place.subs_extra
// (silent on-screen verses, { id: [from, to] }) → sound/ko.srt
{ const K = Object.fromEntries(json(join(HERE, film, 'script.json')).lines.map(l => [l.id, l])), ts = s => { const ms = Math.round(s * 1000);
    return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
  const subs = [...info.map((x, i) => ({ id: x.id, a: x.at, b: Math.min(x.at + x.dur + .4, info[i + 1] ? info[i + 1].at - .05 : D) })),
    ...Object.entries(place.subs_extra || {}).map(([id, [a, b]]) => ({ id, a, b }))].sort((p, q) => p.a - q.a);
  // another language: what its narrator says — that language's text; where the Korean voice reads only the part after '…'
  // (line 01), so does it (the same rule as the narration prompts)
  const P = lang ? json(join(HERE, film, 'i18n', lang + '.json')) : null;
  const txt = id => { const k = K[id];
    if (!lang) return (k.frags ? k.frags.join(' ') : shown(k)).replace(/\s*\/\s*/g, '\n');
    let t = id in place.at ? shown(k, P[id]) : P[id].voice || P[id].text;
    return t.replace(/\s*\/\s*/g, '\n'); };
  const cap = lang || 'ko';
  writeFileSync(join(S, cap + '.srt'), subs.map((s, i) => `${i + 1}\n${ts(s.a)} --> ${ts(s.b)}\n${txt(s.id)}\n`).join('\n'));
  // the same lines as WebVTT placed at the TOP: a quarter of the first film's narrated-cut views had captions switched on (older
  // viewers on TV, 2026-10-31) and the words are already drawn at the bottom of the picture — bottom captions would sit on them
  writeFileSync(join(S, cap + '.vtt'), 'WEBVTT\n\n' + subs.map(s => `${ts(s.a).replace(',', '.')} --> ${ts(s.b).replace(',', '.')} line:6% position:50% align:center\n${txt(s.id)}\n`).join('\n')); }
const voice = join(OUT, tag + '-voice.wav');
// cues.json bus.voice_deess (0–1) · voice_treble_db at voice_treble_hz: the narrator's sibilants softened (「그리스도」 #50 "부드럽고 따뜻한 느낌" —
// the voice carried most of the mix's energy above 4 kHz: −22.7 dB against the first film's whole Shorts at −26.8)
const VB = C.bus || {}, vsoft = (VB.voice_deess ? `,deesser=i=${VB.voice_deess}` : '') + (VB.voice_treble_db ? `,treble=g=${VB.voice_treble_db}:f=${VB.voice_treble_hz || 5500}` : '');
writeFileSync(join(T, 'voice-fc.txt'), info.map((x, i) => `[${i}:a]volume=${x.gain.toFixed(2)}dB,adelay=${Math.round(x.at * 1000)}:all=1[a${i}]`).join(';') +
  `;${info.map((_, i) => `[a${i}]`).join('')}amix=inputs=${info.length}:normalize=0:dropout_transition=0,apad=whole_dur=${D}${vsoft}[v]`);
ff([...info.flatMap(x => ['-i', join(T, x.id + '.wav')]), '-filter_complex_script', join(T, 'voice-fc.txt'), '-map', '[v]', '-ac', '2', '-ar', '48000', '-t', String(D), voice]);
// ↑ -t D on every output: with 144 inputs (「kingdom」 2026-12-06) apad→atrim did not end the stream and the wav grew to 45 GB until the disk was full

// 2. the bed (music + effects), then the two mixes
// the music layer first, as one input: laid like the effects below plus cues.json bus.music_ceiling (music-bus.mjs — the same music
// music-arc.mjs and sfx-stick.mjs measure; 「그리스도」 #51 "고조되는 구간이 너무 여러 번, 소리가 큰 느낌")
const MB = music(C, fileOfFor(join(HERE, '..', '..'), S), 48000, 2), mraw = join(T, 'music-bus.f32');
writeFileSync(mraw, Buffer.from(MB.x.buffer, MB.x.byteOffset, MB.x.byteLength));
if (C.bus?.music_ceiling) { const cut = MB.gain.filter(g => g < -1); console.log(`music ceiling: ${cut.length / 10} s pulled down, deepest ${Math.min(0, ...MB.gain).toFixed(1)} dB`); }
const cues = [...C.sfx], inputs = ['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', mraw], parts = ['[0:a]anull[c0]'];
cues.forEach((c, i0) => { const i = i0 + 1;
  const f = c.file ? join(HERE, '..', '..', c.file) : join(S, 'audio', c.id + '.mp3'); if (!existsSync(f)) throw new Error('missing ' + f);
  inputs.push('-i', f);
  const len = c.len ? `atrim=start=${c.off || 0}:duration=${c.len},asetpts=PTS-STARTPTS,` : (c.off ? `atrim=start=${c.off},asetpts=PTS-STARTPTS,` : '');
  const fin = c.fin ? `afade=t=in:d=${c.fin},` : '', fout = c.fout ? `areverse,afade=t=in:d=${c.fout},areverse,` : '';
  // cues.json "ducks": [{ from, to, db, ramp }] — a breath of silence before a beat, as in the first film (pilot/mix.py): every cue
  // that started before `from` is pulled down to `db` over `ramp` s and stays down until `to`; cues that start later are untouched
  const dk = (C.ducks || []).filter(d => c.at < d.from).map(d => `(1-${(1 - 10 ** (d.db / 20)).toFixed(4)}*clip((t-${d.from})/${d.ramp || .3},0,1)*lt(t,${d.to}))`);
  // cues.json "bus": { sfx_db, sfx_lp, music_db, music_lp } — one softening for the whole layer, a cue's own "lp" (Hz) wins
  // (「그리스도」 #50 "부드럽고 따뜻한 느낌, 날카로운 효과음": the effects sat ~7 dB further forward and brighter than the first film's)
  const B = C.bus || {}, lp = c.lp ?? B.sfx_lp, g = c.db + (B.sfx_db || 0);
  parts.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,${len}${fin}${fout}${lp ? `lowpass=f=${lp},` : ''}volume=${g}dB,adelay=${Math.round(c.at * 1000)}:all=1${dk.length ? `,volume='${dk.join('*')}':eval=frame` : ''}[c${i}]`);
});
// music and voice run 1 s past the end: sidechaincompress stops 0–0.9 s early at random when its inputs reach EOF (sound-scene.mjs
// lost 0.35 s of music that way, 「kingdom」 2026-12-14); every output is cut at D
// the voice ducks only the MUSIC, only in its own band (1.2–4.5 kHz strongly, the rest lightly) — never the effects: 「kingdom」 #202
// "효과음 거의 안 들려" — with narration under 88 % of a long film the shared bed compressor pressed the effects' presence band all the time
const fx = parts.length > 1 ? `${parts.slice(1).map((_, i) => `[c${i + 1}]`).join('')}amix=inputs=${parts.length - 1}:normalize=0:dropout_transition=0,apad=whole_dur=${D}[fx]`
  : `anullsrc=r=48000:cl=stereo,atrim=end=${D}[fx]`;
const fc = [...parts, `[c0]apad=whole_dur=${D + 1},asplit=2[md][ms]`, fx, `[fx]asplit=2[fd][fs]`,
  `[${parts.length}:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${D + 1},asplit=3[v][k1][k2]`,
  `[md]acrossover=split=1200 4500[lo][mid][hi]`, `[lo][hi]amix=inputs=2:normalize=0[lh]`,
  `[mid][k1]sidechaincompress=threshold=0.02:ratio=4:attack=25:release=450:makeup=1[midd]`,
  `[lh][k2]sidechaincompress=threshold=0.03:ratio=1.6:attack=40:release=600:makeup=1[lhd]`,
  `[midd][lhd][fd][v]amix=inputs=4:normalize=0:dropout_transition=0,atrim=end=${D}[narr]`, `[ms][fs]amix=inputs=2:normalize=0:dropout_transition=0,volume=1.5dB[sound]`].join(';\n');
writeFileSync(join(T, 'mix-fc.txt'), fc);
const pre = k => join(T, `pre-${k}.wav`);
ff([...inputs, '-i', voice, '-filter_complex_script', join(T, 'mix-fc.txt'), '-map', '[narr]', '-ar', '48000', '-ac', '2', '-t', String(D), pre('narr'), '-map', '[sound]', '-ar', '48000', '-ac', '2', '-t', String(D), pre('sound')]);
// loudness by format (targets.json sound.lufs / lufs_long — #197: a long film's feature at −16.5 like the first film, its Shorts lifted to −14 by clips.mjs)
const LUFS = (() => { try { const T = JSON.parse(readFileSync(join(HERE, 'pipeline', 'targets.json'), 'utf8')).sound, f = JSON.parse(readFileSync(join(HERE, film, 'review.json'), 'utf8')).format; return f === 'long' ? (T.lufs_long ?? T.lufs) : T.lufs; } catch { return -14; } })();
for (const k of lang ? ['narr'] : ['narr', 'sound']) {   // two-pass loudness
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', pre(k), '-af', `loudnorm=I=${LUFS}:TP=-1.5:LRA=11:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const m = JSON.parse(e.slice(e.lastIndexOf('{'), e.lastIndexOf('}') + 1)), wav = join(OUT, `${tag}-${k}.wav`);
  ff(['-i', pre(k), '-af', `loudnorm=I=${LUFS}:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`, '-ar', '48000', wav]);
  if (lang) { const mp3 = wav.replace(/\.wav$/, '.mp3'); ff(['-i', wav, '-c:a', 'libmp3lame', '-b:a', '320k', mp3]); console.log('→', mp3, '(audio track)'); }
  const vid = join(OUT, `film-${lang ? lang + '-' : ''}${ori || 'v'}.mp4`);
  // portrait = a Short only if YouTube counts ≤ 3:00 — AAC frames round a 180.0 s mix up to 180.03 s and YouTube then shows 3:01
  // and treats it as a normal video (no Shorts feed, no related video; 2026-11-16 「그리스도」 6tsn5lq3BCI) → end portrait at 179.9 s
  // — only for a film whose format is a 3-minute Short (targets.json formats[review.format].portrait_max_s); a long film's portrait
  // cut is its full length (「kingdom」 2026-12-07: the 19:51 portrait came out 3:00 for the review upload)
  const FM = (() => { try { const T = JSON.parse(readFileSync(join(HERE, 'pipeline', 'targets.json'), 'utf8')), f = JSON.parse(readFileSync(join(HERE, film, 'review.json'), 'utf8')).format || 'short';
    return { ...(T.formats?.short || {}), ...(T.formats?.[f] || {}) }; } catch { return { portrait_max_s: 180 }; } })();
  const cap = (ori || 'v') === 'v' && FM.portrait_max_s ? ['-t', String(FM.portrait_max_s - .1)] : [];
  if (existsSync(vid)) { const mp4 = join(OUT, `${tag}-${ori || 'v'}-${k}.mp4`); ff(['-i', vid, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', ...cap, '-movflags', '+faststart', mp4]); console.log('→', mp4); }
  else console.log('→', wav);
}
