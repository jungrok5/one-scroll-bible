# 3.5 해설 — 그리기 전에 — {film}
왜 여기서(관리자 2026-12-07 #187 "렌더링을 다시하는 이유도 뭔가 고려를 못해서 … 다음 영상에선 그렇지않게"): 화면의 모든 시각 — 줄이 뜨는 때, 세로 자막·말씀 조각이 넘어가는 때, 금빛 단어, 그 말에 맞춘 동작 — 은 목소리에서 나온다. 「kingdom」은 그림을 다 그린 뒤 소리 단계에서 녹음해 글자 시각이 렌더 뒤에 바뀌었고, 20분 영상을 가로·세로 통째로 다시 렌더했다. 그래서 원고를 굳히면 곧바로 녹음하고, 그림은 그 시각 위에 그린다.
1. 녹음: 목소리 HYALOqtTLlRjxo4uBKeg · eleven_v4 · 줄당 한 번 · 숫자는 한글(`voice-lines.mjs`) → `fetch-takes.mjs` → `sound/voice/<id>.mp3`. 크레딧은 승인된 한도 안에서, 쓰기 전·후 기록.
2. 자리: 다듬은 길이를 재서 `place.json` at(`script-retime.mjs`) — 원고의 at을 목소리에 맞춘다(그림이 목소리를 따른다, 거꾸로가 아니다).
3. 읽기 검사 + 단어 시각 = 받아쓰기 한 번: `check-voice.mjs {film} ko --build`(다듬은 테이크를 0.6초 간격으로 이어 붙인 mp3 하나) → 그 mp3를 Scribe로 단어 시각과 함께 받아쓰기 → `check-voice.mjs {film} ko <결과.json> --place place-ko-check.json` — 다른 단어만 나오고, 받아쓴 것은 `sound/scribe-ko.json`으로 저절로 남는다.
4. 글자 시각: `film.mjs run {film} voice`(= `words.mjs` → `word-sync.mjs` → `sound/sync-ko.json`). film.html은 시각을 손으로 적지 않고 `Film.hlk`(금빛)·`Film.timed`(조각·동작)를 쓴다.
5. 줄을 다시 녹음하면 그 줄만: `check-voice.mjs {film} ko --build --only <id,…>` → 받아쓰기 → `--place place-ko-check-<n>.json`으로 검사 → `film.mjs run {film} voice`. 이미 받아쓴 줄은 두 번 돈 내지 않는다.
검사가 보는 것: 해설 파일·자리, 단어 시각이 지금 테이크와 같은지(words --check), sync가 최신인지, 구절 속도·머묾(pace), 줄마다 톤(tone).
그 뒤 원고 글자를 고치면(소리 내는 줄) 그 줄만 다시 녹음 → 4번. 원고를 크게 바꾸는 일은 이 단계 전에 끝낸다.
