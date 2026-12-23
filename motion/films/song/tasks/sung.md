# 20. 다른 언어로 부르는 판 — 해외 채널 (곡 6. 전곡 뒤 언제든)
관리자 2026-12-17 「해외 채널은 B로 가자」 — 해외(국제) 채널에는 한국어 노래 + 자막이 아니라 **그 언어로 부르는 판**을 올린다(본편이 영어 내레이션 판을 따로 두는 것과 같은 이유:
쇼츠는 자막을 켜는 사람이 적고, 화면에 새긴 한국어 가사는 읽을 수 없다). 같은 곡을 자막판으로 먼저 올리고 나중에 노래판을 또 올리면 해외 채널에서 같은 곡끼리 시청자를 나눈다 → 처음부터 노래판.
첫 언어는 영어(국제 채널 = 영어 화면판). 다른 언어로 부르는 판은 관리자 결정(memory: 내레이션 영어만, 다른 언어는 요청 시).
**언어 정책(관리자 2026-12-18 「그래 그렇게 하자」, motion/youtube/LANGUAGES.md 5-1)**: 언어마다 **한 판**. 영어만 원곡풍 + 기타판 두 판으로 시험해 2주 반응을 보고 나머지 언어의 판을 정한다.
순서 영어 → es·pt-BR·tl·id → ja·zh → 나머지는 원어민이 귀로 확인할 수 있을 때만. 언어를 넘어가기 전에 그 5-1절을 다시 읽는다.

1. **부를 가사**(versions/<code>/lyrics-<code>.md) — 자막 번역(i18n/<code>.json lines)은 뜻 기준일 뿐 그대로 부를 수 없다.
   - 한국어 줄마다 음절 수(= 음표 수)를 표로 적고 ±1–2음절로 맞춘다. 긴 음(lyrics-alignment.json에서 긴 낱말)엔 열린 모음, 센박에 강세.
   - 인용은 그 언어 성경 그대로(fetch-verse — 영어 YV 59 ESV). 음표가 남으면 **같은 구절의 더 긴 원문 조각**으로 채운다(「Do you love me?」 4음절/9음 → 요 21:16 「Simon, son of John, do you love me?」).
   - 후렴 첫 줄 = 그 판 제목. 원곡처럼 후렴 1·2 글자까지 같게.
   - 2안(A 선율에 가깝게 · B 그 언어 팝답게) 쓰고 → 세 검토(관점 · 그 언어 작사가/톱라이너 · 그 언어 청중 55+), 고정 지시문 briefs/lyrics-*.md를 그 언어 청중으로 바꿔서, 보고만 → 고친 판 C.
   - 「빈손」 영어 함정(2026-12-18): 「not knowing He had prayed for me」 — 한국어 「모르고」(깨닫지 못하고)를 영어로 옮기면 사실과 다름(눅 22:32 직접 말씀하심, 관점 MAJOR).
     「I will follow Him」 — 닫힌 모음이 2절 끝 7초 긴 음에 걸리고 유명한 다른 노래 제목과 같음. 「Just as I am」 — 찬송가 제목(트렌디하게 규칙). 원문에 없는 낱말(「home」)을 넣지 않는다.
2. **Suno 커버**(관리자 비용 OK — 이번엔 「B로 가자」가 그 OK): `audio-covers-create` id = 원곡 master clip, lyrics = C(섹션 태그 원곡과 같게), style = 원곡 tags_heard + 「<언어> lyrics, clear <언어> diction」,
   audio_influence 0.85와 0.6 두 번(각 2곡) — 둘 다 원곡 박자·조를 따른다(「빈손」 4곡 모두 70 bpm · B major). idempotency_key `{film}-<work>-<code>-cover-C-ai85-<날짜>`.
   기록 versions/<code>/sketches.json.
