// The action sheet SOUND.md asks for ("동작표부터"): everything that starts moving or appears on screen, with its start and length,
// read from the RUNNING film page and from the render — then which of them have no effect at that moment.
//   node motion/films/actions.mjs <film> [--json] [--no-video] [--static] [--ori h|v] [--video <mp4>] [--flash 0.25] [--spot-max 2.5] [--spot-cap 12] [--must-gap 4]
//        → motion/films/<film>/sound/actions.json + a table (per part, per minute)
// How (관리자 #166 "영상의 구조를 읽어서 효과음 잘 나오게 — 앞으로 만들 영상을 위해서도"): film.html is opened in headless Chromium as
// render.mjs opens it (?render=1&o=<ori>; ori = h for review.json format 'long', else v), setup runs, and the film's own runtime
// tables are read by name — nothing is re-derived with regexes from source text that is built at run time. All times are FILM seconds.
//   text   — TEXT rows [kind, id, a, b, o]: quote · title · chapter · end card · link (subtitles/labels listed, no effect needed);
//            gold word = measured: Film.quote is hooked and the page's seek(t) run until o.hlk > 0 (onset) and = 1 (length);
//            a line drawn under a title/end card = clamp((t - a - X) / Y) on an `lw`/fillRect statement in the page's title()/endCard()
//   joins  — CLIPS (film ← block time, kingdom): a later clip that starts before the earlier one ends = dissolve ('scene', len = the
//            overlap), otherwise a cut ('cut'); SCENES (christ, messiah): the same from their [a, b, fn] rows; inside a block, its
//            scene tables ([[a, b, name]…]), shot tables (beats.shots [[name, a, b…]…]) and beats.cuts, mapped through CLIPS
//   beat   — every named beat of the beat tables a block hands its modules (TBR.crow, TBJ.fly, RT6.lampOn …), mapped through CLIPS:
//            candidates, listed so nothing is missed (no effect required)
//   module — a scene module may declare its actions (the convention for every new module, SOUND.md 만드는 방법 1):
//              export function actions(B) { return [{ t, len, kind: 'act'|'line'|'light'|'gold'|'move'|'cut', what, as?, priority? }] }
//            B = what the block passes to the module's draw (a beats/line-times object or a scene name such as 'bread'); actions.mjs
//            calls it once for each such candidate of the block (under the block's script — withOld/withScript as drawBlock does),
//            so return [] for a B that is not yours. Times are in the module's own clock (the block time the draw receives);
//            { film: true } marks film seconds. actions.mjs maps them through CLIPS (a block shown twice → listed twice).
//            as: 'spot'|'bed' and priority: 'must'|'nice' override the general rule below (mark the few hits the story turns on 'must').
//            A classic script puts the same function on its global object (window.__X = { …, actions }).
//   code   — films without CLIPS only: clamp((t - a) / d) and ss(a, b, t) in film.html and the film's *.js (film-time numbers)
//   flash  — big picture changes measured in the render (ffmpeg scene score ≥ --flash): long films the newest landscape render
//            (motion/out/<film>-h-narr.mp4 or motion/out/review/<film>-*-h-720s.mp4), others motion/out/<film>-v-narr.mp4;
//            a flash within 0.4 s of a known cut/join is that join (dropped). A render older than film.html/script.json is flagged.
//   manual — sound/actions-manual.json { actions: [{ t | expr, block?, len?, kind, what }] }: what cannot be read. `expr` is evaluated
//            in the running page (a number or [a, b], e.g. "TBR.crow" or "TBR.draw") and `block` maps it through CLIPS — so a hand
//            entry still follows every retime. { actions: "<expr>", block } takes a module's actions() list whole — for a module drawn
//            on its own clock (「kingdom」 lamp-scroll-end 'end': u 0 = SC6[3][0], so "__LampScrollEnd.actions('end', SC6[3][0])").
//   --static: no browser (the old regex reading; also the fallback when Playwright is missing).
// spot / bed / priority — see 'spot or bed' below: a spot is one effect at a moment, a bed a long span an ambience layer carries;
// when spots run above --spot-cap a minute, each spot is 'must' or 'nice' (musts at least --must-gap s apart, by weight).
// Covered = an effect (cues.json sfx) starts within ±0.5 s, or starts ≤1 s before and still plays there (a lead-in whoosh) (music cue starts count for scene joins). The sound gate (stages.mjs actions)
// reads actions.json: share covered of the musts (cover_of 'must') — or, with no ranking, of the need_kinds — ≥ targets.json sound.action_cover_min.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { spawnSync, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..'), OUT = join(HERE, '..', 'out'), args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? args[i + 1] : d; };
const asJson = args.includes('--json'), noVideo = args.includes('--no-video'), staticOnly = args.includes('--static');
const film = args.find((a, i) => !a.startsWith('--') && !['--ori', '--video', '--flash', '--spot-max', '--spot-cap', '--must-gap'].includes(args[i - 1]));
if (!film) { console.error('usage: actions.mjs <film> [--json] [--no-video] [--static] [--ori h|v] [--video <mp4>] [--flash 0.25] [--spot-max 2.5] [--spot-cap 12] [--must-gap 4]'); process.exit(1); }
const D = join(HERE, film), S = join(D, 'sound'), J = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
const cues = J(join(S, 'cues.json')) || { sfx: [], music: [] }, html = readFileSync(join(D, 'film.html'), 'utf8');
const script = J(join(D, 'script.json')), review = J(join(D, 'review.json')) || {}, manual = J(join(S, 'actions-manual.json')) || {};
const LONG = review.format === 'long', ORI = opt('ori', LONG ? 'h' : 'v'), FLASH = +opt('flash', .25);
// kinds that must have their own effect (SOUND.md: every line drawn, every lamp lit, every gold word, every hard cut / big change)
// 'move' = a camera move (crane, dolly, push, glide …): listed for an air/whoosh bed, not counted as a spot effect
const NEED = ['gold', 'link', 'flash', 'cut', 'end', 'act', 'line', 'light', 'title'];
const num = x => +(+x).toFixed(2), warns = [];

