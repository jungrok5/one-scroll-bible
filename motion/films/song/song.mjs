// song.mjs — 주제곡 한 곡을 주제에서 전곡까지 만들고(1–6), 유튜브·인스타·스레드에 내보내는(7–17) 공정, 악보·기타 버전(18–19)의 입구.
// 관리자 2026-12-10 「지금 과정은 전체 공정으로 만들어서 다음에도 쭉 같은 일 하도록 — 영상 공정 도구처럼」 · 2026-12-13 「주제만 주면 같은 수준으로」
// 처음 한 곡 = 「하나님 나라」 주제곡 「오늘도 빈손인가요」(처음 제목 「빈손」, 2026-12-06~10). 곡 만들기의 기준과 이유 = song/CRAFT.md (먼저 읽는다).
// 곡 이름 = <film>(그 영상의 첫 곡, sound/theme/) 또는 <film>:<곡>(같은 영상의 다른 곡, sound/theme-<곡>/ — 예: kingdom:door). 아래 <film> 자리에 곡 이름을.
//   node motion/films/song/song.mjs songs <film>             — 그 영상의 곡들(곡 이름 · 제목 · 다음 단계)
//   node motion/films/song/song.mjs new <곡 이름> "<영상 제목>"  — 새 곡 폴더(song.json · make.json · brief.md 틀). 영상이 아직 만드는 중이어도 된다
//                                                              (관리자 2026-12-13 「영상 오래 걸려서 노래 만든 거라 완성된 뒤 아닐 때도 만들 수 있어」)
//   node motion/films/song/song.mjs status <film>            — 단계마다 ✓/✗, 그다음 NEXT: 지금 할 일 하나(지시문·명령·실패 이유)
//   node motion/films/song/song.mjs task <film> <단계>        — 그 단계의 지시문(song/tasks/<단계>.md) + 규칙(rules.json stages "song") + 관문
//   node motion/films/song/song.mjs check <film> <단계>       — 그 단계의 관문
//   node motion/films/song/song.mjs run <film> <단계>         — 그 단계의 만들기 명령을 돌리고 관문
//   node motion/films/song/song.mjs approve <film> <단계> "<누가: 한 말>"   — 관리자 승인 기록(말했을 때만) → song.json approvals
//   node motion/films/song/song.mjs feedback <film> "<누가>" "<한 말>"      — 곡에 대한 말은 받는 즉시 (영상 review.json이 아니라 곡 기록에)
//   node motion/films/song/song.mjs applied <film> <n> "<무엇을>"           — 그 말을 반영했을 때
//   node motion/films/song/song.mjs sketch-plan <film> [스타일…]   — 고른 가사 × 검증된 스타일(styles.json)로 Suno 호출을 그대로 짜 준다(돈 안 듦) → suno-songs-v<N>.json 틀
//   node motion/films/song/song.mjs qc <film>[@<판>] [wav]    — 받은 곡 검사(끝 「쌱」·딱·뚝·이상한 음·크기) → qc.json. finish.mjs도 앞뒤로 돌린다
//   node motion/films/song/song.mjs verdict <film>[@<판>] <번호> "<누가: 한 말>"  — 검사에 걸렸지만 귀로 듣고 넘긴 자리
//   node motion/films/song/song.mjs listen <film>            — 시안 듣기 표(라벨 · 가사안 · 스타일 · Suno 링크) — 이 표를 두 분께 그대로
//   node motion/films/song/song.mjs brief <film> <지시문> [가사 파일]        — 검토 지시문을 채워 출력(lyrics-theology · lyrics-lyricist · lyrics-listener · reference · translate · review)
// 곡 폴더: motion/films/<film>/sound/theme[-<곡>]/ (song.json · make.json · brief.md · lyrics-v*.md · suno-songs-v*.json · theme-song.json · mv-edit.json · lyrics.json · i18n/ · thumbs.json · thumbs/ …),
// 영상 기록: motion/youtube/uploaded.json <film>.theme · <film>["theme-<곡>"]
// 도구: lyric-stats.mjs · lyrics.mjs · render.mjs · build.mjs · thumbs.py · sheet.mjs · captions.mjs (이 폴더), 브라우저 도우미: motion/youtube/studio-*.js · motion/social/*.js
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { song, songRef, songsOf, W, J, ROOT, MOTION } from './lib.mjs';
import { STAGES, GATES } from './stages.mjs';
import { runQc, open, verdictOf, dirs } from './qc.mjs';
import { parseDrafts } from './lyric-stats.mjs';

