# 2. 원고 · 장면표 · 장면마다 화풍 · 메시지 점검 — {film}
본보기: 「침묵의 400년」(`motion/films/silence400/script.json`, 640음절·2:59 — 형식 short; long은 「kingdom」) — `node motion/films/script-stats.mjs silence400`와 나란히 놓고 쓴다.
참고로 읽기: canvas-film `references/MESSAGE.md`(12문항)·`STYLE-INDEX.md`, 관리자가 후보로 둔 화풍 `motion/films/pipeline/LOOK-CANDIDATES.md`, 바로 앞 영상의 `review.json`(쓴 화풍은 꼭 맞을 때만 다시).

순서 (이 순서를 바꾸지 않는다):
1. **뼈대** — `review.json` `story_spine` 여섯 칸(question · stakes · person · reversal · payoff · surprise)을 먼저 문장으로. 아직 줄 id는 비워 둔다.
2. **끝** — `review.json` `ending`: 영상의 질문이 풀린 뒤 열 두 번째 질문(`question` = 그 줄 id), 그 답이 있는 본문 하나(`passage`, 예 "마태복음 2장"), 그 본문에서 무엇이 풀리는지(`answer`).
3. **틀** — (short 형식) 부 5~7개, 한 부 20~45초. **long 형식(review.json format=long)은 `targets.json` formats.long을 읽는다 — 8분 이상(상한 없음, #199), 장면 4–6개, 음절 1,500–2,900, 장면마다 30–60초 쇼츠를 잘라 낼 수 있게 장면 질문 → 답, 인용 30–35%. 다시 맞출 때 script-retime --pace 4.5 --gap 1.0 --quote-hold 1.8 --part-gap 6(새 줄에 at이 없으면 파일 순서대로 임시 at부터).** 0~1초 첫 해설, 10초 안에 물음표 해설, 마지막 25초 안에 열린 질문, 끝 화면 5초 이상(읽을 곳 하나). 인용 비중은 음절의 30~35%(400년 31%, 메시아 34%).
4. **줄** — `script.json` 줄마다 `id`·`part`·`at`·`kind`(narr|quote|label|title)·`text`·**`screen`**(그 줄 동안 화면에 보이는 것 한 문장 = 장면표). 인용은 `usfm`·`cite`·`hl`, 문장은 `node motion/narration/krv.mjs <usfm>`로 가져온다(손으로 치지 않는다). 화면 전용 줄은 `voice: null`.
5. 뼈대·끝 칸에 줄 id를 채운다.
6. **세기** — `node motion/films/script-stats.mjs {film}`: 음절(short ≤ 640 · long 1,500–2,900), 부별 길이, 질문 위치, 끝 화면.
7. **화풍** — `review.json` `parts[]`(name·feel·key·story·samples), `looks[]` = 장면마다 `{at, scene, look, source, style_new?, kit?, same_reason?, grammar}` — `grammar` = 그 장면의 숏 계획(크기·앵글·관객 자리·구도 장치·박자·이유, `pipeline/briefs/shot-grammar.md`; 단조롭지 않게 고르게 섞는다 — rule shot-grammar).
8. **메시지 점검** — `message_check` 12문항.
확인: `node motion/films/film.mjs check {film} script` → 모두 ✓일 때까지(원문 대조·뼈대·장면표·화풍·음절·끝).

**짧은 쇼츠 구간을 여기서 정한다**(rules clips-plan-cadence, 관리자 2026-11-16): 원고를 굳힐 때 잘라 낼 후보 2–3개를 review.json `clips_plan = [{ from_id, to_id, why }]`에(20–60초, 한 연결, 끝이 처음으로).
