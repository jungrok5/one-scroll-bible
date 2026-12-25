// YouTube Data API helper (after motion/youtube/yt-auth.mjs). Credentials come only from YT_CLIENT_ID / YT_CLIENT_SECRET /
// YT_REFRESH_TOKEN (environment, or ~/.config/one-scroll-bible/youtube.env) and are never printed.
//   node motion/youtube/yt-api.mjs whoami                    → the channel these credentials act as (must be @one-scroll-bible)
//   node motion/youtube/yt-api.mjs captions [<lang…>] [--dry] → upload motion/subs/<lang>/film-h.srt to that language's
//        landscape film (ids in motion/youtube/uploaded.json) as a caption track in the film's own language; skips a film
//        that already has a track in that language. Default: every language with a film id. Quota: 400 units per upload.
//   node motion/youtube/yt-api.mjs status [<lang…>]           → public / scheduled / private + views per language (film, Shorts)
//   node motion/youtube/yt-api.mjs stats [<lang…>] [--from D] [--each]  → YouTube Analytics per language: views, minutes, avg % viewed (--each: per video)
//   node motion/youtube/yt-api.mjs playlist-add <playlistId> <videoId…> → append (playlist ids in uploaded.json "playlists")
//   node motion/youtube/yt-api.mjs playlist-remove <playlistId> <videoId…> → take out of the playlist (videos untouched)
//   node motion/youtube/yt-api.mjs category <categoryId> <videoId…> → change only the category (10 Music)
//   node motion/youtube/yt-api.mjs playlist-new <public|unlisted|private> <title> [description] → create one, prints its id
//   node motion/youtube/yt-api.mjs playlist-privacy <public|unlisted|private> <playlistId>  (owner's OK first)
//   node motion/youtube/yt-api.mjs playlist-rename <playlistId> <title> [--dry]  (owner's OK first; description, privacy, localizations kept)
//   node motion/youtube/yt-api.mjs privacy public|private|unlisted <id…>  (owner's OK first) · delete <id…> [--yes] (owner's OK, irreversible)
//   node motion/youtube/yt-api.mjs upload <lang> film|<n…> [--publish-at ISO] [--dry] → videos.insert from the upload sheet
//        (locked private until the API audit passes — motion/youtube/API-AUDIT.md)
//   node motion/youtube/yt-api.mjs film-desc <film> <key> <videoId> [--dry] → rewrite one video's title/description/tags
//   node motion/youtube/yt-api.mjs strip-credit [--dry] [--max N] → drop the tools credit line from every video (credit.mjs)
// Why captions: the film has no speech, so YouTube makes no captions; its text is burned into the picture, which search
// cannot read. A caption track in the film's language makes those lines searchable (and lets viewers turn on auto-translate).
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dropCredit } from './credit.mjs';
import { accessToken } from './yt-token.mjs';
import { finalGuard, finalFilmGuard } from '../films/pipeline/stages.mjs';   // no film goes public/scheduled before its final cut is confirmed (rule final-cut-confirm)

