# 19. 기타 버전 — 노래(기타 한 대 + 목소리) · 연주곡(기타 한 대)
관리자 2026-12-15 「기타로 연주한 버전도 만들수있을까?」 → 「응 해줘」. 비용(Suno 크레딧 약 20 = 4곡)은 관리자 OK 뒤에.

1. Suno `audio-covers-create` — clip_id = 고른 전곡(song.json clip), **audio_influence 0.6**(선율은 지키고 편곡만 바꿈), 모델 v6 Pro, idempotency_key `{film}-guitar-<vocal|inst>-<날짜>`.
   - 노래: 가사 그대로(lyrics = 전곡 가사), style 「<voices.json 그 가수 voice_tags>, intimate acoustic guitar ballad, one fingerpicked steel-string acoustic guitar only, gentle strumming in the chorus, warm close-mic, quiet and honest, <bpm> bpm」,
     negative 「drums, piano, strings, synth, bass, choir, backing vocals, orchestral, cinematic」
   - 연주곡: instrumental true, style 「solo acoustic guitar instrumental, fingerstyle steel-string guitar plays the vocal melody clearly over gentle chords, no vocals, warm and intimate, quiet devotional, <bpm> bpm」,
     negative 「vocals, singing, drums, piano, strings, synth, bass, choir, orchestral」
2. 기록: theme-song.json `guitar.{vocal,instrumental}` = {idempotency_key, style, negative_style, clips:[{label G-1…/GI-1…, id, url, sec}]} — 「빈손」(kingdom) 것이 본보기.
3. 관리자에게 Suno 링크 4개를 보내 듣고 고르게 → `guitar.pick = {vocal: "G-1", instrumental: "GI-2", said: "관리자: …"}`.
4. 고른 것만 **공식 다운로드**(관리자 OK) → 곡 폴더 `audio/guitar-vocal.mp3` · `audio/guitar-instrumental.mp3`.
5. 쓰임: 기타 코드 악보(18)와 함께 — 따라 치며 연습하는 영상(코드 악보 화면 + 연주곡), 예배 반주 MR. 올릴지·어디에 둘지는 관리자 결정.

**줄 소리 판(선택)** — 관리자 2026-12-15 「끼이익 하는 거」: 코드를 바꿀 때 손가락이 감긴 줄을 미끄러지는 소리를 살린 판. style 끝에
「audible finger slides and string squeaks on chord changes, loud fret squeak noise, wound string squeal, close-mic on the guitar neck, unpolished one-take home recording」,
negative에 「polished, clean studio, crowd, audience, applause, cheering, live concert」. **「live」 낱말을 쓰지 않는다** — 「빈손」 GS·GSI 4곡에 관객 환호성이 들어갔다(관리자 2026-12-15).
몸통 두드리기·줄을 길이 방향으로 긁기는 「percussive fingerstyle acoustic guitar, occasional body taps on the guitar top, occasional lengthwise string scrapes」 — 「occasional」로 드럼처럼 바빠지지 않게. 기록은 guitar.squeak.{vocal,instrumental}(라벨 GS-·GSI-). Suno는 소리를 매끈하게 다듬는 편이라 들어갈지 장담 못 함 — 듣고 고른다.
노래판은 원곡보다 길어질 수 있다(「빈손」 203 s → 241·245 s) — 고르기 전에 빠르기·길이를 본다.
- 빠르기는 style의 bpm만 믿지 않는다 — 나온 곡을 audio-analysis로 잰다(「빈손」 G-1: 70 bpm이라 적었는데 66.4).
- **커버로는 빠르기를 못 바꾼다**(2026-12-16): G-1을 원본으로 style 76 bpm 커버 → 66.4 · 66.3 bpm 그대로, audio_influence 0.35 · style_influence 0.8로 낮춰도 66.2 · 66.7(두 번 · 약 20크레딧 헛씀). 커버는 원본 박자를 따른다 — 다시 시도하지 않는다.
  빠르기를 바꾸려면 고른 곡을 공식 다운로드(다운로드 크레딧 1) → 음높이 그대로 속도만(`ffmpeg -af rubberband=tempo=<비율>` 또는 atempo) — 같은 연주가 그대로 남는다.
  처음부터 빠르게 원하면 첫 커버(원곡 원본) style에 bpm을 적는 것보다, 원곡이 70이면 커버도 대개 66–70으로 나온다는 걸 알고 고른다.
- 원곡을 원본으로 「빠른 16분 스트로크」를 주문하면 길이가 조금 짧아진다(「빈손」 203 → 188·190 s, 약 70–72 bpm) — 박 수는 원곡을 따르고, 빨라 보이게 하는 건 치는 방식뿐. 한 곡엔 주문 안 한 피아노·드럼이 끼었다 — 듣기(audio-listen)로 악기부터 확인한다.
- Suno 듣기는 「빈손」 가수를 여성으로 듣는 일이 잦다(관리자: 남자) — 성별은 사람 귀로.

