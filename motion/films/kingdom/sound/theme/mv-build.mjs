// 「빈손」 노래 영상 조립 (관리자 #216·#217, 2026-12-09): mv-edit.json(장면) + mv-lyrics.json(가사 줄 시각) + 노래 → mp4
//   node motion/films/kingdom/sound/theme/mv-build.mjs [--loop <분>] [--out <파일>]
//     기본  → motion/out/binson-mv.mp4 (가로 1920×1080, 노래 한 번)
//     --loop 60 → motion/out/binson-mv-60min.mp4 — 한 번짜리를 다시 인코딩 없이 이어 붙여 60분 넘게(곡 수 = ceil)
// 화면: motion/out/binson-mv/rNN.mp4 (RENDER_QUERY=clean=1, 페이지 복사본 mvclean.html — film.html로 뽑으면 film-h.mp4를 덮어씀.
//   다시 뽑을 때: cp films/kingdom/film.html films/kingdom/mvclean.html → render.mjs h --page films/kingdom/mvclean.html --from A --to B → 쓰고 지움)
// 가사 자막은 본편 자막 모양(lib-film.js F.sub: Noto Serif KR 600, 56 px, #f3ece0, 검은 그림자, 아래에서 104 px)을 ASS로 흉내 낸다.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const HERE = import.meta.dirname, ROOT = resolve(HERE, '../../../../..'), OUT = join(ROOT, 'motion/out');
const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i < 0 ? null : a[i + 1]; };
const E = JSON.parse(readFileSync(join(HERE, 'mv-edit.json'), 'utf8'));
const LY = JSON.parse(readFileSync(join(HERE, 'mv-lyrics.json'), 'utf8'));
const ff = (args, cwd) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { cwd, encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status) { console.error(r.stderr); process.exit(1); } };
const single = join(OUT, 'binson-mv.mp4');