3. **먼저 거르기**: 시안마다 Suno 정렬(무료)을 받아 `node motion/films/song/sung-check.mjs <곡> <정렬…>`로 줄 자리가 원곡과 같은지 본다 — ✗는 들려드리지 않는다(「love」 1번: 낱말은 다 맞는데 후렴이 한 줄씩 밀려 관리자가 「후렴부분 이상해」, 2026-12-22). 그다음 audio-listen(무료)으로 빠진 줄·흐린 줄·훅·목소리. **질문에 「accent」 같은 낱말을 쓰면 내용 검열로 거절된다**(2026-12-18 네 번 다) — 평이하게 묻는다. 「artifact」「glitch」를 넣은 질문도 「could not answer」로 끝났다(영어 기타판 두 곡 다) — 「어떤 악기·목소리가 들리나, 낱말이 끝까지 잘 들리나, 안 들리는 시각」만 묻는다. **성별은 믿지 않는다**: 「love」 원곡(남성)도 「female-sounding」이라 답했다(2026-12-22) — 목소리는 귀로.
4. 두 분이 suno.com 링크로 듣고 고름 → sketches.json pick {n, said}. 고른 곡만 공식 다운로드(관리자 OK — 고르는 질문에 번호로 답하면 그것이 다운로드 OK, 다운로드 크레딧 1) → audio/sung-<code>-<n>.wav(git 밖) + .mp3.
   **기타판(그 언어의 판이 기타로 정해졌거나 영어 시험)**: 한국어 기타판 G-1 clip(theme-song.json guitar.vocal.clips)을 같은 가사로 커버, style = guitar.vocal.style + 「<언어> lyrics, clear <언어> diction」, negative_style 같게, audio_influence 0.85.
   가사의 [Final Chorus – full band, key up] 같은 편곡 태그는 [Final Chorus]로. G-1이 66.4bpm이라 결과도 66bpm대 → 고르면 tempo.mjs로 70bpm(한국어 기타판과 같게, guitar.md). 기록 sketches.json guitar.
   **받은 뒤 검사·마무리(2026-12-23)**: `finish.mjs {film} --ver=<code> --in=audio/sung-<code>-<n>.wav`(기타판은 --ver=<code>-guitar → -13.5 LUFS). 나온 `-final`을 version.mjs와 유통에. 정렬은 음절 그대로 받아 둔다(줄로 줄이면 후렴끼리 못 견준다).
5. 영상(2026-12-18 영어판으로 처음 — 도구 고침):
   - Suno 정렬(audio-lyrics-alignment, 무료) → versions/<code>/<n>-lyrics-alignment.json. 줄 시각만 쓰므로 줄 단위로 줄여 적어도 된다(줄 첫 낱말 시작 · 끝 낱말 끝, _note에 밝힘).
   - `version.mjs <곡> <판> <음원> <정렬> <배율> "<부제>" --lang=<code> --title="<그 언어 제목>" --end-sub="<끝 글자 아랫줄>" --label="<쇼츠 꼬리표>" [--end=<초>]`
     판 이름: 원곡풍 = <code>, 기타 = <code>-guitar. --lang이면 줄 순서로 짝짓는다(원곡과 줄 수가 같아야 함 — 「빈손」 36 = 36).
     영어 문구: 부제 「Theme Song of “The Kingdom of God”」(기타는 「… · Guitar Version」), 끝 「Bible in One Scroll · Theme Song of “The Kingdom of God”」.
   - **함정 — 그 판이 원곡보다 길면 마지막 장면이 렌더를 넘는다**(영어 207.2 s vs 원곡 203.2 s, notes에 「! 렌더로도 모자람」): 꼬리가 이미 무음이면(ffmpeg volumedetect, 206 s부터 -75 dB) --end로 자른다(영어 206.6).
   - **새로 그리는 뮤비(「love」 그림자 극장)는 장면을 잘라 옮기지 않고 그 판 시계로 다시 그린다**(2026-12-22): versions/<판>/clock.json {pts:[[원곡 초, 이 판 초]…], work, duration, end, vfull_cut} → `version.mjs` → `node motion/films/love/mv/render.mjs h|v --ver <판>`(출력 <h|v>-r01-<판>.mp4) → build.mjs.
     줄 시작마다 못을 박으면 길게 끄는 줄에서 그림이 1/3로 느려진다 → 긴 줄은 중간 값, 빠르기 0.5배 아래로 내려가지 않게. 끝 글자 자리가 모자라면 마스터 끝에 무음을 붙인다.
   - 세로 3분을 넘으면 clock.json vfull_cut — 두 후렴을 소리 상관으로 맞춰 앞 후렴에서 뒤 후렴으로 건너뛴다(같은 가사라 이음매가 안 들린다).
   - `build.mjs <곡>@<판> vfull · single · upload-copy`. **함정 — 영어 한 줄은 한국어보다 길어 세로에서 대부분 두 줄로 접힌다**: 접히는 줄이 하나라도 있으면 build.mjs가 위·아래 자리 간격을 두 줄 높이로 벌린다.
     제목은 자간까지 넣어 재고 넘치면 글자를 줄이고(\fscx), 부제·끝 글자 아랫줄은 접히면 반 줄 내린다, 「A · B」는 가운데 점에서 접는다(2026-12-18 첫 렌더: 제목이 화면 끝에 닿고 끝 글자 부제가 제목과 겹쳤다).
     렌더 뒤 제목 화면 · 가사 두세 곳 · 끝 글자를 눈으로 본다.
