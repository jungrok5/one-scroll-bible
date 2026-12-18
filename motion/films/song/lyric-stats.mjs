// lyric-stats.mjs — 가사안마다 재는 값(줄 수 · 같은 후렴 · 훅 · 줄 끝 소리 · 음절 · 질문 · 인용)을 기준곡·「빈손」과 나란히 보여 준다.
// 방향을 보는 숫자이지 관문이 아니다(CRAFT.md 4-2·4-3: 기준대로 쓴 v3(26줄)보다 36줄 v2가 귀로 이겼다).
//   node motion/films/song/lyric-stats.mjs <film> [lyrics-vN.md …]      — 파일을 안 주면 theme/lyrics-*.md 전부
//   node motion/films/song/lyric-stats.mjs <film> <file> --quotes        — 따옴표 "…" 인용이 개역개정 그대로인지(파일에 적힌 장절을 krv.mjs로 받아 대조)
//     … --quotes --record   — 결과를 make.json quotes[<file>]에 (vet 관문이 읽는다, 파일 내용이 바뀌면 다시)
// 가사 파일 모양: [Verse 1] · [Pre-Chorus] · [Chorus] · [Bridge] · [Final Chorus] 꼬리표 아래 한 줄 = 부르는 한 줄.
//   안이 여럿이면 「## 가사안 N 「제목」」 머리로 나눈다(lyrics-v2.md처럼), 하나면 파일 전체가 한 안(lyrics-v3.md처럼). 「---」에서 안이 끝난다.
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, resolve, basename } from 'node:path';
import { songRef } from './lib.mjs';

const ROOT = resolve(import.meta.dirname, '../../..');
export const hashOf = t => createHash('sha1').update(t.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12);
const HANGUL = /[가-힣]/g;

