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
// 같은 곡의 다른 판(기타 버전 등) = <곡 이름>@<판>: theme/versions/<판>/ 의 version.json·mv-edit.json·mv-lyrics.json을 쓴다(song/version.mjs가 만든다).
//   화면 재료(렌더)는 원곡 것을 그대로(work), 나오는 파일 이름만 <work>-<판>.
export function song(ref) {
  const [base, ver] = String(ref).split('@');
  if (ver) { const C = song(base), vd = join(C.dir, 'versions', ver), V = J(join(vd, 'version.json'));
    if (!V) { console.error(`${vd}/version.json 없음 — node motion/films/song/version.mjs ${base} ${ver}`); process.exit(1); }
    return { ...C, ver, V, S: { ...C.S, audio: V.audio, work: `${C.S.work}-${ver}`, title_sub: V.sub }, edit: J(join(vd, 'mv-edit.json')), timing: J(join(vd, 'mv-lyrics.json')), vpath: f => join(vd, f) }; }
  const R = songRef(ref), { film, dir, key } = R, S = J(join(dir, 'song.json'));
  if (!S) { console.error(`${dir}/song.json 없음${songsOf(film).length ? ' — 이 영상의 곡: ' + songsOf(film).map(s => s.ref).join(' · ') : ''}`); process.exit(1); }
  const work = join(OUT, S.work);
  return { ...R, S, work, edit: J(join(dir, 'mv-edit.json')), lyrics: J(join(dir, 'lyrics.json')), timing: J(join(dir, 'mv-lyrics.json')),
    up: J(join(MOTION, 'youtube/uploaded.json'))?.[film]?.[key] || [], path: f => join(dir, f) };
}
// 노래 시각 s → [본편 시각, 장면 번호] (mv-edit.json shots: [노래 시작, 노래 끝, 본편 시작, 메모])
export const filmAt = (E, s) => { const k = E.shots.findIndex(([a, b]) => s >= a && s < b); const i = k < 0 ? E.shots.length - 1 : k; return [E.shots[i][2] + s - E.shots[i][0], i]; };
// 노래의 허브(관리자 2026-12-17): 본편 가로판이 공개됐으면 그것, 아니면(아직이거나 본편 없는 노래) 14분 첫 영상 해설판.
// 노래 영상의 설명 첫 줄·고정 댓글 첫 줄·최종 화면 첫 칸이 이것을 가리킨다(sheet.mjs, stages links).
export function hubOf(film, filmTitle) {
  const U = J(join(MOTION, 'youtube/uploaded.json')) || {}, h = film ? U[film]?.h : null;
  if (h?.id && [h.privacy, h.status].includes('public')) return { id: h.id, kind: 'film', ko: `📺 이 노래가 나온 영상 「${h.title || filmTitle || film}」` };   // 문구는 본편 공개 때(2026-12-15) 쓴 그대로
  return { id: U.film?.['ko-narr']?.id || U.film?.ko?.id, kind: '14min', ko: '🎬 성경 전체 이야기, 14분 영상' };
}
export const kst = d => new Date(+d + 9 * 3600e3);
export const isSundayKST = iso => kst(new Date(iso)).getUTCDay() === 0;
// Suno 낱말 정렬 → 가사 줄 [{ text, start, end }] — 줄바꿈으로 나누고, 정렬기가 같은 줄을 두 번 잡으면(「텅 빈 배 위에」) 하나로
export function alignLines(A) {
  const lines = []; let cur = null;
  for (const w of A.words) w.word.split('\n').forEach((p, i) => {
    if (i > 0 || !cur) { if (cur) lines.push(cur); cur = { text: '', start: w.start_s, end: w.end_s }; }
    cur.text += p; if (p.trim()) cur.end = w.end_s; });
  if (cur) lines.push(cur);
  const L = [];
  for (const l of lines) { l.text = l.text.trim(); if (!l.text) continue; const prev = L.at(-1);
    if (prev && prev.text.replace(/\s/g, '') === l.text.replace(/\s/g, '')) { prev.end = l.end; continue; } L.push(l); }
  return L;
}
// 줄 → 화면 시각: 한 박(lead) 먼저 나타나 다음 줄까지(멀면 끝 + 1.4 s). s·e = 실제 부르기 시작·끝
export const lineTimes = (L, lead) => L.map((l, i) => { const nx = L[i + 1]; const a = +(l.start - lead).toFixed(2);
  const b = +(nx && nx.start - l.end <= 2.5 ? nx.start - lead : l.end + 1.4).toFixed(2); return { text: l.text, a, b, s: +l.start.toFixed(2), e: +l.end.toFixed(2) }; });
