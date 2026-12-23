# 7. 가사 시각·줄 id
- 곡 폴더 {dir}/ 에 song.json(title·audio·duration·work·loop_minutes·tags·schedule)과 곡 mp3가 있어야 한다.
- 가사 정렬: Suno audio-lyrics-alignment(또는 ElevenLabs transcribe) 결과를 alignment.json으로 두고 `node motion/films/song/lyrics.mjs {film}`
  → mv-lyrics.json(화면 가사 시각) + lyrics.json(줄 id L01…, sung 배열). 이미 있는 id·echo는 지킨다 — id는 번역 키다.
- echo = 그 줄이 따르는 성경 구절(USFM). 번역자가 그 언어 성경 낱말을 그대로 쓰게 하는 장치라 손으로 적는다.
- **가사는 한 박 먼저 나온다**(따라 부르기 — 관리자 2026-12-15 「가사가 살짝 미리나와야 따라 부르기 좋거든」): a = 첫 낱말 − 60/bpm(「빈손」 0.86 s), song.json `mv.lyric_lead_s`로 바꿈.
  mv-lyrics.json의 s·e = 실제로 부르기 시작·끝(build.mjs가 미리 보기에 쓴다). 이미 공개한 곡의 mv-lyrics.json은 관리자 OK 없이 다시 만들지 않는다.
