// Music cues across a time insert: cut the cue at the insert point and resume it after the new picture — as a film editor does —
// instead of sliding the whole cue (「kingdom」 #250, 2026-12-12: time-insert moved each cue's START only, so a +24 s insert inside K28a
// left a 23 s hole under S1–S4, a −10 s remove inside K27 laid it 11 s over K28a, and every cue's inner moments ("the choir rises at
// 9.3 s") drifted off their pictures).
//   splitMusic(music, pts, opts) — the pure function time-insert.mjs uses: pts = [{ t, sec, before }] (pre-insert film seconds)
//   node motion/films/music-insert.mjs <film> <time-insert.json> --cues-before <cues.json> --script-before <script.json> [--write]
//        after the fact: rebuild cues.json `music` from the cues and script as they were before that insert (sfx untouched),
//        then list the holes the inserts opened (inserted picture with no music) — fill them (a reuse or a new cue) or leave a breath.
// A cue that spans an insert point x (= the line's time − 0.3 s) becomes a head [at, x) and a tail that resumes at x + sec with
// off += x − at; a remove (sec < 0) shortens the head by −sec, so the music skips what the picture skipped. Head and tail meet with a
// XF crossfade (head fout, tail fin). Inner moments keep their pictures; the hole is exactly the inserted seconds.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const XF = 1.0, XF_MIN = 1.0, LEAD = 0.3, EPS = 0.6, MIN_SEC = 1.5, MIN_TAIL = 3;   // XF was .6 — the sound gate wants ≥ 1 s between neighbouring cues (2026-12-13)
const r2 = v => +v.toFixed(2);
// xfadeFix(music, durOf) — every pair of neighbouring cues (not layers, not two hard cuts) that overlaps by less than XF_MIN gets a full
// crossfade: the earlier cue runs on under its fade-out (when its file has the audio), else the later one starts earlier with its offset
// moved back by the same amount (its inner moments stay on their pictures). durOf(file) → seconds. Returns the list of changes.
export function xfadeFix(music, durOf, min = XF_MIN) {
  const B = music.filter(q => !q.layer && typeof q.len === 'number').sort((a, b) => a.at - b.at), log = [];
  for (let i = 1; i < B.length; i++) { const p = B[i - 1], q = B[i], ov = p.at + p.len - q.at;
    if (!(ov > -.01 && ov < min) || (p.fout <= .1 && q.fin <= .1) || (q.file || q.id) === (p.file || p.id)) continue;
    const d = r2(min - ov), room = durOf(p.file) - ((p.off || 0) + p.len);
    if (room >= d) { p.len = r2(p.len + d); p.fout = Math.max(p.fout || 0, min); log.push(`${p.id} → ${q.id}: ${p.id} runs on ${d} s (len ${p.len}, fout ${p.fout})`); }
    else { q.at = r2(q.at - d); if ((q.off || 0) >= d) q.off = r2(q.off - d); q.len = r2(q.len + d); log.push(`${p.id} → ${q.id}: ${q.id} starts ${d} s earlier (at ${q.at}, off ${q.off || 0})`); }
  }
  music.sort((a, b) => a.at - b.at); return log;
}
// shift of a pre-insert time t (same rule as time-insert: every insert whose line starts at or before t + EPS)
export const shiftOf = (pts, t) => pts.reduce((d, p) => d + (t >= p.t - EPS ? p.sec : 0), 0);

