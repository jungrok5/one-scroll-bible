// 주제곡 영상 조립 — mv-edit.json(장면) + mv-lyrics.json(가사 줄 시각) + 노래 → mp4  (관리자 #216·#217, 2026-12-09; 공정으로 2026-12-10)
//   node motion/films/song/build.mjs <film> single          → motion/out/<work>.mp4 (가로 1920×1080, 노래 한 번, 가사 자막 새김)
//   node motion/films/song/build.mjs <film> loop [분]       → motion/out/<work>-<분>min.mp4 (한 번짜리를 CRF 24로 다시 인코딩해 이음, 곡 수 = ceil)
//   node motion/films/song/build.mjs <film> short <이름>    → motion/out/<work>-short-<이름>.mp4 (세로 1080×1920, mv-edit.json shorts[이름])
//   node motion/films/song/build.mjs <film> shorts          → shorts 모두
//   node motion/films/song/build.mjs <film> vfull [초]      → motion/out/<work>-vfull.mp4 (세로 전곡, 기본 179.5 s 안 — 인스타 릴스·스레드)
//   node motion/films/song/build.mjs <film> upload-copy     → <work>-1440.mp4 · <work>-vfull-1440.mp4 (유튜브용)
//   <film> 자리에 <곡>@<판>(예: kingdom@guitar)이면 같은 곡의 다른 판 — song/version.mjs가 만든 versions/<판>/ 편집표·가사 시각, 파일은 <work>-<판>…
// 가사: 본편 내레이션 크기, 노래방식 두 줄(위·아래 자리, 다음 줄은 제자리에서 흐리게 → 부를 때 밝게) — slots()·lyricLine() 주석
// 화면 재료: motion/out/<work>/<h|v>-rNN.mp4 (song/render.mjs). 가사 = 본편 자막 모양(Noto Serif KR 600, #f3ece0, 그림자) — libass는 가변 글꼴을
// ExtraLight로 읽으므로 굵기 600으로 고정한 사본(motion/out/fonts/BinsonSerif-600.ttf, fontTools instancer)을 쓴다.
// 쇼츠: shots 표에서 [a, b]에 걸친 장면들(이어지는 본편 시각은 한 덩어리로, 끝 조각이 1.5초 안 되면 앞 장면을 늘려서), 가사는 가운데 아래 +
// 뒤에 부드러운 어둠 띠(밝은 모래·하늘에서도 읽히게, 2026-12-10), 위에 작은 꼬리표 한 줄.
import { readFileSync, writeFileSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { song, OUT, ROOT } from './lib.mjs';

const [film, what = 'single', arg] = process.argv.slice(2);
const C = song(film), E = C.edit, LY = C.timing, X = E.xfade, WK = C.work, AUDIO = join(ROOT, C.S.audio || E.song);
// 곡 제목은 song.json title 하나에서 — 편집표 title.main·end.main은 무시(관리자 2026-12-17 「노래 제목은 오늘도 빈손인가요로 바뀌었잖아」:
// 2026-12-10에 제목을 바꿨는데 편집표에 옛 제목 「빈손」이 남아 새 영상에 구워질 뻔. 이미 올린 한 번·1시간·쇼츠에 구운 「빈손」은 그대로 — song.json title_note)
// 다른 언어로 부르는 판은 version.json title(그 언어 제목 — version.mjs --title)
for (const c of [E.title, E.end]) if (c && (C.V?.title || C.S.title)) c.main = C.V?.title || C.S.title;
const ff = (args, cwd = WK) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { cwd, encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status) { console.error(r.stderr); process.exit(1); } };
const single = join(OUT, `${C.S.work}.mp4`);
const t = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
const ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-g', '60', '-bf', '0', '-r', '30', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart'];

