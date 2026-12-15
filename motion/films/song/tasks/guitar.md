# 19. 기타 버전 — 노래(기타 한 대 + 목소리) · 연주곡(기타 한 대)
관리자 2026-12-15 「기타로 연주한 버전도 만들수있을까?」 → 「응 해줘」. 비용(Suno 크레딧 약 20 = 4곡)은 관리자 OK 뒤에.

1. Suno `audio-covers-create` — clip_id = 고른 전곡(song.json clip), **audio_influence 0.6**(선율은 지키고 편곡만 바꿈), 모델 v6 Pro, idempotency_key `{film}-guitar-<vocal|inst>-<날짜>`.
   - 노래: 가사 그대로(lyrics = 전곡 가사), style 「intimate acoustic guitar ballad, solo <원곡 목소리> vocal, one fingerpicked steel-string acoustic guitar only, gentle strumming in the chorus, warm close-mic, quiet and honest, <bpm> bpm」,
     negative 「drums, piano, strings, synth, bass, choir, backing vocals, orchestral, cinematic」
   - 연주곡: instrumental true, style 「solo acoustic guitar instrumental, fingerstyle steel-string guitar plays the vocal melody clearly over gentle chords, no vocals, warm and intimate, quiet devotional, <bpm> bpm」,
     negative 「vocals, singing, drums, piano, strings, synth, bass, choir, orchestral」
2. 기록: theme-song.json `guitar.{vocal,instrumental}` = {idempotency_key, style, negative_style, clips:[{label G-1…/GI-1…, id, url, sec}]} — 「빈손」(kingdom) 것이 본보기.
3. 관리자에게 Suno 링크 4개를 보내 듣고 고르게 → `guitar.pick = {vocal: "G-1", instrumental: "GI-2", said: "관리자: …"}`.
4. 고른 것만 **공식 다운로드**(관리자 OK) → 곡 폴더 `audio/guitar-vocal.mp3` · `audio/guitar-instrumental.mp3`.
5. 쓰임: 기타 코드 악보(18)와 함께 — 따라 치며 연습하는 영상(코드 악보 화면 + 연주곡), 예배 반주 MR. 올릴지·어디에 둘지는 관리자 결정.
