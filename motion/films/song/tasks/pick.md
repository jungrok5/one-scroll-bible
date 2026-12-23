# 5. 두 분이 듣고 고르기

1. `node motion/films/song/song.mjs listen {film}` 표를 그대로 보낸다(라벨 · 가사안 · 스타일 · Suno 링크). 덧붙일 말은 「1·2위와 이유를 말씀해 주세요」 한 줄 — 내 추천은 먼저 말하지 않는다(귀를 앞서지 않게).
2. 받은 말은 즉시 `song.mjs feedback {film} "<누가>" "<한 말>"`.
3. `make.json` `pick`: `{ "first": "1C-2", "clip": "<id>", "second": "1C-1", "second_clip": "<id>", "draft": { "file": "lyrics-v2.md", "id": "1" }, "style": "C", "by": "관리자·아내", "said": "<한 말 그대로>", "why": "<이유 요약>", "feedback": <n> }`.
   **2위도 꼭 받아 적는다** — 1위 파일 가운데에 흠이 많으면 바꿀 수 있는 곡이다(CRAFT 13절). 고른 스타일이 styles.json에 없으면 더한다.
4. 이유가 CRAFT.md 1절에 없는 새 기준이면 1절에 더한다(다음 곡의 귀 기준).
5. 고른 곡의 가사를 고치고 싶어지면: 고친 판은 같은 곡 커버(audio_influence 0.75) + 새 곡으로 다시 들려 드린다 — 원래 판이 이길 수 있다(CRAFT 4-3, 「빈손」 v3).
