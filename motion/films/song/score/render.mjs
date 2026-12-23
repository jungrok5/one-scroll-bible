// 악보 3단계 — MusicXML → A4 악보(HTML · PDF · 첫 장 PNG 미리보기)
//   node render.mjs <곡 폴더> <melody….musicxml> <이름> ["부제"]
//   verovio(npm)가 필요하다: 아무 폴더에서 `npm i verovio` 후 VEROVIO_DIR=<그 폴더>/node_modules/verovio
//   PDF는 Edge(또는 Chrome) headless로 찍는다.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const [dir, xml, name, sub = ''] = process.argv.slice(2);
const req = createRequire(import.meta.url);
const vrv = req(process.env.VEROVIO_DIR || 'verovio');
const OUT = join(dir, 'score');
const T = JSON.parse(readFileSync(join(dir, 'theme-song.json'), 'utf8'));
// 곡 제목은 song.json title이 정본(theme-song.json title은 설계 때 이름 — 「빈손」 → 「오늘도 빈손인가요」, 관리자 2026-12-10·17)
try { T.title = JSON.parse(readFileSync(join(dir, 'song.json'), 'utf8')).title || T.title; } catch {}
const FOOT = JSON.parse(readFileSync(join(OUT, 'sheet.json'), 'utf8'));

await new Promise(r => { vrv.module.onRuntimeInitialized = r; });
const tk = new vrv.toolkit();
tk.setOptions({
  pageWidth: 2100, pageHeight: 2970, pageMarginTop: 400, pageMarginBottom: 250, pageMarginLeft: 110, pageMarginRight: 110,
  scale: 42, header: 'none', footer: 'none', breaks: 'line', spacingSystem: 18, spacingStaff: 12,
  lyricSize: 4.2, lyricTopMinMargin: 5, lyricLineThickness: 0.25, bottomMarginHarm: 1.5, harmDist: 2, adjustPageHeight: false, condenseFirstPage: false,
  svgViewBox: true, svgHtml5: true, mmOutput: false, justifyVertically: false, mnumInterval: 4,
});
tk.loadData(readFileSync(xml, 'utf8'));
const pages = tk.getPageCount();
// 구간 이름(전주·1절·후렴…)은 코드 이름과 같은 높이에 놓여 붙어 보이므로(관리자 2026-12-15 「겹치네」) 코드 줄 위로 올리고 굵게 — 칸 단위 1/100 mm
const svgs = Array.from({ length: pages }, (_, i) => tk.renderToSVG(i + 1)
  .replace(/(class="reh"[^>]*>\s*<text x="-?\d+" y=")(-?\d+)"/g, (m, a, y) => `${a}${+y - 520}"`));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc(T.title)} — ${esc(name)}</title>
<style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box }
body { margin: 0; font-family: 'Malgun Gothic', 'NanumGothic', sans-serif; color: #111 }
.page { width: 210mm; height: 297mm; position: relative; page-break-after: always; overflow: hidden }
.page:last-child { page-break-after: auto }
.head { padding: 12mm 12mm 0; display: flex; justify-content: space-between; align-items: flex-end; border-bottom: .3mm solid #111; margin: 0 11mm; padding-left: 0; padding-right: 0; padding-bottom: 2mm }
.head h1 { font-size: 22pt; margin: 0; letter-spacing: .02em }
.head .sub { font-size: 9.5pt; color: #444; margin-top: 1mm }
.head .meta { font-size: 9pt; text-align: right; color: #222; line-height: 1.5 }
.sheet { width: 210mm }
.sheet svg { width: 100%; height: auto; display: block }
.sheet svg text { font-family: 'Malgun Gothic', 'NanumGothic', sans-serif }
.sheet svg .reh text { font-weight: 700; fill: #7a2a2a }  /* tspan은 그대로 — 올림표 등 악보 글꼴 글자 */
.foot { position: absolute; left: 11mm; right: 11mm; bottom: 7mm; font-size: 7.6pt; color: #555; line-height: 1.45; border-top: .2mm solid #bbb; padding-top: 1.5mm; display: flex; justify-content: space-between; gap: 6mm }
.pg { white-space: nowrap }
.sheet { position: absolute; top: 0; left: 0 }  /* 위 여백은 verovio pageMarginTop(첫 장 머리글 자리) */
.run { position: absolute; top: 9mm; left: 11mm; right: 11mm; font-size: 9pt; color: #666; border-bottom: .2mm solid #ccc; padding-bottom: 1mm }
.head { position: relative; z-index: 1 }
</style>
${svgs.map((s, i) => `<section class="page">
${i === 0 ? `<div class="head"><div><h1>${esc(T.title)}</h1><div class="sub">${esc(sub || FOOT.subtitle)}</div></div>
<div class="meta">${esc(name)}<br>${esc(FOOT.credit)}</div></div>` : `<div class="run">${esc(T.title)} · ${esc(name)}</div>`}
<div class="sheet">${s}</div>
<div class="foot"><div>${esc(FOOT.licence)}<br>${esc(FOOT.source)}</div><div class="pg">${i + 1} / ${pages}</div></div>
</section>`).join('\n')}
</html>`;
const base = join(OUT, name.replace(/[^\p{L}\p{N}-]+/gu, '-').replace(/^-|-$/g, ''));
writeFileSync(base + '.html', html);
const browser = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const url = pathToFileURL(resolve(base + '.html')).href;
execFileSync(browser, ['--headless', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${resolve(base + '.pdf')}`, url], { stdio: 'ignore' });
execFileSync(browser, ['--headless', '--disable-gpu', '--hide-scrollbars', '--window-size=794,1123', `--screenshot=${resolve(base + '-p1.png')}`, url], { stdio: 'ignore' });
console.log(JSON.stringify({ pages, html: base + '.html', pdf: base + '.pdf', preview: base + '-p1.png' }));
