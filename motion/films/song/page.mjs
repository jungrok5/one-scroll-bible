// 노래 페이지 — 사이트 /songs/<slug>/ (관리자 2026-12-17 #37: 「교회 배포보다 '알아서 쓰라'는 것 — AI로 만든 악보라 틀릴 수 있다고 안내,
//   이용 문구는 저작권만 밝히고 어디서든 자유롭게, PPT는 필요 없고 연주에 필요한 자료·따라 부를 악보·MR 받기」)
//   node motion/films/song/page.mjs <film>[:<곡>]            → 초안: motion/out/site-draft/songs/… (git에 안 들어감, 배포 안 됨)
//   node motion/films/song/page.mjs <film>[:<곡>] --publish  → 사이트 폴더 songs/… (main에 올라가면 배포 — 관리자 OK 뒤에만)
// 재료: song.json page{slug,status,lead,licence} · theme-song.json(bpm·key·sections·mixes.mr_full) · mv-lyrics.json(가사 시각) ·
//   score/*.pdf·*-p1.png(score/make.mjs) · uploaded.json(영상 id) · hubOf(본편 또는 14분 영상)
// 사이트 CSP는 frame-src·외부 img가 막혀 있다(vercel.json) → 유튜브는 퍼오지 않고 우리 썸네일 + 링크, 소리는 우리 mp3(<audio>).
import { existsSync, mkdirSync, copyFileSync, readdirSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, MOTION, OUT, J, song, songsOf, hubOf } from './lib.mjs';

const [ref, ...flags] = process.argv.slice(2);
const PUBLISH = flags.includes('--publish');
const C = song(ref), S = C.S, P = S.page;
if (!P?.slug) { console.error(`song.json page.slug 없음 — 예: "page": {"slug": "binson", "status": "draft"}`); process.exit(1); }
const T = J(C.path('theme-song.json')) || {}, SH = J(C.path('score/sheet.json')) || {};
const SITE = PUBLISH ? ROOT : join(OUT, 'site-draft'), DIR = join(SITE, 'songs', P.slug);
const DRAFT = !PUBLISH || P.status !== 'public';
mkdirSync(DIR, { recursive: true });

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mb = f => (statSync(f).size / 1048576).toFixed(1) + 'MB';
const mmss = s => `${Math.floor(s / 60)}분 ${String(Math.round(s % 60)).padStart(2, '0')}초`;
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
const jpg = (src, out, w) => sh('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', `scale=${w}:-2`, '-q:v', '4', out]);
// 다른 가지에만 있는 그림(본편 썸네일 등)은 git에서 꺼낸다
function fileOrGit(rel) {
  const f = join(MOTION, rel); if (existsSync(f)) return f;
  const p = `motion/${rel}`, h = sh('git', ['-C', ROOT, 'log', '--all', '-1', '--format=%H', '--', p]).toString().trim(); if (!h) return null;
  const tmp = join(OUT, 'site-draft', '.tmp', rel.replace(/[\\/]/g, '_')); mkdirSync(dirname(tmp), { recursive: true });
  writeFileSync(tmp, sh('git', ['-C', ROOT, 'show', `${h}:${p}`])); return tmp;
}

