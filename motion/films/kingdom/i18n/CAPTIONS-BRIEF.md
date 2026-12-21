# Brief: 「예수님이 가장 많이 하신 말은? — 하나님 나라」 (kingdom) translation — one language file per language

Owner decisions: the film ships as two masters (Korean, English-text) and every other language is an audio or caption track
(films README §4, motion/youtube/LANGUAGES.md §5). Voice tracks: en (on screen) · es · pt-BR (`targets.json intl.voice_langs`).
Captions: the fixed 27 languages (`targets.json captions.langs`). No automatic translation anywhere — this file is that step.
The native review is a separate agent (`motion/reviews/film-kingdom-captions.md`).

## What to write
`motion/films/kingdom/i18n/<code>.json`, JSON with 1-space indent (`JSON.stringify(p, null, 1)`), shaped like `en.json`.
- `_dir` ("ltr"/"rtl"), `_yv` (the YouVersion id of the site pack `i18n/<code>.json` → `yv`), `_version` (short edition name as
  the site pack shows it in `ui.version`, without brackets).
- **es and pt-BR** (voice languages): **every key `en.json` has** (narration, quotes, labels L1 L100 C10 L41 L42 L42b C11 L101 L7a C12 L6 L12 L102 C13 L103 L105 C14 L5 L8c L8d C15 L108 L106 L109 L111 L110 C5 L150 L15 L13 L14 L2 E1, T1).
  The voice reads the narration and, for quotes, `voice` when the line has one (else the whole text).
- **all other languages** (captions only): `_scope: "captions"`, `T1`, and the narration + quote lines only (no labels: L1 L100 C10 L41 L42 L42b C11 L101 L7a C12 L6 L12 L102 C13 L103 L105 C14 L5 L8c L8d C15 L108 L106 L109 L111 L110 C5 L150 L15 L13 L14 L2 E1).

Line ids, Korean source = `motion/films/kingdom/script.json` → `lines[].text` (and `voice`); reviewed English meaning = `en.json`.
Narration (`kind: narr`): N01 N03 N09 N07 N09c N09d N100 A01 A02 N101 N102 N103 N104 N105 N106 N107 N108 N40 N41 N42 N43 N43b N44 N111 N45 N46 N46b K01 K02 N10 N11 N12 N12c N119 N120 N121 N121b N122 N123 N124 N126 N22d N22e N130 N131 N20 N20b N21 N132 N32 N33 N33b N33c N34 N35 K03 K04 N133 N134 N135b N136 N137 N140 N141 N142 N143 N144 N145 N146 N147 N148 N149 K05 N14 N14b N23c N151 N24 N152 N24c N150 N25 N25d N25b N25c K06 K07 N25e N25f N25g N26 N26b N27 N159 N160 N161 N162 N163 N163b N164 N165 N166 N167 N168 K13 K08 K09 N15c N15d N28c N170 K11 K12 N172 N173 N174 N36 S1 S2 S3 S4 N180 N29d N29e N30
Quotes (`kind: quote`, usfm): Q1 MRK.1.15 · Q101 LUK.5.8 · Q102 LUK.5.10 · Q41 LUK.7.22 · Q42 MRK.2.5 · Q43 LUK.15.2 · Q105 MAT.16.16 · Q106 MAT.16.22 · Q11 MRK.10.45 · Q7 MAT.13.31 · Q10 MRK.10.15 · Q18 LUK.19.5 · Q19 LUK.19.8 · Q19b LUK.19.9 · Q19c LUK.19.10 · Q108 LUK.19.42 · Q108b LUK.19.44 · Q109 LUK.22.33 · Q114 LUK.22.61 · Q115 LUK.22.62 · Q5 JHN.18.36 · Q131 MRK.15.27 · Q13 LUK.23.42 · Q14 LUK.23.43 · Q14a MRK.15.38 · Q130 MRK.16.7 · Q117 JHN.21.9 · Q118 JHN.21.17 · Q119 JHN.21.17 · Q120 JHN.21.17 · Q132 LUK.22.32 · Q6 ACT.1.6 · Q6a ACT.1.8 · Q150 ACT.2.36 · Q140 1PE.5.2 · Q20 MAT.25.40 · Q21 REV.21.4 · Q2 MAT.6.10

