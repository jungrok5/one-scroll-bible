# 1. 곡 설계서 (brief.md)

먼저 `motion/films/song/CRAFT.md` 전부를 읽는다(특히 1 두 분의 귀 · 2 기준곡 · 4 가사 쓰는 법 · 12 교훈). 곡은 **영상이 나온 뒤** 그 영상의 이야기에서 만든다(rules ost-after-film).

1. 영상의 원고(`motion/films/{film}/script.json`)와 review.json의 logline·parts를 읽고, 노래가 될 장면을 고른다 — 인물의 마음이 가장 진한 순간.
2. `sound/theme/brief.md`의 「(채우기)」를 모두 채운다: 이야기 · 마음 한 줄 · 대비 하나 · 사건 1–2개(장절) · 훅 후보 3개 · 기준곡 · 소리.
3. 기준곡이 기본(머무르)이 아니거나 1년이 넘었으면: 새 후보를 관리자에게 묻고, 정해지면 `song.mjs brief {film} reference`(곡·가수·주소를 채워) 백그라운드 에이전트로 짜임새 분석 → `make.json` `reference`에 표로.
4. 관리자에게 설계서를 짧게 보인다(마음 한 줄 · 대비 · 훅 후보 3개 · 소리). 방향 OK를 받으면 `song.mjs approve {film} brief "관리자: …"`.
   관리자·아내가 한 말은 받는 즉시 `song.mjs feedback {film} "<누가>" "<한 말>"`.