// ── 내려받을 것: 악보 PDF(멜로디·코드 / 기타 코드) + MR
const SC = C.path('score'), files = existsSync(SC) ? readdirSync(SC) : [];
const pages = f => (readFileSync(f, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const shape = (k, capo) => { const n = NOTES.indexOf(String(k || '').split(' ')[0]); return n < 0 ? '' : NOTES[(n - capo + 12) % 12]; };   // 카포 끼운 뒤 손 모양(B, 카포 4 → G)
const scores = [];
for (const f of files.filter(f => f.endsWith('.pdf'))) {
  const src = join(SC, f), base = f.slice(0, -4);
  const melody = /멜로디/.test(f), m = base.match(/원조-([A-G][#b]?m?)|카포(\d+)/);
  const kind = melody ? 'melody' : 'guitar', tag = melody ? `key-${(m?.[1] || '').replace('#', 's')}` : `capo${m?.[2] || 0}`;
  const out = `${P.slug}-${kind}-${tag}.pdf`; copyFileSync(src, join(DIR, out));
  const prev = join(SC, base + '-p1.png'), img = `${P.slug}-${kind}-p1.jpg`;
  if (existsSync(prev)) jpg(prev, join(DIR, img), 640);
  scores.push({ kind, out, img: existsSync(prev) ? img : null, n: pages(src), size: mb(src),
    name: melody ? '멜로디·코드 악보' : '기타 코드 악보',
    what: melody ? `원래 조 ${(m?.[1] || '').replace('#', '♯')} · 멜로디·코드·가사 · 노래·건반·반주용` : `카포 ${m?.[2]} · ${shape(T.key, +m?.[2] || 0)} 코드 모양으로 · 코드·가사 · 기타 치며 부르기용` });
}
scores.sort((a, b) => a.kind === 'melody' ? -1 : 1);
const mrSrc = T.mixes?.mr_full?.file ? C.path(T.mixes.mr_full.file) : null, mr = mrSrc && existsSync(mrSrc) ? { out: `${P.slug}-mr.mp3`, size: mb(mrSrc) } : null;
if (mr) copyFileSync(mrSrc, join(DIR, mr.out));

// ── 가사: 구간별(악기만인 구간은 뺌), 앞뒤 같은 이름(1절+프리)은 한 덩이
const label = n => /^verse(\d)/.test(n) ? `${n.match(/\d/)[0]}절` : /^pre(\d)/.test(n) ? `${n.match(/\d/)[0]}절` : n === 'final_chorus' ? '마지막 후렴' : /^chorus/.test(n) ? '후렴' : n === 'bridge' ? '브리지' : null;
const blocks = [];
for (const s of T.sections || []) {
  const L = label(s.name); if (!L) continue;
  const at = l => l.s ?? l.a + 0.4;   // a = 한 박 먼저 뜨는 화면 시각, s = 실제로 부르기 시작
  const lines = (C.timing || []).filter(l => at(l) >= s.start - 1.2 && at(l) < s.end).map(l => l.text);
  if (!lines.length) continue;
  const last = blocks.at(-1); if (last && last.L === L) last.lines.push(...lines); else blocks.push({ L, lines });
}

// ── 영상(우리 썸네일 → 유튜브 링크)
const up = k => C.up.find(x => x.key === k && [x.status, x.privacy].includes('public'));
const H = hubOf(C.film, S.film_title), U = J(join(MOTION, 'youtube/uploaded.json')) || {};
const thumbsOf = { single: 'A-boat', guitar: 'G-dusk', loop60: 'L-boat-1h' };
const vids = [];
const addVid = (id, title, sub, img) => { if (!id) return; let im = null;
  if (img) { const f = img.includes('/') ? fileOrGit(img) : C.path(`thumbs/${img}.jpg`); if (f && existsSync(f)) { im = `v-${id}.jpg`; jpg(f, join(DIR, im), 480); } }
  vids.push({ id, title, sub, img: im }); };
addVid(up('single')?.id, '원곡 — 가사 영상', `${mmss(S.duration || 203)} · 악보와 같은 조`, thumbsOf.single);
addVid(up('guitar')?.id, '기타 버전', '통기타 한 대와 목소리', thumbsOf.guitar);
addVid(up('loop60')?.id, '1시간 반복 듣기', '연습·기도할 때 틀어 두기', thumbsOf.loop60);
if (H.kind === 'film') addVid(H.id, `이 노래가 나온 영상`, `「${U[C.film]?.h?.title || S.film_title}」`, U[C.film]?.h?.thumbnail);
else addVid(H.id, '성경 전체 이야기, 14분 영상', '한눈에 보는 성경 이야기', null);

// ── 글
const title = S.title || C.lyrics?.song, key = (T.key || '').replace(' major', '').replace(' minor', 'm').replace('#', '♯');
const lead = P.lead || '';
const licence = P.licence || SH.licence || '';
const url = `https://one-scroll-bible.com/songs/${P.slug}/`;
const card = s => `<a class="dl" href="${s.out}" download data-file="${s.kind}">
      ${s.img ? `<img src="${s.img}" alt="${esc(s.name)} 첫 장" loading="lazy" width="640" height="905">` : ''}
      <span class="dl-t">${esc(s.name)} <em>PDF · ${s.n}쪽 · ${s.size}</em></span>
      <span class="dl-s">${esc(s.what)}</span>
      <span class="dl-b">↓ 내려받기</span></a>`;
const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0e1118">
<meta name="color-scheme" content="dark light">
<title>${esc(title)} — 악보·MR | 「${esc(S.film_title)}」 주제곡</title>
<meta name="description" content="「${esc(S.film_title)}」 주제곡 「${esc(title)}」의 멜로디·코드 악보, 기타 코드 악보(PDF)와 MR을 무료로 내려받으세요. 어디서든 자유롭게 쓰셔도 됩니다.">
${DRAFT ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">'}
<link rel="canonical" href="${url}">
<link rel="icon" href="/icon-192.png">
<meta property="og:type" content="music.song">
<meta property="og:site_name" content="한눈에 보는 성경 이야기">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)} — 악보·MR">
<meta property="og:description" content="「${esc(S.film_title)}」 주제곡 · 멜로디·코드 악보 · 기타 코드 악보 · MR — 무료">
${vids[0]?.img ? `<meta property="og:image" content="${url}${vids[0].img}">` : ''}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'MusicComposition', name: title, inLanguage: 'ko', url,
  lyricist: { '@type': 'Organization', name: '한눈에 보는 성경 이야기' }, musicalKey: T.key, isPartOf: { '@type': 'CreativeWork', name: S.film_title },
  lyrics: { '@type': 'CreativeWork', text: blocks.map(b => b.lines.join('\n')).join('\n\n') } })}</script>
${DRAFT ? '' : `<script async src="https://www.googletagmanager.com/gtag/js?id=G-JTXXC8TYVX"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-JTXXC8TYVX',{page_type:'song'});</script>`}
<style>
  :root{--bg:#0e1118;--bg2:#141925;--ink:#f4efe6;--muted:#9aa3b2;--line:rgba(255,255,255,.12);--card:rgba(255,255,255,.045);--accent:#e9b949;--warn:#e0795f;
    --serif:"Nanum Myeongjo",Georgia,serif;--sans:-apple-system,BlinkMacSystemFont,"Segoe UI","Apple SD Gothic Neo","Noto Sans KR",Roboto,sans-serif;color-scheme:dark}
  :root.sepia{--bg:#efe6d3;--bg2:#e7dcc4;--ink:#2b2519;--muted:#7a6f5a;--line:rgba(0,0,0,.14);--card:rgba(0,0,0,.035);--accent:#b07d23;--warn:#b65b4a;color-scheme:light}
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html{background:var(--bg)}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);line-height:1.75;-webkit-font-smoothing:antialiased}
  a{color:var(--accent)}
  .wrap{max-width:860px;margin:0 auto;padding:0 20px}
  h1,h2{font-family:var(--serif);font-weight:700;letter-spacing:-.01em;line-height:1.25;margin:0}
  h2{font-size:1.35rem;margin:0 0 .7em}
  #topbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;gap:8px;padding:11px 16px;font-size:.8125rem;color:var(--muted);
    background:linear-gradient(180deg,var(--bg) 70%,transparent);backdrop-filter:blur(6px)}
  #topbar .dot{width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 12px var(--accent)}
  #topbar a{color:var(--ink);text-decoration:none;font-weight:700}
  #topbar .sp{flex:1}
  .iconbtn{cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:5px 11px;font:inherit}
  .draft{background:var(--warn);color:#fff;text-align:center;font-size:.8rem;padding:6px 12px}
  header{padding:28px 0 8px}
  .kicker{font-size:.78rem;letter-spacing:.12em;color:var(--accent);font-weight:700;margin-bottom:.5em}
  h1{font-size:clamp(2rem,7vw,3rem)}
  .meta{color:var(--muted);font-size:.9rem;margin:.5em 0 0}
  .lead{color:var(--muted);margin:1em 0 0;max-width:640px}
  section{padding:26px 0;border-top:1px solid var(--line)}
  header+section{border-top:0}
  .note{border:1px solid var(--line);border-left:3px solid var(--accent);background:var(--card);border-radius:10px;padding:14px 16px;font-size:.93rem}
  .note b{color:var(--accent)}
  .note p{margin:.2em 0}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
  .dl{display:flex;flex-direction:column;gap:4px;text-decoration:none;color:var(--ink);border:1px solid var(--line);background:var(--card);border-radius:12px;padding:12px;transition:border-color .2s}
  .dl:hover{border-color:var(--accent)}
  .dl img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;object-position:top;border-radius:6px;background:#fff;margin-bottom:6px}
  .dl-t{font-weight:700}
  .dl-t em{font-style:normal;font-weight:400;color:var(--muted);font-size:.82rem;margin-left:4px}
  .dl-s{color:var(--muted);font-size:.86rem;line-height:1.5}
  .dl-b{margin-top:auto;padding-top:8px;color:var(--accent);font-weight:700;font-size:.9rem}
  .mr{display:flex;flex-direction:column;gap:8px}
  .mr audio{width:100%;margin:4px 0}
  .vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px 12px}
  .vid{text-decoration:none;color:var(--ink);font-size:.9rem;line-height:1.45}
  .vid img,.vid .ph{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:8px;display:block;margin-bottom:6px;background:var(--bg2)}
  .vid b{display:block}
  .vid span{color:var(--muted);font-size:.82rem}
  .lyrics{columns:2 260px;column-gap:40px}
  .blk{break-inside:avoid;margin:0 0 1.3em}
  .blk h3{font-size:.8rem;color:var(--accent);margin:0 0 .2em;font-weight:700}
  .blk p{margin:0;font-family:var(--serif);font-size:1.05rem;line-height:1.9}
  .use p{margin:.3em 0;font-size:.93rem}
  .use .sub{color:var(--muted);font-size:.85rem}
  footer{border-top:1px solid var(--line);padding:22px 0 40px;color:var(--muted);font-size:.82rem}
  footer a{color:var(--muted)}
