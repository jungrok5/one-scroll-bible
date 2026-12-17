# 20. 다른 언어로 부르는 판 — 해외 채널 (곡 6. 전곡 뒤 언제든)
관리자 2026-12-17 「해외 채널은 B로 가자」 — 해외(국제) 채널에는 한국어 노래 + 자막이 아니라 **그 언어로 부르는 판**을 올린다(본편이 영어 내레이션 판을 따로 두는 것과 같은 이유:
쇼츠는 자막을 켜는 사람이 적고, 화면에 새긴 한국어 가사는 읽을 수 없다). 같은 곡을 자막판으로 먼저 올리고 나중에 노래판을 또 올리면 해외 채널에서 같은 곡끼리 시청자를 나눈다 → 처음부터 노래판.
첫 언어는 영어(국제 채널 = 영어 화면판). 다른 언어로 부르는 판은 관리자 결정(memory: 내레이션 영어만, 다른 언어는 요청 시).
**언어 정책(관리자 2026-12-18 「그래 그렇게 하자」, motion/youtube/LANGUAGES.md 5-1)**: 언어마다 **한 판**. 영어만 원곡풍 + 기타판 두 판으로 시험해 2주 반응을 보고 나머지 언어의 판을 정한다.
순서 영어 → es·pt-BR·tl·id → ja·zh → 나머지는 원어민이 귀로 확인할 수 있을 때만. 언어를 넘어가기 전에 그 5-1절을 다시 읽는다.

1. **부를 가사**(versions/<code>/lyrics-<code>.md) — 자막 번역(i18n/<code>.json lines)은 뜻 기준일 뿐 그대로 부를 수 없다.
   - 한국어 줄마다 음절 수(= 음표 수)를 표로 적고 ±1–2음절로 맞춘다. 긴 음(lyrics-alignment.json에서 긴 낱말)엔 열린 모음, 센박에 강세.
   - 인용은 그 언어 성경 그대로(fetch-verse — 영어 YV 59 ESV). 음표가 남으면 **같은 구절의 더 긴 원문 조각**으로 채운다(「Do you love me?」 4음절/9음 → 요 21:16 「Simon, son of John, do you love me?」).
   - 후렴 첫 줄 = 그 판 제목. 원곡처럼 후렴 1·2 글자까지 같게.
   - 2안(A 선율에 가깝게 · B 그 언어 팝답게) 쓰고 → 세 검토(관점 · 그 언어 작사가/톱라이너 · 그 언어 청중 55+), 고정 지시문 briefs/lyrics-*.md를 그 언어 청중으로 바꿔서, 보고만 → 고친 판 C.
   - 「빈손」 영어 함정(2026-12-18): 「not knowing He had prayed for me」 — 한국어 「모르고」(깨닫지 못하고)를 영어로 옮기면 사실과 다름(눅 22:32 직접 말씀하심, 관점 MAJOR).
     「I will follow Him」 — 닫힌 모음이 2절 끝 7초 긴 음에 걸리고 유명한 다른 노래 제목과 같음. 「Just as I am」 — 찬송가 제목(트렌디하게 규칙). 원문에 없는 낱말(「home」)을 넣지 않는다.
2. **Suno 커버**(관리자 비용 OK — 이번엔 「B로 가자」가 그 OK): `audio-covers-create` id = 원곡 master clip, lyrics = C(섹션 태그 원곡과 같게), style = 원곡 tags_heard + 「<언어> lyrics, clear <언어> diction」,
   audio_influence 0.85와 0.6 두 번(각 2곡) — 둘 다 원곡 박자·조를 따른다(「빈손」 4곡 모두 70 bpm · B major). idempotency_key `{film}-<work>-<code>-cover-C-ai85-<날짜>`.
   기록 versions/<code>/sketches.json.
3. **먼저 거르기**: audio-listen(무료)으로 빠진 줄·흐린 줄·훅·목소리. **질문에 「accent」 같은 낱말을 쓰면 내용 검열로 거절된다**(2026-12-18 네 번 다) — 평이하게 묻는다. 「artifact」「glitch」를 넣은 질문도 「could not answer」로 끝났다(영어 기타판 두 곡 다) — 「어떤 악기·목소리가 들리나, 낱말이 끝까지 잘 들리나, 안 들리는 시각」만 묻는다.
4. 두 분이 suno.com 링크로 듣고 고름 → sketches.json pick {n, said}. 고른 곡만 공식 다운로드(관리자 OK — 고르는 질문에 번호로 답하면 그것이 다운로드 OK, 다운로드 크레딧 1) → audio/sung-<code>-<n>.wav(git 밖) + .mp3.
   **기타판(그 언어의 판이 기타로 정해졌거나 영어 시험)**: 한국어 기타판 G-1 clip(theme-song.json guitar.vocal.clips)을 같은 가사로 커버, style = guitar.vocal.style + 「<언어> lyrics, clear <언어> diction」, negative_style 같게, audio_influence 0.85.
   가사의 [Final Chorus – full band, key up] 같은 편곡 태그는 [Final Chorus]로. G-1이 66.4bpm이라 결과도 66bpm대 → 고르면 tempo.mjs로 70bpm(한국어 기타판과 같게, guitar.md). 기록 sketches.json guitar.
5. 영상: Suno 정렬(audio-lyrics-alignment) → version.mjs — **version.mjs는 두 판 가사 줄 글자가 같아야 짝을 짓는다 → 다른 언어 판은 줄 순서(index)로 짝짓도록 고쳐서 쓴다**(아직 안 고침, 첫 영어판 때 고친다).
   build.mjs <곡>@<code> single · vfull · upload-copy — 화면 가사는 그 판 글자(라틴 글꼴 확인), 렌더는 원곡 것.
6. 올리기: **국제 채널**(Browser 2 채널 전환 — 한국 채널 아님), AI 표시, 미리보기 → 관리자가 올린 그 영상 보고 OK → 공개(일요일 아님 — 국제 채널도 KST 기준 규칙 확인). 자막: 그 언어 가사 자막 + 나머지 언어는 i18n lines(뜻이 같은 줄).
   서로 링크: 국제 채널 본편 영어판 · 원곡(한국 채널)은 설명에만.
7. 음원 유통(관리자 2026-12-18 「그래 영어는 따로 등록해줘」): 한국어 발매에 끼우지 않고 그 언어 제목으로 따로 낸 발매 하나(원곡풍 + 기타판이 있으면 함께).
   song.json release.also.<code> {title, language, tracks:[{version, audio, label}], lyrics:{file, from:'## 가사안 C'}, cover, date} → `release.mjs <film> --as=<code>` → motion/out/release/<slug>-<code>/.
   표지 = 한국어 표지와 같은 그림에 그 언어 제목(thumbs.json sq `SQ-<code>-…`, py thumbs.py). **가수명은 원곡과 똑같이**(원스크롤바이블) — 다르면 가게마다 가수 페이지가 따로 생긴다. 발매일 = 그 언어 영상 공개 뒤 금요일.
