# 음원 유통 (튠코어 → 스포티파이·애플뮤직·유튜브 뮤직 …)

관리자 2026-12-17 「우리가 먼저 등록하자 튠코어?」 → 「응 튠코어로 하고 Content ID는 꺼. 원스크롤바이블로 해야지 가수명은」

왜: 남이 이 곡을 자기 곡으로 먼저 올리기 전에, 날짜 찍힌 공식 발매 기록을 우리 이름으로 남긴다.
이것은 녹음(음원) 유통이지 곡 저작권 등록(음저협)이 아니다. 음저협은 AI 곡 기준이 아직 오락가락한다(2026-08 기준 냈다가 22일 만에 철회).

## 정해진 것 (song.json release)
- 유통사 **튠코어**: AI 곡에 엄격하지만, 2026-09 빌리브–Suno 계약 뒤로 Suno v6로 만든 곡은 받는다고 한다. 우리 곡은 v6 Pro로 만들었다(theme-song.json model). 가입할 때 공식 안내로 다시 확인.
- 가수명 **원스크롤바이블** (가게가 영문 표기를 따로 물으면 One Scroll Bible)
- **(2026-12-19 바뀜 → 아래 「Content ID·릴스」)** ~~YouTube Content ID·유튜브 수익화는 늘 끈다.~~ 켜면 교회 예배·커버 영상에 클레임이 걸려 이용 문구(부르기·연주·틀기·커버 자유)와 부딪히고, 우리 채널 영상에도 걸릴 수 있다.
- 비용: 1년 정액(무제한 곡). 끊으면 곡이 내려간다. 곡마다 내는 돈은 없다. 요금제는 **CORE($22.99/년)** — 발매일 지정(Release on Your Schedule)이 CORE부터라서. PRO(레이블명·선지급)는 필요 없다.
- 장바구니에 권하는 **TuneCore Publishing($75 한 번)은 넣지 않는다**: 작곡 저작권료를 대신 걷는 서비스라, 커버·교회 영상의 작곡 몫을 걷어 이용 문구(커버 자유)와 부딪히고, AI가 만든 선율은 저작권 등록 대상인지부터 불확실하다. 걷을 돈도 거의 없다.
- 튠코어는 비독점 유통이다. 권리는 그대로 우리 것이고, 우리 채널·사이트·악보 페이지에 마음대로 쓴다. 같은 녹음을 다른 유통사로 동시에 내지만 않으면 된다.
- 유튜브 뮤직으로 가면 유튜브가 자동 음원 영상(「Provided to YouTube by TuneCore」, `원스크롤바이블 - Topic` 채널)을 만든다. Content ID가 꺼져 있으니 클레임은 생기지 않는다.

## 순서
1. `py motion/films/song/thumbs.py <film>` → 표지 시안(thumbs.json `sq`, 3000×3000. 글은 제목과 가수명만, 주소·SNS·가격 글 금지) → 관리자가 고름 → `release.cover`
2. 발매일 `release.date`: 금요일(세계 공통 신곡 요일). 올리고 2주 뒤쯤으로 잡아야 스포티파이 편집자 추천 신청 여유가 있다. 일요일 금지.
3. 작사·작곡가 이름 `release.songwriter`: 가게가 실명을 요구하는 경우가 많다. 개인정보라 관리자가 정해 직접 입력한다.
4. 같이 낼 다른 판(기타 버전 등)이 있으면 `release.tracks`에 적는다: `[{label:""},{version:"guitar",label:"기타 버전",how:"…"}]` — 곡 수 제한이 없으니 유튜브에 올린 판은 함께 낸다(관리자 2026-12-17 「곡수 제한없으면 기타 버전도 올리자」). 한 발매로 묶는다(튠코어 Album, 가게에서는 싱글). 다른 판 음원은 versions/<판>/version.json audio = 유튜브에 올린 그 판 그대로.
4. 장르 `release.genre`: 튠코어는 **주 장르 + 보조 장르** 둘을 고른다(모든 가게에 공통인 목록만). 권하는 값 = 주 **Christian/Gospel**(사람들이 CCM을 찾는 칸), 보조 **Pop**(소리는 시네마틱 팝). 「Inspirational」을 고르면 애플·아마존이 Christian/Gospel로 바꿀 수 있다고 튠코어가 밝힌다. 곡 언어(한국어 / 영어판은 English)도 함께 고른다. 관리자가 정하면 적는다.
4. `node motion/films/song/release.mjs <film>[:<곡>]` → `motion/out/release/<slug>/`
   - `<slug>-master.wav`: Suno 정식 다운로드 원곡을 44.1kHz·16비트로
   - 표지, 가사(`<slug>-lyrics.txt`), `release.md`(칸마다 넣을 것)