**받은 뒤 검사·마무리(2026-12-23)**: 빠르기까지 맞춘 WAV로 `finish.mjs {film} --ver=guitar --in=<wav>`(정렬이 아직이면 `--align=<그 판 정렬.json>`) → 크기는 원곡보다 1.5 dB 낮은 -13.5 LUFS(같은 LUFS면 기타판이 더 크게 들린다 — 관리자), 끝소리 지움. 나온 `<base>-guitar-final`로 version.mjs와 유통. 정렬·목소리 트랙은 **빠르기를 바꾸기 전 것이면 시각이 어긋난다** — 같은 배율로 맞춘 것만.

## 빠르기만 바꾸기 (커버로 안 될 때)
`node motion/films/song/tempo.mjs <film> audio/<받은 곡>.wav <원래 bpm> <목표 bpm>…` — 음높이·목소리 결은 그대로, 길이만 줄인다(ffmpeg rubberband, 포먼트 보존).
받기는 공식 다운로드(크레딧 1, 관리자 OK 뒤)만. 2026-12-16 「빈손」 G-1 66.4 → 70·72·74 bpm 세 판을 만들어 귀로 고르게 했다(잰 박자 69.8·71.8·73.8, 조 그대로).
±15 % 넘게 바꾸지 말 것. 고른 판은 theme-song.json guitar.tempo_stretch.pick.

## 기타 버전 노래 영상
1. 빠르기 고른 판이 있으면 그 wav, Suno 정렬(audio-lyrics-alignment, 무료)을 `guitar/<label>-lyrics-alignment.json`에.
2. `node motion/films/song/version.mjs <곡> guitar audio/<판>.wav guitar/<label>-lyrics-alignment.json <배율 = 새 bpm/원래 bpm> "「…」 주제곡 · 기타 버전"`
   → theme/versions/guitar/ (원곡 편집표의 장면·제목·쇼츠 구간을 이 판 시각으로 옮김; 두 판 가사 줄이 다르면 멈춘다).
3. `node motion/films/song/build.mjs <곡>@guitar single` · `vfull` · `upload-copy` → motion/out/<work>-guitar.mp4 · -guitar-vfull.mp4(세로 전곡 3분 안,
   인스타·스레드) · 각 -1440 사본(유튜브). 가사 크기·두 줄 놓기는 원곡 영상과 같은 build.mjs 그대로(tasks/build.md). 렌더(h-r*·v-r*)는 원곡 것을 쓴다.
4. 미리보기(720p로 줄인 것)를 관리자에게 보내고 OK → 유튜브 비공개(1440 사본) → 관리자가 올린 그 영상 확인 → 공개, 원곡 영상과 서로 링크.
순서 요약(관리자 2026-12-16 「파일 받아서 템포 빠르게 만들어줘. 그거 통과하면 영상으로 만들어서 빈손 기타 버전으로 등록하자」):
시안 듣기 → 고름 → 공식 다운로드(OK 뒤) → 필요하면 tempo.mjs로 빠르기 판 2–3개 → 고름 → version.mjs → build → 미리보기 → 등록.
「빈손」 2026-12-16: G-1 70 bpm(×1.0542) → 193.9 s, 36줄·16장면, 렌더 모자람 없음.

## 기타 버전 MR (관리자 2026-12-17 「기타 버전도 mr파일있을껄 같이 올리자」 → 「그래 그럼해」)
- **연주곡(GI-)은 MR이 아니다** — 다른 연주라 노래판과 박·길이가 안 맞는다. MR = 고른 노래판(G-1)에서 목소리만 뺀 것.
- `audio-stems-create` id = G-1, mode two(노래 크레딧 10; 이미 받은 곡이라 줄기 다운로드 크레딧 0) → take 1·2 반주를 wav로 받아 audio/guitar-inst-<label>-t<n>.wav.
  다운로드를 연달아 부르면 rate_limited(1초) — 하나씩.
- 두 take 비교: audio-listen(하나는 실패할 수 있음) + 1–4 kHz 목소리 띠 상관(두 take 거의 같았음 0.279·0.273). 목소리 흔적(숨·치찰음)이 남는다 — 관리자 귀로 확인.
- 노래판을 빠르기 바꿨으면 MR도 같은 배율로: `tempo.mjs <film> audio/guitar-inst-<label>-t1.wav <원래 bpm> <목표 bpm>` → 길이가 노래판과 같은지(193.85 s) 확인.
- theme-song.json guitar.stems(take·id·듣기) · guitar.mr {file, desc} → page.mjs가 MR 칸에 원곡 MR과 나란히(<slug>-guitar-mr.mp3).
