# 「하나님 나라」(kingdom) international video — YouTube text native review (2026-12-17)

What was reviewed: the landscape English-text video's YouTube text, `motion/films/kingdom/youtube-intl.json` → `text.en/es/pt-BR`
(title, intro, read, more_h, chapters, legal), `tags`, `thumb_words`. The assembled description is
`node motion/films/intl.mjs entry kingdom h` → `motion/out/kingdom-intl-h.json` (built without errors). The Korean original is
`motion/films/kingdom/youtube.json` → `h`. Reviewers: three native-level readers (English; Latin-American Spanish; Brazilian
Portuguese; evangelical/Reformed). This is a report only. No source file was edited.

Copy checks (all pass):
- **Intro** = N01 + N09 / N101 + N102 of `motion/films/kingdom/i18n/<lang>.json`, copied word for word in all three languages (the
  " / " line breaks were joined correctly). Read as a description, it works as a teaser: question → answer → Peter misunderstood → "Peter".
- **Chapters 2:20–17:01** = C10, C11, C12, C13, C14, C15, C5, copied exactly. Every chapter is at least 10 s long and the first
  is 0:00, so YouTube will show them. The video ends at about 20:20.
- **Reading list**: the same 10 passages as the Korean `h.description`. Book names match each site pack's `books`: es Marcos ·
  Lucas · Mateo · Juan · Hechos (`i18n/es.json`), pt-BR Marcos · Lucas · Mateus · João · Atos (`i18n/pt-BR.json`). The en names are
  the standard ESV names. Ranges use the en dash.