const [cmd, film, stage, ...rest] = process.argv.slice(2);
if (!cmd || !film) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1); }
const now = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' KST';

if (cmd === 'songs') { const R = songRef(film), L = songsOf(R.film);
  if (!L.length) { console.log(`${R.film}: 곡 없음 — song.mjs new ${R.film} "<영상 제목>"`); process.exit(0); }
  for (const x of L) { const C = song(x.ref), s = STAGES.find(s => fails(C, x.ref, s).length); console.log(`${x.ref.padEnd(18)} 「${x.title || '(제목 전)'}」 ${s ? `— 다음 ${s.n}. ${s.name}` : '— 모든 단계 ✓'}`); }
  console.log(`\n새 곡: song.mjs new ${R.film}:<영문 소문자> "<영상 제목>"`); process.exit(0);
}
if (cmd === 'new') {
  const alone = rest.includes('--alone'), R = songRef(film), { dir } = R, title = stage;   // --alone = 본편 없이 노래가 먼저(「love」처럼, 관리자 2026-12-21) — 주제만 받고 시작
  if (!alone && !existsSync(join(MOTION, 'films', R.film))) { console.error(`motion/films/${R.film} 없음 — 곡은 영상의 이야기에서 만든다(rules ost-after-film). 영상이 만드는 중이면 그 폴더는 있다. 본편 없이 노래만이면 끝에 --alone`); process.exit(1); }
  if (existsSync(join(dir, 'song.json'))) { console.error(`${dir}/song.json 이미 있음${R.slug ? '' : ` — 같은 영상의 다른 곡은 song.mjs new ${R.film}:<영문 소문자> "${title || '<영상 제목>'}"`}`); process.exit(1); }
  if (!title) { console.error('영상 제목: song.mjs new <곡 이름> "<영상 제목>"'); process.exit(1); }
  const others = songsOf(R.film).map(x => `${x.ref} 「${x.title || '(제목 전)'}」`);
  mkdirSync(dir, { recursive: true });
  W(join(dir, 'song.json'), { _about: '주제곡 한 곡의 정보 — motion/films/song/ 공정이 읽는다 (node motion/films/song/song.mjs status ' + film + ')',
    title: null, film_title: title, clip: null, audio: null, duration: null, work: R.slug ? `${R.film}-song-${R.slug}` : `${R.film}-song`, loop_minutes: 60, approvals: {}, ...(alone ? { standalone: { said: null, topic: title } } : {}),
    authorship: { lyrics: '관리자가 주제를 정하고 그 주제로 영상을 만들었고, 가사는 그 영상의 이야기에서 쓴다(AI 초안 → 관리자가 고름·다듬음; 초안 lyrics-v*.md 보관)', music: 'Suno v6 Pro' } });
  W(join(dir, 'make.json'), { _about: '곡 만들기 기록(1–6단계) — 기준과 이유는 motion/films/song/CRAFT.md', reference: { song: '꿈꾸던 어른이 되었나요?', artist: '머무르', analysis: 'motion/films/song/CRAFT.md 2절', why: '기본 기준곡(관리자 2026-12-06 #173)' },
    brief_v: 3, direction: null, drafts: [], reviews: [], for_sketch: null, quotes: {}, styles: [], sketches: [], pick: null, master: null });
  writeFileSync(join(dir, 'brief.md'), readFileSync(join(import.meta.dirname, 'templates/brief.md'), 'utf8').replaceAll('{film}', film).replaceAll('{film_title}', title)
    .replaceAll('{others}', others.length ? others.join(' · ') : '(없음 — 이 영상의 첫 곡)'));
  if (alone) console.log('본편 없는 노래 — 뮤직비디오 화면은 새로 그린다(7단계부터 /make-film, 예: motion/films/love/mv). song.json standalone.said에 관리자 말을 적는다.');
  console.log(`만듦: ${dir}/song.json · make.json · brief.md\n다음: node motion/films/song/song.mjs task ${film} brief`); process.exit(0);
}

