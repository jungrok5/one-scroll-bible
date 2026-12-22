#!/usr/bin/env node
// 같은 곡의 다른 판(기타 버전 등)으로 노래 영상 — 원곡 영상의 장면·가사를 그 판의 시각으로 옮긴다 (관리자 2026-12-16 「영상으로 만들어서 빈손 기타 버전으로 등록하자」)
//   node motion/films/song/version.mjs <곡> <판> <음원> <그 판 Suno 정렬.json> [배율] [부제]
//     음원 = 그 판 소리(theme 폴더 기준 경로), 정렬 = Suno audio-lyrics-alignment 결과(빠르기를 바꿨으면 원래 판의 것 + 배율 = 새 bpm/원래 bpm)
//   → theme/versions/<판>/ version.json · lyrics-alignment.json(배율 적용) · mv-lyrics.json · mv-edit.json
//   그다음 build.mjs <곡>@<판> single | loop | shorts — 렌더(화면 재료)는 원곡 것을 그대로 쓰고 나오는 파일만 <work>-<판>.mp4
// 시각 옮기기: 두 판의 가사 줄 시작·끝을 짝지어 조각별 직선으로 잇는다(줄 사이 장면 경계·쇼츠 구간도 같이). 전주·후주는 길이 비율대로.
//   끝 글자는 곡 끝에서 원곡과 같은 거리에. 장면이 길어져 렌더를 넘으면 그 장면의 본편 시작을 앞당긴다(알려 줌).
// 새로 그리는 뮤비(love/mv): versions/<판>/clock.json이 있으면 장면을 옮겨 붙이지 않고, 그 시계로 다시 렌더한 그림 한 덩어리(work)를 쓴다 — 편집표는 장면 하나, 끝 글자·세로 뺄 구간은 clock.json end·vfull_cut.
// 다른 언어로 부르는 판(tasks/sung.md): --lang=<code> --title="…" [--end-sub="…"] [--label="…"] — 가사 글자가 달라 줄 순서(index)로 짝짓는다(줄 수가 같아야 한다).
//   title = 화면 제목·끝 글자(원곡은 song.json title), end-sub = 끝 글자 아랫줄, label = 쇼츠 위 꼬리표. version.json에 남아 build.mjs가 쓴다.
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { song, J, W, ROOT, alignLines, lineTimes } from './lib.mjs';
import '../love/mv/clock.js';

const FL = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=')]; }));
const [ref, ver, audio, alignFile, ratioArg = '1', sub] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!ref || !ver || !audio || !alignFile) { console.error('사용: version.mjs <곡> <판> <음원> <정렬.json> [배율] [부제]'); process.exit(2); }
const C = song(ref), E = C.edit, ratio = +ratioArg, vd = C.path(join('versions', ver)); mkdirSync(vd, { recursive: true });
const AUD = existsSync(C.path(audio)) ? C.path(audio) : audio;
if (!existsSync(AUD)) { console.error('음원 없음:', AUD); process.exit(1); }
// --end=<초>: 그 판 끝이 원곡보다 길어 마지막 장면이 렌더를 넘을 때, 소리가 이미 사라진 꼬리를 자른다(영어판 207.2 s, 206 s부터 -75 dB → --end=206.6)
const dur = Math.min(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', AUD]).toString().trim(), +(FL.end || Infinity));
const A0 = J(existsSync(C.path(alignFile)) ? C.path(alignFile) : alignFile);
const A = { ...A0, words: A0.words.map(w => ({ ...w, start_s: +(w.start_s / ratio).toFixed(3), end_s: +(w.end_s / ratio).toFixed(3) })) };
W(join(vd, 'lyrics-alignment.json'), A);

const TS = J(C.path('theme-song.json')), LEAD = C.S.mv?.lyric_lead_s ?? +(60 / (TS?.bpm || C.S.bpm || 70)).toFixed(2);
const orig = alignLines(J(C.path('lyrics-alignment.json'))), mine = alignLines(A);
const key = s => s.replace(/\s/g, '');
if (FL.lang ? orig.length !== mine.length : (orig.length !== mine.length || orig.some((l, i) => key(l.text) !== key(mine[i].text)))) {
  console.error(FL.lang ? `줄 수가 다르다(원곡 ${orig.length} · ${FL.lang} ${mine.length}) — 부를 가사를 원곡 줄과 하나씩 맞춘다(tasks/sung.md 1):` : '두 판의 가사 줄이 다르다 — 줄마다 짝을 못 짓는다:'); orig.forEach((l, i) => console.error(i, l.text, '|', mine[i]?.text)); process.exit(1); }
// 원곡 시각 → 이 판 시각
const P = []; orig.forEach((l, i) => { P.push([l.start, mine[i].start], [l.end, Math.max(mine[i].end, mine[i].start + .05)]); });
// 다른 언어: 줄 끝이 다음 줄 시작을 넘거나 순서가 꼬이면 직선 잇기가 거꾸로 간다 → 단조롭게
for (let k = 1; k < P.length; k++) if (P[k][1] <= P[k - 1][1]) P[k][1] = P[k - 1][1] + .02;
P.sort((p, q) => p[0] - q[0]);
const warp = t => { if (t <= P[0][0]) return t * P[0][1] / P[0][0];   // 전주: 0 → 0, 첫 줄 → 첫 줄 비율대로
  if (t >= P.at(-1)[0]) return Math.min(dur, P.at(-1)[1] + (t - P.at(-1)[0]) * (dur - P.at(-1)[1]) / (E.duration - P.at(-1)[0]));   // 후주: 끝 줄 → 곡 끝 비율대로
  const k = P.findIndex(p => p[0] >= t), [a0, a1] = P[k - 1], [b0, b1] = P[k]; return b0 === a0 ? a1 : a1 + (t - a0) * (b1 - a1) / (b0 - a0); };
const r2 = x => +x.toFixed(2);

const CK = J(join(vd, 'clock.json')), ckAt = CK && SongClock(CK.pts).toNew;
const timing = lineTimes(mine, LEAD);
if (FL.lang) for (const l of timing) l.text = l.text.replace(/"([^"]*)"/g, '“$1”');   // 화면 글자는 둥근 따옴표
W(join(vd, 'mv-lyrics.json'), timing);
const notes = [];
const shots = CK ? [[0, r2(dur), 0, `${ver} 판 시계로 다시 렌더한 그림 전체(clock.json)`]] : E.shots.map(([s0, s1, src, memo], i) => { const a = i ? warp(s0) : 0, b = i === E.shots.length - 1 ? dur : warp(s1);
  let s = src; const len = b - a + (i < E.shots.length - 1 ? E.xfade : 0), r = E.renders.find(([, f, to]) => src >= f - .01 && src < to);
  if (r && s + len > r[2] + .05) { s = Math.max(r[1], r[2] - len); notes.push(`장면 ${i} (${memo.split(' — ')[0]}) 길어져 본편 시작 ${src} → ${r2(s)}`);
    if (s + len > r[2] + .05) notes.push(`! 장면 ${i} 렌더 ${r[0]}로도 모자람 (${r2(len)} s 필요, ${r2(r[2] - r[1])} s 있음)`); }
  return [r2(a), r2(b), r2(s), memo]; });