// ---------------------------------------------------------------- the running page
// Runs inside the page (page.evaluate): returns { dur, clips, actions[] } with every time in film seconds.
async function collect(MAN) {
  const out = [], warn = [], R = x => Math.round(x * 100) / 100;
  const G = name => { try { return (0, eval)(name); } catch { return undefined; } };   // a top-level let/const of the page, by name
  const F = window.Film || {}, LINES = F.lines || {}, isLine = k => !!LINES[k] || /^[A-Z]{1,2}\d{1,3}[a-z]?$/.test(k);   // a line id (also an older script's, and a caption piece like N106b)
  const dur = window.DURATION, TEXT = G('TEXT'), CLIPS = G('CLIPS'), SCENES = G('SCENES'), BL = G('BL'), MODS = G('MODS');
  const txt = id => { try { return String(F.text ? F.text(id) : (LINES[id] || {}).text || '').replace(/\s*\/\s*/g, ' ').slice(0, 28); } catch { return ''; } };
  const push = (t, len, kind, what, src, ex) => { if (t == null || !isFinite(t)) return; const o = { t: R(t), len: R(Math.max(0, len || 0)), kind, what, src };
    if (ex) for (const k of ['as', 'priority', 'cont']) if (ex[k]) o[k] = ex[k]; out.push(o); };
  const isNum = v => typeof v === 'number' && isFinite(v), isPair = v => Array.isArray(v) && v.length === 2 && isNum(v[0]) && isNum(v[1]) && v[1] >= v[0];

  // --- the edit: film ← block time (CLIPS), and the joins
  const C = Array.isArray(CLIPS) ? CLIPS.filter(c => Array.isArray(c) && Array.isArray(c[1]) && c[1].length >= 2)
    .map(c => ({ blk: c[0], an: c[1], o: c[2] || {}, f0: c[1][0][0], f1: c[1][c[1].length - 1][0], b0: c[1][0][1], b1: c[1][c[1].length - 1][1] })).sort((x, y) => x.f0 - y.f0) : [];
  // block seconds → film seconds, once per clip that shows that block second. A span [a, b] is clipped to each clip it overlaps (an action
  // already under way when the clip starts is listed from the clip's first frame; one shown twice is listed twice)
  // → [film t, len, cont]: cont = the action began before this clip (the rest of a running action — a bed, never a new moment)
  const toFilm = (blk, a0, b = a0) => { const r = [];
    for (const c of C) { if (c.blk !== blk) continue; const an = c.an; let a = a0;
      if (b > a + 1e-6) { const lo = Math.min(c.b0, c.b1), hi = Math.max(c.b0, c.b1), s0 = Math.max(a, lo); if (s0 > Math.min(b, hi) - .05) continue; a = s0; }
      for (let i = 0; i < an.length - 1; i++) { const [f0, b0] = an[i], [f1, b1] = an[i + 1]; if (b1 <= b0) continue;
        if (a >= b0 - 1e-6 && (a < b1 || (i === an.length - 2 && a <= b1 + 1e-6))) { const m = x => { for (let j = 0; j < an.length - 1; j++) { const [g0, c0] = an[j], [g1, c1] = an[j + 1]; if (c1 > c0 && x <= c1 + 1e-6) return g0 + (g1 - g0) * (Math.max(x, c0) - c0) / (c1 - c0); } return c.f1; };
          const t = f0 + (f1 - f0) * (a - b0) / (b1 - b0); r.push([t, Math.max(0, Math.min(m(b), c.f1) - t), a > a0 + 1e-3]); break; } } }
    return r; };
  if (C.length) {
    let prev = C[0];
    for (const c of C.slice(1)) {
      if (!(c.blk === prev.blk && Math.abs(c.b0 - prev.b1) < .05 && Math.abs(c.f0 - prev.f1) < .05)) {
        if (c.f0 < prev.f1 - .01) push(c.f0, prev.f1 - c.f0, 'scene', `${prev.blk} → ${c.blk} dissolve${c.o.glow ? ' (light to light: a warm bloom)' : ''}`, 'clip');
        else push(c.f0, 0, 'cut', `${prev.blk} → ${c.blk} cut`, 'clip'); }
      if (c.f1 >= prev.f1) prev = c; }
  } else if (Array.isArray(SCENES)) {
    const rows = SCENES.filter(r => Array.isArray(r) && isNum(r[0]) && isNum(r[1])).slice().sort((x, y) => x[0] - y[0]); let pb = -1;
    rows.forEach((r, i) => { if (i && r[0] > 0) { if (r[0] < pb - .01) push(r[0], pb - r[0], 'scene', `scene ${i} dissolve (${r[0]}–${R(pb)})`, 'scenes'); else push(r[0], 0, 'cut', `scene ${i} cut`, 'scenes'); } pb = Math.max(pb, r[1]); });
  }

  // --- text: captions, quotes, gold words (measured), titles, chapters, links, the end card
  const probe = (id, a, b) => {   // the gold word of a quote: when the page's own draw first gives o.hlk > 0, and when it reaches 1
    const orig = F.quote; let hk = 0; F.quote = function (ctx, qid, t, a1, b1, o) { if (qid === id && o && isNum(o.hlk)) hk = Math.max(hk, o.hlk); };
    const at = t => { hk = 0; try { window.seek(t); } catch (e) {} return hk; }; let first = null, full = null;
    try { for (let t = a; t <= b + 1e-6; t += .25) if (at(t) > 0) { first = t; break; }
      if (first != null) { let lo = Math.max(a - .01, first - .25), hi = first; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (at(m) > 0) hi = m; else lo = m; } first = hi;
        for (let t = first; t <= Math.min(b, first + 6); t += .05) if (at(t) >= .995) { full = t; break; } } }
    finally { F.quote = orig; }
    return first == null ? null : [first, full != null ? full - first : 1.2]; };
  const fnSrc = name => { const f = G(name); return typeof f === 'function' ? String(f) : ''; };
  const lineMarks = {};   // kind → [[X, Y]]: a line drawn under it, X s after the row starts, for Y s
  const marksOf = kind => { if (lineMarks[kind]) return lineMarks[kind]; const src = [kind, kind + 'Card', kind === 'end' ? 'endCard' : ''].map(fnSrc).join(';'), m = [];
    for (const seg of src.split(';')) if (/\blw\b|fillRect|line/i.test(seg)) for (const x of seg.matchAll(/clamp\(\(t\s*-\s*a\s*-\s*([\d.]+)\)\s*\/\s*([\d.]+)\)/g)) m.push([+x[1], +x[2]]);
    return (lineMarks[kind] = m); };
  if (Array.isArray(TEXT)) for (const row of TEXT) {
    if (!Array.isArray(row)) continue; const [kind, id, a, b, o] = row; if (!isNum(a) || !isNum(b)) continue; const w = `${kind} ${id} «${txt(id)}»`;
    if (/^(sub|label|note)$/.test(kind)) { push(a, b - a, 'sub', w, 'text'); continue; }
    const K = kind === 'end' ? 'end' : kind === 'link' ? 'link' : kind === 'title' ? 'title' : /^chapter/.test(kind) ? 'chapter' : 'quote';
    push(a, b - a, K, w, 'text');
    if (K === 'link' && o && o.to) push(b, 1, 'link', `link ${id} → ${o.to}`, 'text');
    for (const [x, y] of marksOf(kind)) push(a + x, y, 'line', `${kind} ${id}: the line drawn under it`, 'text');
    if (K === 'quote' && LINES[id] && LINES[id].hl) { const g = probe(id, a, b); if (g) push(g[0], g[1], 'gold', `gold word 「${LINES[id].hl}」 of ${id}`, 'text'); }
  }

  // --- blocks: their scene/shot tables, the beat tables they hand their modules, and the modules' own actions()
  if (BL && C.length) {
    const STOP = new Set(['CLIPS', 'TEXT', 'BL', 'MODS', 'LOADLOG', 'OWNER', 'Pilot', 'Film', 'Math', 'window', 'ctx', 'Object', 'Array', 'Number', 'String', 'JSON', 'console', 'document']);
    const usedBy = {}; for (const c of C) usedBy[c.blk] = 1;
    // a beat table's named moments (numbers, [a, b] / [a, …, b] spans, rows of [t, x, y, …]); its shots/cuts are joins. A table with
    // its own start and end (T.start/T.end, t0/END) is the module's time on screen: beats outside it are other shots' (not drawn).
    const flat = (name, id, v, seen, mods) => { const lo = [v.start, v.t0, v.T0].find(isNum), hi = [v.end, v.END, v.E].find(isNum), inWin = t => lo == null || hi == null || hi <= lo || (t >= lo - 1 && t <= hi + 1);
      const beat = (t, len, k, w) => { const key = `${R(t)}|${R(len)}`; if (seen.has(key)) return; seen.add(key); out.push({ t: R(t), len: R(Math.max(0, len)), kind: 'beat', what: w, src: 'beat', key: k, mods }); };
      for (const k of Object.keys(v)) { const x = v[k];
        if (isLine(k) || /^(pc|textWin|names|start|end|t0|T0|END|E|kind|label\d*)$/.test(k)) continue;
        if ((k === 'shots' || k === 'SHOTS') && Array.isArray(x)) { const rows = x.filter(r => Array.isArray(r) && typeof r[0] === 'string' && isNum(r[1])).sort((p, q) => p[1] - q[1]); let pb = rows.length ? rows[0][2] : 0;
          rows.slice(1).forEach((r, i) => { for (const [t] of toFilm(name, r[1])) push(t, r[1] < pb - .01 ? Math.min(pb - r[1], 3) : 0, r[1] < pb - .01 ? 'scene' : 'cut', `${name} shot ${rows[i][0]} → ${r[0]} (${id}.shots)`, 'block'); pb = Math.max(pb, r[2]); }); continue; }
        if (k === 'cuts' && Array.isArray(x)) { x.filter(isNum).forEach((c, i) => { for (const [t] of toFilm(name, c)) push(t, 0, 'cut', `${name} cut ${i + 1} (${id}.cuts)`, 'block'); }); continue; }
        const span = Array.isArray(x) && x.length >= 2 && x.every(isNum) && x.every((y, i) => !i || y >= x[i - 1]) ? [x[0], x[x.length - 1]] : isNum(x) ? [x, x] : null;
        if (span && Math.abs(span[0]) < 1e8 && inWin(span[0])) for (const [t, len] of toFilm(name, span[0], span[1])) beat(t, len, k, `${name} ${id}.${k}`);
        if (!span && Array.isArray(x) && x.length && x.every(r => Array.isArray(r) && r.length >= 3 && isNum(r[0]))) x.forEach((r, i) => { if (inWin(r[0])) for (const [t] of toFilm(name, r[0])) beat(t, 0, k, `${name} ${id}.${k}[${i}]`); }); } };
    for (const name of Object.keys(BL)) { const blk = BL[name]; if (!usedBy[name] || !blk || typeof blk.draw !== 'function') continue;
      // the block's source and one level of the page's helper functions it calls (scene2, tomb, world6 …)
      let src = String(blk.draw) + (blk.w ? String(blk.w) : ''); const seen = new Set();
      for (const id of new Set(src.match(/\b[A-Za-z_$][\w$]*\b/g) || [])) { if (STOP.has(id) || seen.has(id)) continue; const v = G(id);
        if (typeof v === 'function' && !/\[native code\]/.test(String(v)) && String(v).length < 20000 && !/^(draw|drawBlock|ensure|evict|mod|withOld|withScript)$/.test(id)) { seen.add(id); src += '\n' + String(v); } }
      // the block's modules: their files from the page's loaders (mod(key, () => import('./x.js'))); a loader's arguments are candidates too
      const files = new Set(), lsrc = [], addMod = k => { const m = MODS && MODS[k]; if (!m) return; lsrc.push(String(m.load)); for (const x of String(m.load).matchAll(/imp(?:ort)?\(\s*'(\.\/[\w.-]+\.js)'\s*\)/g)) files.add(x[1]); (m.deps || []).forEach(addMod); };
      (blk.mods || []).forEach(addMod);
      const ids = [...new Set((src + ' ' + lsrc.join(' ')).match(/\b[A-Za-z_$][\w$]*\b/g) || [])].filter(id => !STOP.has(id));
      const strs = [...new Set([...src.matchAll(/'([a-z][\w-]{1,20})'/g)].map(m => m[1]))];
      const stems = [...files].map(f => f.replace(/^\.\/|\.js$/g, '')), seenB = new Set(), objs = [];
      for (const id of ids) { const v = G(id); if (!v || typeof v !== 'object') continue;
        // a scene table [[a, b, name] …] or a shot table [[name, a, b …] …]
        const rowsA = Array.isArray(v) && v.length > 1 && v.every(r => Array.isArray(r) && isNum(r[0]) && isNum(r[1]) && typeof r[2] === 'string');
        if (rowsA) { const rows = v.slice().sort((x, y) => x[0] - y[0]); let pb = rows[0][1];
          rows.slice(1).forEach((r, i) => { for (const [t, len] of toFilm(name, r[0])) push(t, r[0] < pb - .01 ? Math.min(pb - r[0], 3) : 0, r[0] < pb - .01 ? 'scene' : 'cut', `${name} ${rows[i][2]} → ${r[2]} (${id})`, 'block'); pb = Math.max(pb, r[1]); }); continue; }
        if (Array.isArray(v) || v === window || v.nodeType) continue;
        const keys = Object.keys(v); if (!keys.length || keys.length > 400) continue;
        // line times (a few settings beside them allowed, as B1W.craneUp): only the modules know their beats
        if (keys.filter(k => isLine(k) || /^(pc|END|T0|E1|cuts)$/.test(k)).length >= .8 * keys.length) { objs.push([id, v, 'lines']); flat(name, id, v, seenB, stems); continue; }
        if (!keys.some(k => isNum(v[k]) || isPair(v[k]))) continue;
        objs.push([id, v, 'beats']); flat(name, id, v, seenB, stems); }
      // each module: its beats(B) from line times, then its own actions(B) if it declares them
      const wrap = fn => { try { if (blk.w && typeof G('withScript') === 'function') return G('withScript')(blk.w(), fn); if (blk.old && typeof G('withOld') === 'function') return G('withOld')(fn); return fn(); } catch (e) { return { err: String(e) }; } };
      const prov = [];   // [label, actions] — an ES module's export, or a classic script's global (function or object) carrying .actions
      for (const f of files) { let M; try { M = await import(new URL(f, location.href).href); } catch (e) { warn.push(`${name}: ${f} not imported (${e})`); continue; }
        const stem = f.replace(/^\.\/|\.js$/g, '');
        // a module that computes its own beats from line times (beats(B)): its named moments, as the draw sees them
        if (typeof M.beats === 'function') for (const [id, B, how] of objs) if (how === 'lines') { const T = wrap(() => M.beats(B)); if (T && typeof T === 'object' && !T.err && !Array.isArray(T)) flat(name, `${stem}.beats`, T, seenB, [stem]); }
        if (typeof M.actions === 'function') prov.push([stem, M.actions]); }
      for (const id of ids) { const v = G(id); if (v && (typeof v === 'object' || typeof v === 'function') && v !== window && typeof v.actions === 'function' && !prov.some(p => p[1] === v.actions)) prov.push([id, v.actions.bind(v)]); }
      for (const [stem, act] of prov) { const got = new Set();
        for (const B of [...objs.map(o => o[1]), ...strs, undefined]) { const r = wrap(() => act(B));
          if (r && r.err) { warn.push(`${name}: ${stem} actions() threw: ${r.err.slice(0, 120)}`); continue; }
          for (const x of (Array.isArray(r) ? r : [])) { if (!x || !isNum(x.t)) continue; const key = `${R(x.t)}|${x.what}`; if (got.has(key)) continue; got.add(key);
            const what = `${stem}: ${x.what || ''}`;
            if (x.film) push(x.t, x.len || 0, x.kind || 'act', what, 'module', x);
            else for (const [t, len, cont] of toFilm(name, x.t, x.t + (x.len || 0))) push(t, x.len ? len : 0, x.kind || 'act', `${name} ${what}`, 'module', { ...x, cont }); } } }
    }
  }

  // --- the hand sheet: { t | expr, block?, len?, kind, what } — expr read in this page, block mapped through CLIPS
  for (const x of MAN || []) { let v = x.t, len = x.len;
    if (x.actions) { let L; try { L = (0, eval)(x.actions); } catch (e) { warn.push(`manual actions "${x.actions}": ${e}`); continue; }
      if (!Array.isArray(L) || !L.length) { warn.push(`manual actions "${x.actions}": no actions`); continue; }
      const lab = (x.actions.match(/^[\w$.]+?(?=\.actions)/) || [''])[0].replace(/^(window\.)?__/, '');
      for (const y of L) { if (!y || !isNum(y.t)) continue; const m = x.block ? toFilm(x.block, y.t, y.t + (y.len || 0)) : [[y.t, y.len || 0]];
        for (const [t, l, cont] of m) push(t, y.len ? l : 0, y.kind || 'act', `${x.block ? x.block + ' ' : ''}${lab}: ${y.what || ''}`, 'module', { ...y, cont }); }
      continue; }
    if (x.expr) { try { v = (0, eval)(x.expr); } catch (e) { warn.push(`manual "${x.expr}": ${e}`); continue; } }
    if (isPair(v)) { if (len == null) len = v[1] - v[0]; v = v[0]; } else if (Array.isArray(v) && isNum(v[0])) v = v[0];
    if (!isNum(v)) { warn.push(`manual "${x.expr || x.t}": not a time`); continue; }
    if (x.block) { const m = toFilm(x.block, v, v + (len || 0)); if (!m.length) warn.push(`manual "${x.expr || x.t}": block ${x.block} ${R(v)} is not shown`); for (const [t, l, cont] of m) push(t, len ? l : 0, x.kind || 'act', x.what || x.expr || '', 'manual', { ...x, cont }); }
    else push(v, len || 0, x.kind || 'act', x.what || x.expr || '', 'manual', x); }

  return { dur, clips: C.length, scenes: Array.isArray(SCENES) ? SCENES.length : 0, text: Array.isArray(TEXT) ? TEXT.length : 0, actions: out, warn };
}

