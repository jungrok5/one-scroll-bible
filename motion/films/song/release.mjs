// 음원 유통(튠코어 → 스포티파이·애플뮤직·유튜브 뮤직 …)에 올릴 묶음 — 관리자 2026-12-17 「우리가 먼저 등록하자 튠코어」 (tasks/release.md)
//   node motion/films/song/release.mjs <film>[:<곡>]   → motion/out/release/<slug>/ : 음원 WAV(44.1kHz·16비트) · 표지 3000 · 가사 · 입력할 것(release.md)
// 설정: song.json release{distributor, artist, content_id, cover, date, songwriter} · 표지 = thumbs.json sq(py thumbs.py) · 원곡 WAV = Suno 정식 다운로드(motion/out/<film>/theme/song.wav)
// 발매일은 금요일(세계 공통 신곡 요일), 한국 시각 일요일 금지. Content ID는 늘 끈다(부르기·틀기·커버 자유와 부딪힘).
import { existsSync, mkdirSync, copyFileSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, OUT, J, song, lyricBlocks } from './lib.mjs';

const C = song(process.argv[2]), S = C.S, R = S.release, T = J(C.path('theme-song.json')) || {}, SH = J(C.path('score/sheet.json')) || {};
if (!R) { console.error('song.json release 없음 — tasks/release.md'); process.exit(1); }
const slug = S.page?.slug || C.key, DIR = join(OUT, 'release', slug); mkdirSync(DIR, { recursive: true });
const problems = [];

// 원곡 WAV — 이 작업 폴더의 motion/out, 없으면 본 저장소(작업 트리 목록 첫 줄)의 motion/out
const rel = join(C.film, C.key, 'song.wav');
const mains = execFileSync('git', ['-C', ROOT, 'worktree', 'list', '--porcelain']).toString().split('\n').filter(l => l.startsWith('worktree ')).map(l => l.slice(9));
const wav = [join(OUT, rel), ...mains.map(m => join(m, 'motion', 'out', rel))].find(existsSync);
const master = join(DIR, `${slug}-master.wav`);
if (!wav) problems.push(`원곡 WAV 없음(${rel}) — Suno 공식 다운로드로(관리자 OK 후)`);
else execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', 'aresample=44100:resampler=soxr:dither_method=triangular', '-c:a', 'pcm_s16le', master]);

// 표지 — 정한 것(release.cover) 또는 시안 전부
const sq = (J(C.path('thumbs.json'))?.sq || []).map(c => c.name);
const covers = R.cover ? [R.cover] : sq;
for (const n of covers) { const f = C.path(`thumbs/${n}.jpg`); if (existsSync(f)) copyFileSync(f, join(DIR, `${slug}-cover${R.cover ? '' : '-' + n}.jpg`)); else problems.push(`표지 ${n}.jpg 없음 — py motion/films/song/thumbs.py ${C.ref}`); }
if (!R.cover) problems.push(`표지 고르기: ${sq.join(' · ')} → song.json release.cover`);

// 가사 — 덩이 사이 빈 줄, 구간 이름은 넣지 않는다(가사 서비스 규칙)
const blocks = lyricBlocks(C, T);
writeFileSync(join(DIR, `${slug}-lyrics.txt`), blocks.map(b => b.lines.join('\n')).join('\n\n') + '\n');

// 발매일
if (!R.date) problems.push('발매일 정하기(금요일, 올리고 2주 뒤쯤 — 스포티파이 편집자 추천 신청이 가능한 여유)');
else { const wd = new Date(R.date + 'T00:00:00Z').getUTCDay(); if (wd === 0) problems.push('발매일이 일요일 — 금지'); else if (wd !== 5) problems.push(`발매일 ${R.date}은 금요일이 아님(권장일 뿐)`); }
if (!R.songwriter) problems.push('작사·작곡가 이름(가게들이 실명을 요구하는 경우가 많다) — 관리자가 정해 직접 입력');

const title = S.title, year = (R.date || new Date().toISOString()).slice(0, 4), dur = T.duration_s ? `${Math.floor(T.duration_s / 60)}:${String(Math.round(T.duration_s % 60)).padStart(2, '0')}` : '';
const md = `# ${title} — ${R.distributor} 등록 정보 (release.mjs가 만듦, 손으로 고치지 말 것)

| 칸 | 넣을 것 |
|---|---|
| 형식 | 싱글 1곡 |
| 곡 제목 | ${title} |
| 가수(Primary Artist) | ${R.artist} |
| 언어 | 한국어 |
| 장르 | Christian & Gospel (보조: Pop) |
| 성인 가사(Explicit) | 아니요 |
| 발매일 | ${R.date || '(정하기)'} |
| 길이 | ${dur} |
| 음원 | ${slug}-master.wav (44.1kHz·16비트) |
| 표지 | ${R.cover ? `${slug}-cover.jpg` : '(고르기)'} — 3000×3000 |
| 작사·작곡 | ${R.songwriter || '(관리자가 정해 직접 입력)'} |
| ℗ / © | ${year} ${R.artist} |
| ISRC·UPC | 비워 두면 유통사가 무료로 붙여 준다 |
| AI 사용 | 예 — 곡·노래는 Suno v6(Pro, 상업 이용 플랜)로 생성, 가사는 사람이 주제를 정하고 다듬음 |
| **YouTube Content ID / 유튜브 수익화** | **끔** (켜면 교회·커버 영상에 클레임이 걸린다) |
| 가게 | 전부(스포티파이·애플뮤직·유튜브 뮤직·아마존 …) |

이용 문구(악보·페이지와 같음): ${SH.licence || ''}

가사: ${slug}-lyrics.txt (가사 서비스용 — 스포티파이 가사는 Musixmatch로 따로 올린다)
`;
writeFileSync(join(DIR, 'release.md'), md);
console.log('묶음 →', DIR);
console.log(`  음원 ${wav ? 'ok' : '없음'} · 표지 ${covers.length}개 · 가사 ${blocks.length}덩이 ${blocks.reduce((a, b) => a + b.lines.length, 0)}줄`);
for (const p of problems) console.log('  ✗', p);
