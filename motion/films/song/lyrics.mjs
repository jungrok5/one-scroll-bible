// 가사 줄 시각과 줄 id — Suno lyrics-alignment(낱말 시각) → mv-lyrics.json(줄 시각) + lyrics.json(줄 id·번역 열쇠)
//   node motion/films/song/lyrics.mjs <film>      (읽는 것: theme/lyrics-alignment.json — Suno audio-lyrics-alignment 결과 그대로, 무료)
// 정렬기가 같은 줄을 두 번씩 잡기도 한다(「텅 빈 배 위에」) — 같은 줄이 이어서 나오면 하나로 합친다.
// 줄은 첫 낱말보다 한 박 먼저 나타난다(따라 부르기 — 관리자 2026-12-15 「가사가 살짝 미리 나와야 따라 부르기 좋거든」; song.json mv.lyric_lead_s로 바꿈,
// 기본 = 60/bpm, 「빈손」 70 bpm → 0.86 s). 다음 줄이 나타날 때까지 두고, 다음 줄이 멀면(> 2.5 s) 마지막 낱말 끝 + 1.4 s에서 사라진다.
// s·e = 부르기 시작·끝(build.mjs가 앞 줄을 아직 부르는 동안 다음 줄을 아래에 작게 미리 보여 줄 때 쓴다).
// lyrics.json: 같은 말은 같은 id(후렴 반복), 이미 있는 id·echo(성경 구절)는 그대로 둔다 — echo는 손으로 적는다(번역이 그 성경 낱말을 따르게).
import { song, J, W } from './lib.mjs';

const C = song(process.argv[2]), A = J(C.path('lyrics-alignment.json'));
if (!A) { console.error('theme/lyrics-alignment.json 없음 — Suno audio-lyrics-alignment(clip id = song.json clip)'); process.exit(1); }
const lines = []; let cur = null;
for (const w of A.words) {
  w.word.split('\n').forEach((p, i) => {
    if (i > 0 || !cur) { if (cur) lines.push(cur); cur = { text: '', start: w.start_s, end: w.end_s }; }
    cur.text += p; if (p.trim()) cur.end = w.end_s;
  });
}
if (cur) lines.push(cur);
const L = [];
for (const l of lines) { l.text = l.text.trim(); if (!l.text) continue; const prev = L.at(-1);
  if (prev && prev.text.replace(/\s/g, '') === l.text.replace(/\s/g, '')) { prev.end = l.end; continue; } L.push(l); }
const TS = J(C.path('theme-song.json')), LEAD = C.S.mv?.lyric_lead_s ?? +(60 / (TS?.bpm || C.S.bpm || 70)).toFixed(2);
const out = L.map((l, i) => { const nx = L[i + 1]; const a = +(l.start - LEAD).toFixed(2);
  const b = +(nx && nx.start - l.end <= 2.5 ? nx.start - LEAD : l.end + 1.4).toFixed(2); return { text: l.text, a, b, s: +l.start.toFixed(2), e: +l.end.toFixed(2) }; });
W(C.path('mv-lyrics.json'), out);
const old = C.lyrics || { lines: [] }, byText = new Map(old.lines.map(l => [l.ko, l])), ids = new Map();
let n = old.lines.length;
for (const l of out) if (!ids.has(l.text)) ids.set(l.text, byText.get(l.text) || { id: 'L' + String(++n).padStart(2, '0'), ko: l.text });
W(C.path('lyrics.json'), { _about: old._about || '가사 줄 id(번역 열쇠, 같은 말이 다시 나오면 같은 id). echo = 이 줄이 기대는 성경 구절(번역은 그 언어 성경의 낱말을 따른다). 시각은 mv-lyrics.json.',
  song: C.S.title, film_title: C.S.film_title, lines: [...ids.values()], sung: out.map(l => ids.get(l.text).id) });
console.log(out.map(x => `${x.a.toFixed(1)}–${x.b.toFixed(1)}  ${ids.get(x.text).id}  ${x.text}`).join('\n'));
