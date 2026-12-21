// Put a film's effects back to a known-good version, then lay only the intended edits on top — 「kingdom」 v8 (관리자 2026-12-14
// 「또 의도하지 않게 수정한곳 싹 찾아. 수정해놓고 왜 말도안하」): a rebuild between v7 and v8 dropped the #252 glass foley and the remap
// copies, brought back the two glass whooshes #252 had replaced, pulled ~30 effects after the inserted Q132 back 1.9 s and re-levelled a
// dozen more — none of it asked for. This tool starts again from the base commit's sfx-plan.json + cues.json sfx and applies a spec:
//   node motion/films/sfx-restore.mjs <film> <spec.json> [--dry]
// spec = {
//   base: "<commit>",                         the version the owner heard and judged (its sfx-plan.json and cues.json sfx are the truth)
//   shift: [[after, by], …],                  time inserts made since (time-insert.mjs): every t / at past `after` moves by `by`
//   copy: [{ t, fields: ["sound", "fit"] }],  intended edits made since, taken from the CURRENT plan: the base item at t (base clock) gets these
//                                             fields of the current item with the same kind + what nearest its shifted time (≤ 8 s)
//   beds: ["B10", …],                         beds taken whole from the current plan (new ones, or a mute)
//   mute: [{ t, why }],                       base items to silence (e.g. replaced by hand cues)
//   set:  [{ t, … }],                         field overrides on a base item (t on the base clock; a new `to` moves it — current clock)
//   picks: "current"                          take sfx-plan picks from the current plan (new takes and the owner's choices)
// }
// Writes sfx-plan.json and cues.json (sfx only — music, bus and the rest stay as they are now). Then: sfx-cues.mjs build <film> — it keeps
// the hand cues and lists every change against this restored cues.json, which must be exactly the intended ones.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..');
const [film, specF, ...rest] = process.argv.slice(2);
if (!film || !specF) { console.error('usage: sfx-restore.mjs <film> <spec.json> [--dry]'); process.exit(2); }
const S = join(HERE, film, 'sound'), rel = f => `motion/films/${film}/sound/${f}`;
const json = s => JSON.parse(s.replace(/^﻿/, '')), read = f => json(readFileSync(join(S, f), 'utf8'));
const spec = json(readFileSync(specF, 'utf8'));
const atBase = f => json(execFileSync('git', ['show', `${spec.base}:${rel(f)}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }));
const sh = t => { let v = t; for (const [after, by] of spec.shift || []) if (t > after) v += by; return Math.round(v * 100) / 100; };
const P0 = atBase('sfx-plan.json'), C0 = atBase('cues.json'), Pn = read('sfx-plan.json'), Cn = read('cues.json');
const near = (t, tol = .02) => { const x = P0.items.find(i => Math.abs(i.t - t) <= tol); if (!x) throw new Error(`no base item at ${t}`); return x; };
const log = [];
// what was HEARD wins over the plan: a cue moved by hand or by sound-edit remap `fix` (v7: X209 18:04, X216 18:35, X220 18:43) kept its
// new time in cues.json only — rebuilding from the plan would put it back. Each base cue X### is its plan item (index, same words):
// that item takes the cue's time (at + lead).
for (const q of C0.sfx) { const m = /^X(\d{3})$/.exec(q.id); if (!m) continue; const x = P0.items[+m[1]];
  if (!x || x.what.slice(0, 80) !== q.what) { log.push(`warn   ${q.id}@${q.at} matches no plan item by index — left`); continue; }
  const t = Math.round((q.at + (x.sound?.lead ?? .05)) * 100) / 100; if (Math.abs(t - x.t) > .03) { log.push(`heard  ${q.id} plan ${x.t} → ${t} (as v7 played it) ${(x.ko || x.what).slice(0, 40)}`); x.t = t; } }
// edits on the base clock first (they name base times), then the shift
for (const m of spec.mute || []) { const x = near(m.t); x.sound = { mute: m.why }; log.push(`mute   ${m.t} ${(x.ko || x.what).slice(0, 50)}`); }
for (const c of spec.copy || []) { const x = near(c.t), key = `${x.kind}|${x.what}`, want = sh(x.t);
  const cur = Pn.items.filter(i => `${i.kind}|${i.what}` === key).sort((a, b) => Math.abs(a.t - want) - Math.abs(b.t - want))[0];
  if (!cur || Math.abs(cur.t - want) > 8) throw new Error(`no current item for ${c.t} ${key}`);
  for (const f of c.fields) { if (cur[f] === undefined) delete x[f]; else x[f] = cur[f]; }
  log.push(`copy   ${c.t} [${c.fields}] ${(x.ko || x.what).slice(0, 40)} ← ${JSON.stringify(cur.sound).slice(0, 70)}`); }
const moved = new Set();
for (const s of spec.set || []) { const x = near(s.t), { t, to, ...f } = s; Object.assign(x, f); if (to != null) { x.t = to; moved.add(x); } log.push(`set    ${t}${to != null ? '→' + to : ''} ${JSON.stringify(f)} ${(x.ko || x.what).slice(0, 40)}`); }
for (const x of P0.items) if (!moved.has(x)) x.t = sh(x.t);
for (const b of P0.beds || []) b.t = sh(b.t);
for (const id of spec.beds || []) { const b = Pn.beds.find(x => x.id === id); if (!b) throw new Error('no current bed ' + id); const i = P0.beds.findIndex(x => x.id === id);
  if (i >= 0) P0.beds[i] = b; else P0.beds.push(b); log.push(`bed    ${id}@${b.t} ← current ${JSON.stringify(b.sound).slice(0, 60)}`); }
if (spec.picks === 'current') P0.picks = Pn.picks;
P0.items.sort((a, b) => a.t - b.t);
// the rest of the plan (target, rotate, bus, fit …): base, but say where it differs from now
for (const k of Object.keys({ ...P0, ...Pn })) if (!['items', 'beds', 'picks'].includes(k) && JSON.stringify(P0[k]) !== JSON.stringify(Pn[k])) log.push(`note   plan.${k} differs from the current plan (base kept)`);
// cues: the base sfx (hand cues included) on the shifted clock; music etc. as they are now
const sfx = C0.sfx.map(q => ({ ...q, at: sh(q.at) }));
console.log(log.join('\n'));
console.log(`base ${spec.base}: ${P0.items.length} items, ${P0.beds.length} beds, ${sfx.length} cues (${sfx.filter(q => !/^X\d{3}$/.test(q.id)).length} not X###)`);
if (rest.includes('--dry')) process.exit(0);
writeFileSync(join(S, 'sfx-plan.json'), JSON.stringify(P0, null, 1) + '\n');
writeFileSync(join(S, 'cues.json'), JSON.stringify({ ...Cn, sfx }, null, 1) + '\n');
console.log(`→ ${rel('sfx-plan.json')} · ${rel('cues.json')} (sfx). Next: node motion/films/sfx-cues.mjs build ${film} — its list must show only the intended edits.`);
