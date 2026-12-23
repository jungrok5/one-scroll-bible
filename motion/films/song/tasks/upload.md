# 13. 올리기 (스튜디오)
- API 업로드는 비공개로 잠긴다(감사 전) → 스튜디오에서. motion/youtube/studio-upload.js를 javascript 도구에 붙여 넣고 youtube.json entry를 넘긴다.
- 처음엔 비공개 → 일부 공개로 관리자에게 링크. 관리자 OK를 `song.mjs approve {film} upload "관리자: …"`로 적는다.
- uploaded.json {base}["{key}"]에 {key, id, status, file} 기록. 채널 크롬은 채널 계정에 로그인된 쪽을 골라야 한다.
