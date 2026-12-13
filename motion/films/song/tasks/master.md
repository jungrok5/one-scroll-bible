# 6. 고른 곡 받기 · 구간 · 제목

1. **관리자 다운로드 OK**(Pro 월 20곡, 이번 달 남은 수를 말한다) → `song.mjs approve {film} master "관리자: …"`.
2. **공식 다운로드로** 고른 곡 하나를 받는다 — WAV(유통사가 요구) + 작업용 mp3. 녹음·스트림 리핑은 약관 위반(CRAFT 7·10절). stems·커버는 기본으로 받지 않는다.
   보관: `sound/theme/audio/<곡>-song.mp3`(커밋), WAV는 `motion/out/{film}/theme/`(커밋 안 함). `make.json` `master.download` = `{ at, format, said, file }`.
3. 구간: Suno `audio-analysis` + `audio-lyrics-alignment` → `sound/theme/theme-song.json` `sections`(intro · verse · pre · chorus · bridge · final_chorus · outro, 초) · bpm · key · `hum_line`(후렴 첫 줄이 나오는 시각들).
4. `song.json`: `clip` = 고른 곡 id, `audio`, `duration`, `title` = **후렴 첫 줄**(CRAFT 9절 — 올린 뒤 바꾸면 영상에 구운 글자는 못 바꾼다). 다르게 가면 `title_reason`.
   `authorship`(사람이 정한 주제 · 영상에서 쓴 가사 · 초안→수정 이력 위치)을 확인한다 — 저작권 판단 근거.
5. 다음은 7단계(가사 시각) — 내보내기 공정(README 11절).
