# 10. 쇼츠 하루 하나 예약
- 날짜: song.json schedule(start, time 19:00 KST)부터 하루 하나, 주일(KST)은 건너뛴다. 이미 나간 쇼츠는 shorts.<이름>.at.
- 유튜브: 스튜디오 업로드 → 예약(publish_at), 관련 동영상 = 한 번 듣기, 세로 표지. uploaded.json에 key short-<이름>, publish_at.
- 인스타 릴스: Meta Business Suite(meta-reels.js, __osbLang='<work>') 같은 시각 예약. 스레드: threads-reels.js 같은 시각.
- 게시/예약하면 social.json 그 항목에 published(시각·url)를 적는다.
