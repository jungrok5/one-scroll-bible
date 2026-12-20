// Cross-links of one film: which of its videos must point to which (description, pinned comment, end screen, related video) —
// the film, its Shorts, its theme song (single, 1-hour, song Shorts) and the 14-min film that brings most viewers.
// (관리자 2026-12-15 「kingdom」: "주제곡 링크도 잘 걸어줘 댓글이든 설명이든 다음영상이든. 전략적으로 촘촘히" — the film pipeline had no
//  step that linked a film to its theme song; only the song pointed at the film, and the film was not out yet.)
//   node motion/youtube/crosslinks.mjs <film>            → the map: every surface and the links it must carry (no API)
//   node motion/youtube/crosslinks.mjs <film> --check    → reads every description (videos.list, 1 unit per 50) and marks each link
//        ✓ there · ✗ missing · … target not uploaded yet; writes motion/out/<film>-crosslinks.json (the after-stage gate reads it)
// Scope: one film's family. Channel-level lines (Korean ↔ international channel, 14-min ↔ 400년) are xlinks.mjs/xlinks.json.
// Pinned comments, end screens and related videos cannot be read by the API: they are checked from uploaded.json records
// (pinned_comment / end_screen / related), which the Studio helpers write when they are set.
//
// THE STRATEGY — the 14-min narrated film is the HUB (2026-11-16: 2,026 of the channel's 2,061 long-form hours, +498 subscribers);
// every film is a spoke that leads in and out of it, and the theme song is a side door into the film. Only clickable paths count:
// a Short's description and comments are NOT clickable — its one real link is the related video (sheet brief).
// - 14-min → newest film: end-screen card, pinned comment first line, description first line (rule endscreen-newest, standing OK).
// - film (landscape) → 14-min: end-screen card (with subscribe) + a description line "처음이시면 성경 전체 이야기 14분";
//   film → song: description (single + 1-hour), pinned comment line, a second end-screen element.
// - film (portrait, a long video — not a Short) → 14-min + song in the description and end screen.
// - film's Shorts → related video = the film's landscape cut (text line 1 says so — rule shorts-to-long-text).
// - song single / 1-hour → the film: description line 1 + pinned comment line once the film is out; song single end screen → film.
//   Song Shorts keep related = the song single (they are found by people who want the song).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out');
const args = process.argv.slice(2), film = args.find(a => !a.startsWith('--')), CHECK = args.includes('--check');
if (!film) { console.error('usage: crosslinks.mjs <film> [--check]'); process.exit(1); }
const U = JSON.parse(readFileSync(join(HERE, 'uploaded.json'), 'utf8')), F = U[film] || {};
const ENGINE = 'wrEYqvOU1O8';   // the 14-min narrated film (rules endscreen-newest)
// the portrait cut: skipped (long format default / owner kept it private — stages.mjs skipV), a long video (portrait_long '올림'), or a Short (format short)
const S = await import('../films/pipeline/stages.mjs'), C = S.ctx(film), VM = S.skipV(C) ? 'skip' : S.isPortraitLong(C) ? 'long' : 'short';
const T = Object.fromEntries((F.theme || []).filter(x => x.key).map(x => [x.key, x]));
const node = (key, label, id, kind) => ({ key, label, id: id || null, kind });
const N = [node('h', '본편 가로', F.h?.id, 'film'), ...(VM === 'skip' ? [] : [node('v', '본편 세로', F.v?.id, 'film')]),
  ...Object.entries(F.clips || {}).filter(([k, x]) => x && typeof x === 'object' && x.id).map(([k, x]) => node('clip:' + k, '쇼츠 ' + k, x.id, 'clip')),
  ...['single', 'loop60'].map(k => node('song:' + k, k === 'single' ? '주제곡 한 번' : '주제곡 1시간', T[k]?.id, 'song')),
  ...Object.keys(T).filter(k => k.startsWith('short-')).map(k => node('song:' + k, '주제곡 쇼츠 ' + k.slice(6), T[k].id, 'songshort')),
  node('engine', '14분 해설판', ENGINE, 'engine')];
