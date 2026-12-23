// Korean channel: links that keep viewers on the channel (관리자 2026-12-20 "다 하자" — rule yt-surfaces).
//  ① a link to a film that is in the playlist 「본편 모아 보기」 carries ?list=<playlist> — opened that way, autoplay plays OUR next
//    film (the playlist order) instead of whatever YouTube picks. In descriptions and in the channel's own (pinned) comment.
//  ② the description of every long video carries a subscribe-confirm line (…?sub_confirmation=1 opens the subscribe dialog at once).
//   node motion/youtube/desc-links.mjs            → dry: what would change (1 unit per 50 videos + 1 per comment page)
//   node motion/youtube/desc-links.mjs --apply    → write it (50 units a description, ~50 a comment)
//   [--id <videoId>] one video only · --ch gl → the international channel:
// every description language (default + localizations) links into ITS language playlist (uploaded.json global.playlists[lang]:
// 14-min → series films → Shorts); a language without one uses the series playlist for the series films (2026-12-20 "ㄱㄱ").
// Which videos: the 14-min films (narrated hub + music), every series film's landscape cut (and a long portrait cut), the theme song
// single + 1-hour loop — from uploaded.json and intl-layout.json series_order. Shorts are left out (their links are not clickable).
// Idempotent: run it again after every publish (stage 9) — crosslinks.mjs --check flags a film link without the playlist.
import { accessToken } from './yt-token.mjs';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const MAIN_PL = 'PLaTgTvGcbOng';   // 「본편 모아 보기」 (rule main-film-playlist)
export const SUB_LINE_GL = '🔔 https://www.youtube.com/@bibleinonescroll?sub_confirmation=1';   // language-neutral: no new translation
export const SUB_LINE = '🔔 새 이야기 받아 보기(구독): https://www.youtube.com/@one-scroll-bible?sub_confirmation=1';
const U = JSON.parse(readFileSync(join(HERE, 'uploaded.json'), 'utf8'));
const series = JSON.parse(readFileSync(join(HERE, 'intl-layout.json'), 'utf8')).series_order || [];
const args = process.argv.slice(2), APPLY = args.includes('--apply'), only = args.includes('--id') ? args[args.indexOf('--id') + 1] : null;

// the series films' landscape ids (the films in 「본편 모아 보기」) — offline, for tools that write descriptions themselves (song sheet.mjs)
export const seriesIds = () => series.map(f => U[f]?.h?.id).filter(Boolean);
export function targets() {
  const T = [['14분 해설판', U.film?.['ko-narr']?.id], ['14분 음악판', U.film?.ko?.id]];
  for (const f of series) { const F = U[f] || {}; T.push([`${f} 가로`, F.h?.id]); if (F.v?.long) T.push([`${f} 세로(긴 영상)`, F.v.id]);
    for (const t of F.theme || []) if (t.key === 'single' || t.key === 'loop60') T.push([`${f} 주제곡 ${t.key}`, t.id]); }
  return T.filter(([, id]) => id);
}
// ?list= on every youtu.be / watch?v= link to a playlist film that has no list yet
export function withList(text, ids, pl = MAIN_PL) {
  let s = text; for (const id of ids) s = s.replace(new RegExp(`https://youtu\\.be/${id}(?![\\w?&-])`, 'g'), `https://youtu.be/${id}?list=${pl}`)
    .replace(new RegExp(`(https://www\\.youtube\\.com/watch\\?v=${id})(?![\\w&-])`, 'g'), `$1&list=${pl}`);
  return s;
}
// the subscribe line after the last "▶" line (else before the hashtags, else at the end)
export function withSub(d, line = SUB_LINE) {
  if (d.includes('sub_confirmation=1')) return d; const L = d.split('\n'); let at = L.map(l => l.startsWith('▶')).lastIndexOf(true);
  if (at >= 0) L.splice(at + 1, 0, line); else { const h = L.findIndex(l => l.startsWith('#')); h < 0 ? L.push('', line) : L.splice(h, 0, line, ''); }
  return L.join('\n');
}