async function readPage() {
  const require = createRequire(join(HERE, '..', 'render.mjs')); let chromium;
  try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(join(execSync('npm root -g').toString().trim(), 'playwright'))); }
  const [W, H] = ORI === 'h' ? [1920, 1080] : [1080, 1920];
  const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--allow-file-access-from-files', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--enable-gpu-rasterization', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
  try { const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const errs = [];
    page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());   // timing only: no fonts needed
    await page.goto(pathToFileURL(join(D, 'film.html')).href + `?render=1&o=${ORI}`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
    const r = await page.evaluate(collect, manual.actions || []); r.warn.push(...errs.slice(0, 5).map(e => 'page error: ' + e)); return r;
  } finally { await browser.close(); }
}

// ---------------------------------------------------------------- read
let P = null;
if (!staticOnly) { try { P = await readPage(); } catch (e) { warns.push(`페이지를 못 읽었다 — 정적 읽기로 (${String(e).split('\n')[0]})`); } }
const dur = +(P?.dur || script?.dur || html.match(/FILM_DUR\s*=\s*([\d.]+)/)?.[1] || cues.dur || 180), A = [];
if (P) { A.push(...P.actions); warns.push(...P.warn); }
// a beat's words: the comment on the line of its module that sets it (T.crow = …  // the rooster crows) — the module's author said what it is
const srcLines = {}, linesOf = stem => srcLines[stem] ??= (existsSync(join(D, stem + '.js')) ? readFileSync(join(D, stem + '.js'), 'utf8').split(/\r?\n/) : []);
for (const x of A) { if (x.kind === 'beat' && x.key) { const k = x.key.replace(/\$/g, '\\$'), re = new RegExp(String.raw`(?:\bT\.|[{,]\s*)` + k + String.raw`\s*(?:=(?!=)|:).*?\/\/\s*(.+)$`);
    for (const st of x.mods || []) { const l = linesOf(st).find(l => re.test(l)); if (l) { x.what += ' — ' + l.match(re)[1].replace(/\s+/g, ' ').trim().slice(0, 90); break; } } }
  delete x.key; delete x.mods; }