6. 올리기(2026-12-18 영어판으로 처음 — 도구로):
   - 문구: `versions/<code>/copy.json`(그 언어 제목 네 개·첫 줄 링크·소개·성경 범위·사이트 UTM·해시태그·태그·표지 이름). 바탕은 한국어 영상의 검수된 그 언어 설명(youtube.json localizations.<code>). **도구 이름 줄(Made with AI) 넣지 않음** — AI 표시는 스튜디오 「변경·합성 콘텐츠」.
   - 표지: thumbs.json에 `EN-…`처럼 한국어 표지를 복사해 글만 그 언어로(`py motion/films/song/thumbs.py <film>`). 세로 꼬리 줄은 짧게 — 「· Full Song」을 붙이면 1080 폭을 넘어 잘린다(배지가 이미 말함).
   - 표: `node motion/films/song/sung-sheet.mjs <film> <code>` → versions/<code>/youtube.json(가사 = 그 판 mv-lyrics, 구간 빈 줄).
   - 자막 파일: `node motion/films/song/captions.mjs <film>@<code>` · `@<code>-guitar` → captions/<판>/ · <판>-vfull/ (그 언어 = 부른 가사 그대로 아래, 다른 언어 = i18n 뜻 줄 위 line:8%).
   - 파일 서버(127.0.0.1:8765)는 **본 체크아웃** motion/을 보낸다 — 1440 사본·표지·youtube.json·자막 폴더를 거기 out/로 복사.
   - 업로드: Browser 2(채널 계정) → `studio.youtube.com/channel/UCOI5LbYpQGgHkcbMEStvnlw/videos/upload?d=ud` → studio-upload.js `__osbUpload('<code>', {entry, ai:true})` 한 편씩, **편마다 페이지를 새로 연다**(`__osbChain`식 SPA 재열기는 「upload dialog not open」으로 멈췄다). 가로는 올리기 창에서 표지, 세로는 표지 칸이 없다.
   - id: `YT_AS=GLOBAL node motion/youtube/yt-api.mjs recent 6` → uploaded.json <film>.<곡 key>에 `sung-<code>`·`-h`·`-guitar`·`-guitar-h` (channel global).
   - 그다음 `sung-sheet.mjs <film> <code>` 다시(판끼리 링크가 들어감) → `… <code> api`(국제 채널 토큰: 제목·설명·태그·언어 + 세로판 표지).
   - 첫 줄 링크(hub) = 국제 채널의 **그 언어 본편**(영어: VsErViajopM) — 14분 영화가 아니다(한국어판 규칙 hubOf와 같게).
   - 자막: 그 언어 트랙은 `YT_AS=GLOBAL yt-api.mjs caption-file <id> <판>/<code>.vtt <code>`(영상 자체 언어 줄은 스튜디오에 없다), 나머지 27개는 스튜디오 `video/<id>/translations` → studio-caption.js `__osbCaption`(언어당 ~15초). 끝나면 `captions.mjs <film> record` · 자동 자막은 `asr-off`.
   - 2026-12-22 「love」 영어판: 두 영상의 자막을 탭 두 개에서 동시에 돌려 시간을 반으로 줄였다. 파일 서버가 보내는 본 체크아웃에는 out/에만 복사 — 표지는 out/<곡>-thumbs/, 올리기 표는 out/<곡>-en-youtube.json(thumbnail 경로만 바꿈). 세로는 thumbnail: null로 올리고 api가 표지를 넣는다.
   - 미리보기 → 관리자가 올린 그 영상 보고 OK → 공개(국제 채널은 일요일 규칙 밖).
   - 공개 뒤 링크(links.md 규칙): 채널 댓글 `sung-sheet.mjs <film> <code> comment`(API) · 가로 두 편 최종 화면(본편 · 다른 판 · 구독, 끝 화면 제목을 가리지 않게 아래 줄) · 세로 두 편 관련 동영상 = 본편.
     **함정(2026-12-18)**: ① watch 페이지에서 댓글을 달면 **브라우저의 활성 채널**(한국 채널)로 달린다 — API로 달거나 youtube.com/channel_switcher로 바꾸고 꼭 되돌린다.
     ② 국제 채널은 댓글 **고정**과 쇼츠 **관련 동영상**에 「고급 기능/일회성 인증」(휴대전화)이 필요 — 관리자 몫, 인증 뒤 다시.
     ③ 새 영상은 최종 화면 「동영상에서 가져오기」(내 동영상 검색)에 바로 안 잡힌다 — '다른 채널의 동영상 검색' 칸에 주소로 한 칸씩.
   서로 링크: 국제 채널 본편 영어판 · 원곡(한국 채널)은 설명에만.
7. 음원 유통(관리자 2026-12-18 「그래 영어는 따로 등록해줘」): 한국어 발매에 끼우지 않고 그 언어 제목으로 따로 낸 발매 하나(원곡풍 + 기타판이 있으면 함께).
   song.json release.also.<code> {title, language, tracks:[{version, audio, label}], lyrics:{file, from:'## 가사안 C'}, cover, date} → `release.mjs <film> --as=<code>` → motion/out/release/<slug>-<code>/.
   표지 = 한국어 표지와 같은 그림에 그 언어 제목(thumbs.json sq `SQ-<code>-…`, py thumbs.py). **가수명은 원곡과 똑같이**(원스크롤바이블) — 다르면 가게마다 가수 페이지가 따로 생긴다. 발매일 = 그 언어 영상 공개 뒤 금요일.
