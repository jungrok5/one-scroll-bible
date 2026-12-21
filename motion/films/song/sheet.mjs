// 올릴 글 — 제목·설명·태그·고정 댓글·인스타·스레드 글을 영상마다, 서로 촘촘히 가리키게 (관리자 2026-12-10 「숏츠에는 노래 전체 듣기 링크,
// 주제곡에는 1시간 반복 듣기 링크 — 서로서로 촘촘하게 가리키도록, 1시간 반복 듣기가 제일 좋아」 · 「첫 댓글이나 설명 같은 거 활용해줘 영상처럼」)
//   node motion/films/song/sheet.mjs <film>                → theme/youtube.json · comments.json · social.json (한국어 + 검수 통과한 언어의 localizations)
//   node motion/films/song/sheet.mjs <film> comment-api [키…] [--dry] → 채널의 고정 댓글 글만 comments.json 것으로 고침(comments.update 50단위 — 고정은 그대로)
//        (2026-12-18 「🎼 악보·MR」 줄 — 브라우저 수정은 메뉴 실제 클릭이 필요해 느리다)
//   node motion/films/song/sheet.mjs <film> api [키…] [--dry] [--thumbs] → 올린 영상의 제목·설명·태그·localizations를 유튜브에 (한국어 채널, 50단위/편)
//        --thumbs: 가로 영상(single·loop60)의 썸네일도 다시 올린다(thumbs/ 를 다시 만든 뒤 — 제목을 바꿨을 때)
// 가리키는 길 (모든 길은 1시간 반복으로 모인다):
//   쇼츠 → 설명 첫 줄 전곡 · 둘째 줄 1시간, 관련 동영상 = 전곡(스튜디오), 고정 댓글 전곡 + 1시간
//   한 번 듣기 → 설명 첫 줄 1시간, 고정 댓글 1시간 + 재생목록, 최종 화면 = 1시간 + 재생목록(스튜디오)
//   1시간 → 설명 첫 줄 한 번 듣기(가사) + 재생목록, 고정 댓글 같은 것, 최종 화면 = 한 번 듣기
//   스레드 → 본문 전곡 + 1시간 · 인스타 → 링크가 안 눌리므로 「유튜브에서 '<곡> 1시간 반복 듣기'」 글
// 번역 언어: song.json captions.ok(원어민 검수 HIGH/MED 정리 끝난 언어)만 localizations에 넣는다.
import { join } from 'node:path';
import { readFileSync, utimesSync, existsSync } from 'node:fs';
import { song, J, W, ROOT, MOTION, kst, isSundayKST, hubOf } from './lib.mjs';
import { accessToken } from '../../youtube/yt-token.mjs';
import { targets as dlTargets, seriesIds, withList, withSub } from '../../youtube/desc-links.mjs';

const argv = process.argv.slice(2), dry = argv.includes('--dry'), thumbs = argv.includes('--thumbs'), [film, cmd, ...keys] = argv.filter(a => !a.startsWith('--'));
const C = song(film), E = C.edit, S = C.S, L = C.lyrics;
const I = code => J(C.path(`i18n/${code}.json`));
const ok = ['ko', ...(S.captions?.ok || [])].filter(c => I(c));
const id = key => C.up.find(u => u.key === key)?.id;
const yt = v => v ? `https://youtu.be/${v}` : '(올린 뒤 채워짐)', PL = S.playlist ? `https://www.youtube.com/playlist?list=${S.playlist}` : '';
const YV = { en: 59 }, yv = code => YV[code] ?? J(join(ROOT, 'i18n', `${code}.json`))?.yv;
// 읽을 본문 = song.json bible_ref(USFM) — 없으면 「빈손」의 누가복음 5:1–11 (2026-12-21까지 여기 박혀 있었다)
const REF = S.bible_ref || 'LUK.5.1-11';
const bible = code => code === 'ko' ? `https://bible.bskorea.or.kr/bible/NKRV/${REF}` : `https://www.bible.com/bible/${yv(code)}/${REF}`;
// 노래별 문구(i18n text): read_today(인스타·스레드 「오늘 읽어 볼 말씀」), full_from(세로 전곡 「어디서 온 노래」 — 본편 없는 노래는 film_title 「주제곡」 대신),
// care(한국어만 — 마음이 힘든 사람에게 상담 전화, 「그만하고 싶은가요」처럼 삶을 그만두는 말로 들릴 수 있는 노래; 번역하지 않는다 — 나라마다 번호가 다름)
const today = t => t.read_today || '누가복음 5장 · 22장 · 요한복음 21장';
const care = (code, t) => code === 'ko' && t.care ? ['', t.care] : [];
const site = (code, medium) => code === 'ko' ? `https://one-scroll-bible.com/?lang=ko&utm_source=youtube&utm_medium=${medium}&utm_campaign=song_${film}`
  : `https://one-scroll-bible.com/${code}/?utm_source=youtube&utm_medium=${medium}&utm_campaign=song_${film}`;