if (cmd === 'qc' || cmd === 'verdict') { const [r, ver = 'main'] = film.split('@'), C = song(r);
  if (cmd === 'verdict') { const Q = J(C.path('qc.json')), S = Q?.[ver], F = (S?.final || S?.raw)?.findings || [], f = F[+stage - 1], what = rest.join(' ');
    if (!f || !what) { console.error('song.mjs verdict <곡>[@<판>] <번호> "<누가: 한 말 · 무엇을>"\n' + F.map((x, i) => `  ${i + 1}. ${x.t}s ${x.kind} ${x.line} — ${verdictOf(S, x)?.what || '열림'}`).join('\n')); process.exit(1); }
    S.verdicts.push({ kind: f.kind, t: f.t, what, at: now() }); W(C.path('qc.json'), Q); console.log(`${f.kind} ${f.t}s 넘김: ${what} · 남은 자리 ${open(S).length}`); process.exit(0); }
  const { out, base } = dirs(C), file = stage || [C.S.finish?.wav && ver === 'main' && join(ROOT, C.S.finish.wav), C.S.finish_versions?.[ver] && join(ROOT, C.S.finish_versions[ver].wav), ver === 'main' && join(out, `${base}-song.wav`)].find(f => f && existsSync(f));
  if (!file) { console.error('검사할 WAV 없음 — song.mjs qc <곡>[@<판>] <wav>'); process.exit(1); }
  runQc(C, file, { ver, stage: /-final\.wav$/.test(file) ? 'final' : 'raw' }); process.exit(0); }
const C = song(film), sub = t => t.replaceAll('{root}', ROOT.replaceAll('\\', '/')).replaceAll('{name}', film.replace(':', '-')).replaceAll('{film}', film).replaceAll('{base}', C.film).replaceAll('{dir}', C.rel).replaceAll('{key}', C.key).replaceAll('{title}', C.S.title || C.S.film_title || film), st = id => STAGES.find(s => s.id === id) || (console.error('단계: ' + STAGES.map(s => s.id).join(' | ')), process.exit(1));
const F = s => fails(C, film, s);
function fails(c, ref, s) { const g = (() => { try { return GATES[s.id]?.(c) || []; } catch (e) { return [`관문을 읽지 못함 — 앞 단계 먼저 (${e.message})`]; } })();
  return g.map(x => x.replaceAll('{film}', ref)).concat(s.approve && !c.S.approvals?.[s.id] ? [`승인 없음 — ${s.approve} (song.mjs approve ${ref} ${s.id} "관리자: …")`] : []); }
const brief = id => { const f = join(import.meta.dirname, 'tasks', `${id}.md`); return existsSync(f) ? sub(readFileSync(f, 'utf8')) : '(지시문 없음)'; };
const RULES = () => (J(join(MOTION, 'films/pipeline/rules.json'))?.rules || []).filter(r => (r.stages || []).includes('song'));
// what the numbers taught (pipeline/insights.json — the Mon/Thu analysis keeps it): entries tagged "song:<단계>" (or plain "song" = every
// song stage) are printed under that stage's brief, like film.mjs does for films. Before 2026-12-21 the song line never read this file,
// so song lessons (line-Shorts beat chorus-Shorts, the 1-hour loop is the way in) reached nobody (관리자 2026-12-21 "응 고쳐줘").
const INSIGHTS = id => (J(join(MOTION, 'films/pipeline/insights.json'))?.insights || []).filter(x => x.status !== 'retired' && (x.stages || []).some(t => t === 'song' || t === 'song:' + id));
const FB = () => C.path('feedback.json'), fbAll = J(FB()) || { _about: '곡에 대한 관리자·아내의 말 — song.mjs feedback/applied (song.json과 나눈 것은 sheet 관문이 song.json 시각을 보기 때문)', items: [] };
const fb = () => fbAll.items, saveFb = () => W(FB(), fbAll);

