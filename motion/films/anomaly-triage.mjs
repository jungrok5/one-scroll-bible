#!/usr/bin/env node
// anomaly-triage.mjs <film> <anomaly.json> [--ori v|h] — before an anomaly report reaches the owner, set aside what the owner already decided.
// (관리자 #190, 2026-12-07 "그동안 통과한 것을 다시 수정 내용으로 올린 건 아닌지 봐줘" — the 「kingdom」 full-render check re-raised the
// mannequin look of scenes the owner had confirmed (가이사랴 #145 · 삭개오 #148 · 마태 25 #146 · 십자가 settled #31 …).)
// Each issue is mapped to its shot (motion/out/<film>-shots-sync.json, from shot-sync.mjs). An issue inside a shot listed in review.json
// `confirmed_shots` ({ "<block>": "<the owner's decision, #n>" }) and away from the shot's edges (> 0.3 s — a seam, a black frame or a
// stutter there is new work of the edit, not the confirmed scene) gets status "kept" with that reason; everything else stays "open".
// Writes review.json anomaly_check (or anomaly_check_h) = { render, at, issues[{ t, what, severity, shot, status, reason? }] } and prints
// only the open ones — that list is what goes to the owner (with one line: "n건은 확정한 장면이라 묻지 않음").
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out'), args = process.argv.slice(2);
const [film, src] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--ori'), ori = args.includes('--ori') ? args[args.indexOf('--ori') + 1] : 'v';
if (!film || !src) { console.error('usage: anomaly-triage.mjs <film> <anomaly.json> [--ori v|h]'); process.exit(1); }
const J = f => JSON.parse(readFileSync(f, 'utf8')), RP = join(HERE, film, 'review.json'), R = J(RP), A = J(src);
const SS = join(OUT, `${film}-shots-sync.json`); if (!existsSync(SS)) { console.error(`${SS} 없음 — node motion/films/shot-sync.mjs ${film}`); process.exit(1); }
const shots = J(SS).shots || [], conf = R.confirmed_shots || {}, EDGE = .3;
const num = t => typeof t === 'number' ? t : parseFloat(String(t).replace(/^[A-Z]\s*/, ''));
// an issue that names a span longer than 1 s ('283.7–338초', '12:29–12:43.5') is about the scene, not the seam at its start: use the middle
const sec = x => x.includes(':') ? x.split(':').reduce((a, b) => a * 60 + +b, 0) : +x;
const when = i => { const m = String(i.what || '').match(/(\d+(?::\d+)?(?:\.\d+)?)\s*[–-]\s*(\d+(?::\d+)?(?:\.\d+)?)/); const a = m && sec(m[1]), b = m && sec(m[2]);
  return m && b - a > 1 && Math.abs(a - num(i.t)) < 2 ? (a + b) / 2 : num(i.t); };
const issues = (A.issues || []).map(i => { const t = when(i), in_ = shots.filter(s => t >= s.from - .05 && t <= s.to + .05);
  const shot = in_.map(s => s.blk).join('+'), edge = in_.some(s => t - s.from < EDGE || s.to - t < EDGE) || in_.length !== 1;
  const c = !edge && conf[in_[0]?.blk];
  return { ...i, shot, status: c ? 'kept' : (i.status && i.status !== 'open' ? i.status : 'open'), ...(c ? { reason: `확정한 장면 — ${c}` } : {}) }; });
const key = ori === 'h' ? 'anomaly_check_h' : 'anomaly_check', old = R[key] || {};
// the render the sheets were cut from (frame-sheets.py manifest) — not the old record's: keeping old.render marked a new check as the
// previous render's and the anomaly gate kept asking (「kingdom」 2026-12-12)
const MF = join(OUT, 'frames', ori === 'h' ? `${film}-h` : film, 'manifest.json'), sheetRender = existsSync(MF) ? J(MF).render : null;
R[key] = { ...old, render: A.render || sheetRender || old.render, at: new Date().toISOString().slice(0, 10), issues };
writeFileSync(RP, JSON.stringify(R, null, 1) + '\n');
const open = issues.filter(i => i.status === 'open'), kept = issues.filter(i => i.status === 'kept'), sev = s => ({ BLOCKER: 0, MAJOR: 1, MINOR: 2 })[s] ?? 3;
for (const i of open.sort((a, b) => sev(a.severity) - sev(b.severity) || num(a.t) - num(b.t))) console.log(`${i.severity.padEnd(6)} ${String(i.t).padEnd(8)} ${i.shot.padEnd(12)} ${i.what}`);
console.log(`\n열림 ${open.length} · 확정한 장면이라 묻지 않음 ${kept.length}${kept.length ? ' (' + [...new Set(kept.map(i => i.shot))].join(' ') + ')' : ''} → review.json ${key}`);