5. **관리자**: 튠코어 가입·결제(우리가 대신하지 않는다)
6. 올리기: `release.md` 표대로 채운다. AI 사용을 묻는 칸이 있으면 「예」로 밝힌다(2026-12-19엔 없었다). 소셜 5곳 모두 켠다(아래 「Content ID·릴스」). 장바구니($0)의 「Release Music」 = 제출 + 약관 동의 → 관리자 OK를 받고 누른다. 누르면 TuneCore Accelerator에 자동 가입된다(아래 함정).
7. 제출 뒤(메일은 Gmail 커넥터로 우리가 직접 본다 — 관리자 2026-12-19 「메일은 수시로 확인」): 「Order Confirmation」·「Music Submitted」 → 검토(영업일 2일쯤) → 승인 메일에서 UPC·ISRC를 release에 적는다 → 스포티파이·애플 아티스트 ID를 받아 다른 언어판에 쓴다 → 발매 7일 전까지 Spotify for Artists 편집 추천 신청. 할 일 목록은 song.json release.todo(song.mjs status에 보인다).
8. 나온 뒤: `release.status`를 `live`로 바꾸고, 가게 링크(스포티파이 등)를 song.json에 적는다. 노래 페이지(page.mjs)와 유튜브 설명에 링크를 넣을지는 관리자와 정한다. 스포티파이 가사는 Musixmatch로 따로 올린다.

## 다른 언어로 부르는 판 (관리자 2026-12-18 「그래 영어는 따로 등록해줘」)
- 한국어 발매에 끼우지 않고 따로 낸다: 발매마다 제목·언어 표시가 하나라, 섞으면 그 언어권 검색·추천에 덜 잡힌다. 정액이라 돈은 더 들지 않는다.
- `release.mjs <film> --as=<code>` (설정 song.json release.also.<code>, tasks/sung.md 7). 가수명은 원곡과 같게.

## Content ID·릴스 (관리자 2026-12-19 「거기 문구를 바꿔 그리고 켜자」)
- 쇼츠·릴스 음악 목록에 들어가야 퍼진다: 머무르 「꿈꾸던 어른이 되었나요?」 쇼츠 사운드 — 공식 음악 6.8만 Shorts, 자기 쇼츠 원본 사운드 509. 목록에 들어가려면 튠코어의 YouTube Content ID/Shorts(한 묶음)·Facebook/Instagram(수익화 필수)를 켜야 한다.
- 켜면: 정확히 같은 녹음만 잡는다(라이브·커버는 못 잡음 → 부르기·커버는 자유 그대로). 원곡·MR을 쓴 남의 영상엔 광고와 「TuneCore가 녹음 주장」 알림이 붙는다(막지 않음, 경고 아님). 수익 80%는 우리.
- **이용 문구에서 「틀기 자유」를 뺀다**: 「제3자에게 이미 사용 허락한 곡」은 Content ID·메타 자격이 없다(위반 시 계정 영구 차단 가능). 문구 = score/sheet.json licence(악보 PDF·노래 페이지가 함께 씀) → render.mjs·chords.mjs 다시 → page.mjs --publish → 배포(관리자 OK).
- **우리 채널 화이트리스트**: web.tunecore.com/youtube_preferences(Channel Preferences) — 채널 연결(구글 권한 = 관리자) 뒤 「No … whitelist (exclude) my channel」. 안 하면 우리 뮤직비디오·쇼츠·1시간에도 튠코어 주장과 광고가 붙는다. 발매 전에.
- 켜기는 나중에도 되지만 끄기는 고객센터를 거쳐야 한다.
- **화이트리스트 함정(2026-12-19)**: 구글 팝업은 브라우저 도구 밖 별창이라 관리자가 직접. 처음엔 개인 채널로 붙는다 → 「use another account」로 풀고 다시. 브랜드 채널을 골라도 저장 때 「We couldn't confirm that you own this YouTube channel」이 날 수 있다— 원인: 로그인한 계정이 채널 「관리자」(소유자는 채널 전용 구글 계정) → 팝업에서 소유자 계정으로 로그인. 그래도 안 되면(2026-12-19 그랬다) Chat Support에 「agent」 → **Create a Video Rights Ticket** → Request Type 「Whitelisting/Channel Preference」, Video/Channel Link에 채널 주소, 국가 South Korea(목록 스크롤)로 손 화이트리스트 요청. 화이트리스트는 권리자가 수익을 포기하는 쪽이라 남의 채널을 적어도 그 채널이 손해 보지 않는다. 확인한다고 그 페이지를 새로 고치지 말 것(관리자가 작업 중일 수 있다 — 확인은 새 탭에서).