## Rules (AGENTS.md — the site's translation rules apply)
1. **Scripture verbatim** from the site pack's Bible: `node .claude/skills/add-language/lib/fetch-verse.mjs <yv> <USFM,…>` (the list below)
   (WebFetch is forbidden — it invents verses). Take the contiguous fragment(s) that match what the Korean line shows; `…` only where
   the Korean skips words (exactly where en.json's text starts with or contains `…`). Each quote gets `"cite"` (book name + chapter:verse
   in that Bible's own style and **its own numbering**) and, when that Bible numbers the verse differently, `"usfm"` with that edition's
   USFM (Psalm 22 is Psalm 21 in LXX/Slavonic-numbered Bibles — ru/uz etc.; check by fetching). God's name exactly as that Bible prints it.
   `"voice"`: the part read aloud / shown as the caption when the Korean has `voice` — verbatim, contiguous, from the same verse; for
   verb-final languages pick the contiguous clause that carries the Korean voice's meaning (see the en.json lines that have `voice`).
   `"hl"`: copy only when en.json has it — the gold word: the phrase of YOUR text that carries the meaning of en.json's `hl`,
   copied literally from your text (it must appear in it). Film-specific gold words are in the key point below.
2. **The film's key point** (written by hand for each film — the words that must tie visibly to the quoted verses):
   Kingdom of God = kingdom of heaven (N07 says they are the same) = where God reigns as King — not only a place after death (N09c/N09d). The King is Jesus. The refrain K02/K04/K07/K09 'This is the kingdom of God' must be worded IDENTICALLY all four times, and 'kingdom of God' everywhere must match the wording of Mark 1:15 in your Bible. 'Your kingdom come' (N100, N30, Q2) = exactly the Matthew 6:10 wording of your Bible. 'Charcoal fire' (N146, Q117, L109, N165, N174): John 18:18 and 21:9 use the same Greek word — use the word your Bible uses in John 21:9 every time. 'catching men' (Q102 Luke 5:10) is echoed in N172 with the same words. 'sword' vs 'cross' contrast (N144, K05, N14b, S3) and 'empty hands' (N21, N25c) must stay recognisably the same words.
3. **Narration prose**: translate from the Korean, faithful in meaning (en.json is the reviewed English rendering — use it to check
   meaning, don't paraphrase further). Natural, simple, for Christians who don't know the Bible well. Gentle, reverent tone.
   Keep `/` where a long line should break (captions show it as a line break) — at most two short lines per `/` piece.
   Narration lines that quote Scripture inline use that Bible's own wording: N120 = Matthew 16:15 ('Who do you say that I am?'), N147 = Luke 22:57 ('I do not know him'), N164 = John 21:7 ('It is the Lord'), N172 = Luke 5:10. N141 paraphrases Luke 22:34. L109 (John 18 · John 21) must not use a dash. On-screen text never uses long dashes (— –); use · or commas.
4. **Terminology follows the quoted Bible** of that language (God, Jesus, Christ, Messiah, Holy Spirit, cross, and every proper name) — the same words the verses use;
   for words the verses don't contain, use the site pack `i18n/<code>.json` (search it). Never another religious register.
5. **Digits**: follow the site pack's convention (some packs use native digits — check `i18n/<code>.json`).
6. Labels (es, pt-BR only): "Book chapter · who/where" like en.json; E1 = "Key passages in this film · …" with your Bible's book names.

## Check before you report
`node motion/films/check-quotes.mjs kingdom <code>` must report every quote `ok`. Also
`node -e "JSON.parse(require('fs').readFileSync('motion/films/kingdom/i18n/<code>.json','utf8'))"`.

## Report (final message — short)
Per language: the check-quotes result; any versification differences (which `usfm`); which words you used for the film's
key terms (key point below); and a **literal Korean back-translation** of every narration line + T1, written to `motion/films/kingdom/i18n/backtr-<code>.md` (not in the message). Do not edit any other file.
