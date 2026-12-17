// A film's site page as a light YouTube player (관리자 2026-12-17 「kingdom」: "가벼운 유튜브 플레이어" is the default for /film pages
// from now on — the poster plays the YouTube video in place (youtube-nocookie, loaded only on tap), views stay on YouTube, a 20-minute
// 3D film needs no in-browser renderer. 「그리스도」·「400년」 keep their live canvas pages.)
//   node motion/films/site-yt.mjs <film>      → film/<slug>/index.html + poster-h.jpg (= card.jpg) + film/films.json entry (first)
// Reads: review.json site { slug, sub, kicker, llms: { name, text } } (+ site_slug), youtube.json h (title, description → reading list
// with its bskorea links and chapters, thumbnail), uploaded.json <film>.h.id (Korean video) and global.films.<film>.h.id (international,
// for the "other languages" link when it exists). Needs the site CSP to allow frame-src https://www.youtube-nocookie.com (vercel.json).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..'), film = process.argv[2];
if (!film) { console.error('usage: node motion/films/site-yt.mjs <film>'); process.exit(1); }
const J = p => JSON.parse(readFileSync(p, 'utf8'));
const R = J(join(HERE, film, 'review.json')), S = R.site || {}, slug = S.slug || R.site_slug, Y = J(join(HERE, film, 'youtube.json')).h;
const U = J(join(ROOT, 'motion', 'youtube', 'uploaded.json')), id = (U[film] || {}).h?.id, intl = U.global?.films?.[film]?.h?.id;
if (!slug || !id) { console.error('need review.json site.slug and uploaded.json ' + film + '.h.id'); process.exit(1); }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const desc = Y.description.split('\n');
const chapters = desc.map(l => l.match(/^(\d+):(\d\d)\s+(.+)$/)).filter(Boolean).map(m => [+m[1] * 60 + +m[2], `${m[1]}:${m[2]}`, m[3]]);
const read = desc.map(l => l.match(/^(\S.*?\d+(?::\d+(?:–\d+)?)?)\s+(https:\/\/bible\.bskorea\.or\.kr\/\S+)$/)).filter(Boolean).map(m => [m[1], m[2]]);
const legal = desc.find(l => l.startsWith('성경 인용:')) || '';
const base = `https://one-scroll-bible.com/film/${slug}/`, D = join(ROOT, 'film', slug); mkdirSync(D, { recursive: true });
copyFileSync(join(ROOT, 'motion', Y.thumbnail), join(D, 'poster-h.jpg')); copyFileSync(join(ROOT, 'motion', Y.thumbnail), join(D, 'card.jpg'));
const len = S.len || '', [mm, ss] = len.split(':').map(Number), iso = len ? `PT${mm}M${ss}S` : undefined;
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebPage', '@id': base + '#page', url: base, name: Y.title, inLanguage: 'ko', isPartOf: { '@id': 'https://one-scroll-bible.com/#website' } },
  { '@type': 'VideoObject', name: Y.title, description: S.sub || desc[0], thumbnailUrl: base + 'card.jpg', uploadDate: S.date, duration: iso,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`, contentUrl: `https://www.youtube.com/watch?v=${id}`, inLanguage: 'ko',
    hasPart: chapters.map(([t, , n], i) => ({ '@type': 'Clip', name: n, startOffset: t, endOffset: (chapters[i + 1] || [S.secs || t + 60])[0], url: `https://www.youtube.com/watch?v=${id}&t=${t}s` })) }] };