if (cmd === 'status') {
  console.log(`주제곡 「${C.S.title || '(제목 전)'}」 — ${film} · ${C.rel} (기준서 motion/films/song/CRAFT.md)`); let next = null;
  for (const s of STAGES) { const f = F(s); console.log(`${f.length ? '✗' : '✓'} ${String(s.n).padStart(2)} ${s.id.padEnd(9)} ${s.name}${f.length ? ` — ${f.length}개` : ''}`); if (f.length && !next) next = [s, f]; }
  // 음원 발매(release.mjs·tasks/release.md) — 단계 표 밖이라 여기서 따로 보인다(다음 세션이 status만 봐도 어디까지 왔는지)
  const R = C.S.release; if (R) { console.log(`\n음원 발매(release) — ${R.status || '?'} · 한국어 ${R.date || '?'}${R.also ? ' · ' + Object.entries(R.also).map(([k, v]) => `${k} ${v.date || '?'}${v.status ? ' ' + v.status : ''}`).join(' · ') : ''}`);
    for (const [k, v] of [['튠코어', R.tunecore?.state], ['제출', R.submitted], ['화이트리스트', R.whitelist && (R.whitelist.state + (R.whitelist.how ? '' : ''))], ['남은 일', R.todo]]) if (v) console.log(`  ${k}: ${String(Array.isArray(v) ? v.join(' / ') : v).slice(0, 220)}`);
    console.log('  지시문: motion/films/song/tasks/release.md · 도구: release.mjs · 튠코어 메일은 Gmail 커넥터로 직접 확인'); }
  const open = fb().filter(x => x.status !== 'applied'); if (open.length) console.log(`\n열린 피드백 ${open.length}개: ${open.map(x => `#${x.n} ${x.said.slice(0, 30)}`).join(' / ')}`);
  if (!next) { console.log('\n모든 단계 ✓'); process.exit(0); }
  const [s, f] = next; console.log(`\nNEXT: ${s.n}. ${s.name} (song.mjs task ${film} ${s.id})`); for (const x of f.slice(0, 12)) console.log('  - ' + x); if (f.length > 12) console.log(`  … ${f.length - 12}개 더`);
  if (s.run) console.log('  만들기: node motion/films/song/song.mjs run ' + film + ' ' + s.id);
} else if (cmd === 'task') { const s = st(stage); console.log(brief(s.id));
  const rs = RULES(); if (rs.length) { console.log('\n## 규칙 (pipeline/rules.json, stages "song")'); for (const r of rs) console.log(`- [${r.id}] ${r.rule}`); }
  const ins = INSIGHTS(s.id); if (ins.length) { console.log(`\n## 분석에서 배운 것 — 이 단계에 반영 (pipeline/insights.json, "song:${s.id}")`);
    for (const x of ins) console.log(`- ${x.status === 'watch' ? '(관찰 중) ' : ''}**${x.rule}** [${x.id}]\n  근거: ${x.evidence}`); }
  const f = F(s); console.log(`\n## 관문 — ${f.length ? f.length + '개 남음' : '✓'}`); for (const x of f) console.log('- ' + x);
} else if (cmd === 'check') { const s = st(stage), f = F(s); console.log(`${s.n}. ${s.name}: ${f.length ? '✗' : '✓'}`); for (const x of f) console.log('  - ' + x); process.exit(f.length ? 1 : 0);
} else if (cmd === 'run') { const s = st(stage);
  for (const c of s.run || []) { const a = c.map(x => x.replace('{film}', film)); console.log('$ ' + a.join(' ')); const r = spawnSync(a[0], a.slice(1), { cwd: ROOT, stdio: 'inherit' }); if (r.status) process.exit(r.status); }
  const f = F(s); console.log(`${s.n}. ${s.name}: ${f.length ? '✗' : '✓'}`); for (const x of f) console.log('  - ' + x);
} else if (cmd === 'approve') { const s = st(stage), said = rest.join(' ');
  if (!said) { console.error('관리자가 한 말을 그대로'); process.exit(1); }
  // an earlier OK for the same stage is kept in .prev — a later approval (e.g. a guitar version's upload) must not erase it (2026-12-17)
  const old = C.S.approvals?.[s.id];
  C.S.approvals = { ...(C.S.approvals || {}), [s.id]: { said, at: now(), ...(old ? { prev: [...(old.prev || []), { said: old.said, at: old.at }] } : {}) } };
  W(C.path('song.json'), C.S); console.log(`${s.id} 승인 기록: ${said}`);
} else if (cmd === 'feedback') { const who = stage, said = rest.join(' ');
  if (!who || !said) { console.error('song.mjs feedback <film> "<누가>" "<한 말>"'); process.exit(1); }
  const n = Math.max(0, ...fb().map(x => x.n || 0)) + 1; fb().push({ n, at: now(), who, said, status: 'open' });
  saveFb(); console.log(`#${n} 기록 — 반영하면 song.mjs applied ${film} ${n} "<무엇을>"`);
} else if (cmd === 'applied') { const x = fb().find(y => String(y.n) === String(stage)), what = rest.join(' ');
  if (!x || !what) { console.error('song.mjs applied <film> <n> "<무엇을>" — n: ' + fb().map(y => y.n).join(' ')); process.exit(1); }
  Object.assign(x, { status: 'applied', applied: what, applied_at: now() }); saveFb(); console.log(`#${x.n} 반영 기록`);
} else if (cmd === 'sketch-plan') { const m = J(C.path('make.json')) || {}, Y = J(join(import.meta.dirname, 'styles.json')), ids = [stage, ...rest].filter(Boolean), use = ids.length ? ids : Y.default;
  if (!m.for_sketch) { console.error('make.json for_sketch 없음 — vet 단계 먼저'); process.exit(1); }
  const D = parseDrafts(readFileSync(C.path(m.for_sketch), 'utf8'), m.for_sketch), day = now().slice(0, 10).replaceAll('-', ''), n = (m.sketches || []).length + 1, calls = [];
  for (const d of D) for (const k of use) { const s = Y.styles[k]; if (!s) { console.error('스타일: ' + Object.keys(Y.styles).join(' ')); process.exit(1); }
    calls.push({ idempotency_key: `${film.replace(':', '-')}-r${n}-lyr${d.id}-${k}-${day}`, lyrics: `${m.for_sketch} 가사안 ${d.id}`, title: `${d.title || C.S.film_title} (가사안 ${d.id} · ${s.name})`, style_id: k, style: s.style, negative_style: s.negative, clips: [] }); }
  const f = C.path(`suno-songs-v${n}.json`); if (existsSync(f)) { console.error(`${f} 이미 있음`); process.exit(1); }
  W(f, { _about: `시안 ${n}차 — song.mjs sketch-plan`, model: 'v6.1', vocal_gender: 'male', approval: null, calls });
  const T = readFileSync(C.path(m.for_sketch), 'utf8'), miss = Object.entries(Y.tags).filter(([k]) => k !== '_why' && !T.includes(Y.tags[k])).map(([, v]) => v);
  console.log(`${calls.length}번 호출 = ${calls.length * 2}곡 · 약 ${calls.length * 10}크레딧 → ${f}\n` + calls.map(c => `  ${c.idempotency_key}  ${c.title}`).join('\n') + (miss.length ? `\n구간 머리를 이렇게 바꾼다(${m.for_sketch}): ${miss.join(' · ')}` : '') + '\n비용 OK(song.mjs approve sketch) 뒤에 이 파일의 style·negative_style·가사 그대로 audio-create, clip id를 clips에. make.json sketches에 파일 이름을 더한다.');
} else if (cmd === 'listen') { const m = J(C.path('make.json')) || {};
  for (const f of m.sketches || []) { const R = J(C.path(f)); if (!R) continue; console.log(`## ${f}${R._about ? ' — ' + R._about.slice(0, 80) : ''}`);
    console.log('| 곡 | 가사안 | 스타일 | 듣기 |\n|---|---|---|---|');
    for (const c of R.calls || []) for (const k of c.clips || []) console.log(`| ${k.label || ''} | ${c.lyrics || ''} | ${(c.title || '').replace(/^.*\(|\)$/g, '')} | ${k.url || 'https://suno.com/song/' + k.id} |`); console.log(''); }
  if (!(m.sketches || []).length) console.log('make.json sketches 없음 — sketch 단계 먼저');
} else if (cmd === 'brief') { const name = stage, file = (rest[0] || '').split(/[\\/]/).pop() ||   // 곡 폴더 안 파일 이름만 — 경로를 주면 지시문에 경로가 두 번 붙었다(2026-12-18)
    J(C.path('make.json'))?.for_sketch || J(C.path('make.json'))?.drafts?.at(-1)?.file || '';
  const p = join(import.meta.dirname, 'briefs', `${name}.md`); if (!existsSync(p)) { console.error('지시문: lyrics-theology | lyrics-lyricist | lyrics-listener | reference | translate | review'); process.exit(1); }
  console.log(sub(readFileSync(p, 'utf8')).replaceAll('{file}', file).replaceAll('{film_title}', C.S.film_title || C.film));
} else { console.error('songs | new | status | task | check | run | approve | feedback | applied | sketch-plan | qc | verdict | listen | brief'); process.exit(1); }
