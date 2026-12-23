# 18. 악보 — 멜로디·코드 악보 + 기타 코드 악보 (교회·사람들이 부르고 연주하게)
관리자 2026-12-15: 「교회나 사람들이 연주할수 있는 악보로」 · 「주제곡 만들면 같이 전부 준비되도록 도구로」. 도구 설명: motion/films/song/score/README.md

1. 재료(곡 폴더 audio/): 목소리 트랙 `stem-vocals.mp3`(필수)와 반주 `stem-instrumental.mp3`(또는 이름에 mr이 든 mp3). 드럼·베이스 트랙이 있으면 박자·코드가 더 정확하다.
   Suno stems는 **공식 다운로드만**(관리자 다운로드 OK). theme-song.json에 bpm·key·sections, lyrics-alignment.json·mv-lyrics.json(7단계)이 있어야 한다.
2. 처음 한 번: `node motion/films/song/score/make.mjs setup` (motion/out/score-tools/ — 파이썬 librosa·music21 + verovio)
3. `node motion/films/song/song.mjs run {film} score` = `score/make.mjs {film}` — 분석 → 채보 → 확인 음원(score/check.mp3) → 멜로디·코드 악보 PDF → 기타 코드 악보 PDF(카포 자동: G·C·D·A·E 모양) → **PDF 검사**(악보가 바닥 글·머리 글에 닿음, 글자 겹침, 깨지는 Type3 글꼴이면 멈춤).
4. 직접 본다: 첫 장 PNG(`*-p1.png`)와 PDF 마지막 장. 가사와 음표 사이·구간 이름과 코드가 붙어 보이지 않는지.
5. **반주자(사람) 확인** — 자동 채보는 초안이다(음높이 일치 ~88%). check.mp3(합성 멜로디 + 원래 목소리)를 들으며 PDF를 따라가 틀린 음·리듬·코드를 적는다.
   고칠 곳은 `score/fixes.json` `{"<마디>.<박>": {"midi": 71, "d": 1, "syl": "빈"} | "drop"}` → make.mjs 다시. 확인이 끝나면
   `song.mjs approve {film} score "반주자: …"`, sheet.json subtitle에서 「초안(반주자 확인 전)」을 뺀다.
6. 이용 범위 글(sheet.json licence)은 **관리자가 정한다** — 정하기 전에는 [초안]으로 남고 관문이 ✗.
7. 배포(관리자 결정 뒤): 사이트에 무료 PDF 내려받기 + 유튜브 설명·고정 댓글에 링크.
8. **교차 확인에 Suno 듣기(audio-listen)를 쓰지 않는다**(2026-12-16): 「빈손」 원곡·기타 GF-1·GF-2의 코드를 물었더니 C장조 / E장조 / F-G-Em-Am 반복으로 셋이 서로 다르고,
   Suno 자신이 잰 조(B장조)와도 어긋났다. 코드·음 확인은 (1) 받은 음원에 이 도구(analyze·transcribe)를 다시 돌려 마디별로 비교하거나 (2) 반주자 귀로.
   커버(기타판 등)는 원곡과 코드·선율이 조금 다를 수 있어, 어긋남 = 악보 틀림은 아니다 — 원곡이 기준.
9. **교차 확인 도구** `score/crosscheck.py <곡 폴더> <다른 판 음원> <그 판 lyrics-alignment.json> <이름>` → score/crosscheck-<이름>.md·json.
   다른 판(기타판 등 — 공식 다운로드)의 음절 시각을 Suno 정렬로 받아(audio-lyrics-alignment, 무료) 원곡 음절과 글자로 짝짓고, 음·코드를 마디별로 비교한다.
   「원곡 목소리 = 다른 판 ≠ 악보」만 고칠 후보(fixes.json에 why와 함께). 목소리+기타가 섞인 음원이라 음은 1/3 남짓만 들린다(「빈손」 GF-2: 117/306음절) —
   4도 차(d5)는 기타 음을 잡은 것일 때가 많다. 코드 차이는 커버가 바꾼 것일 수 있어 반주자에게 넘긴다.
   「빈손」 첫 결과(2026-12-16): 음 78% 일치, 고친 곳 2(9.2.25 셨 C→B, 23.2 데 C#→D#), 남은 의심 7.2 물(D# vs D — D♮은 조 밖이라 사람 귀로), 코드 75% 일치(다른 14곳 중 많은 수가 나란한조 짝 E↔C#m·B↔G#m).