// planned clips that are not uploaded yet still belong on the map (so the gap shows)
try { const { shortsOf } = await import('../films/lib-shorts.mjs'); for (const s of shortsOf(film).list) if (!N.find(n => n.key === 'clip:' + s.id)) N.push(node('clip:' + s.id, '쇼츠 ' + s.id, null, 'clip')); } catch { }
const by = k => N.find(n => n.key === k), url = n => n?.id ? `youtu.be/${n.id}` : null;
// surface → targets; where: desc (description must contain the id) · pin (pinned comment) · end (end screen) · related (Shorts related video)
const want = [];
const W = (from, where, to, why) => want.push({ from, where, to, why });
W('engine', 'end', 'h', '허브 → 새 본편 카드(rule endscreen-newest)'); W('engine', 'pin', 'h', '허브 고정 댓글 첫 줄 → 새 본편'); W('engine', 'desc', 'h', '허브 설명 첫 줄 → 새 본편');
W('h', 'end', 'engine', '본편 최종 화면: 14분 + 구독'); W('h', 'desc', 'engine', '본편 설명 — 처음이시면 성경 전체 이야기 14분');
W('h', 'desc', 'song:single', '같은 이야기의 노래'); W('h', 'desc', 'song:loop60', '1시간 듣기 — 채널에 오래 머묾');
W('h', 'pin', 'song:single', '고정 댓글 노래 줄'); W('h', 'end', 'song:single', '본편 최종 화면 두 번째: 노래');
if (VM === 'long') { W('v', 'desc', 'engine', '세로 본편 → 14분'); W('v', 'desc', 'song:single', '세로 본편 → 노래'); W('v', 'end', 'engine', '세로 본편 최종 화면: 14분'); }
else if (VM === 'short') W('v', 'related', 'engine', '쇼츠 본편의 눌리는 길 = 관련 동영상 14분(rule shorts-to-long-text)');
for (const c of N.filter(n => n.kind === 'clip')) W(c.key, 'related', 'h', '쇼츠의 유일한 눌리는 길 = 본편 가로(rule shorts-to-long-text)');
for (const s of N.filter(n => n.kind === 'song')) { W(s.key, 'desc', 'h', '노래 → 이 노래가 나온 본편(설명 첫 줄)');
  W(s.key, 'pin', 'h', '노래 고정 댓글에 본편 줄(본편 공개 뒤 — comments.json에 넣고 yt-api.mjs pin-line <id> "📺" "<줄>")'); }
for (const s of N.filter(n => n.kind === 'songshort')) W(s.key, 'related', 'song:single', '노래 쇼츠 → 전곡');
W('song:single', 'end', 'h', '노래 최종 화면에 본편');
// rule yt-surfaces (관리자 2026-12-20 "다 하자"): cards, the playlist on the end screen, ?list= links, the subscribe-confirm line,
// the channel home highlight for returning subscribers and the community post (no polls)
W('engine', 'card', 'h', '허브의 그 시대 장면에 새 본편 카드(스튜디오 정보 카드 → uploaded.json film.ko-narr.cards)');
W('engine', 'list', 'h', '허브 설명의 새 본편 링크에 ?list=본편 모아 보기(desc-links.mjs)'); W('h', 'list', 'engine', '본편 설명의 14분 링크에 ?list=(desc-links.mjs)');
W('h', 'sub', 'h', '본편 설명에 구독 확인 줄(desc-links.mjs)'); W('h', 'endpl', 'h', '본편 최종 화면에 재생목록 「본편 모아 보기」');
for (const k of ['song:single', 'song:loop60']) W(k, 'sub', k, '노래 설명에 구독 확인 줄(desc-links.mjs)');
W('engine', 'hl', 'h', '채널 홈 「하이라이트(재방문 구독자 대상)」 = 새 본편(스튜디오 → uploaded.json _channel_ko.returning_highlight)');
W('h', 'post', 'h', '공개 날 커뮤니티 게시물(투표 없음, 글은 관리자 확인 → uploaded.json {film}.community_post)');

