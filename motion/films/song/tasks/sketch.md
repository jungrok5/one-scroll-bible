# 4. 가사안 × 스타일 2개 생성 (Suno Pro)

CRAFT.md 6절(소리) · 7절(시안 행렬과 비용)을 읽는다.

1. **먼저 관리자 비용 OK**: 「가사 N안 × 스타일 2개 = M번 호출(곡 2M개), 약 10M 크레딧」을 말하고, OK면 `song.mjs approve {film} sketch "관리자: …"`. OK 전에는 생성하지 않는다.
2. Suno `audio-create`(Pro, model v6, `vocal_gender: "male"`), 호출마다:
   - `lyrics` = for_sketch 파일의 그 안 전체(꼬리표 포함), `title` = 「훅 (가사안 N · 스타일)」
   - `style` / `negative_style` = CRAFT 6절의 A · C 원문 그대로(다른 스타일을 시험하면 brief.md 「소리」에 이유)
   - `idempotency_key` = `{film}-lyr<N>-<A|C>-<YYYYMMDD>` — 같은 키로만 다시 보낸다(두 번 과금 방지)
   - 전곡(길이 제한 없음). 가수·곡 이름은 style에 넣지 않는다.
3. 기록: `sound/theme/suno-songs-v<N>.json` — `{ _about, model, vocal_gender, calls: [{ idempotency_key, lyrics: "lyrics-v2.md 가사안 1", title, style, negative_style, clips: [{label:"1C-1", id, url, sec}] }] }`.
   라벨 = 가사안 번호 + 스타일 글자 + take(1C-2). `make.json` `sketches`에 파일 이름, `styles`에 쓴 스타일.
4. 생성 결과는 내려받지 않는다(다운로드 크레딧) — 고르기는 Suno 링크로 듣는다.
