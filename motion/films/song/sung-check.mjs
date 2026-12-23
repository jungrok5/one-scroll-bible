#!/usr/bin/env node
// 다른 언어 커버 시안이 원곡 선율 자리에 가사를 얹었는지 — 줄 시작 시각을 원곡과 견준다 (Suno 듣기 도구는 못 잡는다)
//   node motion/films/song/sung-check.mjs <곡> <시안 정렬.json> [더…]      정렬 = Suno audio-lyrics-alignment(무료), theme 폴더 기준 경로도 됨
// 「love」 영어 1번(2026-12-22): 「Under the broom tree」를 4.7초 끌어 다음 줄들이 한 줄씩 밀리고 마지막 줄은 간주에 얹혔다 — 낱말은 다 맞아
// 「이상한 순간 없음」으로 통과했고 관리자가 「후렴부분 이상해」로 찾았다. 2·3·4번은 원곡과 같은 자리였다. → 시안을 들려드리기 전에 넷 다 이걸로 거른다.
// 보는 것: 줄 사이 간격(이 줄 시작 → 다음 줄 시작)이 원곡보다 1.5초 넘게 다르거나, 줄 길이가 원곡의 2배를 넘으면 !. 악기만인 간주가 길어진 것(구간 경계)은 노래 문제가 아닐 수 있다.
import { existsSync } from 'node:fs';
import { song, J, alignLines } from './lib.mjs';
const [ref, ...files] = process.argv.slice(2); if (!ref || !files.length) { console.error('사용: sung-check.mjs <곡> <정렬.json> …'); process.exit(2); }
const C = song(ref), O = alignLines(J(C.path('lyrics-alignment.json'))); let bad = 0;
for (const f of files) { const L = alignLines(J(existsSync(C.path(f)) ? C.path(f) : f));
  if (L.length !== O.length) { console.log(`✗ ${f}: 줄 ${L.length} ≠ 원곡 ${O.length}`); bad++; continue; }
  const out = O.flatMap((o, i) => { const n = O[i + 1], g = n ? (L[i + 1].start - L[i].start) - (n.start - o.start) : 0, len = L[i].end - L[i].start, ol = o.end - o.start, long = len > 3 && len > 2 * ol;
    return Math.abs(g) > 1.5 || long ? [`  ! ${L[i].start.toFixed(1)}s 「${L[i].text}」 다음 줄까지 원곡보다 ${g > 0 ? '+' : ''}${g.toFixed(1)}s${long ? ` · 줄 길이 ${len.toFixed(1)}s(원곡 ${ol.toFixed(1)}s)` : ''}`] : []; });
  console.log(`${out.length ? '✗' : '✓'} ${f}${out.length ? ` — 밀린 줄 ${out.length}` : ''}`); out.forEach(x => console.log(x)); if (out.length) bad++; }
process.exit(bad ? 1 : 0);
