# 「kingdom」 (하나님 나라) — feedback sweep (stage 13, rule `chat-feedback-sweep`)

Report only. Nothing in rules.json, stages.mjs, tasks, README, targets.json or review.json was edited.

Swept on 2026-12-17:
- `review.json` `feedback_log`: 321 entries, #0–#320. Numbers are 0-based, the same `#n` that `film.mjs feedback/applied` and rules.json use. For example, rules.json `human-sounds-breath-only` cites #292 for "베드로 나이보다 젊은".
- `process_changes` (12), `decisions` (3), `waivers`, `publish_plan`.
- The main session's typed messages: 983 rows, 879 after dropping continuation summaries and browser-instruction blocks.
  - 2026-11-17 KST onward is the kingdom period. The topic was given 2026-11-17 14:41 KST ("예수님의 꿈은 무엇이었을까 … 가장 많이 하신 말은 뭘까").
  - Up to 2026-11-16 KST was covered by the 「그리스도」 sweep, from 11-09.
  - 10-22 → 11-08 had never been swept. Section C checks those messages briefly.

Checked against:
- `pipeline/rules.json` (135 rules)
- `tasks/*.md` (17)
- `README.md`
- `SOUND.md`
- `song/CRAFT.md`
- `targets.json`
- `topics.json`
- `stages.mjs` gates
- `motion/studio/jobs/register.ps1`
- the auto-memory folder

The transcript is in UTC; KST is used below.

## Counts (sections A + B — the JSON at the end)

| status | rows |
|---|---|
| moved (already in process files) | 84 |
| to-move | 16 rows → 12 proposals (T1–T12) |
| film-only | 5 |

Total: 105 rows. These match the JSON array at the end.

Section C (pre-kingdom) adds 20 rows, all already moved. They are not in the JSON because they belong to earlier films.

How to read the counts:
- "film-only" rows are grouped. One row stands for the 150-odd scene picks, version choices, per-shot fixes and go-aheads in feedback_log that carry no rule; see A80.
- Rows that are part moved, part to-move count as **to-move**: #155/#156/#276, #263/#279/#285 and #300.

## To-move proposals (each one line, Korean as it would be written)

