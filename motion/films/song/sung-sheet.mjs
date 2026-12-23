#!/usr/bin/env node
// 다른 언어로 부르는 판(tasks/sung.md)의 유튜브 올리기 표 — 국제 채널, 그 언어 제목·설명·태그 (관리자 2026-12-18 「바로 공개해」)
//   node motion/films/song/sung-sheet.mjs <film>[:<곡>] <code>   → theme/versions/<code>/youtube.json
//   문구는 versions/<code>/copy.json(그 언어로 쓴 것 — 사람이 쓰고 검수), 가사는 그 판 mv-lyrics.json(부른 그대로), 구간 빈 줄은 theme-song.json sections.
//   영상 네 개: sung-<code>(세로 전곡 = 쇼츠, 주력) · sung-<code>-h(가로) · sung-<code>-guitar · sung-<code>-guitar-h — 판(version.json)이 있는 것만.
//   서로 링크는 uploaded.json <film>.<곡 key>에 id가 있는 것만 넣는다 → 다 올린 뒤 다시 돌려 설명을 고친다.
//   node motion/films/song/sung-sheet.mjs <film> <code> comment [키…] → 채널 댓글(entry.comment)을 API로(50단위) — 이미 채널 댓글이 있으면 건너뜀.
//     쇼츠 페이지엔 댓글 창이 안 열려(창 폭) 스크립트로 못 달았고, 브라우저는 한국 채널로 다는 함정이 있다(활성 채널). 고정은 국제 채널 「고급 기능」(휴대전화 인증) 뒤에만.
//   node motion/films/song/sung-sheet.mjs <film> <code> api [키…] [--dry] → 국제 채널(토큰 global) 제목·설명·태그·언어 + 세로판 표지(썸네일) — 50+50단위/편
import { existsSync, readFileSync } from 'node:fs';
import { accessToken } from '../../youtube/yt-token.mjs';
import { join } from 'node:path';
import { song, J, W, MOTION } from './lib.mjs';

const [ref, code, cmd, ...rest] = process.argv.slice(2), dry = rest.includes('--dry'), only = rest.filter(a => !a.startsWith('--'));
if (!ref || !code) { console.error('사용: sung-sheet.mjs <film>[:<곡>] <code>'); process.exit(2); }
const C = song(ref), vd = C.path(join('versions', code)), CP = J(join(vd, 'copy.json'));
if (!CP) { console.error(`${vd}/copy.json 없음 — 그 언어 제목·설명 문구(tasks/sung.md 6)`); process.exit(1); }
const U = (J(join(MOTION, 'youtube/uploaded.json')) || {})[C.film]?.[C.key] || [];
const idOf = k => U.find(r => r.key === k)?.id;
const TS = J(C.path('theme-song.json')) || {};
const lyricsOf = ver => { const L = J(C.path(`versions/${ver}/mv-lyrics.json`)) || [], out = [];
  // 원곡 구간 경계(줄 번호)로 빈 줄 — 판마다 줄 순서가 같다(version.mjs --lang)
  const O = C.timing || [], at = l => l.s ?? l.a + .4, sec = O.map(l => (TS.sections || []).findIndex(s => at(l) >= s.start - 1.2 && at(l) < s.end));
  L.forEach((l, i) => { if (i && sec[i] !== sec[i - 1]) out.push(''); out.push(l.text); });
  return out.join('\n'); };
