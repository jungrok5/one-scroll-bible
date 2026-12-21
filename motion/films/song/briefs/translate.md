# 주제곡 가사·글 번역 지시문 — {film} · {codes}
(주제곡 공정 captions 단계. 곡마다 다른 것(묻는 줄·인용 줄·이름·신학 요점)은 song.json translate_notes에 — 이 지시문에 곡 이름·줄 번호를 박지 않는다(2026-12-21 「love」: 「빈손」 것이 박혀 있었다). 본편 자막 번역(pipeline/briefs/translate.md)과 같은 방식 — 묶음(targets.json captions.groups)마다 에이전트 하나, 동시에.
본 세션이 먼저 i18n/ko.json·en.json(뜻 기준)을 쓴다. 결과는 원어민 검수(briefs/review.md) → HIGH/MED 정리 뒤 자막 파일.)

---
Repo {root}. You translate a worship song's lyrics and its YouTube texts for the theme song of the film {film}.
Read first: `{dir}/lyrics.json` (line ids, Korean lyrics, `echo` = the Bible verse each line leans on),
`{dir}/i18n/ko.json` (source) and `i18n/en.json` (reviewed English meaning — the meaning baseline),
and AGENTS.md's translation rules (terminology follows that language's quoted Bible, never another religious register; native digits per the
site pack `i18n/<code>.json`; zh-Hant Taiwan glyphs; rtl languages). Write **`{dir}/i18n/<code>.json`** for: **{codes}**
— exactly the shape of en.json (`lang`, `bible` = that language's Bible version name from the site pack `ui.version`/`yv`, `lines` with every id
L01…, `text` with every key; `title_short` keeps the literal `{hook}` placeholder).

How to translate the lyrics (these are on-screen captions under a Korean song — viewers read them while hearing Korean):
- Meaning first, line by line, each line short enough to read in ~3 s (two lines max on a phone). Keep the line breaks: one id = one caption.
  Lines that continue a sentence may read as one sentence across captions; each fragment must still make sense.
- Plain, gentle, reverent, for Christians 55+ who don't know the Bible well. Not a paraphrase that adds ideas; not word-for-word Korean.
- Where a line has `echo`, use the wording that language's Bible uses for that phrase (fetch it: `node .claude/skills/add-language/lib/fetch-verse.mjs <yv> <USFM>` —
  yv from the site pack; never WebFetch). Names and key terms exactly as that Bible says them.
- **This song's own points: `{dir}/song.json` → `translate_notes.lines`** (which lines ask the listener, which quote a verse, names, words to keep) — read them first.
- `text.read_refs`: book names and chapter:verse format as that Bible writes them; `read_link` = "Read it in <that Bible's name>".
- `text.title_*`: natural YouTube titles in that language, ≤ 90 characters, song title first (`title_short` keeps `{hook}`).
- `text.care` is Korean-only (a Korean helpline) — never in other languages.
Write a back-translation into Korean of every line and every `text` value to `{dir}/i18n/backtr-<code>.md`
(table: id | your text | Korean back-translation | note). **Temp files only in your own folder `{scratch}`** — other translators run at the same time.
Edit no other files. Final message: per language one line — the words used for the key terms in `translate_notes.terms`, the echo verses you fetched, anything a
native reviewer should look at.