// 글꼴 (굵기 600 고정 사본)
const FONT = join(OUT, 'fonts/BinsonSerif-600.ttf');
if (!existsSync(FONT)) {
  const PY = ['from fontTools.ttLib import TTFont', 'from fontTools.varLib import instancer', 'import sys',
    "s = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 600})", "for n in s['name'].names:",
    "    if n.nameID in (1, 4, 16): n.string = 'Binson Serif'", "    if n.nameID == 6: n.string = 'BinsonSerif-SemiBold'",
    "    if n.nameID in (2, 17): n.string = 'Regular'", 's.save(sys.argv[2])'].join('\n');
  spawnSync('py', ['-c', PY, join(OUT, 'fonts/NotoSerifKR.ttf'), FONT]);
}
const fontReady = () => { rmSync(join(WK, 'NotoSerifKR.ttf'), { force: true }); copyFileSync(FONT, join(WK, 'BinsonSerif-600.ttf')); };
// 가사 크기 = 본편 내레이션 글자와 같게: 가로 56 px × 1.15 · 세로 62 px × 1.10 (lib-film.js F.sz · film.html Film.TS, 「kingdom」 #255).
// libass는 글꼴을 (winAscent+winDescent)/em 배(BinsonSerif 1.437)만큼 작게 그리므로 ASS 크기 = em × K — 이걸 빠뜨려 첫 판들이 본편의 0.7배였다
// (관리자 2026-12-17 「가사 폰트 크기 너무 작은 거 아니야?」). song.json mv.lyric_scale {h, v}로 배율을 바꾼다.
const K = 1.437, LS = { h: 1.15, v: 1.10, ...(C.S.mv?.lyric_scale || {}), ...(E.lyric_scale || {}) }, EH = 56 * LS.h, EV = 62 * LS.v, LH = Math.round(EH * K), LV = Math.round(EV * K);
const MAXH = 1920 * .84, MAXV = 1080 * .88;   // 본편 글줄 폭(Film.WH · Film.WV)
// 줄이 화면 폭(여백 뺀)보다 길면 접는다 — 한글 한 자 ≈ 0.95em, 그 밖 ≈ 0.55em, 띄어쓰기 ≈ 0.3em
// sp = 자간(스타일 Spacing, 글자마다 더해지는 px) — 제목·꼬리표
const width = (txt, px, sp = 0) => [...txt].reduce((w, c) => w + sp + px * (c === ' ' ? .3 : /[\u3131-\uD79D]/.test(c) ? .95 : .55), 0);
// 「A · B」·「A · B · C」는 가운데 점에서 먼저 접는다(두 줄로 되는 점 중 더 고른 쪽, 안 되면 점마다 세 줄), 그다음 가운데 가까운 띄어쓰기
const fit = (txt, px, maxW, sp = 0) => { if (width(txt, px, sp) <= maxW) return txt;
  const parts = txt.split(' · ');
  if (parts.length > 1) {
    const two = parts.slice(1).map((_, k) => [parts.slice(0, k + 1).join(' · '), parts.slice(k + 1).join(' · ')]).map(p => ({ p, w: Math.max(...p.map(x => width(x, px, sp))) })).filter(o => o.w <= maxW).sort((a, b) => a.w - b.w)[0];
    if (two) return two.p.join('\\N');
    if (parts.every(x => width(x, px, sp) <= maxW)) return parts.join('\\N'); }
  const sps = [...txt.matchAll(/ /g)].map(m => m.index); if (!sps.length) return txt;
  const mid = txt.length / 2, k = sps.reduce((p, q) => Math.abs(q - mid) < Math.abs(p - mid) ? q : p); return txt.slice(0, k) + '\\N' + txt.slice(k + 1); };
// 다른 언어(영어 등)는 한 줄이 길어 접힌다 → 한 줄이라도 접히면 두 자리 간격을 두 줄 높이로(줄은 \an2라 위로 자란다 — 아래 자리 두 줄이 위 자리를 덮지 않게)
const wraps = (em, maxW) => LY.some(l => fit(l.text, em, maxW).includes('\\N'));
// 제목·부제: 자간까지 재서 접고, 접고도 한 줄이 maxW보다 넓으면(영어 제목이 화면 끝에 닿았다, 2026-12-18) 글자를 줄인다(\fscx·\fscy).
// 접히면 여러 줄 가운데가 같은 자리에 오도록 제목은 올리고, sub(제목 밑 부제·끝 글자 아랫줄)는 내린다
const titleFit = (txt, size, spacing, maxW, sub = false) => { const s = fit(txt, size / K, maxW, spacing), n = s.split('\\N').length;
  const w = Math.max(...s.split('\\N').map(p => width(p, size / K, spacing))), k = w > maxW ? Math.floor(maxW / w * 100) : 100;
  const dy = Math.round(size * k / 100 / 2 * (n - 1)) * (sub ? -1 : 1);
  return { s: (k < 100 ? `{\\fscx${k}\\fscy${k}}` : '') + s, dy }; };
// 줄이 밝게 있는 때 [ma, mb]: 한 박 먼저(lyrics.mjs a) 밝아지되 앞 줄을 아직 부르면 그 끝까지 기다린다(이 줄 첫 음보다 늦지 않게)
const cues = L => { const out = []; let prevE = -1, prevMainA = -1;
  L.forEach((l, i) => { const s = l.s ?? l.a + .3, e = l.e ?? Math.max(s + .5, l.b - 1.4), nx = L[i + 1];
    const ma = Math.max(l.a, Math.min(prevE + .12, s - .15)), nextMa = nx ? Math.max(nx.a, Math.min(e + .12, (nx.s ?? nx.a + .3) - .15)) : null;   // 앞 줄 끝을 기다리되 이 줄 첫 음보다 늦지 않게
    const mb = nx && (nx.s ?? nx.a + .3) - e <= 2.5 ? Math.max(nextMa, ma + .3) : Math.max(l.b, ma + .3);
    out.push({ text: l.text, ma, mb, pa: ma - l.a > .15 ? l.a : null }); prevE = e; });
  return out; };