export function parseDrafts(text, file = '') {
  const blocks = []; let cur = { head: '', lines: [] };
  for (const l of text.split(/\r?\n/)) { if (/^## /.test(l)) { blocks.push(cur); cur = { head: l.slice(3).trim(), lines: [] }; } else cur.lines.push(l); }
  blocks.push(cur);
  const drafts = [];
  for (const b of blocks) {
    if (!b.lines.some(l => /^\[[^\]]*chorus[^\]]*\]/i.test(l.trim()))) continue;
    const h1 = b.lines.find(l => /^# /.test(l)) || '';
    const head = b.head || h1.slice(2);
    const id = head.match(/가사안\s*(\d+)/)?.[1] || (b.head ? head.slice(0, 12) : basename(file, '.md'));
    const title = head.match(/「([^」]+)」/)?.[1] || head.slice(0, 20);
    const sec = []; let s = null, started = false;
    for (const raw of b.lines) { const l = raw.trim();
      const tag = l.match(/^\[([^\]]+)\]$/);
      if (tag) { started = true; s = { tag: tag[1], kind: kindOf(tag[1]), lines: [] }; sec.push(s); continue; }
      if (started && /^---+$/.test(l)) break;
      if (!s || !l || /^[#\-|>*]/.test(l)) continue;
      s.lines.push(l); }
    drafts.push({ id, title, file, sections: sec.filter(x => x.lines.length || x.kind === 'chorus') });
  }
  return drafts;
}
const kindOf = t => /pre/i.test(t) ? 'pre' : /chorus/i.test(t) ? 'chorus' : /verse/i.test(t) ? 'verse' : /bridge/i.test(t) ? 'bridge' : /intro|outro/i.test(t) ? 'edge' : 'other';
const syl = l => (l.match(HANGUL) || []).length;
const lastSyl = l => { const m = l.replace(/["“”'‘’「」,.!?…\s)]+$/g, '').match(/[가-힣]$/); return m ? m[0] : '?'; };
// 반말 물음(「-니」「-냐」「-까」)도 — 하나님이 부르는 노래 「내가 널 잊을 줄 알았니」(love v4, 2026-12-18)가 0으로 나왔다
const isQ = l => /\?|(까요|나요|가요|는지|을까|ㄹ까|느냐|니까요|니|냐|까)["”」]?$/.test(l.trim());
const quotes = l => [...l.matchAll(/["“]([^"”]+)["”]/g)].map(m => m[1]);
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

export function stats(d) {
  const sung = d.sections.flatMap(s => s.lines), ch = d.sections.filter(s => s.kind === 'chorus');
  const first = ch[0]?.lines.join('\n') || '', same = ch.filter(c => c.lines.join('\n') === first).length;
  const hook = ch[0]?.lines[0] || '', hookN = sung.filter(l => l === hook).length;
  const ends = {}; for (const l of sung) { const e = lastSyl(l); ends[e] = (ends[e] || 0) + 1; }
  const endTop = Object.entries(ends).sort((a, b) => b[1] - a[1]);
  const chEnds = new Set(ch.flatMap(c => c.lines.map(lastSyl)));
  const sy = sung.map(syl), in811 = sy.filter(n => n >= 8 && n <= 11).length;
  const q = d.sections.flatMap(s => s.lines.flatMap(l => quotes(l).map(t => ({ t, where: s.tag }))));
  return { lines: sung.length, map: d.sections.map(s => `${abbr(s)} ${s.lines.length}`).join(' · '), choruses: ch.length, same, hook, hookN,
    endTop, chEnds: [...chEnds], syl: { min: Math.min(...sy), med: med(sy), max: Math.max(...sy), in811, of: sy.length },
    questions: sung.filter(isQ).length, quotes: q,
    // 외울 말 — 아내 2026-12-18 「가사가 너무 긴데 반복이 적은가? 빈손은 많이 반복됐던 것 같은데」: 서로 다른 줄과 그 음절, 부른 줄 중 되풀이
    uniq: (() => { const u = [...new Set(sung)]; return { lines: u.length, syl: u.map(syl).reduce((x, y) => x + y, 0), rep: Math.round((sung.length - u.length) / sung.length * 100) }; })(), long: sung.filter((l, i) => sy[i] > 13), short: sung.filter((l, i) => sy[i] < 6) };
}
const abbr = s => ({ verse: 'V', pre: 'P', chorus: /final/i.test(s.tag) ? 'C끝' : 'C', bridge: 'B', edge: s.tag.split(/\s/)[0].slice(0, 5) }[s.kind] || s.tag.slice(0, 6));

// ── 개역개정 대조: 파일에 적힌 장절(「눅 5:3·4·5 · 22:32·33」 꼴)을 모아 krv.mjs로 받아, 따옴표 인용이 그 본문 안에 그대로 있는지
const BK = { 삼상: '1sa', 삼하: '2sa', 왕상: '1ki', 왕하: '2ki', 대상: '1ch', 대하: '2ch', 고전: '1co', 고후: '2co', 살전: '1th', 살후: '2th', 딤전: '1ti', 딤후: '2ti',
  벧전: '1pe', 벧후: '2pe', 요일: '1jn', 요이: '2jn', 요삼: '3jn', 창: 'gen', 출: 'exo', 레: 'lev', 민: 'num', 신: 'deu', 수: 'jos', 삿: 'jdg', 룻: 'rut', 스: 'ezr', 느: 'neh',
  에: 'est', 욥: 'job', 시: 'psa', 잠: 'pro', 전: 'ecc', 아: 'sng', 사: 'isa', 렘: 'jer', 애: 'lam', 겔: 'ezk', 단: 'dan', 호: 'hos', 욜: 'jol', 암: 'amo', 옵: 'oba', 욘: 'jnh',
  미: 'mic', 나: 'nam', 합: 'hab', 습: 'zep', 학: 'hag', 슥: 'zec', 말: 'mal', 마: 'mat', 막: 'mrk', 눅: 'luk', 요: 'jhn', 행: 'act', 롬: 'rom', 갈: 'gal', 엡: 'eph',
  빌: 'php', 골: 'col', 딛: 'tit', 몬: 'phm', 히: 'heb', 약: 'jas', 유: 'jud', 계: 'rev' };
export function refsIn(text) {
  const names = Object.keys(BK).sort((a, b) => b.length - a.length).join('|');
  const re = new RegExp(`(?<![가-힣])(${names})\\s*(\\d+):(\\d+)(?:[–-](\\d+))?`, 'g'), out = new Set();
  for (const m of text.matchAll(re)) { const b = BK[m[1]]; let ch = m[2]; out.add(`${b}.${ch}.${m[3]}${m[4] ? '-' + m[4] : ''}`);
    let rest = text.slice(m.index + m[0].length); const cont = /^\s*[·,]\s*(?:(\d+):)?(\d+)(?:[–-](\d+))?/;
    for (let k; (k = rest.match(cont)); rest = rest.slice(k[0].length)) { if (k[1]) ch = k[1]; out.add(`${b}.${ch}.${k[2]}${k[3] ? '-' + k[3] : ''}`); } }
  return [...out];
}
const norm = s => s.replace(/[^가-힣0-9]/g, '');
export function checkQuotes(text) {
  const refs = refsIn(text), r = spawnSync('node', [join(ROOT, 'motion/narration/krv.mjs'), ...refs], { encoding: 'utf8', cwd: ROOT });
  const body = norm(r.stdout || ''), qs = [...new Set(parseDrafts(text).flatMap(d => d.sections.flatMap(s => s.lines.flatMap(quotes))))];
  return { refs, quotes: qs.map(q => ({ q, ok: body.includes(norm(q)) })), err: r.status ? r.stderr : '' };
}

// ── CLI
if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const [film, ...args] = process.argv.slice(2), wantQ = args.includes('--quotes'), names = args.filter(a => !a.startsWith('--'));
  if (!film) { console.log(readFileSync(import.meta.filename, 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1); }
  const dir = songRef(film).dir; // <film> 또는 <film>:<곡> (lib.mjs songRef)
  const files = names.length ? names : (existsSync(dir) ? readdirSync(dir).filter(f => /^lyrics-.*\.md$/.test(f)).sort() : []);
  if (!files.length) { console.error(`${dir}에 lyrics-*.md 없음`); process.exit(1); }
  console.log('기준 — 「꿈꾸던 어른이 되었나요?」 24줄 · 같은 후렴 2번 · 줄 끝 모두 -요 | 「빈손」(두 분이 고름) 36줄 · 같은 후렴 2번+바뀐 끝 · 끝소리 섞임 · 8–11음절');
  console.log('방향(막지 않음): 24–40줄 · 같은 후렴 2번 이상 · 후렴 첫 줄 = 질문 훅, 곡에서 3번 이상 · 후렴 끝소리 열린 소리 · 8–11음절 · 인용 1–2줄(브리지)');
  console.log('재지 못하는 것: 물건(절마다 하나) · 두 줄 한 짝 · 대비 하나 · 혼잣말 · 답은 끝에만 — CRAFT 2-2 점검표로 직접 본다\n');
  for (const f of files) { const p = existsSync(f) ? f : join(dir, f), text = readFileSync(p, 'utf8');
    for (const d of parseDrafts(text, basename(p))) { const s = stats(d);
      console.log(`■ ${basename(p)} — 안 ${d.id} 「${d.title}」`);
      console.log(`  ${s.lines}줄 | ${s.map}`);
      console.log(`  후렴 ${s.choruses}번 중 첫 후렴과 글자까지 같은 것 ${s.same}번 | 훅 「${s.hook}」 ${s.hookN}번 | 질문 줄 ${s.questions}`);
      console.log(`  줄 끝: ${s.endTop.slice(0, 5).map(([e, n]) => `-${e} ${n}`).join(' · ')} (가장 많은 끝 ${Math.round(s.endTop[0][1] / s.lines * 100)}%) | 후렴 끝소리: ${s.chEnds.map(e => '-' + e).join(' ')}`);
      console.log(`  음절: ${s.syl.min}–${s.syl.max}(가운데 ${s.syl.med}) · 8–11음절 ${s.syl.in811}/${s.syl.of}줄${s.long.length ? ` · 14음절 이상:${s.long.map(l => `「${l}」`).join(' ')}` : ''}${s.short.length ? ` · 5음절 이하: ${s.short.length}줄` : ''}`);
      console.log(`  외울 말: 서로 다른 줄 ${s.uniq.lines} · 그 음절 ${s.uniq.syl} · 부른 줄 중 되풀이 ${s.uniq.rep}% (「빈손」 실제 녹음 27줄 · 240음절 · 25%)`);
      console.log(`  인용 ${s.quotes.length}개${s.quotes.length ? ': ' + s.quotes.map(q => `「${q.t}」(${q.where})`).join(' ') : ''}\n`); }
    if (wantQ) { const r = checkQuotes(text);
      console.log(`  개역개정 대조 — 장절 ${r.refs.length}개 받음${r.err ? ' (krv 오류: ' + r.err.trim().slice(0, 120) + ')' : ''}`);
      for (const x of r.quotes) console.log(`  ${x.ok ? 'ok' : '✗ 본문에 없음'}  「${x.q}」`);
      if (!r.quotes.length) console.log('  (따옴표 인용 없음)'); console.log('');
      if (args.includes('--record')) { if (r.err) { console.error('krv 오류라 기록하지 않음'); process.exit(1); }
        const mp = join(dir, 'make.json'), m = existsSync(mp) ? JSON.parse(readFileSync(mp, 'utf8')) : {}, bad = r.quotes.filter(x => !x.ok).map(x => x.q);
        m.quotes = { ...(m.quotes || {}), [basename(p)]: { ok: !bad.length, bad, refs: r.refs.length, hash: hashOf(text), at: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' KST' } };
        writeFileSync(mp, JSON.stringify(m, null, 1) + '\n'); console.log(`  make.json quotes.${basename(p)} 기록`); } } }
}