| T | target | proposed rule text | from |
|---|---|---|---|
| T1 | `tasks/topic.md` step 4 + rules.json `approval-stops` (gate `topic`: `review.json topic_ask` required) | 관리자가 주제를 줄 때 한 말(질문·바람·누가 왜 — 예: "예수님의 꿈은 무엇이었을까 … 가장 많이 하신 말은 뭘까", 목장님 "사람들이 유튜브에서 많이 검색한다")을 고치지 않고 `review.json topic_ask = { at, said, from }`에 적는다 — 대화가 압축돼도 처음 의도와 제목의 근거를 다시 찾을 수 있게; 원고·제목 단계는 이것과 대조한다. | #300 · transcript 11-22 10:06 "컴팩트 되면서 기억을 잃었구만. 내가 제일 처음 이 영상 주제 줄 때 얘기한 게 뭔지 찾아봐" (the 11-17 ask is in no kingdom file; topics.json has only search numbers) |
| T2 | rules.json `ending-hook` + `targets.json script.end_card_refs_max: 5` + stages.mjs `ending` gate | 끝 화면 '영상 속 주요 말씀'은 핵심 5장 이하, 한 줄에 하나 — 영상에 나온 장을 다 적지 않는다. | #236/#237 "읽을 목록 너무 많아" (10 → 5) |
| T3 | `tasks/anomaly.md` 확인 지시문 (몸 · 글자 · 그림자 줄) | 찾을 것에 더한다: 그림자·실루엣 모양이 신체 부위·민망한 모양으로 읽힘(#46) · 몸 없이 팔만, 소매 끝 잘린 손목이 보임(#156 #276) · 물 반사·손에 든 물체(칼)가 좌우로 덜덜 떨림(#73 #74) · 같은 종류 글자(성구) 하나만 다른 자리(왼쪽)로 쏠림(#272). | #46 #73 #74 #155 #156 #272 #276 |
| T4 | rules.json `look-per-scene` (the 2D→3D sentence) or new `flat-to-3d-reads` (gate `anomaly`) | 2D 그림이 3D로 현상되는 전환은 카메라가 돌거나 내려가며 입체가 드러나는 몇 초를 꼭 남긴다 — 해설·음악 자리 맞추기로 그 구간을 자르지 않고, 2D 마지막 프레임과 3D 첫 프레임은 같은 자리·크기로 겹치며(가로판은 따로 맞춤), 전환은 1초가 아니라 3–4초에 걸쳐 부드럽게. | #160 #228 #280 #288 |
| T5 | rules.json `both-orientations` | 두 방향은 같은 샷을 같은 시간 동안 보여 준다 — 한 방향에서만 빼거나 줄인 샷·전환이 있으면 편집표에 이유를 적고 관리자에게 먼저 말한다. | transcript 12-05 22:12 "지금처럼 세로랑 다르게 가로판에서 빼 버린 게 또 있어? … 아예 빼 버린 거, 장면 시간을" · #160 |
| T6 | rules.json `voice` (+ `check-voice` reads it) | 수를 뜻하는 '네·세·두 + 명사'는 2인칭·다른 말로 들릴 수 있다('네 복음서' → '니 복음서') — '네 권의'처럼 단위를 붙여 쓰고, 그런 줄은 읽기 검사에서 따로 듣는다. | #258 |
| T7 | rules.json `music-under-voice-per-cue` (+ sound gate: cue end/hole inside a voice line = fail) | 음악 큐가 끝나거나 비는 자리는 해설 줄 사이(쉼)에 둔다 — 한 문장 가운데서 음악이 사라지거나 0.5초 넘는 구멍이 생기지 않게. 분위기를 바꿀 때는 카메라 감속과 함께 2–3초에 걸쳐 넘긴다. | #263 ('술렁｜였습니다'), #279 (13:05 구멍), #285 (17:51 갑자기 멈춤) — fixed by hand for this film; xfade ≥ 1 s exists only after cuts |
| T8 | `tasks/final.md` step 2 + `tasks/picture.md` (send step) | 확인용 사본은 도구로: `preview.mjs <film> [h\|v] [--from S --to S] [--send]`(관리자가 물은 시각만 모아 보낼 때도) · `ab-video.mjs`(두 판 나란히) · `side-by-side.mjs <film>`(가로·세로 한 화면, 두 믹스가 같은지 검사) → 일부공개. | #200 · transcript 12-11 22:32 "물어본 부분만 모아서 줘" — the three tools exist but no task, rule or README names them |
| T9 | rules.json `no-edits-during-render` (add a sentence) | 관리자가 확인본을 보는 중이면 전체 다시 렌더를 시작하지 않는다 — 다 보고 준 피드백을 모아 한 번에(작은 것은 `rerender.mjs` 구간, 소리 후보는 `sound-scene.mjs`로 그 장면만). | transcript 12-14 18:55 "전체 렌더링은 다시 하지 마, 내가 아직 다 못 봤거든. 다 보고 나면 한 번에 해" (only in `sound-scene.mjs` header and inside `human-sounds-breath-only`) |
| T10 | rules.json `record-everything` | 시험본·고르지 않은 판의 그림 코드·스펙(concept-*.html, *-b.js, rounds/)은 지우지 않고 깃에 남긴다 — 정리 대상은 영상·임시 파일뿐. | transcript 11-24 20:55 "이렇게 테스트한 씬들도 안 버리고 깃엔 다 올라가는 거지?" → "그래". This matters now that tools delete temp files (#319). |
| T11 | rules.json `thumb-title-roles` (+ sheet gate check) | 예외: 제목이 검색 1위 질문 그 자체이고 관리자가 그 질문이 가장 궁금하다고 정하면 썸네일 큰 글에 같은 질문을 써도 된다 — 그때는 제목 꼬리(— 하나님 나라)가 약속을 맡는다. | #300–#307 "제목이 가장 궁금한데 썸네일의 내용은 덜 궁금해" → thumbnail "예수님이 / 가장 많이 / 하신 말씀은?" with title "예수님이 가장 많이 하신 말은? — 하나님 나라". **This conflicts with the rule added 12-12 (#243).** The owner's later choice should be written down, or the next sheet check will fight it. The alternative is to record it in review.json as a film-only exception; the owner should pick. |
| T12 | rules.json (stage publish, new `check-past-method-first`) or memory `youtube-upload-method` | 브라우저·Studio 일을 '못 한다'고 말하기 전에 앞서 같은 일을 한 방법(motion/youtube/studio-*.js, uploaded.json, LANGUAGES.md, 대화 기록)을 찾아 그대로 해 본다. | transcript 12-10 09:13 "너 아까도 크롬으로 작업 다 했는데 못 한다고 하니 세션 대화 기록 싹 검토해 봐" · 12-15 19:53 "그동안 계속 다 했어 … 방법 찾아봐" (the specific case became `studio-thumb-after-ab`) |

## Table

### A. feedback_log (kingdom), plus process_changes

| # | said (short, date KST) | where it lives now / proposed target | status | proposed rule (to-move) |
|---|---|---|---|---|
| A1 | #6 3D 카메라 무빙이 가장 강함 · 14분 영상의 청사진 2D → 3D (11-18) | rules.json:look-per-scene (source cites it) | moved | |
| A2 | #7 새 화풍 기본 1–2개, 어울리면 더 · 느려도 장면마다 최선 (11-18) | rules.json:look-per-scene | moved | |
| A3 | #8 모든 것은 영화 연출·기법, 14분 영상 참고 (11-18) | rules.json:direction-per-scene · cinematic | moved | |
| A4 | #9 #57 #248 #249 초안·완성본 보고도 '그래서 하나님 나라가 뭐지' (11-18 → 12-12) | rules.json:one-sentence-answer · core-question-plain · tasks/review.md 6 (animatic_check) | moved | |
| A5 | #12 억지 질문 말고 영상에 나온 장 알려 주기 (11-18) | rules.json:ending-hook · gate `ending` | moved | |
| A6 | #236 #237 끝 카드 읽을 목록 너무 많아 (12-11) | rules.json:ending-hook + targets + gate | **to-move T2** | 끝 화면 장 목록 5장 이하 |
| A7 | #17 + P4 기적 장면 너무 빠름 · 수묵 길다 · 컷 쪼개 카메라 휙휙 (11-19) | rules.json:camera-fx-gentle · long-film-cadence | moved | |
| A8 | #18 #26 #28 #43 뒤뚱·가만히 · 팔꿈치 위로 · 경쾌한 발걸음 · 팔 반대로 꺾임 (11-19 → 11-20) | rules.json:body-motion · motion-meter-pilot | moved | |
| A9 | #19 단순한 사람이 가까이서 적나라 (11-19) | rules.json:cinematic (넓은 세상 속 작은 사람) | moved | |
| A10 | #20 #21 카메라 튐 · 팔이 사라졌다 나타남(Z-fighting) · 슬라이딩 (11-19) | rules.json:no-jump-cut · frame-qa.mjs flicker (z-fighting) · body-motion (발 미끄러짐) | moved | |
| A11 | #30 #50 #56 + P5 프레임 간격으로 확인 · 계단식 멈췄다 가는 움직임 (11-19 → 11-21) | rules.json:frame-anomaly · motion-continuity · tasks/anomaly.md (전환 0.1–0.2초) | moved | |
| A12 | #32 #34 3D 나무 그림자·물가 그림자 떨림 (11-20) | tasks/anomaly.md (그림자 튐) | moved | |
| A13 | #73 #74 바다 반사·칼 든 구간이 덜덜 (11-24) | tasks/anomaly.md | **to-move T3** | 물 반사·든 물체 떨림 |
| A14 | #37 #86 #126 #127 상단 글씨 안 보임 · 검은 띠 못생김 · 그라데이션이 나았음 · 안 보이면 빼도 (11-20 → 12-04) | rules.json:label-legible | moved | |
| A15 | #38 배가 물 위 허공에 (11-20) | tasks/anomaly.md (공중에 떠 있음) | moved | |
| A16 | #46 그림자가 남자 성기 같아 (11-20) | tasks/anomaly.md | **to-move T3** | 민망한 모양으로 읽히는 그림자 |
| A17 | #44 #49 #51 #89 #108 #110 #265 #267 #268 무슨 의미야 · 예수님 왜 우시지 · 삭개오 씬 이해 안 됨 | rules.json:meaning-question-script-first · symbol-must-read · scene-reads-without-bible | moved | |
| A18 | #54 보고 '나도 사명을 전하는 한 사람이 되자' 결심하게 (11-21) | this scene's aim | film-only | |
| A19 | #68 길어진 만큼 지루하면 안 돼 — 14분은 21번 바꿈, 아니면 OST급 몰입 (11-24) | rules.json:long-film-cadence | moved | |
| A20 | #76 #92 #98 #99 영화감독 불러와 · 장면별 연출안 먼저 · 네 명 대책 · 감독이 과감한 숏 제안 (11-24 → 11-28) | rules.json:directors-propose-bold · fresh-builder-per-scene · shot-table-brief | moved | |
| A21 | #96 #97 급격한 퀄리티 저하 · 오순절 똑같애 (11-27) | rules.json:fix-round-no-technique-switch · round-no-regression | moved | |
| A22 | #101 그림자는 있는데 사람이 없음 (11-28) | rules.json:shadow-has-caster · tasks/anomaly.md | moved | |
| A23 | #102 지금 만드는 장면만 신경 써 (11-28) | rules.json:no-reask-confirmed · tasks/anomaly.md 3 | moved | |
| A24 | #104 #118 #128 너무 문자 그대로 · 누운 모습까지 필요 없어 · 비슷한 구도 컷은 튄 것 같아 (11-29 → 12-04) | rules.json:not-literal · no-jump-cut | moved | |
| A25 | #142 #147 #158 별똥별 너무 많음 · 오른쪽 → 왼쪽만, 한두 번 (12-05) | rules.json:meteors-right-to-left | moved | |
| A26 | #135 + transcript 11-19 13:17 canopy-light-loop 찾아봐 · 부족하면 스킬 찾아봐 | rules.json:skills-first | moved | |
| A27 | #136 구름 일러스트 안 돼, 볼륨메트릭 (12-04) | rules.json:cinematic | moved | |
| A28 | #150 관점 검수는 꼭, 시청자 리뷰도, 반영 여부는 내가 고름 (12-05) | rules.json:confirm-agent-fixes · tasks/review.md 3 (the cap raise = budget_exception, film-only) | moved | |
| A29 | #154 #163 #234 #235 첫 영상은 가로·세로 다 꽉 참 · 가로판 지구 작음 · 귀 잘리는 종 안 보임 (12-05 → 12-11) | rules.json:both-orientations · tasks/anomaly.md (가로판) | moved | |
| A30 | #155 #156 #276 떡 쥔 손 이상 · 손목 잘린 부분 · 팔만 보임 (12-05, 12-13) | hands: tasks/anomaly.md (손 re-sheet) · wrist / arm-only: none | **to-move T3** | 팔만·잘린 손목 |
| A31 | #160 #228 #280 #288 2D → 3D 됨이 안 느껴짐 · 편집으로 잘림 · 어색 · 책과 3D 어긋남 (12-05 → 12-13) | rules.json:look-per-scene says use the transition, not how | **to-move T4** | 입체가 드러나는 몇 초, 같은 자리 겹침 |
| A32 | #161 #191 #194 #195 OST 느낌 → 전면 바꿈: 배경음악은 첫 영상처럼 ElevenLabs, Suno는 영상 뒤 노래 (12-05 → 12-07) | rules.json:score-like-first-film · ost-after-film | moved | |
| A33 | #162 + transcript 12-15 07:56 장면 쇼츠 12–15 + 3편 · 20분인데 쇼츠 3편은 이상 | rules.json:music-shorts-boundaries · clips-plan-cadence | moved | |
| A34 | #166 도구가 영상 구조를 읽어 효과음 (12-06) | rules.json:sound-bar (actions.mjs) | moved | |
| A35 | #171–#175 #177 #179 + transcript 12-13 17:44 트렌디·독창·따라 부를 멜로디 · 머무르 예시와 조사가 핵심 | rules.json:theme-song-method · song/CRAFT.md · README §11 | moved | |
| A36 | #182 #183 선 긋는 소리는 첫 영상 것 · 딱 맞는 게 있으면 재활용, 아니면 더 만들어 (12-06) | rules.json:sfx-reuse · title-no-duck | moved | |
| A37 | #184 #187 #188 받아쓰기 한 번에 · 토큰·크레딧 최적화 · 품질이 먼저 (12-07) | rules.json:word-sync · paid-generation-economy · claude-token-economy · credit-caps | moved | |
| A38 | #185 #199 #244 유튜브 일부공개로 보고 피드백 (12-07 → 12-12) | rules.json:upload-1440 (확인용 일부공개도) · family-preview-on-youtube · tasks/final.md 2 | moved | |
| A39 | #186 1440으로 (12-07) | rules.json:upload-1440 | moved | |
| A40 | #189 그리기에서 내용이 바뀌어 해설을 먼저 할 수 없다 (12-07) | rules.json:timing-from-voice | moved | |
| A41 | #190 통과한 것을 다시 수정해 올린 건 아닌지 (12-07) | rules.json:no-reask-confirmed · tasks/anomaly.md 3 | moved | |
| A42 | #196 #213 #214 시험은 VARCO · 이 영상은 ElevenLabs로 바로 · AI(CLAP)가 잘 듣네 (12-07, 12-09) | rules.json:drafts-on-varco (kingdom exception written in) · sfx-cues pick + sfx-clap.py · SOUND.md | moved | |
| A43 | #200 가로·세로 나란히 검토 영상 (12-08) | tool `side-by-side.mjs` exists; no task or README points to it | **to-move T8** | 확인 도구 세 개를 tasks에 |
| A44 | #201 #203 #204 노래가 내내 구슬픔 · 첫 영상이 기준 · 더 큰 역할(크게 아님) · 그리스도 피드백 빼자 · 날카로움 = 긁는 소리 (12-08) | rules.json:score-like-first-film · sound-role-per-scene · sound-soft-warm · SOUND.md · tasks/sound.md | moved | |
| A45 | #202 효과음이 거의 안 들림 (12-08) | rules.json:sound-soft-warm (sfx-heard) | moved | |
| A46 | #205 무슨 효과음이 언제, 음악 프롬프트가 뭔지 보이게 (12-08) | rules.json:sfx-designed-per-scene (ko 라벨 · pilot-reel --map) | moved | |
| A47 | #206 #207 끼리리릭 원인 · 앞으로 개선 · 만든 것 다 검토 (12-08, 12-09) | rules.json:sfx-prompt-one-sound · sfx-audit.mjs · sound gate · SOUND.md | moved | |
| A48 | #216 #217 + transcript 12-10 07:41 주제곡 먼저 · 노래는 썸네일 중요 · 1시간 반복 · 다국어 자막 · 서로 가리키게 · 공정으로 | rules.json:theme-song-method · song-release-policy · film-song-crosslinks · README §11 (song.mjs) | moved | |
| A49 | #218 #260 #273 시장 소리가 해설을 묻음 · 군대를 보는데 카페 웅성 · 축구장 환호 (12-10, 12-13) | rules.json:voice-over-bed · sfx-heard-as-what | moved | |
| A50 | #219 #222 #232 동전 소리는 움직이는 만큼 · 의자 소리 길다 · 씨 누르는 소리는 그림에 맞춰 | rules.json:paid-generation-economy (길이 = 동작 길이) · sfx-designed-per-scene | moved | |
| A51 | #221 삭개오 집 음악이 너무 경쾌 (12-10) | rules.json:sound-role-per-scene | moved | |
| A52 | #223 자리마다 두 가지씩 (12-11) | rules.json:paid-generation-economy | moved | |
| A53 | #225 #229 #246 #247 제목 금색선이 첫 영상과 다름 · 밑줄 소리 · 금빛 글자 소리 빼자 (12-11, 12-12) | rules.json:sfx-heard-as-what · title-no-duck ("이 영상만 — 다음 영상에서 제목 선 소리 다시 본다") | moved | |
| A54 | #226 #227 #275 성벽 무너짐·환호·떨어지는 소리 넣어 (12-11, 12-13) | rules.json:sfx-designed-per-scene | moved | |
| A55 | #241 #242 거의 멈춘 세 장면에 천천히 밀기 (12-12) | rules.json:one-event-per-verse | moved | |
| A56 | #243 피클 책 1·2만 반영 (12-12) | rules.json:thumb-title-roles · analysis-stage-diagnosis | moved | |
| A57 | #245 #259 #269 #277 #281 #284 이 소리 뭐지 (12-12, 12-13) | rules.json:sfx-heard-as-what | moved | |
| A58 | #252 유리 깨짐·붙음 소리가 영상대로 (12-12) | rules.json:sfx-from-simulation | moved | |
| A59 | #253 #271 탁자 아래 예수님 팔·다리 (12-12, 12-13) | rules.json:seated-figure-at-table | moved | |
| A60 | #254 동산으로 가시는 전후가 갑작스러움 (12-12) | rules.json:story-turn-no-hard-cut | moved | |
| A61 | #255 글자 10–15% 키우기, 목장님 (12-13) | rules.json:text-size-keeps-lines | moved | |
| A62 | #256 자막이 '일 / 년'처럼 어색하게 갈림 (12-13) | rules.json:text-size-keeps-lines (#256) · lib-film F.bindKo | moved | |
| A63 | #258 '네 복음서'가 '니 복음서'로 들림 (12-13) | rules.json:voice (숫자는 한글 only) | **to-move T6** | '네·세·두 + 명사' |
| A64 | #263 #279 #285 '술렁｜였습니다' 사이 음악 사라짐 · 13:05 구멍 · 17:51 갑자기 멈춤 (12-13) | part: rules.json:music-under-voice-per-cue (xfade after cuts) | **to-move T7** | 큐 끝은 해설 줄 사이 |
| A65 | #272 '인자가 온 것은'만 왼쪽 (12-13) | tasks/anomaly.md | **to-move T3** | 글자 하나만 다른 자리 |
| A66 | #282 #291 #292 하품 같은 소리 · 소 울음 · 나이보다 젊음 (12-13, 12-14) | rules.json:human-sounds-breath-only | moved | |
| A67 | #290 + transcript 12-14 08:03 / 23:58 의도치 않게 고친 곳 · 피드백 다 파악했나 · 위험하면 다시 묻고 끝나면 검수 | rules.json:nothing-changed-silently · feedback-checked-at-its-timestamp · ask-again-when-risky | moved | |
| A68 | #293–#295 17:38 폭죽 소리 → 완전 다른 접근 (12-14) | rules.json:light-is-not-particles | moved | |
| A69 | #298 #299 쇼츠 경계 · 본편 다음 날부터 매일 · 주일 건너뜀 · 훅 표지 (12-15) | rules.json:clips-plan-cadence · shorts-cover-hook · music-shorts-boundaries · no-sunday | moved | |
| A70 | #300 + transcript 11-22 10:06 이 영상의 시작은 '가장 많이 하신 말씀'(목장님) · 압축으로 처음 주제 말이 사라짐 | none (topics.json has search numbers only) | **to-move T1** | review.json topic_ask |
| A71 | #301–#307 제목이 가장 궁금 → 썸네일에 제목 질문, 금색 3줄 (12-15) | conflicts with rules.json:thumb-title-roles | **to-move T11** | owner exception |
| A72 | #308 세로판 썸네일이 가로판 · 세로 비공개 (12-15) | rules.json:portrait-long-ask · format gate | moved | |
| A73 | #309 컨펌 안 했는데 올렸어 (12-15) | rules.json:final-cut-confirm · tasks/final.md · stages.mjs finalGuard | moved | |
| A74 | #311 형식이 바뀌면 다시 볼 규칙 목록 (12-15) | rules.json (format re-check) · README · tasks | moved | |
| A75 | #313–#315 아내가 고른 장면으로 썸네일 · A/B 2–3개 (12-15) | rules.json:thumb-one-or-ab · studio-thumb-after-ab (scene choice film-only) | moved | |
| A76 | #316–#320 영어 원고·자막·국제판 검수 · 해설 영어만 · 임시 파일 정리 (12-17) | this session: tasks/intl.md · captions.md · README · tools | moved | |
| A77 | #1 (아내) 왜 십자가인지 다른 영상에서 (11-18) | topics.json `why-cross` | moved | |
| A78 | P2 리뷰어 인용은 늘 krv로 확인 (11-18) | rules.json:perspective (krv.mjs · check-quotes) · reviewer-verse-perspective | moved | |
| A79 | P1 long 형식 retime 값 (11-17) | targets.json formats.long · stages.mjs FMT | moved | |
| A80 | Every other feedback_log entry: script rounds and title (#0 #2–#5 #10 #11 #58–#67), scene picks and version choices (e.g. #23 #55 #80 #83 #120–#125 #145–#149), per-shot fixes (e.g. #39–#41 #45 #47 #109 #129–#133 #143 #261 #262 #264 #270 #278 #283 #286–#289), sound picks (#208–#211 #230 #292) and go-aheads | review.json only | film-only | |
| A81 | P3 다음 영상 재료로 남긴 구절 (단 2:44 · 단 4:12 · 행 28:31 · 요 18:36) (11-18) | review.json process_changes (could go to topics.json if the owner wants) | film-only | |

### B. Said only in the transcript, kingdom period (not in feedback_log)

| # | said (short, date KST) | where it lives now / proposed target | status | proposed rule (to-move) |
|---|---|---|---|---|
| B1 | 썸네일은 누르고 싶게, '어 이거 궁금하다' (11-17 06:48) | rules.json:title-thumb-evidence · thumb-title-roles · tasks/sheet.md | moved | |
| B2 | 앞으로 가로·세로 이렇게 · 인스타 표지도 앞으로는 유튜브와 같게 (11-17 07:17 / 08:40) | rules.json:shorts-cover-hook · clips-social (표지 = 유튜브 훅 표지 그대로) | moved | |
| B3 | 영상 더 길어져도 됨 (11-18 07:31) | format long for this film | film-only | |
| B4 | 네가 계획했던 거랑 많이 달라지나 — 둘 다 만들어 비교 (11-21 09:31) | this scene | film-only | |
| B5 | 전체 원고를 아티팩트로 (11-22 16:06, 12-02 23:33) | tasks/review.md 4 · memory film-review-page-loop | moved | |
| B6 | 테스트한 씬들도 안 버리고 깃에 → 그래 (11-24 20:55) | none | **to-move T10** | 시험본 코드는 깃에 |
| B7 | 크레딧 6,555로 가능? · 필요하면 더 써도 돼 (11-24 00:16, 12-07 21:04) | rules.json:credit-caps (amounts film-only) | moved | |
| B8 | 댓글 관리·데이터 분석 새벽 3시·4시 (11-26 22:58) | motion/studio/jobs/register.ps1 (03:00 · 04:00) | moved | |
| B9 | 나한테 바로 보내 줘 · 영상만, 장면표 없어도 됨 (12-04 19:12 / 19:18) | memory pilots-send-directly · #163 | moved | |
| B10 | 세로랑 다르게 가로판에서 빼 버린 게 또 있어? 장면 시간을 (12-05 22:12 / 22:15) | rules.json:both-orientations covers framing only | **to-move T5** | 두 방향 같은 샷 |
| B11 | 첫 영상에서 가져올 점은 휘발되지 않게 (12-05 22:42) | rules.json:first-film-sound-keep | moved | |
| B12 | 한국어 자동 생성 자막은 삭제하도록 공정에 (12-10 22:27) | rules.json:asr-off-all | moved | |
| B13 | 과정 중 나온 함정·개선은 도구·스킬·규칙·공정에 (12-11 19:27) | rules.json:record-everything · memory tool-everything-no-session-only | moved | |
| B14 | 물어본 부분만 모아서 줘 (12-11 22:32) | tool `preview.mjs --from/--to` exists, unreferenced | **to-move T8** | |
| B15 | 눈으로 볼 단계 남았어? 일부공개로 (12-12 10:33) | rules.json:family-preview-on-youtube · tasks/final.md | moved | |
| B16 | 전체 렌더링 다시 하지 마 — 다 보고 나면 한 번에 (12-14 18:55) | partly: sound-scene.mjs header · human-sounds-breath-only | **to-move T9** | |
| B17 | 주제곡 링크 댓글·설명·다음 영상에 촘촘히 (12-15 09:06) | rules.json:film-song-crosslinks | moved | |
| B18 | 지금 겪은 것도 다음에 겪지 않게 (Studio 썸네일, 12-15 20:37) | rules.json:studio-thumb-after-ab | moved | |
| B19 | 세로판 썸네일 — 이게 왜 공정에 없어? 공정은 문서야 도구야? (12-15 22:14) | rules.json:portrait-long-ask · format gate | moved | |
| B20 | 릴스·스레드는 유튜브 본편을 가리키지? 썸네일도 만든 것 (12-16 07:45) | rules.json:clips-social | moved | |
| B21 | 아까도 크롬으로 다 했는데 못 한다고 · 그동안 다 했어, 방법 찾아봐 (12-10 09:13, 12-15 19:53) | specific case: studio-thumb-after-ab; general habit: none | **to-move T12** | |
| B22 | 본편 재생목록 「본편 모아 보기」, 본편은 늘 여기에 (12-06 14:55) | rules.json:main-film-playlist | moved | |
| B23 | motion/out 오래된 것 정리 (12-09 22:04) | rules.json:delete-local-after-upload · 12-17 temp-cleanup in tools | moved | |
| B24 | 남은 작업·결정 안 한 것 정리해 줘 (11-20 14:02 and others) | rules.json:progress-in-repo | moved | |

### C. Before kingdom (10-22 → 11-08, never swept) — standing instructions only, all already in place

| # | said (date KST) | where it lives | status |
|---|---|---|---|
| C1 | 함정·개선은 계속 반영, 로컬에만 있는 도구는 올려 (10-23) | rules.json:record-everything | moved |
| C2 | 제작 끝나면 main 배포하고 로컬에도 받아 (10-24) | memory film-wave-finish-deploy | moved |
| C3 | AI 해설에만 있는 텍스트는 화면에도 (10-30) | rules.json:screen-words | moved |
| C4 | 비신자 의견은 우선순위를 낮춘다 (10-30) | rules.json:audience | moved |
| C5 | 2:59까지 써도 돼, 중요한 건 내용 (10-30) | rules.json:budget | moved |
| C6 | 나레이션 때문에 음악이 줄어 아쉬움 (10-31) | rules.json:title-no-duck · first-film-sound-keep · music-under-voice-per-cue | moved |
| C7 | 분석을 제작에 반영하고 주기적으로 보고 (10-31) | rules.json:analysis-stage-diagnosis · studio jobs | moved |
| C8 | 영상은 계속 만든다, 다음 주제 추천도 (10-31) | memory films-keep-making · tasks/topic.md | moved |
| C9 | 설교가 아니라 사실 전달 · 룻기처럼 몰랐던 연결 (10-31) | rules.json:not-sermon · topic-connection | moved |
| C10 | 새 화풍은 motion-skills로 되돌려 넣기 (10-31, 11-03) | rules.json:kits · skills-first | moved |
| C11 | 주일 공개 금지 · 댓글은 좋아요·하트만 (11-01) | rules.json:no-sunday · comments | moved |
| C12 | 번역은 우리 과정만 · 영상 두 벌 · 자동 자막 끄기 · 자막 언어 목록 고정 (11-01) | rules.json:two-masters · asr-off-all · memory caption-language-list | moved |
| C13 | 초안은 아티팩트로, 아내와 함께 검토 (11-02) | tasks/review.md 4 · memory film-review-page-loop | moved |
| C14 | 첫 영상처럼, 일러스트 아님 · 말씀 잇기는 선 말고 · 소리 프롬프트는 깃에 (11-02) | rules.json:cinematic · verse-links · prompts-in-git | moved |
| C15 | 다시 그리는 일이 커도 제대로 · 분석은 비주얼도 · 전부 코드로 (11-03) | rules.json:redo-is-fine · memory analysis-includes-visuals · film.mjs/stages.mjs | moved |
| C16 | 설명에 개역개정 읽기 링크, 도구 크레딧 줄 빼기 (11-04) | rules.json:upload-text · no-tools-credit | moved |
| C17 | 성경 그대로만은 흡입력 부족 — 몰랐던 사실 (11-06) | rules.json:story-spine | moved |
| C18 | 호퍼풍은 호러틱 (11-06) | rules.json:rejected-looks | moved |
| C19 | 리뷰 → 반영안 컨펌 → 진행 (11-07) | rules.json:confirm-agent-fixes | moved |
| C20 | 성경 구절이 훅훅 지나감 (11-07) | rules.json:verse-pace | moved |

## Notes for the main session

- The `sweep` gate takes only `moved` | `film-only`. Once each T-rule, task line or target is in, flip the `(to-move)` items below to `moved` and drop the suffix.
- T11 is a conflict, not a gap: a rule from 12-12 vs the owner's 12-15 choice. Ask the owner which way it goes; it can also be recorded as a film-only exception.
- T8: `preview.mjs`, `ab-video.mjs` and `side-by-side.mjs` were all built during kingdom, but nothing in tasks/rules/README names them. A new session would not find them.
- Two notes for the owner to judge:
  - The owner's original 11-17 ask ("예수님의 꿈") was dropped from the film's framing. The film answers "가장 많이 하신 말". This was the owner's own choice (#4, "제목 피드백 고만"), so nothing to fix — but T1 would have kept it findable.
  - #150 (both theology and viewer reviews after freeze) and the 12-14 waiver (관점 리뷰만) agree with `theology-only-after-freeze`: viewer reviews only on request.

```json
{"items":[
 {"said":"3D 카메라 무빙 · 청사진 2D → 3D 전환 (#6)","to":"rules.json:look-per-scene","status":"moved"},
 {"said":"새 화풍 기본 1–2개, 어울리면 더 (#7)","to":"rules.json:look-per-scene","status":"moved"},
 {"said":"모든 것은 영화 연출·기법으로 (#8)","to":"rules.json:direction-per-scene · cinematic","status":"moved"},
 {"said":"보고도 '그래서 하나님 나라가 뭐지' (#9 #57 #248 #249)","to":"rules.json:one-sentence-answer · core-question-plain · tasks/review.md","status":"moved"},
 {"said":"억지 질문 말고 영상에 나온 장 (#12)","to":"rules.json:ending-hook","status":"moved"},
 {"said":"끝 카드 읽을 목록 너무 많아 (#236 #237)","to":"rules.json:ending-hook + targets.json script.end_card_refs_max + gate ending (to-move)","status":"to-move"},
 {"said":"기적 너무 빠름 · 컷 쪼개 카메라 휙휙 (#17, P4)","to":"rules.json:camera-fx-gentle · long-film-cadence","status":"moved"},
 {"said":"뒤뚱·가만히·팔꿈치·경쾌한 발걸음·팔 반대로 (#18 #26 #28 #43)","to":"rules.json:body-motion · motion-meter-pilot","status":"moved"},
 {"said":"단순한 사람이 가까이 적나라 (#19)","to":"rules.json:cinematic","status":"moved"},
 {"said":"카메라 튐 · 팔 사라졌다 나타남 · 슬라이딩 (#20 #21)","to":"rules.json:no-jump-cut · frame-qa.mjs flicker · body-motion","status":"moved"},
 {"said":"프레임 간격으로 확인 · 계단식 움직임 (#30 #50 #56, P5)","to":"rules.json:frame-anomaly · motion-continuity · tasks/anomaly.md","status":"moved"},
 {"said":"3D 나무·물가 그림자 떨림 (#32 #34)","to":"tasks/anomaly.md","status":"moved"},
 {"said":"바다 반사·칼 든 구간 덜덜 (#73 #74)","to":"tasks/anomaly.md 확인 지시문 (to-move)","status":"to-move"},
 {"said":"상단 글씨 안 보임 · 그라데이션이 나음 (#37 #86 #126 #127)","to":"rules.json:label-legible","status":"moved"},
 {"said":"배가 물 위 허공에 (#38)","to":"tasks/anomaly.md","status":"moved"},
 {"said":"그림자가 남자 성기 같아 (#46)","to":"tasks/anomaly.md 확인 지시문 (to-move)","status":"to-move"},
 {"said":"무슨 의미야 · 왜 우시지 (#44 #49 #51 #89 #108 #110 #265 #267 #268)","to":"rules.json:meaning-question-script-first · symbol-must-read · scene-reads-without-bible","status":"moved"},
 {"said":"보고 사명 결심하게 (#54)","to":"film-only","status":"film-only"},
 {"said":"길어진 만큼 지루하면 안 돼 — 21번 바꿈 (#68)","to":"rules.json:long-film-cadence","status":"moved"},
 {"said":"영화감독 · 네 명 대책 · 과감한 숏 제안 (#76 #92 #98 #99)","to":"rules.json:directors-propose-bold · fresh-builder-per-scene · shot-table-brief","status":"moved"},
 {"said":"급격한 퀄리티 저하 (#96 #97)","to":"rules.json:fix-round-no-technique-switch · round-no-regression","status":"moved"},
 {"said":"그림자는 있는데 사람이 없음 (#101)","to":"rules.json:shadow-has-caster","status":"moved"},
 {"said":"지금 만드는 장면만 신경 (#102)","to":"rules.json:no-reask-confirmed","status":"moved"},
 {"said":"너무 문자 그대로 · 비슷한 구도 컷 튐 (#104 #118 #128)","to":"rules.json:not-literal · no-jump-cut","status":"moved"},
 {"said":"별똥별 오른쪽 → 왼쪽, 한두 번 (#142 #147 #158)","to":"rules.json:meteors-right-to-left","status":"moved"},
 {"said":"motion-skills 찾아봐 · 부족하면 스킬 (#135, 11-19)","to":"rules.json:skills-first","status":"moved"},
 {"said":"구름 일러스트 안 돼 (#136)","to":"rules.json:cinematic","status":"moved"},
 {"said":"관점 검수 꼭 · 시청자 리뷰도 · 반영은 내가 고름 (#150)","to":"rules.json:confirm-agent-fixes · tasks/review.md","status":"moved"},
 {"said":"가로·세로 꽉 차게 · 가로판 지구 작음 · 귀 잘리는 종 (#154 #163 #234 #235)","to":"rules.json:both-orientations · tasks/anomaly.md","status":"moved"},
 {"said":"떡 쥔 손 · 손목 잘린 부분 · 팔만 보임 (#155 #156 #276)","to":"tasks/anomaly.md 확인 지시문 (to-move)","status":"to-move"},
 {"said":"2D → 3D 됨이 안 느껴짐 · 잘림 · 어긋남 (#160 #228 #280 #288)","to":"rules.json:look-per-scene or new flat-to-3d-reads (to-move)","status":"to-move"},
 {"said":"OST → 배경음악은 첫 영상처럼 ElevenLabs (#161 #191 #194 #195)","to":"rules.json:score-like-first-film · ost-after-film","status":"moved"},
 {"said":"장면 쇼츠 12–15 + 3 · 20분인데 3편 이상 (#162, 12-15)","to":"rules.json:music-shorts-boundaries · clips-plan-cadence","status":"moved"},
 {"said":"도구가 영상 구조를 읽어 효과음 (#166)","to":"rules.json:sound-bar","status":"moved"},
 {"said":"주제곡: 트렌디·독창·따라 부를 멜로디 · 과정 다 기록 (#171–#175 #177 #179, 12-13)","to":"rules.json:theme-song-method · song/CRAFT.md · README §11","status":"moved"},
 {"said":"선 긋는 소리는 첫 영상 것 · 맞으면 재활용 (#182 #183)","to":"rules.json:sfx-reuse · title-no-duck","status":"moved"},
 {"said":"받아쓰기 한 번 · 토큰·크레딧 최적화 · 품질 먼저 (#184 #187 #188)","to":"rules.json:word-sync · paid-generation-economy · claude-token-economy · credit-caps","status":"moved"},
 {"said":"유튜브 일부공개로 보고 피드백 (#185 #199 #244)","to":"rules.json:upload-1440 · family-preview-on-youtube · tasks/final.md","status":"moved"},
 {"said":"1440으로 (#186)","to":"rules.json:upload-1440","status":"moved"},
 {"said":"해설을 먼저 할 수 없다 (#189)","to":"rules.json:timing-from-voice","status":"moved"},
 {"said":"통과한 것을 다시 수정해 올렸나 (#190)","to":"rules.json:no-reask-confirmed · tasks/anomaly.md","status":"moved"},
 {"said":"시험은 VARCO · 이 영상은 ElevenLabs 바로 · CLAP (#196 #213 #214)","to":"rules.json:drafts-on-varco · SOUND.md","status":"moved"},
 {"said":"가로·세로 나란히 검토 영상 (#200)","to":"tasks/final.md + tasks/picture.md: preview/ab-video/side-by-side (to-move)","status":"to-move"},
 {"said":"노래 구슬픔 · 첫 영상 기준 · 더 큰 역할 · 날카로움 = 긁는 소리 (#201 #203 #204)","to":"rules.json:score-like-first-film · sound-role-per-scene · sound-soft-warm · SOUND.md","status":"moved"},
 {"said":"효과음이 거의 안 들림 (#202)","to":"rules.json:sound-soft-warm","status":"moved"},
 {"said":"무슨 효과음이 언제 나는지 보이게 (#205)","to":"rules.json:sfx-designed-per-scene (pilot-reel --map)","status":"moved"},
 {"said":"끼리리릭 원인 · 전부 검토 (#206 #207)","to":"rules.json:sfx-prompt-one-sound · sfx-audit.mjs","status":"moved"},
 {"said":"주제곡 먼저 · 썸네일 · 1시간 반복 · 다국어 · 서로 가리키게 (#216 #217, 12-10)","to":"rules.json:theme-song-method · song-release-policy · film-song-crosslinks · README §11","status":"moved"},
 {"said":"시장 소리가 해설 묻음 · 카페 웅성 · 축구장 환호 (#218 #260 #273)","to":"rules.json:voice-over-bed · sfx-heard-as-what","status":"moved"},
 {"said":"동전·의자·씨 누르는 소리 길이는 동작에 (#219 #222 #232)","to":"rules.json:paid-generation-economy · sfx-designed-per-scene","status":"moved"},
 {"said":"삭개오 집 음악 너무 경쾌 (#221)","to":"rules.json:sound-role-per-scene","status":"moved"},
 {"said":"자리마다 두 가지씩 (#223)","to":"rules.json:paid-generation-economy","status":"moved"},
 {"said":"제목 금색선·밑줄 소리·금빛 글자 소리 (#225 #229 #246 #247)","to":"rules.json:sfx-heard-as-what · title-no-duck","status":"moved"},
 {"said":"무너짐·환호·떨어지는 소리 넣어 (#226 #227 #275)","to":"rules.json:sfx-designed-per-scene","status":"moved"},
 {"said":"거의 멈춘 장면에 천천히 밀기 (#241 #242)","to":"rules.json:one-event-per-verse","status":"moved"},
 {"said":"피클 책 1·2 (#243)","to":"rules.json:thumb-title-roles · analysis-stage-diagnosis","status":"moved"},
 {"said":"이 소리 뭐지 (#245 #259 #269 #277 #281 #284)","to":"rules.json:sfx-heard-as-what","status":"moved"},
 {"said":"유리 깨짐·붙음 소리가 영상대로 (#252)","to":"rules.json:sfx-from-simulation","status":"moved"},
 {"said":"탁자 아래 예수님 팔·다리 (#253 #271)","to":"rules.json:seated-figure-at-table","status":"moved"},
 {"said":"동산으로 가시는 전후 갑작스러움 (#254)","to":"rules.json:story-turn-no-hard-cut","status":"moved"},
 {"said":"글자 10–15% 키우기 (#255)","to":"rules.json:text-size-keeps-lines","status":"moved"},
 {"said":"자막이 '일 / 년'처럼 갈림 (#256)","to":"rules.json:text-size-keeps-lines · lib-film F.bindKo","status":"moved"},
 {"said":"'네 복음서'가 '니'로 들림 (#258)","to":"rules.json:voice (to-move)","status":"to-move"},
 {"said":"문장 가운데서 음악이 사라짐 · 갑자기 멈춤 (#263 #279 #285)","to":"rules.json:music-under-voice-per-cue + sound gate (to-move)","status":"to-move"},
 {"said":"'인자가 온 것은'만 왼쪽 (#272)","to":"tasks/anomaly.md 확인 지시문 (to-move)","status":"to-move"},
 {"said":"하품·소 울음·젊은 흐느낌 (#282 #291 #292)","to":"rules.json:human-sounds-breath-only","status":"moved"},
 {"said":"의도치 않게 고친 곳 · 위험하면 다시 묻기 (#290, 12-14)","to":"rules.json:nothing-changed-silently · feedback-checked-at-its-timestamp · ask-again-when-risky","status":"moved"},
 {"said":"17:38 폭죽 소리 → 다른 접근 (#293–#295)","to":"rules.json:light-is-not-particles","status":"moved"},
 {"said":"쇼츠 경계 · 매일 한 편 · 주일 건너뜀 (#298 #299)","to":"rules.json:clips-plan-cadence · shorts-cover-hook · no-sunday","status":"moved"},
 {"said":"이 영상의 시작은 '가장 많이 하신 말씀'(목장님) · 처음 주제 말이 압축으로 사라짐 (#300, 11-22)","to":"tasks/topic.md + rules.json:approval-stops: review.json topic_ask (to-move)","status":"to-move"},
 {"said":"제목이 가장 궁금 → 썸네일에 제목 질문 (#301–#307)","to":"rules.json:thumb-title-roles exception (to-move)","status":"to-move"},
 {"said":"세로판 썸네일이 가로판 · 세로 비공개 (#308)","to":"rules.json:portrait-long-ask","status":"moved"},
 {"said":"컨펌 안 했는데 올렸어 (#309)","to":"rules.json:final-cut-confirm · tasks/final.md","status":"moved"},
 {"said":"형식 바뀌면 다시 볼 규칙 목록 (#311)","to":"rules.json · README · tasks","status":"moved"},
 {"said":"아내가 고른 장면 썸네일 · A/B (#313–#315)","to":"rules.json:thumb-one-or-ab · studio-thumb-after-ab","status":"moved"},
 {"said":"영어만 해설 · 자막 검수 · 임시 파일 정리 (#316–#320)","to":"tasks/intl.md · tasks/captions.md · README · tools","status":"moved"},
 {"said":"(아내) 왜 십자가인지 다른 영상에서 (#1)","to":"topics.json why-cross","status":"moved"},
 {"said":"(process 11-18) 리뷰어 인용은 krv로","to":"rules.json:perspective · reviewer-verse-perspective","status":"moved"},
 {"said":"(process 11-17) long 형식 retime 값","to":"targets.json formats.long · stages.mjs","status":"moved"},
 {"said":"나머지 feedback_log — 원고 차수·장면 고르기·샷 고침·소리 고르기·진행","to":"film-only","status":"film-only"},
 {"said":"(process 11-18) 다음 영상 재료 구절","to":"film-only","status":"film-only"},
 {"said":"썸네일은 누르고 싶게 (11-17)","to":"rules.json:title-thumb-evidence · thumb-title-roles","status":"moved"},
 {"said":"앞으로 가로·세로 썸네일 · 인스타 표지도 유튜브와 같게 (11-17)","to":"rules.json:shorts-cover-hook · clips-social","status":"moved"},
 {"said":"영상 더 길어져도 됨 (11-18)","to":"film-only","status":"film-only"},
 {"said":"둘 다 만들어 비교 (11-21)","to":"film-only","status":"film-only"},
 {"said":"전체 원고를 아티팩트로 (11-22, 12-02)","to":"tasks/review.md","status":"moved"},
 {"said":"테스트한 씬들도 깃에 → 그래 (11-24)","to":"rules.json:record-everything (to-move)","status":"to-move"},
 {"said":"크레딧 한도 · 더 써도 돼 (11-24, 12-07)","to":"rules.json:credit-caps","status":"moved"},
 {"said":"댓글 관리·분석 새벽 3·4시 (11-26)","to":"motion/studio/jobs/register.ps1","status":"moved"},
 {"said":"바로 보내 줘 · 영상만, 장면표 없어도 (12-04)","to":"memory pilots-send-directly","status":"moved"},
 {"said":"세로랑 다르게 가로판에서 빼 버린 게 또 있어? (12-05)","to":"rules.json:both-orientations (to-move)","status":"to-move"},
 {"said":"첫 영상에서 가져올 점 휘발되지 않게 (12-05)","to":"rules.json:first-film-sound-keep","status":"moved"},
 {"said":"한국어 자동 자막 삭제를 공정에 (12-10)","to":"rules.json:asr-off-all","status":"moved"},
 {"said":"함정·개선은 도구·규칙·공정에 (12-11)","to":"rules.json:record-everything","status":"moved"},
 {"said":"물어본 부분만 모아서 줘 (12-11)","to":"tasks/final.md: preview.mjs --from/--to (to-move)","status":"to-move"},
 {"said":"눈으로 볼 단계 남았어? 일부공개로 (12-12)","to":"rules.json:family-preview-on-youtube · tasks/final.md","status":"moved"},
 {"said":"전체 렌더링 다시 하지 마 — 다 보고 나면 한 번에 (12-14)","to":"rules.json:no-edits-during-render (to-move)","status":"to-move"},
 {"said":"주제곡 링크 촘촘히 (12-15)","to":"rules.json:film-song-crosslinks","status":"moved"},
 {"said":"지금 겪은 것도 다음에 겪지 않게 — Studio 썸네일 (12-15)","to":"rules.json:studio-thumb-after-ab","status":"moved"},
 {"said":"세로판 썸네일 — 공정은 문서야 도구야? (12-15)","to":"rules.json:portrait-long-ask","status":"moved"},
 {"said":"릴스·스레드는 본편을 가리키지? (12-16)","to":"rules.json:clips-social","status":"moved"},
 {"said":"아까도 크롬으로 다 했는데 못 한다고 (12-10, 12-15)","to":"rules.json (publish) check-past-method-first (to-move)","status":"to-move"},
 {"said":"본편 재생목록 「본편 모아 보기」 (12-06)","to":"rules.json:main-film-playlist","status":"moved"},
 {"said":"motion/out 오래된 것 정리 (12-09)","to":"rules.json:delete-local-after-upload · tools temp cleanup","status":"moved"},
 {"said":"남은 작업·결정 안 한 것 (11-20 외)","to":"rules.json:progress-in-repo","status":"moved"}
]}
```
