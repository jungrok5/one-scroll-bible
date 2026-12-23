# 4. 가사안 × 스타일 2개 생성 (Suno Pro)

CRAFT.md 6절(소리) · 7절(시안 행렬과 비용)을 읽는다.

1. **먼저 관리자 비용 OK**: 「가사 N안 × 스타일 2개 = M번 호출(곡 2M개), 약 10M 크레딧」을 말하고, OK면 `song.mjs approve {film} sketch "관리자: …"`. OK 전에는 생성하지 않는다.
   호출은 손으로 짜지 않는다: `node motion/films/song/song.mjs sketch-plan {film}` → 고른 가사 × `styles.json` 스타일(기본 H · C)로 `suno-songs-v<N>.json`이 만들어지고, 가사 구간 머리에서 바꿀 것을 알려 준다. 스타일에 넣으면 안 되는 말(breathy · airy · live concert …)은 관문이 막는다.
2. Suno `audio-create`(Pro, model **v6.1**, `vocal_gender: "male"`), 호출마다 그 파일 그대로:
   - `lyrics` = for_sketch 파일의 그 안 전체(꼬리표 포함), `title` = 「훅 (가사안 N · 스타일)」
   - `style` / `negative_style` = 파일에 적힌 그대로(다른 스타일을 시험하면 brief.md 「소리」에 이유, 고른 뒤 styles.json에 더한다)
   - `idempotency_key` = 파일에 적힌 것(차수까지 들어 있다) — 같은 키로만 다시 보낸다(두 번 과금 방지)
   - 전곡(길이 제한 없음). 가수·곡 이름은 style에 넣지 않는다.
3. 기록: `{dir}/suno-songs-v<N>.json` — `{ _about, model, vocal_gender, calls: [{ idempotency_key, lyrics: "lyrics-v2.md 가사안 1", title, style, negative_style, clips: [{label:"1C-1", id, url, sec}] }] }`.
   라벨 = 가사안 번호 + 스타일 글자 + take(1C-2). `make.json` `sketches`에 파일 이름, `styles`에 쓴 스타일.
4. 생성 결과는 내려받지 않는다(다운로드 크레딧) — 고르기는 Suno 링크로 듣는다.
5. **AI 티**(CRAFT 6-3): 같은 질문(목소리만 — 음정 흔들림 · 뭉개진 음절 · 얇고 유리 같은 긴 음, 시각과 함께)을 「빈손」 1C-2(27438897)에도 던져 1분당 지적 수를 나란히 적는다(clips[].heard.per_min). 판별기 ai-check.py는 받은 곡에만, 참고로(「빈손」도 1.00).
6. 곡마다 Suno 듣기(`audio-listen`, 무료)로 구간을 묻고 `clips[].heard`에(브리지가 작아졌나 · 마지막 후렴이 가장 큰가 · 조 올림 · 들린 브리지 진행 · 박자). 크기는 Suno 추정치(실측은 고른 곡을 받은 뒤).
   **진행은 「구간 라벨 말고 피아노 음으로」라고 물어야 한다** — 그냥 물으면 가사 칸의 `[Bridge – … chords IV–V–iii–vi]`를 그대로 읽어 돌려준다(love 2026-12-18).
   **커버를 물을 때 원곡 id나 「cover of another song」을 질문에 쓰지 않는다** — 「content moderation」으로 거절된다(love 2026-12-18, 두 번). 커버와 원곡을 따로 물어 비교한다. 커버는 새 가사의 구간 머리(`[Final Chorus – … loudest part of the song]`)보다 **원곡의 흐름**을 따르는 듯하다(5V-1 마지막 후렴이 가장 크지 않음) — 원곡이 그 흐름을 갖췄는지 먼저 본다.
   **고른 곡에서 한 구간을 빼는 편집(reference_audio_ids + description, suno.com의 Replace Section)은 믿기 어렵다** — love 5W-2에서 4곡 중 1곡만 맞았고(나머지: 인용 줄 빠짐 · 덧붙이기만 · 24초 조각), 맞은 곡도 뺀 자리를 악기로 채워 길이가 그대로였다. 「악기 쉼 없이 · 몇 분에 끝내라」를 더 적으면 더 나빠졌다. 곡마다 듣기로 **부른 줄을 순서대로** 받아 확인하고, 길이·쉼은 받은 뒤 마스터에서 자른다(2026-12-18).