</style>
</head>
<body>
${DRAFT ? `<div class="draft">초안 — 아직 공개 전 페이지입니다 (검색에 안 잡히게 막아 둠)</div>` : ''}
<div id="topbar"><span class="dot"></span><a href="/">한눈에 보는 성경 이야기</a><span class="sp"></span><button class="iconbtn" id="themeBtn" title="테마 전환">🌗</button></div>
<main class="wrap">
<header>
  <div class="kicker">「${esc(S.film_title)}」 주제곡 · 악보와 MR</div>
  <h1>${esc(title)}</h1>
  <p class="meta">원래 조 ${esc(key)} · ♩=${T.bpm || '—'} · ${mmss(S.duration || 203)}</p>
  ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
</header>

<section>
  <div class="note">
    <p><b>AI로 만든 노래와 악보입니다.</b> 곡은 AI(Suno)로 만들었고, 악보는 원곡 소리를 듣고 자동으로 받아 적었습니다.</p>
    <p>그래서 <b>틀린 음·박자·코드가 있을 수 있어요.</b> 원곡 영상을 들으며 맞춰 보시고, 부르기 편하게 고쳐 쓰셔도 됩니다.</p>
  </div>
</section>

<section>
  <h2>악보 내려받기</h2>
  <div class="grid">
    ${scores.map(card).join('\n    ')}
  </div>