const PLAY = { ko: '노래 모아 보기', en: 'All songs' };   // 재생목록 이름 따라(관리자 2026-12-21 「주제곡」→「노래」 — 주제곡 아닌 노래도 들어감)
const lyricsBlock = P => { const out = []; let prev = -1;
  C.timing.forEach((l, i) => { if (prev >= 0 && l.a - prev > 3) out.push(''); out.push(P.lines[L.sung[i]]); prev = l.b; }); return out.join('\n'); };
const HASH = (S.hashtags || [`#${S.title.replace(/\s+/g, '')}`, '#찬양', '#CCM', '#성경']).join(' ');
// 한국어 조사: 받침 있으면 a, 없으면 b (「오늘도 빈손인가요」를 / 「빈손」을)
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? a : b; };
const norm = x => x.replace(/[\s\p{P}]/gu, '');
const tail = code => code === 'ko' ? `\n\n성경 인용: 「성경전서 개역개정판」 © 대한성서공회.\n\n${HASH}` : '';
const shorts = Object.keys(E.shorts || {});
// 다른 판(기타 버전)이 공개되면 원곡·1시간이 그 판을 가리킨다 — 판끼리 서로 링크(관리자 2026-12-17). 한국어만(그 판 제목·설명이 한국어뿐).
// 말: 다른 판에서 이 곡을 가리킬 땐 「원곡」, 쇼츠·조각에서 다 들을 곳을 가리킬 땐 「전곡」.
// 허브(관리자 2026-12-17): 노래는 늘 **본편**을 먼저 가리킨다 — 본편이 공개됐으면 그 가로판, 아직이거나 본편 없는 노래면
// 「한눈에 보는 성경 이야기」 14분 첫 영상(해설판, 모든 것의 핵심). 설명 첫 줄·고정 댓글 첫 줄·최종 화면 첫 칸. 남는 자리는 판끼리 서로.
const HUB = hubOf(C.film, S.film_title);
const hub = code => code === 'ko' && HUB.id ? [`${HUB.ko}: ${yt(HUB.id)}`] : [];   // 다른 언어: 그 언어 14분 영상은 국제 채널 — 번역 공정과 함께
const hubC = code => code === 'ko' && HUB.id ? `${HUB.ko} 👉 ${yt(HUB.id)}\n` : '';
// 노래 페이지(악보·MR, /songs/<slug>/)가 공개되면 가로 영상(원곡·1시간·기타)의 설명·고정 댓글에 한 줄(관리자 2026-12-18 「응 넣어줘」).
// 한국어만(페이지가 한국어). 쇼츠(조각·세로 전곡)는 설명·댓글 링크가 안 눌려서 넣지 않는다.
const SCORE = S.page?.status === 'public' && S.page?.published ? `https://one-scroll-bible.com/songs/${S.page.slug}/?utm_source=youtube&utm_medium=video&utm_campaign=song_${film}` : '';
const sc = code => code === 'ko' && SCORE ? [`🎼 악보·MR 받기: ${SCORE}`] : [];
const scC = code => code === 'ko' && SCORE ? `\n🎼 악보·MR 받기 👉 ${SCORE}` : '';
const gtr = code => code === 'ko' && C.up.find(u => u.key === 'guitar')?.status === 'public' ? yt(id('guitar')) : '';

