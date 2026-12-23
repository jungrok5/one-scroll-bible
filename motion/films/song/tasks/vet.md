# 3. 세 검토 → 고친 판

세 검토를 **같은 판에 나란히**(백그라운드 에이전트 셋, 보고만 — 파일은 본 세션이 고친다). 지시문은 고정이다 — 그때그때 새로 쓰지 않는다.

```
node motion/films/song/song.mjs brief {film} lyrics-theology lyrics-v1.md    # 관점 검수 — BLOCKER/MAJOR/MINOR
node motion/films/song/song.mjs brief {film} lyrics-lyricist lyrics-v1.md    # 작사가 — 훅·부르기·요즘 말·Suno 실무, 10점
node motion/films/song/song.mjs brief {film} lyrics-listener lyrics-v1.md    # 듣는 사람(성경 잘 모르는 58세 권사) — 기억나는 줄·주절주절한 줄
```
출력된 글을 그대로 에이전트에게 준다.

1. 반영: BLOCKER·MAJOR는 모두 고친다. 엇갈리면 신학은 관점 검수, 말맛은 작사가·듣는 사람, 남는 갈림은 관리자에게(「빈손」: 「당신」 vs 「주님」 → 「주님」).
2. 고친 판은 **새 파일**(`lyrics-v2.md`) — 맨 위에 「v1에서 고친 것」 목록, 맨 아래 「검토 기록」(검토별 요지·점수). 초안은 지우지 않는다(저작권 근거, CRAFT 10절).
3. `make.json` `reviews`에 한 줄:
   `{ "round": "v1", "file": "lyrics-v1.md", "applied_in": "lyrics-v2.md", "at": "…", "theology": { "blocker": 0, "major": {"1":0,"2":1,"3":2}, "open": 0, "strongest": "2" }, "lyricist": { "scores": {"1":7,"2":6,"3":8} }, "listener": { "pick": "1", "remembered": "…" } }`
   `open`은 반영 뒤 남은 BLOCKER·MAJOR 수 — 0이어야 넘어간다. 크게 고쳤으면 관점 검수를 고친 판에 한 번 더.
4. `make.json` `for_sketch` = 고친 판 파일. 인용 대조: `node motion/films/song/lyric-stats.mjs {film} lyrics-v2.md --quotes --record`.
   **그다음 가사를 관리자에게 글로 보인다**(크레딧 전에). 좋다고 하면 `make.json` `lyrics_locked` = { said, at, file } — 한 안이면 이게 있어야 시안으로 간다(관문). 「와닿지 않는다」면 줄을 고치지 말고 인물·장면부터 다시 본다(「love」 v14–v16).
5. 점수는 고르기를 대신하지 않는다 — 「빈손」은 작사가 2위안이 두 분의 1위였다(CRAFT 4-3). 그래서 2–3안을 **모두** 생성으로 넘긴다.
