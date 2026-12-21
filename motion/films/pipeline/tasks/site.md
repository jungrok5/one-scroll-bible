# 13. 사이트 /film — {film}
**기본(2026-12-17 관리자): 가벼운 유튜브 플레이어** — review.json `site { slug, title, h1, date, len, secs, kicker, sub, llms: { name, text } }` → `node motion/films/site-yt.mjs <film>` → film/<slug>/index.html · poster-h/card.jpg · films.json 맨 앞 한 줄. 국제판 업로드 뒤 다시 돌린다(다른 언어 링크). 폰 폭 확인: `py -m http.server 8799` → `node motion/films/page-shot.mjs http://127.0.0.1:8799/film/<slug>/ --widths 400,1280 --full`. 아래의 publish.py(브라우저에서 직접 그리기)는 짧은 2D 영상이고 관리자가 원할 때만.

README 6절. `review.json` `site_slug`(예 "messiah") → `py motion/films/publish.py {film} <slug>`(film.html·스크립트·script.json·글꼴 부분집합·film.m4a → `film/<slug>/f/`) → `film/<slug>/index.html`(silence를 본떠 FILM 설정·챕터·읽을 말씀) → 포스터 → `film/films.json` 맨 앞에 한 줄(`llms: { name, text }` 포함 — llms.txt의 영상 줄이 여기서 나온다, 2026-11-16 빠졌던 일). sitemap·llms.txt는 films.json에서 자동.
main 배포는 관리자 허락 뒤 — `node tools/deploy-main.mjs`(보기) → `--yes`(다른 세션이 main에 올린 것을 먼저 합친다). 확인: `node motion/films/film.mjs check {film} site`

**마지막 — 대화 피드백 정리**(관리자 2026-11-11 "공정에 마지막엔 대화에만 남은 피드백 같은 거 확인해서 공정에 반영하는 스텝을 넣어놔"): `film.mjs`의 feedback_log와 이 영상을 만든 대화 기록(세션 .jsonl)을 처음부터 훑어, 앞으로의 모든 영상에 적용할 말을 `pipeline/rules.json`(측정 가능하면 `stages.mjs` 검사도)·`tasks/*.md`·README로 옮긴다. 옮긴 것과 이 영상만의 것을 `review.json` `feedback_sweep = { at, items: [{ said, to, status: 'moved'|'film-only' }] }`에 적는다 — 검사 `sweep`.