// 세로 전곡(vfull)의 창과 가사 — 영상(build.mjs)과 자막(captions.mjs)이 같은 계산을 쓴다. 따로 두었을 때 captions가 vfull.cut(뺀 구간)을 몰라
// 「love」 한국어 세로 자막이 한 줄(약 7초) 앞서 공개됐다(2026-12-22에 찾음).
//   → { a, b, cut, gone, lines: [가사 줄 + i(원래 줄 번호), 시각 = 뺀 뒤의 노래 시각] }. 영상 시각 = l.a - a.
export function vfullPlan(E, LY, max = 179.5) {
  const cut = E.vfull?.cut && [E.vfull.cut].flat(), gone = cut ? cut.reduce((s, c) => s + c.to - c.from, 0) : 0, L = LY.map((l, i) => ({ ...l, i }));
  const sung = l => l.s ?? l.a + .3, mv = (l, d) => ({ ...l, a: +(l.a - d).toFixed(2), b: +(l.b - d).toFixed(2), ...(l.s != null ? { s: l.s - d, e: l.e - d } : {}) });
  // 가사는 뺀 뒤의 시각으로 옮긴다 — 빼기 전에 새기면 자리(위·아래)가 앞뒤 따로 매겨져 이음매에서 두 줄이 겹친다(2026-12-22)
  const lines = cut ? L.filter(l => !cut.some(c => sung(l) >= c.from && sung(l) < c.to)).map(l => { const nx = cut.find(c => c.from > sung(l));   // 빼는 자리 앞 줄은 이음매에서 끝낸다
    return mv({ ...l, b: nx ? Math.min(l.b, nx.from + .4) : l.b }, cut.filter(c => c.to <= sung(l)).reduce((s, c) => s + c.to - c.from, 0)); }) : L;
  const MAX = max + gone, lo = Math.max(0, LY[0].a - 1.2), hi = LY.at(-1).b + .6, spare = MAX - (hi - lo);
  if (spare < 3) { console.error(`가사만 ${(hi - lo).toFixed(1)} s — ${MAX} s 안에 못 넣는다`); process.exit(1); }
  const pre = Math.min(lo, spare * .4), post = Math.min(E.duration - hi, spare - pre);
  return { a: +(lo - pre).toFixed(2), b: +(hi + post).toFixed(2), cut, gone, lines };
}
// 가사 덩이 — theme-song.json sections로 나누고(악기만인 구간은 뺌), 앞뒤 같은 이름(1절+프리)은 한 덩이. page.mjs·release.mjs가 같이 쓴다
export const sectionLabel = n => /^verse(\d)/.test(n) ? `${n.match(/\d/)[0]}절` : /^pre(\d)/.test(n) ? `${n.match(/\d/)[0]}절` : n === 'final_chorus' ? '마지막 후렴' : /^chorus/.test(n) ? '후렴' : n === 'bridge' ? '브리지' : n === 'outro' ? '끝' : null;   // outro는 부르는 줄이 있을 때만 덩이가 된다(「love」 끝 줄이 발매 가사에서 빠졌다, 2026-12-22)
export function lyricBlocks(C, T) {
  const blocks = [], at = l => l.s ?? l.a + 0.4;   // a = 한 박 먼저 뜨는 화면 시각, s = 실제로 부르기 시작
  for (const s of T?.sections || []) {
    const L = sectionLabel(s.name); if (!L) continue;
    const lines = (C.timing || []).filter(l => at(l) >= s.start - 1.2 && at(l) < s.end).map(l => l.text);
    if (!lines.length) continue;
    const last = blocks.at(-1); if (last && last.L === L) last.lines.push(...lines); else blocks.push({ L, lines });
  }
  return blocks;
}
