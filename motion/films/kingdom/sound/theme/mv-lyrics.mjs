// 「빈손」 노래 영상 가사 자막 — Suno lyrics-alignment(낱말 시각) → 줄 시각 (관리자 #216·#217, 2026-12-09)
//   node motion/films/kingdom/sound/theme/mv-lyrics.mjs <alignment.json>   → mv-lyrics.json (같은 폴더)
// 정렬기가 「텅 빈 배 위에」·「빈손인 죄인을」을 두 번씩 잡는다(theme-song.json listen_notes) — 같은 줄이 이어서 나오면 하나로 합친다.
// 줄은 첫 낱말 0.3 s 앞에 나타나 다음 줄이 나타날 때까지, 다음 줄이 멀면(> 2.5 s) 마지막 낱말 끝 + 1.4 s에서 사라진다.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const A = JSON.parse(readFileSync(process.argv[2], 'utf8')), lines = [];
let cur = null;
for (const w of A.words) {
  const parts = w.word.split('\n');
  parts.forEach((p, i) => {
    if (i > 0 || !cur) { if (cur) lines.push(cur); cur = { text: '', start: w.start_s, end: w.end_s }; }
    cur.text += p; if (p.trim()) cur.end = w.end_s;
  });
}
if (cur) lines.push(cur);
const L = [];
for (const l of lines) { l.text = l.text.trim(); if (!l.text) continue; const prev = L[L.length - 1];
  if (prev && prev.text.replace(/\s/g, '') === l.text.replace(/\s/g, '')) { prev.end = l.end; continue; } L.push(l); }
const out = L.map((l, i) => { const nx = L[i + 1]; const a = +(l.start - .3).toFixed(2);
  const b = +(nx && nx.start - l.end <= 2.5 ? nx.start - .3 : l.end + 1.4).toFixed(2); return { text: l.text, a, b }; });
writeFileSync(join(import.meta.dirname, 'mv-lyrics.json'), JSON.stringify(out, null, 1) + '\n');
console.log(out.map(x => `${x.a.toFixed(1)}–${x.b.toFixed(1)}  ${x.text}`).join('\n'));
