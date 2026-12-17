# 6.5 최종본 컨펌 — {film}
**관리자가 올릴 파일 그대로를 끝까지 보고 컨펌하기 전에는 이 영화의 어떤 것도 공개·예약하지 않는다**(관리자 2026-12-15 「kingdom」 #309 "최종본을 컨펌도 안했는데 올렸어. 절대 그런 일 없게 해", rule final-cut-confirm).
1. 올릴 파일을 만든다: `node motion/films/upload-copy.mjs {film} <h|v>`(1440). 형식 long이면 h만(긴 세로판은 `publish_plan.portrait_long` "올림"일 때만).
2. 그 파일 그대로를 보여준다 — 유튜브 일부공개(스튜디오 `studio-review.js` + `yt-api privacy unlisted`) 링크 또는 파일. 무엇이 앞 판과 다른지 한 줄씩(시각과 함께).
3. 관리자가 "이걸로 올려"처럼 **보고 나서 한 말**을 하면: `node motion/films/film.mjs approve {film} final "관리자: …"` — 파일 크기·시각이 함께 저장된다.
   - "끝나는 대로 공개", "고치면 올려", "되면 올려" 같은 **조건부 말은 컨펌이 아니다** — film.mjs가 거절한다. 다 고친 뒤 다시 보여주고 묻는다.
   - 컨펌 뒤에 다시 렌더하거나 1440을 새로 만들면 컨펌이 풀린다(검사가 막음) → 바뀐 곳을 보여주고 다시 컨펌.
4. 관리자가 "한 곳이 튄다"처럼 말하면 위치(시각)를 묻고, 고친 뒤 2부터 다시.
검사 도구: `yt-api privacy public`·`film-schedule`은 컨펌이 없거나 파일이 바뀌었으면 거절한다(stages.mjs finalGuard). 스튜디오에서 공개·예약할 때는 먼저 `node motion/films/film.mjs check {film} final`이 ✓인지 본다.
- 관리자가 물어본 부분만 모아 보여 줄 때: `node motion/films/preview.mjs <film> --from <s> --to <s>`(구간) · `ab-video.mjs`(두 판 번갈아) · `side-by-side.mjs`(두 판 나란히) — 「kingdom」에서 만든 도구(#200 "물어본 부분만 모아서 줘", 2026-12-17 sweep T8).
