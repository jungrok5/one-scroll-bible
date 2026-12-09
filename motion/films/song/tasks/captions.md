# 11. 27개 언어 가사 자막 + 번역 제목·설명
- 언어 목록 = pipeline/targets.json captions.langs (본편과 같다). 묶음 = captions.groups.
- 번역: 묶음마다 에이전트 하나, briefs/translate.md (뜻 먼저, 한 줄 ~3초, echo 줄은 그 언어 성경 낱말 — fetch-verse로 받음, 역번역 파일).
- 검수: 묶음마다 원어민 검수 에이전트, briefs/review.md → motion/reviews/song-{film}-<묶음>.md. HIGH/MED는 관리자에게 정리해 보이고 고친다.
  남은 언어는 song.json captions.blocked에 이유와 함께, 통과한 언어는 captions.ok.
- `node motion/films/song/captions.mjs {film}` → <work>/captions/<영상>/<code>.vtt, `sheet.mjs {film}` → 번역 제목·설명, `sheet.mjs {film} api` → localizations.
- 자막 올리기: 스튜디오 studio-caption.js(API는 하나에 400단위). 한국어 자막도 올린다(검색). 올린 뒤 `yt-api.mjs asr-off` → asr_off.
