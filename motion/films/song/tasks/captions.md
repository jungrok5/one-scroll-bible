# 11. 27개 언어 가사 자막 + 번역 제목·설명
- 언어 목록 = pipeline/targets.json captions.langs (본편과 같다). 묶음 = captions.groups.
- 번역: 묶음마다 에이전트 하나, briefs/translate.md (뜻 먼저, 한 줄 ~3초, echo 줄은 그 언어 성경 낱말 — fetch-verse로 받음, 역번역 파일).
- 검수: 묶음마다 원어민 검수 에이전트, briefs/review.md → motion/reviews/song-{film}-<묶음>.md. HIGH/MED는 관리자에게 정리해 보이고 고친다.
  남은 언어는 song.json captions.blocked에 이유와 함께, 통과한 언어는 captions.ok.
- `node motion/films/song/captions.mjs {film}` → <work>/captions/<영상>/<code>.vtt, `sheet.mjs {film}` → 번역 제목·설명, `sheet.mjs {film} api` → localizations.
- 자막 올리기: 스튜디오 studio-caption.js(API는 하나에 400단위). 한국어 자막도 올린다(검색). 올린 뒤 `yt-api.mjs asr-off` → asr_off `{at, ids}`.
- 자동 자막 두 번째(관리자 2026-12-10 "한국어 자동생성 자막은 삭제하도록 공정에 넣어줘" — 1시간 반복에 한국어 자동 자막이 다시 생겼다):
  유튜브는 처리·공개 뒤 자동 자막을 다시 만든다. 영상마다 공개 다음 날 `studio.mjs queue add "node motion/youtube/yt-api.mjs asr-off <id…>" --after <공개 다음 날>`
  로 넣어 두면 17시 큐가 돌리고 asr_off.again을 적는다. 관문(captions)이 again 없는 영상을 막고, 밤 점검(health)이 밀린 것을 알린다.