const GL = args.includes('--ch') && args[args.indexOf('--ch') + 1] === 'gl';
if (GL) await intl();
else if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('desc-links.mjs')) {
  const tok = await accessToken('ko');
  const api = async (p, o = {}) => { const r = await fetch('https://www.googleapis.com/youtube/v3/' + p, { ...o, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' } });
    const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${j.error?.message || ''}`); return j; };
  const pl = (await api(`playlistItems?part=contentDetails&playlistId=${MAIN_PL}&maxResults=50`)).items.map(i => i.contentDetails.videoId);
  let T = targets(); if (only) T = T.filter(([, id]) => id === only);
  const vids = Object.fromEntries(((await api(`videos?part=snippet&id=${T.map(t => t[1]).join(',')}`)).items || []).map(v => [v.id, v]));
  const me = (await api('channels?part=id&mine=true')).items[0].id; let n = 0;
  for (const [label, id] of T) { const v = vids[id]; if (!v) { console.log(`${label} ${id}: 없음`); continue; }
    const d0 = v.snippet.description, d1 = withSub(withList(d0, pl.filter(x => x !== id)));
    if (d1 !== d0) { n++; console.log(`\n=== ${label} ${id} — 설명\n` + diff(d0, d1));
      if (APPLY) await api('videos?part=snippet', { method: 'PUT', body: JSON.stringify({ id, snippet: { title: v.snippet.title, description: d1, categoryId: v.snippet.categoryId, tags: v.snippet.tags, defaultLanguage: v.snippet.defaultLanguage, defaultAudioLanguage: v.snippet.defaultAudioLanguage } }) }); }
    const th = (await api(`commentThreads?part=snippet&videoId=${id}&maxResults=100&textFormat=plainText`).catch(() => ({ items: [] }))).items || [];
    for (const c of th.map(t => t.snippet.topLevelComment).filter(c => c.snippet.authorChannelId?.value === me)) {
      const c0 = c.snippet.textOriginal, c1 = withList(c0, pl.filter(x => x !== id)); if (c1 === c0) continue; n++;
      console.log(`\n=== ${label} ${id} — 채널 댓글 ${c.id}\n` + diff(c0, c1));
      if (APPLY) await api('comments?part=snippet', { method: 'PUT', body: JSON.stringify({ id: c.id, snippet: { textOriginal: c1 } }) }); }
  }
  console.log(`\n${n}곳 ${APPLY ? '고침' : '고칠 것(보기만 — --apply로 씀)'} · 재생목록 ${MAIN_PL} ${pl.length}편`);
}
async function intl() {
  const G = U.global, tok = await accessToken('gl'), SER = G.playlists_series;
  const api = async (p, o = {}) => { const r = await fetch('https://www.googleapis.com/youtube/v3/' + p, { ...o, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' } });
    const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${j.error?.message || ''}`); return j; };
  const items = async pl => { const out = []; let t = ''; do { const j = await api(`playlistItems?part=contentDetails&playlistId=${pl}&maxResults=50${t ? '&pageToken=' + t : ''}`);
    out.push(...j.items.map(i => i.contentDetails.videoId)); t = j.nextPageToken; } while (t); return out; };
  const byLang = {}; for (const [L, pl] of Object.entries(G.playlists || {})) byLang[L] = { pl, ids: await items(pl) };
  const ser = { pl: SER, ids: await items(SER) }, plFor = L => byLang[L] || ser;
  let T = [...Object.entries(G.film || {}).filter(([, v]) => v?.id).map(([L, v]) => [`14min ${L}`, v.id]),
    ...Object.entries(G.films || {}).flatMap(([f, x]) => x?.h?.id ? [[`${f} h`, x.h.id]] : [])];
  if (only) T = T.filter(([, id]) => id === only);
  const vids = {}; for (let i = 0; i < T.length; i += 50) for (const v of (await api(`videos?part=snippet,localizations,status&id=${T.slice(i, i + 50).map(t => t[1]).join(',')}`)).items || []) vids[v.id] = v;
  let n = 0;
  for (const [label, id] of T) { const v = vids[id]; if (!v || v.status.privacyStatus !== 'public') continue;
    const fix = (d, L) => { const P = plFor(L); return withSub(withList(d, P.ids.filter(x => x !== id), P.pl), SUB_LINE_GL); };
    const sn = { ...v.snippet }, loc = v.localizations ? JSON.parse(JSON.stringify(v.localizations)) : null, dl = sn.defaultLanguage || 'en';
    const d0 = sn.description; sn.description = fix(d0, dl); const ch = sn.description !== d0 ? [`${dl}(기본)`] : [];
    if (loc) for (const [L, x] of Object.entries(loc)) { const a = x.description || ''; if (!a) continue; x.description = L === dl ? sn.description : fix(a, L); if (x.description !== a) ch.push(L); }
    if (!ch.length) continue; n++;
    console.log(`\n=== ${label} ${id} — ${ch.length}개 언어: ${ch.join(' ')}\n` + diff(d0, sn.description));
    if (APPLY) await api(`videos?part=snippet${loc ? ',localizations' : ''}`, { method: 'PUT', body: JSON.stringify({ id, snippet: { title: sn.title, description: sn.description, categoryId: sn.categoryId || '27', tags: sn.tags, defaultLanguage: sn.defaultLanguage, defaultAudioLanguage: sn.defaultAudioLanguage }, ...(loc ? { localizations: loc } : {}) }) });
  }
  console.log(`\n국제 채널 ${n}편 ${APPLY ? '고침' : '고칠 것(보기만 — --apply로 씀)'} · 언어 재생목록 ${Object.keys(byLang).length}개 · 시리즈 ${SER}`);
}
function diff(a, b) { const A = a.split('\n'), B = b.split('\n'); return B.filter(l => !A.includes(l)).map(l => '+ ' + l).concat(A.filter(l => !B.includes(l)).map(l => '- ' + l)).join('\n'); }
