// Which Instagram Reel is which clip — a committed record (결정함 D9, 관리자 2026-12-21 "ㄱㄱ"): the analysis used to match Reels to
// YouTube Shorts by guessing from the date. The posting plans (motion/out/insta/reels-<name>/plan.json, written by film_reels_plan.mjs ·
// insta_reels_plan.mjs · song/sheet.mjs) already know each Reel's clip and time, but motion/out/ is not committed — so they are copied here.
//   node motion/social/reels-log.mjs sync            — read every plan.json → motion/social/reels-log.json (keeps entries whose plan is gone)
//   node motion/social/reels-log.mjs on "12월 18일"   — the Reels planned for that KST day (what collect.mjs report uses)
// One Reel a day (rule clips-social) makes a day's label unambiguous; a day with two entries is shown as "둘 중 하나".
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const M = join(dirname(fileURLToPath(import.meta.url)), '..'), LOG = join(M, 'social', 'reels-log.json'), OUTS = join(M, 'out', 'insta');
const load = () => existsSync(LOG) ? JSON.parse(readFileSync(LOG, 'utf8')) : { _about: 'Instagram Reels ↔ clip — node motion/social/reels-log.mjs (머리말)', plans: {} };
const kstDay = at => { const d = new Date(Date.parse(at) + 9 * 3600e3); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; };

export function sync() {
  const L = load(); let n = 0;
  if (existsSync(OUTS)) for (const dir of readdirSync(OUTS).filter(d => d.startsWith('reels-'))) {
    const f = join(OUTS, dir, 'plan.json'); if (!existsSync(f)) continue;
    let P; try { P = JSON.parse(readFileSync(f, 'utf8')); } catch { continue; }
    const rows = (Array.isArray(P) ? P : P.reels || P.items || []).filter(r => r.at).map(r => ({ n: r.n, clip: r.scene, at: r.at, title: String(r.caption || '').split('\n')[0].trim() }));
    if (!rows.length) continue;
    L.plans[dir.slice(6)] = rows; n += rows.length;
  }
  writeFileSync(LOG, JSON.stringify(L, null, 1) + '\n'); return n;
}
// Reels planned for a KST day label as Instagram prints it ("12월 18일")
export function on(label) {
  const L = load(), want = String(label).replace(/\s+/g, ' ').trim();
  return Object.entries(L.plans).flatMap(([plan, rows]) => rows.filter(r => kstDay(r.at) === want).map(r => ({ plan, ...r })));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'sync') console.log(`${sync()} reels → motion/social/reels-log.json`);
  else if (cmd === 'on' && arg) for (const r of on(arg)) console.log(`${r.plan} ${r.clip} ${r.at} ${r.title}`);
  else { console.log('usage: reels-log.mjs sync | on "12월 18일"'); process.exit(1); }
}
