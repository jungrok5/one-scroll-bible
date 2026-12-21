// The Shorts of a film, as times of the CURRENT script — one resolver for every tool that cuts, checks or schedules them.
// (2026-12-15 「kingdom」, 관리자 "20분인데 쇼츠 3편이라니. 14분 첫영상은 21편 나왔거든": the owner decided 15 scene Shorts + 3 loop
// Shorts (#162) and they were written as line ids in sound/plan-shorts-music.json scene_shorts — but the clips stage only read
// review.json clips_plan (the 3 loop candidates of the script stage), so the pipeline would have shipped 3.)
// Source, in order: sound/plan-shorts-music.json scene_shorts.list (picked) → review.json clips_plan (short format: loop clips only).
// Each entry: { id, kind: loop|scene|reserve, from_id, to_id, picked, title, why, end_cue?, start_cue?, max_s?, tail? }
//   start = start_cue's start, else from_id − 0.3 s;   end = end_cue's end, else the start of the line after to_id (+ tail, default 0).
// Times come from script.json at (time-insert.mjs keeps them current), never from times written in the plan (they go stale:
// the plan's from/to were for a 1130 s cut, from_new/to_new for 1190.9 s; the film is now 1247 s).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), J = f => JSON.parse(readFileSync(f, 'utf8'));

export function shortsOf(film, { all = false } = {}) {
  const D = join(HERE, film), S = join(D, 'sound'), rv = J(join(D, 'review.json'));
  const sc = J(join(D, 'script.json')), L = (sc.lines || sc).slice().sort((a, b) => a.at - b.at);
  const cues = existsSync(join(S, 'cues.json')) ? (J(join(S, 'cues.json')).music || []).filter(c => !c.layer) : [];
  const planF = join(S, 'plan-shorts-music.json'), plan = existsSync(planF) ? J(planF).scene_shorts?.list : null;
  const src = plan?.length ? 'plan-shorts-music.json scene_shorts' : 'review.json clips_plan';
  const list = plan?.length ? plan : (rv.clips_plan || []).map((c, i) => ({ id: c.id || `c${i + 1}`, kind: 'loop', picked: true, ...c }));
  const at = id => L.find(l => l.id === id)?.at, end = sc.dur || Math.max(0, ...cues.map(c => c.at + c.len));
  const after = id => { const i = L.findIndex(l => l.id === id); return L[i + 1] ? L[i + 1].at : end; };
  const cue = id => cues.find(c => c.id === id), r2 = x => Math.round(x * 100) / 100;
  const out = [];
  for (const s of list) {
    if (!all && !s.picked) continue;
    const f0 = at(s.from_id), t0 = at(s.to_id);
    if (f0 == null || t0 == null) { out.push({ ...s, missing: `줄이 원고에 없다: ${s.from_id} → ${s.to_id}` }); continue; }
    const sc0 = s.start_cue && cue(s.start_cue), ec = s.end_cue && cue(s.end_cue);
    const from = sc0 ? sc0.at : f0 - .3, to = ec ? ec.at + ec.len : after(s.to_id) + (s.tail || 0);
    out.push({ ...s, from: r2(Math.max(0, from)), to: r2(Math.min(end, to)), len: r2(Math.min(end, to) - Math.max(0, from)) });
  }
  return { src, list: out, cues, lines: L };
}
