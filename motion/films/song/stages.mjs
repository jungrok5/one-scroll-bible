// 주제곡 공정의 단계와 관문 — song.mjs가 읽는다. 관문은 파일·기록을 보고 ✓/✗와 이유를 낸다(사람 기억이 아니라 코드가 쥔다).
// 1–6 = 곡 만들기(주제 → 전곡, 2026-12-13 관리자 「주제만 주면 같은 수준으로」 — 기준과 이유는 CRAFT.md), 7–17 = 내보내기,
// 18–19 = 부르고 연주하기(악보·기타 버전, 2026-12-15 — 7·6 뒤 언제든, 영상 공개를 막지 않는다).
// 곡 만들기 기록: theme/make.json (reference · drafts · reviews · for_sketch · quotes · sketches · pick · master), 설계서 theme/brief.md.
import { existsSync, statSync, readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { OUT, J, MOTION, ROOT, isSundayKST, hubOf } from './lib.mjs';
import { parseDrafts, hashOf } from './lyric-stats.mjs';
import { hashFile, open as qcOpen } from './qc.mjs';
// 3판(2026-12-23, 관리자 「다음은 주제만 주면 지금처럼 될 수 있게 … 테스트나 검수에서 걸러지면 제일 좋음」): 방향 고르기 · 가사 확정 뒤 시안 · 스타일 말 · 받은 곡 검사. 그 전 곡은 묻지 않는다
const V3 = C => M(C).brief_v >= 3;
const qcGate = (C, ver, S) => { const Q = J(C.path('qc.json'))?.[ver], f = [], n = ver === 'main' ? '' : ' --ver=' + ver;
  if (!S?.wav) return [`내보낼 음원 없음 — node motion/films/song/finish.mjs {film}${n} (검사 · 크기 · 끝소리를 한 번에)`];
  if (!Q?.final || Q.final.hash !== S.hash || (existsSync(join(ROOT, S.wav)) && hashFile(join(ROOT, S.wav)) !== S.hash)) return [`검사한 파일과 내보낼 파일이 다르다 — finish.mjs {film}${n} 다시`];
  if (ver === 'main' && !Q.final.vocal) f.push('목소리 트랙 없이 검사함 — 「뚝」 소리와 이상한 음을 못 잡는다(Suno audio-stems-create mode two, 크레딧 10 — 악보·MR에도 쓴다)');
  if (ver === 'main' && !Q.final.compared) f.push('가사 정렬 없이 검사함 — Suno audio-lyrics-alignment(무료)를 lyrics-alignment.json에');
  for (const x of qcOpen(Q)) f.push(`검사에 걸림: ${Math.floor(x.t / 60)}:${(x.t % 60).toFixed(1).padStart(4, '0')} ${x.kind} 「${x.line}」 ${x.why}`);
  return f; };

const mt = f => existsSync(f) ? statSync(f).mtimeMs : 0;
const dur = f => +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim();
const LANGS = () => J(join(MOTION, 'films/pipeline/targets.json')).captions.langs;
const vids = C => ['single', 'loop60', ...Object.keys(C.edit?.shorts || {}).map(n => 'short-' + n), ...(C.up.find(u => u.key === 'guitar') ? ['guitar'] : []), ...(C.up.find(u => u.key === 'vfull') ? ['vfull'] : [])];
const rec = (C, k) => C.up.find(u => u.key === k);
// vfull = 전곡 세로 3분 안(인스타 릴스·스레드 — 관리자 2026-12-17), -1440 = 유튜브에 올릴 1440p 사본(본편 규칙 upload-1440, 관리자 2026-12-17 「본편은 1440P로」)
const files = C => ({ single: join(OUT, `${C.S.work}.mp4`), loop60: join(OUT, `${C.S.work}-${C.S.loop_minutes || 60}min.mp4`),
  vfull: join(OUT, `${C.S.work}-vfull.mp4`), 'single-1440': join(OUT, `${C.S.work}-1440.mp4`), 'vfull-1440': join(OUT, `${C.S.work}-vfull-1440.mp4`),
  ...Object.fromEntries(Object.keys(C.edit?.shorts || {}).map(n => ['short-' + n, join(OUT, `${C.S.work}-short-${n}.mp4`)])) });

const M = C => J(C.path('make.json')) || {};
const BRIEF_HEADS = ['## 이야기', '## 마음', '## 대비', '## 사건', '## 훅', '## 기준곡'];
const pickedDraft = C => { const p = M(C).pick?.draft; if (!p?.file || !existsSync(C.path(p.file))) return null;
  return parseDrafts(readFileSync(C.path(p.file), 'utf8'), p.file).find(d => String(d.id) === String(p.id)) || null; };

export const GATES = {
  brief: C => { const f = [], m = M(C);
    if (!existsSync(C.path('brief.md'))) return ['brief.md 없음 — song.mjs new가 틀을 만든다, 채우는 법은 song.mjs task {film} brief'];
    const t = readFileSync(C.path('brief.md'), 'utf8');
    for (const h of BRIEF_HEADS) if (!t.includes(h)) f.push(`brief.md에 「${h}」 절 없음`);
    // 설계서 2판(2026-12-22, 관리자 「두번째 노래인데 … 다음엔 반영하자」): 인물 한 사람 · 내보내기 계획 — 그 전에 만든 곡(brief_v 없음)은 묻지 않는다
    if (m.brief_v >= 2) for (const h of ['## 인물', '## 내보내기']) if (!t.includes(h)) f.push(`brief.md에 「${h}」 절 없음 (CRAFT 12절)`);
    if (m.brief_v >= 3 && !m.direction?.said) f.push('make.json direction 없음 — 인물·장면·훅 질문 2–3안을 보이고 고른 말 { said, at, person, scene, hook }');
    if (/\(채우기\)/.test(t)) f.push('brief.md에 아직 (채우기)가 남음');
    if (!m.reference?.song) f.push('make.json reference 없음 — 기준곡(기본: 머무르 「꿈꾸던 어른이 되었나요?」, CRAFT 2절)');
    return f; },
  draft: C => { const m = M(C), f = [], r0 = m.drafts?.[0];
    if (!r0) return ['make.json drafts 없음 — 가사 2–3안을 lyrics-v1.md에 쓰고 {round:"v1", file:"lyrics-v1.md"} 기록'];
    if (!existsSync(C.path(r0.file))) return [`${r0.file} 없음`];
    const ds = parseDrafts(readFileSync(C.path(r0.file), 'utf8'), r0.file);
    if (ds.length < 2 && !m.direction?.said) f.push(`${r0.file}: 가사안 ${ds.length}개 — 2–3안을 나란히(「## 가사안 N 「제목」」 + [Chorus] 꼬리표)`);
    return f; },
  vet: C => { const m = M(C), f = [], fs = m.for_sketch;
    if (!fs) return ['make.json for_sketch 없음 — 검토를 반영한 판(예: lyrics-v2.md)을 적는다'];
    if (!existsSync(C.path(fs))) return [`${fs} 없음`];
    const rv = (m.reviews || []).find(r => r.file === fs || r.applied_in === fs);
    if (!rv) f.push(`${fs}에 대한 검토 기록 없음 — 세 검토(song.mjs brief {film} lyrics-theology|lyrics-lyricist|lyrics-listener ${fs}) → make.json reviews`);
    else { if (!rv.theology) f.push('관점 검수 기록 없음'); else if (rv.theology.open !== 0) f.push(`관점 검수 BLOCKER·MAJOR 남음: ${rv.theology.open ?? '?'}개 (open을 0으로 — 고친 뒤)`);
      if (!rv.lyricist) f.push('작사가 검토 기록 없음'); if (rv.listener === undefined) f.push('듣는 사람 검토 기록 없음'); }
    const q = m.quotes?.[fs];
    if (!q) f.push(`인용 대조 안 함 — node motion/films/song/lyric-stats.mjs {film} ${fs} --quotes --record`);
    else if (!q.ok) f.push(`${fs}: 개역개정과 다른 인용 ${q.bad?.join(' · ')}`);
    else if (q.hash !== hashOf(readFileSync(C.path(fs), 'utf8'))) f.push(`${fs}가 인용 대조 뒤에 바뀜 — --quotes --record 다시`);
    return f; },
  sketch: C => { const m = M(C), f = [], files = m.sketches || [];
    if (!files.length) return ['make.json sketches 없음 — Suno 생성 기록 suno-songs-v<N>.json (호출마다 idempotency_key · lyrics · style · clips)'];
    const calls = files.flatMap(x => J(C.path(x))?.calls || []);
    if (!calls.length) f.push(`${files.join(' ')}: calls 없음`);
    for (const c of calls) { if (!c.idempotency_key) f.push(`호출 「${c.title || '?'}」 idempotency_key 없음`); if (!(c.clips || []).every(x => x.id)) f.push(`호출 「${c.title || '?'}」 clip id 없음`); }
    if (V3(C)) { const Y = J(join(MOTION, 'films/song/styles.json')), one = new Set(calls.map(c => c.lyrics)).size < 2;
      if (one && !m.lyrics_locked?.said) f.push('가사가 한 안인데 확정 말이 없음 — 글로 먼저 읽고 OK(크레딧 안 듦) → make.json lyrics_locked = { said, at, file }');
      for (const c of calls) { for (const [w, why] of Object.entries(Y.banned)) if (w !== '_why' && new RegExp('\\b' + w + '\\b', 'i').test(c.style || '')) f.push(`「${c.title}」 style에 「${w}」 — ${why}`);
        if (!/autotune|robotic/i.test(c.negative_style || '')) f.push(`「${c.title}」 negative_style에 AI 티 막는 말이 없음 — song.mjs sketch-plan {film}이 짠 그대로`); } }
    // 가사 확정 전 시안은 한 차례만(2026-12-22): 「love」는 버려진 가사 위에 시안 여섯 차례(약 20크레딧씩) — 고른 소리가 가사와 함께 버려졌다
    if (m.brief_v >= 2 && files.length > 1 && !m.lyrics_locked?.said) f.push(`시안 ${files.length}차 — 둘째 차례부터는 가사 확정 뒤(make.json lyrics_locked = { said, at, file }). 가사는 읽어서 고르고, 소리만 바꿔 보는 차례도 확정 뒤에`);
    if (new Set(calls.map(c => c.style)).size < 2) f.push('스타일이 하나뿐 — 검증된 A·C 두 스타일(CRAFT 6절)');
    // 관리자가 가사로 한 안을 골랐으면(make.json one_draft = { said, at }) 한 안 × 스타일 2개로 충분 — kingdom:2 2안(2026-12-13 「가사만 보면 2안이 맘에 들어」)
    if (new Set(calls.map(c => c.lyrics)).size < 2 && !m.one_draft?.said && !m.lyrics_locked?.said) f.push('가사안이 하나뿐 — 2–3안(CRAFT 7절), 관리자가 한 안을 골랐으면 make.json one_draft = { said, at }');
    return f; },
  pick: C => { const p = M(C).pick, f = [];
    if (!p?.first) return ['make.json pick 없음 — 두 분의 1·2위와 이유(song.mjs feedback으로 받은 말 그대로)'];
    for (const k of ['clip', 'second', 'by', 'said', 'why']) if (!p[k]) f.push(`pick.${k} 없음`);
    if (!p.draft?.file || !p.draft?.id) f.push('pick.draft {file, id} 없음 — 고른 곡의 가사안');
    else if (!pickedDraft(C)) f.push(`pick.draft ${p.draft.file} 안 ${p.draft.id}를 못 찾음`);
    return f; },
  master: C => { const m = M(C), f = [], S = C.S;
    if (!m.pick?.clip) return ['pick 먼저'];
    if (S.clip !== m.pick.clip) f.push(`song.json clip ${S.clip || '없음'} ≠ 고른 곡 ${m.pick.clip}`);
    if (!S.audio || !existsSync(join(MOTION, '..', S.audio))) f.push('song.json audio 파일 없음 — 공식 다운로드(WAV 권장)로 받아 곡 폴더 audio/에');
    if (V3(C)) f.push(...qcGate(C, 'main', S.finish));
    if (!m.master?.download) f.push('make.json master.download 없음 — 공식 다운로드 기록(언제·형식·관리자 OK, CRAFT 7절)');
    if (!(J(C.path('theme-song.json'))?.sections || []).length) f.push('theme-song.json sections 없음 — Suno audio-analysis·lyrics-alignment로 구간');
    const d = pickedDraft(C), hook = d?.sections.find(s => s.kind === 'chorus')?.lines[0]?.replace(/[,.!?]+$/, '');
    if (!S.title) f.push('song.json title 없음 — 후렴 첫 줄(CRAFT 9절)');
    else if (hook && S.title !== hook && !S.title_reason) f.push(`제목 「${S.title}」 ≠ 후렴 첫 줄 「${hook}」 — 다르게 갈 이유가 있으면 song.json title_reason`);
    return f; },
  lyrics: C => { const f = [];
    if (!C.timing) f.push('mv-lyrics.json 없음 — node motion/films/song/lyrics.mjs {film}');
    if (!C.lyrics) f.push('lyrics.json 없음');
    else { if (C.lyrics.sung?.length !== C.timing?.length) f.push(`lyrics.json sung ${C.lyrics.sung?.length} ≠ 가사 줄 ${C.timing?.length} — lyrics.mjs 다시`);
      if (!C.lyrics.lines.some(l => l.echo)) f.push('echo(성경 구절)가 한 줄도 없다 — 번역이 그 성경 낱말을 따르려면 손으로 적는다'); }
    if (C.timing) for (let i = 1; i < C.timing.length; i++) if (C.timing[i].a < C.timing[i - 1].b - .01) f.push(`가사 줄 겹침: ${C.timing[i - 1].text} / ${C.timing[i].text}`);
    return f; },
  edit: C => { const f = [], E = C.edit; if (!E) return ['mv-edit.json 없음'];
    let at = 0; for (const [i, [a, b, src]] of E.shots.entries()) { if (Math.abs(a - at) > .01) f.push(`장면 틈/겹침 ${at}→${a}`); at = b;
      const len = b - a + (i < E.shots.length - 1 ? E.xfade : 0); if (!E.renders.some(([, s, t]) => src >= s - .01 && src + len <= t + .05)) f.push(`장면 ${a}–${b}(본편 ${src}) 을 담은 렌더 없음`); }
    if (Math.abs(at - E.duration) > .05) f.push(`장면이 곡 끝(${E.duration})까지 안 감: ${at}`);
    const ids = new Set(C.lyrics?.lines.map(l => l.id));
    for (const [n, s] of Object.entries(E.shorts || {})) { const len = s.b - s.a;
      if (len < 15 || len > 60) f.push(`쇼츠 ${n} 길이 ${len.toFixed(1)}초 (15–60)`); if (!ids.has(s.hook)) f.push(`쇼츠 ${n} hook ${s.hook} 가사 줄 id 아님`); if (!s.cover) f.push(`쇼츠 ${n} cover 없음`); }
    // 쇼츠 조각은 기본으로 만들지 않는다 — 세로는 전곡 하나(관리자 2026-12-21). 따로 만들 때만 아래 길이·hook·cover를 본다.
    return f; },
  render: C => { const f = []; for (const o of ['h', 'v']) for (const [n] of C.edit.renders) if (!existsSync(join(C.work, `${o}-${n}.mp4`))) f.push(`${o}-${n}.mp4 없음 — song/render.mjs {film} ${o} ${n}`); return f; },
  build: C => { const f = [], F = files(C), src = Math.max(mt(C.path('mv-edit.json')), mt(C.path('mv-lyrics.json')));
    for (const [k, p] of Object.entries(F)) { if (!existsSync(p)) { if (!rec(C, k)?.id) f.push(`${k}: ${p} 없음`); continue; }
      if (mt(p) < src && !rec(C, k)?.id) f.push(`${k}: 편집표·가사보다 오래됨 — 다시 만들기`); }
    if (existsSync(F.single) && Math.abs(dur(F.single) - C.edit.duration) > .2) f.push(`single 길이 ${dur(F.single)} ≠ ${C.edit.duration}`);
    if (existsSync(F.loop60) && dur(F.loop60) < (C.S.loop_minutes || 60) * 60) f.push('loop가 정한 분보다 짧다');
    if (existsSync(F.vfull) && dur(F.vfull) > 180) f.push(`vfull ${dur(F.vfull).toFixed(1)} s > 180 — 릴스 추천은 3분 이하만`);
    for (const k of ['single', 'vfull']) if (existsSync(F[k]) && existsSync(F[k + '-1440']) && mt(F[k + '-1440']) < mt(F[k])) f.push(`${k}-1440이 ${k}보다 오래됨 — upload-copy.mjs 다시`);
    return f; },
  thumbs: C => { const T = J(C.path('thumbs.json')); if (!T) return ['thumbs.json 없음'];
    const need = [...(T.h || []).map(x => x.name), T.loop?.name, ...(T.v || []).map(x => x.name)].filter(Boolean);
    const f = need.filter(n => !existsSync(C.path(`thumbs/${n}.jpg`))).map(n => `thumbs/${n}.jpg 없음 — py motion/films/song/thumbs.py {film}`);
    for (const [n, s] of Object.entries(C.edit.shorts || {})) if (!(T.v || []).some(v => v.name === s.cover)) f.push(`쇼츠 ${n} cover ${s.cover}가 thumbs.json v에 없음`);
    return f; },
  sheet: C => { const Y = J(C.path('youtube.json')), S = J(C.path('social.json')), K = J(C.path('comments.json')), f = [];
    if (!Y || !S || !K) return ['youtube.json·social.json·comments.json 없음 — node motion/films/song/sheet.mjs {film}'];
    for (const k of vids(C)) { if (!Y[k]) f.push(`youtube.json ${k} 없음`); else if (/올린 뒤 채워짐/.test(Y[k].description) && rec(C, 'single')?.id) f.push(`${k} 설명에 빈 링크 — sheet.mjs 다시`); }
    if (mt(C.path('youtube.json')) < Math.max(mt(C.path('song.json')), ...readdirSync(C.path('i18n')).map(x => mt(C.path('i18n/' + x))), mt(join(MOTION, 'youtube/uploaded.json')) - 1)) f.push('youtube.json이 song.json·번역·uploaded.json보다 오래됨 — sheet.mjs 다시');
    return f; },
  upload: C => ['single', 'loop60'].filter(k => !rec(C, k)?.id).map(k => `${k} 안 올림 — 스튜디오 studio-upload.js (entry = youtube.json ${k}), 비공개`)
    // AI-made music must carry YouTube's altered/synthetic label (policy 14328491; 2026-12-10 research, CRAFT.md 10절) — studio-upload.js ai:true sets it
    .concat(vids(C).filter(k => rec(C, k)?.id && rec(C, k).ai !== true).map(k => `${k}: AI 표시('변경·합성 콘텐츠' 예) 없음 — 올릴 때 studio-upload.js ai:true, 이미 올린 것은 관리자 OK 뒤 바꾸고 uploaded.json ai:true`)),
  publish: C => { const f = ['single', 'loop60'].filter(k => rec(C, k)?.status !== 'public').map(k => `${k} 공개 아님 (${rec(C, k)?.status || '없음'})`);
    if (!C.S.playlist) f.push('재생목록 없음 — yt-api.mjs playlist-new / playlist-add (이름: 한국 「노래 모아 보기」·국제 「Songs — Bible in One Scroll」 — 관리자 2026-12-21, 주제곡 아닌 노래도 들어감)'); return f; },
  // 서로 가리키기(관리자 2026-12-17 「싹 다 그렇게 해」 — README §11 노래 링크 규칙). 허브 = 본편 가로(공개됐으면), 아니면 14분 해설판.
  // 가로 노래(원곡·1시간·기타): 설명 첫 줄·고정 댓글 첫 줄 = 허브, 최종 화면 4칸 = 허브 + 다른 판 둘 + 구독, 카드 = 허브(마지막 후렴 즈음).
  // 노래 쇼츠 조각: 관련 동영상 = 원곡. 세로 전곡 쇼츠: 관련 동영상 = 허브. 인스타: 캡션에 허브 제목(글), 스레드: 허브 링크 줄(게시 뒤면 답글).
  links: C => { const f = [], H = hubOf(C.film, C.S.film_title), long = k => ['single', 'loop60', 'guitar'].includes(k);
    for (const k of vids(C)) { const r = rec(C, k); if (!r?.id) continue;
      if (r.hub !== H.id) f.push(`${k}: ${H.kind === 'film' ? '본편' : '14분 영상'} ${H.id}을 아직 안 가리킴 — sheet.mjs {film} api ${k} + 고정 댓글 첫 줄${long(k) ? ' + 최종 화면·카드' : ''} → uploaded.json hub`);
      if (!r.desc_at) f.push(`${k}: 설명(서로 가리키는 링크) 안 올림 — sheet.mjs {film} api ${k}`);
      if (!r.pinned_comment && r.status === 'public') f.push(`${k}: 고정 댓글 없음 — comments.json ${k}, 스튜디오 studio-comment.js`);
      if (k.startsWith('short-') && r.related !== 'single') f.push(`${k}: 관련 동영상 = 원곡 아님`);
      if (k === 'vfull' && !r.thumbnail_at) f.push('vfull: 썸네일 없음(유튜브가 가사 장면을 골라 씀) — yt-api.mjs thumbnail <id> thumbs/VF-full.jpg → uploaded.json thumbnail_at');
      if (k === 'vfull' && r.related_id !== H.id) f.push(`vfull: 관련 동영상 = 허브(${H.id}) 아님 — studio-related.js`);
      if (long(k)) { const items = (r.end_screen?.items || []).join(' ');
        if (!items.includes(H.id)) f.push(`${k}: 최종 화면에 허브 ${H.id} 없음 — 스튜디오(원곡에서 가져오기 → 자기 칸을 다른 판으로)`);
        if (!/구독/.test(items)) f.push(`${k}: 최종 화면에 구독 없음`);
        if (!(r.cards || []).some(c => c.to === H.id)) f.push(`${k}: 허브 카드 없음 — 스튜디오 카드(마지막 후렴 즈음, 시각은 분:초:프레임)`); } }
    const rv = C.S.links_review;   // 2주 뒤 최종 화면·카드 요소별 클릭률로 안 눌리는 칸 바꾸기(관리자 2026-12-17)
    if (rv?.at && !rv.done && new Date() >= new Date(rv.at)) f.push(`클릭률 점검 날(${rv.at}) — 유튜브 분석 최종 화면·카드 요소별 클릭률 → 안 눌리는 칸 바꾸고 song.json links_review.done`);
    const So = J(C.path('social.json')) || {};
    for (const [pl, arr] of Object.entries({ instagram: So.instagram || [], threads: So.threads || [] }))
      for (const x of arr) if (x.published && !x.archived && !x.hide && !x.caption_edited && !x.replied && !x.hub_posted)
        f.push(`${pl} ${x.scene}: 허브 줄 없음 — ${pl === 'threads' ? '답글로 social.json hub_line(→ replied)' : '캡션 수정(→ caption_edited)'}`);
    return f; },
  shorts: C => { const f = [], So = J(C.path('social.json')) || {};   // 세로 전곡 하나가 세 곳에(관리자 2026-12-21 — 조각 쇼츠는 만들지 않음)
    if (!rec(C, 'vfull')?.id) f.push('세로 전곡: 유튜브 안 올림(uploaded.json key vfull)');
    for (const p of ['instagram', 'threads']) if (!(So[p] || []).find(x => x.scene === 'vfull')?.published) f.push(`세로 전곡: ${p} 게시 기록 없음(social.json scene vfull)`);
    for (const n of Object.keys(C.edit.shorts || {})) { const r = rec(C, 'short-' + n), at = r?.publish_at;
      if (!r?.id) { f.push(`쇼츠 ${n}: 유튜브 안 올림/예약 안 함`); continue; }
      if (at && isSundayKST(at)) f.push(`쇼츠 ${n}: 주일(KST) 공개 ${at}`);
      for (const p of ['instagram', 'threads']) if (!(So[p] || []).find(x => x.scene === n)?.published) f.push(`쇼츠 ${n}: ${p} 게시/예약 기록 없음`); }
    return f; },
  captions: C => { const f = [], L = LANGS().filter(c => c !== 'ko'), ok = new Set(C.S.captions?.ok || []), bl = C.S.captions?.blocked || {};
    const miss = L.filter(c => !existsSync(C.path(`i18n/${c}.json`))); if (miss.length) f.push(`번역 없음: ${miss.join(' ')} — briefs/translate.md`);
    const unrev = L.filter(c => !ok.has(c) && !bl[c]); if (unrev.length) f.push(`검수 정리 안 됨: ${unrev.join(' ')} — briefs/review.md, HIGH/MED 고친 뒤 song.json captions.ok`);
    for (const k of vids(C)) { const r = rec(C, k); if (!r?.id) continue; const have = new Set(r.captions || []);
      const need = ['ko', ...ok].filter(c => !have.has(c)); if (need.length) f.push(`${k}: 자막 안 올림 ${need.join(' ')}`);
      const loc = new Set(r.localizations || []); const nl = [...ok].filter(c => !loc.has(c)); if (nl.length) f.push(`${k}: 번역 제목·설명 안 올림 ${nl.join(' ')} — sheet.mjs {film} api`);
      if (have.size && !r.asr_off) f.push(`${k}: 자동 자막 안 지움 — yt-api.mjs asr-off`);
      // YouTube makes the ASR track again after processing / going public (2026-12-10 1시간 반복에 한국어 자동 자막이 다시 생김, 관리자 "공정에 넣어줘")
      // → a second pass the day after it is public; studio health flags it and queue.mjs writes asr_off.again (rules asr-off-all)
      else if (have.size && !r.asr_off?.again) f.push(`${k}: 자동 자막 두 번째 확인 안 함 — 공개 다음 날 yt-api.mjs asr-off ${r.id} (uploaded.json asr_off.again)`); }
    return f; },
  // 18. 악보 — 교회·사람들이 부르고 연주하게(관리자 2026-12-15 「교회나 사람들이 연주할수 있는 악보로」 → 「주제곡 만들면 같이 전부 준비되도록 도구로」)
  score: C => { const f = [], S = C.path('score'), pdfs = existsSync(S) ? readdirSync(S).filter(x => x.endsWith('.pdf')) : [];
    if (!existsSync(C.path('lyrics-alignment.json')) || !C.timing) return ['가사 시각 먼저(7. lyrics) — 채보는 음절 시각으로 한다'];
    const audio = C.path('audio'); if (!existsSync(join(audio, 'stem-vocals.mp3')) && !existsSync(join(audio, 'vocals.mp3'))) f.push('목소리 트랙 없음 — Suno stems(목소리·반주) 공식 다운로드를 곡 폴더 audio/에(관리자 다운로드 OK)');
    if (!pdfs.some(x => x.startsWith('멜로디'))) f.push('멜로디·코드 악보 PDF 없음 — node motion/films/song/score/make.mjs {film}');
    if (!pdfs.some(x => x.startsWith('기타'))) f.push('기타 코드 악보 PDF 없음 — make.mjs');
    const src = Math.max(mt(C.path('mv-lyrics.json')), mt(C.path('theme-song.json')), mt(join(S, 'fixes.json')));
    for (const p of pdfs) if (mt(join(S, p)) < src) f.push(`${p}가 가사 시각·구간·고친 곳보다 오래됨 — make.mjs 다시`);
    const lic = J(join(S, 'sheet.json'))?.licence || ''; if (/^\[초안\]/.test(lic)) f.push('이용 범위 글이 [초안] — 관리자가 정한 문구를 score/sheet.json licence에(교회 복사·연주 허락 범위, 판매 여부)');
    return f; },
  // 19. 기타 버전 — 같은 곡을 어쿠스틱 기타 한 대로(노래·연주곡), Suno 커버(원곡 선율 유지)
  // 20. 다른 언어로 부르는 판(관리자 2026-12-17 「해외 채널은 B로 가자」) — versions/<code>/lyrics-<code>.md → 세 검토 → sketches.json(pick) → version.json → 국제 채널 기록
  sung: C => { const f = [], vd = C.path('versions'), codes = existsSync(vd) ? readdirSync(vd).filter(d => existsSync(join(vd, d, `lyrics-${d}.md`))) : [];
    if (!codes.length) return ['부르는 판 없음 — tasks/sung.md (해외 채널은 처음부터 노래판)'];
    for (const c of codes) { const md = readFileSync(join(vd, c, `lyrics-${c}.md`), 'utf8'), sk = J(join(vd, c, 'sketches.json'));
      if (!/## 세 검토/.test(md)) f.push(`${c}: 세 검토 기록 없음(관점·작사가·청중)`);
      if (!sk?.sketches?.length) f.push(`${c}: Suno 커버 시안 없음 — sketches.json`); else if (!sk.pick) f.push(`${c}: 두 분이 듣고 고르기(sketches.json pick)`);
      else if (V3(C) && qcGate(C, c, C.S.finish_versions?.[c]).length) f.push(...qcGate(C, c, C.S.finish_versions?.[c]).map(x => `${c}: ${x}`));
      else if (!J(join(vd, c, 'version.json'))) f.push(`${c}: 고른 곡 다운로드(OK) → version.mjs(다른 언어는 줄 순서로 짝 — tasks/sung.md 5)`);
      if (!C.up.find(u => u.key === `sung-${c}`)) f.push(`${c}: 국제 채널 올리기 기록 없음(uploaded.json key sung-${c})`); }
    return f; },
  guitar: C => { const g = J(C.path('theme-song.json'))?.guitar, f = [];
    if (!g) return ['theme-song.json guitar 없음 — song.mjs task {film} guitar (Suno 커버 노래·연주곡 각 2곡)'];
    for (const k of ['vocal', 'instrumental']) if (!g[k]?.clips?.length) f.push(`guitar.${k} 시안 없음`);
    if (!g.pick) f.push('guitar.pick 없음 — 관리자가 듣고 고른 것 {vocal: 라벨, instrumental: 라벨, said}');
    // 노래 영상(관리자 2026-12-16 「영상으로 만들어서 빈손 기타 버전으로 등록하자」): 고른 판(빠르기 바꿨으면 tempo_stretch.pick) → versions/guitar → 가로·세로·1440 사본
    const V = J(C.path('versions/guitar/version.json'));
    if (g.pick && V3(C)) f.push(...qcGate(C, 'guitar', C.S.finish_versions?.guitar));
    if (g.pick && !V) f.push('versions/guitar 없음 — song/version.mjs {film} guitar <음원> <정렬> <배율> "… · 기타 버전" (tasks/guitar.md)');
    if (V) { if (!existsSync(join(ROOT, V.audio))) f.push(`기타판 음원 ${V.audio} 없음 — 고른 곡 공식 다운로드(관리자 OK)`);
      for (const x of ['', '-vfull', '-1440', '-vfull-1440']) if (!existsSync(join(OUT, `${C.S.work}-guitar${x}.mp4`))) f.push(`${C.S.work}-guitar${x}.mp4 없음 — build.mjs {film}@guitar single·vfull, upload-copy.mjs`); }
    return f; },
};

export const STAGES = [
  { id: 'brief', n: 1, name: '곡 설계서(마음 한 줄·대비·사건·훅·기준곡)', approve: '관리자가 방향 OK' },
  { id: 'draft', n: 2, name: '가사 2–3안', run: [['node', 'motion/films/song/lyric-stats.mjs', '{film}']] },
  { id: 'vet', n: 3, name: '세 검토(관점·작사가·듣는 사람) → 고친 판' },
  { id: 'sketch', n: 4, name: '가사안 × 스타일 2개 생성(Suno Pro)', approve: '관리자가 비용 OK (Suno 크레딧)' },
  { id: 'pick', n: 5, name: '두 분이 듣고 1·2위와 이유' },
  { id: 'master', n: 6, name: '고른 곡 받기·구간·제목(= 후렴 첫 줄)', approve: '관리자가 다운로드 OK' },
  { id: 'lyrics', n: 7, name: '가사 시각·줄 id', run: [['node', 'motion/films/song/lyrics.mjs', '{film}']] },
  { id: 'edit', n: 8, name: '장면 편집표', approve: null },
  { id: 'render', n: 9, name: '글자 없는 화면(가로·세로)', run: [['node', 'motion/films/song/render.mjs', '{film}', 'h'], ['node', 'motion/films/song/render.mjs', '{film}', 'v']] },
  { id: 'build', n: 10, name: '한 번·1시간·전곡 세로 만들기 + 유튜브 1440p 사본', run: [['node', 'motion/films/song/build.mjs', '{film}', 'single'], ['node', 'motion/films/song/build.mjs', '{film}', 'loop'], ['node', 'motion/films/song/build.mjs', '{film}', 'shorts'], ['node', 'motion/films/song/build.mjs', '{film}', 'vfull'], ['node', 'motion/films/song/build.mjs', '{film}', 'upload-copy']] },
  { id: 'thumbs', n: 11, name: '썸네일·세로 표지', run: [['py', 'motion/films/song/thumbs.py', '{film}']] },
  { id: 'sheet', n: 12, name: '올릴 글(서로 가리키는 링크)', run: [['node', 'motion/films/song/sheet.mjs', '{film}']] },
  { id: 'upload', n: 13, name: '비공개 올리기(AI 표시) → 일부 공개로 관리자 확인', approve: '관리자가 일부 공개로 보고 OK' },
  { id: 'publish', n: 14, name: '공개 + 재생목록', approve: '관리자가 공개 OK (주일 KST 아님)' },
  { id: 'links', n: 15, name: '서로 가리키기(설명·고정 댓글·최종 화면·관련 동영상)' },
  { id: 'shorts', n: 16, name: '세로 전곡 올리기(유튜브 쇼츠·인스타·스레드)' },
  { id: 'captions', n: 17, name: '27개 언어 가사 자막 + 번역 제목·설명', run: [['node', 'motion/films/song/captions.mjs', '{film}'], ['node', 'motion/films/song/sheet.mjs', '{film}']] },
  { id: 'score', n: 18, name: '악보(멜로디·코드 PDF · 기타 코드 PDF) — 7. 가사 시각 뒤 언제든', run: [['node', 'motion/films/song/score/make.mjs', '{film}']], approve: '반주자(사람)가 check.mp3를 들으며 확인' },
  { id: 'guitar', n: 19, name: '기타 버전(노래·연주곡) — 6. 전곡 뒤 언제든', approve: '관리자가 비용 OK (Suno 크레딧 약 20)' },
  { id: 'sung', n: 20, name: '다른 언어로 부르는 판(해외 채널) — 6. 전곡 뒤 언제든', approve: '관리자가 비용 OK · 고르기 · 다운로드 OK' },
];
