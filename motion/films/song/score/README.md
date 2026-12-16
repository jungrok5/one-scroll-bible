# 악보 도구 — 한 번에: `node motion/films/song/score/make.mjs <film>[:<곡>]` (공정 18단계, `song.mjs run <film> score`)
처음 한 번 `make.mjs setup` → motion/out/score-tools/(파이썬 venv: librosa·music21·soundfile·pymupdf + npm verovio).
make.mjs = analyze(목소리·반주가 바뀌었을 때만) → transcribe --check → render(멜로디·코드 PDF) → chords(기타 코드 PDF, 카포 자동) → **check.py**
(악보↔바닥 글 틈 ≥ 8pt, 글자 겹침, Type3 글꼴 — 하나라도 있으면 멈춤; 관리자 2026-12-15 「겹치네」「글자깨진것」).
교차 확인: `crosscheck.py` — 같은 노래의 다른 판으로 음·코드를 마디별 비교(tasks/score.md 9).
조·bpm·구간·트랙 이름은 곡마다 theme-song.json·audio/에서 읽는다(「빈손」에 묶인 값 없음).

# 주제곡 악보 — 교회·사람들이 연주할 수 있게 (2026-12-15)

관리자 「이걸 교회나 사람들이 연주할 수 있는 악보로 만들어줘」 — 고른 곡(받아 둔 목소리 트랙 `audio/stem-vocals.mp3`와 Suno 음절 정렬
`lyrics-alignment.json`)에서 자동으로 채보하고, **반주자가 원곡과 함께 들으며 확인한 뒤** 낸다. 자동 채보는 초안이다.

Suno의 MIDI 추출(`audio-midi`)은 Premier 플랜 전용이라(Pro는 403) 이 컴퓨터에서 한다.

## 준비 (한 번)
```
py -m venv <폴더>/sheetenv && <폴더>/sheetenv/Scripts/python -m pip install librosa music21 soundfile
cd <폴더> && npm i verovio          # 파이썬 verovio는 윈도 py3.9 바퀴가 없어 node 판을 쓴다
```

## 순서 (곡 폴더 = motion/films/<film>/sound/theme…)
1. `python analyze.py <곡 폴더>` — 목소리 음높이(pyin) · 박자 격자(드럼+베이스, bpm은 theme-song.json) · 반주 chroma · 베이스 → `score/analysis.npz`
2. `python transcribe.py <곡 폴더> --check` — 음절마다 음(길게 끄는 곳은 여러 음), 8분음표 자리 먼저·분명할 때만 16분,
   옥타브는 나란한 줄(같은 가사 줄 · 1절↔2절 · 프리1↔프리2)과 맞춰 아래로 잡힌 것만 올리고, 못 잡은 음절은 나란한 줄에서 빌린다.
   코드 = 반 마디마다 베이스 근음 + 조성 안의 화음 종류(베이스가 쉬면 반주 chroma). 출력: `notes.json` · `melody.musicxml` · `check.mp3`
   (채보한 음을 부드러운 소리로 + 원곡 목소리 — 어긋나면 귀에 바로 들린다). 수치: `pitch_match`(목소리와 같은 반음 비율) · `long_notes_on_chord`.
3. 고칠 것은 `score/fixes.json` `{"<마디>.<박>": {"midi": 63, "d": 1}}` 또는 `"drop"` → 2를 다시.
4. `VEROVIO_DIR=<폴더>/node_modules/verovio node render.mjs <곡 폴더> <곡 폴더>/score/melody.musicxml "멜로디·코드 악보 (원조 B)"` — A4 PDF
   (남성 노래라 높은음자리표 아래 8, 한 줄 2마디, 후주는 2마디만). 머리·바닥 글은 `score/sheet.json`(이용 범위 글은 관리자가 정한다).
5. `node chords.mjs <곡 폴더> 4` — 기타 코드 악보(가사 위에 코드, 카포 N의 코드 모양 + 운지표, 2단). 교회 기타 반주자가 가장 많이 쓰는 꼴.

## 「빈손」 첫 결과 (2026-12-15)
박자 격자 70.002 bpm · 오차 3.7 ms · 음 320개 · 목소리와 같은 반음 88% · 긴 음이 코드 음 26/36(앞당김 포함) · 음역 B2–B4(후렴 끝 애드리브 E5).
카포 4 → Em Bm D Am C G(쉬운 개방 코드). **아직 사람이 확인하지 않음** — 1절 「셨」 C♮ · 「죄」 F♮ 같은 조성 밖 음, 2절 후렴 끝 애드리브, 구간마다 코드.
