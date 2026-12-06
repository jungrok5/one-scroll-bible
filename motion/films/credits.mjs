// What a film cost, per service and per job — so the next film knows where the credits go (관리자 2026-12-07 #188: "클로드 토큰,
// 일레븐랩스 크레딧, 수노 토큰과 다운로드 크레딧도 최적화하도록 공정을 개선해줘. 단 영상 퀄리티가 최우선이야").
// One ledger per film: motion/films/<film>/credits.json { entries: [{ at, service, job, used, before?, after?, note? }] }.
//   node motion/films/credits.mjs <film> add <service> <job> <before> <after> [note]   (account counter before/after: used = after − before)
//   node motion/films/credits.mjs <film> add <service> <job> =<used> [note]             (a known amount)
//   node motion/films/credits.mjs <film> [--json]                                      (totals per service and job)
//   node motion/films/credits.mjs claude <session.jsonl>                                (Claude: turns, output tokens, cache reads, and the
//                                                                                        tool results that filled the context — images, browser)
// service: elevenlabs (account_get_usage character_count) · suno (account-usage credits; downloads as job "download") · claude
// job: narration · scribe · sfx · music · theme · download · stems · … (free words; keep them the same across films)
import { readFileSync, writeFileSync, existsSync, createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), [film, cmd, ...rest] = process.argv.slice(2);
if (!film) { console.error('usage: credits.mjs <film> [add <service> <job> <before> <after> [note] | add <service> <job> =<used> [note]] | credits.mjs claude <session.jsonl>'); process.exit(2); }

if (film === 'claude') {   // where a session's Claude tokens went
  const name = {}, by = {}, cnt = {}; let turns = 0, out = 0, cr = 0, cw = 0, imgs = 0;
  for await (const line of createInterface({ input: createReadStream(cmd, 'utf8'), crlfDelay: Infinity })) { let j; try { j = JSON.parse(line); } catch { continue; }
    const m = j.message; if (!m) continue;
    if (m.usage && j.type === 'assistant') { turns++; out += m.usage.output_tokens || 0; cr += m.usage.cache_read_input_tokens || 0; cw += m.usage.cache_creation_input_tokens || 0; }
    for (const c of Array.isArray(m.content) ? m.content : []) {
      if (c.type === 'tool_use') name[c.id] = c.name;
      if (c.type === 'tool_result') { const k = name[c.tool_use_id] || '?', s = JSON.stringify(c.content || ''); by[k] = (by[k] || 0) + s.length; cnt[k] = (cnt[k] || 0) + 1; if (s.includes('"type":"image"')) imgs++; } } }
  console.log(`turns ${turns} · output ${(out / 1e6).toFixed(1)}M tok · context re-read (cache) ${(cr / 1e9).toFixed(2)}B tok · cache written ${(cw / 1e6).toFixed(0)}M · images in results ${imgs}`);
  for (const [k, v] of Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`${(v / 1e6).toFixed(1).padStart(7)}M chars ${String(cnt[k]).padStart(5)}×  ${k}`);
  console.log('→ the re-read context is the bill: long sessions, images and screenshots kept in the main context (rules.json claude-token-economy)');
  process.exit(0);
}
const F = join(HERE, film, 'credits.json'), L = existsSync(F) ? JSON.parse(readFileSync(F, 'utf8')) : { entries: [] };
if (cmd === 'add') {
  const [service, job, a, b, ...note] = rest; if (!service || !job || !a) { console.error('add <service> <job> <before> <after> [note] | add <service> <job> =<used> [note]'); process.exit(2); }
  const e = { at: new Date().toISOString().slice(0, 16), service, job };
  if (a.startsWith('=')) { e.used = +a.slice(1); if (b) note.unshift(b); } else { e.before = +a; e.after = +b; e.used = Math.round((+b - +a) * 100) / 100; }
  if (note.length) e.note = note.join(' '); if (!Number.isFinite(e.used)) { console.error('not a number'); process.exit(2); }
  L.entries.push(e); writeFileSync(F, JSON.stringify(L, null, 1) + '\n'); console.log(`+ ${service} ${job} ${e.used}`); process.exit(0);
}
const tot = {}; for (const e of L.entries) { const s = tot[e.service] ??= { all: 0, jobs: {} }; s.all += e.used; s.jobs[e.job] = (s.jobs[e.job] || 0) + e.used; }
if (rest.includes('--json') || cmd === '--json') { console.log(JSON.stringify(tot)); process.exit(0); }
if (!L.entries.length) console.log(`${film}: no entries yet — credits.mjs ${film} add <service> <job> <before> <after>`);
for (const [s, v] of Object.entries(tot)) console.log(`${s}: ${Math.round(v.all)}  (` + Object.entries(v.jobs).sort((a, b) => b[1] - a[1]).map(([j, n]) => `${j} ${Math.round(n)}`).join(' · ') + ')');
