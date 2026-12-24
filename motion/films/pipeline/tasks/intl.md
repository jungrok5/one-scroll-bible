# 10. 국제판 — 영어 글자판 + 해설 트랙 — {film}
**세로판(v)을 건너뛰는 영화**(형식 long 기본값 · `publish_plan.portrait_long` 안 올림/비공개 — stages.mjs skipV): 아래의 세로(v) 일은 모두 빼고 가로(h)만 한다. 국제판도 긴 세로판을 만들지 않고, 쇼츠 관련 동영상은 장면 쇼츠가 있을 때만.
README 4절 "순서와 도구" 그대로. 해설 트랙 언어 = `targets.json` intl.voice_langs, 목소리 = intl.voices(언어마다 고정 — 찾지 말고 여기서). 한국어 원고가
확정(review 승인)된 뒤 시작한다. **자막 번역(11단계)과 동시에 돌린다** — 관리자 2026-11-15 "병렬로 할 수 있는 번역은 그렇게". 진행 상태는 review.json
`intl_progress`에 적는다(끝난 것 · 돌고 있는 것 · 관리자 확인 대기 · 다음) — 대화에만 두지 않는다(관리자 2026-11-15 "대화에만 남아있지 않게").
1. 영어 원고: 본 세션이 `motion/films/{film}/i18n/en.json`을 직접 쓴다(줄 id 그대로, `_yv` 59 / `_version` ESV, 인용은 `fetch-verse.mjs 59 <USFM…>` 원문,
   `voice`·`hl`은 한국어 줄에 있을 때). `check-quotes.mjs {film} en` 모두 ok → 영어 검수 에이전트 `pipeline/briefs/review-en.md` → `motion/reviews/film-{film}-en.md`.
   HIGH/MED는 반영할 것·안 할 것을 정리해 관리자 확인 뒤 고친다(confirm-agent-fixes). 고친 뜻은 돌고 있는 번역 에이전트에 SendMessage로 알린다.
2. 영어판 렌더: `node motion/render.mjs v|h --page films/{film}/film.html --lang en`(세로·가로 각 약 5분) → `py motion/films/frame-sheets.py {film}-en --video
   motion/out/film-en-v.mp4 --every 1`(가로 `{film}-en --ori h --video motion/out/film-en-h.mp4`) → 글자 배치 에이전트 `pipeline/briefs/en-layout.md` →
   review.json `en_layout_check`. 줄 끝에서 구절이 갈리면 `/`(=자막 조각)를 늘리지 말고 U+00A0으로 잇는다 — 낱말이 그대로라 재검수 없이(관리자에게 한 줄).
3. 해설: `node motion/films/voice-lines.mjs {film} <lang>` → `sound/voice-lines-<lang>.json`(줄 id → 읽을 글). `creative_create_flow` 하나 →
   줄마다 `creative_generate_speech`(model intl.voice_model, voice intl.voices[lang], 테이크 2개 기본) — 돌려받은 session_ids를 바로
   `sound/sessions-<lang>.json` `{ 줄: [a, b] }`에 적는다(컨텍스트가 넘어가도 남게) → `creative_get_flow_run_status`(한 번에 세션 20개까지)로 모두
   completed 확인 → `node motion/films/fetch-takes.mjs {film} <lang> sound/sessions-<lang>.json <세션 기록 .jsonl>` — **대화 기록 파일을 그대로 넘긴다**
   (C:\Users\<user>\.claude\projects\c--Project-one-scroll-bible\<session>.jsonl, 512 MB가 넘어도 스트리밍으로 읽음 — 서명 URL을 손으로 옮기지 않는다)
   → 프롬프트 깃에: `sound-prompts.mjs logs sound/prompts.json <flow_id> <같은 .jsonl>` → `sessions-<lang>-names.json`(`{"<lang> <줄>": [세션…]}`)으로
   `names` → `md`.
4. 맞추기: `node motion/films/fit-voice.mjs {film} <lang>` → `sound/place-<lang>.json`. 섞기: `node motion/films/sound.mjs {film} v --lang <lang>`(h도).
   영어는 `{film}-en-v|h-narr.mp4`, 다른 언어는 오디오 트랙 `{film}-<lang>-narr.mp3` + `sound/<lang>.vtt`.
