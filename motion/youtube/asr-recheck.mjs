// Re-remove YouTube's automatic captions from videos that went public in the last 2 days (관리자 2026-12-16 "둘다해").
// Why: an automatic track we removed can come back after the video goes public (「그리스도」 2026-11-16: removed in the morning,
// back in the afternoon), and a film's scene Shorts go public one a day for weeks (「kingdom」 12/16–1/5), so a one-time asr-off
// before publishing is not enough. Runs nightly from motion/studio/jobs/health.ps1 (23:40 KST, after the 19:00 releases): each video
// gets two passes — the night it went public and the next night.
//   node motion/youtube/asr-recheck.mjs [--dry] [--days 2]
// Picks from motion/youtube/uploaded.json every film's h / v / clips.K that has our captions (captions[] non-empty) and a publish_at
// between now − days and now; runs `yt-api.mjs asr-off <ids>` (Korean channel; ~50 units to list + 50 per removed track) and records
// the date in <film>.asr_off.recheck[]. Never touches a video without our own tracks (asr-off leaves those alone).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const HERE = dirname(fileURLToPath(import.meta.url)), UF = join(HERE, 'uploaded.json');
const args = process.argv.slice(2), dry = args.includes('--dry'), days = args.includes('--days') ? +args[args.indexOf('--days') + 1] : 2;
const U = JSON.parse(readFileSync(UF, 'utf8')), now = Date.now(), from = now - days * 864e5;
const due = [];
for (const [film, F] of Object.entries(U)) { if (!F || typeof F !== 'object' || Array.isArray(F)) continue;
  const vids = [['h', F.h], ['v', F.v], ...Object.entries(F.clips || {}).map(([k, c]) => ['clip-' + k, c])];
  for (const [k, x] of vids) { const t = Date.parse(x?.publish_at || '');
    if (x?.id && x.captions?.length && t >= from && t <= now) due.push({ film, k, id: x.id }); } }
if (!due.length) { console.log(`asr-recheck: 지난 ${days}일 사이 공개된 (우리 자막 있는) 영상 없음`); process.exit(0); }
console.log('asr-recheck: ' + due.map(d => `${d.film} ${d.k} ${d.id}`).join(' · '));
const r = spawnSync(process.execPath, [join(HERE, 'yt-api.mjs'), 'asr-off', ...due.map(d => d.id), ...(dry ? ['--dry'] : [])], { encoding: 'utf8' });
const out = (r.stdout || '') + (r.stderr || ''); console.log(out.trim());
if (dry || /quota/i.test(out)) process.exit(/quota/i.test(out) ? 1 : 0);
const today = new Date(now + 9 * 3600e3).toISOString().slice(0, 10), U2 = JSON.parse(readFileSync(UF, 'utf8'));   // re-read: another tool may have saved meanwhile
for (const film of new Set(due.map(d => d.film))) { const A = U2[film].asr_off || (U2[film].asr_off = { ids: [] });
  const ids = due.filter(d => d.film === film).map(d => d.id); A.ids = [...new Set([...(A.ids || []), ...ids])];
  A.recheck = [...(A.recheck || []), { at: today, ids, removed: out.split('\n').filter(l => ids.some(id => l.startsWith(id + ': removed'))).length }].slice(-60); }
writeFileSync(UF, JSON.stringify(U2, null, 1) + '\n');
