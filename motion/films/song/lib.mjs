// 주제곡 공정 공용 (관리자 2026-12-10 「지금 과정은 전체 공정으로 만들어서 다음에도 쭉 같은 일 하도록 — 영상 공정 도구처럼」)
// 곡 하나 = motion/films/<film>/sound/theme/ : song.json(곡·영상 정보) · mv-edit.json(장면 편집표) · lyrics.json(가사 줄 id) ·
//   mv-lyrics.json(줄 시각) · i18n/<code>.json(가사·글 번역) · thumbs.json(썸네일) · youtube.json·social.json(올릴 글, sheet.mjs가 만든다)
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const ROOT = resolve(import.meta.dirname, '../../..'), MOTION = join(ROOT, 'motion'), OUT = join(MOTION, 'out');
export const J = f => existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
export const W = (f, o) => writeFileSync(f, JSON.stringify(o, null, 1) + '\n');
export function song(film) {
  if (!film) { console.error('film 이름이 필요하다 (예: kingdom)'); process.exit(1); }
  const dir = join(MOTION, 'films', film, 'sound/theme'), S = J(join(dir, 'song.json'));
  if (!S) { console.error(`${dir}/song.json 없음`); process.exit(1); }
  const work = join(OUT, S.work);
  return { film, dir, S, work, edit: J(join(dir, 'mv-edit.json')), lyrics: J(join(dir, 'lyrics.json')), timing: J(join(dir, 'mv-lyrics.json')),
    up: J(join(MOTION, 'youtube/uploaded.json'))?.[film]?.theme || [], path: f => join(dir, f) };
}
// 노래 시각 s → [본편 시각, 장면 번호] (mv-edit.json shots: [노래 시작, 노래 끝, 본편 시작, 메모])
export const filmAt = (E, s) => { const k = E.shots.findIndex(([a, b]) => s >= a && s < b); const i = k < 0 ? E.shots.length - 1 : k; return [E.shots[i][2] + s - E.shots[i][0], i]; };
export const kst = d => new Date(+d + 9 * 3600e3);
export const isSundayKST = iso => kst(new Date(iso)).getUTCDay() === 0;
