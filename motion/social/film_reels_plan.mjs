// A film's scene Shorts as Instagram Reels + Threads posts — the same day and time as their YouTube Shorts (rule clips-social),
// pointing to the film on YouTube (관리자 2026-12-16 「kingdom」: "인스타 릴스와 스레드는 유튜브 본편을 가리키고 있지?" — YouTube is the
// main stage; the 14-min Shorts' captions point to the site via insta_reels_plan.mjs, which stays as it is).
//   node motion/social/film_reels_plan.mjs <film>   → motion/out/insta/reels-<film>/plan.json + threads.json (+ .md to read)
// Video = motion/out/<film>-clip-<K>.mp4 (clips.mjs), cover = the Short's hook cover (motion/youtube/thumbs/shorts/clips-<film>/out/<K>.jpg),
// at = uploaded.json <film>.clips.<K>.publish_at (clips-publish.mjs). Instagram captions do not link → "프로필 링크"; Threads links are
// clickable → the film's youtu.be link. Posting: meta-reels.js (Business Suite) · threads-reels.js (threads.com) read these files.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bibleUrl, bibleLines } from '../youtube/bible-links.mjs';
import { finalFilmGuard } from '../films/pipeline/stages.mjs';
const M = join(dirname(fileURLToPath(import.meta.url)), '..'), film = process.argv[2];
if (!film) { console.log('usage: film_reels_plan.mjs <film>'); process.exit(1); }
// these posts go public on their own at 19:00 — the same final-cut confirmation as YouTube (rule final-cut-confirm)
{ const no = finalFilmGuard(film); if (no) { console.error(no); process.exit(1); } }
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const U = J(join(M, 'youtube', 'uploaded.json'))[film], R = J(join(M, 'films', film, 'review.json')), Y = J(join(M, 'films', film, 'youtube.json'));
const H = U?.h?.id; if (!H) { console.log(`uploaded.json ${film}.h.id 없음`); process.exit(1); }
const name = (Y.h.title.split(' — ').pop() || '').trim();   // 「하나님 나라」
const order = [...R.clips].sort((a, b) => a.from - b.from), tot = order.length;
const OUT = join(M, 'out', 'insta', `reels-${film}`); mkdirSync(OUT, { recursive: true });
const tags = k => (Y['clip-' + k].description.match(/#[^\s#]+/g) || []).filter(t => t !== '#shorts');
// "프로필 링크" only once the Instagram bio really carries the film (--bio-has-film). Bio on 2026-12-16 (tools/ANALYTICS-SETUP.md C):
// 1 "유튜브 · 영상으로 보기" = the channel, 2 "글로 읽는 성경 이야기" = the site — so "유튜브 채널에서" matches link 1; a film link can only
// be added in the Instagram mobile app (the web says "링크 수정은 모바일에서만 가능합니다").
// one verse: "📖 마가복음 1:15 개역개정으로 바로 읽기 👉 url"; "A → B": a line per reference, each its own link
const READ = ref => { const L = ref ? bibleLines(ref) : []; if (!L.length) return '';
  return L.length === 1 ? `📖 ${L[0].ref} 개역개정으로 바로 읽기 👉 ${L[0].url}\n` : `📖 개역개정으로 바로 읽기\n${L.map(l => `${l.ref} 👉 ${l.url}`).join('\n')}\n`; };
const BIO = process.argv.includes('--bio-has-film');
const plan = [], threads = [];
const ONE = k => (Y['clip-' + k].description.split('\n\n')[1] || '').trim(), shared = new Set(order.map(c => ONE(c.id))).size === 1;   // a logline every clip repeats reads as spam on a daily feed
order.forEach((c, i) => { const k = c.id, y = Y['clip-' + k], up = U.clips?.[k];
  const video = join(M, 'out', `${film}-clip-${k}.mp4`), cover = join(M, 'youtube', 'thumbs', 'shorts', `clips-${film}`, 'out', k + '.jpg');
  for (const f of [video, cover]) if (!existsSync(f)) throw new Error('missing ' + f);
  if (!up?.publish_at) { console.log(`  ${k}: 아직 예약 전(uploaded.json ${film}.clips.${k}.publish_at 없음) — clips-publish.mjs ${film} go 뒤에 다시 실행`); return; }
  // same shape as 「그리스도」's clip posts: hook title · the Short's one line · the verse in 개역개정 (Threads: a bskorea link) · n/N · the film
  const D = y.description, one = shared && i > 0 ? '' : ONE(k), ref = (D.match(/📖\s*([^\n]+)/) || [])[1]?.trim();
  const head = `${y.title}${one ? '\n\n' + one : ''}`, pos = `「${name}」 ${i + 1}/${tot}`;
  const T = [...new Set(['#성경', ...tags(k), '#성경이야기'])].slice(0, 5).join(' ');
  plan.push({ n: i + 1, scene: k, at: up.publish_at, video, cover,
    caption: `${head}\n\n${ref ? `읽어 볼 말씀(개역개정): ${ref}\n` : ''}${pos} · 전체 이야기(본편)는 유튜브 「한눈에 보는 성경 이야기」 채널에서.${BIO ? ' 프로필 링크에서 바로 볼 수 있습니다.' : ''}\n\n${T}` });
  threads.push({ n: i + 1, scene: k, at: up.publish_at, video,
    caption: `${head}\n\n${READ(ref)}${pos} · 전체 이야기(본편) 👉 https://youtu.be/${H}\n\n#성경` }); });
for (const [base, P] of [['plan', plan], ['threads', threads]]) {
  writeFileSync(join(OUT, base + '.json'), JSON.stringify(P, null, 1));
  writeFileSync(join(OUT, base + '.md'), P.map(p => `## ${p.n}. ${p.scene} — ${p.at}\n\n${p.caption}\n`).join('\n')); }
console.log(`${plan.length} reels → ${OUT} (${plan[0].at} … ${plan.at(-1).at})`);
