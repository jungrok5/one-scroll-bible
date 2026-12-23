---
name: make-song
description: Make a song (주제곡·찬양 노래) from a topic to release, at the level of 「오늘도 빈손인가요」 and 「그만하고 싶은가요」 — biblical person and hook, lyrics, reviews, Suno sketches, audio defect check, mastering, music video, streaming release. Use when asked to make or continue a song ("노래 만들자", "다음 노래", "이 주제로 노래", "가사 써줘", "주제곡", "기타 버전", "영어로 부르는 판", "음원 발매"), or to check or fix a song's audio file ("소리가 이상해", "잡음").
---

# /make-song — 주제 하나로 노래 한 곡

이 파일은 **입구**다. 규칙과 이유는 여기 적지 않는다 — 코드가 쥔다. 새로 배운 것도 여기가 아니라 아래 자리에 넣는다.

| 무엇 | 어디 |
|---|---|
| 단계와 관문 | `motion/films/song/stages.mjs` (`song.mjs status`가 다음 할 일 하나를 말해 준다) |
| 단계별 지시문 | `motion/films/song/tasks/<단계>.md` (`song.mjs task`가 출력) |
| 이유 · 두 분의 귀 · 두 곡의 틀 · 교훈 | `motion/films/song/CRAFT.md` |
| 고른 스타일 원문 · 쓰면 안 되는 말 | `motion/films/song/styles.json` |
| 음원 검사 · 마무리 | `song.mjs qc` · `finish.mjs` |

## 시작
1. 이어서 하는 곡이면 `node motion/films/song/song.mjs songs <film>` → `status <곡>` → `task <곡> <NEXT 단계>`. 컴팩트한 뒤에도 이것부터.
2. 새 곡이면 **CRAFT.md를 끝까지 읽고**(특히 1 · 4-5 · 12 · 13절):
   - 영상이 있는 곡: `song.mjs new <film>[:<곡>] "<영상 제목>"`
   - **주제만 받은 곡**: `song.mjs new <영문 이름> "<주제>" --alone`
3. NEXT에 나온 단계만 한다. 관문이 ✓가 되기 전에 다음으로 가지 않는다.

## 관리자를 부르는 때 — 이 다섯 번만
그 사이는 묻지 않고 간다. 한 번에 하나씩, 고르기 쉬운 모양으로.
1. **방향**: 인물 · 장면 · 훅 질문 2–3안(글만, 크레딧 없음) → direction · approve brief
2. **가사**: 검토를 마친 가사 한 편을 글로(크레딧 없음) → lyrics_locked
3. **시안 비용**: `sketch-plan`이 말한 호출 수와 크레딧 → approve sketch
4. **고르기 + 받기**: 링크 표로 듣고 1 · 2위와 이유. 같은 자리에서 다운로드 1곡 + stems 약 10크레딧 OK → pick · approve master
5. **다 고친 노래**: 검사를 통과한 전곡 하나 + 남은 의심 자리 모음(있으면) → verdict

그 뒤 뮤직비디오 · 올리기 · 공개 · 발매는 단계마다 정해진 승인(`stages.mjs` approve)을 따른다. 공개와 발매 제출은 올라간 그 파일을 보고 들은 뒤의 OK만 OK다.

## 지킬 것
- 두 분의 말은 받는 즉시 `song.mjs feedback <곡> "<누가>" "<한 말>"`, 반영하면 `applied`.
- **검사 ✓를 「괜찮다」고 말하지 않는다** — 무엇을 재고 무엇을 못 재는지 CRAFT 13절에 있다. 나는 소리를 들을 수 없다.
- 결제 · 로그인 · 비밀번호는 관리자가. 다운로드와 크레딧은 OK 뒤에.
- 뮤직비디오를 새로 그리면 `/make-film`의 화면 규칙을 따른다.

## 끝날 때마다 — 공정을 고친다
관리자가 귀로 찾은 흠은 **검사가 놓친 것**이다. 고치고 끝내지 말고: ① 그 원본에서 `qc.py`가 잡게 할 수 있는지 보고 ② 되면 넣고, 앞 곡들 원본에 돌려 잘못 짚지 않는지 확인하고 ③ 안 되면 CRAFT 13절 「못 잡는 것」에 적는다.
가사 · 소리의 새 기준은 CRAFT 1절, 고른 스타일은 styles.json, 순서가 바뀐 것은 stages.mjs 관문.