function text(code, key) {
  const P = I(code), t = P.text, single = yt(id('single')), loop = yt(id('loop60')), pl = PL ? `🎵 ${PLAY[code] || ''}${PLAY[code] ? ': ' : ''}${PL}` : '';
  const read = `${t.read_head}\n${t.read_refs}\n${t.read_link}: ${bible(code)}`;
  if (key === 'single') return { title: t.title_single, description: [...hub(code), `🔁 ${t.loop}: ${loop}`, ...(gtr(code) ? [`🎸 기타 버전: ${gtr(code)}`] : []), ...(pl ? [pl] : []), ...sc(code), '', t.blurb, t.intro, '', read, ...care(code, t), '', `${t.site}: ${site(code, 'video')}`, '', t.lyrics_head, lyricsBlock(P)].join('\n') + tail(code) };
  if (key === 'loop60') return { title: t.title_loop, description: [...hub(code), `▶ ${gtr(code) ? '원곡 듣기' : t.full}: ${single}`, ...(gtr(code) ? [`🎸 기타 버전: ${gtr(code)}`] : []), ...(pl ? [pl] : []), ...sc(code), '', t.loop_intro, t.blurb, t.intro, '', read, ...care(code, t), '', `${t.site}: ${site(code, 'video')}`, '', t.lyrics_head, lyricsBlock(P)].join('\n') + tail(code).replace(HASH, HASH + ' #1시간반복') };
  if (key === 'guitar') {   // 기타 버전(가로, 관리자 2026-12-16·17). 다른 언어(2026-12-18 「한국버전에는 언어 자막 넣어주고」): 번역·원어민 검수한 text.guitar·guitar_intro·title_full로
    // 제목 = 「곡 (기타 버전) | title_full의 | 뒤」 — title_single에 (기타 버전)을 끼우면 14개 언어가 100자를 넘는다(검수 2026-12-18)
    if (code !== 'ko' && !(t.guitar && t.guitar_intro && t.title_full)) return null;
    const par = /^(zh|ja)/.test(code) ? ['（', '）'] : [' (', ')'];
    const title = code === 'ko' ? t.title_single.replace(t.song, `${t.song} (기타 버전)`) : `${t.song}${par[0]}${t.guitar}${par[1]} | ${t.title_full.split(/\s?[|｜]\s?/).slice(1).join(' | ')}`;
    if ([...title].length > 100) { console.warn(`⚠ ${code} guitar 제목 ${[...title].length}자 > 100 — 뺀다: ${title}`); return null; }
    return { title, description: [...hub(code), `▶ ${code === 'ko' ? '원곡 듣기' : t.full}: ${single}`, `🔁 ${t.loop}: ${loop}`, ...(pl ? [pl] : []), ...sc(code), '',
      t.guitar_intro || `기타 한 대와 목소리로 다시 부른 「${t.song}」입니다.`, t.blurb, t.intro, '', read, '', `${t.site}: ${site(code, 'video')}`, '', t.lyrics_head, lyricsBlock(P)].join('\n') + tail(code).replace(HASH, HASH + ' #기타버전') };
  }
  if (key === 'vfull') {   // 세로 전곡(3분 안) = 유튜브 쇼츠 하나(관리자 2026-12-17 「싹 다 그렇게 해」) — 눌리는 길은 관련 동영상 하나, 그것은 허브(본편). 한국어만.
    if (code !== 'ko' && !t.title_full) return null;   // 다른 언어: 번역·검수한 text.title_full (2026-12-18)
    if (t.title_full && [...t.title_full].length > 100) { console.warn(`⚠ ${code} vfull 제목 100자 넘음`); return null; }
    return { title: t.title_full || `${t.song} — 전곡 | 「${S.film_title}」 주제곡(OST)`, description: [...hub(code), `▶ ${code === 'ko' ? '가로 영상(가사)' : t.full}: ${single}`, ...(gtr(code) ? [`🎸 기타 버전: ${gtr(code)}`] : []), `🔁 ${t.loop}: ${loop}`, ...(pl ? [pl] : []), '',
      t.blurb, t.intro, '', read, ...care(code, t), '', `${t.site}: ${site(code, 'shorts')}`, '', t.lyrics_head, lyricsBlock(P)].join('\n') + tail(code) };
  }
  const name = key.slice(6), sh = E.shorts[name], hook = P.lines[sh.hook];
  // 훅이 곡 제목과 같으면(후렴 「오늘도 빈손인가요」) 제목이 두 번 겹친다 → title_short_self
  const title = t.title_short_self && norm(hook) === norm(t.song) ? t.title_short_self : t.title_short.replace('{hook}', hook.charAt(0).toLocaleUpperCase(code) + hook.slice(1)); // 훅이 소문자로 시작하면 제목이 덜 끝난 듯 보인다 (검수 2026-12-10)
  if ([...title].length > 100) console.warn(`⚠ ${code} ${key} 제목 ${[...title].length}자 > 100 — 유튜브가 거절한다: ${title}`);
  return { title, description: [...hub(code), `🎧 ${t.full}: ${single}`, `🔁 ${t.loop}: ${loop}`, '', t.blurb, t.short_from, '', read, `${t.site}: ${site(code, 'shorts')}`].join('\n') + (code === 'ko' ? `\n\n${HASH}` : '') };
}
function comment(code, key) {
  const t = I(code).text, single = yt(id('single')), loop = yt(id('loop60'));
  if (key === 'single') return `${hubC(code)}🔁 ${t.loop} 👉 ${loop}${gtr(code) ? `\n🎸 기타 버전 👉 ${gtr(code)}` : ''}${PL ? `\n🎵 ${PLAY[code] || ''} 👉 ${PL}` : ''}${scC(code)}`;
  if (key === 'guitar') return `${hubC(code)}▶ 원곡 듣기 👉 ${single}\n🔁 ${t.loop} 👉 ${loop}${PL ? `\n🎵 ${PLAY[code] || ''} 👉 ${PL}` : ''}${scC(code)}`;
  if (key === 'loop60') return `${hubC(code)}▶ ${gtr(code) ? '원곡 듣기' : t.full} 👉 ${single}${gtr(code) ? `\n🎸 기타 버전 👉 ${gtr(code)}` : ''}${PL ? `\n🎵 ${PLAY[code] || ''} 👉 ${PL}` : ''}${scC(code)}`;
  if (key === 'vfull') return `${hubC(code)}▶ 가로 영상(가사) 👉 ${single}${gtr(code) ? `\n🎸 기타 버전 👉 ${gtr(code)}` : ''}\n🔁 ${t.loop} 👉 ${loop}`;
  return `🎧 ${t.full} 👉 ${single}\n🔁 ${t.loop} 👉 ${loop}`;
}
// 쇼츠 게시 시각: song.json shorts[이름].at 이 있으면 그대로, 없으면 schedule.start부터 하루 하나(주일 KST 건너뜀) schedule.time
function schedule() {
  const sc = S.schedule || {}, out = {}; let day = sc.start ? new Date(`${sc.start}T${sc.time || '19:00'}:00+09:00`) : null;
  for (const n of shorts) { const fixed = S.shorts?.[n]?.at; if (fixed) { out[n] = fixed; continue; }
    if (!day) { out[n] = null; continue; } while (isSundayKST(day)) day = new Date(+day + 864e5);
    out[n] = kst(day).toISOString().replace('Z', '+09:00').replace(/\.\d+/, ''); day = new Date(+day + 864e5); }
  return out;
}

