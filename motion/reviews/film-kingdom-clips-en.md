# 「kingdom」 international scene Shorts: English titles and cover hooks, review

Reviewed 2026-12-21. File: `motion/films/kingdom/clips-intl-en.json`. Checked against the Korean originals (`youtube.json` clip titles, `thumbs/shorts/clips-kingdom/hooks.json` words and payoff), the English film text (`i18n/en.json`, ESV) and each clip's line span (`review.json` clips from_id..to_id). Report only, nothing else was edited.

Severity: **HIGH** = wrong fact, misquote or theology problem · **MED** = unnatural English, or a hook the Short doesn't pay off · **LOW** = polish · **OK** = ship as is.

## Cross-cutting notes

1. **Pronouns for Jesus.** The film follows ESV and writes he/him/his in lowercase. The hooks capitalize them ("His knees", "His life", "what did He see?", "with Him"). Use lowercase everywhere so the cover matches what viewers then read in the Short. Where a bare "him/his" has no antecedent on the cover, name Jesus instead (C1, S09).
2. **Quotation marks.** Some Scripture fragments on covers are in quotes (S04, S07, S10, S12) and some are not (C2 "the Lord turned", S02 "The kingdom of God is at hand", S15 "Your kingdom come"). Choose one rule. Suggested rule: put quotes only around exact, contiguous ESV words, and use them for every such fragment.
3. **Long dashes on covers.** C1, S04 and S11 have "—" on the cover. Titles may keep them.
4. **"Over 80 times" (S01) is defensible.** ESV counts in the Gospels: Matthew "kingdom of heaven" 32 + "kingdom of God" 4, Mark 14, Luke 32, John 2, for about 84. The narration says "In the four Gospels, one phrase appears more than eighty times". The cover says "in the Gospels", not "Jesus said". That matters because about 8 of the 84 come from someone else: John the Baptist in Matt 3:2, the disciples in Matt 18:1, a guest in Luke 14:15, the Pharisees in Luke 17:20, Joseph of Arimathea in Mark 15:43 and Luke 23:51, and the narrator in Luke 19:11. Keep the wording as it is. Don't change it to "Jesus said it 80 times".
5. **The English voice may run past a span.** The spans were cut for the Korean voice. `motion/out/kingdom-en-clips.json` hasn't been generated yet, so I couldn't confirm that each payoff line (e.g. S04 N124, S09 N144, S12 N159) is fully inside its English cut. Check clips.mjs `--lang en` for ⚠ cut warnings before upload. A payoff cut mid-word breaks the hook.

## Table

