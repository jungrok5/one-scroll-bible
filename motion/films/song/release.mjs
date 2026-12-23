// 음원 유통(튠코어 → 스포티파이·애플뮤직·유튜브 뮤직 …)에 올릴 묶음 — 관리자 2026-12-17 「우리가 먼저 등록하자 튠코어」 (tasks/release.md)
//   node motion/films/song/release.mjs <film>[:<곡>]   → motion/out/release/<slug>/ : 음원 WAV(44.1kHz·16비트) · 표지 3000 · 가사 · 입력할 것(release.md)
// 설정: song.json release{distributor, artist, content_id, cover, date, songwriter, tracks?} · tracks = [{version?: 'guitar', label: '기타 버전'}] — 없으면 원곡 1곡.
//   다른 판(version)은 versions/<판>/version.json의 audio(유튜브에 올린 그 판 그대로). 여러 곡이면 한 발매(가게에서는 3곡 이하·30분 미만 = 싱글) · 표지 = thumbs.json sq(py thumbs.py) · 원곡 WAV = Suno 정식 다운로드(motion/out/<film>/theme/song.wav)
// 발매일은 금요일(세계 공통 신곡 요일), 한국 시각 일요일 금지. Content ID·Facebook/Instagram은 song.json release.content_id를 따른다(2026-12-19부터 켬 — tasks/release.md 「Content ID·릴스」).
//   node motion/films/song/release.mjs <film>[:<곡>] --as=<code>  → 다른 언어로 부르는 판의 따로 낸 발매(관리자 2026-12-18 「그래 영어는 따로 등록해줘」)
//   설정 song.json release.also.<code> = {title, language, tracks:[{version, audio?, label}], lyrics:{file, from}, cover, date} — distributor·artist·songwriter·content_id는 release를 물려받는다
//   (가수명은 원곡과 같게 — 다르면 스포티파이 등에 가수 페이지가 따로 생긴다). 묶음은 motion/out/release/<slug>-<code>/
import { existsSync, mkdirSync, copyFileSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, OUT, J, song, lyricBlocks } from './lib.mjs';

const AS = process.argv.find(a => a.startsWith('--as='))?.slice(5);
const C = song(process.argv[2]), S = C.S, R0 = S.release,
  R = AS ? { ...R0, tracks: undefined, cover: undefined, date: undefined, status: undefined, title: undefined, ...(R0?.also?.[AS] || {}) } : R0, T = J(C.path('theme-song.json')) || {}, SH = J(C.path('score/sheet.json')) || {};
if (!R) { console.error('song.json release 없음 — tasks/release.md'); process.exit(1); }
if (AS && !R0?.also?.[AS]) { console.error(`song.json release.also.${AS} 없음 — tasks/sung.md 7`); process.exit(1); }
const slug = (R0?.slug || S.page?.slug || C.key) + (AS ? '-' + AS : ''), DIR = join(OUT, 'release', slug); mkdirSync(DIR, { recursive: true });
const problems = [];

