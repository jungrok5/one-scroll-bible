// 기타 코드 악보(가사 위에 코드) — 교회 기타 반주자가 가장 많이 쓰는 꼴. notes.json(transcribe.py)에서 만든다.
//   node chords.mjs <곡 폴더> [카포=4]   → score/기타-코드-카포<N>.html · .pdf
//   카포 N: 원래 조에서 N반음 내린 코드 모양으로 적는다(B → 카포 4 = G 모양: Em Bm D Am C G — 쉬운 코드).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const [dir, capoArg = 'auto'] = process.argv.slice(2);
const OUT = join(dir, 'score');
const N = JSON.parse(readFileSync(join(OUT, 'notes.json'), 'utf8'));
const T = JSON.parse(readFileSync(join(dir, 'theme-song.json'), 'utf8'));
// 곡 제목은 song.json title이 정본(theme-song.json title은 설계 때 이름 — 「빈손」 → 「오늘도 빈손인가요」, 관리자 2026-12-10·17)
try { T.title = JSON.parse(readFileSync(join(dir, 'song.json'), 'utf8')).title || T.title; } catch {}
const MV = JSON.parse(readFileSync(join(dir, 'mv-lyrics.json'), 'utf8'));
const FOOT = JSON.parse(readFileSync(join(OUT, 'sheet.json'), 'utf8'));
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
// 카포: 쉬운 개방 코드 모양(G → C → D → A → E 순으로 좋다)이 되는 가장 앞의 것, 카포 7 이하
const KEYPC = NAMES.indexOf(T.key.match(/^([A-G]#?)/)[1]) + (/minor/i.test(T.key) ? 3 : 0);
const CAPO = capoArg !== 'auto' ? +capoArg : ['G', 'C', 'D', 'A', 'E'].map(k => (KEYPC % 12 - NAMES.indexOf(k) + 12) % 12).find(c => c <= 7) ?? 0;
const FLATS = { 'A#': 'Bb', 'D#': 'Eb', 'G#': 'Ab' };
const shape = c => c.split('/').map(p => { const m = p.match(/^([A-G]#?)(.*)$/); const n = NAMES[(NAMES.indexOf(m[1]) - CAPO + 120) % 12]; return (FLATS[n] && !m[2].startsWith('m') ? FLATS[n] : n) + m[2]; }).join('/');
// 흔한 개방 코드 운지(6번 줄 → 1번 줄, x = 치지 않음)
const FRETS = { G: '320003', C: 'x32010', D: 'xx0232', Em: '022000', Am: 'x02210', Bm: 'x24432', E: '022100', A: 'x02220', Dm: 'xx0231', F: '133211', B7: 'x21202', Cmaj7: 'x32000', F7: '131211', Bb: 'x13331', 'F#m': '244222', 'C#m': 'x46654', 'G#m': '466444', B: 'x24442', 'D#m': 'x68876', 'F#': '244322', Eb: 'x68886', Ab: '466544' };

const notes = N.notes, chords = N.chords, marks = N.marks;
const LAB = Object.fromEntries(marks.map(([o, l]) => [o, l]));
const bar = b => Math.floor(b / 4);
// 줄 → 음절 노트들
const lines = [];
for (const x of notes) if (x.syl) (lines[x.line] ||= []).push(x);
// 코드를 음절에 붙인다: 코드가 바뀐 자리에서 2박 안에 시작하는 첫 음절, 없으면 반주 마디로
const attached = new Map(), inst = [];
for (const [o, c] of chords) {
  const x = notes.find(n => n.syl && n.b >= o - 0.5 && n.b < o + 2);
  if (x && !attached.has(x)) attached.set(x, c); else if (!x) inst.push([o, c]);
}
// 반주만 있는 구간(전주·간주·후주): 그 앞에 마디 줄로
const barsLine = (from, to) => {
  const out = []; let cur = null;
  for (let b = bar(from); b < bar(to); b++) {
    const here = chords.filter(([o]) => bar(o) === b).map(([, c]) => shape(c));
    out.push(here.length ? here.join(' ') : '%'); if (here.length) cur = here.at(-1);
  }
  return out.length ? '| ' + out.join(' | ') + ' |' : '';
};
const html = [];
// 줄의 구간 = 첫 음절 시각(초)이 들어 있는 곡 구간(theme-song.json sections). 구간이 바뀔 때만 제목
const SEC = { intro: '전주', verse1: '1절', pre1: '', chorus1: '후렴', interlude1: '간주', interlude: '간주', interlude2: '간주', verse3: '3절', pre3: '', chorus3: '후렴', instrumental: '간주', verse2: '2절', pre2: '', chorus2: '후렴', bridge: '브리지', final_chorus: '마지막 후렴', outro: '후주' };
const secOf = t => T.sections.filter(z => z.start - 0.8 <= t).at(-1)?.name;   // 못갖춘마디(구간 시작 조금 전 첫 음)는 다음 구간으로
let prevEnd = 0, prevSec = null;
lines.forEach((xs, li) => {
  if (!xs) return;
  const start = xs[0].b, text = MV[li]?.text || xs.map(x => x.syl).join('');
  const sec = secOf(xs[0].t);
  // 이 줄 전에 반주만 있는 마디가 2마디 넘게 있으면 그 구간 이름과 마디 코드 줄
  // (반주 구간 intro·interlude·instrumental이 그 사이에 있으면 1마디라도 — 「빈손」 간주는 2마디가 안 돼 빠졌었다)
  const instSec = T.sections.find(z => /intro|interlude|inst/i.test(z.name) && Math.abs(z.end - xs[0].t) < 8)?.name;
  if (bar(start) - bar(prevEnd) >= (instSec ? 1 : 2)) {
    const s = barsLine(Math.ceil(prevEnd / 4) * 4, Math.floor(start / 4) * 4) || (instSec ? barsLine(Math.floor(prevEnd / 4) * 4, Math.floor(start / 4) * 4) : '');
    if (s) html.push(`${instSec ? `<h3>${SEC[instSec]}</h3>` : ''}<div class="bars">${s}</div>`);
  }
  if (sec !== prevSec && SEC[sec]) html.push(`<h3>${SEC[sec]}</h3>`);
  prevSec = sec;
  // 띄어쓰기를 살려 낱말 묶음으로
  let k = 0; const words = text.split(/\s+/).map(w => [...w].map(() => xs[k++]).filter(Boolean));
  html.push(`<div class="line">${words.map(ws => `<span class="w">${ws.map(x => `<span class="s">${attached.has(x) ? `<b>${shape(attached.get(x))}</b>` : ''}${x.syl}</span>`).join('')}</span>`).join(' ')}</div>`);
  prevEnd = xs.at(-1).b + xs.at(-1).d;
});
const endBar = Math.ceil(T.duration_s / (60 / N.bpm) / 4) * 4;
const tail = barsLine(Math.ceil(prevEnd / 4) * 4, endBar);
if (tail) html.push(`<h3>후주</h3><div class="bars">${tail}</div>`);

const used = [...new Set(chords.map(([, c]) => shape(c).split('/')[0]))];
const diagram = c => {
  const f = FRETS[c]; if (!f) return `<div class="dg"><div class="cn">${c}</div><div class="nf">운지표 없음</div></div>`;
  const fr = [...f].map(v => v === 'x' ? -1 : +v), max = Math.max(...fr), base = max > 4 ? Math.min(...fr.filter(v => v > 0)) : 1;
  const W = 70, H = 84, sx = 10, sy = 18, gx = (W - 2 * sx) / 5, gy = 13;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  for (let i = 0; i < 6; i++) s += `<line x1="${sx + i * gx}" y1="${sy}" x2="${sx + i * gx}" y2="${sy + 4 * gy}" stroke="#222" stroke-width=".8"/>`;
  for (let j = 0; j <= 4; j++) s += `<line x1="${sx}" y1="${sy + j * gy}" x2="${W - sx}" y2="${sy + j * gy}" stroke="#222" stroke-width="${j === 0 && base === 1 ? 2.4 : .8}"/>`;
  fr.forEach((v, i) => {
    const x = sx + i * gx;
    if (v < 0) s += `<text x="${x}" y="${sy - 4}" font-size="8" text-anchor="middle">×</text>`;
    else if (v === 0) s += `<circle cx="${x}" cy="${sy - 6}" r="2.6" fill="none" stroke="#222" stroke-width=".8"/>`;
    else s += `<circle cx="${x}" cy="${sy + (v - base + .5) * gy}" r="4" fill="#222"/>`;
  });
  if (base > 1) s += `<text x="${W - 2}" y="${sy + 9}" font-size="8" text-anchor="end">${base}</text>`;
  return `<div class="dg"><div class="cn">${c}</div>${s}</svg></div>`;
};
const name = `기타 코드 (카포 ${CAPO})`;
const page = `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${T.title} — ${name}</title>
<style>
@page { size: A4; margin: 12mm 13mm 14mm }
body { font-family: 'Malgun Gothic', 'NanumGothic', sans-serif; color: #111; margin: 0; font-size: 12.5pt }
header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: .3mm solid #111; padding-bottom: 2mm }
h1 { font-size: 22pt; margin: 0 } .sub { font-size: 9.5pt; color: #444 } .meta { font-size: 9pt; text-align: right; line-height: 1.5 }
.capo { margin: 3mm 0 1mm; font-size: 10.5pt } .capo b { font-size: 12pt }
.dgs { display: flex; gap: 2mm; flex-wrap: wrap; margin-bottom: 2mm } .dg { text-align: center } .cn { font-weight: 700; font-size: 10.5pt } .nf { font-size: 7pt; color: #777; width: 70px }
main { columns: 2; column-gap: 9mm; column-rule: .2mm solid #ddd }
h3 { font-size: 10pt; margin: 3.2mm 0 0; color: #a33; break-after: avoid }
.line { line-height: 1; margin: .6mm 0 1.4mm; break-inside: avoid }
.w { display: inline-block; white-space: nowrap; margin-right: .32em }
.s { display: inline-block; position: relative; padding-top: 1.25em }
.s b { position: absolute; top: 0; left: 0; font-size: 10.5pt; color: #1a4f9c; white-space: nowrap }
.bars { font-size: 10pt; color: #1a4f9c; font-weight: 600; margin: 1.4mm 0; letter-spacing: .02em; break-inside: avoid }
footer { margin-top: 5mm; font-size: 7.6pt; color: #555; border-top: .2mm solid #bbb; padding-top: 1.5mm; line-height: 1.45 }
</style>
<header><div><h1>${T.title}</h1><div class="sub">${FOOT.subtitle}</div></div><div class="meta">${name}<br>${FOOT.credit}</div></header>
<div class="capo"><b>카포 ${CAPO}</b> — 원래 조 ${T.key.replace(' major', '').replace(' minor', 'm')}, ${shape(NAMES[KEYPC % 12])} 코드 모양으로 칩니다 · ♩=${Math.round(T.bpm)} · 1절은 손가락으로 펴서(아르페지오), 후렴부터 스트로크</div>
<div class="dgs">${used.map(diagram).join('')}</div>
<main>${html.join('\n')}</main>
<footer>${FOOT.licence}<br>${FOOT.source}</footer></html>`;
const base = join(OUT, `기타-코드-카포${CAPO}`);
writeFileSync(base + '.html', page);
const browser = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const url = pathToFileURL(resolve(base + '.html')).href;
execFileSync(browser, ['--headless', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${resolve(base + '.pdf')}`, url], { stdio: 'ignore' });
execFileSync(browser, ['--headless', '--disable-gpu', '--hide-scrollbars', '--window-size=794,1123', `--screenshot=${resolve(base + '-p1.png')}`, url], { stdio: 'ignore' });
console.log(JSON.stringify({ chords_used: used, instrumental_chords: inst.length, pdf: base + '.pdf', preview: base + '-p1.png' }));