// a declared action that is a camera move → 'move' (a module may also say kind: 'move' itself)
const CAM = /\bcamera\b|\blens\b|\b(crane|dolly|dollies|truck|pedestal|zoom|rack focus|FPV|drone)/i, CAMV = /^(the )?(slow |long |smooth |diagonal |low |drone )?(push(es)? (in|into|toward|through)|pull(s)? back|glides?|tilts?|pans?|draws? back|eases? back|descent|skim)\b/i;
for (const x of A) if (x.kind === 'act' && (x.src === 'module' || x.src === 'manual')) { const w = x.what.replace(/^[^:]*:\s*/, ''); if (CAM.test(w) || CAMV.test(w)) x.kind = 'move'; }
// code scan: film-time numbers — only where the film has no CLIPS (its modules run on film time, as 「메시아」)
if (!P || !P.clips) for (const f of ['film.html', ...readdirSync(D).filter(f => f.endsWith('.js') && !f.startsWith('kit-'))]) {
  const src = readFileSync(join(D, f), 'utf8').split('\n');
  src.forEach((line, i) => {
    for (const m of line.matchAll(/clamp\(\(t\s*-\s*([\d.]+)\)\s*\/\s*([\d.]+)\)/g)) A.push({ t: num(m[1]), len: num(m[2]), kind: 'code', what: `${f}:${i + 1} ${line.trim().slice(0, 70)}`, src: 'code' });
    for (const m of line.matchAll(/\bss\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*t\s*\)/g)) A.push({ t: num(m[1]), len: num(m[2] - m[1]), kind: 'code', what: `${f}:${i + 1} ${line.trim().slice(0, 70)}`, src: 'code' });
  });
}
if (!P) {   // the old static reading of a literal TEXT / SCENES table
  const T = html.match(/const TEXT = \[([\s\S]*?)\n\];/)?.[1] || '';
  for (const m of T.matchAll(/\['(\w+)',\s*'([^']+)',\s*([\d.]+),\s*([\d.]+)([^\]]*)/g)) {
    const [, kind, id, a, b, rest] = m; if (kind === 'sub' || kind === 'label') { A.push({ t: num(a), len: num(b - a), kind: 'sub', what: `${kind} ${id}`, src: 'text' }); continue; }
    A.push({ t: num(a), len: num(b - a), kind: kind === 'link' ? 'link' : kind === 'end' ? 'end' : 'quote', what: `${kind} ${id}`, src: 'text' });
    const hl = rest.match(/hlAt:\s*([\d.]+)/); if (hl) A.push({ t: num(hl[1]), len: 1.2, kind: 'gold', what: `gold word of ${id}`, src: 'text' });
    const to = rest.match(/to:\s*'([^']+)'/); if (kind === 'link' && to) A.push({ t: num(b), len: 1, kind: 'link', what: `link ${id} → ${to[1]}`, src: 'text' });
  }
  const SC = html.match(/const SCENES = \[([\s\S]*?)\n\];/)?.[1] || '';
  for (const m of SC.matchAll(/\[\s*([\d.]+)\s*,\s*([\d.]+)\s*,/g)) if (+m[1] > 0) A.push({ t: num(m[1]), len: .7, kind: 'scene', what: `scene from ${m[1]} to ${m[2]}`, src: 'scenes' });
  for (const x of manual.actions || []) if (x.t != null) A.push({ t: num(x.t), len: num(x.len || 0), kind: x.kind || 'act', what: x.what || '', src: 'manual' });
    else warns.push(`손 동작 "${x.expr}"은 페이지에서만 읽힌다`);
}
// measured flashes: the newest COMPLETE render of the film's main orientation (a file still being written has no length yet). Its length
// must be the page's (±2 s) — a render from before a retime has its changes at other seconds, so it is not read (unless --video names it)
const vlen = f => +(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout || '').trim() || 0;
const reviewDir = join(OUT, 'review'), revs = existsSync(reviewDir) ? readdirSync(reviewDir).filter(f => f.startsWith(film + '-') && /-h-720s?\.mp4$/.test(f)).map(f => join(reviewDir, f)) : [];
const cands = opt('video') ? [opt('video')] : (ORI === 'h' ? [join(OUT, `${film}-h-narr.mp4`), ...revs] : [join(OUT, `${film}-v-narr.mp4`)]).filter(existsSync).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
let video = null, vid = null;
if (!noVideo) for (const f of cands) { const L = vlen(f); if (!L) { warns.push(`렌더 ${relative(ROOT, f)} — 길이를 못 읽음(쓰는 중?) → 건너뜀`); continue; }
  const rel = relative(ROOT, f).replace(/\\/g, '/'), newer = ['film.html', 'script.json'].filter(x => existsSync(join(D, x)) && statSync(join(D, x)).mtimeMs > statSync(f).mtimeMs);
  video = { file: rel, len: num(L), stale: newer.length ? `older than ${newer.join(', ')}` : false };
  if (Math.abs(L - dur) > 2 && !opt('video')) { video.skipped = `length ${num(L)} s ≠ page ${dur} s`; warns.push(`렌더 ${rel}(${Math.round(L)}초)가 지금 영화(${Math.round(dur)}초)와 길이가 다르다 — 큰 변화는 다음 렌더에서 잰다`); break; }
  if (newer.length) warns.push(`렌더(${rel})가 ${newer.join('·')}보다 오래됐다 — 큰 변화 시각이 지금 그림과 조금 다를 수 있다`);
  vid = f; break; }
