// 악보 한 번에 — 분석 → 채보(+확인 음원) → 멜로디·코드 악보 PDF → 기타 코드 악보 PDF  (song.mjs run <film> score)
//   node motion/films/song/score/make.mjs <film>[:<곡>]          (도구가 없으면 먼저 setup)
//   node motion/films/song/score/make.mjs setup                  → motion/out/score-tools/ 에 파이썬(librosa·music21·soundfile·pymupdf)과 verovio
// 분석(analyze.py)은 느려서(3분쯤) 목소리·반주 파일이 바뀌었을 때만 다시 한다. 고친 곳(score/fixes.json)만 바뀌면 채보부터.
import { existsSync, statSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { song, J, OUT, ROOT } from '../lib.mjs';

const TOOLS = join(OUT, 'score-tools'), PY = join(TOOLS, 'venv', 'Scripts', 'python.exe'), VRV = join(TOOLS, 'node_modules', 'verovio');
const run = (cmd, args, env = {}) => { console.log('$', cmd, args.join(' ')); const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env } }); if (r.status) process.exit(r.status); };
const arg = process.argv[2];

if (arg === 'setup') {
  mkdirSync(TOOLS, { recursive: true });
  if (!existsSync(PY)) run('py', ['-m', 'venv', join(TOOLS, 'venv')]);
  run(PY, ['-m', 'pip', 'install', '-q', 'librosa', 'music21', 'soundfile', 'pymupdf']);
  if (!existsSync(VRV)) { writeFileSync(join(TOOLS, 'package.json'), '{"private":true}'); spawnSync('npm', ['i', 'verovio'], { cwd: TOOLS, stdio: 'inherit', shell: true }); }
  console.log('준비 끝 —', TOOLS); process.exit(0);
}
if (!existsSync(PY) || !existsSync(VRV)) { console.error('악보 도구 없음 — node motion/films/song/score/make.mjs setup'); process.exit(1); }
const C = song(arg), D = C.dir, S = join(D, 'score'), T = J(C.path('theme-song.json'));
if (!T?.bpm || !T?.key || !T?.sections) { console.error('theme-song.json bpm·key·sections 먼저(master 단계)'); process.exit(1); }
mkdirSync(S, { recursive: true });
const require_pdfs = () => readdirSync(S).filter(f => f.endsWith('.pdf')).map(f => join(S, f));
const mt = f => existsSync(f) ? statSync(f).mtimeMs : 0;
// 머리·바닥 글: 처음 한 번 만들고, 그 뒤엔 손으로 고친 것을 그대로 둔다(이용 범위 글은 관리자가 정한다 — song.json score.licence가 있으면 그것)
const SJ = join(S, 'sheet.json');
if (!existsSync(SJ)) writeFileSync(SJ, JSON.stringify({ _about: '악보 머리·바닥 글(render.mjs·chords.mjs). licence는 관리자가 정한다 — 정하기 전에는 [초안]',
  subtitle: `「${C.S.film_title}」 주제곡 · 원곡 조 ${T.key.replace(' major', '').replace(' minor', 'm')} · ♩=${Math.round(T.bpm)} · 초안(반주자 확인 전)`,
  credit: '작사 한눈에 보는 성경 이야기 · 곡 Suno(AI) · 채보 초안',
  licence: C.S.score?.licence || '[초안] 교회·예배·모임에서 자유롭게 복사하고 연주하셔도 됩니다(판매 금지). 가사 속 성경 인용은 개역개정 © 대한성서공회.',
  source: `one-scroll-bible.com · 유튜브 「${C.S.title}」 — 원곡과 함께 들으며 연습하세요` }, null, 1) + '\n');

const npz = join(S, 'analysis.npz'), audio = join(D, 'audio');
const audioNewest = Math.max(...['stem-vocals.mp3', 'stem-instrumental.mp3', 'stem-drums.mp3', 'stem-bass.mp3'].map(f => mt(join(audio, f))));
if (mt(npz) < Math.max(audioNewest, mt(C.path('theme-song.json')))) run(PY, ['motion/films/song/score/analyze.py', D]);
run(PY, ['motion/films/song/score/transcribe.py', D, '--check']);
const key = T.key.replace(' major', '').replace(' minor', 'm');
run('node', ['motion/films/song/score/render.mjs', D, join(S, 'melody.musicxml'), `멜로디·코드 악보 (원조 ${key})`], { VEROVIO_DIR: VRV });
run('node', ['motion/films/song/score/chords.mjs', D, 'auto']);
// PDF 검사: 악보가 바닥 글·머리 글에 닿거나, 글자가 포개지거나, 깨지는 글꼴(Type3)이 있으면 멈춘다
run(PY, ['motion/films/song/score/check.py', ...require_pdfs()]);
console.log(`\n다음: 반주자(사람)가 ${join(S, 'check.mp3')}를 들으며 PDF를 확인 → 고칠 곳은 score/fixes.json → 다시 make.mjs → song.mjs approve ${arg} score "반주자: …"`);
