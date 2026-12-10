// 주제곡 공정의 단계와 관문 — song.mjs가 읽는다. 관문은 파일·기록을 보고 ✓/✗와 이유를 낸다(사람 기억이 아니라 코드가 쥔다).
import { existsSync, statSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { OUT, J, MOTION, isSundayKST } from './lib.mjs';

const mt = f => existsSync(f) ? statSync(f).mtimeMs : 0;
const dur = f => +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim();
const LANGS = () => J(join(MOTION, 'films/pipeline/targets.json')).captions.langs;
const vids = C => ['single', 'loop60', ...Object.keys(C.edit?.shorts || {}).map(n => 'short-' + n)];
const rec = (C, k) => C.up.find(u => u.key === k);
const files = C => ({ single: join(OUT, `${C.S.work}.mp4`), loop60: join(OUT, `${C.S.work}-${C.S.loop_minutes || 60}min.mp4`),
  ...Object.fromEntries(Object.keys(C.edit?.shorts || {}).map(n => ['short-' + n, join(OUT, `${C.S.work}-short-${n}.mp4`)])) });

export const GATES = {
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
    if (!Object.keys(E.shorts || {}).length) f.push('쇼츠가 하나도 없다 — 후렴·이야기 대목 2–3개(관리자 2026-12-10 「숏츠 한두 개 더」)');
    return f; },
  render: C => { const f = []; for (const o of ['h', 'v']) for (const [n] of C.edit.renders) if (!existsSync(join(C.work, `${o}-${n}.mp4`))) f.push(`${o}-${n}.mp4 없음 — song/render.mjs {film} ${o} ${n}`); return f; },
  build: C => { const f = [], F = files(C), src = Math.max(mt(C.path('mv-edit.json')), mt(C.path('mv-lyrics.json')));
    for (const [k, p] of Object.entries(F)) { if (!existsSync(p)) { if (!rec(C, k)?.id) f.push(`${k}: ${p} 없음`); continue; }
      if (mt(p) < src && !rec(C, k)?.id) f.push(`${k}: 편집표·가사보다 오래됨 — 다시 만들기`); }
    if (existsSync(F.single) && Math.abs(dur(F.single) - C.edit.duration) > .2) f.push(`single 길이 ${dur(F.single)} ≠ ${C.edit.duration}`);
    if (existsSync(F.loop60) && dur(F.loop60) < (C.S.loop_minutes || 60) * 60) f.push('loop가 정한 분보다 짧다');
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
  upload: C => ['single', 'loop60'].filter(k => !rec(C, k)?.id).map(k => `${k} 안 올림 — 스튜디오 studio-upload.js (entry = youtube.json ${k}), 비공개`),
  publish: C => { const f = ['single', 'loop60'].filter(k => rec(C, k)?.status !== 'public').map(k => `${k} 공개 아님 (${rec(C, k)?.status || '없음'})`);
    if (!C.S.playlist) f.push('재생목록 없음 — yt-api.mjs playlist-new / playlist-add (이름은 관리자가: 「주제곡 모아 보기」)'); return f; },
  links: C => { const f = [];
    for (const k of vids(C)) { const r = rec(C, k); if (!r?.id) continue;
      if (!r.desc_at) f.push(`${k}: 설명(서로 가리키는 링크) 안 올림 — sheet.mjs {film} api ${k}`);
      if (!r.pinned_comment) f.push(`${k}: 고정 댓글 없음 — comments.json ${k}, 스튜디오 studio-comment.js`);
      if (k.startsWith('short-') && r.related !== 'single') f.push(`${k}: 관련 동영상 = 전곡 아님`);
      if (k === 'single' && !r.end_screen) f.push('single: 최종 화면(1시간 + 재생목록) 없음 — 스튜디오');
      if (k === 'loop60' && !r.end_screen) f.push('loop60: 최종 화면(한 번 듣기) 없음 — 스튜디오'); }
    return f; },
  shorts: C => { const f = [], So = J(C.path('social.json')) || {};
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
};

export const STAGES = [
  { id: 'lyrics', n: 1, name: '가사 시각·줄 id', run: [['node', 'motion/films/song/lyrics.mjs', '{film}']] },
  { id: 'edit', n: 2, name: '장면 편집표·쇼츠 고르기', approve: null },
  { id: 'render', n: 3, name: '글자 없는 화면(가로·세로)', run: [['node', 'motion/films/song/render.mjs', '{film}', 'h'], ['node', 'motion/films/song/render.mjs', '{film}', 'v']] },
  { id: 'build', n: 4, name: '한 번·1시간·쇼츠 만들기', run: [['node', 'motion/films/song/build.mjs', '{film}', 'single'], ['node', 'motion/films/song/build.mjs', '{film}', 'loop'], ['node', 'motion/films/song/build.mjs', '{film}', 'shorts']] },
  { id: 'thumbs', n: 5, name: '썸네일·세로 표지', run: [['py', 'motion/films/song/thumbs.py', '{film}']] },
  { id: 'sheet', n: 6, name: '올릴 글(서로 가리키는 링크)', run: [['node', 'motion/films/song/sheet.mjs', '{film}']] },
  { id: 'upload', n: 7, name: '비공개 올리기 → 일부 공개로 관리자 확인', approve: '관리자가 일부 공개로 보고 OK' },
  { id: 'publish', n: 8, name: '공개 + 재생목록', approve: '관리자가 공개 OK (주일 KST 아님)' },
  { id: 'links', n: 9, name: '서로 가리키기(설명·고정 댓글·최종 화면·관련 동영상)' },
  { id: 'shorts', n: 10, name: '쇼츠 하루 하나 예약(유튜브·인스타·스레드)' },
  { id: 'captions', n: 11, name: '27개 언어 가사 자막 + 번역 제목·설명', run: [['node', 'motion/films/song/captions.mjs', '{film}'], ['node', 'motion/films/song/sheet.mjs', '{film}']] },
];
