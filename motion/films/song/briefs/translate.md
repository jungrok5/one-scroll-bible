# 주제곡 가사·글 번역 지시문 — {film} · {codes}
(주제곡 공정 captions 단계. 본편 자막 번역(pipeline/briefs/translate.md)과 같은 방식 — 묶음(targets.json captions.groups)마다 에이전트 하나, 동시에.
본 세션이 먼저 i18n/ko.json·en.json(뜻 기준)을 쓴다. 결과는 원어민 검수(briefs/review.md) → HIGH/MED 정리 뒤 자막 파일.)

---
Repo c:\Project\one-scroll-bible. You translate a worship song's lyrics and its YouTube texts for the theme song of the film {film}.
Read first: `motion/films/{film}/sound/theme/lyrics.json` (line ids, Korean lyrics, `echo` = the Bible verse each line leans on),
`motion/films/{film}/sound/theme/i18n/ko.json` (source) and `i18n/en.json` (reviewed English meaning — the meaning baseline),
and AGENTS.md's translation rules (terminology follows that language's quoted Bible, never another religious register; native digits per the
site pack `i18n/<code>.json`; zh-Hant Taiwan glyphs; rtl languages). Write **`motion/films/{film}/sound/theme/i18n/<code>.json`** for: **{codes}**
— exactly the shape of en.json (`lang`, `bible` = that language's Bible version name from the site pack `ui.version`/`yv`, `lines` with every id
L01…, `text` with every key; `title_short` keeps the literal `{hook}` placeholder).

How to translate the lyrics (these are on-screen captions under a Korean song — viewers read them while hearing Korean):
- Meaning first, line by line, each line short enough to read in ~3 s (two lines max on a phone). Keep the line breaks: one id = one caption.
  Lines that continue a sentence (L14→L17, L18→L20, L26→L27) may read as one sentence across captions; each fragment must still make sense.
- Plain, gentle, reverent, for Christians 55+ who don't know the Bible well. Not a paraphrase that adds ideas; not word-for-word Korean.
- Where a line has `echo`, use the wording that language's Bible uses for that phrase (fetch it: `node .claude/skills/add-language/lib/fetch-verse.mjs <yv> <USFM>` —
  yv from the site pack; never WebFetch). Names (Peter, Jesus/Lord, sinner, the kingdom, the King) exactly as that Bible says them.
- L08 / L09 ask the listener ("Are your hands empty again today?") — keep the direct, tender question.
- L23 is Jesus' question from John 21:15–17 — take it from that Bible ("do you love me?"), without the name.
- `text.read_refs`: book names and chapter:verse format as that Bible writes them; `read_link` = "Read it in <that Bible's name>".
- `text.title_single|title_loop|title_short`: natural YouTube titles in that language, ≤ 90 characters, song title first.
Write a back-translation into Korean of every line and every `text` value to `motion/films/{film}/sound/theme/i18n/backtr-<code>.md`
(table: id | your text | Korean back-translation | note). **Temp files only in your own folder `{scratch}`** — other translators run at the same time.
Edit no other files. Final message: per language one line — the words used for Peter / Lord / sinner / kingdom, the echo verses you fetched, anything a
native reviewer should look at.