// 음원 WAV — 원곡은 motion/out/<film>/<곡>/song.wav, 다른 판은 version.json audio(저장소 기준 경로, git 밖 WAV).
// 이 작업 폴더에 없으면 다른 작업 트리(본 저장소 포함)에서 찾는다
const mains = execFileSync('git', ['-C', ROOT, 'worktree', 'list', '--porcelain']).toString().split('\n').filter(l => l.startsWith('worktree ')).map(l => l.slice(9));
const find = (...rels) => [ROOT, ...mains].flatMap(m => rels.map(r => join(m, r))).find(existsSync);
const tracks = (R.tracks?.length ? R.tracks : [{}]).map((t, i) => {
  const V = t.version ? J(C.path(`versions/${t.version}/version.json`)) : null;
  // version.json이 아직 없으면(영상보다 발매 준비가 먼저일 때) t.audio(저장소 기준 경로) — 둘 다 유튜브에 올릴 그 음원이어야 한다
  if (t.version && !V && !t.audio) problems.push(`versions/${t.version}/version.json 없음(또는 tracks[].audio)`);
  const fin = t.version ? S.finish_versions?.[t.version] : S.finish;   // finish.mjs가 만든 파일이 있으면 그것 그대로(영상·유통이 같은 파일 — 2026-12-23)
  const src = fin ? find(fin.wav) : t.version ? ((V?.audio && find(V.audio)) || (t.audio && find(t.audio))) : (t.audio && find(t.audio)) || find(join('motion', 'out', C.film, C.key, 'song.wav'));
  const vs = t.version && t.version !== AS ? '-' + (AS ? t.version.replace(AS + '-', '') : t.version) : '';
  const file = `${slug}${vs}-master.wav`, out = join(DIR, file);
  if (!src) problems.push(`${t.label || '원곡'} WAV 없음 — Suno 공식 다운로드로(관리자 OK 후)`);
  // release.master(곡 묶음의 기준: lufs · tp) + tracks[].album_eq · album_lufs(기타판처럼 조용한 편곡은 낮게) · album_tail(끝 잡음 지우고 서서히) → 앨범용 마스터(album_master.py, tasks/release.md 「소리」). 없으면 그대로 옮긴다
  else if (fin) copyFileSync(src, out);
  else if (R0.master) console.log(execFileSync(process.env.OSB_PY || 'C:/Users/jungrok5/.venvs/osb-aicheck/Scripts/python.exe', ['-I', join(ROOT, 'motion/films/song/album_master.py'), src, out, '--lufs', String(t.album_lufs ?? R0.master.lufs), '--tp', String(R0.master.tp), ...(t.album_eq ? ['--eq', t.album_eq] : []), ...(t.album_tail ? ['--tail', String(t.album_tail)] : [])], { encoding: 'utf8' }).trim());
  else execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-af', 'aresample=44100:resampler=soxr:dither_method=triangular', '-c:a', 'pcm_s16le', out]);
  const sec = src ? +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString() : 0;
  return { n: i + 1, file, ok: !!src, sec, title: t.title, label: t.label || '', how: t.version ? (t.how || '') : '' };
});
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// 표지 — 정한 것(release.cover) 또는 시안 전부
const sq = (J(C.path('thumbs.json'))?.sq || []).map(c => c.name);
const covers = R.cover ? [R.cover] : sq;
for (const n of covers) { const f = C.path(`thumbs/${n}.jpg`); if (existsSync(f)) copyFileSync(f, join(DIR, `${slug}-cover${R.cover ? '' : '-' + n}.jpg`)); else problems.push(`표지 ${n}.jpg 없음 — py motion/films/song/thumbs.py ${C.ref}`); }
if (!R.cover) problems.push(`표지 고르기: ${sq.join(' · ')} → song.json release.cover`);