let desc = {};
if (CHECK) {
  const ids = [...new Set(N.map(n => n.id).filter(Boolean))];
  const { accessToken } = await import('./yt-token.mjs'), tok = await accessToken('ko');
  for (let i = 0; i < ids.length; i += 50) {
    const r = await fetch('https://www.googleapis.com/youtube/v3/videos?part=snippet,status&id=' + ids.slice(i, i + 50).join(','), { headers: { Authorization: 'Bearer ' + tok } });
    const j = await r.json(); if (!r.ok) { console.error('API ' + r.status + ' ' + (j.error?.message || '')); process.exit(1); }
    for (const v of j.items || []) desc[v.id] = { d: v.snippet.description || '', privacy: v.status.privacyStatus, at: v.status.publishAt || null };
  }
}
const PL = 'PLaTgTvGcbOng', CH = U._channel_ko || {};
const rec = n => n.key === 'h' ? F.h : n.key === 'v' ? F.v : n.key.startsWith('clip:') ? F.clips?.[n.key.slice(5)] : n.key.startsWith('song:') ? T[n.key.slice(5)] : n.key === 'engine' ? (F.points_from_14min || null) : null;
const rows = want.map(w0 => { let w = w0; const a = by(w.from), b = by(w.to); let st;
  if (!a?.id || !b?.id) { st = '…'; w = { ...w, wait: [a, b].filter(n => !n?.id).map(n => n?.label || '?').join('·') + ' 아직 안 올림' }; }
  else if (w.where === 'desc') st = !CHECK ? '?' : desc[a.id] ? (desc[a.id].d.includes(b.id) ? '✓' : '✗') : '?';
  else if (w.where === 'list') st = !CHECK ? '?' : desc[a.id] ? (new RegExp(b.id + '[?&]list=' + PL).test(desc[a.id].d) ? '✓' : '✗') : '?';
  else if (w.where === 'sub') st = !CHECK ? '?' : desc[a.id] ? (desc[a.id].d.includes('sub_confirmation=1') ? '✓' : '✗') : '?';
  else if (w.where === 'card') st = JSON.stringify((a.key === 'engine' ? U.film?.['ko-narr']?.cards : rec(a)?.cards) || []).includes(b.id) ? '✓' : '✗';
  else if (w.where === 'endpl') st = JSON.stringify(rec(a)?.end_screen || rec(a)?.endscreen || '').includes(PL) ? '✓' : '✗';
  else if (w.where === 'hl') st = CH.returning_highlight?.id === b.id ? '✓' : '✗';
  else if (w.where === 'post') st = F.community_post ? '✓' : '✗';
  else { const r = rec(a) || {}, v = w.where === 'pin' ? r.pinned_comment : w.where === 'end' ? (r.end_screen || r.endscreen) : r.related; st = v && (String(JSON.stringify(v)).includes(b.id) || (w.where === 'related' && String(v) === b.key.split(':').pop())) ? '✓' : '✗'; }
  return { ...w, fromLabel: a?.label || w.from, toLabel: b?.label || w.to, st }; });
const W1 = Math.max(...rows.map(r => r.fromLabel.length));
for (const r of rows) console.log(`${r.st} ${r.fromLabel.padEnd(W1)}  ${({ desc: '설명', pin: '고정 댓글', end: '최종 화면', related: '관련 동영상', list: '링크 목록', sub: '구독 줄', card: '카드', endpl: '끝 재생목록', hl: '홈 하이라이트', post: '게시물' })[r.where].padEnd(5)} → ${r.toLabel}   (${r.why})${r.wait ? ' — ' + r.wait : ''}`);
const miss = rows.filter(r => r.st === '✗'), wait = rows.filter(r => r.st === '…');
console.log(`\n${rows.length}개 중 ✓ ${rows.filter(r => r.st === '✓').length} · ✗ ${miss.length} · 대상이 아직 없음 ${wait.length}${CHECK ? '' : ' · 설명은 --check로 확인'}`);
if (CHECK) writeFileSync(join(OUT, `${film}-crosslinks.json`), JSON.stringify({ at: new Date().toISOString(), rows }, null, 1));
