# 12. 올릴 글 — 서로 촘촘히 가리키기 (관리자 2026-12-10)
- `node motion/films/song/sheet.mjs {film}` → youtube.json(제목·설명·태그·번역) · comments.json(고정 댓글) · social.json(인스타·스레드).
- 링크 규칙(코드에 있음): 모든 길은 1시간 반복으로. 한 번 듣기 → 첫 줄 1시간 + 재생목록 / 1시간 → 한 번 듣기 + 재생목록 /
  쇼츠 → 전곡 + 1시간 / 스레드 → 두 링크 / 인스타 → 유튜브에서 「빈손」 검색 안내(링크 안 눌림).
- 문구는 i18n/<code>.json의 text 키(ko·en이 원본). 영상을 올린 뒤 id가 생기면 다시 돌린다.
- 이미 올린 영상: `sheet.mjs {film} api [키…]` 로 제목·설명·번역을 API로 넣고 uploaded.json desc_at을 적는다.