const VER = J(C.path('versions/guitar/version.json'));   // 기타 버전이 있으면 가로 한 편(유튜브) + 전곡 세로(인스타·스레드)
const KEYS = ['single', 'loop60', ...shorts.map(n => 'short-' + n), ...(VER ? ['guitar'] : []), ...(S.youtube_vfull ? ['vfull'] : [])];
// 썸네일: song.json youtube_thumbs.<키> = 이름 하나 또는 [기본, 시험…](스튜디오 A/B — 가로만, 2–3장; 관리자 2026-12-21 「love」 「A랑 같이 테스트하자」).
// 없으면 「빈손」 때 이름(A-boat·G-dusk·L-boat-1h·VF-full) — 2026-12-21까지 이름이 여기 박혀 있어 다른 노래가 남의 그림을 가리켰다.
const thumb = k => { const v = S.youtube_thumbs?.[k] ?? (k === 'vfull' ? S.youtube_vfull?.thumb : null) ?? { single: 'A-boat', guitar: 'G-dusk', loop60: 'L-boat-1h', vfull: 'VF-full' }[k];
  const L = [].concat(v).map(n => `${C.rel.slice(7)}/thumbs/${n}.jpg`); return { thumbnail: L[0], ...(L.length > 1 ? { ab: L } : {}) }; };
