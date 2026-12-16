/* Short films (motion/films/<slug>/film.html) — one page per film, drawn with motion/pilot/lib.js (Pilot).
   Text comes from the film's script.json by line id, never from strings inside the drawing code:
     script.json      { lines: [{ id, kind: narr|quote|label, text, voice, cite, usfm }] }   (Korean, the source)
     i18n/<lang>.json { "_dir": "ltr|rtl", "_fonts": {…}, "<id>": { "text": "…", "cite": "…" } }   (quote text = that
                      language's own Bible, verbatim — never translated)
   A '/' in a text is a preferred line break; anything longer than the frame wraps at spaces (or anywhere, for scripts
   without spaces). Narration sits in one place (Film.sub), clear of the phone UI at the bottom of a portrait frame. */
(function () {
  const P = window.Pilot, F = {};
  F.lines = {}; F.lang = P.lang;
  const get = (url) => new Promise((ok, no) => { const x = new XMLHttpRequest(); x.open('GET', url);
    x.onload = () => { try { ok(JSON.parse(x.responseText)); } catch (e) { no(e); } }; x.onerror = no; x.send(); });
  F.load = async () => {
    const s = await get('script.json'); F.script = s;
    for (const l of s.lines) F.lines[l.id] = { ...l };
    if (P.lang !== 'ko') { try { const j = await get('i18n/' + P.lang + '.json');
      for (const [id, v] of Object.entries(j)) if (F.lines[id] && v && typeof v === 'object') Object.assign(F.lines[id], v);
      F.version = j._version || '';   // the quoted edition's short name, shown after each reference ("ESV", "RVR1960")
    } catch (e) { console.warn('no film language file for', P.lang); } }
    // the voice's own timing (word-sync.mjs → sound/sync-<lang>.json): hlAt = the gold word lights as it is spoken, cuts = a piece turns
    // as its first word is spoken. Absent (an older film, a language with no narration) → the length share and the page's own gold time
    try { const y = await get('sound/sync-' + P.lang + '.json');
      for (const [id, v] of Object.entries(y)) if (F.lines[id] && v && typeof v === 'object') { if (Array.isArray(v.cuts)) F.lines[id].cuts = v.cuts; if (typeof v.hlAt === 'number') F.lines[id].hlAt = v.hlAt; }
    } catch (e) {}
  };
  // the gold word's 0..1 at t (over 1.2 s from its spoken start), or null when the voice gives no time inside the text's window [a, b]
  F.hlk = (id, t, a, b) => { const h = (F.lines[id] || {}).hlAt; if (typeof h !== 'number' || h < a - .5 || h > b - .3) return null;
    // the gold is full before its piece turns away: 1.2 s bloom, shortened (≥ 0.4 s) to end 0.5 s before the next cut (「kingdom」 Q6a: 0.7 s)
    const nx = ((F.lines[id] || {}).cuts || []).find(c => c > h), r = nx == null ? 1.2 : Math.min(1.2, Math.max(.4, nx - h - .5));
    const k = P.clamp((t - Math.max(h, a + .1)) / r); return k * k * (3 - 2 * k); };
  // Latin-script languages draw "…" as three periods: the film's serif (Noto Serif KR) draws U+2026 as raised mid-height dots
  // (「그리스도」 en 2026-11-15). Display only — the language files keep "…" (check-quotes splits fragments on it)
  F.text = id => { const t = (F.lines[id] || {}).text || ''; return P.lang !== 'ko' && /^[\x00-ɏ -⁯\s]*$/.test(t) ? t.replace(/…/g, '...') : t; };
  F.cite = id => { const l = F.lines[id] || {}; return l.cite ? l.cite + (P.lang === 'ko' ? ' (개역개정)' : F.version ? ` (${F.version})` : '') : ''; };

  // Korean: where a line may not break (「kingdom」 #255 frame check 2026-12-13 — '대제사장만 일 / 년에', '네가 세 / 번', '죽으신 / 지 사흘'):
  // a one-syllable word never ends a line ('세 번', '일 년', '한 사람', '그 왕', '처음엔 다 예수님을'), and a bound noun never starts one
  // ('죽으신 지', '하신 뒤', '만난 것이', '사랑하는 줄을', '할 일을'). Marked with no-break spaces for the wrap only — F.wrap hands back plain spaces.
  // text-fit.mjs carries the same two rules — change both together.
  F.KO_ONE = '그|이|저|한|두|세|네|몇|온|각|새|첫|옛|일|다|안|못|더|또|꼭|잘|곧|늘|왜|참';   // determiners, numbers, adverbs — they lean on the next word
  F.KO_BOUND = '(?:지|뒤|것|수|줄|때|후|적|데|바|뿐|만큼|대로|채)(?:이|가|은|는|을|를|에|에도|도|만|이나|입니다|이다)?|일(?:을|이|은|도)';   // they lean on the word before
  F.bindKo = s => String(s)
    .replace(new RegExp(`(?<=^|[\\s'"‘“(])(${F.KO_ONE}) (?=\\S)`, 'g'), '$1 ')
    .replace(new RegExp(`(\\S) (?=(?:${F.KO_BOUND})(?=[\\s,.!?'"’”]|$))`, 'g'), '$1 ');
  // break a text into lines that fit maxW: '/' first, then spaces, then characters
  F.wrap = (ctx, s, maxW, joinIfFits = false) => {
    if (P.lang === 'ko') s = F.bindKo(s);
    const mw = x => ctx.measureText(x.replace(/ /g, ' ')).width;   // measured as drawn (a no-break space is wider in this font)
    const segs = String(s).split(/\s*\/\s*/);
    if (joinIfFits) { const one = segs.join(' '); if (mw(one) <= maxW) return [one.replace(/ /g, ' ')]; }
    const out = [];
    for (const seg of segs) {
      if (mw(seg) <= maxW) { out.push(seg); continue; }
      // a no-break space (U+00A0) in a language file keeps a phrase on one line ("the Anointed One" — 「그리스도」 en 2026-11-15)
      const words = /\s/.test(seg) ? seg.split(/(?<=[^\S ])/) : P.chars(seg);
      let cur = '';
      for (const w of words) { if (cur && mw(cur + w) > maxW) { out.push(cur.trim()); cur = w.trimStart(); } else cur += w; }
      if (cur.trim()) out.push(cur.trim());
    }
    return out.map(l => l.replace(/ /g, ' '));   // the no-break spaces only steered the breaks: Noto Serif KR draws U+00A0 wider than a space
  };
  // the same, but each '/' segment that has to wrap is re-wrapped to even line lengths (no one-word last line)
  F.wrapEven = (ctx, s, maxW) => String(s).split(/\s*\/\s*/).flatMap(seg => {
    const a = F.wrap(ctx, seg, maxW); if (a.length < 2) return a;
    let lo = ctx.measureText(seg).width / a.length, best = a;
    for (let w = lo; w <= maxW; w += 8) { const b = F.wrap(ctx, seg, w); if (b.length === a.length) { best = b; break; } }
    return best; });
  F.font = (size, weight = 400, serif = true) => `${weight} ${size}px ${serif ? "'Noto Serif KR',serif" : "'Noto Sans KR',sans-serif"}`;
  // text scale: one number for every narration, verse, reference and label a film page draws (a page sets Film.TS — and the widths F.WV/WH/WQ
  // below — before its first frame). 1 = the sizes every film up to 「kingdom」 v5 shipped with. 「kingdom」 #255 (2026-12-13, 목장님: "글자가 잘 안 보인다"): 1.15 — check
  // the wrapping first: node motion/films/text-fit.mjs <film> <scale>
  F.TS = 1;
  F.sz = n => Math.round(n * F.TS);

  // draw lines centred at (x, y = first baseline); per-character alpha via o.charAlpha(i, n) → 0..1 (i counts graphemes
  // across all lines). Returns the block height.
  F.block = (ctx, lines, x, y, o = {}) => {
    const size = o.size || 48, lh = size * (o.lh || 1.6); ctx.save();
    ctx.font = F.font(size, o.weight || 400, o.serif !== false); ctx.textBaseline = 'alphabetic';
    if (P.dir === 'rtl') ctx.direction = 'rtl';
    if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = o.shadowBlur || 18; }
    const total = lines.reduce((n, l) => n + P.chars(l).length, 0); let k = 0;
    lines.forEach((l, i) => {
      const ly = y + i * lh, col = (o.lineColor && o.lineColor(i)) || o.color || '#f3ece0';
      if (!o.charAlpha) { ctx.textAlign = 'center'; ctx.globalAlpha = (o.alpha == null ? 1 : o.alpha) * ((o.lineAlpha && o.lineAlpha(i)) ?? 1); ctx.fillStyle = col; ctx.fillText(l, x, ly); k += P.chars(l).length; return; }
      // per character: lay out from the measured prefix widths so kerning/joining stays close to the whole-line look
      const cs = P.chars(l), w = ctx.measureText(l).width; ctx.textAlign = 'left'; let pre = '';
      for (const c of cs) { const a = o.charAlpha(k++, total, i);
        const cx = P.dir === 'rtl' ? x + w / 2 - ctx.measureText(pre + c).width : x - w / 2 + ctx.measureText(pre).width; pre += c;
        if (a <= 0.004) continue; const g = o.charGlow ? o.charGlow(k - 1, total) : 0;
        ctx.globalAlpha = a * (o.alpha == null ? 1 : o.alpha) * ((o.lineAlpha && o.lineAlpha(i)) ?? 1);
        ctx.fillStyle = g > 0 ? P.rgb(P.mix(P.hex(col.length === 7 ? col : '#f3ece0'), [255, 150, 60], g)) : col;
        ctx.fillText(c, cx, ly); }
    });
    ctx.restore(); return lines.length * lh;
  };

  // narration subtitle: the one place spoken words appear (always on screen — deaf viewers read every word)
  // The narration is anchored by its LAST line to one fixed baseline near the bottom (a longer translation grows upward),
  // and every picture keeps clear of the band above it (F.SAFE: the lowest y a picture may use) — so the words never sit on art.
  // Portrait: Shorts/Reels cover the bottom ~20% (channel, title) and a column of buttons on the right — so words end at
  // 74% of the height, centred (the film is also played on its own), at most 80% wide.
  F.subBottom = () => P.ori === 'v' ? P.H * .74 : P.H - 104;
  F.SAFE = () => P.ori === 'v' ? P.H * .64 : P.H - 270;
  F.cx = () => P.W / 2;
  // text widths (fractions of the frame): portrait F.WV, landscape narration F.WH, landscape verse F.WQ — a page that raises F.TS widens them so
  // the words keep their lines (text-fit.mjs --vw/--hw/--qw); the defaults are every film's up to 「kingdom」 v5
  F.WV = .8; F.WH = .72; F.WQ = .7;
  F.vw = () => P.W * F.WV;
  // portrait: a narration with '/' pieces is shown piece by piece (each one or two big lines), its time shared by length
  F.pieces = (txt, a, b) => { const segs = String(txt).split(/\s*\/\s*/).filter(Boolean), w = segs.map(s => P.chars(s).length + 6), tw = w.reduce((x, y) => x + y, 0);
    let acc = a; return segs.map((s, i) => { const d = (b - a) * w[i] / tw, r = [s, acc, acc + d, i, segs.length]; acc += d; return r; }); };
  // the same pieces, turned by the voice where sync-<lang>.json knows the time (F.lines[id].cuts): a known turn inside the window, after
  // the previous one by ≥ 0.5 s, is kept; a piece with no known turn gets the length share between the known ones around it
  F.timed = (id, txt, a, b) => { const base = F.pieces(txt, a, b), n = base.length, c = (F.lines[id] || {}).cuts;
    if (n < 2 || !Array.isArray(c) || c.length !== n - 1) return base;
    const w = base.map(p => P.chars(p[0]).length + 6), cum = [0]; w.forEach((x, i) => cum.push(cum[i] + x));
    const known = { 0: a, [n]: b }; let last = a;
    for (let k = 1; k < n; k++) { const v = c[k - 1]; if (typeof v === 'number' && v >= last + .5 && v <= b - .5) { known[k] = v; last = v; } }
    const st = [];
    for (let k = 0; k <= n; k++) { if (k in known) { st.push(known[k]); continue; }
      let p = k - 1; while (!(p in known)) p--; let q = k + 1; while (!(q in known)) q++;
      st.push(known[p] + (known[q] - known[p]) * (cum[k] - cum[p]) / (cum[q] - cum[p])); }
    return base.map((x, k) => [x[0], st[k], st[k + 1], k, n]); };
  // ?clean=1 (RENDER_QUERY=clean=1): pictures only — thumbnail frames for every film (was only in silence400's page, 2026-11-16)
  F.clean = typeof location !== 'undefined' && /[?&]clean=1/.test(location.search);
  // landscape, a translation only: when the whole text would stand more than maxLines tall, show its '/' pieces in turn as portrait
  // does. Korean keeps its merged even lines (unchanged). 「kingdom」 en 2026-12-17: English runs about twice the Korean length, so
  // merged blocks of 4–6 lines climbed onto the art (Rev 21:4 six lines over the arch, N165 over the charcoal fire).
  // Counts the lines exactly as the drawing will (re-check 2026-12-17: counting the merged text under-counted — a verse is drawn with its
  // '/' breaks kept, and a two-piece narration too when it doesn't fit one line — so 2+2-line verses and 1+2-line narrations stayed merged).
  F.tallH = (ctx, txt, o, size0, wFrac, maxLines, kind = 'sub') => {
    if (P.ori === 'v' || P.lang === 'ko' || o.whole || !/\//.test(txt)) return false;
    ctx.save(); ctx.font = F.font(o.size || size0, 600);
    const mw = P.W * wFrac, s = String(txt), segs = s.split(/\s*\/\s*/), joined = segs.join(' ');
    const n = kind === 'quote' ? F.wrapEven(ctx, o.join ? joined : s, mw).length
      : segs.length <= 2 ? (ctx.measureText(joined).width <= mw ? 1 : F.wrapEven(ctx, s, mw).length) : F.wrapEven(ctx, joined, mw).length;
    ctx.restore(); return n > maxLines; };
  F.sub = (ctx, id, t, a, b, o = {}) => { if (F.clean) return;
    const txt0 = o.text != null ? o.text : F.text(id);
    if ((P.ori === 'v' || F.tallH(ctx, txt0, o, F.sz(56), F.WH, 2)) && !o.whole && o.y == null && /\//.test(txt0)) { for (const [s, a1, b1, i, n] of (o.text != null ? F.pieces(txt0, a, b) : F.timed(id, txt0, a, b))) if (t >= a1 - .1 && t <= b1 + .1)
      F.sub(ctx, id, t, a1, b1, { ...o, text: s, whole: true, fi: i ? .35 : o.fi, fo: i < n - 1 ? .35 : o.fo, still: i > 0 }); return; }
    const k = P.win(t, a, b, o.fi || .6, o.fo || .6); if (k <= 0) return;
    const size = o.size || F.sz(P.ori === 'v' ? 62 : 56); ctx.save(); ctx.font = F.font(size, 600);
    // landscape: one line if it fits, else the whole sentence re-broken into even lines (the '/' breaks are for portrait)
    const txt = txt0, mw = P.W * F.WH, segs = txt.split(/\s*\/\s*/);
    const lines = P.ori === 'v' ? F.wrapEven(ctx, txt, F.vw())
      : segs.length <= 2 ? (ctx.measureText(segs.join(' ')).width <= mw ? [segs.join(' ')] : F.wrapEven(ctx, txt, mw))   // one line, or its own natural lines (a piece too wide for the frame re-broken evenly — no one-word line)
      : F.wrapEven(ctx, segs.join(' '), mw); ctx.restore();                   // three or more pieces: two even lines
    const lh = size * 1.55, rise = o.still ? 0 : (1 - P.eo(P.clamp((t - a) / 1.2))) * 10, y = (o.y != null ? o.y - (lines.length - 1) * lh / 2 : F.subBottom() - (lines.length - 1) * lh) + rise;
    F.block(ctx, lines, o.y != null ? P.W / 2 : F.cx(), y, { size, weight: 600, alpha: k, color: o.color || '#f3ece0', shadow: 'rgba(0,0,0,.85)', shadowBlur: 22, lh: 1.55 });
  };
  // a verse on screen: the text (that language's Bible, verbatim) with its reference under it
  F.quote = (ctx, id, t, a, b, o = {}) => { if (F.clean) return;
    const txt0 = o.text != null ? o.text : F.text(id);
    // o.cuts: the times each later piece takes over (from the voice — a piece turns when its words are spoken), else shared by length
    const byCuts = (segs => o.cuts ? segs.map((s, i) => [s, i ? o.cuts[i - 1] : a, i < segs.length - 1 ? o.cuts[i] : b, i, segs.length]) : null)(String(txt0).split(/\s*\/\s*/).filter(Boolean));
    if (((P.ori === 'v' && o.bottom != null) || F.tallH(ctx, txt0, o, F.sz(54), o.maxW ? o.maxW / P.W : F.WQ, 3, 'quote')) && !o.whole && /\//.test(txt0)) { for (const [s, a1, b1, i, n] of byCuts || (o.text != null ? F.pieces(txt0, a, b) : F.timed(id, txt0, a, b))) if (t >= a1 - .1 && t <= b1 + .1)   // portrait: piece by piece (the voice's turns, sync-<lang>.json)
      F.quote(ctx, id, t, a1, b1, { ...o, text: s, whole: true, fi: i ? .35 : o.fi, fo: i < n - 1 ? .35 : o.fo, still: i > 0 }); return; }
    const k = P.win(t, a, b, o.fi || .8, o.fo || .7); if (k <= 0) return;
    const size = o.size || F.sz(P.ori === 'v' ? 58 : 54); ctx.save(); ctx.font = F.font(size, 600);
    // the gold words (o.hl) never break across lines — the gold is drawn per line, so a split phrase lost its gold (「kingdom」 #255: wider lines split
    // '어린 아이와 같이' and '절반을 가난한 자들에게'); no-break spaces hold it together (F.wrap breaks only after other whitespace)
    // — but a long one (over 60 % of the width) would leave a word alone on the last line (Q131 '하나는 그의 우편에, 하나는 좌편에' → '있더라'),
    // so it keeps its natural breaks and the gold follows it across the lines
    const qw = o.maxW || (P.ori === 'v' ? F.vw() : P.W * F.WQ), hlN = o.hl && ctx.measureText(o.hl).width <= qw * .6 ? String(o.hl).replace(/ /g, ' ') : '';
    const txt1 = o.join ? txt0.replace(/\s*\/\s*/g, ' ') : txt0, txt = hlN ? txt1.replace(o.hl, hlN) : txt1,
      lines = F.wrapEven(ctx, txt, qw).map(l => hlN ? l.replace(hlN, o.hl) : l); ctx.restore();   // o.join: ignore the portrait breaks · the no-break spaces only steer the wrap: Noto Serif KR draws U+00A0 wider than a space (9:16 '관한 일' gap)
    const lh = size * 1.55, rise = o.still ? 0 : (1 - P.eo(P.clamp((t - a) / 1.4))) * 12;
    const y0 = (o.bottom != null ? o.bottom - 50 - (lines.length - 1) * lh : (o.y || P.H * .45) - (lines.length - 1) * lh / 2) + rise;   // o.bottom: the cite sits on it
    const x = o.x || (o.bottom != null ? F.cx() : P.W / 2);
    F.block(ctx, lines, x, y0, { size, weight: 600, alpha: k, color: o.color || '#f6ead0', shadow: o.shadow || 'rgba(0,0,0,.9)', shadowBlur: 26, lh: 1.55, ...(o.block || {}) });
    // o.hl: words to light in gold (the same words in two verses), o.hlk 0..1 — left-to-right scripts only
    if (o.hl && o.hlk > 0 && P.dir !== 'rtl') { ctx.save(); ctx.font = F.font(size, 600); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      // find the words in the lines joined back (a break ate one space), then light each line's share of them
      const s = lines.join(' ').replace(/ /g, ' ').indexOf(o.hl), e = s + String(o.hl).length; let off = 0;
      if (s >= 0) lines.forEach((l, i) => { const a = Math.max(s, off) - off, b = Math.min(e, off + l.length) - off; off += l.length + 1; if (a >= b) return;
        const part = l.slice(a, b), lw = ctx.measureText(l).width, px = x - lw / 2 + ctx.measureText(l.slice(0, a)).width, py = y0 + i * lh;
        ctx.globalAlpha = k * o.hlk; ctx.shadowColor = 'rgba(233,185,73,.85)'; ctx.shadowBlur = 24 * o.hlk; ctx.fillStyle = '#f2cf7a'; ctx.fillText(part, px, py); ctx.shadowBlur = 0; ctx.fillText(part, px, py); }); ctx.restore(); }
    const c = F.cite(id); if (c) P.text(ctx, c, x, y0 + lines.length * lh - size * .35 + F.sz(18), { size: F.sz(P.ori === 'v' ? 28 : 26), font: "'Noto Sans KR',sans-serif",
      color: o.citeColor || '#d9b56a', alpha: k * .95, shadow: o.citeShadow || 'rgba(0,0,0,.9)', shadowBlur: 12 });
  };
  // a section label (on screen only): small, tracked, gold, at the top — clear of the phone UI
  // Legible on any picture (관리자 2026-11-20 「kingdom」: "글씨색이 배경색이랑 비슷해 … 상단의 글씨들은 잘 안 보여"): a soft dark band
  // behind the line, a tight dark edge shadow under the wide glow, a brighter gold — and shrink-to-fit when a label is wider than the frame.
  F.label = (ctx, id, t, a, b) => { if (F.clean) return; const k = P.win(t, a, b, .8, .8); if (k <= 0) return;
    const txt = P.tr ? P.tr(F.text(id)) : F.text(id), base = F.sz(P.ori === 'v' ? 38 : 34), y = P.ori === 'v' ? 226 : 66, maxW = P.W * .88;
    ctx.save(); ctx.font = F.font(base, 600); ctx.letterSpacing = '4px'; const w0 = ctx.measureText(txt).width; ctx.restore();
    const size = w0 > maxW ? base * maxW / w0 : base, w = Math.min(w0, maxW);
    // 관리자 2026-11-25 「kingdom」 "뒤에 검은 배경 깔았는데 좀 못생겼어": the oval patch behind the label read as a pasted shape. Now a
    // full-width shade from the top edge (a graduated filter on the lens), darkest at the top, still dark behind the label, gone below it.
    const yc = y - size * .32, yEnd = yc + size * 4.5, g = ctx.createLinearGradient(0, 0, 0, yEnd), r = yc / yEnd;
    g.addColorStop(0, 'rgba(10,7,4,.62)'); g.addColorStop(r, 'rgba(10,7,4,.46)'); g.addColorStop(r + (1 - r) * .45, 'rgba(10,7,4,.16)'); g.addColorStop(1, 'rgba(10,7,4,0)');
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fillRect(0, 0, P.W, yEnd); ctx.restore();
    const o = { size, weight: 600, color: '#f4d993', ls: 4, maxW: P.W };
    P.text(ctx, txt, P.W / 2, y, { ...o, alpha: k, shadow: 'rgba(0,0,0,.95)', shadowBlur: 5 });
    P.text(ctx, txt, P.W / 2, y, { ...o, alpha: k * .97, shadow: 'rgba(0,0,0,.85)', shadowBlur: 16 }); };
  window.Film = F;
})();