// 노래방식 두 줄 (관리자 2026-12-17 「다음 가사 나오는 게 이상하네」 — 아래에 잠깐 흐리게 떴다가 위로 뛰어오르던 첫 방식을 바꿈):
// 줄은 위·아래 자리를 번갈아 쓰고 움직이지 않는다. 부르기 전엔 제자리에서 흐리게(= 다음 가사), 부를 차례(ma, 한 박 먼저)에 밝아지고,
// 다 부르면 사라져 그 자리를 다다음 줄이 받는다. 앞 줄이 사라지고 1.5 s 넘게 비면(간주) 위 자리부터 다시, 첫 줄은 1.2 s 먼저 흐리게.
const slots = L => { const Q = cues(L), out = []; let k = 0, at = 0;
  Q.forEach((c, i) => { const p = Q[i - 1];
    if (!i || c.ma - p.mb > 1.5) { k = 0; at = Math.max(p ? p.mb + .2 : 0, c.ma - 1.2); } else k++;
    out.push({ ...c, slot: k % 2, show: Math.min(k < 2 ? at : Math.max(Q[i - 2].mb, at), c.ma) }); });
  return out; };
// 한 줄 → ASS 대사 (흐림 → 밝음은 \t로 제자리에서)
const DIM = '&H9A&';
// box = 글줄이 넘지 말아야 할 폭(love: 무대 문 안쪽 — 편집표 lyric_box_h) — 넘는 줄만 글자를 줄인다. 라틴 글자는 어림보다 6 % 넓게 그려진다(2026-12-22 잰 값)
const lyricLine = (c, x, y, em, maxW, off = 0, box = 0) => { const d = Math.round((c.ma - c.show) * 1000), txt = fit(c.text, em, maxW);
  const wd = 1.06 * Math.max(...txt.split('\\N').map(p => width(p, em))), k = box && wd > box ? Math.floor(box / wd * 100) : 100;
  if (txt.includes('\\N')) console.warn(`! 두 줄로 접힘: ${c.text}`);
  return `Dialogue: 0,${t(c.show - off)},${t(c.mb - off)},Lyric,,0,0,0,,{\\an2\\pos(${x},${Math.round(y)})\\fad(300,350)\\blur6${k < 100 ? `\\fscx${k}\\fscy${k}` : ''}${d > 40 ? `\\alpha${DIM}\\t(${d},${d + 220},\\alpha&H00&)` : ''}}${txt}`; };
const STYLES = ['Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding'];
const assHead = (w, h, styles) => ['[Script Info]', 'ScriptType: v4.00+', `PlayResX: ${w}`, `PlayResY: ${h}`, 'WrapStyle: 2', '', '[V4+ Styles]', ...STYLES, ...styles, '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'];
const writeAss = (name, lines) => writeFileSync(join(WK, name), '﻿' + lines.join('\r\n') + '\r\n');

// 장면 조각 → ffmpeg 입력 + xfade 사슬. segs: [{ s0, s1, src }] (노래 시각 s0–s1이 본편 src부터), ori h|v. 반환: [입력 인자, 필터 조각, 마지막 이름]
function chain(segs, ori) {
  const inputs = [], parts = [];
  segs.forEach(({ s0, s1, src }, i) => {
    const len = s1 - s0 + (i < segs.length - 1 ? X : 0);
    const r = E.renders.find(([, f, to]) => src >= f - .01 && src + len <= to + .05);
    if (!r) { console.error(`조각 ${i} (본편 ${src.toFixed(1)}–${(src + len).toFixed(1)})을 담은 렌더가 없다 — mv-edit.json renders`); process.exit(1); }
    const file = `${ori}-${r[0]}.mp4`; if (!existsSync(join(WK, file))) { console.error(`${file} 없음 — node motion/films/song/render.mjs ${film} ${ori} ${r[0]}`); process.exit(1); }
    inputs.push('-ss', (src - r[1]).toFixed(3), '-t', len.toFixed(3), '-i', file);
    parts.push(`[${i}:v]fps=30,format=yuv420p,setsar=1,settb=AVTB,setpts=PTS-STARTPTS[s${i}]`);
  });
  let last = 's0', at = 0;
  for (let k = 1; k < segs.length; k++) { at += segs[k - 1].s1 - segs[k - 1].s0; const o = `x${k}`; parts.push(`[${last}][s${k}]xfade=transition=fade:duration=${X}:offset=${at.toFixed(3)}[${o}]`); last = o; }
  return [inputs, parts, last];
}
// 노래 구간 [a, b] → 장면 조각들
function segments(a, b) {
  let segs = E.shots.filter(([s0, s1]) => s1 > a && s0 < b).map(([s0, s1, src]) => ({ s0: Math.max(s0, a), s1: Math.min(s1, b), src: src + Math.max(0, a - s0) }));
  for (let k = segs.length - 1; k > 0; k--) { const p = segs[k - 1], q = segs[k]; if (Math.abs(p.src + (p.s1 - p.s0) - q.src) < .05) { p.s1 = q.s1; segs.splice(k, 1); } }   // 본편이 이어지면 한 덩어리
  if (segs.length > 1 && segs.at(-1).s1 - segs.at(-1).s0 < 1.5) { const q = segs.pop(); segs.at(-1).s1 = q.s1; }   // 끝 조각이 짧으면 앞 장면을 늘림
  if (segs.length > 1 && segs[0].s1 - segs[0].s0 < 1.5) { const p = segs.shift(); segs[0].src -= segs[0].s0 - p.s0; segs[0].s0 = p.s0; }   // 첫 조각이 짧으면 다음 장면을 앞당김
  return segs;
}