const endOff = E.duration - E.end.a;
const edit = { _about: `「${C.S.title}」 ${ver} 판 — 원곡 편집표(theme/mv-edit.json)를 이 판 시각으로 옮긴 것. song/version.mjs가 만든다, 손대지 말 것(원곡 편집표를 고치고 다시 돌린다).`,
  duration: r2(dur), xfade: E.xfade, renders: CK ? [[CK.work, 0, r2(dur)]] : E.renders, shots,
  title: E.title && { ...E.title, a: r2(warp(E.title.a)), b: r2(warp(E.title.b)), sub: sub || E.title.sub, ...(FL.title ? { main: FL.title } : {}) },   // null = 처음 제목 없음(love)
  end: { ...E.end, _said: undefined, a: r2(CK ? ckAt(E.end.a) : dur - endOff), b: r2(dur), ...(FL.title ? { main: FL.title } : {}), ...(FL['end-sub'] ? { sub: FL['end-sub'] } : {}), ...(CK?.end?.max_v ? { max_v: CK.end.max_v } : {}), ...(CK?.end?.on_card ? { on_card: true } : {}) },
  shorts: Object.fromEntries(Object.entries(E.shorts || {}).map(([k, s]) => [k, { ...s, a: r2(warp(s.a)), b: r2(Math.min(dur, warp(s.b))) }])),
  shorts_label: FL.label || E.shorts_label, ...(E.lyric_y_v ? { lyric_y_v: E.lyric_y_v } : {}), ...(CK?.lyric || {}), ...(CK?.vfull_cut ? { vfull: { cut: CK.vfull_cut } } : {}) };
W(join(vd, 'mv-edit.json'), edit);
W(join(vd, 'version.json'), { name: ver, audio: AUD.replace(ROOT + '\\', '').replace(ROOT + '/', '').replace(/\\/g, '/'), align: alignFile, ratio, duration: r2(dur), ...(FL.end ? { end_cut: +FL.end } : {}), sub: edit.title?.sub || edit.end.sub, ...(FL.lang ? { lang: FL.lang, title: FL.title, end_sub: edit.end.sub, label: edit.shorts_label } : {}), made: new Date().toISOString().slice(0, 10) });
console.log(JSON.stringify({ version: ver, duration: r2(dur), lines: timing.length, shots: shots.length, title: edit.title && [edit.title.a, edit.title.b], end: [edit.end.a, edit.end.b], notes }, null, 1));
