# 15. 서로 가리키기
- 설명: `sheet.mjs {film} api` (desc_at 기록).
- 고정 댓글: comments.json 글을 스튜디오에서 달고 고정(studio-comment.js) → pinned_comment.
- 최종 화면: 한 번 듣기 → 1시간 + 재생목록, 1시간 → 한 번 듣기. 쇼츠 관련 동영상 = 한 번 듣기(__osbRelated) → related:"single".
- 다른 판(기타 버전 등)이 **공개되면** 원곡·1시간의 설명 둘째 줄과 고정 댓글에 그 판 링크를 넣는다(sheet.mjs가 status public일 때 자동, `sheet.mjs {film} api single loop60` + 고정 댓글 수정). 그 판에서는 원곡·1시간·모아 보기를 가리킨다.
  말: 판끼리 가리킬 땐 **원곡**(기타 버전 ↔ 원곡), 쇼츠·조각에서 다 듣는 곳을 가리킬 땐 **전곡**(관리자 2026-12-17 「원곡? 전곡?」).
- 본편(하나님 나라 영상)의 설명·고정 댓글에도 주제곡 1시간 링크 한 줄을 넣는 것을 관리자에게 제안.

## 브라우저에서 하는 방법 (2026-12-10에 해 본 그대로)
- 스크립트 넣기: 유튜브·스튜디오는 eval이 막혀 있다(Trusted Types). 페이지에서 아래 로더를 한 번 정의하고 `await __osbLoad('youtube/studio-comment.js')`.
  코드를 `{ … }` 블록으로 감싸야 같은 페이지에서 두 번 불러도 된다(최상위 `const`가 겹치면 두 번째 것이 조용히 실패해 옛 함수가 남는다).
  `window.__osbLoad = async p => { const c = await (await fetch('http://127.0.0.1:8765/' + p, { cache: 'no-store' })).text(); const s = document.createElement('script'); s.nonce = document.querySelector('script[nonce]')?.nonce; s.text = trustedTypes.createPolicy('osb' + Date.now(), { createScript: x => x }).createScript('{\n' + c + '\n}'); document.head.appendChild(s); }`
- 고정 댓글: watch 페이지(쇼츠는 /shorts/ 로 바뀜 → '댓글 보기' 버튼을 먼저 눌러 창을 연다) → `__osbCommentPrep('ko', comments.json[k].ko)` → 돌려준 자리(×innerWidth/1044)에 진짜 클릭 → `__osbMenuItems()` → 고정 → 확인창 '고정'(find) → `__osbCommentCheck`.
  쇼츠는 비공개·예약 중엔 댓글을 못 단다 — 공개된 뒤에.
- 최종 화면: 스튜디오 `video/<id>/edit` → `#endscreen-editor-link` 클릭 → '+ 요소' → 동영상 → '특정 동영상 선택' → **'다른 채널의 동영상 검색' 칸에 주소**를 `input.value` + `input` 이벤트로 넣는다(타이핑은 안 먹음). 결과 카드는 aria-label(제목)로 고른다 — 한 번 듣기와 후렴 쇼츠는 제목 앞이 같다.
  재생목록은 '+ 요소' → 재생목록 → 카드. 창이 좁으면 '저장'이 화면 밖 → `ytcp-button#save-button`(대화상자 안 것) `.click()`. 다시 열어 `ytve-endscreen-editor-preview-overlay-item` 글로 확인.