if (what === 'range') {
  // 구간 미리 보기(가사 새김) — node build.mjs <film> range h|v <a> <b>  → motion/out/<work>-range-<h|v>-<a>-<b>.mp4
  // 그림을 새로 그리는 뮤비(love 그림자 극장)는 구간이 하나씩 나오므로 가사까지 얹어 관리자에게 보인다(2026-12-21 「노래 가사가 나와야지 영상에」)
  const [ori, a, b] = [arg, +process.argv[5], +process.argv[6]], out = join(OUT, `${C.S.work}-range-${ori}-${a}-${b}.mp4`);
  if (!/^[hv]$/.test(ori) || !(b > a)) { console.error('range h|v <a> <b>'); process.exit(1); }
  if (ori === 'v') portrait({ a, b, label: ' ', lyric_y: E.lyric_y_v }, out);
  else { fontReady(); const len = b - a, segs = segments(a, b), [inputs, parts, last] = chain(segs, 'h');
    const ass = assHead(1920, 1080, [`Style: Lyric,Binson Serif,${LH},&H00E0ECF3,&H00E0ECF3,&H50000000,&H00000000,0,0,0,0,100,100,1,0,1,3.6,0,2,80,80,0,1`]);
    const yb = 1080 - 56, yt = yb - EH * 1.62 * (wraps(EH, MAXH) ? 2 : 1);
    for (const c of slots(LY)) { if (c.mb <= a + .2 || c.show >= b) continue; ass.push(lyricLine({ ...c, show: Math.max(c.show, a), mb: Math.min(c.mb, b) }, 960, c.slot ? yb : yt, EH, MAXH, a)); }
    writeAss('range.ass', ass);
    parts.push(`[${last}]subtitles=range.ass:fontsdir=.,fade=t=in:st=0:d=0.5,fade=t=out:st=${(len - 1).toFixed(2)}:d=1[v]`);
    ff([...inputs, '-ss', String(a), '-t', len.toFixed(3), '-i', AUDIO, '-filter_complex', parts.join(';'), '-map', '[v]', '-map', `${segs.length}:a`, '-t', len.toFixed(3), ...ENC, out]);
    console.log('→', out); }
} else if (what === 'single') {
  fontReady();
  const segs = E.shots.map(([s0, s1, src]) => ({ s0, s1, src }));
  const [inputs, parts, last] = chain(segs, 'h');
  const ass = assHead(1920, 1080, [
    `Style: Lyric,Binson Serif,${LH},&H00E0ECF3,&H00E0ECF3,&H50000000,&H00000000,0,0,0,0,100,100,1,0,1,3.6,0,2,80,80,0,1`,
    'Style: Title,Binson Serif,140,&H00E0ECF3,&H00E0ECF3,&H60000000,&H00000000,0,0,0,0,100,100,14,0,1,3,0,5,80,80,0,1',
    'Style: Sub,Binson Serif,46,&H00DCE6EE,&H00DCE6EE,&H60000000,&H00000000,0,0,0,0,100,100,4,0,1,2.4,0,5,80,80,0,1']);
  const yb = 1080 - 56, yt = yb - EH * 1.62 * (wraps(EH, MAXH) ? 2 : 1);   // 아래 자리 = 화면 아래에서 56 px, 위 자리 = 그 위 한 줄(본편 줄 간격 ≈ 1.6)
  for (const c of slots(LY)) ass.push(lyricLine(c, 960, c.slot ? yb : yt, EH, MAXH, 0, E.lyric_box_h));
  for (const c of [E.title, E.end]) { if (!c) continue; const y = c.y || 500, T = titleFit(c.main, 140, 14, MAXH);   // title: null = 처음 제목 없음(노래가 바로 시작하는 곡 — love)
    ass.push(`Dialogue: 1,${t(c.a)},${t(c.b)},Title,,0,0,0,,{\\fad(1200,1200)\\blur6\\pos(960,${y - T.dy})}${T.s}`);
    const U = titleFit(c.sub, 46, 4, MAXH, true);
    ass.push(`Dialogue: 1,${t(c.a + .6)},${t(c.b)},Sub,,0,0,0,,{\\fad(1200,1200)\\blur5\\pos(960,${y + 112 - U.dy})}${U.s}`); }
  writeAss('lyrics.ass', ass);
  parts.push(`[${last}]subtitles=lyrics.ass:fontsdir=.,fade=t=in:st=0:d=1.2,fade=t=out:st=${(E.duration - 1.8).toFixed(2)}:d=1.8[v]`);
  ff([...inputs, '-i', AUDIO, '-filter_complex', parts.join(';'), '-map', '[v]', '-map', `${segs.length}:a`, '-t', String(E.duration), ...ENC, single]);
  console.log('→', single);
} else if (what === 'loop') {
  const min = +(arg || C.S.loop_minutes || 60), n = Math.ceil(min * 60 / E.duration), out = join(OUT, `${C.S.work}-${min}min.mp4`);
  if (!existsSync(single)) { console.error(`먼저 한 번짜리: build.mjs ${film} single`); process.exit(1); }
  // 한 번짜리(CRF 18, 약 9 Mbps)를 그대로 이으면 60분 = 4 GB(브라우저 올리기에 무겁다) → CRF 24로 한 번 다시 인코딩한 것을 잇는다(약 1.4 GB)
  // 이음매(관리자 2026-12-21 「love」 #34 「1시간반복듣기가 연결 부분이 튀네 — 쇼츠는 루핑해서 들어도 자연스럽게 연결되는데」,
  // #35 「3분28초 주변의 또 어색한게있는데」, #36 「10초 12초 어색함」): 끝을 잘라 붙이거나(울림이 -44 dB로 툭 끊김) 끝을 줄여 무음 뒤에
  // 다음 곡을 붙이면(마지막 피아노 음이 삼켜지거나, 잦아든 뒤 빈 틈) 어느 쪽도 어색했다 → 겹쳐 잇는다: 곡 끝 OV초(마지막 음의 울림)가
  // 천천히 줄어드는 동안 다음 곡 처음 OV초(1초 무음 뒤 전주)가 그대로 들어온다. 화면도 같은 OV초 디졸브. 빈 틈이 없다.
  //   파일 = 처음[0, OV] + 이음 조각 × (n-1) + 끝 조각[OV, D].  이음 조각 = [OV, D-OV] + 겹침(끝[D-OV, D] 줄임 + 처음[0, OV])
  // 소리는 PCM으로 이어 AAC 한 번(AAC 조각을 이으면 이음매마다 틈), 화면은 같은 설정으로 인코딩한 조각을 그대로 잇는다.
  // 겹침 길이는 곡마다 song.json loop_overlap_s(기본 2.5 — 「love」는 마지막 음 207.5 s, 전주 첫 음 1.0 s).
  const OV = +(C.S.loop_overlap_s ?? 2.5), vd = parseFloat(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', single], { encoding: 'utf8' }).stdout);   // 영상 줄은 「209.966667,」처럼 쉼표가 붙어 나온다
  if (!(OV > 0)) { console.error('loop_overlap_s는 0보다 커야 한다(0은 겹침 없이 만든 예전 1시간을 자막 시각에 적어 둔 값)'); process.exit(1); }
  const e = vd - OV, VENC = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-g', '60', '-bf', '0', '-r', '30', '-video_track_timescale', '15360'];
  const AENC = ['-vn', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le'], P = k => join(OUT, `${C.S.work}-loop-${k}`), files = [];
  const piece = (k, vf, af) => { ff(['-i', single, '-filter_complex', vf, '-map', '[v]', ...VENC, P(k + '.mp4')]); ff(['-i', single, '-filter_complex', `[0:a]apad=whole_dur=${vd},${af}`, '-map', '[a]', ...AENC, P(k + '.wav')]); files.push(P(k + '.mp4'), P(k + '.wav')); };
  piece('head', `[0:v]trim=0:${OV},setpts=PTS-STARTPTS[v]`, `atrim=0:${OV},asetpts=PTS-STARTPTS[a]`);
  piece('join', `[0:v]split=3[p][q][r];[p]trim=${OV}:${e},setpts=PTS-STARTPTS[m];[q]trim=${e}:${vd},setpts=PTS-STARTPTS[t];[r]trim=0:${OV},setpts=PTS-STARTPTS[h];[t][h]xfade=transition=fade:duration=${OV}:offset=0[x];[m][x]concat=n=2:v=1:a=0[v]`,
    `asplit=3[p][q][r];[p]atrim=${OV}:${e},asetpts=PTS-STARTPTS[m];[q]atrim=${e}:${vd},asetpts=PTS-STARTPTS,afade=t=out:st=0:d=${OV}:curve=qsin[t];[r]atrim=0:${OV},asetpts=PTS-STARTPTS[h];[t][h]amix=inputs=2:normalize=0[x];[m][x]concat=n=2:v=0:a=1[a]`);
  piece('tail', `[0:v]trim=${OV}:${vd},setpts=PTS-STARTPTS[v]`, `atrim=${OV}:${vd},asetpts=PTS-STARTPTS,afade=t=out:st=${(vd - OV - 1.5).toFixed(3)}:d=1.5[a]`);
  const seq = k => [P('head.' + k), ...Array(n - 1).fill(P('join.' + k)), P('tail.' + k)].map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n');
  const list = P('v.txt'), alist = P('a.txt'); writeFileSync(list, seq('mp4')); writeFileSync(alist, seq('wav')); files.push(list, alist);
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-f', 'concat', '-safe', '0', '-i', alist, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out]);
  for (const f of files) rmSync(f);
  console.log(`→ ${out} (${n}곡, ${((n * (vd - OV) + OV) / 60).toFixed(1)}분, 이음 겹침 ${OV} s)`);
} else if (what === 'short' || what === 'shorts') {
  const names = what === 'shorts' ? Object.keys(E.shorts || {}) : [arg];
  for (const name of names) { const S = E.shorts?.[name]; if (!S) { console.error(`mv-edit.json shorts.${name} 없음`); process.exit(1); }
    portrait(S, join(OUT, `${C.S.work}-short-${name}.mp4`)); }
} else if (what === 'vfull') {
  // 전곡 세로 (인스타 릴스·스레드·유튜브 쇼츠 — 관리자 2026-12-17 「세로로도 만들고 인스타랑 스레드에도… 최대한 시간 다 써서 다 들어가게」):
  // 릴스는 3분 이하만 팔로워 밖으로 추천된다(스레드 5분·쇼츠 3분) → 가사는 다 넣고 전주·후주만 줄여 MAX(기본 179.5 s) 안에.
  // 남는 시간은 전주 40 % · 후주 60 %. 처음엔 제목(가운데), 끝엔 끝 글자.
  // 곡이 길어 가사만으로도 3분을 넘으면 mv-edit.json vfull.cut = {from, to, xf}: [from, to] 구간(되풀이 후렴 등)을 마디에 맞춰 빼고 xf초 겹쳐 잇는다
  // (관리자 2026-12-21 「love」 3:30 → A안 「1절 후렴+간주 빼기」. from·to는 같은 박 자리 — 둘 다 가사가 없는 틈, to - from = 마디의 배수).
  // cut은 여러 개여도 된다([{from, to, xf}, …], 시각 순 — 「love」 영어판: 후렴+간주 8마디 · 긴 간주 4마디)
  const cut = E.vfull?.cut && [E.vfull.cut].flat(), gone = cut ? cut.reduce((s, c) => s + c.to - c.from, 0) : 0, // 가사는 뺀 뒤의 시각으로 옮겨 새긴다 — 빼기 전에 새기면 자리(위·아래)가 앞뒤 따로 매겨져 이음매에서 두 줄이 겹친다(「love」 영어 세로, 2026-12-22)
    sung = l => l.s ?? l.a + .3, mv = (l, d) => ({ ...l, a: +(l.a - d).toFixed(2), b: +(l.b - d).toFixed(2), ...(l.s != null ? { s: l.s - d, e: l.e - d } : {}) }),
    LYK = cut ? LY.filter(l => !cut.some(c => sung(l) >= c.from && sung(l) < c.to)).map(l => { const nx = cut.find(c => c.from > sung(l));   // 빼는 자리 앞 줄은 이음매에서 끝낸다
      return mv({ ...l, b: nx ? Math.min(l.b, nx.from + .4) : l.b }, cut.filter(c => c.to <= sung(l)).reduce((s, c) => s + c.to - c.from, 0)); }) : LY;
  const MAX = +(arg || 179.5) + gone, first = LY[0], last = LY.at(-1), lo = Math.max(0, first.a - 1.2), hi = last.b + .6, spare = MAX - (hi - lo);
  if (spare < 3) { console.error(`가사만 ${(hi - lo).toFixed(1)} s — ${MAX} s 안에 못 넣는다`); process.exit(1); }
  const pre = Math.min(lo, spare * .4), post = Math.min(E.duration - hi, spare - pre), a = +(lo - pre).toFixed(2), b = +(hi + post).toFixed(2);
  portrait({ a, b, label: `${(E.title || E.end).main} · ${(E.title || E.end).sub}`, full: true, cut, lyrics: LYK }, join(OUT, `${C.S.work}-vfull.mp4`));
} else if (what === 'upload-copy') {
  // 유튜브에 올릴 1440p 사본 — 본편과 같은 규칙(rules.json upload-1440: 1080p는 유튜브가 낮은 비트레이트로만 다시 압축). 인스타·스레드는 1080 그대로
  const fs = [single, join(OUT, `${C.S.work}-vfull.mp4`)].filter(existsSync);
  const r = spawnSync('node', [join(ROOT, 'motion/films/upload-copy.mjs'), ...fs], { stdio: 'inherit' }); if (r.status) process.exit(r.status);
} else { console.error('single | loop [분] | short <이름> | shorts | vfull [최대 초] | upload-copy'); process.exit(1); }

// 세로 영상 [S.a, S.b] — 장면 조각(v 렌더) + 두 줄 가사(가운데 아래, 뒤에 부드러운 어둠 띠) + 위 꼬리표 (+ full이면 처음 제목·끝 글자)
function portrait(S, out) {
  fontReady();
  const len = S.b - S.a, ly = S.lyric_y || E.lyric_y_v || (S.full ? 1380 : 1430), segs = segments(S.a, S.b), yb = ly + EV * .84, yt = wraps(EV, MAXV) ? yb - EV * 1.62 * 2 : ly - EV * .78;
  const [inputs, parts, last] = chain(segs, 'v');
  const ass = assHead(1080, 1920, [
    `Style: Lyric,Binson Serif,${LV},&H00E0ECF3,&H00E0ECF3,&H28000000,&H70000000,0,0,0,0,100,100,1,0,1,5,2,5,60,60,0,1`,
    'Style: Tag,Binson Serif,50,&H00DCE6EE,&H00DCE6EE,&H60000000,&H00000000,0,0,0,0,100,100,4,0,1,2.6,0,5,60,60,0,1',
    'Style: Title,Binson Serif,124,&H00E0ECF3,&H00E0ECF3,&H60000000,&H00000000,0,0,0,0,100,100,14,0,1,3.4,0,5,60,60,0,1',
    'Style: Sub,Binson Serif,54,&H00DCE6EE,&H00DCE6EE,&H60000000,&H00000000,0,0,0,0,100,100,4,0,1,2.6,0,5,60,60,0,1']);
  const gap = S.cut ? S.cut.reduce((s, c) => s + c.to - c.from, 0) : 0, vlen = len - gap, LL = S.lyrics || LY;   // vlen = 뺀 뒤 길이(글·페이드는 이 시각으로)
  for (const c of slots(LL)) { if (c.mb <= S.a + .2 || c.show >= S.b - gap) continue;
    ass.push(lyricLine({ ...c, show: Math.max(c.show, S.a), mb: Math.min(c.mb, S.b - gap) }, 540, c.slot ? yb : yt, EV, MAXV, S.a)); }
  ass.push(`Dialogue: 1,${t(.3)},${t(vlen)},Tag,,0,0,0,,{\\fad(900,900)\\blur5\\pos(540,${S.tag_y || 250})}${fit(S.label || E.shorts_label, 50 / K, 960, 4)}`);
  if (S.full) { const ta = LY[0].a - 1.2 - S.a;   // 첫 가사가 흐리게 뜨기 전까지 제목
    const TT = titleFit(E.title?.main || '', 124, 14, 960), TE = titleFit(E.end.main, 124, 14, E.end.max_v || 960);
    if (E.title && ta > 2.5) { ass.push(`Dialogue: 1,${t(.4)},${t(ta)},Title,,0,0,0,,{\\fad(900,700)\\blur6\\pos(540,${820 - TT.dy})}${TT.s}`);
      const U = titleFit(E.title.sub, 54, 4, 960, true); ass.push(`Dialogue: 1,${t(.9)},${t(ta)},Sub,,0,0,0,,{\\fad(900,700)\\blur5\\pos(540,${935 - U.dy})}${U.s}`); }
    const ea = Math.max(LL.at(-1).b - S.a + .3, vlen - 9, E.end.on_card ? E.end.a - S.a - gap : 0);
    if (vlen - ea > 3) { ass.push(`Dialogue: 1,${t(ea)},${t(vlen)},Title,,0,0,0,,{\\fad(1200,900)\\blur6\\pos(540,${820 - TE.dy})}${TE.s}`);
      const U = titleFit(E.end.sub, 54, 4, 960, true); ass.push(`Dialogue: 1,${t(ea + .6)},${t(vlen)},Sub,,0,0,0,,{\\fad(1200,900)\\blur5\\pos(540,${935 - U.dy})}${U.s}`); } }
  writeAss('short.ass', ass);
  const SHADE = ['import sys', 'from PIL import Image', 'y0 = int(sys.argv[2]); im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); px = im.load()',
    'for y in range(1920):', '    d = abs(y - y0) / 300; a = int(115 * max(0, 1 - d * d))', '    for x in range(1080): px[x, y] = (0, 0, 0, a)', 'im.save(sys.argv[1])'].join('\n');
  spawnSync('py', ['-c', SHADE, join(WK, 'short-shade.png'), String(Math.round((yt + yb) / 2 - EV * .4))]);
  const ai = segs.length, si = segs.length + 1;
  const VO = S.full ? (E.end.on_card ? 1.6 : 2.5) : 1.5, VF = `subtitles=short.ass:fontsdir=.,fade=t=in:st=0:d=${S.full ? 1.2 : .5},fade=t=out:st=${(vlen - VO).toFixed(2)}:d=${VO}`;
  const AF = `afade=t=in:st=0:d=${S.full ? 1.5 : .6},afade=t=out:st=${(vlen - (S.full ? 3.5 : 2)).toFixed(2)}:d=${S.full ? 3.5 : 2}`;
  parts.push(`[${last}]setsar=1[b];[b][${si}:v]overlay=0:0,format=yuv420p${S.cut ? '' : ',' + VF}[v]`, `[${ai}:a]${S.cut ? 'anull' : AF}[a]`);   // 뺄 구간이 있으면 글과 페이드는 이은 뒤에
  const whole = S.cut ? join(WK, 'vfull-whole.mkv') : out;
  ff([...inputs, '-ss', String(S.a), '-t', len.toFixed(3), '-i', AUDIO, '-i', 'short-shade.png', '-filter_complex', parts.join(';'), '-map', '[v]', '-map', '[a]', '-t', len.toFixed(3), ...(S.cut ? ['-c:v', 'libx264', '-preset', 'fast', '-crf', '10', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'pcm_s16le', '-ar', '48000'] : ENC), whole]);
  if (S.cut) {   // [from, to] 빼고 잇기 — 그림은 xf초 디졸브, 소리는 같은 길이 크로스페이드(박 자리가 같아 박자가 이어진다)
    const n = S.cut.length, fx = [`[0:v]split=${n + 1}${S.cut.map((_, i) => `[p${i}]`).join('')}[p${n}]`, `[0:a]asplit=${n + 1}${S.cut.map((_, i) => `[q${i}]`).join('')}[q${n}]`];
    let v = 'v0', a = 'a0', at = 0;
    for (let i = 0; i <= n; i++) { const st = i ? S.cut[i - 1].to - S.a : 0, en = i < n ? S.cut[i].from + (S.cut[i].xf ?? .2) - S.a : len;
      fx.push(`[p${i}]trim=${st.toFixed(3)}:${en.toFixed(3)},setpts=PTS-STARTPTS,fps=30,settb=AVTB[v${i}]`, `[q${i}]atrim=${st.toFixed(3)}:${en.toFixed(3)},asetpts=PTS-STARTPTS[a${i}]`); }
    S.cut.forEach((c, i) => { const xf = c.xf ?? .2; at += c.from - (i ? S.cut[i - 1].to : S.a);
      fx.push(`[${v}][v${i + 1}]xfade=transition=fade:duration=${xf}:offset=${at.toFixed(3)}[y${i}]`, `[${a}][a${i + 1}]acrossfade=d=${xf}:c1=qsin:c2=qsin[z${i}]`); v = `y${i}`; a = `z${i}`; });
    fx.push(`[${v}]${VF}[v]`, `[${a}]${AF}[a]`);
    ff(['-i', whole, '-filter_complex', fx.join(';'), '-map', '[v]', '-map', '[a]', ...ENC, out]); rmSync(whole);
    console.log(`  뺀 구간 ${S.cut.map(c => `${c.from}–${c.to}`).join(' · ')} (${gap.toFixed(2)} s) → ${vlen.toFixed(1)}초`); }
  console.log(`→ ${out} (${len.toFixed(1)}초, ${S.a}–${S.b}, 장면 ${segs.length}개)`);
}