- **Legal**: en is the ESV notice (YouVersion 59 = the pack's `_version` ESV). es is the RVR1960 / UBS notice (149). pt-BR is
  "Almeida Revista e Corrigida (ARC)" (212 = ARC, matching the film's quotes, e.g. Q1 "o Reino de Deus está próximo"). All three are
  identical to the `christ`/`silence400` lines. `license: youtube` is correct (ESV forbids Creative Commons).
- **more_h** points each language to its own 14-min film (en MFH3Hj4V6KA, es 20CdOZWWDIw, pt-BR mqLeYW8YAQ8, per LANGUAGES.md §1).
- **Theology/terms**: "kingdom of God / reino de Dios / Reino de Deus" follows each Bible's casing (RVR1960 lowercase, ARC on
  YouVersion capital R). "Kingdom of heaven" is presented as the same thing, as in N07. The titles promise only what the film delivers.

Thumbnail words, fitted with make.py's own rule (NotoSansKR Black, 3 lines, max 700 px): Korean 123 px, en current 123 px,
es current 111 px, pt-BR 111 px. `thumbs/A-peter-{en,es,pt-BR}.jpg` are **not rendered yet**
(`py motion/films/kingdom/thumbs/make.py --lang <lang>`). They need rendering before upload.

| Language | Verdict | HIGH | MED | LOW |
|---|---|---|---|---|
| en | deployable as is | 0 | 0 | 5 |
| es | deployable after #E1, #E2 | 0 | 2 | 4 |
| pt-BR | deployable after #P1 | 0 | 1 | 4 |
| all | — | 0 | 0 | 2 (tags upload, hashtags) |

---

## English

| # | field | current | issue | severity | replacement |
|---|---|---|---|---|---|
| N1 | title | What Did Jesus Talk About Most? The Kingdom of God | Natural and searchable. It gives the answer, like the Korean title does. No change. | — | — |
| N2 | thumb_words | WHAT DID\nJESUS SAY\nMOST? | Correct rendering of "가장 많이 하신 말씀은?", short and punchy. "Talk about most" would match the title, but at the 700 px fit "WHAT DID / JESUS TALK / ABOUT MOST?" drops from 123 px to 93 px. Keep as is. | LOW (keep) | — |
| N3 | chapters[0] | 0:00 What did Jesus talk about most? · The fisherman who left his nets | Good. It mirrors the Korean "예수님이 가장 많이 하신 말 · 그물을 버린 어부". | — | — |
| N4 | tags | Lord’s Prayer | Curly apostrophe. People type the straight ' (or none) in search. Use the plain form in tags. | LOW | `Lord's Prayer` |
| N5 | tags | charcoal fire | It is the film's motif, but almost nobody searches it. If space is needed, swap it for a phrase people type. | LOW | `Peter's denial` |
| N6 | tags | (missing) | The phrases a 55+ churchgoer would type for this story are missing. The list is 214 of 500 characters, so there is room. | LOW | add `Jesus restores Peter`, `Feed my sheep`, `Bible study`, `story of Peter` |
| N7 | chapters 2:20 (copy C10) | Where the King came | A reviewed label (copy only). In English it reads a little unfinished ("came… where?"). If C10 is ever revisited: `Where the King came to`. | LOW (copy) | — |

## Español (Latinoamérica)

| # | field | current | issue | severity | replacement |
|---|---|---|---|---|---|
| E1 | title | ¿De qué habló Jesús más que de nada? El reino de Dios | «más que de nada» suena coloquial y algo torpe en un título. Lo natural es «más que de cualquier otra cosa» (largo) o, mejor y más corto, poner «más» junto al verbo. | MED | `¿De qué habló más Jesús? El reino de Dios` |
| E2 | intro (end) / new line | (no notice) | The narration is English only now (no Spanish audio track, unlike `christ`/`silence400`). A Spanish title promises Spanish, and many 55+ viewers never turn on CC. Tell them, after the hook so the search snippet is unchanged. Appended to `intro` (intl.mjs has no other h-field before `read`). | MED | append to `text.es.intro`: `\n\n🔤 Narración en inglés, con subtítulos en español (actívalos con el botón CC).` Optional title suffix: `… El reino de Dios (subtitulado)` |
| E3 | thumb_words | ¿QUÉ DIJO\nJESÚS\nMÁS VECES? | It is not a mistranslation, but «más veces» sounds like a quiz about a repeated phrase, and it differs from the title, intro and chapter («¿De qué habló…?»). The matching wording fits at the same size (111 px). | LOW | `¿DE QUÉ\nHABLÓ MÁS\nJESÚS?` |
| E4 | chapters[0] | 0:00 ¿De qué habló Jesús más? · El pescador que dejó sus redes | Fine. Align it with the title if E1 is applied. | LOW | `0:00 ¿De qué habló más Jesús? · El pescador que dejó sus redes` |
| E5 | tags | historia de la Biblia | People search the plural: «historias de la Biblia» / «historias bíblicas». Add the denial/restoration phrases too. | LOW | `historias de la Biblia`; add `la negación de Pedro`, `apacienta mis ovejas`, `estudio bíblico` |
| E6 | chapters 2:20 (copy C10) | Donde vino el Rey | A reviewed label (copy only). For a destination, the norm is «Adonde vino el Rey». If C10 is ever revisited. | LOW (copy) | — |

Checked and fine: «Lee esta historia en tu Biblia», Marcos/Lucas/Mateo/Juan/Hechos, «Padre Nuestro», «venga tu reino» (RVR1960 Mt 6:10),
«Pedro niega a Jesús», «Hasta lo último de la tierra» (RVR1960 Hch 1:8), and the RVR1960 notice.

## Português (Brasil)

| # | field | current | issue | severity | replacement |
|---|---|---|---|---|---|
| P1 | intro (end) / new line | (no notice) | Same as E2. In Brazil, viewers actively look for "dublado" vs "legendado". A Portuguese title with English audio and no warning loses people in the first seconds. | MED | append to `text.pt-BR.intro`: `\n\n🔤 Narração em inglês, com legendas em português (ative no botão CC).` Optional title suffix: `… O Reino de Deus (legendado)` |
| P2 | title | Sobre o que Jesus mais falou? O Reino de Deus | Correct and natural. «Do que Jesus mais falou?» is the more everyday Brazilian form and is shorter. Optional. | LOW | `Do que Jesus mais falou? O Reino de Deus` |
| P3 | thumb_words | O QUE\nJESUS MAIS\nFALOU? | Natural Brazilian, punchy, and faithful to "가장 많이 하신 말씀은?". Keep. | — | — |
| P4 | tags | (missing) | Add the plural and the denial/restoration phrases people type. | LOW | add `histórias bíblicas`, `a negação de Pedro`, `apascenta as minhas ovelhas`, `estudo bíblico` |
| P5 | chapters 14:23 (copy C15) | A manhã em que chamou de novo | A reviewed label (copy only). The object is missing, so it reads "the morning (he) called again" without saying whom. If C15 is ever revisited: `A manhã em que o chamou de novo`. | LOW (copy) | — |
| P6 | chapters 17:01 (copy C5) | Até aos confins da terra | «até aos» is European-sounding, but it is ARC Acts 1:8 word for word, so keep it. | LOW (keep) | — |

Checked and fine: «Leia esta história na sua Bíblia», Marcos/Lucas/Mateus/João/Atos, «Pai Nosso», «venha o teu Reino» (ARC), the
Brazilian “ ” style (no «» anywhere), «Galileia» (post-2009 spelling), and the ARC notice.

## All languages

| # | field | current | issue | severity | replacement |
|---|---|---|---|---|---|
| A1 | tags.es / tags.pt-BR | 13 tags each | **They are never uploaded.** `intl.mjs` sends only `tags[default_language]` (en), both in `entry` and `api`. YouTube tags are not localizable. Either drop the es/pt-BR lists or move their 3–4 strongest phrases into the one en list, which has room (214/500). | LOW | append to `tags.en`: `reino de Dios`, `Pedro niega a Jesús`, `Reino de Deus`, `Pedro nega Jesus` |
| A2 | description | (no hashtags) | The Korean description ends with `#성경 #하나님나라 #베드로 #성경이야기`. YouTube shows the first three above the title. The intl descriptions have none (same as earlier intl films). Optional: add them at the end of `legal`, or as a new field. | LOW | en `#Bible #KingdomOfGod #Peter` · es `#Biblia #ReinoDeDios #Pedro` · pt-BR `#Bíblia #ReinoDeDeus #Pedro` |