</section>

${mr ? `<section>
  <h2>MR (반주만)</h2>
  <div class="dl mr">
    <span class="dl-t">「${esc(title)}」 MR <em>mp3 · ${mmss(S.duration || 203)} · ${mr.size}</em></span>
    <span class="dl-s">원곡에서 목소리만 뺀 반주입니다. 원래 조 ${esc(key)}, 원곡과 같은 길이.</span>
    <audio controls preload="none" src="${mr.out}"></audio>
    <a class="dl-b" href="${mr.out}" download data-file="mr">↓ 내려받기</a>
  </div>
</section>` : ''}

<section>
  <h2>들으며 연습하기</h2>
  <div class="vids">
    ${vids.map(v => `<a class="vid" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${v.img ? `<img src="${v.img}" alt="" loading="lazy" width="480" height="270">` : '<div class="ph"></div>'}<b>${esc(v.title)}</b><span>${esc(v.sub)}</span></a>`).join('\n    ')}
  </div>
</section>

<section>
  <h2>가사</h2>
  <div class="lyrics">
    ${blocks.map(b => `<div class="blk"><h3>${b.L}</h3><p>${b.lines.map(esc).join('<br>')}</p></div>`).join('\n    ')}
  </div>
</section>

<section class="use">
  <h2>이용 안내</h2>
  <p>${esc(licence)}</p>
  ${SH.credit ? `<p class="sub">${esc(SH.credit.replace(' · 채보 초안', ' · 악보 자동 채보'))}</p>` : ''}