5. 들은 대로 읽었나: 목소리만 받아쓰기(Scribe) → `check-voice.mjs {film} <lang> <결과>` — 다른 단어만 나온다.
6. 제목·설명: `youtube-intl.json`(검수된 문장만) + 새 문장 원어민 검수 `motion/reviews/film-{film}-yt.md`. 썸네일 `py motion/films/{film}/thumbs/make.py --lang <lang>`.
7. 올리기(국제 채널, 비공개): `node motion/films/intl.mjs entry {film} v|h` → 스튜디오 `__osbUpload('en', { entry })` → `YT_AS=GLOBAL node motion/films/intl.mjs api {film} v|h <id>` → 오디오 트랙(세로·가로 각각): `motion/youtube/studio-audio.js` `__osbAudio([['es', 'out/{film}-es-narr.mp3'], ['pt-BR', 'out/{film}-pt-BR-narr.mp3']])` — 언어 페이지에 "오디오" 열이 없으면 채널 고급 기능이 꺼진 것(설정 → 채널 → 기능 사용 자격, 소유자 인증 — 도우미가 먼저 알려 줌). 자막은 `studio-caption.js`(할당량 없음), `intl.mjs api … --no-captions` → 기록 `uploaded.json` `global.films.{film}.h|v` = id·privacy·audio·captions.
해설은 영어만(2026-12-17 관리자 "영어만 나머지는 요청있을때" — intl.voice_langs = en). 다른 언어 해설은 관리자가 요청할 때만, 그 언어 원어민 검수의 HIGH/MED가 정리된 뒤 3단계부터.
확인: `node motion/films/film.mjs check {film} intl`

- Studio channel identity (2026-11-16): youtube.com/channel_switcher changes only YouTube, not Studio — Studio keeps its own identity and a
  studio.youtube.com/channel/<other id>/… link just shows "오류가 발생했습니다". Switch Studio with its own menu: avatar → 계정 전환 → the channel.
  Video pages use studio.youtube.com/video/<id>/translations (no /channel/ part). Switch both back to the Korean channel when done.

**장면 쇼츠도 국제판으로**(rule intl-scene-shorts, 관리자 2026-12-21): 한국어판 장면 쇼츠와 같은 구간을 영어 세로판에서 — `node motion/render.mjs v --page films/{film}/film.html --lang en --workers 4` → `node motion/films/sound.mjs {film} v --lang en` → `node motion/films/clips.mjs {film} --lang en`(⚠ = 영어 해설이 구간 끝을 넘음) → `node motion/films/clip-vtt.mjs {film} --lang en`(27개 언어) → `motion/films/{film}/clips-intl-en.json`(영어 제목·훅) 원어민 검수 `motion/reviews/film-{film}-clips-en.md` → 표지 `py motion/youtube/thumbs/shorts/make.py clips-{film}-en` → 비공개 업로드(`studio-upload.js` entry = `clips-intl-en-upload.json`). 공개는 관리자가 본 뒤.
올리는 순서(2026-12-22 「kingdom」): `__osbEntries('en', E, ['C1',…])`(studio-upload.js) → id는 `YT_AS=GLOBAL yt-api.mjs recent`로 확인(올렸다는 기록만 믿지 않는다) → hooks.json에 id → `thumbs/shorts/apply.mjs clips-{film}-en` → 영어 자막 `YT_AS=GLOBAL yt-api.mjs caption-file <id> <en.vtt> en`(400단위) → `asr-off` → 나머지 26개 언어 `__osbCaptionsVideos`(studio-caption.js, 언어당 약 13초) → 관련 동영상 `__osbRelated('en', id, '<영화 제목>')`.
국제 채널은 **고급 기능**이 꺼져 있으면 하루 업로드가 막히고(이날 쇼츠 8편 뒤 "일일 업로드 한도 도달") 관련 동영상 창도 안 열린다("이미 이 기능을 이용할 수 있습니다" 안내만) — 설정 → 채널 → 기능 사용 자격 요건에서 먼저 확인. 인증은 관리자만.
올린 뒤 확인(2026-12-23): `yt-api.mjs check` 의 cat이 본편과 같은지(스튜디오 기본값이 음악 10으로 바뀌어 있었다 → 27, 언어 en) · 자막 27개 · 자동 자막은 처리가 끝난 뒤 다시 생기므로 `asr-off`를 마지막에 한 번 더. 화면이 잠겼거나 크롬 창이 가려지면 자막 도우미가 1분에 한 걸음으로 느려지고 편집 창이 안 열린다 — 브라우저 도구의 wait를 이어 걸어 탭에 붙어 있는 동안만 제 속도. 카테고리·언어는 `YT_AS=GLOBAL yt-api.mjs category-lang 27 en <id…>`. 한도에 걸린 뒤 24시간이 지나면 하루 10편도 한 번에 올라갔다(2026-12-23).
공개 예약(관리자가 보고 공개하라고 한 뒤): `films/{film}/clips-intl-en-schedule.json`(film · ok = 관리자 말 · at = 편마다 시각, 하루 한 편 한국 09:00) → `YT_AS=GLOBAL yt-api.mjs publish-plan <파일> --dry` → 그대로(편당 약 51단위, 모자라면 `studio.mjs queue add`). 빠진 예약과 실패한 큐는 밤 점검이 알린다. 공개된 뒤 자동 자막이 다시 생기므로 `asr-off`를 날짜를 달아(`--after`) 큐에 미리 넣는다(규칙 asr-off-all).
