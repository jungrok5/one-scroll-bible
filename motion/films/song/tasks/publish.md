# 14. 공개 + 재생목록
- 공개는 관리자 OK가 있어야(주일 KST 금지). `node motion/youtube/yt-api.mjs privacy <id> public`.
- 재생목록 「노래 모아 보기」(국제 「Songs — Bible in One Scroll」, 2026-12-21 「주제곡 모아 보기」에서 바꿈 · song.json playlist): 없으면 playlist-new, 있으면 playlist-add. 새 곡은 같은 재생목록에 넣는다.
- **썸네일 A/B**(가로만 — 쇼츠는 없음): song.json `youtube_thumbs.<키>`가 배열이면 youtube.json에 `ab`(2–3장)가 생긴다. 처리가 끝난 뒤 스튜디오 편집 페이지에서
  `studio-publish.js` → `__osbPublish('ko', '<id>', { thumbs: <youtube.json ab>, publish: false })`(공개는 OK 뒤 yt-api). 2주 뒤 이긴 그림을 다음 노래의 기본 결로(README A/B 결과).
  테스트를 한 번 돌린 영상은 한 장 바꾸기가 막힌다 — 끝낼 때 `__osbThumb`/`__osbThumbKeep`(motion/README.md 3b).
