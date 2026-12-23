// Three-way merge of a JSON record by key instead of by line — for motion/youtube/uploaded.json, which stays uncommitted in the live
// checkout while another session commits its own copy to main (2026-12-24: git's line merge gave 15 conflicts, by key only the real ones).
//   node tools/merge-json.mjs <base.json> <mine.json> <theirs.json> <out.json>
// A key changed on one side only takes that side. Lists of plain values changed on both sides are joined. Anything else changed on
// both sides is a conflict: mine is kept, both values are printed, exit code 1 — decide those by hand (--theirs: take theirs instead).
import { readFileSync, writeFileSync } from 'node:fs';
const pt = process.argv.includes('--theirs'), [b, m, t, out] = process.argv.slice(2).filter(a => a !== '--theirs'); if (!out) { console.log('usage: merge-json.mjs <base> <mine> <theirs> <out>'); process.exit(2); }
const J = f => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, '')), eq = (x, y) => JSON.stringify(x) === JSON.stringify(y), obj = x => x && typeof x === 'object' && !Array.isArray(x);
const conflicts = [];
const merge = (B, M, T, path) => {
  if (eq(M, T) || eq(B, T)) return M; if (eq(B, M)) return T;
  if (obj(M) && obj(T)) { const o = {}; for (const k of new Set([...Object.keys(M), ...Object.keys(T)])) { const v = merge(obj(B) ? B[k] : undefined, M[k], T[k], [...path, k]); if (v !== undefined) o[k] = v; } return o; }
  if (Array.isArray(M) && Array.isArray(T) && [...M, ...T].every(x => typeof x !== 'object')) return [...new Set([...M, ...T])].filter(x => !(Array.isArray(B) && B.includes(x) && (!M.includes(x) || !T.includes(x))));
  // lists of records: matched by id, or by at + to (cards); a record only one side dropped stays dropped
  const id = x => obj(x) ? x.id || (x.at && x.to ? x.at + '→' + x.to : null) : null, uniq = a => a.every(id) && new Set(a.map(id)).size === a.length;
  if (Array.isArray(M) && Array.isArray(T) && uniq(M) && uniq(T)) { const f = (a, i) => (Array.isArray(a) ? a : []).find(x => id(x) === i);
    return [...new Set([...M, ...T].map(id))].map(i => merge(f(B, i), f(M, i), f(T, i), [...path, i])).filter(x => x !== undefined); }
  conflicts.push({ path: path.join('.'), mine: M, theirs: T }); return pt || M === undefined ? T : M;
};
const r = merge(J(b), J(m), J(t), []); writeFileSync(out, JSON.stringify(r, null, 1) + '\n');
for (const c of conflicts) console.log(`✗ ${c.path}\n   mine   ${JSON.stringify(c.mine)?.slice(0, 400)}\n   theirs ${JSON.stringify(c.theirs)?.slice(0, 400)}`);
console.log(`${conflicts.length} conflict(s) → ${out}`); process.exit(conflicts.length ? 1 : 0);
