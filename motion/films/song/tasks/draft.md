# 2. 가사 2–3안 (lyrics-v1.md)

CRAFT.md 4절(가사 쓰는 법)을 다시 읽고 쓴다. 설계서(brief.md)의 마음 · 대비 · 사건 · 훅 후보를 지킨다.

- **2–3안을 결이 다르게**: 같은 이야기를 다른 마음 쪽에서(「빈손」 v1: 지친 하루의 말 · 자격 없다는 마음 · 다시 시작). 안마다 다른 훅.
- 파일 모양(`lyric-stats.mjs`가 읽는다): 안마다 `## 가사안 N 「제목」 — 한 줄 설명`, 그 아래 `[Intro] [Verse 1] [Pre-Chorus] [Chorus] [Verse 2] [Pre-Chorus 2] [Chorus] [Bridge – soft] [Final Chorus – full band, key up] [Outro]` 꼬리표와 부르는 줄, 안 사이 `---`.
  맨 아래 `## 개역개정 대조`에 쓴 장절(「눅 5:3·4·5 · 22:32」 꼴 — 인용 대조가 이 목록을 받는다).
- 같은 후렴은 **글자까지** 같게(Suno가 같은 선율을 붙인다). 후렴 첫 줄 = 훅, 곡에서 3번 이상.
- 따옴표 인용은 `node motion/narration/krv.mjs luk.5.8 …`로 받은 개역개정 그대로, 브리지에 1–2개.
- 쓴 뒤 **CRAFT 2-2 점검표**를 안마다 직접 채워 파일 맨 아래 `## 기준곡 점검표`에 둔다(특히 6 절마다 물건 · 4 두 줄 한 짝 — 도구가 못 잰다). 작사가 검토가 같은 표를 다시 채운다.
- 그리고 `node motion/films/song/lyric-stats.mjs {film} lyrics-v1.md` — 숫자는 방향이지 관문이 아니다(CRAFT 4-2·4-3). 크게 벗어나면 이유가 있는지 본다.
- `make.json` `drafts`에 `{ "round": "v1", "file": "lyrics-v1.md", "ids": ["1","2","3"] }`.