if (vid) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', vid, '-vf', `scale=270:-2,select='gt(scene,${FLASH})',showinfo`, '-an', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 }).stderr || '';
  const joins = A.filter(x => x.kind === 'cut' || x.kind === 'scene');
  for (const m of r.matchAll(/pts_time:([\d.]+)/g)) { const t = num(m[1]); if (joins.some(j => t >= j.t - .4 && t <= j.t + j.len + .4)) continue;
    A.push({ t, len: .3, kind: 'flash', what: `big change in the render (scene score ≥ ${FLASH})`, src: 'flash' }); }
}

// ---------------------------------------------------------------- tidy, cover, write
const inFilm = A.filter(x => x.t >= 0 && x.t <= dur).sort((a, b) => a.t - b.t || (a.src === 'manual' ? -1 : 1));
// one moment once: code hits on the same moment; the very same action read twice (two underline statements); the same need-kind from two sources within 0.25 s (a hand entry wins over a read one); joins twice
const acts = inFilm.filter((x, i, L) => !L.slice(Math.max(0, i - 40), i).some(y => Math.abs(y.t - x.t) < (x.kind === 'code' ? .2 : .25) &&
  (x.kind === y.kind && (x.kind === 'code' || (x.what === y.what && Math.abs(y.t - x.t) < .05) || (NEED.includes(x.kind) && x.src !== y.src) || ((x.kind === 'scene' || x.kind === 'cut') && x.src !== y.src)) ||
   ((x.kind === 'scene' || x.kind === 'cut') && (y.kind === 'scene' || y.kind === 'cut') && x.src !== y.src))));