| K | field | severity | issue | suggested text |
|---|---|---|---|---|
| C1 | title | OK | ESV Luke 5:8 "Depart from me" is exact, and the Short pays it off (Q101). | — |
| C1 | hook | LOW | The top line has a long dash. "His knees" is capitalized, against the film's ESV style, and reads ambiguously ("his" could be Peter's own). The ESV says "fell down at Jesus' knees". | `["A net full of fish", "why did Peter", "fall at Jesus’ knees?"]` (or keep "Nets full of fish" without the dash) |
| C2 | title | LOW | "The Look When the Rooster Crowed" is flat and slightly unidiomatic. The Korean title is about eyes meeting. | `The Lord Turned and Looked at Peter` or `The Look Peter Met When the Rooster Crowed` |
| C2 | hook | LOW | The gold line "the Lord turned" drops the key action: the look, which is the title and Q114. The question is paid off (Q114 → Q115). | `["The moment the rooster crowed", "the Lord looked at him", "why did Peter weep bitterly?"]`. With quotes it would be `“the Lord turned and looked”` (contiguous ESV) |
| C3 | title | OK | Natural English. | — |
| C3 | hook | OK | The fact is right: Greek ἀνθρακιά appears only in John 18:18 and 21:9, and ESV "charcoal fire" is in only those two verses. N165 pays it off. | — |
| S01 | title | LOW | Title Case: the first word after a colon takes a capital ("The Kingdom of God"). "First" is defensible (Mark 1:14–15; Matt 4:17), and the L1 label "When he began preaching in Galilee" supports it. | `The First Thing Jesus Proclaimed: The Kingdom of God` |
| S01 | hook | OK | The count is defensible (see note 4) and matches N03. Optional: "more than 80 times" would mirror the narration exactly. | — (optional `["What did Jesus", "talk about most?", "more than 80 times in the Gospels"]`) |
| S02 | title | OK | ESV Mark 1:15 is exact. Minor: the title says "Is" and the hook says "was". Either tense is fine. | — |
| S02 | hook | LOW | The big gold line "why was that" carries no key word. The ESV phrase on the top line is unquoted, while the title quotes it (note 2). N43 pays it off. | `["“The kingdom of God is at hand”", "why was that", "good news?"]`. Better would be to put the key words in gold: `["“The kingdom of God is at hand”", "Why good news?", "what it meant then"]`. If the layout can't take that, at least add the quotes. |
| S03 | title | OK | Matches narration N44 ("Where the King came"). | — |
| S03 | hook | MED | The big gold line is the single word "what". In English it reads as a broken sentence, not a hook. The Korean "무슨 일이" carries more weight. Q41 and Q42 pay it off (healing, sins forgiven). | `["Where the King came", "what happened", "to the sick and to sinners?"]` |
| S04 | title | LOW | Exact ESV (Matt 16:22). "After the Right Confession:" is stiff. The hook quotes the first half of the verse ("Far be it from you") and the title the second half, so the pair doesn't read as one thing. | `The Right Confession, Then “Far Be It from You, Lord!”` |
| S04 | hook | MED | "Peter confessed rightly —" is unnatural English and has a long dash. "Far be it from you" is exact ESV. "Stop" is a fair rendering of "took hold of him and protested". N124 pays it off. | `["Peter got the answer right", "“Far be it from you”", "why did he stop Jesus?"]` |
| S05 | title | OK | Mark 10:45. | — |
| S05 | hook | LOW | The hook is a reversal with no question, which the rules allow. "His life as a ransom" is a capitalized fragment (note 1). Q11 pays it off. | `["Disciples who asked for glory", "a King who serves", "giving his life as a ransom"]` |
| S06 | title | OK | — | — |
| S06 | hook | OK | Matches label C12 and narration N20, and Q10/N21 pay it off. | — |
| S07 | title | OK | Agrees with ESV Luke 19:9 ("Today salvation has come to this house"). Both "Zacchaeus’" and "Zacchaeus’s" are acceptable. | — |
| S07 | hook | LOW | The gold "“today”" on its own is cryptic and repeats S10's key word ("today"), so the two covers blur in the feed. A contiguous ESV fragment from 19:5 is clearer. Q19c pays it off. | `["The tax collector everyone despised", "“at your house today”", "why did Jesus go to him?"]` |
| S08 | title | MED | "Road of Cheers" is not natural English. | `Jesus Wept as the Crowds Cheered` (or `Amid the Cheers, Jesus Wept`) |
| S08 | hook | LOW | "He" is capitalized (note 1). Luke 19:41–42 and N135b pay it off (he saw the city that didn't know the things that make for peace). | `["The day they cheered the King", "Jesus wept", "what did he see?"]` |
| S09 | title | OK | John 18:10. | — |
| S09 | hook | MED | In English, "What was he thinking?" is an idiom for "how foolish!" and reads as sarcastic or light, which the rules forbid. The Korean asks what was on his mind, and N144 answers that ("thinking of a kingdom built by the sword"), so the question should point there. "With Him" is capitalized and has no antecedent. | `["Ready to go to death with Jesus", "he drew a sword", "what kingdom did he have in mind?"]` |
| S10 | title | OK | "Thief on the cross" is the common English name. ESV Luke 23 says "criminals" and the film says "robbers", which is acceptable in a title. | — |
| S10 | hook | **HIGH** | **Misquote:** "“today in paradise”" is in quotation marks, but those words are not contiguous in the ESV (Luke 23:43: "today you will be with me in paradise"). Either drop the quotes or quote contiguous words. "How did he get in?" is fine. N25c pays it off ("With empty hands, he entered that kingdom"). Optional: "how did he enter?" is a little less casual. | `["A thief with no time for good deeds", "today, in paradise", "how did he get in?"]`, or with quotes `“with me in paradise”` |
| S11 | title | OK | ESV Mark 15:38 "torn in two, from top to bottom". | — |
| S11 | hook | LOW | "The curtain tore" makes it active and intransitive. The ESV passive "was torn" (God as the actor, which is why it went "top to bottom") carries the point the Short makes. The bottom line has a long dash. N26/N26b pay it off. | `["The moment Jesus died", "the curtain was torn", "from top to bottom. Why?"]` |
| S12 | title | OK | ESV Mark 16:7 "tell his disciples and Peter". The quote is exact. | — |
| S12 | hook | MED | The bottom line "why his name, after three denials?" is awkward English. N159 pays it off ("singled out by name"). | `["The message on resurrection morning", "“and Peter”", "why name the man who denied him?"]` |
| S13 | title | LOW | In John 21 it is one net ("cast the net", "not able to haul it in", "the net was not torn", 21:6, 11). "Nets" is the Luke 5 picture. This is minor, but a reader can check it. | `A Full Net Again: Who Stood on the Shore?` (or keep the dash) |
| S13 | hook | LOW | Same net/nets point. "Another night of nothing" is idiomatic but vague. N164 ("It is the Lord!") pays it off. | `["Another night, no fish", "a full net", "who stood on the shore?"]` |
| S14 | title | OK | Long but clear. "Before thousands" is defensible (Acts 2:41, about 3,000 added; the crowd was at least that). | — |
| S14 | hook | OK | Matches N170 ("trembled before a servant girl"). The Spirit's coming (N170) answers it. | — |
| S15 | title | OK | ESV Matt 6:10. | — |
| S15 | hook | LOW | The ESV phrase is unquoted while the title quotes it (note 2). "We pray every day" assumes a habit. A softer wording also reads faster. N30 pays it off. | `["The Lord’s Prayer we pray so often", "“Your kingdom come”", "what does it mean?"]` |
| — | related_line | LOW | Clear. It drops the film's name, which the Korean line includes ("전체 이야기(하나님 나라)"). Naming the film helps the viewer find the right video. | `▶ The whole story, “The Kingdom of God”: tap the related video to keep watching.` |

Side note, out of scope (`intro`): "What did Jesus talk about more than anything else? The news Jesus proclaimed most of all: the kingdom of God." This uses "Jesus" twice and omits the Peter half of the Korean intro ("그 말을 끝까지 잘못 알아들은 사람이 있었습니다"). The film already has reviewed lines N101/N102 that could be appended: "Yet even the man who heard these words most closely for three years misunderstood them, all the way to the cross."

## Counts

36 fields + related_line → **HIGH 1** (S10 hook) · **MED 5** (S03 hook, S04 hook, S08 title, S09 hook, S12 hook) · **LOW 14** · **OK 17**.
