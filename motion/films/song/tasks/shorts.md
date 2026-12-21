# 16. 세로 전곡 올리기 (유튜브 쇼츠 · 인스타 릴스 · 스레드)
- **세로는 전곡 하나(vfull, 3분 안)뿐 — 쇼츠 조각은 만들지 않는다**(관리자 2026-12-21 「유튜브 쇼츠 잘게 나눈 건 안 하기로 했어 어쩔 수 없이 둔 거잖아」). 같은 파일을 유튜브(1440 사본)·인스타·스레드에, 아래 방법대로.
  아래 「쇼츠 하루 하나」 줄은 조각을 따로 만들 때(관리자가 원할 때)만 쓴다.
- 날짜: song.json schedule(start, time 19:00 KST)부터 하루 하나, 주일(KST)은 건너뛴다. 이미 나간 쇼츠는 shorts.<이름>.at.
- 유튜브: 스튜디오 업로드 → 예약(publish_at), 관련 동영상 = 한 번 듣기, 세로 표지. uploaded.json에 key short-<이름>, publish_at.
- 인스타 릴스: Meta Business Suite(meta-reels.js, __osbLang='<work>') 같은 시각 예약. 스레드: threads-reels.js 같은 시각.
- 게시/예약하면 social.json 그 항목에 published(시각·url)를 적는다.
- **인스타·스레드에는 전곡 세로(vfull, 3분 안)도** 올린다 — 쇼츠 조각만으로 끝내지 않는다(관리자 2026-12-17). 같은 파일 하나를 릴스·스레드에, 1080 그대로.
  기타 버전 등 다른 판도 같은 방식(<work>-<판>-vfull.mp4). 일요일 공개 금지·관리자가 올릴 그 파일을 보고 OK한 뒤.
  - **인스타·스레드는 Browser 1에 로그인돼 있다**(2026-12-22 — 유튜브 채널 크롬 Browser 2는 둘 다 로그아웃). select_browser로 Browser 1을 고른 뒤 새 탭에서. 파일은 relay(threads-reels.js의 OSB RELAY 버튼을 실제 클릭) → __putR('out/…', input).
  - **스레드 AI 레이블**: 작성 창 오른쪽 위 ⋯ → 「AI 레이블 추가」(게시물에 「AI 콘텐츠」로 보임). 게시 뒤에는 15분 안 「수정」 창의 ⋯에서만 넣을 수 있고, 지나면 못 넣는다(2026-12-22 「빈손」 스레드 두 개는 놓침). 인스타는 공유 화면의 「AI 레이블 추가」 토글.
  - **인스타 전곡은 instagram.com 웹에서**: Business Suite 릴스 작성기는 90초까지만 받는다("trim to less than 90 seconds"). 만들기 → 게시물 →
    relay로 mp4 넣기 → 자르기 '원본' → 편집에서 커버 '컴퓨터에서 선택'(input accept=image/jpeg,image/png에 relay) → 캡션 → **AI 레이블 추가 켬** → 공유.
  - 캡션은 실제 키 입력으로 넣고 **끝에 빈칸 하나**를 붙인다 — 안 붙이면 해시태그 자동완성이 마지막 태그를 바꾼다(2026-12-17 #성경 → #성경구절).
    Escape는 누르지 않는다(인스타 웹에서는 "게시물을 삭제하시겠어요?"가 뜬다) — 제목 쪽을 눌러 제안 창을 닫는다.
  - 스레드 글의 다른 판 유튜브 링크는 그 영상이 **공개된 뒤에만** 넣는다(sheet.mjs가 uploaded.json status로 거른다).
  - 캡션·글의 허브 줄(본편, 없으면 14분)은 sheet.mjs가 넣는다 — 인스타는 제목 다음 줄에 글로, 스레드는 첫 링크 줄. 게시 기록에 hub_posted(15단계 links가 본다, tasks/links.md).
  - **유튜브에도 세로 전곡을 쇼츠로**(song.json youtube_vfull → youtube.json vfull): studio-upload.js(ai:true) 비공개 → **썸네일을 꼭 넣는다**(`yt-api.mjs thumbnail <id> thumbs/<표지>.jpg` — 안 하면 유튜브가 가사 장면 아무거나 고른다). 유튜브에서는 조각 쇼츠도 공개로 남으니 **전곡 표지는 조각 표지들과 다른 장면·색**으로(song.json youtube_vfull.thumb, 2026-12-17 후렴 조각과 같은 배 그림 → 그물 VF-yt-net, 관리자 1안) → studio-related.js로 관련 동영상 = 허브 → 관리자가 보고 공개. 179.5 s처럼 3분 안(180.0 s는 3:01로 잡혀 쇼츠가 아니었다).
  - 전곡이 올라가면 같은 곡의 쇼츠 조각은 유튜브 모아 보기에서 빼고(playlist-remove), 인스타·스레드에서는 관리자 OK 뒤 보관(숨기기)한다.
    스레드는 웹 글 ⋯ → 보관(되돌릴 수 있음). **인스타 보관은 웹 메뉴에 없다**(앱에서만) — 웹엔 '프로필 그리드에서 삭제'뿐. social.json에 archived/hide를 적는다.