const mus = (cues.music || []).map(q => q.at);
// a cue covers a moment when it starts within 0.5 s of it, or starts up to 1 s before and is still playing there —
// a whoosh led into a cut (sfx-plan lead 0.6) peaks on the cut, it is synced, not late
const hits = (q, t) => Math.abs(q.at - t) <= .5 || (q.at < t && t - q.at <= 1 && q.at + (q.len ?? 0) >= t);
for (const x of acts) { const on = (cues.sfx || []).filter(q => hits(q, x.t)); x.covered = on.length > 0 || (x.kind === 'scene' && mus.some(a => Math.abs(a - x.t) <= 1)); x.sfx = on.map(q => q.id); }
// spot or bed (관리자 #166 · 「그리스도」 #50/#51 "효과음이 너무 많고 날카로워 피곤하다", rule sound-soft-warm):
//   spot = ONE effect at a moment, synced to it: every cut, flash, gold word, link, drawn line, title and end card, and any act/light no longer
//          than SPOT_MAX s (a strike, a door, a lamp catching, a sob) — these are what the ear counts;
//   bed  = a long span carried by an ambience/texture layer, not by its own hit: an act or light longer than SPOT_MAX (light spreading, a cloud
//          shadow, fish flopping for 15 s, a long haul) and every camera move. A module or hand entry may say { as: 'spot' | 'bed' } itself.
// priority (only spots): when the film's spots run above SPOT_CAP a minute (the first film ≈ 10 effects/min), not every spot gets its own
//   effect: 'must' ones are all made, 'nice' ones only where the mix stays calm. must = picked in order of weight (words and drawn lines,
//   then short acts, then light, then cuts, then measured flashes; a shorter one first) as long as no other must lies within MUST_GAP s;
//   an entry's own { priority: 'must' | 'nice' } is kept (a module marks the few hits the story turns on — the rooster's crow). Under the
//   cap every spot is must. The sound gate then counts the musts (with no priorities: the need kinds, as before).
const SPOT_KINDS = ['cut', 'flash', 'gold', 'link', 'line', 'title', 'end'], SPOT_MAX = +opt('spot-max', 2.5), SPOT_CAP = +opt('spot-cap', 12), MUST_GAP = +opt('must-gap', 4);
for (const x of acts) { if (x.kind === 'move' || (x.cont && x.kind !== 'cut')) x.as = 'bed'; else if (NEED.includes(x.kind)) x.as ||= SPOT_KINDS.includes(x.kind) || x.len <= SPOT_MAX ? 'spot' : 'bed'; else delete x.as;
  if (x.as !== 'spot') delete x.priority; }
