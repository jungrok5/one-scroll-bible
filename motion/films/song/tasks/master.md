# 6. 고른 곡 받기 · 구간 · 제목

1. **관리자 다운로드 OK**(Pro 월 20곡, 이번 달 남은 수를 말한다) → `song.mjs approve {film} master "관리자: …"`.
2. **공식 다운로드로** 고른 곡 하나를 받는다 — WAV(유통사가 요구) + 작업용 mp3. 녹음·스트림 리핑은 약관 위반(CRAFT 7·10절). stems·커버는 기본으로 받지 않는다.
   보관: `{dir}/audio/<곡>-song.mp3`(커밋), WAV는 `motion/out/{base}/{key}/`(커밋 안 함). `make.json` `master.download` = `{ at, format, said, file }`.
3. 구간: Suno `audio-analysis` + `audio-lyrics-alignment` → `{dir}/theme-song.json` `sections`(intro · verse · pre · chorus · bridge · final_chorus · outro, 초) · bpm · key · `hum_line`(후렴 첫 줄이 나오는 시각들).
4. `song.json`: `clip` = 고른 곡 id, `audio`, `duration`, `title` = **후렴 첫 줄**(CRAFT 9절 — 올린 뒤 바꾸면 영상에 구운 글자는 못 바꾼다). 다르게 가면 `title_reason`.
   `authorship`(사람이 정한 주제 · 영상에서 쓴 가사 · 초안→수정 이력 위치)을 확인한다 — 저작권 판단 근거.
5. 다음은 7단계(가사 시각) — 내보내기 공정(README 11절).

**앞 곡과 크기 비교(2026-12-23)**: `python -I motion/films/song/album_master.py --measure <앞 곡.wav> <이 곡.wav>` — voice가 -8보다 낮으면(목소리가 먹먹) 영상 만들기 전에 EQ로 맞추고 앞 곡과 이어 붙여 들어 본다. **EQ는 합쳐서 3 dB 안쪽** — +11 dB로 맞춘 판은 관리자가 바로 「목소리가 변형된 느낌」이라 했다(2026-12-23). 3 dB로 안 되면 크기만 맞추고 음색 차이는 그대로 둔다(또는 곡을 다시 뽑는다). 숫자(voice)를 맞추려고 음색을 바꾸지 않는다.
**끝소리(2026-12-23)**: 같은 `--measure`가 끝 0.1초 고음 잡음도 잡는다(✗). 영상 만들기 전에 `--tail 2.5`와 같은 방법으로 지운다 — 「그만하고」·「빈손」 기타는 유튜브에 그 소리가 든 채로 나갔고 올린 뒤엔 음원을 못 바꾼다.
