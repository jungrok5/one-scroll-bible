// 주제곡 영상 조립 — mv-edit.json(장면) + mv-lyrics.json(가사 줄 시각) + 노래 → mp4  (관리자 #216·#217, 2026-12-09; 공정으로 2026-12-10)
//   node motion/films/song/build.mjs <film> single          → motion/out/<work>.mp4 (가로 1920×1080, 노래 한 번, 가사 자막 새김)
//   node motion/films/song/build.mjs <film> loop [분]       → motion/out/<work>-<분>min.mp4 (한 번짜리를 CRF 24로 다시 인코딩해 이음, 곡 수 = ceil)
//   node motion/films/song/build.mjs <film> short <이름>    → motion/out/<work>-short-<이름>.mp4 (세로 1080×1920, mv-edit.json shorts[이름])
//   node motion/films/song/build.mjs <film> shorts          → shorts 모두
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
// 가사 크기: 본편 글자 배율과 같게(「kingdom」 #255 — 가로 ×1.15 · 세로 ×1.10, 관리자 2026-12-15 「주제곡 영상 가사 텍스트도 키워 줘」).
// 기준(×1)은 「빈손」 첫 판: 가로 58 · 세로 80. song.json mv.lyric_scale {h, v}로 바꾼다.
const LS = { h: 1.15, v: 1.10, ...(C.S.mv?.lyric_scale || {}) }, LH = Math.round(58 * LS.h), LV = Math.round(80 * LS.v);
// 줄이 화면 폭(여백 뺀)보다 길면 가운데 가까운 띄어쓰기에서 두 줄로 — 한글 한 자 ≈ 0.95em, 그 밖 ≈ 0.55em, 띄어쓰기 ≈ 0.3em
const width = (txt, px) => [...txt].reduce((w, c) => w + px * (c === ' ' ? .3 : /[\u3131-\uD79D]/.test(c) ? .95 : .55), 0);
const fit = (txt, px, maxW) => { if (width(txt, px) <= maxW) return txt;
  const sp = [...txt.matchAll(/ /g)].map(m => m.index); if (!sp.length) return txt;
  const mid = txt.length / 2, k = sp.reduce((p, q) => Math.abs(q - mid) < Math.abs(p - mid) ? q : p); return txt.slice(0, k) + '\\N' + txt.slice(k + 1); };
// 미리 보기: 줄은 한 박 먼저 나타나는데(lyrics.mjs), 앞 줄을 아직 부르고 있으면 그동안은 아래에 작고 흐리게 — 앞 줄이 끝나면 제자리로
const cues = L => { const out = []; let prevE = -1, prevMainA = -1;
  L.forEach((l, i) => { const s = l.s ?? l.a + .3, e = l.e ?? Math.max(s + .5, l.b - 1.4), nx = L[i + 1];
    const ma = Math.max(l.a, Math.min(prevE + .12, s - .15)), nextMa = nx ? Math.max(nx.a, Math.min(e + .12, (nx.s ?? nx.a + .3) - .15)) : null;   // 앞 줄 끝을 기다리되 이 줄 첫 음보다 늦지 않게
    const mb = nx && (nx.s ?? nx.a + .3) - e <= 2.5 ? Math.max(nextMa, ma + .3) : Math.max(l.b, ma + .3);
    out.push({ text: l.text, ma, mb, pa: ma - l.a > .15 ? l.a : null }); prevE = e; });
  return out; };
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

