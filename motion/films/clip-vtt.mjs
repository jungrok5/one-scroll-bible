// A loop clip's captions: the film's sound/ko.vtt cut to the clip's span and shifted to start at 0 (clips.mjs makes the clips).
// Insight older-tv: Korean captions are always uploaded (a fifth of the long film's viewers turn them on).
//   node motion/films/clip-vtt.mjs <film>   → motion/out/<film>-clip-<id>.ko.vtt for every clip in motion/out/<film>-clips.json
//   node motion/films/clip-vtt.mjs <film> --lang en → the international cut's clips (clips.mjs --lang en): every caption track of
//        youtube-intl.json captions (en.vtt + <lang>.en-timing.vtt — the reviewed film captions) cut the same way →
//        motion/out/<film>-en-clip-<id>.<lang>.vtt (2026-12-21 관리자 "1-6 까지 쭉해": 「kingdom」 국제판 장면 쇼츠, 27개 언어)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const film = process.argv[2], LANG = process.argv.includes('--lang') ? process.argv[process.argv.indexOf('--lang') + 1] : null, TAG = LANG ? `-${LANG}` : '';
if (!film) { console.error('usage: clip-vtt.mjs <film> [--lang en]'); process.exit(1); }
const sec = s => { const [h, m, x] = s.split(':'); return +h * 3600 + +m * 60 + +x; }, fmt = t => { t = Math.max(0, t); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = (t % 60).toFixed(3).padStart(6, '0'); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${s}`; };
// tracks: { lang: vtt path }
const tracks = LANG ? Object.fromEntries(Object.entries(JSON.parse(readFileSync(`motion/films/${film}/youtube-intl.json`, 'utf8')).captions || {}).map(([L, p]) => [L, `motion/${p}`]))
  : { ko: `motion/films/${film}/sound/ko.vtt` };
const clips = JSON.parse(readFileSync(`motion/out/${film}${TAG}-clips.json`, 'utf8'));
for (const [L, src] of Object.entries(tracks)) {
  if (!existsSync(src)) { console.error(`${src} 없음`); process.exitCode = 1; continue; }
  const blocks = readFileSync(src, 'utf8').replace(/\r/g, '').split(/\n\n+/), head = blocks[0].startsWith('WEBVTT') ? blocks.shift() : 'WEBVTT';
  const cues = blocks.map(b => { const R = b.split('\n'), i = R.findIndex(l => l.includes('-->')); if (i < 0) return null; const m = R[i].match(/([\d:.]+)\s*-->\s*([\d:.]+)(.*)/); return { a: sec(m[1]), b: sec(m[2]), set: m[3], text: R.slice(i + 1).join('\n') }; }).filter(Boolean);
  for (const c of clips) {
    const keep = cues.filter(q => Math.min(q.b, c.to) - Math.max(q.a, c.from) >= .5)   /* a line cut to a sliver at either end is dropped */.map(q => `${fmt(Math.max(q.a, c.from) - c.from)} --> ${fmt(Math.min(q.b, c.to) - c.from)}${q.set}\n${q.text}`);
    const out = `motion/out/${film}${TAG}-clip-${c.id}.${L}.vtt`; writeFileSync(out, `${head}\n\n${keep.join('\n\n')}\n`);
    if (!LANG) console.log(`${out}  ${keep.length} cues`);
  }
  if (LANG) console.log(`${L}: ${clips.length}편`);
}