const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<meta name="color-scheme" content="dark">
<title>${esc(S.title || Y.title)} · 한눈에 보는 성경 이야기</title>
<meta name="description" content="${esc(S.sub || desc[0])}">
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${base}" />
<link rel="manifest" href="/manifest.webmanifest" />
<link rel="icon" href="/icon-192.png" />
<link rel="apple-touch-icon" href="/icon-192.png" />
<meta property="og:type" content="video.other" />
<meta property="og:site_name" content="한눈에 보는 성경 이야기" />
<meta property="og:url" content="${base}" />
<meta property="og:title" content="${esc(Y.title)}" />
<meta property="og:description" content="${esc(S.sub || desc[0])}" />
<meta property="og:image" content="${base}card.jpg" />
<meta property="og:locale" content="ko_KR" />
<meta name="twitter:card" content="summary_large_image" />
<script type="application/ld+json">
${JSON.stringify(ld)}
</script>
<link rel="stylesheet" href="/film/film.css">
<style>
  .stage.yt{aspect-ratio:16/9;width:100%}
  .stage.yt iframe{width:100%;height:100%;pointer-events:auto;visibility:visible;transform:none}
  .read{margin:28px 0 0;padding:18px 18px 8px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
  .read h2{font-family:var(--serif);font-size:1.125rem;margin:0 0 10px}
  .read ol{margin:0;padding-left:1.3em;line-height:1.9}
  .read a{color:var(--ink)}
  .more{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 0}
  .more a{font-size:.8125rem;color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:7px 12px;background:var(--card)}
</style>
<!-- Google Analytics (GA4) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JTXXC8TYVX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-JTXXC8TYVX', { page_type: 'film', film: '${slug}' });
</script>
<!-- Microsoft Clarity (heatmaps · session insight) -->
<script>
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "xg81fzqlqa");
</script>
</head>
<body>
<main>
  <div class="top"><span class="dot"></span><a class="brand" href="/" id="home">한눈에 보는 성경 이야기</a><a class="lib" href="/film/" id="library">· 영상</a></div>
  <header class="hero">
  <div class="kicker">${esc(S.kicker || (len ? len.split(':')[0] + '분 · 해설과 함께' : '해설과 함께'))}</div>
  <h1><span class="em">${esc(S.h1 || Y.title)}</span></h1>
  <p class="sub">${esc(S.sub || desc[0])}</p>
  </header>

  <div class="stage yt" id="stage">
    <img class="poster" id="poster" src="poster-h.jpg" alt="${esc(Y.title)} — 영상">
    <button class="big" id="big" type="button" aria-label="재생"><span>▶</span></button>
  </div>

  <ol class="chapters" id="chapters">
${chapters.map(([t, ts, n]) => `    <li><button type="button" data-t="${t}"><b>${ts}</b>${esc(n)}</button></li>`).join('\n')}
  </ol>

  <section class="read" aria-labelledby="readH">
    <h2 id="readH">📖 이 이야기를 성경에서 직접 읽어 보세요</h2>
    <ol>
${read.map(([r, u]) => `      <li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(r)}</a></li>`).join('\n')}
    </ol>
  </section>
  <div class="more"><a href="https://www.youtube.com/watch?v=${id}" rel="noopener" target="_blank" id="toYt">유튜브에서 보기</a>${intl ? `<a href="https://www.youtube.com/watch?v=${intl}" rel="noopener" target="_blank" id="toIntl">English · 다른 언어 자막</a>` : ''}<a href="/?lang=ko" id="toStory">성경 전체 이야기 글로 읽기</a><a href="/film/story/">14분 영상: 창조에서 새 하늘과 새 땅까지</a></div>

  <footer>
    ${esc(legal.replace(/^성경 인용:\s*/, '성경 인용: '))}
  </footer>
</main>
<script>
(function () {
  var ID = '${id}', stage = document.getElementById('stage'), started = false;
  // youtube-nocookie, loaded only on tap (the page stays light; nothing from YouTube before the viewer asks)
  function play(t) {
    var f = stage.querySelector('iframe') || document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + ID + '?autoplay=1&rel=0&playsinline=1&cc_load_policy=0&hl=ko' + (t ? '&start=' + t : '');
    f.title = '영상'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    if (!f.parentNode) { stage.innerHTML = ''; stage.appendChild(f); }
    if (window.gtag) gtag('event', started ? 'film_chapter' : 'film_play', { film: '${slug}', start_scene: t || 0, site_language: 'ko' });
    started = true;
  }
  document.getElementById('big').addEventListener('click', function () { play(0); });
  document.getElementById('chapters').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-t]'); if (!b) return; play(+b.dataset.t); stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  document.querySelectorAll('.more a, .read a').forEach(function (a) { a.addEventListener('click', function () {
    if (window.gtag) gtag('event', 'outbound_click', { host: a.hostname, url: a.href, site_language: 'ko', page_type: 'film' }); }); });
})();
</script>
</body>
</html>
`;
writeFileSync(join(D, 'index.html'), html);
// films.json keeps one film per line, written by hand — only this film's line is replaced / put first (no re-serialising the others)
const FJ = join(ROOT, 'film', 'films.json'), raw = readFileSync(FJ, 'utf8').split('\n').filter(l => !l.includes(`"id": "${slug}"`) && !l.includes(`"id":"${slug}"`));
const entry = { id: slug, path: `/film/${slug}/`, title: S.title || Y.title, sub: S.sub || desc[0], len, date: S.date, card: `/film/${slug}/card.jpg`, youtube: id, llms: S.llms };
const line = ' ' + JSON.stringify(entry).replace(/","/g, '", "').replace(/":"/g, '": "').replace(/":\{/g, '": {').replace(/",\{/g, '", {') + ',';
raw.splice(raw.indexOf('[') + 1, 0, line); writeFileSync(FJ, raw.join('\n')); J(FJ);   // parse back = still valid JSON
console.log(`→ film/${slug}/index.html · ${chapters.length} chapters · ${read.length} readings · films.json${intl ? ' · intl ' + intl : ' · (no international id yet — re-run after the upload)'}`);
