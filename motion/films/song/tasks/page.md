# 노래 페이지 — 사이트 /songs/<slug>/ (악보·MR 받기)
관리자 2026-12-17 #37: 「교회 배포보다 '알아서 쓰라'는 것 — AI로 만든 악보라 틀릴 수 있다고 안내, 이용 문구는 저작권만 밝히고 어디서든 자유롭게,
PPT는 필요 없고 연주에 필요한 자료·따라 부를 악보·MR 받기」

1. song.json `page`: `slug`(영문 주소) · `status`(draft → public) · `lead`(한두 줄 소개) · `licence`(이용 안내 — 관리자가 정한 말).
2. `node motion/films/song/page.mjs <film>[:<곡>]` → 초안 motion/out/site-draft/songs/<slug>/ (git·배포 밖, noindex, 위에 「초안」 띠).
   미리 보기: .claude/launch.json `site-draft`(py http.server 8781). 휴대폰 폭으로 보고, 전체 화면 그림을 관리자에게 보낸다.
3. 담는 것: 악보 PDF(score/make.mjs가 만든 멜로디·코드 / 기타 코드) → MR(theme-song.json mixes.mr_full, 목소리 뺀 반주)
   → 영상(원곡·기타·1시간·허브 — 우리 썸네일 + 유튜브 링크) → 가사(구간별) → 이용 안내(이용 문구 + AI로 만든 노래·악보라는 한 문장).
   위에 따로 AI 안내 상자는 두지 않는다(관리자 2026-12-17 「상단 전체는 빼」).
4. 사이트 CSP(vercel.json)가 외부 iframe·이미지를 막는다 → 유튜브를 퍼오지 않고, 썸네일은 우리 파일로 복사한다.
5. **악보 PDF 바닥 글도 같은 이용 문구로**: score/sheet.json licence·subtitle을 page.licence와 맞추고 score/make.mjs를 다시 돌린 뒤에 공개한다
   (예전 초안 문구 「교회·예배·모임에서… 판매 금지」·「초안(반주자 확인 전)」이 PDF에 남아 있으면 페이지와 어긋난다).
6. 공개(관리자 OK 뒤): status public → `page.mjs <film> --publish` → songs/ 커밋(.gitignore가 루트 폴더를 다 막으므로 `!/songs/`가 있어야 한다 — 2026-12-18 첫 공개 때 넣음) → main(배포는 따로 허락).
   이 가지가 main과 갈라져 있으면 가지 전체를 합치지 말고 origin/main 위에 songs/와 .gitignore 줄만 얹어 ff로 올린다(첫 공개가 그렇게 함). **songs/index.html(목록)도 함께** — 첫 공개 때 빠뜨려 /songs/가 404였다.
   그 뒤 유튜브 설명·고정 댓글에 「🎼 악보·MR 받기」 줄: song.json page.published를 적고 `sheet.mjs <film>` → `sheet.mjs <film> api single loop60 guitar` → `sheet.mjs <film> comment-api single loop60 guitar`(글만 바꿔 고정 유지). 가로 영상만 — 쇼츠는 링크가 안 눌린다.