const HERE = dirname(fileURLToPath(import.meta.url)), M = join(HERE, '..');
// an API error (quota, permission) is one readable line, not a stack trace
process.on('uncaughtException', e => { console.error('error: ' + String(e.message).replace(/<[^>]+>/g, '')); process.exit(1); });
function creds() {
  const env = { ...process.env }, f = join(homedir(), '.config', 'one-scroll-bible', 'youtube.env');
  if (existsSync(f)) for (const l of readFileSync(f, 'utf8').split('\n')) { const m = l.match(/^(YT_\w+)=(.*)$/); if (m && !env[m[1]]) env[m[1]] = m[2]; }
  if (env.YT_AS) env.YT_REFRESH_TOKEN = env['YT_REFRESH_TOKEN_' + env.YT_AS.toUpperCase()];   // YT_AS=WORDLOG → that channel's token (yt-auth --as)
  const need = ['YT_CLIENT_ID', 'YT_CLIENT_SECRET', 'YT_REFRESH_TOKEN'].filter(k => !env[k]);
  if (need.length) { console.error(`missing ${need.join(', ')} — run node motion/youtube/yt-auth.mjs <client_secret.json> first (and open a new terminal)`); process.exit(1); }
  return env;
}
// the token comes from yt-token.mjs (one place; a channel with its own Google Cloud client — decision box D2 — is picked up there)
async function token() { creds(); return accessToken(process.env.YT_AS || 'ko'); }
async function api(path, opt = {}) {
  const r = await fetch(path.startsWith('http') ? path : 'https://www.googleapis.com/youtube/v3/' + path, { ...opt, headers: { Authorization: 'Bearer ' + await token(), ...(opt.headers || {}) } });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  if (!r.ok) throw new Error(`${r.status} ${j.error?.message || t.slice(0, 200)}`); return j;
}
// which channel's ids: the Korean channel's (uploaded.json top level) or, with YT_AS=GLOBAL, the international
// channel's (uploaded.json "global" — every language except Korean since 2026-10-26, global-move.mjs)
function records() { const u = JSON.parse(readFileSync(join(HERE, 'uploaded.json'), 'utf8')); return process.env.YT_AS?.toUpperCase() === 'GLOBAL' ? u.global : u; }
// site language code → YouTube caption language code
const YT_LANG = { tl: 'fil' };

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'whoami') {
  const j = await api('channels?part=snippet&mine=true'); for (const c of j.items || []) console.log(c.id, c.snippet.title, c.snippet.customUrl || '');
} else if (cmd === 'captions') {
  const dry = rest.includes('--dry'), up = records();
  const langs = rest.filter(a => !a.startsWith('--')); const list = (langs.length ? langs : Object.keys(up.film)).filter(L => L !== 'ko-vertical');
  for (const L of list) {
    const id = up.film[L]?.id, srt = join(M, 'subs', L, 'film-h.srt'), lang = YT_LANG[L] || L;
    if (!id || !existsSync(srt)) { console.log(`${L}: skip (${!id ? 'no film id' : 'no ' + srt})`); continue; }
    const have = await api(`captions?part=snippet&videoId=${id}`);
    if ((have.items || []).some(c => c.snippet.language === lang && c.snippet.trackKind !== 'asr')) { console.log(`${L}: already has a ${lang} track`); continue; }
    if (dry) { console.log(`${L}: would upload ${srt} → ${id} (${lang})`); continue; }
    const meta = JSON.stringify({ snippet: { videoId: id, language: lang, name: '', isDraft: false } }), b = 'osb' + Date.now();
    const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/octet-stream\r\n\r\n${readFileSync(srt, 'utf8')}\r\n--${b}--`;
    const j = await api('https://www.googleapis.com/upload/youtube/v3/captions?uploadType=multipart&part=snippet', { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body });
    console.log(`${L}: uploaded caption ${j.id} (${lang}) → https://youtu.be/${id}`);
  }
} else if (cmd === 'status' || cmd === 'stats') {
  // status: privacy / scheduled time / views of every uploaded film and Short (videos.list, 1 unit per 50 ids)
  // stats [--from YYYY-MM-DD] [--to YYYY-MM-DD]: YouTube Analytics per language (views, minutes watched, average % viewed,
  //   subscribers gained), film and Shorts apart — the numbers the 7-day wave check needs
  const up = records(), langs = rest.filter((a, i) => !a.startsWith('--') && !['--from', '--to'].includes(rest[i - 1]));   // a flag's value is not a language
  const val =(n, d) => (rest.includes('--' + n) ? rest[rest.indexOf('--' + n) + 1] : d);
  const vids = [];   // {lang, kind, n, id}
  for (const [L, f] of Object.entries(up.film)) if (f?.id && L !== 'ko-vertical') vids.push({ lang: L, kind: 'film', n: 0, id: f.id });
  for (const [L, s] of Object.entries(up.shorts || {})) for (const [n, id] of Object.entries(s.ids || {})) vids.push({ lang: L, kind: 'shorts', n: +n, id });
  const pick = vids.filter(v => !langs.length || langs.includes(v.lang));
  if (cmd === 'status') {
    const info = {};
    for (let i = 0; i < pick.length; i += 50) {
      const j = await api('videos?part=status,statistics&id=' + pick.slice(i, i + 50).map(v => v.id).join(','));
      for (const it of j.items || []) info[it.id] = it;
    }
    const by = {};
    for (const v of pick) { const it = info[v.id], k = `${v.lang} ${v.kind}`, b = by[k] ||= { n: 0, public: 0, scheduled: [], private: 0, missing: 0, views: 0 };
      b.n++; if (!it) { b.missing++; continue; }
      const st = it.status; b.views += +(it.statistics?.viewCount || 0);
      if (st.privacyStatus === 'public') b.public++; else if (st.publishAt) b.scheduled.push(st.publishAt); else b.private++; }
    for (const [k, b] of Object.entries(by)) { const s = b.scheduled.sort();
      console.log(`${k.padEnd(14)} ${b.n} videos · public ${b.public} · scheduled ${s.length}${s.length ? ` (${s[0].slice(0, 10)} … ${s.at(-1).slice(0, 10)})` : ''} · private ${b.private}${b.missing ? ` · NOT FOUND ${b.missing}` : ''} · views ${b.views}`); }
  } else {
    const today = new Date().toISOString().slice(0, 10), from = val('from', '2026-10-20'), to = val('to', today), rows = {};
    for (let i = 0; i < pick.length; i += 200) {
      const q = new URLSearchParams({ ids: 'channel==MINE', startDate: from, endDate: to, dimensions: 'video',
        metrics: 'views,estimatedMinutesWatched,averageViewPercentage,subscribersGained', filters: 'video==' + pick.slice(i, i + 200).map(v => v.id).join(','), maxResults: '200' });
      const j = await api('https://youtubeanalytics.googleapis.com/v2/reports?' + q);
      for (const r of j.rows || []) rows[r[0]] = r;
    }
    const by = {};
    for (const v of pick) { const r = rows[v.id], k = `${v.lang} ${v.kind}`, b = by[k] ||= { views: 0, min: 0, pctW: 0, subs: 0 };
      if (!r) continue; b.views += r[1]; b.min += r[2]; b.pctW += r[3] * r[1]; b.subs += r[4]; }
    console.log(`YouTube Analytics ${from} … ${to} (the last ~2 days are incomplete)`);
    if (rest.includes('--each')) { for (const v of pick) { const r = rows[v.id]; console.log(`  ${v.lang.padEnd(6)} ${v.kind.padEnd(6)} ${String(v.n).padStart(2)} ${v.id}  views ${r ? r[1] : 0} · avg viewed ${r ? r[3].toFixed(1) : '-'}% · subs +${r ? r[4] : 0}`); } }   // --each: one row per video (which scene did well)
    for (const [k, b] of Object.entries(by)) console.log(`${k.padEnd(14)} views ${b.views} · minutes ${Math.round(b.min)} · avg viewed ${b.views ? (b.pctW / b.views).toFixed(1) : '-'}% · subs +${b.subs}`);
  }
} else if (cmd === 'ypp') {
  // ypp: where the channel stands against the YouTube Partner Program bars — subscribers, and the last 365 days' watch hours of
  // long-form (VIDEO_ON_DEMAND: landscape cuts, the 14-min film, any vertical over 3 min) apart from Shorts views (last 90 days),
  // split by YouTube's own creatorContentType (관리자 2026-11-16 "숏폼은 누적시간 포함이 안 된다네? 우린 안 되는 거지?"). YT_AS=GLOBAL for the intl channel.
  const ch = await api('channels?part=statistics,snippet&mine=true'), st = ch.items?.[0]?.statistics || {}, name = ch.items?.[0]?.snippet?.title;
  const day = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), q = (from, metrics) => api('https://youtubeanalytics.googleapis.com/v2/reports?' +
    new URLSearchParams({ ids: 'channel==MINE', startDate: from, endDate: day(0), dimensions: 'creatorContentType', metrics }));
  const y = await q(day(365), 'views,estimatedMinutesWatched'), s = await q(day(90), 'views');
  const row = (j, k) => (j.rows || []).find(r => r[0] === k) || [k, 0, 0];
  const lf = row(y, 'videoOnDemand'), sh = row(y, 'shorts'), sh90 = row(s, 'shorts');
  console.log(`${name}: subscribers ${st.subscriberCount} (bars: 500 · 1,000)`);
  console.log(`  long-form watch hours, last 365 days: ${(lf[2] / 60).toFixed(0)} h (bars: 3,000 · 4,000) — views ${lf[1]}`);
  console.log(`  Shorts: last 365 days ${sh[1]} views · ${(sh[2] / 60).toFixed(0)} h (these hours do NOT count) · last 90 days ${sh90[1]} views (bars: 3M · 10M)`);
  for (const r of y.rows || []) if (!['videoOnDemand', 'shorts'].includes(r[0])) console.log(`  ${r[0]}: views ${r[1]} · ${(r[2] / 60).toFixed(1)} h`);
  // the pace: long-form hours and subscribers gained in the last 28 days, and when 4,000 h / 1,000 subs would come at that pace
  const m = await q(day(28), 'estimatedMinutesWatched,subscribersGained,subscribersLost'), h28 = row(m, 'videoOnDemand')[1] / 60;
  const subs28 = (m.rows || []).reduce((a, r) => a + r[2] - r[3], 0), need = 4000 - lf[2] / 60, needS = 1000 - +st.subscriberCount;
  console.log(`  pace, last 28 days: long-form ${h28.toFixed(0)} h · net subscribers ${subs28 >= 0 ? '+' : ''}${subs28}` +
    (need > 0 && h28 > 0 ? ` → 4,000 h in ~${Math.ceil(need / h28 * 4)} weeks` : '') + (needS > 0 && subs28 > 0 ? ` · 1,000 subs in ~${Math.ceil(needS / subs28 * 4)} weeks` : '') + ' (if the pace holds)');
} else if (cmd === 'playlist-items') {
  // playlist-items <playlistId>: list what a playlist holds, in order (title, privacy, video id) — read only, 1 unit per 50
  const [pl] = rest; if (!pl) { console.log('usage: playlist-items <playlistId>'); process.exit(1); }
  const p = (await api(`playlists?part=snippet,status&id=${pl}`)).items?.[0]; if (!p) { console.log(pl + ': not found'); process.exit(1); }
  console.log(`${pl} "${p.snippet.title}" (${p.status.privacyStatus})`); let tokn = '', n = 0;
  do { const j = await api(`playlistItems?part=snippet,contentDetails,status&maxResults=50&playlistId=${pl}${tokn ? '&pageToken=' + tokn : ''}`);
    for (const it of j.items || []) console.log(`  ${++n}. ${it.contentDetails.videoId} · ${it.status?.privacyStatus || '?'} · ${it.snippet.title}`); tokn = j.nextPageToken || ''; } while (tokn);
} else if (cmd === 'playlist-new') {
  // playlist-new <public|unlisted|private> <title> [description] → creates it (50 units), prints the id (record it in uploaded.json)
  const [privacyStatus, title, description = ''] = rest;
  if (!['public', 'unlisted', 'private'].includes(privacyStatus) || !title) { console.log('usage: playlist-new <public|unlisted|private> <title> [description]'); process.exit(1); }
  const p = await api('playlists?part=snippet,status', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ snippet: { title, description, defaultLanguage: 'ko' }, status: { privacyStatus } }) });
  console.log(p.id, privacyStatus, title);
} else if (cmd === 'playlist-privacy') {
  // playlist-privacy <public|unlisted|private> <playlistId> (owner's OK first) — snippet is sent back unchanged (the API requires it)
  const [privacyStatus, pl] = rest;
  if (!['public', 'unlisted', 'private'].includes(privacyStatus) || !pl) { console.log('usage: playlist-privacy <public|unlisted|private> <playlistId>'); process.exit(1); }
  const cur = (await api(`playlists?part=snippet,status&id=${pl}`)).items?.[0]; if (!cur) { console.log(`${pl}: not found`); process.exit(1); }
  const { title, description, defaultLanguage } = cur.snippet;
  await api('playlists?part=snippet,status', { method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: pl, snippet: { title, description, ...(defaultLanguage ? { defaultLanguage } : {}) }, status: { privacyStatus } }) });
  console.log(`${pl} ${cur.status.privacyStatus} → ${privacyStatus}`);
} else if (cmd === 'playlist-rename') {
  // playlist-rename <playlistId> <title> [--dry] (owner's OK first) — only the title changes; description, privacy and any
  // localizations are sent back as they are (a PUT without them would drop them). 50 units.
  const dry = rest.includes('--dry'), [pl, title] = rest.filter(a => !a.startsWith('--'));
  if (!pl || !title) { console.log('usage: playlist-rename <playlistId> <title> [--dry]'); process.exit(1); }
  const cur = (await api(`playlists?part=snippet,status,localizations&id=${pl}`)).items?.[0]; if (!cur) { console.log(`${pl}: not found`); process.exit(1); }
  const { description, defaultLanguage } = cur.snippet, loc = cur.localizations;
  if (loc && defaultLanguage && loc[defaultLanguage]) loc[defaultLanguage] = { ...loc[defaultLanguage], title };   // the default language's entry mirrors the snippet — it must change with it, or it keeps showing the old name
  console.log(`${pl} "${cur.snippet.title}" → "${title}"${loc ? ` (localizations kept: ${Object.entries(loc).map(([k, v]) => k + "=" + JSON.stringify(v.title)).join(" ")}; defaultLanguage ${defaultLanguage || "-"})` : ''}${dry ? ' [dry]' : ''}`);
  if (!dry) await api(`playlists?part=snippet,status${loc ? ',localizations' : ''}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: pl, snippet: { title, description, ...(defaultLanguage ? { defaultLanguage } : {}) }, status: { privacyStatus: cur.status.privacyStatus }, ...(loc ? { localizations: loc } : {}) }) });
} else if (cmd === 'playlist-add') {
  // playlist-add <playlistId> <videoId…>: append videos in the given order (50 units each); skips ones already in it
  const [pl, ...ids] = rest; if (!pl || !ids.length) { console.log('usage: playlist-add <playlistId> <videoId…>'); process.exit(1); }
  const have = new Set(); let tokn = '';
  do { const j = await api(`playlistItems?part=contentDetails&maxResults=50&playlistId=${pl}${tokn ? '&pageToken=' + tokn : ''}`);
    for (const it of j.items || []) have.add(it.contentDetails.videoId); tokn = j.nextPageToken || ''; } while (tokn);
  for (const id of ids) {
    if (have.has(id)) { console.log(`${id}: already in ${pl}`); continue; }
    await api('playlistItems?part=snippet', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snippet: { playlistId: pl, resourceId: { kind: 'youtube#video', videoId: id } } }) });
    console.log(`${id}: added to ${pl}`);
  }
} else if (cmd === 'category') {
  // category <categoryId> <videoId…>: change only the category (10 = Music, 27 = Education) — title·description·tags·languages kept as they are
  // (관리자 2026-12-17 「이미 올린 세 영상도 음악으로 바꿔 줘」 — 노래는 음악 분류여야 유튜브·구글이 노래로 알아본다)
  const [cat, ...ids] = rest; if (!/^\d+$/.test(cat || '') || !ids.length) { console.log('usage: category <categoryId> <videoId…>'); process.exit(1); }
  for (const id of ids) { const v = (await api(`videos?part=snippet&id=${id}`)).items?.[0]; if (!v) { console.log(`${id}: not found`); continue; }
    const sn = v.snippet; if (sn.categoryId === cat) { console.log(`${id}: already ${cat}`); continue; }
    const keep = ['title', 'description', 'tags', 'defaultLanguage', 'defaultAudioLanguage'].reduce((o, k) => (sn[k] !== undefined ? { ...o, [k]: sn[k] } : o), {});
    await api('videos?part=snippet', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, snippet: { ...keep, categoryId: cat } }) });
    console.log(`${id}: ${sn.categoryId} → ${cat}  ${sn.title.slice(0, 40)}`); }
} else if (cmd === 'thumbnail') {
  // thumbnail <videoId> <file.jpg>: replace only the thumbnail (50 units)
  const [id, file] = rest; if (!id || !file) { console.log('usage: thumbnail <videoId> <file.jpg>'); process.exit(1); }
  await api(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${id}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: readFileSync(file) });
  console.log(`${id}: thumbnail ← ${file}`);
} else if (cmd === 'playlist-remove') {
  // playlist-remove <playlistId> <videoId…>: take videos out of a playlist (50 units each) — the videos themselves stay as they are
  // (관리자 2026-12-17 「주제곡 모아보기의 쇼츠 잘린 3개는 숨겨 줘」 — 전곡 세로판이 생겨 조각 쇼츠는 모아 보기에서만 뺌)
  const [pl, ...ids] = rest; if (!pl || !ids.length) { console.log('usage: playlist-remove <playlistId> <videoId…>'); process.exit(1); }
  const items = []; let tokn = '';
  do { const j = await api(`playlistItems?part=contentDetails&maxResults=50&playlistId=${pl}${tokn ? '&pageToken=' + tokn : ''}`);
    items.push(...(j.items || [])); tokn = j.nextPageToken || ''; } while (tokn);
  for (const id of ids) { const it = items.filter(x => x.contentDetails.videoId === id);
    if (!it.length) { console.log(`${id}: not in ${pl}`); continue; }
    for (const x of it) await api(`playlistItems?id=${x.id}`, { method: 'DELETE' });
    console.log(`${id}: removed from ${pl}`); }
} else if (cmd === 'upload') {
  // upload <lang> film|<n…> [--publish-at <ISO>] [--dry]: videos.insert (resumable) from the upload sheet (manifest.json):
  // title, description, tags, category Education (27), the language, made-for-kids no; private, or scheduled with
  // --publish-at (Shorts: one per day from that time, n-1 days later each). Film: also thumbnails.set (thumbnail A).
  // NOTE: until the API project passes YouTube's audit, every API upload is locked private (motion/youtube/API-AUDIT.md).
  const [L, ...what] = rest.filter(a => !a.startsWith('--') && !/^\d{4}-\d\d-\d\dT/.test(a)), dry = rest.includes('--dry');
  const at = rest.includes('--publish-at') ? rest[rest.indexOf('--publish-at') + 1] : null;
  const m = JSON.parse(readFileSync(join(HERE, 'manifest.json'), 'utf8')).languages[L];
  if (!m || !what.length) { console.log('usage: upload <lang> film|<n…> [--publish-at 2026-11-28T10:00:00Z] [--dry]'); process.exit(1); }
  const items = what[0] === 'film' ? [{ ...m.film, n: 0 }] : what.map(n => m.shorts.find(s => s.n === +n)).filter(Boolean);
  const ROOT = join(M, '..');
  for (const it of items) {
    const file = join(ROOT, it.local), lang = YT_LANG[L] || L;
    if (!existsSync(file)) { console.log(`${L} ${it.n || 'film'}: missing ${it.local}`); continue; }
    const when = at && new Date(Date.parse(at) + Math.max(0, (it.n || 1) - 1) * 864e5).toISOString();
    const meta = { snippet: { title: it.title, description: it.description, tags: it.tags, categoryId: '27', defaultLanguage: lang, defaultAudioLanguage: lang },
      status: { privacyStatus: 'private', ...(when ? { publishAt: when } : {}), selfDeclaredMadeForKids: false } };
    const buf = readFileSync(file);
    if (dry) { console.log(`${L} ${it.n || 'film'}: would upload ${it.local} (${(buf.length / 1e6).toFixed(1)} MB) "${it.title}"${when ? ' → ' + when : ' (private)'}`); continue; }
    const r = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', { method: 'POST',
      headers: { Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(buf.length) },
      body: JSON.stringify(meta) });
    if (!r.ok) { console.error(`${L} ${it.n || 'film'}: start failed ${r.status} ${(await r.text()).slice(0, 200)}`); process.exit(1); }
    const v = await (await fetch(r.headers.get('location'), { method: 'PUT', headers: { 'Content-Type': 'video/mp4' }, body: buf })).json();
    if (!v.id) { console.error(`${L} ${it.n || 'film'}: upload failed ${JSON.stringify(v).slice(0, 200)}`); process.exit(1); }
    console.log(`${L} ${it.n || 'film'}: uploaded ${v.id} (${v.status?.privacyStatus}${v.status?.publishAt ? ' → ' + v.status.publishAt : ''}) — record it in uploaded.json`);
    if (!it.n && it.thumbnail && existsSync(join(ROOT, it.thumbnail))) {
      await api(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${v.id}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: readFileSync(join(ROOT, it.thumbnail)) });
      console.log(`  thumbnail set from ${it.thumbnail}`);
    }
  }
} else if (cmd === 'thumb') {
  // thumb <videoId> <file.jpg>: thumbnails.set (50 units). 403 on any video that has had a Studio A/B thumbnail test —
  // even after it is stopped (2026-12-15). Then use studio-publish.js __osbThumb + __osbThumbKeep instead.
  const [id, file] = rest; if (!id || !file || !existsSync(file)) { console.log('usage: thumb <videoId> <file.jpg>'); process.exit(1); }
  const j = await api(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${id}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: readFileSync(file) });
  console.log(`${id}: thumbnail set from ${file} → ${j.items?.[0]?.maxres?.url || j.items?.[0]?.default?.url || 'ok'}`);
} else if (cmd === 'caption-file') {
  // caption-file <videoId> <file.srt|.vtt> [lang=ko]: one caption track from any file (a film's sound/ko.vtt); replaces nothing —
  // skips when the video already has a non-automatic track in that language (400 units)
  // --replace: put the file into the existing track instead (captions.update, 450 units) — for a corrected caption file
  const replace = rest.includes('--replace'), [id, file, lang = 'ko'] = rest.filter(a => a !== '--replace'); if (!id || !file || !existsSync(file)) { console.log('usage: caption-file <videoId> <file> [lang] [--replace]'); process.exit(1); }
  const have = await api(`captions?part=snippet&videoId=${id}`), old = (have.items || []).find(c => c.snippet.language === lang && c.snippet.trackKind !== 'asr');
  if (old && replace) {
    const meta = JSON.stringify({ id: old.id, snippet: { isDraft: false } }), b = 'osb' + Date.now();
    const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/octet-stream\r\n\r\n${readFileSync(file, 'utf8')}\r\n--${b}--`;
    const j = await api('https://www.googleapis.com/upload/youtube/v3/captions?uploadType=multipart&part=snippet', { method: 'PUT', headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body });
    console.log(`${id}: replaced caption ${j.id} (${lang}) with ${file}`); process.exit(0);
  }
  if (old) { console.log(`${id}: already has a ${lang} track (--replace to update it)`); process.exit(0); }
  const meta = JSON.stringify({ snippet: { videoId: id, language: lang, name: '', isDraft: false } }), b = 'osb' + Date.now();
  const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/octet-stream\r\n\r\n${readFileSync(file, 'utf8')}\r\n--${b}--`;
  const j = await api('https://www.googleapis.com/upload/youtube/v3/captions?uploadType=multipart&part=snippet', { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body });
  console.log(`${id}: uploaded caption ${j.id} (${lang}) from ${file}`);
} else if (cmd === 'report') {
  // report <videoId…> [--from D] [--to D]: what the periodic analysis reads (YouTube Analytics, no Data API quota) — per video:
  // views, minutes, average duration and %, likes, shares, subscribers; then who and how: device, age, traffic source,
  // and where viewers leave (retention at every 10 % of the video). Results go into motion/films/ANALYTICS.md by hand.
  const ids = rest.filter(a => /^[\w-]{11}$/.test(a)), val = (n, d) => (rest.includes('--' + n) ? rest[rest.indexOf('--' + n) + 1] : d);
  const from = val('from', '2026-10-20'), to = val('to', new Date().toISOString().slice(0, 10));
  const q = async (o) => (await api('https://youtubeanalytics.googleapis.com/v2/reports?' + new URLSearchParams({ ids: 'channel==MINE', startDate: from, endDate: to, ...o }))).rows || [];
  const info = Object.fromEntries(((await api(`videos?part=snippet,contentDetails&id=${ids.join(',')}`)).items || []).map(x => [x.id, x]));
  // --json: one machine-readable object per video (motion/films/analytics/collect.mjs api stores it), no text
  const JSONOUT = rest.includes('--json'), out = {}, say = (...a) => { if (!JSONOUT) console.log(...a); };
  say(`YouTube Analytics ${from} … ${to} (the last ~2 days are incomplete)`);
  for (const id of ids) {
    const t = info[id]?.snippet.title || id, dur = info[id]?.contentDetails.duration || '';
    let m, qerr = null; try { [m] = await q({ dimensions: 'video', filters: 'video==' + id, metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,shares,subscribersGained' }); }
    catch (e) { if (!JSONOUT) throw e; qerr = String(e.message || e).slice(0, 160); }
    if (JSONOUT && qerr) { out[id] = { title: t, duration: dur, from, to, error: qerr }; continue; }
    if (JSONOUT) { const o = out[id] = { title: t, duration: dur, from, to };
      if (m) try { Object.assign(o, { views: m[1], minutes: m[2], avgSec: m[3], avgPct: +(+m[4]).toFixed(1), likes: m[5], shares: m[6], subs: m[7] });
        const share = rows => { const s = rows.reduce((a, r) => a + r[1], 0) || 1; return Object.fromEntries(rows.map(r => [r[0], +(r[1] / s).toFixed(3)])); };
        o.device = share(await q({ dimensions: 'deviceType', filters: 'video==' + id, metrics: 'estimatedMinutesWatched' }));
        o.age = Object.fromEntries((await q({ dimensions: 'ageGroup', filters: 'video==' + id, metrics: 'viewerPercentage' })).map(r => [r[0].replace('age', ''), +(r[1] / 100).toFixed(3)]));
        o.traffic = share(await q({ dimensions: 'insightTrafficSourceType', filters: 'video==' + id, metrics: 'views' }));
        o.retention = (await q({ dimensions: 'elapsedVideoTimeRatio', filters: 'video==' + id, metrics: 'audienceWatchRatio' })).map(r => [+r[0].toFixed(2), +r[1].toFixed(3)]); } catch (e) { o.error = String(e.message || e).slice(0, 160); }
      continue; }
    console.log(`\n■ ${id} ${dur} ${t}`);
    if (!m) { console.log('  no data yet'); continue; }
    console.log(`  views ${m[1]} · minutes ${m[2]} · avg ${m[3]}s (${(+m[4]).toFixed(1)}%) · likes ${m[5]} · shares ${m[6]} · subs +${m[7]}`);
    const pct = (rows, k = 1) => { const s = rows.reduce((a, r) => a + r[k], 0) || 1; return rows.sort((a, b) => b[k] - a[k]).map(r => `${r[0]} ${(100 * r[k] / s).toFixed(0)}%`).join(' · '); };
    console.log('  device (minutes): ' + pct(await q({ dimensions: 'deviceType', filters: 'video==' + id, metrics: 'estimatedMinutesWatched' })));
    console.log('  age (viewers):    ' + (await q({ dimensions: 'ageGroup', filters: 'video==' + id, metrics: 'viewerPercentage' })).sort((a, b) => b[1] - a[1]).map(r => `${r[0].replace('age', '')} ${r[1].toFixed(0)}%`).join(' · '));
    console.log('  traffic (views):  ' + pct(await q({ dimensions: 'insightTrafficSourceType', filters: 'video==' + id, metrics: 'views' })));
    const ret = await q({ dimensions: 'elapsedVideoTimeRatio', filters: 'video==' + id, metrics: 'audienceWatchRatio' });
    if (ret.length) console.log('  still watching:   ' + ret.filter(r => Math.round(r[0] * 100) % 10 === 0).map(r => `${Math.round(r[0] * 100)}% ${(r[1] * 100).toFixed(0)}`).join(' · '));
  }
  if (JSONOUT) console.log(JSON.stringify(out));
} else if (cmd === 'recent') {
  // recent [n=10]: the channel's latest uploads with their file names (find the id of a Studio upload — 3 units)
  const up_ = (await api('channels?part=contentDetails&mine=true')).items[0].contentDetails.relatedPlaylists.uploads;
  const items = (await api(`playlistItems?part=contentDetails&maxResults=${Math.min(50, +rest[0] || 10)}&playlistId=${up_}`)).items;
  for (const x of (await api(`videos?part=status,snippet,fileDetails&id=${items.map(i => i.contentDetails.videoId).join(',')}`)).items)
    console.log(x.id, x.status.privacyStatus, x.status.publishAt || '-', x.fileDetails?.fileName || '', '|', x.snippet.title.slice(0, 40));
} else if (cmd === 'check') {
  // check <videoId…>: privacy · scheduled time · processing · language · category · caption tracks (1 + 50 units per id)
  const v = await api(`videos?part=status,processingDetails,snippet&id=${rest.join(',')}`);
  for (const x of v.items || []) { const c = await api(`captions?part=snippet&videoId=${x.id}`);
    console.log(x.id, x.status.privacyStatus, x.status.publishAt || '-', x.status.uploadStatus, x.processingDetails?.processingStatus || '', x.snippet.defaultLanguage || '-', 'cat ' + x.snippet.categoryId,
      'captions ' + ((c.items || []).map(t => t.snippet.language + (t.snippet.trackKind === 'asr' ? '(auto)' : '')).join(',') || '-'), '|', x.snippet.title.slice(0, 40)); }
} else if (cmd === 'caption-get') {
  // caption-get <videoId> [asr|ko] → prints that track as SRT (the automatic one with "asr": where YouTube heard each line). 200 units
  const [id, kind = 'asr'] = rest, list = (await api(`captions?part=snippet&videoId=${id}`)).items || [];
  const t = list.find(c => kind === 'asr' ? c.snippet.trackKind === 'asr' : c.snippet.language === kind && c.snippet.trackKind !== 'asr');
  if (!t) { console.log('no such track:', list.map(c => c.snippet.language + '/' + c.snippet.trackKind).join(' ')); process.exit(1); }
  const r = await fetch(`https://www.googleapis.com/youtube/v3/captions/${t.id}?tfmt=srt`, { headers: { Authorization: 'Bearer ' + await token() } });
  if (!r.ok) { console.error('download failed', r.status, (await r.text()).slice(0, 200)); process.exit(1); }
  process.stdout.write(await r.text());
} else if (cmd === 'publish-plan') {
  // publish-plan <spec.json> [--dry] [--only k1,k2]: schedule a set of private uploads (scene Shorts). spec = { film, ok: "<the owner's words>",
  // at: { <clip key>: "<ISO>" } } — ids come from uploaded.json global.films.<film>.clips, and publish_at is recorded there. Only the status
  // changes (title, description, tags stay). Skips one already set to that time; refuses a time in the past. 1 + 50 units per Short
  const F = rest.find(a => !a.startsWith('--')), dry = rest.includes('--dry'), only = rest.includes('--only') ? rest[rest.indexOf('--only') + 1].split(',') : null;
  const s = JSON.parse(readFileSync(F, 'utf8')); if (!s.ok || !s.at) { console.log('spec needs ok (the owner said publish) and at'); process.exit(1); }
  const UF = join(M, 'youtube', 'uploaded.json'), clips = u => u.global.films[s.film].clips; let bad = 0;
  for (const [k, at] of Object.entries(s.at)) { if (only && !only.includes(k)) continue;
    const id = clips(JSON.parse(readFileSync(UF, 'utf8')))[k]?.id, when = new Date(at).toISOString(); if (!id) { console.log(k, 'no id'); bad++; continue; }
    const no = finalGuard(id); if (no) { console.log(no); bad++; continue; }
    if (dry) { console.log(k, id, when, '(dry)'); continue; }
    const cur = (await api('videos?part=status&id=' + id)).items?.[0]?.status;
    if (cur?.privacyStatus === 'public') { console.log(k, id, 'already public'); continue; }
    if (cur?.publishAt && Date.parse(cur.publishAt) === Date.parse(when)) { console.log(k, id, 'already', when); }
    else { if (Date.parse(when) < Date.now() + 15 * 60e3) { console.log(k, id, when, 'is past — give it a new time'); bad++; continue; }
      const r = await api('videos?part=status', { method: 'PUT', body: JSON.stringify({ id, status: { privacyStatus: 'private', publishAt: when, selfDeclaredMadeForKids: false, containsSyntheticMedia: false, embeddable: cur?.embeddable ?? true, license: cur?.license || 'youtube', publicStatsViewable: cur?.publicStatsViewable ?? true } }) });
      console.log(k, id, '→', r.status.publishAt); }
    const u = JSON.parse(readFileSync(UF, 'utf8')); Object.assign(clips(u)[k], { publish_at: when, privacy: 'private (scheduled)' }); writeFileSync(UF, JSON.stringify(u, null, 1)); }
  process.exit(bad ? 1 : 0);
} else if (cmd === 'category-lang') {
  // category-lang <categoryId> <lang> <videoId…>: set the category and the title/description language, keeping title, description and tags
  // (Studio's default had turned to music 10 on the international Shorts, 2026-12-23 → 27, en). 1 unit + 50 per id
  const [cat, lang, ...ids] = rest; if (!/^\d+$/.test(cat || '') || !lang || !ids.length) { console.log('usage: category-lang <categoryId> <lang> <videoId…>'); process.exit(1); }
  for (const x of (await api(`videos?part=snippet&id=${ids.join(',')}`)).items || []) { const { title, description, tags, defaultAudioLanguage } = x.snippet;
    const j = await api('videos?part=snippet', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: x.id, snippet: { title, description, tags, defaultAudioLanguage, categoryId: cat, defaultLanguage: lang } }) });
    console.log(`${x.id}: category ${j.snippet.categoryId}, language ${j.snippet.defaultLanguage}, tags ${(j.snippet.tags || []).length}/${(tags || []).length}`); }
} else if (cmd === 'asr-off') {
  // asr-off <videoId…> [--dry] [--same-lang]: remove YouTube's automatic caption tracks from a video that has captions of ours —
  // every automatic track, in any language (관리자 2026-11-16 "지워줘 — 자동자막 매번 이렇게 해야 해? 절차에 남겨줘": YouTube also makes
  // tracks in a language it misheard, e.g. an automatic en track of Korean speech on a Korean Short). --same-lang keeps the old
  // narrower rule (관리자 결정 2026-11-01: only languages we wrote captions for). A video with none of our tracks is left alone.
  // YouTube adds the automatic track some minutes to hours after an upload is processed, so run this after processing (and once more
  // the next day for anything uploaded today); film.mjs check <film> after asks for it on every video of the film. Studio's new Languages page has no control
  // for automatic tracks, so this is the way. Irreversible — YouTube cannot regenerate them. 50 + 50 units per removed track.
  const dry = rest.includes('--dry');
  for (const id of rest.filter(a => /^[\w-]{11}$/.test(a))) {
    const list = (await api(`captions?part=snippet&videoId=${id}`)).items || [];
    const mine = new Set(list.filter(c => c.snippet.trackKind !== 'asr').map(c => c.snippet.language));
    const auto = mine.size ? list.filter(c => c.snippet.trackKind === 'asr' && (!rest.includes('--same-lang') || mine.has(c.snippet.language))) : [];
    if (!auto.length) { console.log(`${id}: nothing to remove (${list.map(c => c.snippet.language + (c.snippet.trackKind === 'asr' ? '(auto)' : '')).join(',') || 'no tracks'})`); continue; }
    for (const c of auto) {
      if (dry) { console.log(`${id}: would remove automatic ${c.snippet.language}`); continue; }
      try { await api(`captions?id=${c.id}`, { method: 'DELETE' }); console.log(`${id}: removed automatic ${c.snippet.language}`); }
      catch (e) { console.log(`${id}: could not remove automatic ${c.snippet.language} — ${e.message}`); }
    }
  }
} else if (cmd === 'caption-delete') {
  // caption-delete <videoId> <lang…> [--yes]: remove our own (non-automatic) tracks — only to put corrected files in their place, with the
  // owner's OK. 50 + 50 units per track; the new files then go in through Studio (studio-caption.js, no quota) or caption-file, so 28
  // corrected tracks cost ~1,900 units instead of 12,600 with caption-file --replace (2026-12-22 「love」 세로).
  const yes = rest.includes('--yes'), [id, ...langs] = rest.filter(a => a !== '--yes'); if (!id || !langs.length) { console.log('usage: caption-delete <videoId> <lang…> [--yes]'); process.exit(1); }
  const have = ((await api(`captions?part=snippet&videoId=${id}`)).items || []).filter(c => c.snippet.trackKind !== 'asr'), T = l => l === 'tl' ? ['tl', 'fil'] : [l];
  for (const l of langs) { const c = have.find(x => T(l).includes(x.snippet.language)); if (!c) { console.log(`${id}: no ${l} track`); continue; }
    if (!yes) { console.log(`${id}: would remove ${l}`); continue; }
    await api(`captions?id=${c.id}`, { method: 'DELETE' }); console.log(`${id}: removed ${l}`); }
} else if (cmd === 'privacy') {
  // privacy public|private|unlisted <videoId…>: change a video's visibility now (keeps the rest of its status; clears a schedule).
  // Making a video public is an owner decision — run only after the owner's OK. 50 units each (+1 to read)
  const [to, ...ids] = rest; if (!['public', 'private', 'unlisted'].includes(to) || !ids.length) { console.log('usage: privacy public|private|unlisted <id…>'); process.exit(1); }
  if (to === 'public') { const no = ids.map(finalGuard).filter(Boolean); if (no.length) { console.log(no.join('\n')); process.exit(1); } }
  const j = await api('videos?part=status&id=' + ids.join(','));
  for (const v of j.items || []) {
    const s = { ...v.status, privacyStatus: to }; for (const k of ['publishAt', 'uploadStatus', 'failureReason', 'rejectionReason']) delete s[k];
    const r = await api('videos?part=status', { method: 'PUT', body: JSON.stringify({ id: v.id, status: s }) }); console.log(v.id, v.status.privacyStatus, '→', r.status.privacyStatus);
  }
} else if (cmd === 'delete') {
  // delete <videoId…> --yes: delete videos for good (cannot be undone) — ONLY with the owner's explicit OK for those ids.
  // Prints each video's title/privacy/views first; without --yes it stops there. 50 units each
  const yes = rest.includes('--yes'), ids = rest.filter(a => a !== '--yes');
  const j = await api('videos?part=snippet,status,statistics&id=' + ids.join(','));
  for (const v of j.items || []) console.log(v.id, v.status.privacyStatus, 'views', v.statistics.viewCount, '|', v.snippet.channelTitle, '|', v.snippet.title);
  if (!yes) { console.log('(dry run — add --yes to delete)'); process.exit(0); }
  for (const v of j.items || []) { await api('videos?id=' + v.id, { method: 'DELETE' }); console.log('deleted', v.id); }
} else if (cmd === 'unschedule') {
  // unschedule <videoId…>: cancel a scheduled publish — the video stays private (nothing is deleted; the owner deletes). 50 units each
  for (const id of rest) { await api('videos?part=status', { method: 'PUT', body: JSON.stringify({ id, status: { privacyStatus: 'private', selfDeclaredMadeForKids: false, containsSyntheticMedia: false } }) }); console.log(id, '→ private, schedule cancelled'); }
} else if (cmd === 'tags-add') {
  // tags-add <videoId> <tag,tag,…>: add search terms viewers actually used (Studio → 분석 → 검색어) to a video's tags; keeps
  // every existing tag and the rest of the snippet as it is (snippet PUT replaces all fields, so they are sent back). ~51 units
  const [id, list] = rest, add = (list || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!id || !add.length) { console.log('usage: tags-add <videoId> <tag,tag,…>'); process.exit(1); }
  const v = ((await api(`videos?part=snippet&id=${id}`)).items || [])[0]; if (!v) { console.log(id, 'not found'); process.exit(1); }
  const s = v.snippet, old = s.tags || [], tags = [...old, ...add.filter(t => !old.includes(t))];
  if (tags.length === old.length) { console.log(id, 'already has', add.join(', ')); process.exit(0); }
  if (tags.join(',').length > 480) { console.log(id, 'tags would exceed YouTube\'s 500-character limit'); process.exit(1); }
  const snippet = { title: s.title, description: s.description, categoryId: s.categoryId, tags, defaultLanguage: s.defaultLanguage, defaultAudioLanguage: s.defaultAudioLanguage };
  await api('videos?part=snippet', { method: 'PUT', body: JSON.stringify({ id, snippet }) });
  console.log(`${id}: tags ${old.length} → ${tags.length} (+ ${tags.slice(old.length).join(', ')})`);
} else if (cmd === 'pin-line') {
  // pin-line <videoId> <tag> "<line>" [--last] [--dry]: put one line into the channel's OWN top-level comment on a video (the pinned one
  // when there are several): the line that starts with <tag> is replaced, otherwise the line goes first (--last: at the end).
  // comments.update keeps the pin. For the 14-min hub's "▶ 새 영상:" line (rule endscreen-newest) and a song's "📺 이 노래가 나온 영상"
  // line (rule film-song-crosslinks). ~51 units. Prints before/after; --dry changes nothing.
  const dry = rest.includes('--dry'), last = rest.includes('--last'), [id, tag, line] = rest.filter(a => !a.startsWith('--'));
  if (!id || !tag || !line || !line.startsWith(tag)) { console.log('usage: pin-line <videoId> <tag> "<line starting with tag>" [--last] [--dry]'); process.exit(1); }
  const me = (await api('channels?part=id&mine=true')).items[0].id;
  const th = (await api(`commentThreads?part=snippet&videoId=${id}&maxResults=100&textFormat=plainText`)).items || [];
  const own = th.map(t => t.snippet.topLevelComment).filter(c => c.snippet.authorChannelId?.value === me);
  if (!own.length) { console.log(`${id}: no comment by the channel — post + pin it first (studio-comment.js)`); process.exit(1); }
  const c = own.length > 1 ? own.sort((a, b) => b.snippet.textOriginal.length - a.snippet.textOriginal.length)[0] : own[0];   // several: the long (pinned) one
  // "<line>" may hold several lines ("\n" written literally works too): that many lines are replaced from the tagged one on
  // (the hub's "▶ 새 영상: <title>" + the URL on the next line)
  const add = line.replace(/\\n/g, '\n').split('\n');
  const old = c.snippet.textOriginal, L = old.split('\n'), i = L.findIndex(l => l.startsWith(tag));
  if (i >= 0) L.splice(i, add.length, ...add); else last ? L.push(...add) : L.unshift(...add);
  const now = L.join('\n');
  if (now === old) { console.log(`${id}: unchanged`); process.exit(0); }
  console.log(`${id} comment ${c.id}${own.length > 1 ? ` (${own.length} own comments — chose the longest)` : ''}\n--- before\n${old}\n--- after\n${now}`);
  if (!dry) { await api('comments?part=snippet', { method: 'PUT', body: JSON.stringify({ id: c.id, snippet: { textOriginal: now } }) }); console.log('updated'); }
} else if (cmd === 'comments') {
  // comments [--since ISO|--hours N] [--max N]: viewers' top-level comments on this channel's videos, newest first (the channel's own
  // are left out) — for the daily triage in motion/README.md "댓글 관리". Read-only, ~2–4 units. Default: the last 26 hours.
  // Replies too (2026-12-25): a new reply can sit under an old comment, so the newest 100 threads are always scanned for replies in the
  // window; a thread whose inline replies are incomplete costs 1 unit more. A reply under an older thread than those is not found.
  const flag = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : null; };
  const since = Date.parse(flag('--since') || '') || Date.now() - (+flag('--hours') || 26) * 3600e3, max = +flag('--max') || 100;
  const me = (await api('channels?part=id&mine=true')).items[0].id, out = [];
  let tokn = '';
  do { const j = await api(`commentThreads?part=snippet,replies&allThreadsRelatedToChannelId=${me}&order=time&textFormat=plainText&maxResults=100${tokn ? '&pageToken=' + tokn : ''}`);
    for (const t of j.items || []) { const s = t.snippet, c = s.topLevelComment.snippet;
      if (s.totalReplyCount) {
        let rs = t.replies?.comments || [];
        if (rs.length < s.totalReplyCount) { rs = []; let p = ''; do { const r = await api(`comments?part=snippet&parentId=${t.id}&textFormat=plainText&maxResults=100${p ? '&pageToken=' + p : ''}`); rs.push(...(r.items || [])); p = r.nextPageToken; } while (p); }
        for (const { id, snippet: r } of rs) if (Date.parse(r.publishedAt) >= since && r.authorChannelId?.value !== me) out.push({ id, video: s.videoId, at: r.publishedAt, who: r.authorDisplayName, likes: r.likeCount, replies: 0, to: `${c.authorDisplayName} "${c.textOriginal.replace(/\s+/g, ' ').slice(0, 40)}"`, text: r.textOriginal });
      }
      if (Date.parse(c.publishedAt) < since) continue;
      if (c.authorChannelId?.value !== me) out.push({ id: t.id, video: s.videoId, at: c.publishedAt, who: c.authorDisplayName, likes: c.likeCount, replies: s.totalReplyCount, text: c.textOriginal }); }
    tokn = out.length < max && j.nextPageToken && !(j.items || []).some(t => Date.parse(t.snippet.topLevelComment.snippet.publishedAt) < since) ? j.nextPageToken : '';
  } while (tokn);
  out.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const ids = [...new Set(out.map(c => c.video))], title = {};
  for (let i = 0; i < ids.length; i += 50) for (const v of (await api(`videos?part=snippet&id=${ids.slice(i, i + 50).join(',')}`)).items || []) title[v.id] = v.snippet.title;
  console.log(`${out.length} viewer comments since ${new Date(since).toISOString()}`);
  for (const c of out.slice(0, max)) console.log(`\n${c.at.slice(0, 16)} ${c.id} on ${c.video} (${(title[c.video] || '').slice(0, 30)}) — ${c.who}${c.to ? ` · 답글 → ${c.to}` : ''} · likes ${c.likes} · replies ${c.replies} · ${c.text.length} chars\n  ${c.text.replace(/\s*\n\s*/g, ' / ').slice(0, 400)}${c.text.length > 400 ? ' …' : ''}`);
} else if (cmd === 'film-schedule') {
  // film-schedule <film> <v|h> <videoId> <ISO> [--dry]: a new film's upload (motion/films/<film>/youtube.json) → title, description,
  // tags, category Education, Korean, and scheduled public at <ISO> (private until then). 50 units.
  const [film, o, id, at] = rest.filter(a => !a.startsWith('--')), f = JSON.parse(readFileSync(join(M, 'films', film, 'youtube.json'), 'utf8'))[o];
  if (!f || !id || !at || !(Date.parse(at) > Date.now() + 15 * 60e3)) { console.log('usage: film-schedule <film> <v|h> <videoId> <ISO at least 15 min ahead>'); process.exit(1); }
  const when = new Date(at).toISOString(); { const no = finalGuard(id) || finalFilmGuard(film, o); if (no) { console.log(no); process.exit(1); } }
  console.log(`${film} ${o} ${id} → public at ${when} | ${f.title}`); if (rest.includes('--dry')) process.exit(0);
  await api('videos?part=snippet,status', { method: 'PUT', body: JSON.stringify({ id, snippet: { title: f.title, description: f.description, tags: f.tags, categoryId: '27', defaultLanguage: 'ko', defaultAudioLanguage: 'ko' },
    status: { privacyStatus: 'private', publishAt: when, selfDeclaredMadeForKids: false, containsSyntheticMedia: false } }) });
  console.log('  saved — confirm with: check ' + id + ' (a read right after the write can still show the old values)');
} else if (cmd === 'film-desc') {
  // film-desc <film> <key> <videoId> [--dry]: rewrite an existing video's description (and title, tags) from
  // motion/films/<film>/youtube.json[key] — privacy and schedule are left as they are (a public video stays public). 50 units.
  const [film, key, id] = rest.filter(a => !a.startsWith('--')), f = JSON.parse(readFileSync(join(M, 'films', film, 'youtube.json'), 'utf8'))[key];
  if (!f || !id) { console.log('usage: film-desc <film> <key> <videoId> [--dry]'); process.exit(1); }
  const cur = (await api(`videos?part=snippet&id=${id}`)).items?.[0]; if (!cur) { console.log('no such video ' + id); process.exit(1); }
  console.log(`${film} ${key} ${id}: "${cur.snippet.title}" → "${f.title}" · description ${cur.snippet.description.length} → ${f.description.length} chars`); if (rest.includes('--dry')) { writeFileSync(join(M, 'out', `desc-live-${id}.txt`), cur.snippet.description); console.log('  live description → motion/out/desc-live-' + id + '.txt'); process.exit(0); }
  await api('videos?part=snippet', { method: 'PUT', body: JSON.stringify({ id, snippet: { ...cur.snippet, title: f.title, description: f.description, tags: f.tags || cur.snippet.tags, categoryId: cur.snippet.categoryId || '27' } }) });
  console.log('  saved');
} else if (cmd === 'read-links') {
  // read-links <videoId…> [--dry]: put the Korean film's 개역개정 reading list (manifest.json languages.ko.film, the block from
  // "📖 장면마다 나온 말씀…" to the blank line) into live descriptions, just above the "성경 인용" line — everything else in the
  // live text (edited over time in Studio) stays. Skips a video that already has a bible.bskorea link. 50 units each.
  const ids = rest.filter(a => !a.startsWith('--')), dry = rest.includes('--dry');
  const md = JSON.parse(readFileSync(join(HERE, 'manifest.json'), 'utf8')).languages.ko.film.description.split('\n'), a = md.findIndex(l => l.startsWith('📖'));
  const block = md.slice(a, md.indexOf('', a) + 1); if (a < 0 || block.length < 3) { console.log('no reading list in manifest.json — run node motion/youtube/manifest.mjs'); process.exit(1); }
  for (const id of ids) { const cur = (await api(`videos?part=snippet&id=${id}`)).items?.[0]; if (!cur) { console.log(id, 'not found'); continue; }
    const d = cur.snippet.description; if (d.includes('bible.bskorea.or.kr')) { console.log(id, 'already has the links'); continue; }
    const L = d.split('\n'), at = L.findIndex(l => l.startsWith('성경 인용')), nd = (at < 0 ? [...L, '', ...block.slice(0, -1)] : [...L.slice(0, at), ...block, ...L.slice(at)]).join('\n');
    if (nd.length > 5000) { console.log(id, 'too long', nd.length); continue; }
    console.log(`${id} "${cur.snippet.title}": ${d.length} → ${nd.length} chars${at < 0 ? ' (no 성경 인용 line — appended)' : ''}`);
    if (dry) { writeFileSync(join(M, 'out', `desc-read-${id}.txt`), nd); continue; }
    await api('videos?part=snippet', { method: 'PUT', body: JSON.stringify({ id, snippet: { ...cur.snippet, description: nd, categoryId: cur.snippet.categoryId || '27' } }) }); console.log('  saved'); }
} else if (cmd === 'strip-credit') {
  // strip-credit [--dry] [--max N]: drop the tools credit line (credit.mjs) from every video on this channel (YT_AS=GLOBAL for
  // the international one) — its description and every localized description; title, tags, privacy and schedule stay.
  // Listing costs ~1 unit per 50 videos, each changed video 50 → at most --max updates a run (default 120; 10k/day shared
  // with the daily routine). Run again the next day: videos already clean are skipped. --dry writes every removed sentence
  // to motion/out/strip-credit-<channel>.txt to read before the real run.
  const dry = rest.includes('--dry'), mi = rest.indexOf('--max'), max = mi >= 0 ? +rest[mi + 1] : 120;
  const chn = (await api('channels?part=contentDetails,snippet&mine=true')).items[0], ids = []; let pt = '';
  do { const p = await api(`playlistItems?part=contentDetails&maxResults=50&playlistId=${chn.contentDetails.relatedPlaylists.uploads}${pt ? '&pageToken=' + pt : ''}`);
    ids.push(...p.items.map(i => i.contentDetails.videoId)); pt = p.nextPageToken; } while (pt);
  const todo = [], log = [];
  for (let i = 0; i < ids.length; i += 50) for (const x of (await api(`videos?part=snippet,localizations&id=${ids.slice(i, i + 50).join(',')}`)).items) {
    const d = dropCredit(x.snippet.description), loc = x.localizations || {}, nl = {}; let lc = false;
    for (const [k, o] of Object.entries(loc)) { const ld = dropCredit(o.description || ''); nl[k] = { ...o, description: ld }; if (ld !== (o.description || '')) lc = true; }
    if (d === x.snippet.description && !lc) continue; todo.push({ x, d, nl, lc });
    const cut = (a, b) => a.split('\n').filter(l => /ElevenLabs/.test(l)).map(l => '  - ' + l.slice(-160)).concat(b.split('\n').filter(l => /ElevenLabs/.test(l)).map(l => '  ! still: ' + l));
    log.push(`${x.id} ${x.snippet.title}`, ...cut(x.snippet.description, d), ...Object.keys(loc).filter(k => nl[k].description !== (loc[k].description || '')).map(k => `  [${k}] ${(loc[k].description.match(/[^\n]*ElevenLabs[^\n]*/) || [''])[0].slice(-120)}`)); }
  console.log(`${chn.snippet.title}: ${ids.length} videos, ${todo.length} still carry the credit line`);
  if (dry) { const f = join(M, 'out', `strip-credit-${chn.id}.txt`); writeFileSync(f, log.join('\n') + '\n'); console.log('  removed sentences → ' + f); process.exit(0); }
  let n = 0; for (const { x, d, nl, lc } of todo.slice(0, max)) {
    await api(`videos?part=snippet${lc ? ',localizations' : ''}`, { method: 'PUT', body: JSON.stringify({ id: x.id, snippet: { ...x.snippet, description: d, categoryId: x.snippet.categoryId || '27' }, ...(lc ? { localizations: nl } : {}) }) });
    n++; }
  console.log(`  updated ${n}${todo.length > n ? ` — ${todo.length - n} left, run again (tomorrow if the quota is spent)` : ''}`);
} else if (cmd === 'playlist-privacy') {
  // playlist-privacy private|public|unlisted <playlistId…> [--dry]: change who can see a playlist (nothing removed, reversible). 50 units each.
  // (관리자 2026-11-13: 한국어 채널에 남은 외국어 재생목록 15개를 비공개로)
  const [to, ...ids] = rest.filter(a => !a.startsWith('--')), dry = rest.includes('--dry');
  if (!['private', 'public', 'unlisted'].includes(to) || !ids.length) { console.log('usage: playlist-privacy private|public|unlisted <playlistId…> [--dry]'); process.exit(1); }
  for (const id of ids) { const p = (await api(`playlists?part=snippet,status&id=${id}`)).items?.[0]; if (!p) { console.log(`${id}: not found`); continue; }
    if (p.status.privacyStatus === to) { console.log(`${id}: already ${to} — ${p.snippet.title}`); continue; }
    console.log(`${id}: ${p.status.privacyStatus} → ${to} — ${p.snippet.title}`); if (dry) continue;
    await api('playlists?part=snippet,status', { method: 'PUT', body: JSON.stringify({ id, snippet: { title: p.snippet.title, description: p.snippet.description, defaultLanguage: p.snippet.defaultLanguage }, status: { privacyStatus: to } }) }); }
} else if (cmd === 'text-edit') {
  // text-edit <spec.json> [--dry]: line edits on live text, everything else kept. spec = { videos: [ids], channel: true,
  //   playlists: [ids], drop: [regex…], replace: [[regex, to]…], append: [line…], title: "<playlist title>" }.
  // A line matching a drop regex is removed; replace runs per line; append lines are added after the last "▶" line
  // (or at the end) unless already present. --dry writes before/after to motion/out/text-edit-<id>.txt. Video 50 units,
  // channel 50, playlist 50. (관리자 2026-11-13: 채널·14분 설명 문구 정리)
  const s = JSON.parse(readFileSync(rest.find(a => !a.startsWith('--')), 'utf8').replace(/^﻿/, '')), dry = rest.includes('--dry');
  const edit = d => { let L = d.split('\n').filter(l => !(s.drop || []).some(r => new RegExp(r).test(l)));
    L = L.map(l => (s.replace || []).reduce((a, [r, to]) => a.replace(new RegExp(r), to), l));
    const add = (s.append || []).filter(a => !L.includes(a)); if (add.length) { const at = L.map(l => l.startsWith('▶')).lastIndexOf(true); at < 0 ? L.push('', ...add) : L.splice(at + 1, 0, ...add); }
    return L.join('\n'); };
  const show = (id, a, b) => { console.log(`${id}: ${a === b ? 'no change' : `${a.length} → ${b.length} chars`}`); if (dry) writeFileSync(join(M, 'out', `text-edit-${id}.txt`), `--- before\n${a}\n\n--- after\n${b}\n`); return a !== b && !dry; };
  for (const id of s.videos || []) { const cur = (await api(`videos?part=snippet&id=${id}`)).items?.[0]; if (!cur) { console.log(id, 'not found'); continue; }
    const nd = edit(cur.snippet.description); if (show(id, cur.snippet.description, nd)) { await api('videos?part=snippet', { method: 'PUT', body: JSON.stringify({ id, snippet: { ...cur.snippet, description: nd, categoryId: cur.snippet.categoryId || '27' } }) }); console.log('  saved'); } }
  if (s.channel) { const c = (await api('channels?part=brandingSettings&mine=true')).items[0], d = c.brandingSettings.channel.description || '', nd = edit(d);
    if (show('channel-' + c.id, d, nd)) { await api('channels?part=brandingSettings', { method: 'PUT', body: JSON.stringify({ id: c.id, brandingSettings: { ...c.brandingSettings, channel: { ...c.brandingSettings.channel, description: nd } } }) }); console.log('  saved'); } }
  for (const id of s.playlists || []) { const p = (await api(`playlists?part=snippet&id=${id}`)).items?.[0]; if (!p) { console.log(id, 'not found'); continue; }
    const nt = s.title || p.snippet.title, nd = edit(p.snippet.description || '');
    console.log(`playlist ${id}: "${p.snippet.title}" → "${nt}"`); if (show('playlist-' + id, p.snippet.description || '', nd) || (nt !== p.snippet.title && !dry)) {
      await api('playlists?part=snippet', { method: 'PUT', body: JSON.stringify({ id, snippet: { ...p.snippet, title: nt, description: nd } }) }); console.log('  saved'); } }
} else console.log('usage: node motion/youtube/yt-api.mjs whoami | captions [<lang…>] [--dry] | caption-file <videoId> <file> [lang] | film-schedule <film> <v|h> <videoId> <ISO> | film-desc <film> <key> <videoId> | status [<lang…>] | stats [<lang…>] [--from D] [--to D] | playlist-add <playlistId> <videoId…> | upload <lang> film|<n…> [--publish-at ISO] [--dry]');