if (opt('--loop')) {
  const min = +opt('--loop'), n = Math.ceil(min * 60 / E.duration), out = opt('--out') || join(OUT, `binson-mv-${min}min.mp4`);
  if (!existsSync(single)) { console.error('먼저 한 번짜리를 만든다: node mv-build.mjs'); process.exit(1); }
  // 한 번짜리(CRF 18, 약 9 Mbps)를 그대로 이으면 60분 = 4 GB(브라우저 올리기에 무겁다) → CRF 24로 한 번 다시 인코딩한 것을 잇는다
  const lite = join(OUT, 'binson-mv-lite.mp4');
  ff(['-i', single, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-g', '60', '-bf', '0', '-c:a', 'copy', lite]);
  const list = join(OUT, 'binson-loop.txt'); writeFileSync(list, Array(n).fill(`file '${lite.replace(/\\/g, '/')}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out]); rmSync(list); rmSync(lite);
  console.log(`→ ${out} (${n}곡, ${(n * E.duration / 60).toFixed(1)}분)`); process.exit(0);
}

const W = join(OUT, 'binson-mv'), X = E.xfade, S = E.shots;
const t = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
const fontReady = () => { rmSync(join(W, 'NotoSerifKR.ttf'), { force: true }); copyFileSync(join(OUT, 'fonts/BinsonSerif-600.ttf'), join(W, 'BinsonSerif-600.ttf')); };

// --short <이름> → 세로 Shorts(1080×1920): mv-edit.json shorts[이름] = { render(세로 클린 렌더), render_a(그 렌더가 시작하는 노래 시각), a, b, label }
//   노래 a–b 구간 그대로(한 컷), 가사는 Shorts 화면 아래 UI를 피해 가운데 아래, 위에 작은 꼬리표 한 줄(곡 이름)
if (opt('--short')) {
  const name = opt('--short'), C = E.shorts?.[name]; if (!C) { console.error(`mv-edit.json shorts.${name} 없음`); process.exit(1); }
  const len = C.b - C.a, out = opt('--out') || join(OUT, `binson-short-${name}.mp4`); fontReady();
  const ass = [`[Script Info]`, `ScriptType: v4.00+`, `PlayResX: 1080`, `PlayResY: 1920`, `WrapStyle: 2`, ``,
    `[V4+ Styles]`, `Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding`,
    `Style: Lyric,Binson Serif,80,&H00E0ECF3,&H00E0ECF3,&H28000000,&H70000000,0,0,0,0,100,100,1,0,1,5,2,5,60,60,0,1`,
    `Style: Tag,Binson Serif,50,&H00DCE6EE,&H00DCE6EE,&H60000000,&H00000000,0,0,0,0,100,100,4,0,1,2.6,0,5,60,60,0,1`, ``,
    `[Events]`, `Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`];
  for (const l of LY) { if (l.a < C.a - .05 || l.a >= C.b) continue;
    ass.push(`Dialogue: 0,${t(l.a - C.a)},${t(Math.min(l.b, C.b) - C.a)},Lyric,,0,0,0,,{\\fad(350,350)\\blur7\\pos(540,${C.lyric_y || 1240})}${l.text}`); }
  ass.push(`Dialogue: 1,${t(.3)},${t(len)},Tag,,0,0,0,,{\\fad(900,900)\\blur5\\pos(540,${C.tag_y || 250})}${C.label}`);
  writeFileSync(join(W, 'short.ass'), '﻿' + ass.join('\r\n') + '\r\n');
  // 가사 뒤 부드러운 어둠 띠 (밝은 모래·하늘 위에서도 읽히게): 가사 줄 ±260 px, 가운데 최대 45%
  const SHADE = ['import sys', 'from PIL import Image', 'y0 = int(sys.argv[2]); im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); px = im.load()',
    'for y in range(1920):', '    d = abs(y - y0) / 260; a = int(115 * max(0, 1 - d * d))', '    for x in range(1080): px[x, y] = (0, 0, 0, a)', 'im.save(sys.argv[1])'].join('\n');
  spawnSync('py', ['-c', SHADE, join(W, 'short-shade.png'), String(C.lyric_y || 1240)]);
  ff(['-ss', String(C.a - (C.render_a ?? C.a)), '-i', `${C.render}.mp4`, '-ss', String(C.a), '-t', len.toFixed(3), '-i', join(ROOT, E.song), '-i', 'short-shade.png', '-filter_complex',
    `[0:v]fps=30,setsar=1,trim=duration=${len.toFixed(3)}[b];[b][2:v]overlay=0:0,format=yuv420p,subtitles=short.ass:fontsdir=.,fade=t=in:st=0:d=0.5,fade=t=out:st=${(len - 1.5).toFixed(2)}:d=1.5[v];` +
    `[1:a]afade=t=in:st=0:d=0.6,afade=t=out:st=${(len - 2).toFixed(2)}:d=2[a]`, '-map', '[v]', '-map', '[a]', '-t', len.toFixed(3),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-g', '60', '-bf', '0', '-r', '30',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', out], W);
  console.log('→', out, `(${len.toFixed(1)}초)`); process.exit(0);
}
// 가변 글꼴(NotoSerifKR.ttf)은 libass가 기본 인스턴스 ExtraLight로 읽는다 → 본편 자막 굵기 600으로 고정한 사본(motion/out/fonts/BinsonSerif-600.ttf, fontTools instancer)
const PYFONT = [
  'from fontTools.ttLib import TTFont', 'from fontTools.varLib import instancer', 'import sys',
  "s = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 600})",
  "for n in s['name'].names:",
  "    if n.nameID in (1, 4, 16): n.string = 'Binson Serif'",
  "    if n.nameID == 6: n.string = 'BinsonSerif-SemiBold'",
  "    if n.nameID in (2, 17): n.string = 'Regular'",
  's.save(sys.argv[2])'].join('\n');
if (!existsSync(join(OUT, 'fonts/BinsonSerif-600.ttf'))) spawnSync('py', ['-c', PYFONT, join(OUT, 'fonts/NotoSerifKR.ttf'), join(OUT, 'fonts/BinsonSerif-600.ttf')]);
fontReady();
// 1. 장면마다 입력 하나: 렌더 구간에서 [본편 시작, + 길이(+ 디졸브)]
const inputs = [], parts = [];
S.forEach(([s0, s1, src], i) => {
  const len = s1 - s0 + (i < S.length - 1 ? X : 0);
  const r = E.renders.find(([, f, t]) => src >= f - .01 && src + len <= t + .05);
  if (!r) { console.error(`장면 ${i} (본편 ${src}–${(src + len).toFixed(1)})을 담은 렌더가 없다`); process.exit(1); }
  inputs.push('-ss', (src - r[1]).toFixed(3), '-t', len.toFixed(3), '-i', `${r[0]}.mp4`);
  parts.push(`[${i}:v]fps=30,format=yuv420p,setsar=1,settb=AVTB,setpts=PTS-STARTPTS[s${i}]`);
});
// 2. 디졸브 이음 — 이음 k는 노래 시각 S[k][0]에서 시작(그 앞 장면이 X초 더 이어짐)
let last = 's0';
for (let k = 1; k < S.length; k++) { const o = `x${k}`; parts.push(`[${last}][s${k}]xfade=transition=fade:duration=${X}:offset=${S[k][0].toFixed(3)}[${o}]`); last = o; }
// 3. 가사·제목 (ASS)
const ass = [`[Script Info]`, `ScriptType: v4.00+`, `PlayResX: 1920`, `PlayResY: 1080`, `WrapStyle: 2`, ``,
  `[V4+ Styles]`, `Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding`,
  `Style: Lyric,Binson Serif,58,&H00E0ECF3,&H00E0ECF3,&H50000000,&H00000000,0,0,0,0,100,100,1,0,1,3.2,0,2,80,80,86,1`,
  `Style: Title,Binson Serif,140,&H00E0ECF3,&H00E0ECF3,&H60000000,&H00000000,0,0,0,0,100,100,14,0,1,3,0,5,80,80,0,1`,
  `Style: Sub,Binson Serif,46,&H00DCE6EE,&H00DCE6EE,&H60000000,&H00000000,0,0,0,0,100,100,4,0,1,2.4,0,5,80,80,0,1`, ``,
  `[Events]`, `Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`];
for (const l of LY) ass.push(`Dialogue: 0,${t(l.a)},${t(l.b)},Lyric,,0,0,0,,{\\fad(350,350)\\blur7}${l.text}`);
for (const c of [E.title, E.end]) { const y = c.y || 500;
  ass.push(`Dialogue: 1,${t(c.a)},${t(c.b)},Title,,0,0,0,,{\\fad(1200,1200)\\blur6\\pos(960,${y})}${c.main}`);
  ass.push(`Dialogue: 1,${t(c.a + .6)},${t(c.b)},Sub,,0,0,0,,{\\fad(1200,1200)\\blur5\\pos(960,${y + 112})}${c.sub}`);
}
writeFileSync(join(W, 'lyrics.ass'), '﻿' + ass.join('\r\n') + '\r\n');
parts.push(`[${last}]subtitles=lyrics.ass:fontsdir=.,fade=t=in:st=0:d=1.2,fade=t=out:st=${(E.duration - 1.8).toFixed(2)}:d=1.8[v]`);
const song = join(ROOT, E.song);
ff([...inputs, '-i', song, '-filter_complex', parts.join(';'), '-map', '[v]', '-map', `${S.length}:a`, '-t', String(E.duration),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-g', '60', '-bf', '0', '-r', '30',
  '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', single], W);
console.log('→', single);
