# 5.5 쇼츠 — {film}
**먼저 형식을 본다** (review.json `format`). 2026-12-15 「kingdom」: 이 지시서가 3분 영상용(짧은 쇼츠 2편 이상)만 말해서, 20분 영상인데
관리자가 정한 장면 쇼츠 15편 + 반복 쇼츠 3편(#162) 대신 원고 단계 후보 3편만 만들 뻔했다(관리자 "20분인데 쇼츠 3편이라니. 14분 첫영상은 21편").
- **long(가로 본편 + 장면 쇼츠)**: 본편의 장면 하나하나가 쇼츠다 — 첫 영상 14분 → 21편, 「kingdom」 20분 → 18편(장면 15 + 반복 3) + 후보 5.
  목록은 소리 단계 전에 정한 `sound/plan-shorts-music.json` `scene_shorts.list`(줄 id: from_id → to_id, picked, kind scene|loop|reserve) —
  음악이 그 경계에서 맺히게 짜기 때문(rules music-shorts-boundaries). 수는 장 구성에서 나온다: 장마다 1–3편, 1분에 약 0.8편이 기준.
- **short(3분 세로)**: 세로판 자체가 쇼츠. 여기서는 한 연결만 담은 짧은 반복 쇼츠 2편 이상(review.json `clips_plan`).

근거: `pipeline/insights.json` shorts-loop — Shorts 피드는 끝까지 보고 **다시 보게 되는** 편만 계속 밀어 줬다(평균 시청률 110%·228%; 50–60%인 편은 곧 멈춤);
person-why-clip — 사람·장면 제목(「베드로는 왜 …」)이 개념 질문보다 약 4배 멀리 갔다; shorts-loop — 피드가 민 편은 밝고 계속 움직이는 화면.

고르는 법(새로 고를 때 · `script.json` at과 해설 길이로):
- 시작은 해설이 막 시작하는 곳(첫 해설 1초 안) — 가능하면 질문으로. 장 제목으로 열어도 된다(제목 1초 안, 해설 3.5초 안 — 음악이 깨끗이 시작할 때).
- 끝은 말이 끝난 곳(맺힌 줄 + 꼬리). 반복 쇼츠는 마지막 말이 첫 말로 다시 이어지게: 답 → 다시 그 질문.
- 길이 20–60초, 목표 40초 안팎(`targets.json` clips). 더 길게는 관리자가 그 편에 허락한 것만(`max_s`).
- 화면은 밝고 멈추지 않는 구간.

만들기:
1. `node motion/films/shorts-music-check.mjs {film}` — 지금 원고·음악(cues.json)에서 쇼츠마다 음악이 시작·끝에서 맺히는지. 소리를 고친 뒤 어긋났으면
   경계를 몇 초 옮겨 맞춘다(`end_cue`·`start_cue`·`from_id`를 그 편에 적고 `change_<날짜>`에 이유). 내용이 바뀌는 선택(줄을 더 넣거나 빼기·60초 넘김)은 관리자에게 묻는다.
2. `node motion/films/film.mjs run {film} clips` (clips.mjs: lib-shorts.mjs로 **지금 원고의 시각**을 계산해 자르고 review.json `clips`를 다시 쓴다 —
   계획에 적힌 초 숫자는 쓰지 않는다, 원고가 움직이면 낡는다. 마지막 0.5초가 첫 프레임으로 녹아들고, 긴 영상의 쇼츠는 −14 LUFS로 올림.)
3. 훅 표지: `motion/youtube/thumbs/shorts/clips-{film}/hooks.json` + `src/<id>.jpg` → `py motion/youtube/thumbs/shorts/make.py clips-{film}` (rules shorts-cover-hook).
4. 보이기: 만든 쇼츠를 SendUserFile로(많으면 한 영상에 이어 붙여 한 번에).

올리기는 sheet·publish 단계: **본편 공개 다음 날부터**(주일 건너뜀) — 3편 이하면 1–2일 간격. 장면 쇼츠처럼 많으면 간격을 관리자에게 묻는다
(첫 영상 21편은 매일 한 편이었다 · insights shorts-loop) — 정한 일정은 publish.md에 같이 넣는다. 쇼츠 설명 첫 줄·고정 댓글은 본편으로(rules shorts-to-long-text), 인스타·스레드에도 같은 날(rules clips-social).