## 제출 전 요령 (조사 2026-12-19 — 튠코어 도움말·애플/스포티파이 안내·커뮤니티)
- **AI 기준**: 튠코어(빌리브)는 학습 데이터 허가된 모델만 받는다 — Suno **v6 이상, 유료(Pro) 플랜으로 만들고 받은 것**만. v5.5 이하·그 리마스터·연장은 막힌다. 제출 때 음향 판별기가 걸러 돌려보낸 사례가 있다(튠코어 재팬, 11-24부터): 줄기 분리·재조립한 판은 반려, 가볍게만 손본 판은 통과 → **Suno 정식 다운로드 원본에 가까운 WAV**를 낸다. 다시 내는 건 무료.
- **증거 보관**: 곡마다 생성 화면(모델·날짜)·Pro 결제 영수증·손대지 않은 원본 다운로드를 남긴다(올리라고는 안 하지만 반려 때 쓴다).
- **AI 질문은 「예」**, 작사·작곡 칸엔 사람의 실명만(「Suno」·「AI」 금지).
- **가수명은 모든 발매에서 글자 하나 다르지 않게**(대소문자까지). 「원스크롤바이블 (One Scroll Bible)」처럼 번역을 괄호로 붙이면 애플 규정 위반 — 영문은 현지화(localization) 칸이 있을 때만.
- **새 가수의 첫 발매 두 개를 같은 날 내면 가수 페이지가 둘로 갈라지기 쉽다**(스포티파이·애플, 글자가 다른 언어면 더). 고치려면 유통사 통해 몇 주. → 첫 발매로 페이지가 생기고 그 **스포티파이·애플 가수 ID**를 받은 뒤, 다음 발매에 그 ID를 넣는다.
- **제목·판 이름은 한 발매 안에서 한 언어**: 한국어 발매는 「기타 버전」, 영어 발매는 「Guitar Version」. 기본 제목은 1번 곡과 똑같이.
- **원래 발매일(Original release date)은 비우거나 발매일과 같게**: 유튜브 공개는 가게 발매가 아니다. 예전 날짜를 넣으면 재발매로 보여 스포티파이 편집자 추천·Release Radar에서 빠진다. 배포 뒤엔 못 고친다.
- **가게 고르기**: 소셜 5곳 모두 켠다(위 「Content ID·릴스」). 끄려면 발매 전에.
- **한국 가게(멜론·지니·벅스·VIBE 등)는 협력사(Music Island)를 거쳐 2–3주** 걸리고, AI 곡을 안 받을 수 있다(다른 유통사 사례) — 빠져도 놀라지 않는다.
- **시간**: 튠코어 검토 약 2영업일 + 애플 5영업일·스포티파이 2–5일, 12-24~01-02엔 가게들이 쉰다. 스포티파이 편집자 추천 신청은 발매 7일 전까지(원곡 하나만, 어쿠스틱판 제외) → 발매일 3–4주 전에 낸다.
- **레이블명**은 Core에서 못 정한다(PRO 기능) — 기본값 그대로. 선주문(preorder)은 안 한다.
- **나온 뒤**: Spotify for Artists·Apple Music for Artists 가수 페이지 받기, 유튜브 공식 아티스트 채널(OAC) 신청(튠코어 통해).
- **표지**: 제목·가수명 외 글자·주소·로고·「Out Now」 금지, 흐림·잘림 금지.

