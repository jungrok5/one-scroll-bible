// 주제곡 공정 공용 (관리자 2026-12-10 「지금 과정은 전체 공정으로 만들어서 다음에도 쭉 같은 일 하도록 — 영상 공정 도구처럼」)
// 곡 하나 = motion/films/<film>/sound/theme[-<곡>]/ : song.json(곡·영상 정보) · mv-edit.json(장면 편집표) · lyrics.json(가사 줄 id) ·
//   mv-lyrics.json(줄 시각) · i18n/<code>.json(가사·글 번역) · thumbs.json(썸네일) · youtube.json·social.json(올릴 글, sheet.mjs가 만든다)
import { readFileSync, existsSync, writeFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const ROOT = resolve(import.meta.dirname, '../../..'), MOTION = join(ROOT, 'motion'), OUT = join(MOTION, 'out');
export const J = f => existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
export const W = (f, o) => writeFileSync(f, JSON.stringify(o, null, 1) + '\n');
// 영상 하나에 곡 여러 개 (관리자 2026-12-13 「영상에 곡 하나만 다루는 건 여러 개 가능하도록」):
//   곡 이름(ref) = <film>        → 첫 곡  motion/films/<film>/sound/theme/        · uploaded.json <film>.theme
//                  <film>:<곡>   → 다른 곡 motion/films/<film>/sound/theme-<곡>/  · uploaded.json <film>["theme-<곡>"]
//   <곡>은 짧은 영문 소문자(예: kingdom:door). 모든 song/ 도구는 <film> 자리에 이 ref를 받는다.
export function songRef(ref) {
  if (!ref) { console.error('곡 이름이 필요하다 (예: kingdom · kingdom:door)'); process.exit(1); }
  const [film, slug = null, extra] = String(ref).split(':');
  if (extra !== undefined || !film || (slug !== null && !/^[a-z0-9][a-z0-9-]*$/.test(slug))) { console.error(`곡 이름 「${ref}」 — <film> 또는 <film>:<영문 소문자>`); process.exit(1); }
  const key = slug ? `theme-${slug}` : 'theme', rel = `motion/films/${film}/sound/${key}`;
  return { ref: String(ref), film, slug, key, rel, dir: join(ROOT, rel) };
}
// 그 영상의 곡들 — [{ ref, key, dir, title }]
export function songsOf(film) {
  const base = join(MOTION, 'films', film, 'sound');
  return (existsSync(base) ? readdirSync(base) : []).filter(d => /^theme(-[a-z0-9-]+)?$/.test(d) && existsSync(join(base, d, 'song.json')))
    .map(d => ({ ref: d === 'theme' ? film : `${film}:${d.slice(6)}`, key: d, dir: join(base, d), title: J(join(base, d, 'song.json'))?.title || null }));
}
export function song(ref) {
  const R = songRef(ref), { film, dir, key } = R, S = J(join(dir, 'song.json'));
  if (!S) { console.error(`${dir}/song.json 없음${songsOf(film).length ? ' — 이 영상의 곡: ' + songsOf(film).map(s => s.ref).join(' · ') : ''}`); process.exit(1); }
  const work = join(OUT, S.work);
  return { ...R, S, work, edit: J(join(dir, 'mv-edit.json')), lyrics: J(join(dir, 'lyrics.json')), timing: J(join(dir, 'mv-lyrics.json')),
    up: J(join(MOTION, 'youtube/uploaded.json'))?.[film]?.[key] || [], path: f => join(dir, f) };
}
// 노래 시각 s → [본편 시각, 장면 번호] (mv-edit.json shots: [노래 시작, 노래 끝, 본편 시작, 메모])
export const filmAt = (E, s) => { const k = E.shots.findIndex(([a, b]) => s >= a && s < b); const i = k < 0 ? E.shots.length - 1 : k; return [E.shots[i][2] + s - E.shots[i][0], i]; };
export const kst = d => new Date(+d + 9 * 3600e3);
export const isSundayKST = iso => kst(new Date(iso)).getUTCDay() === 0;
