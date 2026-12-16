# 8. 인스타 · 스레드 — {film}
형식 short: 같은 공개 시각으로 `motion/social/meta-reels.js`(릴스, 90초 넘으면 instagram.com 웹), `threads-reels.js`. 기록: uploaded.json `{film}.instagram`·`threads`.
형식 long(본편이 릴스·스레드 길이를 훨씬 넘음): 본편 대신 **장면 쇼츠**를 같은 날 같은 방식으로 올린다(rule clips-social) → uploaded.json `{film}.clips.<id>.instagram`·`threads`. 본편은 스토리/게시물에 유튜브 링크로만.
   **본편 공개 전에** 끝낸다 — 첫 장면 쇼츠가 본편 다음 날이다(「kingdom」은 당일 아침에 걸었다).
   계획: `node motion/social/film_reels_plan.mjs {film}` → `motion/out/insta/reels-{film}/plan.json`·`threads.json` (날짜 = 쇼츠 예약 시각, 표지 = 쇼츠 훅 표지, 글은 유튜브 본편을 가리킴).
   올리기: 페이지에서 `window.__osbLang='{film}'` 뒤 meta-reels.js · threads-reels.js 를 불러 `__loadPlan()` — 그 파일들이 reels-{film}/ 을 읽는다.