## 함정
- **튠코어 입력 실제 순서**(2026-12-19 「빈손」 한국어): Add Release → Album → ① Release Details(제목·가수·스포티파이/애플 「기존 음악 있나」 아니요 → 「새 프로필 만들기」 확인 창 두 번·언어·장르(「Pop」이 둘: Dance 밑 Pop 말고 위쪽 단독 Pop)·발매일 MM/DD/YYYY·이전 발매 아니요·레이블·UPC는 잠김(PRO)) → ② Stores 27곳 자동 · Social Platforms에서 **YouTube Content ID/Shorts·Facebook/Instagram 체크 해제**, YouTube Music·TikTok·CapCut은 둔다 → ③ Tracks: WAV는 10MB가 넘어 확장 file_upload 불가 → `PORT=8767 node motion/youtube/serve.mjs`(origin에 web.tunecore.com 있음) + 페이지에서 fetch→File→DataTransfer→input[type=file](multiple) 주입. 곡마다 Track Info: 제목, **작사·작곡가 칸 필수(법적 실명)** — 없으면 저장이 안 된다, 가수 역할 performer 1개+producer 1개 필수, 이전 발매·커버·가사(textarea는 값 넣은 뒤 진짜 키 입력 한 번)·성인 표시·틱톡 시작(선택). 2번 곡은 「Copy From Previous」로 작사가·가수 복사. **판 이름(Version Name)은 자동완성 칸이라 글자만 치면 저장 안 된다 — 목록의 「Add "…"」를 눌러 칩으로 만들어야 한다**(미리보기 「제목 (기타 버전)」 확인). → ④ Artwork: 1MB 미만이라 file_upload로 됨 → Ready to Submit → CONTINUE TO REVIEW는 바로 **장바구니**($0)로 간다. 「Release Music」 = 제출+약관 동의 → 관리자 OK.
- 튠코어 양식에는 AI 사용을 묻는 칸이 보이지 않았다(2026-12-19) — 다른 곳(제출 뒤·계정)에서 묻는지 확인하고 여기 적는다.
- **환불해도 구독이 「활성」으로 남는다**(2026-12-18): PayPal 결제 환불이 끝났는데 Subscriptions 탭에 Core가 갱신일 2027-12-17로 그대로 있고, 결제 수단도 예전 PayPal로 남아 있었다.
  돈을 내지 않은 플랜이라 언제든 꺼질 수 있고(발매를 올린 뒤 꺼지면 발매가 멈춘다), 1년 뒤 갱신은 끊어 둔 결제 수단으로 가서 실패한다 → 이 상태로 발매하지 않는다.
  지원팀(같은 티켓)에 「이 플랜을 새 결제 수단으로 결제하려면 어떻게 하나」를 묻고, 답대로 결제한 뒤 Order History에 새 주문이 보이면 발매 정보를 넣는다.
- 결제 수단 바꾸기(Payment Preferences)·결제는 관리자가 한다.
- **지원 문의 길**(2026-12-19): Core 플랜에는 사람이 받는 실시간 채팅이 없다 — 화면 아래 Chat Support는 봇(Frankie)이 도움말만 주고, 「agent」라고 치면 티켓 양식(Create a Music Distribution Ticket)으로 보낸다. 양식: 이름·이메일·제목·국가(목록에서 South Korea, 글자 입력으로 안 찾아짐 — 스크롤)·설명·종류(검색 칸에 「account」 → My Account). 기존 티켓 메일에 답이 없으면 이 양식으로 새로 낸다 — 단, 먼저 관리자 메일함에 이미 온 답이 없는지 물어 기록부터 맞춘다(12-17 답 「같은 계정에선 다시 청구 불가 → 새 계정」을 놓쳐 같은 질문을 또 냄). 지원 사이트(support.tunecore.com)는 따로 로그인이라 티켓 목록을 우리가 볼 수 없다 — 답장은 계정 메일로 온다.

- **Accelerator**: 제출하면 TuneCore Accelerator에 자동 가입된다(Spotify Discovery Mode = 추천 노출 대신 로열티 깎음 · YouTube Creator Music 등). 관리자 2026-12-19 「그대로 둬」 — 유지.

## 하지 않는 것
- 녹음·스트림 리핑으로 음원 얻기(Suno 약관 위반). 원곡 WAV는 Suno 정식 다운로드만 쓴다.
- Content ID 켜기
- 관리자 대신 가입·결제·약관 동의
- TuneCore Publishing 같은 작곡 저작권료 대행 추가