// 가사 — 덩이 사이 빈 줄, 구간 이름은 넣지 않는다(가사 서비스 규칙)
// 다른 언어 판: 가사 파일의 정한 절(from = 그 제목 줄) — [구간] 태그로 덩이를 나누고 태그 앞 설명 줄은 버린다
const fromMd = ({ file, from }) => { const md = readFileSync(C.path(file), 'utf8').split('\n'), i = md.findIndex(l => l.startsWith(from));
  if (i < 0) { problems.push(`가사 ${file}에 「${from}」 없음`); return []; }
  const out = []; let cur = null;
  for (const l of md.slice(i + 1)) { if (/^## /.test(l)) break; if (/^\[.*\]$/.test(l.trim())) { cur = []; out.push(cur); continue; } if (cur && l.trim()) cur.push(l.trim()); }
  return out.filter(b => b.length).map(lines => ({ lines })); };
const blocks = R.lyrics ? fromMd(R.lyrics) : lyricBlocks(C, T);
writeFileSync(join(DIR, `${slug}-lyrics.txt`), blocks.map(b => b.lines.join('\n')).join('\n\n') + '\n');

// 발매일
if (!R.date) problems.push('발매일 정하기(금요일, 올리고 2주 뒤쯤 — 스포티파이 편집자 추천 신청이 가능한 여유)');
else { const wd = new Date(R.date + 'T00:00:00Z').getUTCDay(); if (wd === 0) problems.push('발매일이 일요일 — 금지'); else if (wd !== 5) problems.push(`발매일 ${R.date}은 금요일이 아님(권장일 뿐)`); }
if (!R.songwriter) problems.push('작사·작곡가 이름(가게들이 실명을 요구하는 경우가 많다) — 관리자가 정해 직접 입력');

// ℗ = 녹음이 처음 공개된 해(유튜브 첫 공개) — 발매일 해가 아니다. release.p_year가 있으면 그것
const title = R.title || S.title, year = String(R.p_year || (R.date || new Date().toISOString()).slice(0, 4)), many = tracks.length > 1;
const trackRows = tracks.map(t => `| ${t.n} | ${t.title || title} | ${t.label || '(비움)'} | ${t.sec ? mmss(t.sec) : '?'} | ${t.file} |`).join('\n');
const md = `# ${title} — ${R.distributor} 등록 정보 (release.mjs가 만듦, 손으로 고치지 말 것)

| 칸 | 넣을 것 |
|---|---|
| 형식 | ${many ? `${tracks.length}곡 한 발매 — 튠코어에서는 Album으로 만든다(가게에서는 3곡 이하·30분 미만이라 싱글로 보인다)` : '싱글 1곡'} |
| 발매 제목 | ${title} |
| 가수(Primary Artist) | ${R.artist} — 모든 발매에서 글자 하나 다르지 않게. 괄호 번역 붙이지 않음. 다른 발매가 이미 나갔으면 그 스포티파이·애플 가수 ID를 고른다(가수 페이지 갈라짐 방지) |
| 언어 | ${R.language || '한국어'} |
| 장르 | Christian & Gospel (보조: Pop) |
| 성인 가사(Explicit) | 아니요 |
| 발매일 | ${R.date || '(정하기)'} |
| 원래 발매일(Original release date) | 비움(= 발매일). 유튜브 공개는 가게 발매가 아니다 — 예전 날짜면 재발매로 보여 편집자 추천에서 빠지고, 배포 뒤엔 못 고친다 |
| 레이블 | 기본값(Core는 못 정함) · 선주문 안 함 |
| 음원 | 아래 곡 목록 (44.1kHz·16비트 WAV) |
| 표지 | ${R.cover ? `${slug}-cover.jpg` : '(고르기)'} — 3000×3000 |
| 작사·작곡 | ${R.songwriter || '(관리자가 정해 직접 입력)'} |
| ℗ / © | ${year} ${R.artist} |
| 틱톡 시작 | ${R.tiktok_start || '(첫 후렴 시각)'} |
| ISRC·UPC | 비워 두면 유통사가 무료로 붙여 준다 |
| AI 사용 | 예 — 곡·노래는 Suno v6(Pro, 상업 이용 플랜)로 생성, 가사는 사람이 주제를 정하고 다듬음 |
| **YouTube Content ID / Shorts** | ${R.content_id ? '**켬** — 쇼츠 음악 목록에 들어감. 우리 채널은 화이트리스트(youtube_preferences)' : '**끔**'} |
| **Facebook·Instagram·Reels** | ${R.content_id ? '**켬** — 릴스 음악 목록(수익화 필수)' : '**끔**'} |
| 가게 | 전부(스포티파이·애플뮤직·유튜브 뮤직·아마존·틱톡 …). 한국 가게는 2–3주 걸리고 AI 곡이면 빠질 수 있다 |
| 작사·작곡 칸 | 사람 실명만 — 「Suno」·「AI」 금지 |

## 곡 목록

| 순서 | 곡 제목 | 판(Version 칸) | 길이 | 파일 |
|---|---|---|---|---|
${trackRows}
${tracks.filter(t => t.how).map(t => `\n- ${t.label || `${t.n}번 곡`}: ${t.how}`).join('')}
가사는 곡마다 같은 파일(${slug}-lyrics.txt)을 넣는다.

이용 문구(악보·페이지와 같음): ${SH.licence || ''}

가사: ${slug}-lyrics.txt (가사 서비스용 — 스포티파이 가사는 Musixmatch로 따로 올린다)
`;
writeFileSync(join(DIR, 'release.md'), md);
console.log('묶음 →', DIR);
console.log(`  음원 ${tracks.map(t => `${t.label || '원곡'} ${t.ok ? mmss(t.sec) : '없음'}`).join(', ')} · 표지 ${covers.length}개 · 가사 ${blocks.length}덩이 ${blocks.reduce((a, b) => a + b.lines.length, 0)}줄`);
for (const p of problems) console.log('  ✗', p);
