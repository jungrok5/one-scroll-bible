// How far back the daily comment job must look, per place (2026-12-24, 관리자 "응 고쳐줘"). The window used to be a fixed 26 hours, so
// a day the job did nothing lost its comments for good: 12/6–12/16 had no Chrome tools, every run still ended exit 0, and nobody
// looked at those comments. Now each place keeps the start time of the last run whose agent said it really looked there (its last
// line "CHECKED: ko intl ig threads" — exit 0 alone proves nothing), and the next run starts from that time.
//   node motion/youtube/comments-since.mjs                      — show the record and today's windows
//   node motion/youtube/comments-since.mjs done <ISO> <place…>  — record (daily-comments.ps1, after the agent)
// The record is local state next to the logs (gitignored). No or broken record = 14 days.
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const FILE = process.env.OSB_COMMENTS_STATE || fileURLToPath(new URL('../studio/logs/comments-checked.json', import.meta.url));
export const PLACES = { ko: '한국어 유튜브', intl: '국제 유튜브', ig: '인스타그램', threads: '스레드' };
const H = 3600e3, read = () => { try { const j = JSON.parse(readFileSync(FILE, 'utf8')); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
// 2 h of overlap for late arrivals, never less than the old 26 h; a time in the future is a broken record
export function since(place, now = Date.now()) {
  const t = Date.parse(read()[place]);
  return new Date(t <= now ? Math.min(t - 2 * H, now - 26 * H) : now - 14 * 24 * H).toISOString();
}
export const kst = iso => new Date(Date.parse(iso) + 9 * H).toISOString().slice(0, 16).replace('T', ' ');
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, at, ...places] = process.argv.slice(2);
  if (cmd === 'done') {
    const t = Date.parse(at), ok = [...new Set(places)].filter(p => Object.hasOwn(PLACES, p));
    if (!(t <= Date.now())) { console.error('done <ISO> <ko|intl|ig|threads …> — 시각이 없거나 미래다'); process.exit(1); }
    const s = read(); for (const p of ok) if (!(Date.parse(s[p]) > t)) s[p] = new Date(t).toISOString();
    mkdirSync(dirname(FILE), { recursive: true }); writeFileSync(FILE + '.tmp', JSON.stringify(s, null, 1)); renameSync(FILE + '.tmp', FILE);
    const no = Object.keys(PLACES).filter(p => !ok.includes(p));
    console.log(`확인 기록: ${ok.map(p => PLACES[p]).join(' · ') || '없음'}${no.length ? ` | 확인 못 한 곳(다음 실행이 이어서 본다): ${no.map(p => PLACES[p]).join(' · ')}` : ''}`);
  } else for (const p of Object.keys(PLACES)) console.log(`${PLACES[p]}: 마지막 확인 ${read()[p] ? kst(read()[p]) : '없음'} → ${kst(since(p))}(한국 시간)부터`);
}