const spots = acts.filter(x => x.as === 'spot'), WEIGHT = { gold: 0, line: 0, title: 0, end: 0, link: 0, act: 1, light: 2, cut: 3, flash: 4 };
const ranked = spots.length / (dur / 60) > SPOT_CAP;
if (!ranked) for (const x of spots) x.priority = 'must';
else { const must = spots.filter(x => x.priority === 'must').map(x => x.t);
  for (const x of spots.filter(x => !x.priority).sort((a, b) => WEIGHT[a.kind] - WEIGHT[b.kind] || a.len - b.len || a.t - b.t)) {
    if (must.some(t => Math.abs(t - x.t) < MUST_GAP)) x.priority = 'nice'; else { x.priority = 'must'; must.push(x.t); } } }
const need = acts.filter(x => NEED.includes(x.kind)), musts = spots.filter(x => x.priority === 'must'), beds = acts.filter(x => x.as === 'bed');
// what the sound gate counts: the musts when spots are ranked, else every need kind (the old meaning)
const req = ranked ? musts : need, cover = req.length ? +(req.filter(x => x.covered).length / req.length).toFixed(2) : 1;
// per part (script.json `part` of the last line at or before t)
const PL = (script?.lines || []).filter(l => l.part != null && typeof l.at === 'number').sort((a, b) => a.at - b.at);
const partOf = t => { let p = null; for (const l of PL) { if (l.at <= t + .01) p = l.part; else break; } return p ?? (PL[0]?.part ?? null); };
const parts = {};
if (PL.length) for (const x of acts) { x.part = partOf(x.t); const p = parts[x.part] ||= { from: null, to: null, need: 0, spot: 0, must: 0, bed: 0, all: 0, kinds: {} }; if (x.kind !== 'sub') { p.all++; p.kinds[x.kind] = (p.kinds[x.kind] || 0) + 1; }
  if (NEED.includes(x.kind)) p.need++; if (x.as === 'spot') p.spot++; if (x.as === 'bed') p.bed++; if (x.priority === 'must') p.must++; }
