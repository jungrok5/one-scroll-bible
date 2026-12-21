# 1. 곡 설계서 (brief.md)

먼저 `motion/films/song/CRAFT.md` 전부를 읽는다(특히 1 두 분의 귀 · 2 기준곡 · 4 가사 쓰는 법 · 12 교훈). 곡은 그 영상의 주제·이야기에서 만든다 — 본편이 만드는 중이어도 된다(rules ost-after-film). 곡은 영상의 주제 안에서 고르되, **부르는 「나」는 성경 인물 한 사람과 장면 하나**로 묶는다(「빈손」 베드로 · 「그만하고 싶은가요」 엘리야 — 「love」는 추상 주제로 시작해 가사 v1–v16이 돌았다, CRAFT 12절).

0. `song.mjs songs {base}` — 이 영상에 이미 있는 곡. 그 곡들의 `lyrics-v*.md`(안 고른 가사안)와 `suno-songs-v*.json`(이미 만든 시안)을 먼저 읽는다 — 안 고른 안이 이번 곡의 출발점이 될 수 있고, 이미 Pro로 만든 시안은 새 크레딧 없이 다시 들을 수 있다.

1. 영상의 원고(`motion/films/{base}/script.json`)와 motion/films/{base}/review.json의 logline·parts를 읽고, 노래가 될 장면을 고른다 — 인물의 마음이 가장 진한 순간.
2. `{dir}/brief.md`의 「(채우기)」를 모두 채운다: 이야기 · 마음 한 줄 · 대비 하나 · 사건 1–2개(장절) · 훅 후보 3개 · 기준곡 · 소리.
3. 기준곡이 기본(머무르)이 아니거나 1년이 넘었으면: 새 후보를 관리자에게 묻고, 정해지면 `song.mjs brief {film} reference`(곡·가수·주소를 채워) 백그라운드 에이전트로 짜임새 분석 → `make.json` `reference`에 표로.
4. 관리자에게 설계서를 짧게 보인다 — **가사보다 먼저 인물·장면·훅 질문 2–3안**(읽고 고르기 쉽고 크레딧이 안 든다) · 마음 한 줄 · 대비 · 소리 · 내보내기. 방향 OK를 받으면 `song.mjs approve {film} brief "관리자: …"`.
   관리자·아내가 한 말은 받는 즉시 `song.mjs feedback {film} "<누가>" "<한 말>"`.