if (!cmd) {
  const at = schedule(), Y = { _about: '올릴 글 — motion/films/song/sheet.mjs가 만든다(손으로 고치지 말 것: i18n/<code>.json·song.json을 고치고 다시 돌린다)' };
  for (const k of KEYS) {
    const ko = text('ko', k), loc = {}; for (const c of ok) if (c !== 'ko') { const x = text(c, k); if (x) loc[c] = x; }
    const short = k.startsWith('short-'), n = k.slice(6);
    // 유튜브에는 1440p 사본(<file>-1440.mp4, 본편 규칙 upload-1440) — 기타 버전부터(이미 올린 것은 1080 그대로)
    // 원곡·세로 전곡도 1440 사본이 있으면 그것(build.mjs upload-copy — 「love」부터; 「빈손」은 이미 1080으로 올림 → id 있으면 그대로)
    const upf = C.up.find(u => u.key === k)?.file, hi = b => (/^[\w.-]+\.mp4$/.test(upf || '') && upf) || (id(k) ? `${b}.mp4` : null) || (existsSync(join(MOTION, 'out', `${b}-1440.mp4`)) ? `${b}-1440.mp4` : `${b}.mp4`);   // 올린 뒤엔 올린 파일(uploaded.json file)
    const file = short ? `${S.work}-short-${n}.mp4` : k === 'vfull' ? hi(`${S.work}-vfull`) : k === 'single' ? hi(S.work) : k === 'guitar' ? `${S.work}-guitar-1440.mp4` : `${S.work}-${S.loop_minutes || 60}min.mp4`;
    Y[k] = { id: id(k) || null, path: `out/${file}`, file,
      ...(short ? { publish_at: at[n], related: 'single' } : k === 'vfull' ? { publish_at: null, related: 'hub', related_id: HUB.id, ...thumb(k) } : thumb(k)),
      category: '10',   // 노래는 음악 분류(관리자 2026-12-17 「이미 올린 세 영상도 음악으로 바꿔 줘」 — 그 전엔 27 교육)
      title: ko.title, description: ko.description, tags: S.tags || [], localizations: loc };
  }
  // 유튜브 기능(rule yt-surfaces, desc-links.mjs): 본편 링크에 ?list=「본편 모아 보기」 + 긴 영상 설명에 구독 줄 — 여기서도 같이 써야
  // api·comment-api가 덮어써서 지우지 않는다(2026-12-21 재생목록 문구를 고치다 한 번 지웠다). 한국어 기본 설명·댓글만(desc-links와 같게).
  const DL = new Set(dlTargets().map(x => x[1])), linkL = (s, vid) => withList(s, seriesIds().filter(x => x !== vid));
  for (const k of KEYS) { const vid = id(k); if (vid && DL.has(vid) && Y[k]?.description) Y[k].description = withSub(linkL(Y[k].description, vid)); }
  W(C.path('youtube.json'), Y);
  W(C.path('comments.json'), Object.fromEntries(KEYS.map(k => { const vid = id(k), c = comment('ko', k); return [k, { id: vid || null, ko: vid && DL.has(vid) && c ? linkL(c, vid) : c }]; })));
  const ig = [], th = []; const t = I('ko').text;
  // 허브(본편, 없으면 14분)가 먼저(관리자 2026-12-17): 인스타는 캡션 링크가 안 눌려 제목만 글로(첫 줄 = 노래 제목 다음 줄), 스레드는 첫 링크 줄.
  // 이미 게시한 스레드 글은 고칠 수 없어(게시 15분 뒤) 같은 줄을 답글로 단다 → social.json replied.
  const hubIG = HUB.id ? (HUB.kind === 'film' ? `${HUB.ko} — 유튜브 「${t.channel}」에서\n` : `🎬 성경 전체 이야기 14분 영상 — 유튜브 「${t.channel}」에서\n`) : '';
  const hubTH = HUB.id ? `${HUB.ko} 👉 ${yt(HUB.id)}\n` : '';
  shorts.forEach((n, i) => { const sh = E.shorts[n], hook = I('ko').lines[sh.hook], base = { n: i + 1, scene: n, at: at[n], video: `motion/out/${S.work}-short-${n}.mp4`, cover: `${C.rel}/thumbs/${sh.cover}.jpg` };
    const head = `${hook}\n\n${t.blurb}\n${t.short_from}\n\n오늘 읽어 볼 말씀: ${today(t)}\n${t.ai_note}\n`;
    ig.push({ ...base, caption: `${head.replace('\n', '\n' + hubIG)}전곡과 1시간 반복 듣기는 유튜브 「${t.channel}」에서 「${t.song}」${josa(t.song, '을', '를')} 찾아 주세요. 성경 전체 이야기는 프로필 링크에서.\n\n${HASH}` });
    th.push({ ...base, hub_line: hubTH.trim(), caption: `${head}${hubTH}🎧 ${t.full} 👉 ${yt(id('single'))}\n🔁 ${t.loop} 👉 ${yt(id('loop60'))}\n\n#성경` }); });
  // 전곡 세로(3분 안) — 인스타 릴스·스레드 (관리자 2026-12-17 「세로 2분 59초 일반이랑 기타 버전은 인스타랑 스레드에 올려 줘」)
  const fulls = [['vfull', '', [].concat(S.youtube_thumbs?.vfull ?? 'VF-full')[0]],   // 세로 전곡 인스타·스레드 표지 = youtube_thumbs.vfull(없으면 VF-full — 「빈손」은 유튜브만 VF-yt-net)
   ...(VER ? [['guitar-vfull', ' (기타 버전)', 'VG-full']] : [])];
  fulls.forEach(([scene, ver, cover], i) => { const at = S.social_full?.[scene]?.at || null, base = { n: shorts.length + i + 1, scene, at, video: `motion/out/${S.work}-${scene}.mp4`, cover: `${C.rel}/thumbs/${cover}.jpg` };
    const head = `${t.song}${ver} — 전곡\n\n${t.blurb}\n${t.full_from ? t.full_from.replace(/\.$/, '') : `「${S.film_title}」 주제곡 「${t.song}」`}${ver ? ', 기타 한 대와 목소리로 다시 부른 판' : ''}.\n\n오늘 읽어 볼 말씀: ${today(t)}\n${t.ai_note}\n${t.care ? t.care + '\n' : ''}`;
    ig.push({ ...base, caption: `${head.replace('\n', '\n' + hubIG)}1시간 반복 듣기는 유튜브 「${t.channel}」에서 「${t.song}」${josa(t.song, '을', '를')} 찾아 주세요. 성경 전체 이야기는 프로필 링크에서.\n\n${HASH}${ver ? ' #기타버전' : ''}` });
    th.push({ ...base, hub_line: hubTH.trim(), caption: `${head}${hubTH}${ver ? `▶ 원곡 듣기 👉 ${yt(id('single'))}${C.up.find(u => u.key === 'guitar')?.status === 'public' ? `\n🎸 기타 버전(가로) 👉 ${yt(id('guitar'))}` : ''}` : `▶ 가사와 함께(가로) 👉 ${yt(id('single'))}`}\n🔁 ${t.loop} 👉 ${yt(id('loop60'))}\n\n#성경` }); });
  const old = J(C.path('social.json')) || {};
  const keep = (arr, prev = []) => arr.map(p => { const o = prev.find(x => x.scene === p.scene || x.scene?.endsWith('-' + p.scene)); return o?.published ? { ...p, published: o.published, ...(o.url ? { url: o.url } : {}), ...(o.archived ? { archived: o.archived } : {}), ...(o.hide ? { hide: o.hide } : {}), ...(o.replied ? { replied: o.replied } : {}), ...(o.caption_edited ? { caption_edited: o.caption_edited } : {}) } : p; }); // 옛 이름(binson-chorus1)도 찾는다
  W(C.path('social.json'), { _about: '쇼츠 — 인스타 릴스·스레드 글. sheet.mjs가 만든다. 게시한 것(published)은 그대로 둔다. out/insta/reels-<work>/plan.json·threads.json으로 복사해 meta-reels.js / threads-reels.js (__osbLang = work)',
    instagram: keep(ig, old.instagram), threads: keep(th, old.threads) });
  console.log(`youtube.json · comments.json · social.json — 영상 ${KEYS.length}개, 언어 ${ok.length}개 (${ok.join(' ')})`);
  for (const n of shorts) console.log(`  쇼츠 ${n}: ${at[n] || '(시각 없음 — song.json schedule.start)'}`);
} else if (cmd === 'comment-api') {
  const CM = J(C.path('comments.json')), tok = await accessToken('ko'), H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  const me = (await (await fetch('https://www.googleapis.com/youtube/v3/channels?part=id&mine=true', { headers: H })).json()).items[0].id;
  const flat = x => (x || '').replace(/\s/g, '');
  for (const k of keys.length ? keys : KEYS) {
    const e = CM[k]; if (!e?.id || !e.ko) { console.log(`${k}: 댓글 글 또는 id 없음`); continue; }
    const th = await (await fetch(`https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${e.id}&maxResults=100&textFormat=plainText`, { headers: H })).json();
    const mine = (th.items || []).map(t => t.snippet.topLevelComment).filter(c => c.snippet.authorChannelId?.value === me);
    if (mine.length !== 1) { console.log(`${k} ${e.id}: 채널 댓글 ${mine.length}개 — 손으로 확인`); continue; }
    const c = mine[0]; if (flat(c.snippet.textOriginal) === flat(e.ko)) { console.log(`${k}: 같음`); continue; }
    if (dry) { console.log(`${k} ${e.id}: 바꿀 것 (dry)`); continue; }
    const r = await fetch('https://www.googleapis.com/youtube/v3/comments?part=snippet', { method: 'PUT', headers: H, body: JSON.stringify({ id: c.id, snippet: { textOriginal: e.ko } }) });
    const j = await r.json(); console.log(`${k} ${e.id}: ${r.ok ? '고침' : '실패 ' + j.error?.message}`);
  }
} else if (cmd === 'api') {
  const Y = J(C.path('youtube.json')), tok = await accessToken('ko');
  const api = async (p, o = {}) => { const r = await fetch('https://www.googleapis.com/youtube/v3/' + p, { ...o, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', ...(o.headers || {}) } });
    const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${j.error?.message}`); return j; };
  const YT_LANG = { tl: 'fil' };
  for (const k of keys.length ? keys : KEYS) {
    const e = Y[k]; if (!e?.id) { console.log(`${k}: 아직 안 올림`); continue; }
    const v = (await api(`videos?part=snippet,localizations&id=${e.id}`)).items?.[0]; if (!v) { console.log(`${k}: ${e.id} 없음`); continue; }
    const loc = Object.fromEntries(Object.entries(e.localizations).map(([c, x]) => [YT_LANG[c] || c, x]));
    const body = { id: e.id, snippet: { title: e.title, description: e.description, tags: e.tags.length ? e.tags : v.snippet.tags, categoryId: e.category || '10', defaultLanguage: 'ko', defaultAudioLanguage: 'ko' }, localizations: loc };
    console.log(`${k} ${e.id}: ${e.title} + ${Object.keys(loc).length}개 언어${dry ? ' (dry)' : ''}`);
    if (dry) continue;
    await api('videos?part=snippet,localizations', { method: 'PUT', body: JSON.stringify(body) });
    if (thumbs && e.thumbnail) { const f = join(MOTION, e.thumbnail);
      const r = await fetch('https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=' + e.id, { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'image/jpeg' }, body: readFileSync(f) });
      console.log('  썸네일 ' + (r.ok ? '바꿈' : '실패 ' + r.status) + ': ' + e.thumbnail); }
    // 기록 — 관문(links·captions)이 이것을 본다
    const UP = join(MOTION, 'youtube/uploaded.json'), U = J(UP), r = (U[C.film]?.[C.key] || []).find(u => u.id === e.id);
    if (r) { r.desc_at = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' KST'; r.localizations = Object.keys(e.localizations); W(UP, U); }
    utimesSync(C.path('youtube.json'), new Date(), new Date()); // 기록만 바뀐 것 — 글은 그대로 최신(관문 sheet가 오래됐다고 하지 않게)
  }
} else if (cmd === 'schedule') {
  // 스튜디오로 비공개 업로드한 쇼츠를 youtube.json publish_at에 예약 + AI 음악 표시(containsSyntheticMedia) — 50단위/편.
  // 이미 공개된 영상은 AI 표시만(--ai, 관리자 OK 뒤). uploaded.json에 status·publish_at·ai 기록.
  const Y = J(C.path('youtube.json')), tok = await accessToken('ko'), ai = argv.includes('--ai');
  const api = async (p, o = {}) => { const r = await fetch('https://www.googleapis.com/youtube/v3/' + p, { ...o, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' } });
    const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${j.error?.message}`); return j; };
  const UP = join(MOTION, 'youtube/uploaded.json'), U = J(UP);
  for (const k of keys) {
    const e = Y[k], rec = (U[C.film]?.[C.key] || []).find(u => u.key === k); if (!e?.id || !rec) { console.log(`${k}: id 없음 — uploaded.json에 먼저 기록`); continue; }
    const v = (await api(`videos?part=status&id=${e.id}`)).items?.[0]; if (!v) { console.log(`${k}: ${e.id} 없음`); continue; }
    const st = { ...v.status, selfDeclaredMadeForKids: false, containsSyntheticMedia: true };
    if (v.status.privacyStatus !== 'public' && e.publish_at) {
      if (isSundayKST(new Date(e.publish_at))) { console.log(`${k}: 주일(KST) ${e.publish_at} — 거절`); continue; }
      Object.assign(st, { privacyStatus: 'private', publishAt: new Date(e.publish_at).toISOString() });
    } else if (!ai) { console.log(`${k}: 이미 ${v.status.privacyStatus} — AI 표시만 하려면 --ai`); continue; }
    for (const x of ['uploadStatus', 'failureReason', 'rejectionReason', 'madeForKids']) delete st[x];
    console.log(`${k} ${e.id}: ${st.privacyStatus}${st.publishAt ? ' → ' + e.publish_at : ''} · AI 표시${dry ? ' (dry)' : ''}`);
    if (dry) continue;
    const out = await api('videos?part=status', { method: 'PUT', body: JSON.stringify({ id: e.id, status: st }) });
    Object.assign(rec, { status: out.status.publishAt ? 'scheduled' : out.status.privacyStatus, ...(out.status.publishAt ? { publish_at: e.publish_at } : {}), ai: out.status.containsSyntheticMedia === true });
  }
  if (!dry) W(UP, U);
}