for (const [p, v] of Object.entries(parts)) { const ls = PL.filter(l => String(l.part) === String(p)); v.from = ls[0].at; const nx = PL.find(l => l.at > ls[ls.length - 1].at && String(l.part) !== String(p)); v.to = nx ? nx.at : dur;
  const m = (v.to - v.from) / 60; v.per_min = +(v.need / m).toFixed(1); v.spot_per_min = +(v.spot / m).toFixed(1); v.must_per_min = +(v.must / m).toFixed(1); }
const kinds = {}; for (const x of acts) kinds[x.kind] = (kinds[x.kind] || 0) + 1;
const srcFiles = ['film.html', 'script.json', 'sound/cues.json', 'sound/actions-manual.json', ...readdirSync(D).filter(f => f.endsWith('.js'))].filter(f => existsSync(join(D, f))).map(f => `motion/films/${film}/${f}`).concat(video ? [video.file] : []);
const pm = n => +(n / (dur / 60)).toFixed(1);
const syncF = join(S, 'sync-ko.json'), syncHash = existsSync(syncF) ? (await import('node:crypto')).createHash('sha256').update(readFileSync(syncF)).digest('hex').slice(0, 16) : null;   // stage-5 gate: measured with this sync
const outFile = { film, dur, sync: syncHash, ori: ORI, read: P ? 'page' : 'static', made: new Date().toISOString().slice(0, 16), cover, cover_of: ranked ? 'must' : 'need', need: need.length, need_kinds: NEED,
  spot: spots.length, must: musts.length, bed: beds.length, ranked, spot_rule: { spot_kinds: SPOT_KINDS, spot_max: SPOT_MAX, spot_cap: SPOT_CAP, must_gap: MUST_GAP },
  per_min: { need: pm(need.length), spot: pm(spots.length), must: pm(musts.length), all: pm(acts.filter(x => x.kind !== 'sub').length) }, kinds, parts, video, sources: srcFiles, warn: warns, actions: acts };
writeFileSync(join(S, 'actions.json'), JSON.stringify(outFile, null, 1) + '\n');
if (asJson) { console.log(JSON.stringify({ cover, cover_of: outFile.cover_of, need: need.length, spot: spots.length, must: musts.length, per_min: outFile.per_min, kinds, uncovered: req.filter(x => !x.covered) })); process.exit(0); }
const K = k => kinds[k] || 0;
console.log(`「${film}」 ${Math.round(dur)}초 · ${P ? `실행 중인 페이지에서 읽음(${ORI}${P.clips ? `, 편집 조각 ${P.clips}` : ''})` : '정적 읽기'} → sound/actions.json`);
console.log(`동작 ${acts.length}개 — 글자 ${K('sub') + K('quote') + K('title') + K('chapter')} · 금빛 말 ${K('gold')} · 선 ${K('line')} · 말씀 잇기 ${K('link')} · 끝 화면 ${K('end')} · 장면 이음 ${K('scene')} · 컷 ${K('cut')} · 큰 변화 ${K('flash')} · 움직임·사건 ${K('act')} · 빛 ${K('light')} · 카메라 움직임 ${K('move')} · 박자(후보) ${K('beat')} · 코드 ${K('code')}`);
console.log(`효과음 자리(${NEED.join('·')}) ${need.length}개 = 분당 ${outFile.per_min.need} → 한 번에 맞추는 spot ${spots.length}개(분당 ${outFile.per_min.spot}) · 바탕 소리로 받는 bed ${beds.length}개` + (ranked ? ` · spot이 분당 ${SPOT_CAP}을 넘어 꼭(must) ${musts.length}개 = 분당 ${outFile.per_min.must}, 나머지는 여유(nice)` : '') + ` (첫 영상 효과음 분당 10.2) · 효과음 있음 ${Math.round(cover * 100)}%(${outFile.cover_of})`);
if (Object.keys(parts).length) console.log('부별 spot/분 · must/분: ' + Object.entries(parts).map(([p, v]) => `${p}부 ${v.spot_per_min} · ${v.must_per_min}`).join(' | '));
for (const w of warns) console.log('! ' + w);
for (const x of acts) if (x.kind !== 'sub') console.log(`${!req.includes(x) || x.covered ? '  ' : '✗ '}${String(x.t).padStart(7)}s ${String(x.len).padStart(5)}s  ${x.kind.padEnd(7)} ${(x.as ? x.as + (x.priority === 'must' ? '!' : x.priority === 'nice' ? '~' : '') : '').padEnd(5)} ${x.what}${x.sfx.length ? '  ← ' + x.sfx.join(',') : ''}`);
