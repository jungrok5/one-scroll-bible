# 7. 한국어 채널 올리기 · 예약 — {film}
**먼저 6.5 최종본 컨펌이 ✓여야 한다**(rule final-cut-confirm) — 관리자가 올릴 파일 그대로를 끝까지 보고 "이걸로 올려"라고 한 기록. 없으면 `yt-api privacy public`·`film-schedule`이 거절한다. 스튜디오에서 공개·예약을 누를 때도 같다(`film.mjs check {film} final`).
올리는 것: 형식 short = **세로판(v, 쇼츠)과 가로판(h, 일반 영상 — TV 시청자용) 둘 다**. 한국어 가로판을 빼지 않는다.
형식 long = **가로판(h)만**. 긴 세로판은 `publish_plan.portrait_long`이 "올림 — 관리자 …"일 때만(rule portrait-long-ask) — 세로는 장면 쇼츠가 맡는다(5.5 clips).
순서: 스튜디오 업로드(`motion/youtube/studio-upload.js`, youtube.json) → `yt-api film-schedule` → 자막 `caption-file`(sound/ko.vtt) → 9b 점검표.
공개 시각은 관리자 OK가 있어야 한다. 주일(KST) 공개 금지. 기록: `motion/youtube/uploaded.json` `{film}.h|v` = id·file·publish_at.
멈춤: `approve {film} publish "관리자: …"`. "끝나는 대로 공개" 같은 조건부 말은 최종본 컨펌이 아니다 — 컨펌 뒤에 공개 시각을 받는다.
