// A long film's scene Shorts on the Korean channel: record the Studio upload ids, then schedule them one a day (rule shorts schedule:
// the day after the film went public, one each day at the set time, Sundays KST skipped, in film order) and upload their captions.
// (「kingdom」 2026-12-16 — 18 Shorts; the steps were done by hand for 「그리스도」's 3.)
//   node motion/films/clips-publish.mjs <film> plan [--time 19:00]           → film order + dates (no API)
//   node motion/films/clips-publish.mjs <film> record K=<id> [K=<id> …]      → uploaded.json <film>.clips.K + hooks.json items.K.id
//   node motion/films/clips-publish.mjs <film> go [--time 19:00] [--dry]     → for every recorded clip without publish_at:
//        yt-api film-schedule <film> clip-K (refused before the final-cut confirmation — rule final-cut-confirm) + caption-file
//        motion/out/<film>-clip-K.ko.vtt (node motion/films/clip-vtt.mjs <film> makes them)
//   --budget <units> (default 9000): stop before the run would pass it — the Data API gives 10,000 a day, reset at 17:00 KST; a
//        Short costs ~451 (schedule 50 + read 1 + caption 400). 「kingdom」 ran dry at the 16th of 18 (2026-12-16) → plan shows the split.
// After: covers `node motion/youtube/thumbs/shorts/apply.mjs clips-<film>`, related video = the film's landscape cut (Studio
// studio-related.js __osbRelated), automatic captions `yt-api.mjs asr-off <ids>`, Instagram/Threads the same day (rule clips-social).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..'), UF = join(ROOT, 'motion/youtube/uploaded.json');
const args = process.argv.slice(2), [film, cmd, ...rest] = args.filter(a => !a.startsWith('--')), dry = args.includes('--dry');
const time = args.includes('--time') ? args[args.indexOf('--time') + 1] : '19:00';
const budget = args.includes('--budget') ? +args[args.indexOf('--budget') + 1] : 9000, COST = { schedule: 51, caption: 400 };
if (!film || !cmd) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1); }
const J = f => JSON.parse(readFileSync(f, 'utf8')), U = J(UF), R = J(join(HERE, film, 'review.json')), Y = J(join(HERE, film, 'youtube.json'));
const F = U[film] || (U[film] = {}); F.clips = F.clips || {};
const order = [...(R.clips || [])].sort((a, b) => a.from - b.from).map(c => c.id);
// dates: from the day after the landscape cut went public (KST), one a day, no Sunday
function dates() { const pub = F.h?.publish_at; if (!pub) { console.log(`uploaded.json ${film}.h.publish_at 없음`); process.exit(1); }
  const [hh, mm] = time.split(':').map(Number); let d = new Date(Date.parse(pub) + 9 * 3600e3); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1));
  const out = {}; for (const k of order) { while (d.getUTCDay() === 0) d = new Date(d.getTime() + 864e5);
    out[k] = new Date(d.getTime() + (hh * 60 + mm - 9 * 60) * 60e3).toISOString(); d = new Date(d.getTime() + 864e5); } return out; }
const kst = iso => new Date(Date.parse(iso) + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' KST';
const save = () => writeFileSync(UF, JSON.stringify(U, null, 1) + '\n');
if (cmd === 'plan') { const D = dates(); for (const k of order) console.log(`${k.padEnd(4)} ${kst(D[k])}  ${F.clips[k]?.id || '-'}  ${Y['clip-' + k]?.title || ''}`);
  const todo = order.filter(k => !F.clips[k]?.publish_at), per = k => COST.schedule + (existsSync(join(ROOT, 'motion/out', `${film}-clip-${k}.ko.vtt`)) ? COST.caption : 0);
  const units = todo.reduce((a, k) => a + per(k), 0), perRun = Math.max(1, Math.floor(budget / (COST.schedule + COST.caption)));
  if (todo.length) console.log(`\nAPI: 남은 ${todo.length}편 ≈ ${units} units — go 한 번에 ${perRun}편(--budget ${budget}), ${Math.ceil(todo.length / perRun)}번(하루 한도 10,000, 17:00 KST에 새로)`); }
else if (cmd === 'record') {
  const HF = join(ROOT, 'motion/youtube/thumbs/shorts', `clips-${film}`, 'hooks.json'), H = existsSync(HF) ? J(HF) : null;
  for (const a of rest) { const [k, id] = a.split('='); if (!order.includes(k) || !/^[\w-]{11}$/.test(id || '')) { console.log('skip', a); continue; }
    F.clips[k] = { ...(F.clips[k] || {}), id, title: Y['clip-' + k]?.title, related_target: F.h?.id, uploaded: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10) };
    if (H?.items?.[k]) H.items[k].id = id; console.log(k, id); }
  save(); if (H) writeFileSync(HF, JSON.stringify(H, null, 1) + '\n'); }
else if (cmd === 'go') { const D = dates(); let spent = 0;
  for (const k of order) { const c = F.clips[k]; if (!c?.id || c.publish_at) continue;
    if (Date.parse(D[k]) < Date.now() + 15 * 60e3) { console.log(`${k}: ${kst(D[k])} 이미 지남/임박 — 건너뜀(직접 정한다)`); continue; }
    const run = a => { const r = spawnSync(process.execPath, [join(ROOT, 'motion/youtube/yt-api.mjs'), ...a], { encoding: 'utf8' }); return (r.stdout || '') + (r.stderr || ''); };
    const vtt0 = join(ROOT, 'motion/out', `${film}-clip-${k}.ko.vtt`), need = COST.schedule + (existsSync(vtt0) ? COST.caption : 0);
    if (spent + need > budget) { console.log(`예산 ${budget} units에서 멈춤(쓴 것 ≈ ${spent}) — 나머지는 17:00 KST 뒤에 go 다시`); break; }
    console.log(`${k} ${c.id} → ${kst(D[k])}`); spent += need; if (dry) continue;
    const s = run(['film-schedule', film, 'clip-' + k, c.id, D[k]]); if (!/saved/.test(s)) { console.log('  ✗ ' + s.trim() + (/quota/i.test(s) ? '\n  할당량 끝 — 17:00 KST 뒤에 go 다시' : '')); break; }
    c.publish_at = D[k]; c.privacy = 'private (scheduled)';
    const vtt = join(ROOT, 'motion/out', `${film}-clip-${k}.ko.vtt`);
    if (existsSync(vtt)) { const t = run(['caption-file', c.id, vtt, 'ko']); console.log('  ' + t.trim().split('\n').pop()); if (!/error|usage|✗|quota/i.test(t)) c.captions = ['ko']; else if (/quota/i.test(t)) { save(); console.log('  할당량 끝 — 자막은 17:00 KST 뒤에 yt-api caption-file로'); break; } }
    save(); } }
else console.log('cmd: plan | record | go');