export function splitMusic(music, pts, { xf = XF } = {}) {
  const out = [], holes = [];
  for (const m0 of music) {
    const len0 = m0.len; if (typeof len0 !== 'number' || m0.layer) { out.push({ ...m0, at: r2(m0.at + shiftOf(pts, m0.at)) }); continue; }
    // not split: an insert under MIN_SEC (the cue drifts a little, as before), or one that leaves a tail under MIN_TAIL (the cue was ending there
    // anyway — after +sec it keeps its own ending; after a remove it fades out where the picture jumps)
    const end = m0.at + len0, cuts = pts.filter(p => Math.abs(p.sec) >= MIN_SEC && p.t - LEAD > m0.at + 1 && p.t - LEAD < end - 1 && (end - (p.t - LEAD) >= MIN_TAIL || p.sec < 0)).sort((a, b) => a.t - b.t);
    if (!cuts.length) { out.push({ ...m0, at: r2(m0.at + shiftOf(pts, m0.at)) }); continue; }
    let a = m0.at, off = m0.off || 0, n = 0;
    for (const [i, p] of cuts.entries()) {
      const x = p.t - LEAD, headLen = x - a + Math.min(0, p.sec);
      out.push({ ...m0, id: n ? `${m0.id}.${n}` : m0.id, at: r2(a + shiftOf(pts, a)), off: r2(off), len: r2(headLen + xf), fout: xf, ...(n ? { fin: xf } : {}),
        split: `${m0.id} cut at ${p.before} (${p.sec > 0 ? '+' : ''}${p.sec} s)` });
      if (p.sec > 0) holes.push({ cue: m0.id, before: p.before, from: r2(x + shiftOf(pts, x) - p.sec), sec: p.sec });
      off += x - a; a = x; n++;
    }
    // the tail: from the last cut to the cue's end, at its shifted time (x + every insert up to it) — dropped when shorter than MIN_TAIL
    if (end - a >= MIN_TAIL) out.push({ ...m0, id: `${m0.id}.${n}`, at: r2(a + shiftOf(pts, a)), off: r2(off), len: r2(end - a), fin: xf, split: `${m0.id} resumes after ${cuts[cuts.length - 1].before}` });
  }
  return { music: out, holes };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i > -1 ? args[i + 1] : null; };
  // node music-insert.mjs <film> --xfade [--write] — fix every short crossfade in cues.json (the sound gate's 「겹침 < 1초」)
  if (args.includes('--xfade')) { const film = args.find(a => !a.startsWith('--')), cf = join(dirname(fileURLToPath(import.meta.url)), film, 'sound', 'cues.json'), C = JSON.parse(readFileSync(cf, 'utf8'));
    const { execFileSync } = await import('node:child_process'), root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), cache = {};
    const durOf = f => cache[f] ??= +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(root, f)], { encoding: 'utf8' }).trim();
    const log = xfadeFix(C.music, durOf); log.forEach(l => console.log('  ' + l)); if (!log.length) console.log('  모든 이음이 1초 이상 겹침');
    if (args.includes('--write') && log.length) { writeFileSync(cf, JSON.stringify(C, null, 1) + '\n'); console.log('→ ' + cf); } else if (log.length) console.log('(미리보기 — --write)');
    process.exit(0); }
  const [film, specF] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
  const cb = opt('cues-before'), sb = opt('script-before');
  if (!film || !specF || !cb || !sb) { console.error('usage: music-insert.mjs <film> <time-insert.json> --cues-before <cues.json> --script-before <script.json> [--write]'); process.exit(1); }
  const rd = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
  const D = join(dirname(fileURLToPath(import.meta.url)), film), spec = rd(specF), S0 = rd(sb), byId = Object.fromEntries(S0.lines.map(l => [l.id, l]));
  const pts = spec.inserts.map(x => { if (!byId[x.before]) throw new Error('no line ' + x.before + ' in ' + sb); return { ...x, t: byId[x.before].at }; });
  const C0 = rd(cb), { music, holes } = splitMusic(C0.music, pts);
  for (const m of music) if (m.split) console.log(`${m.id.padEnd(8)} ${String(m.at).padStart(8)} len ${m.len}  off ${m.off}  — ${m.split}`);
  // holes: inserted picture with no music at all (after the split), and every place two cues overlap by more than the crossfade
  const ends = music.map(m => [m.at, m.at + (m.len ?? 0), m.id]).sort((a, b) => a[0] - b[0]);
  console.log('\n음악 없는 구간 (1.5 s 이상):');
  for (let i = 0; i < ends.length - 1; i++) { const e = Math.max(...ends.slice(0, i + 1).map(x => x[1])), nx = ends[i + 1][0]; if (nx - e >= 1.5) console.log(`  ${r2(e)} → ${r2(nx)} (${r2(nx - e)} s) — ${ends[i][2]} … ${ends[i + 1][2]}`); }
  if (args.includes('--write')) { const cf = join(D, 'sound', 'cues.json'), C = rd(cf); C.music = music; writeFileSync(cf, JSON.stringify(C, null, 1) + '\n'); console.log('\n→ ' + cf + ' (music만)'); }
  else console.log('\n(미리보기 — --write로 cues.json music을 바꿈)');
}