</section>
</main>
<footer><div class="wrap"><a href="/">한눈에 보는 성경 이야기</a> · <a href="/film/">영상</a></div></footer>
<script>
if(localStorage.getItem('bibleTheme')==='sepia')document.documentElement.classList.add('sepia');
document.getElementById('themeBtn').onclick=()=>{const r=document.documentElement;r.classList.toggle('sepia');localStorage.setItem('bibleTheme',r.classList.contains('sepia')?'sepia':'dark')};
document.querySelectorAll('[data-file]').forEach(a=>a.addEventListener('click',()=>{if(window.gtag)gtag('event','song_download',{site_language:'ko',page_type:'song',song:${JSON.stringify(P.slug)},file:a.dataset.file})}));
document.querySelectorAll('a.vid').forEach(a=>a.addEventListener('click',()=>{if(window.gtag)gtag('event','outbound_click',{site_language:'ko',page_type:'song',host:'youtube.com',url:a.href})}));
</script>
</body>
</html>
`;
writeFileSync(join(DIR, 'index.html'), html);

// /songs/ 목록 — 페이지가 있는 노래 전부
const all = [];
for (const film of readdirSync(join(MOTION, 'films'))) for (const s of songsOf(film)) {
  const X = J(join(s.dir, 'song.json')); if (X?.page?.slug && (DRAFT || X.page.status === 'public')) all.push({ slug: X.page.slug, title: X.title, film: X.film_title });
}
writeFileSync(join(SITE, 'songs', 'index.html'), `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>노래 — 악보·MR | 한눈에 보는 성경 이야기</title>${DRAFT ? '<meta name="robots" content="noindex, nofollow">' : ''}
<link rel="icon" href="/icon-192.png">
<style>body{margin:0;background:#0e1118;color:#f4efe6;font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;line-height:1.7}
.wrap{max-width:720px;margin:0 auto;padding:40px 20px}h1{font-family:"Nanum Myeongjo",Georgia,serif}a{color:#e9b949}li{margin:.5em 0}span{color:#9aa3b2;font-size:.9em}</style></head>
<body><div class="wrap"><h1>노래 — 악보·MR</h1><p><span>영상 주제곡의 악보와 MR을 무료로 내려받으세요.</span></p><ul>
${all.map(s => `<li><a href="/songs/${s.slug}/">${esc(s.title)}</a> <span>「${esc(s.film)}」 주제곡</span></li>`).join('\n')}
</ul><p><a href="/">← 한눈에 보는 성경 이야기</a></p></div></body></html>
`);
console.log(`${PUBLISH ? '사이트' : '초안'} → ${DIR}`);
console.log(`  악보 ${scores.map(s => `${s.out}(${s.n}쪽)`).join(' · ')} · MR ${mr ? mr.out : '없음'} · 영상 ${vids.length} · 가사 ${blocks.length}덩이 ${blocks.reduce((n, b) => n + b.lines.length, 0)}줄`);