if (what === 'single') {
  fontReady();
  const segs = E.shots.map(([s0, s1, src]) => ({ s0, s1, src }));
  const [inputs, parts, last] = chain(segs, 'h');
  const ass = assHead(1920, 1080, [
    `Style: Lyric,Binson Serif,${LH},&H00E0ECF3,&H00E0ECF3,&H50000000,&H00000000,0,0,0,0,100,100,1,0,1,3.4,0,2,80,80,${Math.round(LH * 1.9)},1`,
    `Style: Next,Binson Serif,${Math.round(LH * .78)},&H60E0ECF3,&H60E0ECF3,&H70000000,&H00000000,0,0,0,0,100,100,1,0,1,2.6,0,2,80,80,${Math.round(LH * .7)},1`,
    'Style: Title,Binson Serif,140,&H00E0ECF3,&H00E0ECF3,&H60000000,&H00000000,0,0,0,0,100,100,14,0,1,3,0,5,80,80,0,1',
    'Style: Sub,Binson Serif,46,&H00DCE6EE,&H00DCE6EE,&H60000000,&H00000000,0,0,0,0,100,100,4,0,1,2.4,0,5,80,80,0,1']);
  for (const c of cues(LY)) {
    if (c.pa != null) ass.push(`Dialogue: 0,${t(c.pa)},${t(c.ma)},Next,,0,0,0,,{\\fad(300,120)\\blur5}${fit(c.text, LH * .78, 1760)}`);
    ass.push(`Dialogue: 0,${t(c.ma)},${t(c.mb)},Lyric,,0,0,0,,{\\fad(${c.pa != null ? 120 : 350},350)\\blur7}${fit(c.text, LH, 1760)}`); }
  for (const c of [E.title, E.end]) { const y = c.y || 500;
    ass.push(`Dialogue: 1,${t(c.a)},${t(c.b)},Title,,0,0,0,,{\\fad(1200,1200)\\blur6\\pos(960,${y})}${c.main}`);
    ass.push(`Dialogue: 1,${t(c.a + .6)},${t(c.b)},Sub,,0,0,0,,{\\fad(1200,1200)\\blur5\\pos(960,${y + 112})}${c.sub}`); }
  writeAss('lyrics.ass', ass);
  parts.push(`[${last}]subtitles=lyrics.ass:fontsdir=.,fade=t=in:st=0:d=1.2,fade=t=out:st=${(E.duration - 1.8).toFixed(2)}:d=1.8[v]`);
  ff([...inputs, '-i', AUDIO, '-filter_complex', parts.join(';'), '-map', '[v]', '-map', `${segs.length}:a`, '-t', String(E.duration), ...ENC, single]);
  console.log('→', single);
} else if (what === 'loop') {
  const min = +(arg || C.S.loop_minutes || 60), n = Math.ceil(min * 60 / E.duration), out = join(OUT, `${C.S.work}-${min}min.mp4`);
  if (!existsSync(single)) { console.error(`먼저 한 번짜리: build.mjs ${film} single`); process.exit(1); }
  // 한 번짜리(CRF 18, 약 9 Mbps)를 그대로 이으면 60분 = 4 GB(브라우저 올리기에 무겁다) → CRF 24로 한 번 다시 인코딩한 것을 잇는다(약 1.4 GB)
  const lite = join(OUT, `${C.S.work}-lite.mp4`);
  ff(['-i', single, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-g', '60', '-bf', '0', '-c:a', 'copy', lite]);
  const list = join(OUT, `${C.S.work}-loop.txt`); writeFileSync(list, Array(n).fill(`file '${lite.replace(/\\/g, '/')}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out]); rmSync(list); rmSync(lite);
  console.log(`→ ${out} (${n}곡, ${(n * E.duration / 60).toFixed(1)}분)`);
} else if (what === 'short' || what === 'shorts') {
  const names = what === 'shorts' ? Object.keys(E.shorts || {}) : [arg];
  for (const name of names) {
    const S = E.shorts?.[name]; if (!S) { console.error(`mv-edit.json shorts.${name} 없음`); process.exit(1); }
    fontReady();
    const len = S.b - S.a, out = join(OUT, `${C.S.work}-short-${name}.mp4`), ly = S.lyric_y || 1430, segs = segments(S.a, S.b);
    const [inputs, parts, last] = chain(segs, 'v');
    const ass = assHead(1080, 1920, [
      `Style: Lyric,Binson Serif,${LV},&H00E0ECF3,&H00E0ECF3,&H28000000,&H70000000,0,0,0,0,100,100,1,0,1,5,2,5,60,60,0,1`,
      `Style: Next,Binson Serif,${Math.round(LV * .78)},&H60E0ECF3,&H60E0ECF3,&H40000000,&H70000000,0,0,0,0,100,100,1,0,1,4,2,5,60,60,0,1`,
      'Style: Tag,Binson Serif,50,&H00DCE6EE,&H00DCE6EE,&H60000000,&H00000000,0,0,0,0,100,100,4,0,1,2.6,0,5,60,60,0,1']);
    for (const c of cues(LY)) { if (c.ma < S.a - .05 || c.ma >= S.b) continue;
      const two = fit(c.text, LV, 940).includes('\\N'), y = two ? ly - LV * .55 : ly;
      if (c.pa != null && c.pa >= S.a) ass.push(`Dialogue: 0,${t(c.pa - S.a)},${t(c.ma - S.a)},Next,,0,0,0,,{\\fad(300,120)\\blur5\\pos(540,${Math.round(ly + LV * 1.35)})}${fit(c.text, LV * .78, 940)}`);
      ass.push(`Dialogue: 0,${t(c.ma - S.a)},${t(Math.min(c.mb, S.b) - S.a)},Lyric,,0,0,0,,{\\fad(${c.pa != null ? 120 : 350},350)\\blur7\\pos(540,${Math.round(y)})}${fit(c.text, LV, 940)}`); }
    ass.push(`Dialogue: 1,${t(.3)},${t(len)},Tag,,0,0,0,,{\\fad(900,900)\\blur5\\pos(540,${S.tag_y || 250})}${S.label || E.shorts_label}`);
    writeAss('short.ass', ass);
    const SHADE = ['import sys', 'from PIL import Image', 'y0 = int(sys.argv[2]); im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); px = im.load()',
      'for y in range(1920):', '    d = abs(y - y0) / 260; a = int(115 * max(0, 1 - d * d))', '    for x in range(1080): px[x, y] = (0, 0, 0, a)', 'im.save(sys.argv[1])'].join('\n');
    spawnSync('py', ['-c', SHADE, join(WK, 'short-shade.png'), String(ly)]);
    const ai = segs.length, si = segs.length + 1;
    parts.push(`[${last}]setsar=1[b];[b][${si}:v]overlay=0:0,format=yuv420p,subtitles=short.ass:fontsdir=.,fade=t=in:st=0:d=0.5,fade=t=out:st=${(len - 1.5).toFixed(2)}:d=1.5[v]`,
      `[${ai}:a]afade=t=in:st=0:d=0.6,afade=t=out:st=${(len - 2).toFixed(2)}:d=2[a]`);
    ff([...inputs, '-ss', String(S.a), '-t', len.toFixed(3), '-i', AUDIO, '-i', 'short-shade.png', '-filter_complex', parts.join(';'), '-map', '[v]', '-map', '[a]', '-t', len.toFixed(3), ...ENC, out]);
    console.log(`→ ${out} (${len.toFixed(1)}초, 장면 ${segs.length}개)`);
  }
} else { console.error('single | loop [분] | short <이름> | shorts'); process.exit(1); }
