// 언어별 정적 페이지 + 본문 프리렌더 + 구조화데이터(JSON-LD) + OG 이미지 + hreflang + sitemap + llms.txt 생성기
// 사용법: node tools/build-pages.mjs   (rsvg-convert 필요; 없으면 이미지 단계만 건너뜀)
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import { bake as subBake, generate as subGenerate, subpageUrls as subUrls, langsFor as subLangsFor } from './build-subpages.mjs';

const ORIGIN = 'https://one-scroll-bible.com';
const root = process.cwd();

// 언어 메타 — 단일 출처는 index.html 의 LANGS (코드·native·en·locale·dir).
// build-pages 는 자체 목록을 두지 않고 거기서 파싱한다(중복·머지충돌 제거). dir 기본 ltr.
function parseLangs(){
  const html = fs.readFileSync(`${root}/index.html`, 'utf8');
  const blk = html.slice(html.indexOf('const LANGS=['), html.indexOf('];', html.indexOf('const LANGS=[')));
  const out = [];
  // brace-safe entry match: after code, consume either whole single-quoted strings (which may
  // contain a literal '}') or any non-'}' non-quote char — so a '}' inside native/en can't truncate.
  for (const m of blk.matchAll(/\{code:'(?:[^'\\]|\\.)*'(?:'(?:[^'\\]|\\.)*'|[^}'])*\}/g)) {
    const e = m[0];
    const f = (k, d) => { const r = e.match(new RegExp(k + ":'((?:[^'\\\\]|\\\\.)*)'")); return r ? r[1].replace(/\\'/g, "'") : d; };
    out.push({ code: f('code'), native: f('native', ''), en: f('en', ''), dir: f('dir', 'ltr'), locale: f('locale', '') });
  }
  // fail loudly if any entry was dropped/garbled (reordered fields, parse miss) rather than silently shipping fewer langs
  const declared = (blk.match(/\bcode:'/g) || []).length; // count code fields anywhere → catches reordered/garbled entries the {code:'-anchored matcher would skip
  if (!out.length || out.length !== declared) throw new Error(`build-pages: LANGS 파싱 불일치 — 선언 ${declared} ≠ 파싱 ${out.length} (index.html LANGS 형식 확인: {code:'..',native:'..',en:'..',locale:'..'[,dir:'rtl']})`);
  return out;
}
const LANGS = parseLangs();
// 영상(/film/) 버튼이 있는 언어와 글자 — 단일 출처는 index.html 의 FILM_CTA ({code:'버튼 글자'}).
const FILM_CTA = (() => { const h = fs.readFileSync(`${root}/index.html`, 'utf8'), m = h.match(/const FILM_CTA=(\{[^;]*\});/);
  if (!m) throw new Error('build-pages: index.html 에 FILM_CTA 가 없음'); return Function('return ' + m[1])(); })();
// 유튜브에 공개된 언어별 영상 id(index.html 의 FILM_YT) — 있으면 버튼이 유튜브로, 없으면 /film/?lang=
const FILM_YT = (() => { const m = fs.readFileSync(`${root}/index.html`, 'utf8').match(/const FILM_YT=(\{[^;]*\});/); return m ? JSON.parse(m[1]) : {}; })();
// /film/ 페이지들(sitemap) — 목록 + film/films.json 의 영상마다 하나 (2026-10-31 영상별 주소로 개편)
const FILMS = JSON.parse(fs.readFileSync(`${root}/film/films.json`, 'utf8'));
const FILM_PAGES = ['film/index.html', ...FILMS.map(f => f.path.replace(/^\//, '') + 'index.html')];

// 한국어(루트) 메타는 직접 지정, 나머지는 i18n 팩에서 로드
const KO = {
  brand:'한눈에 보는 성경 이야기',
  docTitle:'한눈에 보는 성경 이야기 · 창조에서 교회까지',
  kicker:'창조에서 교회까지',
  desc:'성경 이야기를 처음부터 끝까지 한눈에. 창조부터 예수님, 교회와 다시 오심까지 66권의 큰 줄거리를 스크롤 한 번으로 만나고, 영접 기도까지 이어집니다.',
  keywords:'성경 요약, 성경 한눈에, 성경 줄거리, 성경 통독, 성경 전체 흐름, 성경 개요, 복음, 복음 제시, 구속사, 창조 타락 구속 회복, 예수님, 예수님은 누구인가, 구원의 길, 영접 기도, 기독교 입문, 성경 입문, 성경 공부',
};
// English 팩은 index.html에 인라인 → 직접 지정
const EN = {
  brand:'Bible in One Scroll',
  docTitle:'Bible in One Scroll · From Creation to the Church',
  kicker:'From Creation to the Church',
  desc:'In a single scroll, discover the Bible’s big story — and why Jesus came.',
  keywords:'Bible summary, whole Bible overview, Bible storyline, Bible in one scroll, gospel, gospel message, redemptive history, creation fall redemption restoration, who is Jesus, how to be saved, plan of salvation, Bible for beginners, Bible study, Christianity basics',
};

const FONT_TITLE = {
  'ko':'NanumMyeongjo, serif',
  'ja':'Noto Serif CJK JP, serif',
  'zh-Hans':'Noto Serif CJK SC, serif',
  'zh-Hant':'Noto Serif CJK TC, serif',
  'ar':'Noto Naskh Arabic, serif',
  'hi':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'lmn':'Noto Serif Telugu, serif',
  'sdh':'Noto Naskh Arabic, serif',
  'kru':'Noto Serif Bengali, serif',
  'nod':'Noto Serif Thai, serif',
  'aeb':'Noto Naskh Arabic, serif',
  'arq':'Noto Naskh Arabic, serif',
  'apd':'Noto Naskh Arabic, serif',
  'yi':'Noto Serif Hebrew, serif',
  'sa':'Noto Serif Devanagari, serif',
  'prs':'Noto Naskh Arabic, serif',
  'azb':'Noto Naskh Arabic, serif',
  'ctg':'Noto Serif Bengali, Noto Sans Bengali, serif',
  'bho':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'mag':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'bo':'Noto Serif Tibetan, Noto Sans Tibetan, serif',
  'ug':'Noto Naskh Arabic, serif',
  'he':'Noto Serif Hebrew, serif',
  'ka':'Noto Serif Georgian, serif',
  'hy':'Noto Serif Armenian, serif',
  'as':'Noto Serif Bengali, serif',
  'ti':'Noto Serif Ethiopic, serif',
  'ckb':'Noto Naskh Arabic, serif',
  'sd':'Noto Naskh Arabic, serif',
  'kn':'Noto Serif Kannada, serif',
  'or':'Noto Sans Oriya, serif',
  'gu':'Noto Serif Gujarati, serif',
  'ml':'Noto Serif Malayalam, serif',
  'am':'Noto Serif Ethiopic, serif',
  'mr':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'te':'Noto Serif Telugu, serif',
  'pa':'Noto Serif Gurmukhi, serif',
  'ta':'Noto Serif Tamil, serif',
  'fa':'Noto Naskh Arabic, serif',
  'bal':'Noto Naskh Arabic, serif',
  'haz':'Noto Naskh Arabic, serif',
  'ary':'Noto Naskh Arabic, serif',
  'dcc':'Noto Naskh Arabic, serif',
  'ks':'Noto Naskh Arabic, serif',
  'pnb':'Noto Naskh Arabic, serif',
  'arz':'Noto Naskh Arabic, serif',
  'skr':'Noto Naskh Arabic, serif',
  'yue':'Noto Serif CJK TC, serif',
  'mai':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'awa':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'raj':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'hne':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'bgc':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'syl':'Noto Serif Bengali, serif',
  'lo':'Noto Serif Lao, serif',
  'si':'Noto Serif Sinhala, serif',
  'bn':'Noto Serif Bengali, serif',
  'ur':'Noto Nastaliq Urdu, serif',
  'km':'Noto Serif Khmer, serif',
  'my':'Noto Serif Myanmar, serif',
  'ne':'Noto Serif Devanagari, Noto Sans Devanagari, serif',
  'th':'Noto Serif Thai, Noto Sans Thai, serif',
};
const FONT_SUB = {
  'ko':'NanumGothic, sans-serif',
  'ja':'Noto Sans CJK JP, sans-serif',
  'zh-Hans':'Noto Sans CJK SC, sans-serif',
  'zh-Hant':'Noto Sans CJK TC, sans-serif',
  'ar':'Noto Sans Arabic, sans-serif',
  'hi':'Noto Sans Devanagari, sans-serif',
  'lmn':'Noto Sans Telugu, sans-serif',
  'sdh':'Noto Sans Arabic, sans-serif',
  'kru':'Noto Sans Bengali, sans-serif',
  'nod':'Noto Sans Thai, sans-serif',
  'aeb':'Noto Sans Arabic, sans-serif',
  'arq':'Noto Sans Arabic, sans-serif',
  'apd':'Noto Sans Arabic, sans-serif',
  'yi':'Noto Sans Hebrew, sans-serif',
  'sa':'Noto Sans Devanagari, sans-serif',
  'prs':'Noto Sans Arabic, sans-serif',
  'azb':'Noto Sans Arabic, sans-serif',
  'ctg':'Noto Sans Bengali, sans-serif',
  'bho':'Noto Sans Devanagari, sans-serif',
  'mag':'Noto Sans Devanagari, sans-serif',
  'bo':'Noto Sans Tibetan, sans-serif',
  'ug':'Noto Sans Arabic, sans-serif',
  'he':'Noto Sans Hebrew, sans-serif',
  'ka':'Noto Sans Georgian, sans-serif',
  'hy':'Noto Sans Armenian, sans-serif',
  'as':'Noto Sans Bengali, sans-serif',
  'ti':'Noto Sans Ethiopic, sans-serif',
  'ckb':'Noto Sans Arabic, sans-serif',
  'sd':'Noto Sans Arabic, sans-serif',
  'kn':'Noto Sans Kannada, sans-serif',
  'or':'Noto Sans Oriya, sans-serif',
  'gu':'Noto Sans Gujarati, sans-serif',
  'ml':'Noto Sans Malayalam, sans-serif',
  'am':'Noto Sans Ethiopic, sans-serif',
  'mr':'Noto Sans Devanagari, sans-serif',
  'te':'Noto Sans Telugu, sans-serif',
  'pa':'Noto Sans Gurmukhi, sans-serif',
  'ta':'Noto Sans Tamil, sans-serif',
  'fa':'Noto Sans Arabic, sans-serif',
  'bal':'Noto Sans Arabic, sans-serif',
  'haz':'Noto Sans Arabic, sans-serif',
  'ary':'Noto Sans Arabic, sans-serif',
  'dcc':'Noto Sans Arabic, sans-serif',
  'ks':'Noto Sans Arabic, sans-serif',
  'pnb':'Noto Sans Arabic, sans-serif',
  'arz':'Noto Sans Arabic, sans-serif',
  'skr':'Noto Sans Arabic, sans-serif',
  'yue':'Noto Sans CJK TC, sans-serif',
  'mai':'Noto Sans Devanagari, sans-serif',
  'awa':'Noto Sans Devanagari, sans-serif',
  'raj':'Noto Sans Devanagari, sans-serif',
  'hne':'Noto Sans Devanagari, sans-serif',
  'bgc':'Noto Sans Devanagari, sans-serif',
  'syl':'Noto Sans Bengali, sans-serif',
  'lo':'Noto Sans Lao, sans-serif',
  'si':'Noto Sans Sinhala, sans-serif',
  'bn':'Noto Sans Bengali, sans-serif',
  'ur':'Noto Naskh Arabic, sans-serif',
  'km':'Noto Sans Khmer, sans-serif',
  'my':'Noto Sans Myanmar, sans-serif',
  'ne':'Noto Sans Devanagari, sans-serif',
  'th':'Noto Sans Thai, sans-serif',
};
const DEFAULT_TITLE='Noto Serif, serif', DEFAULT_SUB='Noto Sans, sans-serif';

// xml() also escapes " — it fills attribute values (meta content="…") as well as text (security review 2026-12-13)
const xml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// JSON placed inside <script>: \u003c keeps a '</script>' in pack text from closing the element (still valid JSON/JS)
const jsonScript = x => JSON.stringify(x).replace(/</g, '\\u003c');
const esc = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// ---- 원본 읽기 + 인라인 데이터(EPOCHS/CORE/EN_PACK) 추출 ----
const srcRaw = fs.readFileSync(`${root}/index.html`, 'utf8');
// index.html 은 템플릿이자 한글 루트 결과물이다. 한글 본문 프리렌더 구간(<!--pre-->…<!--/pre-->)을 항상 비운 채로
// 템플릿으로 써야, 빌드를 여러 번 돌려도 비-ko 페이지들이 한글 본문을 물려받지 않는다(makePage 가 빈 <main>/<div> 를 치환).
const src = srcRaw.replace(/<!--pre-->[\s\S]*?<!--\/pre-->/g, '');
let EPOCHS, CORE, EN_PACK, KO_PACK;
(function extractInlineData(){
  const a = src.indexOf('const EPOCHS=[');
  const b = src.indexOf('function hasLang');
  if (a < 0 || b < 0) throw new Error('build-pages: 인라인 데이터 마커(EPOCHS/hasLang)를 찾지 못함 — index.html 구조 변경 확인');
  const dataSrc = src.slice(a, b)
    .replace("const coreWrap=document.getElementById('core');", '')
    .replace("const main=document.getElementById('epochs');", '');
  ({ EPOCHS, CORE, EN_PACK, KO_PACK } = new Function(dataSrc + '\nreturn {EPOCHS,CORE,EN_PACK,KO_PACK};')());
})();

// ---- 언어 팩 로드 (en=인라인, 13개=JSON) ----
const JSON_PACKS = {};
for (const L of LANGS) {
  if (L.code === 'ko' || L.code === 'en') continue;
  JSON_PACKS[L.code] = JSON.parse(fs.readFileSync(`${root}/i18n/${L.code}.json`, 'utf8'));
}
const packFor = code => code === 'en' ? EN_PACK : JSON_PACKS[code];

const meta = {};
for (const L of LANGS) {
  if (L.code === 'ko') { meta[L.code] = { ...L, ...KO }; continue; }
  if (L.code === 'en') { meta[L.code] = { ...L, ...EN }; continue; }
  const p = JSON_PACKS[L.code];
  meta[L.code] = {
    ...L,
    brand: p.brand,
    docTitle: p.docTitle || p.brand,
    kicker: (p.s && p.s['hero.kicker']) || '',
    desc: (p.share && p.share.text) || p.docTitle || p.brand,
  };
}

// ---- 검색 결과용 설명(meta description): 공유 문장 + 13개 시대 제목 ----
// 공유 문장 하나(한 줄)는 검색엔진 권장 길이(150~160자)의 절반이라 Bing 이 "설명이 너무 짧음"으로 표시했다.
// 새 번역 문장을 만들지 않고(번역 품질 게이트), 이미 번역·검수되어 본문에 보이는 시대 제목을 차례로 덧붙여
// 160자 안에서 채운다 — 화면에 있는 말만 쓰고, 이 페이지가 무엇을 다루는지(창조→재림의 순서)를 그대로 보여 준다.
// 공유 카드(og/twitter:description)는 짧은 문장 그대로 둔다.
function metaDesc(base, pack){
  const titles = ((pack && pack.epochs) || []).map(e => e && cleanText(e.title || '')).filter(Boolean);
  base = cleanText(base || '');
  if (!titles.length || [...base].length >= 140) return base;
  const len = t => [...t].length;
  let out = base + ' ' + titles[0], i = 1;
  for (; i < titles.length && len(out + ' · ' + titles[i]) <= 158; i++) out += ' · ' + titles[i];
  return i < titles.length ? out + ' …' : out;
}

// ---- DOM 헬퍼(의존성 없이 균형 태그 기반 innerHTML 치환/추출) ----
function findClose(html, openEnd, tag){
  const re = new RegExp('<'+tag+'\\b|</'+tag+'>','g');
  re.lastIndex = openEnd + 1;
  let depth = 1, m;
  while ((m = re.exec(html))) {
    if (m[0][1] === '/') { depth--; if (depth === 0) return m.index; }
    else depth++;
  }
  return -1;
}
function nodeAt(html, key){
  const mk = html.indexOf('data-i18n="'+key+'"');
  if (mk < 0) return null;
  const ts = html.lastIndexOf('<', mk);
  const tag = (html.slice(ts+1).match(/^[a-zA-Z0-9]+/) || [''])[0];
  if (!tag) return null;
  const openEnd = html.indexOf('>', mk);
  if (openEnd < 0) return null;
  const close = findClose(html, openEnd, tag);
  if (close < 0) return null;
  return { openEnd, close };
}
function setInner(html, key, inner){
  const n = nodeAt(html, key);
  if (!n) return html;
  return html.slice(0, n.openEnd+1) + inner + html.slice(n.close);
}
function getInner(html, key){
  const n = nodeAt(html, key);
  return n ? html.slice(n.openEnd+1, n.close) : '';
}

// ---- OBS 모드(성경 번역본 없는 언어: Open Bible Stories 콘텐츠) ----
// index.html 의 EP_OBS 와 동일해야 함(13시대 ↔ 대표 OBS 스토리).
const EP_OBS = [1,2,4,12,16,17,18,20,20,21,23,43,50];
const obsRepoOf = pack => (pack && typeof pack.yv === 'string' && pack.yv.indexOf('obs:') === 0) ? pack.yv.slice(4) : null;
const obsUrl = (repo, story) => `https://door43.org/u/${repo}/master/${('0'+story).slice(-2)}.html`;

// ---- 본문 프리렌더 (런타임 renderEpochs/renderCore와 동일 구조) ----
function epochsHtml(pack){
  const u = pack.ui, ver = u.version ? (' '+u.version) : '';
  const repo = obsRepoOf(pack);
  return pack.epochs.map((e,i)=>{
    const v = EPOCHS[i], mis = pack.mis[i];
    const misHtml = mis ? `<div class="myth"><div class="m-row"><span class="m-tag wrong">${u.mythWrong}</span><p>${mis.w}</p></div><div class="m-row"><span class="m-tag right">${u.mythRight}</span><p>${mis.t}</p></div></div>` : '';
    const cite = e.cite ? (repo ? `<a class="vlink" href="${obsUrl(repo,EP_OBS[i])}" target="_blank" rel="noopener">${e.cite}</a>` : e.cite+ver) : '';
    return `<section class="epoch" id="s${i+1}" data-sc="${i+1}" data-title="${esc(e.title)}" data-label="${esc(e.title)}" style="--c1:${v.c1};--c2:${v.c2}"><div class="glow"></div><div class="wrap"><div class="ep-inner"><div class="txt"><div class="ep-icon">${v.emoji}</div><div class="badge"><span class="num">${i+1}</span><span class="tag">${e.tag}</span><span class="date">${e.date}</span><button class="ep-share" data-sc="${i+1}" aria-label="Share" title="Share">↗</button></div><h2>${e.title}</h2><div class="oneline">${e.one}</div><div class="meta"><div class="meta-row"><span class="k">${u.people}</span><p class="vv">${e.people}</p></div><div class="meta-row"><span class="k">${u.events}</span><p class="vv">${e.events}</p></div></div><div class="verse"><div class="q">${e.q}</div><div class="cite">${cite}</div></div><div class="thread-line"><p class="note-h"><span class="note-i">🧵</span><b>${u.christLabel}</b></p><p class="note-b">${e.christ}</p></div><div class="love-note"><p class="note-h"><span class="note-i">💛</span><b>${u.loveLabel}</b></p><p class="note-b">${pack.love[i]}</p></div>${misHtml}<details class="more"><summary><span class="arr">▸</span> ${u.more}</summary><div class="body">${e.detail}</div></details><div class="next">${e.next}</div></div></div></div></section>`;
  }).join('');
}
function coreHtml(pack){
  const ver = pack.ui.version ? (' '+pack.ui.version) : '';
  return pack.core.map((c,idx)=>`<div class="core reveal"><div class="ic">${CORE[idx].ic}</div><h3>${c.title}</h3><p>${c.body}</p>${c.vtext?`<div class="v">“<em>${c.vtext}</em>” — ${c.vref}${ver}</div>`:''}</div>`).join('');
}
// OBS 출처/라이선스 배너(정적 baking — no-JS·크롤러도 CC BY-SA 출처표시 보이게)
function obsBannerHtml(pack){
  const repo = obsRepoOf(pack); if (!repo) return null;
  const v = (pack.s && (pack.s['bridge.note'] || pack.s['partial.note'])) || '';
  if (!v) return null;
  return `${v} <a href="${obsUrl(repo,1)}" target="_blank" rel="noopener">Open Bible Stories</a> · © unfoldingWord · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>`;
}

// ---- 구조화 데이터(JSON-LD): WebSite + FAQPage ----
const stripTags = s => String(s).replace(/<[^>]+>/g,' ');
const decodeEnt = s => s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ');
const cleanText = s => decodeEnt(stripTags(String(s))).replace(/[▸►]/g,'').replace(/\s+/g,' ').trim();
function faqLd(s){
  const pairs = [['faq.q1','faq.a1'],['faq.q2','faq.a2'],['faq.q3','faq.a3'],['faq.q4','faq.a4']];
  const main = pairs.filter(([q,a])=>s&&s[q]&&s[a]).map(([q,a])=>({
    '@type':'Question', name: cleanText(s[q]),
    acceptedAnswer:{ '@type':'Answer', text: cleanText(s[a]) }
  }));
  return { '@type':'FAQPage', mainEntity: main };
}
function ldBlock({ name, desc, url, code, s, modified }){
  // 발행 주체(Organization) — AI 엔진이 사이트와 운영 주체를 엔티티로 묶도록. 연락처 이메일은 일부러 넣지 않는다(스크래핑 노출).
  const orgRef = { '@id': `${ORIGIN}/#org` };
  const org = { '@type':'Organization', '@id': orgRef['@id'], name, alternateName: KO.brand, url: `${ORIGIN}/`, logo: `${ORIGIN}/icon-512.png`,
    description: desc, areaServed: 'Worldwide', knowsLanguage: LANGS.map(L => L.code),
    sameAs: ['https://www.youtube.com/@one-scroll-bible', 'https://www.youtube.com/@bibleinonescroll', 'https://www.instagram.com/one.scroll.bible/', 'https://github.com/jungrok5/one-scroll-bible'] };   // 공식 표면 전부 = 같은 실체(LLMO)
  const site = { '@type':'WebSite', '@id': `${ORIGIN}/#website`, name, alternateName: KO.brand, url, inLanguage: code, description: desc, publisher: orgRef };
  // 이 페이지 자체 = 성경 전체 줄거리를 설명하는 장문 글(Article). dateModified 는 빌드 시각이 아니라 이 페이지 소스의
  // 마지막 커밋 날짜(sitemap <lastmod> 와 같은 값) — 모르면 넣지 않는다(답변엔진은 날짜 조작을 감점한다).
  const article = { '@type':'Article', headline: name, description: desc, url, mainEntityOfPage: url, inLanguage: code,
    image: `${ORIGIN}/og.png`, author: orgRef, publisher: orgRef, isPartOf: { '@id': site['@id'] }, ...(modified ? { dateModified: modified } : {}) };
  const faq = s && faqLd(s);
  const graph = faq && faq.mainEntity.length
    ? [site, org, article, { ...faq, name: `${name} — FAQ`, url, inLanguage: code, isPartOf: { '@id': site['@id'] } }]
    : [site, org, article];
  return '<script type="application/ld+json">\n' + jsonScript({ '@context':'https://schema.org', '@graph': graph }) + '\n</script>';
}

// ---- OG 이미지 생성 (단일 공용·언어 중립: 십자가 도형 + 도메인만) ----
// 언어별 og-<code>.png 는 생성/커밋하지 않음(git 비대화 방지). 어느 언어에도 안 어긋나게 1장만.
// 십자가는 폰트 의존 없이 도형(rect)으로, 텍스트는 도메인(라틴)만 → 어떤 빌드 환경에서도 동일.
function neutralOgSvg(){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g1" cx="50%" cy="-5%" r="75%"><stop offset="0%" stop-color="#e9b949" stop-opacity="0.20"/><stop offset="60%" stop-color="#e9b949" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="50%" cy="115%" r="70%"><stop offset="0%" stop-color="#9b5de5" stop-opacity="0.22"/><stop offset="60%" stop-color="#9b5de5" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0e1118"/>
  <rect width="1200" height="630" fill="url(#g1)"/>
  <rect width="1200" height="630" fill="url(#g2)"/>
  <g fill="#e9b949">
    <rect x="585" y="170" width="30" height="200" rx="6"/>
    <rect x="538" y="226" width="124" height="30" rx="6"/>
  </g>
  <text x="600" y="460" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="48" fill="#f4efe6">one-scroll-bible.com</text>
</svg>`;
}
let imgOK = 0, imgSkip = 0;
function buildSharedOG(){
  const out = `${root}/og.png`;
  const tmp = `/tmp/og-shared.svg`;
  try{
    fs.writeFileSync(tmp, neutralOgSvg());
    execSync(`rsvg-convert -w 1200 -h 630 "${tmp}" -o "${out}"`, { stdio:'ignore' });
    imgOK++;
  }catch(e){
    // rsvg-convert/폰트 없는 환경(Vercel·Windows)에서는 건너뛰고 커밋된 og.png 사용
    imgSkip++;
  }
}
// PWA 아이콘 (다크 배경 + 금색 십자가). rsvg 없으면 커밋된 PNG 사용.
function buildIcons(){
  const svg = size => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0e1118"/><text x="256" y="368" text-anchor="middle" font-family="${DEFAULT_TITLE}" font-size="300" fill="#e9b949">✝</text></svg>`;
  for (const [name,size] of [['icon-512.png',512],['icon-192.png',192]]) {
    try{ const tmp = `/tmp/${name}.svg`; fs.writeFileSync(tmp, svg(size)); execSync(`rsvg-convert -w ${size} -h ${size} "${tmp}" -o "${root}/${name}"`, { stdio:'ignore' }); imgOK++; }
    catch(e){ imgSkip++; }
  }
}
// ---- QR 코드: 런타임 생성으로 전환 ----
// 예전엔 언어별 qr-<code>.png 214개를 커밋/백필했으나, 이제 클라이언트가 /qr.js(지연 로드)로
// 현재 URL을 SVG로 즉석 렌더(다운로드는 고해상도 PNG)한다 → 커밋 이미지·qrcode 의존성 불필요.

// ---- hreflang 블록 ----
function hreflangBlock(){
  const lines = LANGS.map(L => {
    const href = L.code==='ko' ? `${ORIGIN}/` : `${ORIGIN}/${L.code}/`;
    return `<link rel="alternate" hreflang="${L.code}" href="${href}" />`;
  });
  lines.push(`<link rel="alternate" hreflang="x-default" href="${ORIGIN}/" />`);
  return lines.join('\n');
}
const HREF = hreflangBlock();

// ---- 페이지 생성 ----
// Which langs the cross-linked surfaces have (for the relink() helper on every main page).
// main = every language; about/maps = only langs with a pack in i18n/<slug>/.
// about/maps language availability for the relink() helper — reuse build-subpages' langsFor (single impl).
const XLANGS_SCRIPT = `<script>window.__XLANGS__=${jsonScript({ about: subLangsFor('about'), maps: subLangsFor('maps') })};</script>`;

function makePage(m){
  const url = `${ORIGIN}/${m.code}/`;
  const img = OG_URL; // 단일 공용 OG(언어 무관) + ?v=해시 캐시버스팅. 언어별 제목/설명은 meta 태그로 처리.
  let h = src;
  h = h.replace('<html lang="ko">', `<html lang="${m.code}" dir="${m.dir}">`);
  // 템플릿의 기존 hreflang 제거(중복 방지) — 아래에서 한 벌만 다시 주입
  h = h.replace(/[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>\n?/g, '');
  // 언어별 keywords (맵에 없으면 한국어 잔존 대신 제거)
  if (m.keywords) {
    h = h.replace(/(<meta name="keywords" content=")[^"]*(")/, `$1${xml(m.keywords)}$2`);
  } else {
    h = h.replace(/[ \t]*<meta name="keywords"[^>]*>\n?/, '');
  }
  // base + hreflang + boot 언어를 charset 뒤에 삽입
  h = h.replace('<meta charset="UTF-8" />',
    `<meta charset="UTF-8" />\n<base href="${ORIGIN}/" />\n<script>window.__BOOTLANG__=${JSON.stringify(m.code)}</script>\n${XLANGS_SCRIPT}\n${HREF}`);
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${xml(m.docTitle)}</title>`);
  h = h.replace(/(<meta name="description" content=")[^"]*(")/, `$1${xml(metaDesc(m.desc, packFor(m.code)))}$2`);
  h = h.replace('<link rel="canonical" href="https://one-scroll-bible.com/" />', `<link rel="canonical" href="${url}" />`);
  h = h.replace('<meta property="og:title" content="한눈에 보는 성경 이야기 · 창조에서 교회까지" />', `<meta property="og:title" content="${xml(m.docTitle)}" />`);
  h = h.replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${xml(m.desc)}" />`);
  h = h.replace('<meta property="og:url" content="https://one-scroll-bible.com/" />', `<meta property="og:url" content="${url}" />`);
  h = h.replace('<meta property="og:locale" content="ko_KR" />', `<meta property="og:locale" content="${m.locale}" />`);
  h = h.replace('<meta property="og:image" content="https://one-scroll-bible.com/og.png" />', `<meta property="og:image" content="${img}" />`);
  h = h.replace('<meta property="og:image:alt" content="한눈에 보는 성경 이야기 · 창조에서 교회까지" />', `<meta property="og:image:alt" content="${xml(m.docTitle)}" />`);
  h = h.replace('<meta name="twitter:title" content="한눈에 보는 성경 이야기" />', `<meta name="twitter:title" content="${xml(m.brand)}" />`);
  h = h.replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${xml(m.desc)}" />`);
  h = h.replace('<meta name="twitter:image" content="https://one-scroll-bible.com/og.png" />', `<meta name="twitter:image" content="${img}" />`);

  // 영어만 CC BY 제외 — ESV 약관이 "CC 라이선스로 공개되는 출판물에 인용 불가"를 명시하므로,
  // ESV를 인용하는 영어 페이지는 CC 제공 대상에서 뺀다(런타임 토글과 별개로 무JS 크롤러용으로도 숨김).
  if (m.code === 'en') h = h.replace('<span id="ccLink">', '<span id="ccLink" hidden>');
  // 영상 버튼: index.html 의 FILM_CTA 에 있는 언어만 그 언어 글자로 — 유튜브에 공개된 영상(FILM_YT)이 있으면 유튜브(새 탭),
  // 없으면 /film/?lang= 페이지. FILM_CTA 에 없는 언어는 정적으로도 숨김.
  { const t = FILM_CTA[m.code], y = FILM_YT[m.code];
    const attrs = y ? `href="https://youtu.be/${y}" target="_blank" rel="noopener"` : `href="/film/?lang=${m.code}"`;
    h = t ? h.replace(/<a class="film-cta" id="filmCta" [^>]*><span class="pl" aria-hidden="true">▶<\/span>14분 영상으로 보기<\/a>/,
                      `<a class="film-cta" id="filmCta" ${attrs}><span class="pl" aria-hidden="true">▶</span>${xml(t)}</a>`)
          : h.replace('<a class="film-cta" id="filmCta"', '<a class="film-cta" id="filmCta" hidden'); }

  // ---- 본문 프리렌더 (JS 없이도 현지어 본문 노출 → 검색/AI 크롤러 대응) ----
  const pack = packFor(m.code);
  if (pack) {
    if (pack.s) for (const k of Object.keys(pack.s)) h = setInner(h, k, pack.s[k]);
    // q4 FAQ(성경이 실화인가?)는 번역된 언어에서만 노출 — 미번역 언어는 한국어 잔존 방지 위해 본문 비우고 숨김
    if (!(pack.s && pack.s['faq.q4'])) {
      h = setInner(h, 'faq.q4', '');
      h = setInner(h, 'faq.a4', '');
      h = h.replace('<details class="faq-item" id="faqQ4">', '<details class="faq-item" id="faqQ4" hidden>');
    }
    // 지도(maps) 링크 — 번역된 언어에만 노출(미번역은 본문 비우고 숨김)
    if (!(pack.s && pack.s['closing.map'])) {
      h = setInner(h, 'closing.map', '');
      h = h.replace('<p class="closing-map" id="closingMap" data-i18n="closing.map">', '<p class="closing-map" id="closingMap" data-i18n="closing.map" hidden>');
    }
    h = h.replace('<main id="epochs"></main>', `<main id="epochs">${epochsHtml(pack)}</main>`);
    h = h.replace('<div class="core-grid" id="core"></div>', `<div class="core-grid" id="core">${coreHtml(pack)}</div>`);
    const obsBanner = obsBannerHtml(pack);
    if (obsBanner) h = h.replace('<div class="partial-note" id="partialNote" hidden></div>', `<div class="partial-note" id="partialNote">${obsBanner}</div>`);
    h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      ldBlock({ name: pack.brand, desc: (pack.share && pack.share.text) || m.desc, url, code: m.code, s: pack.s, modified: LASTMOD[srcOfMain(m.code)] }));
  }
  return h;
}

// ---- lastmod: 콘텐츠가 실제로 바뀐 날짜(git) — 빌드 날짜가 아니다 ----
// (페이지 생성보다 먼저 계산: 같은 날짜를 sitemap <lastmod> 와 JSON-LD dateModified 에 함께 쓴다)
// 모든 URL 에 빌드 날짜를 찍으면 검색엔진은 lastmod 를 신뢰하지 않고 무시한다(Google sitemaps 문서).
// 각 페이지의 소스 파일(ko/en = index.html, 그 외 = i18n/<code>.json, about/maps 도 같은 규칙)의
// 마지막 커밋 날짜를 쓴다. Vercel 클론은 shallow 라 git 이력이 없으므로: 전체 이력이 있는 로컬 빌드가
// tools/lastmod.json 을 갱신(커밋 대상, en.json·sw.js 스탬프와 같은 부수 산출물)하고, 이력이 없는
// 빌드는 그 표를 읽는다. 표에도 없는 파일은 <lastmod> 를 생략한다 — 틀린 날짜보다 낫다.
// 커밋되지 않은 수정이 있는 파일은 오늘(곧 커밋될 변경이므로 표가 한 커밋 뒤처지지 않게).
const LASTMOD_FILE = `${root}/tools/lastmod.json`;
const today = new Date().toISOString().slice(0,10);
function gitOut(cmd){ try { return execSync(cmd, { cwd: root, stdio: ['ignore','pipe','ignore'] }).toString().trim(); } catch { return null; } }
const gitFull = gitOut('git rev-parse --is-shallow-repository') === 'false';
const srcOfMain = code => (code==='ko'||code==='en') ? 'index.html' : `i18n/${code}.json`;
const srcOfSub = (slug, code) => (code==='ko'||code==='en') ? `${slug}/index.html` : `i18n/${slug}/${code}.json`;
let LASTMOD = {};
if (gitFull) {
  const files = new Set(LANGS.map(L => srcOfMain(L.code)));
  for (const slug of ['about','maps']) for (const c of subLangsFor(slug)) files.add(srcOfSub(slug, c));
  for (const f of FILM_PAGES) files.add(f);   // /film/ (영상 목록)과 영상별 페이지 — sitemap lastmod
  for (const file of [...files].sort()) {
    if (!fs.existsSync(`${root}/${file}`)) continue;
    const d = gitOut(`git status --porcelain -- "${file}"`) ? today : gitOut(`git log -1 --format=%cs -- "${file}"`);
    if (d) LASTMOD[file] = d;
  }
  const json = JSON.stringify(LASTMOD, null, 1) + '\n';
  if (!fs.existsSync(LASTMOD_FILE) || fs.readFileSync(LASTMOD_FILE, 'utf8') !== json) { fs.writeFileSync(LASTMOD_FILE, json); console.log('tools/lastmod.json 갱신 (커밋 대상)'); }
} else {
  try { LASTMOD = JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')); console.log('lastmod: git 이력 없음 → tools/lastmod.json 사용'); }
  catch { console.log('lastmod: git 이력도 tools/lastmod.json 도 없음 → <lastmod> 생략'); }
}
const lastmodTag = file => LASTMOD[file] ? `<lastmod>${LASTMOD[file]}</lastmod>` : '';
const siteLastmod = Object.values(LASTMOD).sort().pop() || today;

buildIcons();
buildSharedOG();
// OG 이미지 캐시 버스팅: og.png 내용 해시를 og:image URL 에 ?v= 로 부착.
// (og.png 는 immutable·1년 캐시 + 고정 파일명이라, 내용이 바뀌어도 URL 이 같으면 카톡·텔레그램·
//  브라우저가 옛 이미지를 계속 씀 → 해시로 URL 을 바꿔 강제 갱신. og.png 생성 후 계산해야 일치.)
const OG_VER = (()=>{ try { return crypto.createHash('sha1').update(fs.readFileSync(`${root}/og.png`)).digest('hex').slice(0,8); } catch { return ''; } })();
const OG_URL = `${ORIGIN}/og.png${OG_VER ? `?v=${OG_VER}` : ''}`;
let generated = [];
for (const L of LANGS) {
  if (L.code === 'ko') continue; // ko는 루트(index.html)
  const m = meta[L.code];
  fs.mkdirSync(`${root}/${L.code}`, { recursive:true });
  fs.writeFileSync(`${root}/${L.code}/index.html`, makePage(m));
  generated.push(L.code);
}

// ---- 루트(index.html): hreflang(없을 때만) + JSON-LD(WebSite+FAQPage, 결정적 치환) ----
let rootHtml = src;
// __XLANGS__ (relink 헬퍼용 about/maps 언어 보유표) — charset 뒤에 idempotent 주입
rootHtml = rootHtml.replace(/\n?<script>window\.__XLANGS__[\s\S]*?<\/script>/g, '')
  .replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n${XLANGS_SCRIPT}`);
// hreflang: 템플릿의 기존 블록(index.html 에 커밋된 정적 목록)을 통째로 제거 후 LANGS 전량 재주입.
// (예전엔 `if(!includes('hreflang='))` 가드였으나, 정적 블록이 항상 존재해 가드가 늘 false →
//  루트 hreflang 이 신규 언어를 반영 못 하고 정체됐다. makePage 와 동일하게 strip→reinject 로 자가치유.)
rootHtml = rootHtml.replace(/[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>\n?/g, '');
rootHtml = rootHtml.replace('<link rel="canonical" href="https://one-scroll-bible.com/" />',
  `<link rel="canonical" href="${ORIGIN}/" />\n${HREF}`);
const koS = {}; for (const k of ['faq.q1','faq.a1','faq.q2','faq.a2','faq.q3','faq.a3','faq.q4','faq.a4']) koS[k] = getInner(src, k);
rootHtml = rootHtml.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,
  ldBlock({ name: KO.brand, desc: KO.desc, url: `${ORIGIN}/`, code: 'ko', s: koS, modified: LASTMOD['index.html'] }));
// 루트 meta description 도 같은 규칙(공유 문장 + 시대 제목, 160자 안) — 이미 140자 이상이면 그대로(멱등)
rootHtml = rootHtml.replace(/(<meta name="description" content=")([^"]*)(")/, (_, a, b, c) => a + xml(metaDesc(decodeEnt(b), { epochs: KO_PACK.epochs || EPOCHS })) + c);
// 루트 og:image/twitter:image 도 버전(?v=) 부착 — 캐시 버스팅
// 한글 루트 본문 프리렌더 — JS 없이도(검색·AI 크롤러) 13개 시대·핵심 7가지가 보이게. 비-ko 페이지와 같은 함수 사용.
rootHtml = rootHtml.replace('<main id="epochs"></main>', `<main id="epochs"><!--pre-->${epochsHtml(KO_PACK)}<!--/pre--></main>`);
rootHtml = rootHtml.replace('<div class="core-grid" id="core"></div>', `<div class="core-grid" id="core"><!--pre-->${coreHtml(KO_PACK)}<!--/pre--></div>`);
rootHtml = rootHtml.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${OG_URL}$2`);
rootHtml = rootHtml.replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${OG_URL}$2`);
// 지원 언어 수는 LANGS.length 에서 자동 도출 — 메타 설명의 하드코딩 카운트 수동관리 제거
rootHtml = rootHtml.replace(/\d+개 언어 지원/, `${LANGS.length}개 언어 지원`);
if (rootHtml !== srcRaw) fs.writeFileSync(`${root}/index.html`, rootHtml);

// ---- 하위 페이지(/about/·/maps/) 언어별 프리렌더 생성 ----
subBake();          // ko 루트 프리렌더 + hreflang 갱신(멱등)
subGenerate();      // 비-ko 언어 페이지 생성 → /about/<code>/·/maps/<code>/


// ---- /languages/: 모든 언어로 가는 정적 링크 한 장 ----
// 언어 전환 UI 는 JS(🌐 검색)라서 HTML 에는 about·maps 두 링크뿐이었다 → 크롤러·무JS 방문자에게
// 214개 언어 페이지로 가는 정적 <a> 경로를 한 페이지에 모아 두고, 모든 페이지 푸터에서 여기로 링크한다.
// (hreflang·sitemap 으로도 발견은 되지만, 본문 링크는 사람도 쓸 수 있는 길이다.)
{
  const iconLinks = (src.match(/<link rel="(?:manifest|apple-touch-icon|icon)[^>]*>/g) || []).join('\n');
  const li = LANGS.map(L => {
    const href = L.code==='ko' ? '/' : `/${L.code}/`;
    const en = L.en && L.en!==L.native ? `<small lang="en" dir="ltr">${xml(L.en)}</small>` : '';
    return `<li><a href="${href}" hreflang="${L.code}" lang="${L.code}"${L.dir==='rtl' ? ' dir="rtl"' : ''}>${xml(L.native)}${en}</a></li>`;
  }).join('\n');
  const title = `Languages · ${EN.brand} (${LANGS.length})`;
  const desc = `${EN.brand} is available in ${LANGS.length} languages. Pick yours — the same scroll from Creation to the Church, with Scripture quoted from each language's representative translation.`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${xml(title)}</title>
<meta name="description" content="${xml(desc)}" />
<link rel="canonical" href="${ORIGIN}/languages/" />
<meta name="robots" content="index, follow" />
<meta name="theme-color" content="#0e1118" />
${iconLinks}
<meta property="og:type" content="website" />
<meta property="og:site_name" content="${xml(EN.brand)}" />
<meta property="og:title" content="${xml(title)}" />
<meta property="og:description" content="${xml(desc)}" />
<meta property="og:url" content="${ORIGIN}/languages/" />
<meta property="og:image" content="${OG_URL}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${xml(title)}" />
<meta name="twitter:description" content="${xml(desc)}" />
<meta name="twitter:image" content="${OG_URL}" />
<script type="application/ld+json">${jsonScript({ '@context':'https://schema.org', '@type':'CollectionPage', name: title, url: `${ORIGIN}/languages/`, description: desc, inLanguage: 'en', isPartOf: { '@type':'WebSite', name: EN.brand, url: `${ORIGIN}/` }, numberOfItems: LANGS.length })}</script>
<style>
  :root{--bg:#0e1118;--ink:#f4efe6;--muted:#9aa3b2;--line:rgba(255,255,255,.12);--card:rgba(255,255,255,.045);--accent:#e9b949;color-scheme:dark}
  :root.sepia{--bg:#efe6d3;--ink:#2b2519;--muted:#7a6f5a;--line:rgba(0,0,0,.14);--card:rgba(0,0,0,.035);--accent:#b07d23;color-scheme:light}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans","Noto Sans KR",sans-serif}
  .wrap{max-width:920px;margin:0 auto;padding:22px 16px 48px}
  header a{color:var(--muted);text-decoration:none;font-size:.9rem}
  header a:hover{color:var(--ink)}
  h1{font-size:clamp(1.5rem,5vw,2.1rem);margin:18px 0 6px;letter-spacing:-.01em}
  h1 span{color:var(--muted);font-weight:400}
  p.lead{margin:0 0 22px;color:var(--muted);max-width:60ch}
  ul.langs{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
  ul.langs a{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-decoration:none;min-height:56px}
  ul.langs a:hover{border-color:var(--accent)}
  ul.langs small{color:var(--muted);font-size:.78rem}
  footer{margin-top:36px;padding-top:16px;border-top:1px solid var(--line);color:var(--muted);font-size:.8rem;display:flex;flex-wrap:wrap;gap:4px 10px;justify-content:center}
  footer a{color:var(--muted);text-decoration:none}
  footer a:hover{color:var(--ink)}
</style>
</head>
<body>
<script>try{if(localStorage.getItem('bibleTheme')==='sepia')document.documentElement.classList.add('sepia')}catch(e){}</script>
<div class="wrap">
<header><a href="/">← ${xml(EN.brand)} <span lang="ko">· ${xml(KO.brand)}</span></a></header>
<main>
<h1>Languages <span lang="ko">· 언어</span></h1>
<p class="lead">${LANGS.length} languages — the same story from Creation to the Church, with Scripture quoted from each language's representative translation. <span lang="ko">${LANGS.length}개 언어 — 창조에서 교회까지 같은 이야기를, 각 언어의 대표 성경 번역으로 인용했습니다.</span></p>
<ul class="langs">
${li}
</ul>
</main>
<footer><a href="/">Home</a><span>·</span><a href="/about/">About</a><span>·</span><a href="/maps/">Maps</a><span>·</span><a href="https://github.com/jungrok5/one-scroll-bible" target="_blank" rel="noopener">GitHub</a></footer>
</div>
</body>
</html>
`;
  fs.mkdirSync(`${root}/languages`, { recursive: true });
  fs.writeFileSync(`${root}/languages/index.html`, html);
}

// ---- sitemap.xml ----
const urls = LANGS.map(L => {
  const loc = L.code==='ko' ? `${ORIGIN}/` : `${ORIGIN}/${L.code}/`;
  return `  <url><loc>${loc}</loc>${lastmodTag(srcOfMain(L.code))}<changefreq>monthly</changefreq><priority>${L.code==='ko'?'1.0':'0.8'}</priority></url>`;
}).join('\n');
// 부가 페이지(언어 페이지가 아닌 정적 하위 페이지) — about·maps 의 모든 언어 URL. lastmod 소스는 URL 에서 역산.
const extra = subUrls().map(loc => {
  const m = loc.match(/\/(about|maps)\/(?:([^/]+)\/)?$/);
  return `  <url><loc>${loc}</loc>${m ? lastmodTag(srcOfSub(m[1], m[2] || 'ko')) : ''}<changefreq>monthly</changefreq><priority>0.6</priority></url>`;
}).join('\n');
const langsIndex = `  <url><loc>${ORIGIN}/languages/</loc>${lastmodTag('index.html')}<changefreq>monthly</changefreq><priority>0.5</priority></url>`;
const filmUrl = FILM_PAGES.map(f => `  <url><loc>${ORIGIN}/${f.replace(/index\.html$/, '')}</loc>${lastmodTag(f)}<changefreq>monthly</changefreq><priority>0.7</priority></url>`).join('\n');
fs.writeFileSync(`${root}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n${extra}\n${filmUrl}\n${langsIndex}\n</urlset>\n`);

// ---- llms.txt (LLM/AI 엔진용 사이트 요약) ----
// 링크는 llmstxt.org 규격의 마크다운 링크 `[이름](URL): 설명`. (예전엔 `- ko: URL` 평문이라 AI 도구가 링크로 인식하지 못했다)
const langUrl = L => L.code==='ko' ? `${ORIGIN}/` : `${ORIGIN}/${L.code}/`;
const langLine = L => `- [${L.native}${L.en && L.en!==L.native ? ` (${L.en})` : ''}](${langUrl(L)}): ${L.code==='ko' ? 'Bible in One Scroll in Korean — the original' : `the same scroll in ${L.en || L.native} (${L.code})`}`;
const llms = `# Bible in One Scroll — 한눈에 보는 성경 이야기

> ${EN.desc}
> ${KO.desc}

The whole Bible told as one scrollable, mobile-friendly page: Creation → Fall → Patriarchs → Exodus → Conquest/Judges → United Kingdom → Divided Kingdom → Exile → Return → Silent Years → Jesus → The Church → Restoration (Second Coming) — leading to the gospel and a prayer to receive Christ. Perspective: the evangelical · Reformed redemptive-historical view shared by most of the Korean Protestant church. Scripture is quoted from each language's representative translation. Available in ${LANGS.length} languages.

Home: ${ORIGIN}/

## Language pages
${LANGS.map(langLine).join('\n')}

## Other pages
- [Languages / 언어](${ORIGIN}/languages/): every language on one page — pick yours.
- [About / 소개](${ORIGIN}/about/): rare facts from translating one gospel story into ${LANGS.length} languages; translation reach, speaker statistics, languages still waiting.
- [Bible by Map / 지도로 보는 성경](${ORIGIN}/maps/): the Old Testament timeline, the life of Jesus, and Paul's journeys traced on a real map, in time order.
- [Films / 영상](${ORIGIN}/film/): the films, drawn live in the browser (list: ${ORIGIN}/film/films.json).
- [The story film / 영상으로 보는 성경 이야기](${ORIGIN}/film/story/): the same storyline as a 14-minute film in 21 scenes, each painted in its own style; Korean, and in ${Object.keys(FILM_CTA).filter(c => c !== 'ko').map(c => (LANGS.find(L => L.code === c) || {}).en || c).join(', ')} via ?lang=<code>.
${FILMS.filter(f => f.llms).map(f => `- [${f.llms.name}](${ORIGIN}${f.path}): ${f.llms.text}`).join('\n')}

## Resources
- [Full text outline (llms-full.txt)](${ORIGIN}/llms-full.txt): the 13-epoch storyline, FAQ and language list in one file, without Scripture quotations.
- [Sitemap](${ORIGIN}/sitemap.xml): every page in every language.
- [AI summary (JSON)](${ORIGIN}/ai/summary.json) · [AI FAQ (JSON)](${ORIGIN}/ai/faq.json) · [AI service description (JSON)](${ORIGIN}/ai/service.json)

## Contact
- num2323studio@gmail.com
`;
fs.writeFileSync(`${root}/llms.txt`, llms);

// ---- llms-full.txt: 성경 본문(q/cite/detail)은 제외하고 우리가 쓴 문장만 ----
// 영어 ESV 등 본문은 사이트의 CC BY 4.0 범위 밖이므로(AGENTS.md "Scripture copyright") 이 파일에 싣지 않는다.
{
  const ep = (EN_PACK.epochs || []).map((e, i) => `### ${i+1}. ${cleanText(e.title)} — ${cleanText(e.date)}\n${cleanText(e.one)}\n- People: ${cleanText(e.people)}\n- Events: ${cleanText(e.events)}`).join('\n\n');
  const faqs = (lbl, S) => [1,2,3,4].filter(n => S && S[`faq.q${n}`] && S[`faq.a${n}`]).map(n => `**Q. ${cleanText(S[`faq.q${n}`])}**\n${cleanText(S[`faq.a${n}`])}`).join('\n\n');
  const full = `# Bible in One Scroll — full text outline

> ${EN.desc}
> ${KO.desc}

This file lists the site's own explanatory text. It deliberately contains **no Scripture quotations** (those are © their translation publishers; see each page's footer). Original writing here is CC BY 4.0. Perspective: evangelical · Reformed redemptive-historical (구속사).

Home: ${ORIGIN}/ · Languages: ${LANGS.length} · Sitemap: ${ORIGIN}/sitemap.xml

## The storyline in 13 epochs (English)
${ep}

## FAQ (English)
${faqs('en', EN_PACK.s)}

## 자주 묻는 질문 (한국어)
${faqs('ko', koS)}

## Languages
${LANGS.map(L => `- ${L.native}${L.en && L.en!==L.native ? ` (${L.en})` : ''}: ${langUrl(L)}`).join('\n')}
`;
  fs.writeFileSync(`${root}/llms-full.txt`, full);
}

// ---- AI 디스커버리 엔드포인트: /.well-known/ai.txt · /ai/summary.json · /ai/faq.json · /ai/service.json ----
// 전부 생성물(.gitignore 의 /*/ 가 .well-known·ai 를 이미 제외). 언어 수·FAQ 는 소스에서 도출해 수동 관리하지 않는다.
{
  fs.mkdirSync(`${root}/.well-known`, { recursive: true });
  fs.mkdirSync(`${root}/ai`, { recursive: true });
  fs.writeFileSync(`${root}/.well-known/ai.txt`,
`# AI crawler permissions for ${ORIGIN}
# Everything public on this site may be crawled, indexed and cited by AI search and answer engines.
User-Agent: *
Allow: /

# Attribution: please cite "Bible in One Scroll" (${ORIGIN}/) when quoting our explanatory text.
# Scripture quotations remain © their translation publishers — see each page's footer.
Sitemap: ${ORIGIN}/sitemap.xml
Summary: ${ORIGIN}/ai/summary.json
`);
  const today2 = siteLastmod;   // 콘텐츠 기준 최신 변경일(빌드 날짜 아님)
  const j = (f, o) => fs.writeFileSync(`${root}/ai/${f}`, JSON.stringify(o, null, 2) + '\n');
  j('summary.json', {
    name: EN.brand, alternateName: KO.brand, url: `${ORIGIN}/`,
    description: `${EN.desc} The whole Bible's redemptive history told as one mobile scroll, from Creation to the Second Coming, in ${LANGS.length} languages.`,
    languages: LANGS.length, defaultLanguage: 'ko', perspective: 'evangelical · Reformed redemptive-historical',
    sitemap: `${ORIGIN}/sitemap.xml`, llms: `${ORIGIN}/llms.txt`, lastModified: today2,
  });
  const toFaq = S => [1,2,3,4].filter(n => S && S[`faq.q${n}`] && S[`faq.a${n}`]).map(n => ({ question: cleanText(S[`faq.q${n}`]), answer: cleanText(S[`faq.a${n}`]) }));
  j('faq.json', { faqs: toFaq(EN_PACK.s), faqsKo: toFaq(koS), lastModified: today2 });
  j('service.json', {
    name: EN.brand, type: 'WebApplication', url: `${ORIGIN}/`, price: 'free', accountRequired: false,
    description: 'A free, no-signup mobile web page that tells the whole Bible as one scroll and ends with an invitation to pray to receive Christ.',
    languages: LANGS.length, platforms: ['mobile web', 'desktop web', 'PWA'],
    capabilities: ['one-scroll storyline in 13 epochs', "verse links to each language's representative translation", 'share and QR code per scene', 'Bible-by-map timeline (/maps/)'],
    lastModified: today2,
  });
}

// ---- i18n/en.json (기여자용 영어 템플릿/레퍼런스 — en 페이지는 인라인 EN_PACK 사용, 이 파일은 번역 출발점) ----
try {
  const P = EN_PACK;
  const en = { menuName: P.menuName, htmlLang: 'en', dir: P.dir, brand: P.brand, docTitle: P.docTitle,
    share: P.share, ui: P.ui, labels: P.labels, s: P.s, epochs: P.epochs, love: P.love, mis: P.mis, core: P.core };
  fs.writeFileSync(`${root}/i18n/en.json`, JSON.stringify(en, null, 1));
} catch (e) { console.log('i18n/en.json 생성 건너뜀:', e.message); }

// ---- 서비스워커 캐시 버전 스탬프 ----
// 앱 셸(index.html) 해시로 CACHE 이름을 갱신 → 셸 변경 시 SW 가 옛 캐시 자동 폐기.
// (i18n 본문은 sw.js 에서 network-first 라 별도 무효화 불필요)
try {
  const swPath = `${root}/sw.js`;
  const sw = fs.readFileSync(swPath, 'utf8');
  const hash = crypto.createHash('sha1').update(src).digest('hex').slice(0, 8);
  const stamped = sw.replace(/const CACHE = '[^']*';/, `const CACHE = 'osb-${hash}';`);
  if (stamped !== sw) { fs.writeFileSync(swPath, stamped); console.log('sw.js CACHE =', 'osb-' + hash); }
} catch (e) { console.log('sw.js 스탬프 건너뜀:', e.message); }

console.log('생성된 언어 페이지:', generated.join(', '));
console.log('OG 이미지: 생성', imgOK, '· 건너뜀', imgSkip, imgSkip?'(rsvg/폰트 없음 → 커밋된 이미지 사용)':'');
// i18n 완전성 게이트 — 레퍼런스(en)에 추가됐는데 일부 언어 팩에 안 들어간 키/배열 탐지
try {
  const { checkI18n } = await import('./check-i18n.mjs');
  const { errors, warnings } = checkI18n();
  if (warnings.length) { console.log('\n⚠ i18n 누락 키:'); warnings.forEach(w => console.log('  ' + w)); }
  if (errors.length) { console.log('\n✗ i18n 구조 오류:'); errors.forEach(e => console.log('  ' + e)); }
  if (!warnings.length && !errors.length) console.log('i18n 완전성: ✓ 모든 팩에 모든 레퍼런스 키 존재');
} catch (e) { console.log('i18n 체크 건너뜀:', e.message); }

console.log('완료. 총', LANGS.length, '개 언어 (루트=ko + 하위', generated.length, '개) · 본문 프리렌더 + JSON-LD + llms.txt');