const vids = [
  { key: `sung-${code}`, ver: code, file: `${C.S.work}-${code}-vfull-1440.mp4`, kind: 'vfull', thumb: CP.thumbs?.vfull },
  { key: `sung-${code}-h`, ver: code, file: `${C.S.work}-${code}-1440.mp4`, kind: 'h', thumb: CP.thumbs?.h },
  { key: `sung-${code}-guitar`, ver: `${code}-guitar`, file: `${C.S.work}-${code}-guitar-vfull-1440.mp4`, kind: 'vfull', guitar: true, thumb: CP.thumbs?.guitar_vfull },
  { key: `sung-${code}-guitar-h`, ver: `${code}-guitar`, file: `${C.S.work}-${code}-guitar-1440.mp4`, kind: 'h', guitar: true, thumb: CP.thumbs?.guitar_h },
].filter(v => existsSync(C.path(`versions/${v.ver}/version.json`)));
const links = self => CP.links.map(([k, label]) => k === 'hub' ? `${label}: https://youtu.be/${CP.hub}` : (k !== self && idOf(k) ? `${label}: https://youtu.be/${idOf(k)}` : null)).concat(CP.playlist ? [`${CP.playlist[1]}: https://www.youtube.com/playlist?list=${CP.playlist[0]}`] : []).filter(Boolean);
const out = { _about: `「${C.S.title}」 ${code} 부르는 판 — 국제 채널 올리기 표. sung-sheet.mjs가 만든다(손대지 말 것, copy.json을 고친다)` };
for (const v of vids) {
  const title = CP.titles[v.key.replace(`sung-${code}`, 'main').replace('main-', '')] || CP.titles.main;
  if ([...title].length > 100) { console.error(`! ${v.key} 제목 ${[...title].length}자 — 100자 넘음`); process.exit(1); }
  const desc = [...links(v.key), '', CP.lead, v.guitar ? CP.guitar_line : null, '', ...CP.read, '', CP.site, '', CP.lyrics_head, lyricsOf(v.ver), '', CP.credit, '', CP.hashtags].filter(x => x !== null).join('\n');
  if (desc.length > 5000) { console.error(`! ${v.key} 설명 ${desc.length}자`); process.exit(1); }
  out[v.key] = { id: idOf(v.key) || null, channel: 'global', path: `out/${v.file}`, file: v.file, kind: v.kind, thumbnail: v.thumb ? `films/${C.film}/sound/${C.key}/thumbs/${v.thumb}.jpg` : null,
    category: '10', default_language: code, title, description: desc, tags: CP.tags, ai: true, made_for_kids: false,
    // 고정 댓글(tasks/links.md 규칙: 허브 먼저, 남는 줄은 판끼리) — 허브 줄엔 본편 제목을 글로(쇼츠 댓글 링크는 안 눌린다)
    comment: [`📺 ${CP.links[0][1].replace(/^📺 /, '')}: “${CP.hub_title}” 👉 https://youtu.be/${CP.hub}`,
      ...CP.links.slice(1).filter(([k]) => k !== v.key && idOf(k)).map(([k, label]) => `${label} 👉 https://youtu.be/${idOf(k)}`)].join('\n') };
}
W(join(vd, 'youtube.json'), out);
console.log(`${vd}/youtube.json — ${Object.keys(out).length - 1}편`); for (const [k, e] of Object.entries(out)) if (e.title) console.log(` ${k}: ${e.title} (${[...e.title].length}자, 설명 ${e.description.length}자${e.id ? ', ' + e.id : ''})`);

if (cmd === 'api') {
  const tok = await accessToken('global');
  const api = async (p, o = {}) => { const r = await fetch(p.startsWith('http') ? p : 'https://www.googleapis.com/youtube/v3/' + p, { ...o, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', ...(o.headers || {}) } });
    const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${j.error?.message}`); return j; };
  for (const [k, e] of Object.entries(out)) { if (!e.title || (only.length && !only.includes(k))) continue;
    if (!e.id) { console.log(`${k}: 아직 안 올림(uploaded.json)`); continue; }
    const v = (await api(`videos?part=snippet&id=${e.id}`)).items?.[0]; if (!v) { console.log(`${k}: ${e.id} 없음 — 국제 채널 영상인가?`); continue; }
    const body = { id: e.id, snippet: { title: e.title, description: e.description, tags: e.tags, categoryId: e.category, defaultLanguage: code, defaultAudioLanguage: code } };
    console.log(`${k} ${e.id}: ${e.title}${dry ? ' (dry)' : ''}`); if (dry) continue;
    await api('videos?part=snippet', { method: 'PUT', body: JSON.stringify(body) });
    if (e.kind === 'vfull' && e.thumbnail) {   // 쇼츠는 올리기 창에 표지 칸이 없다 → API로(9:16 표지를 받는다, 2026-12-17)
      await api('https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=' + e.id, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: readFileSync(join(MOTION, e.thumbnail)) });
      console.log('  표지 ← ' + e.thumbnail); } }
}

if (cmd === 'comment') {
  const tok = await accessToken('global'), H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  const me = (await (await fetch('https://www.googleapis.com/youtube/v3/channels?part=id&mine=true', { headers: H })).json()).items[0].id;
  for (const [k, e] of Object.entries(out)) { if (!e.comment || !e.id || (only.length && !only.includes(k))) continue;
    const th = await (await fetch(`https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${e.id}&maxResults=50`, { headers: H })).json();
    if ((th.items || []).some(t => t.snippet.topLevelComment.snippet.authorChannelId?.value === me)) { console.log(`${k}: 채널 댓글 있음 — 건너뜀`); continue; }
    if (dry) { console.log(`${k}: (dry)\n${e.comment}`); continue; }
    const r = await fetch('https://www.googleapis.com/youtube/v3/commentThreads?part=snippet', { method: 'POST', headers: H, body: JSON.stringify({ snippet: { videoId: e.id, topLevelComment: { snippet: { textOriginal: e.comment } } } }) });
    const j = await r.json(); console.log(`${k} ${e.id}: ${r.ok ? '댓글 ' + j.id : '실패 ' + j.error?.message}`); }
}
