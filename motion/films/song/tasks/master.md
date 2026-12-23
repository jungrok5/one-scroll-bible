# 6. 고른 곡 받기 · 구간 · 제목

1. **관리자 다운로드 OK**(Pro 월 20곡, 이번 달 남은 수를 말한다) → `song.mjs approve {film} master "관리자: …"`.
2. **공식 다운로드로** 고른 곡 하나를 받는다 — WAV(유통사가 요구) + 작업용 mp3. 녹음·스트림 리핑은 약관 위반(CRAFT 7·10절). stems·커버는 기본으로 받지 않는다.
   보관: `{dir}/audio/<곡>-song.mp3`(커밋), WAV는 `motion/out/{base}/{key}/`(커밋 안 함). `make.json` `master.download` = `{ at, format, said, file }`.
3. 구간: Suno `audio-analysis` + `audio-lyrics-alignment` → `{dir}/theme-song.json` `sections`(intro · verse · pre · chorus · bridge · final_chorus · outro, 초) · bpm · key · `hum_line`(후렴 첫 줄이 나오는 시각들).
4. `song.json`: `clip` = 고른 곡 id, `audio`, `duration`, `title` = **후렴 첫 줄**(CRAFT 9절 — 올린 뒤 바꾸면 영상에 구운 글자는 못 바꾼다). 다르게 가면 `title_reason`.
   `authorship`(사람이 정한 주제 · 영상에서 쓴 가사 · 초안→수정 이력 위치)을 확인한다 — 저작권 판단 근거.
5. 다음은 7단계(가사 시각) — 내보내기 공정(README 11절).

## 받은 뒤 — 검사하고, 고치고, 파일 하나로 끝낸다 (2026-12-23, 이유는 CRAFT 13절)
**영상(7단계 뒤)보다 먼저, 관리자에게 들려드리기 전에 한다.** 올린 뒤엔 유튜브 음원을 못 바꾼다 — 「그만하고」·「빈손」 기타는 끝소리가 든 채로 나갔다.

1. 한 번에 OK를 받는다: 「다운로드 1곡 + 목소리·반주 나누기(stems, 약 10크레딧)」. 목소리 트랙이 있어야 「뚝」과 이상한 음을 찾는다(악보 18 · MR에도 쓴다).
   - 곡: `motion/out/{base}/{key}/<base>-song.wav` · 목소리: 같은 폴더 `stems/vocals-1.wav` · 정렬(무료): `{dir}/lyrics-alignment.json`(**음절 그대로** — 줄로 줄이면 못 견준다) · 구간: `theme-song.json`
   - <base> = song.json work에서 -song을 뗀 것.
2. `node motion/films/song/finish.mjs {film}` — 받은 그대로 검사 → 크기(-12 LUFS · -2 dBTP) · 끝소리 → 다시 검사. 나온 `<base>-final`을 **영상 · 유튜브 · 유통이 같이 쓴다**(song.json audio도 이것으로 바뀐다).
3. 걸린 자리:
   | 걸린 것 | 고치기 |
   |---|---|
   | end | finish가 저절로(끝 0.15초 지우고 2.5초 서서히) |
   | click | `click-fade.mjs {film} <from> <to>` |
   | spike · pitch | 그 **줄을 통째로** 다른 후렴 목소리로: `repair.py <in> <out> comp <from> <to> --vocal stems/vocals-1.wav --lag <초> --save-vocal stems/vocals-fixed.wav`. 경계는 **두 목소리가 다 쉬는 곳**(love 「나-나」). 한 자리에 여럿이면 조각으로 고치지 않는다 |
   | peak | `section-gain.mjs {film} final_chorus <dB>`(3 dB 안쪽) |
   | level | EQ는 합쳐 3 dB 안쪽(finish --eq). 안 되면 음색은 그대로 두고 크기만 |
   순서는 click-fade → repair → section-gain → finish. 앞 것을 다시 하면 뒤도 다시.
   **곡 가운데 ✗가 둘 이상이면 고치기 전에** 2위 곡도 받아(관리자 OK) 같은 검사를 하고 둘을 나란히 말씀드린다.
4. 남은 「?」는 `motion/out/qc/{name}/…-의심.wav`(걸린 자리만 이어 붙인 몇십 초)를 전곡과 함께 관리자에게 보낸다 — 몇 초에 어느 줄인지 적어서. 괜찮다고 하면 `song.mjs verdict {film} <번호> "관리자: …"`.
   Suno 듣기로 대신 판정하지 않는다(CRAFT 6-3 — 두 번 물어 한 번은 「없음」이라 했다).
5. 보내는 파일 이름은 **한국어 제목 + 판**(「1 그만하고 싶은가요 v2 끝소리 고침.mp3」). 파일 수와 무엇이 바뀌었는지 같이 적는다 — 영문 약자로 보냈다가 「엉뚱한 파일인디」, 5곡이라 해 놓고 6개를 보내 「왜 6개지」(2026-12-23).
