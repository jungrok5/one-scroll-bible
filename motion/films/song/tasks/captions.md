# 17. 27개 언어 가사 자막 + 번역 제목·설명
- 언어 목록 = pipeline/targets.json captions.langs (본편과 같다). 묶음 = captions.groups.
- 번역: 묶음마다 에이전트 하나, briefs/translate.md (뜻 먼저, 한 줄 ~3초, echo 줄은 그 언어 성경 낱말 — fetch-verse로 받음, 역번역 파일).
- 검수: 묶음마다 원어민 검수 에이전트, briefs/review.md → motion/reviews/song-{film}-<묶음>.md. HIGH/MED는 관리자에게 정리해 보이고 고친다.
  남은 언어는 song.json captions.blocked에 이유와 함께, 통과한 언어는 captions.ok.
- `node motion/films/song/captions.mjs {film}` → <work>/captions/<영상>/<code>.vtt, `sheet.mjs {film}` → 번역 제목·설명, `sheet.mjs {film} api` → localizations.
- 자막 올리기: 스튜디오 studio-caption.js(API는 하나에 400단위). 한국어 자막도 올린다(검색). 올린 뒤 `yt-api.mjs asr-off` → asr_off `{at, ids}`.
- 자동 자막 두 번째(관리자 2026-12-10 "한국어 자동생성 자막은 삭제하도록 공정에 넣어줘" — 1시간 반복에 한국어 자동 자막이 다시 생겼다):
  유튜브는 처리·공개 뒤 자동 자막을 다시 만든다. 영상마다 공개 다음 날 `studio.mjs queue add "node motion/youtube/yt-api.mjs asr-off <id…>" --after <공개 다음 날>`
  로 넣어 두면 17시 큐가 돌리고 asr_off.again을 적는다. 관문(captions)이 again 없는 영상을 막고, 밤 점검(health)이 밀린 것을 알린다.

## 함정 (2026-12-18 기타 버전·세로 전곡에 27개 언어를 넣으며 — 관리자 「한국버전에는 언어 자막 넣어주고 … 빠진것들 함정들 반영해줘」)
- **새 영상(다른 판·세로 전곡)을 올리면 이 단계를 다시 돈다** — 관문 vids()가 guitar·vfull을 셈. captions.mjs는 `<film>`(single·loop·쇼츠·**vfull**)과 `<film>@<판>`(그 판 가사 시각)을 따로 만든다.
  vfull 창은 build.mjs vfull과 같은 식으로 계산 — 한쪽 식을 바꾸면 둘 다.
- **번역 제목·설명은 영상 종류마다 그 언어 낱말이 있어야 한다**: i18n text에 `guitar`·`guitar_intro`·`title_full`(2026-12-18 추가). 새 곡은 처음 번역 때 en.json 모양에 들어 있으니 함께 번역된다.
  낱말을 붙여 제목을 만들면 100자를 넘기 쉽다(title_single + 「(기타 버전)」 → 14개 언어 100자 넘음) — sheet.mjs가 넘으면 경고하고 그 언어를 뺀다.
- **스튜디오는 Browser 2**(채널 계정 — Browser 1은 개인 계정, 그 채널로 영상 주소를 열면 「오류가 발생했습니다」). 열자마자 제목이 그 영상인지 본다.
- **파일 서버(8765)는 작업트리가 아니라 본 폴더(C:\Project\one-scroll-bible\motion)를 연다** — 작업트리에서 만든 vtt는 본 폴더 motion/out/<work>/captions/로 복사한 뒤 올린다(curl로 200 확인).
- 스튜디오 자막 올리기는 한 언어 약 15초~1분(뒤에 있는 탭은 느림) — 영상 둘을 탭 둘로 동시에. 「caption editor did not open」이 한두 개 나온다 → 다 끝난 뒤 그 언어만 다시(이미 올린 언어는 건너뜀).
- 한국어 자막은 `yt-api.mjs caption-file <id> <ko.vtt> ko`(스튜디오로는 안 됨).
- 올린 뒤 기록은 손으로 적지 않는다: `node motion/films/song/captions.mjs <film> record [키…]` → uploaded.json captions·auto_tracks(유튜브에서 읽음). 자동 트랙이 있으면 `yt-api.mjs asr-off`, 그다음 asr_off {at, ids} 기록, 공개 다음 날 두 번째.
- **스튜디오 도구가 「ok」라 해도 안 올라간 언어가 있었다**(vfull sw, 2026-12-18) — 그래서 record(유튜브에서 읽음)로 28개를 센다. 모자란 언어만 다시.
- **두 번째 자동 자막 확인 기록이 가지마다 다르다**: 17시 큐는 본 폴더(다른 가지)에서 돌아 그쪽 uploaded.json에 again을 적는다 → 이 가지 관문엔 「안 함」으로 남았다(2026-12-18 확인해 보니 다섯 편 모두 자동 트랙 없음).
  가지를 합칠 때 uploaded.json asr_off.again은 있는 쪽을 남긴다. 확인은 `yt-api.mjs asr-off <id…>`(지울 것 없으면 「nothing to remove」) → again 기록.
