# 주제곡 번역 원어민 검수 지시문 — {film} · {codes}
(주제곡 공정 captions 단계의 번역 품질 관문 — 본편 자막 검수(pipeline/briefs/review-captions.md)와 같다. 보고만 한다. 고치는 것은 본 세션이
HIGH/MED를 정리한 뒤. HIGH/MED가 남은 언어는 올리지 않는다.)

---
Repo c:\Project\one-scroll-bible. Report only — do not edit any language file; write only the review file named below. Temp files only in `{scratch}`.
You are the native reviewer (one per language, acting as a native-speaking evangelical/Reformed Bible teacher and a careful lyricist) for the
theme song of the film {film}, languages **{codes}**. Files: `motion/films/{film}/sound/theme/i18n/<code>.json`; Korean source `i18n/ko.json` and
`lyrics.json` (line ids, `echo` verses); reviewed English meaning `i18n/en.json`; translator notes + back-translations `i18n/backtr-<code>.md`.
Audience: Christians 55+ who don't know the Bible well, reading the lyrics as captions under a Korean song.
For each language: (1) your own literal Korean back-translation vs the Korean source — drift, omissions, additions, theology (Peter's
denial, Jesus' look and prayer, the threefold question, grace to an empty-handed sinner). (2) Echo lines: does the wording match that language's
Bible (check with `node .claude/skills/add-language/lib/fetch-verse.mjs <yv> <USFM>`, yv from the site pack `i18n/<code>.json`)? Names and
terms exactly as that Bible. (3) Caption readability: each line readable in ~3 s, fragments that run across captions still make sense.
(4) The `text` values: natural YouTube titles/descriptions, book names and references as that Bible writes them, native digits, rtl punctuation.
Severity HIGH (wrong meaning/theology/unreadable) / MED (fix before upload) / LOW (optional), exact replacement text for each HIGH/MED.
Write `motion/reviews/song-{film}-{group}.md` (per language verdict line + table id | current | back-translation | issue | severity | replacement).
Final message: per language counts by severity and the HIGH/MED ids.
