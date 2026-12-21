# 「kingdom」 captions: re-check of the MED fixes (2026-12-17)

Fresh native re-review (evangelical/Reformed Bible-teacher reviewer per language) of **only** the lines changed after the five
group reviews (`film-kingdom-captions-<group>.md`). Judged against the **current** text in `motion/films/kingdom/i18n/<code>.json`,
the Korean source (`script.json`) and `en.json`.

**Result: 19 lines checked · 19 original problems fixed · 0 HIGH · 0 MED · 5 LOW (optional polish).**

Checks run:
- `node motion/films/check-quotes.mjs kingdom ja`: 38/38 ok, Q7 MAT.13.31 ok (shortened quote is still contiguous verbatim 新共同訳; `hl` からし種 is in the text).
- th: `ไม้กางเขน` is gone from th.json (0 hits). All 8 cross mentions now read `กางเขน`, the same as Q150 (THSV) and the site pack.
- my N170: the file is clean (only Myanmar script). The typo in `med-fixes.json` (Bengali ি U+09BF and ত U+09A4 inside `ကတိတော်`) is **not** in my.json.
- No long dashes and no digits in any changed line. Register matches each language's quoted Bible.

| lang | id | current | back-translation (ko) | fixed? | new issue | severity | replacement |
|---|---|---|---|---|---|---|---|
| fr | N09c | Quand on entend « le ciel », / il est facile de ne penser qu'au lieu où l'on va après la mort. | '하늘'이라는 말을 들으면, / 죽은 뒤에 가는 곳만 생각하기 쉽습니다. | Yes. 「ne … que」 now carries 「~만」 cleanly, so N09c leads into N09d. | Only this line uses straight apostrophes (qu'au, l'on). The other 136 in fr.json are typographic ’. | LOW | `Quand on entend « le ciel », / il est facile de ne penser qu’au lieu où l’on va après la mort.` |
| ja | Q7 | 天の国はからし種に似ている。 (hl からし種, マタイ 13:31) | 천국은 겨자씨와 같다. | Yes. It no longer ends on a dangling 「蒔けば、」. A full, calm sentence that reads well, and the gold word is present. | The Korean caption also says the man "planted it in his field". That half is now missing in ja, but the screen shows the planting hand and N131 picks up the growth. Acceptable. | LOW | none needed |
| zh-Hans | N122 | 这是正确的认信。/ 可是，当耶稣说他必须在耶路撒冷受苦、/ 被杀，并且复活的时候， | 이것은 올바른 신앙고백(인신)이었다. / 그런데 예수님이 예루살렘에서 고난받고 / 죽임당하고 다시 살아나야 한다고 말씀하시자, | Yes. 认信 is the church and theology word (彼得的认信). The romantic reading of 告白 is gone. No other 告白 in the file. | none | — | — |
| zh-Hant | N122 | 這是正確的認信。/ 可是，當耶穌說他必須在耶路撒冷受苦、/ 被殺，並且復活的時候， | (zh-Hans와 같음) | Yes. Taiwan Reformed and evangelical usage is 認信. Glyphs are traditional. | none | — | — |
| th | N146 | เปโตรตามไปห่างๆ / แล้วยืนผิงไฟอยู่ข้างถ่านติดไฟ ในลานบ้านของมหาปุโรหิต | 베드로는 멀찍이 따라가 / 대제사장 집 뜰, 숯불 곁에서 불을 쬐며 서 있었습니다. | Yes. 「ยืนผิงไฟ」 is THSV's own verb (Jn 18:18), and 「ถ่านติดไฟ」 stays, tying to Q117. 「ข้างถ่านติดไฟ」 is now word for word the same as N174, so the same-fire link is even more visible. | ไฟ appears twice, but THSV writes it the same way. Natural. | — | — |
| th | N101 | แต่แม้แต่คนที่ได้ยินถ้อยคำนี้ใกล้ชิดที่สุดตลอดสามปี / ก็ยังเข้าใจผิดไปจนถึงกางเขน | 그런데 삼 년 동안 이 말씀을 가장 가까이서 들은 사람조차 / 십자가에 이르기까지 잘못 알아들었습니다. | Yes (กางเขน). | none | — | — |
| th | N23c | กษัตริย์ผู้เสด็จมาเพื่อปรนนิบัติ / ถูกตรึงบนกางเขน | 섬기러 오신 왕이 / 십자가에 못 박히셨습니다. | Yes. | none | — | — |
| th | N151 | ป้ายเหนือกางเขน / เขียนว่า “กษัตริย์ของชนชาติยิว” | 십자가 위 팻말에 / '유대인의 왕'이라 쓰여 있었습니다. | Yes. | none | — | — |
| th | N24c | ข้างขวาและข้างซ้ายที่เหล่าสาวกเคยทูลขอ / ที่นั่นมีกางเขนตั้งอยู่ | 제자들이 구했던 오른편과 왼편, / 그곳에 십자가가 서 있었습니다. | Yes. | none | — | — |
| th | N27 | ในวันที่สามหลังจากสิ้นพระชนม์บนกางเขน กษัตริย์องค์นั้น / ทรงชนะความตายและทรงเป็นขึ้นมาใหม่ | 십자가에서 돌아가신 지 사흘째 되는 날, 그 왕은 / 죽음을 이기고 다시 살아나셨습니다. | Yes. Royal register (สิ้นพระชนม์, ทรง…) is intact. | none | — | — |
| th | K12 | ผู้ที่ถูกตรึงบนกางเขน / คือกษัตริย์องค์นั้นเอง | 십자가에 달리신 그분이 / 바로 그 왕이셨습니다. | Yes. It now echoes Q150 「ตรึงไว้บนกางเขน」 directly, which is the payoff. | none | — | — |
| th | S3 | กษัตริย์ทรงเปิดแผ่นดินนั้น / ไม่ใช่ด้วยดาบ แต่ด้วยกางเขน | 왕은 그 나라를 / 칼이 아니라 십자가로 여셨습니다. | Yes. | none | — | — |
| ru | N165 | В подлиннике этот огонь назван «костром из углей», и это слово встречается в Новом Завете только дважды. / Огонь той ночи, когда Пётр отрёкся от Иисуса, и огонь этого утра. | 원어에서 이 불은 '숯불'이라 불리며, 이 낱말은 신약에 딱 두 번 나옵니다. / 베드로가 예수님을 부인한 그 밤의 불, 그리고 이 아침의 불. | Yes. "Only twice" now attaches to the original-language word, not to Russian «огонь», so the claim is true. | (a) 「это слово」 follows a three-word Russian phrase, so it is slightly loose, though 「в подлиннике」 frames it. (b) At 104 characters this is now the longest ru segment (fr/id have 101–107, so it is within range). Optional tighter form below. | LOW | `В греческом подлиннике здесь стоит слово «костёр из углей», и оно встречается в Новом Завете только дважды. / Огонь той ночи, когда Пётр отрёкся от Иисуса, и огонь этого утра.` (or keep current) |
| id | N121b | “Mesias” atau “Kristus” berarti “Yang Diurapi”, / Raja yang dijanjikan Allah untuk diutus. | '메시아' 또는 '그리스도'는 '기름 부음 받은 이'라는 뜻, / 하나님이 보내시기로 약속하신 왕입니다. | Yes. It now explains Kristus too, so Q150 (TB 「Tuhan dan Kristus」) and K12 land, and it is closer to the Korean (그리스도). Both words are TB's own (Q105 Mesias, Q150 Kristus). | none | — | — |
| ar | K08 | الرجل الذي سقط / قام من جديد. | 넘어졌던 그 사람이 / 다시 일어섰습니다. | Yes. The relative clause removes the "depraved man" reading of singular ساقط. Plural الساقطون in K01/S2 stays fine (Van Dyck Ps 145:14). | none | — | — |
| fa | N43b | عیسی، پسر خدا، / همان پادشاه بود که آمد. | 하나님의 아들 예수님이 / 바로 오신 그 왕이었습니다. | Yes. The simile همچون is gone: Jesus *is* the King. It is parallel to K12 「آن مصلوب / همان پادشاه بود.」 | Written Persian normally marks the head noun before که with the relative ی (همان پادشاهی … که). Without it the line reads slightly clipped. | LOW | `عیسی، پسر خدا، / همان پادشاهی بود که آمد.` |
| bn | N10 | রাজা এসেছেন, এই সংবাদে / পিতরের মনও নেচে উঠল। | 왕이 오셨다는 소식에 / 베드로의 마음도 (기뻐) 뛰었습니다. | Yes. 「মন নেচে উঠল」 is the idiom for eager joy, not fear, so it sets up N11/N124. | none | — | — |
| bn | N124 | পিতর যে রাজার অপেক্ষায় ছিলেন, / তিনি এমন রাজা নন, যিনি মারা যাবেন। | 베드로가 기다리던 왕은 / 죽게 될 그런 왕이 아닙니다. | Yes. The "mortal by nature" drift is gone. It now means "a king who would die", as in Korean. | Tense shift: the first half is past (ছিলেন) and the second is present (নন), inside past narration. Past keeps it smooth. | LOW | `পিতর যে রাজার অপেক্ষায় ছিলেন, / তিনি এমন রাজা ছিলেন না, যিনি মারা যাবেন।` |
| my | N170 | ကတိတော်အတိုင်း ဝိညာဉ်တော် ဆင်းသက်တော်မူသော နေ့တွင် / ကျွန်မတစ်ယောက်ရှေ့၌ တုန်လှုပ်ခဲ့သော ထိုပေတရုသည် ထ၍ ယေရှုကို ဟောပြောပါသည်။ | 약속대로 성령이 내려오신 날, / 여종 하나 앞에서 떨었던 그 베드로가 일어나 예수님을 전했습니다. | Yes. The classifier တစ်ယောက် makes it "a servant girl", not "in front of me". It matches N147 「ကျွန်မတစ်ယောက်က」. | none in the file. The `med-fixes.json` copy has Bengali characters in ကတိတော်, so do not paste from it. | — | — |

## Summary
- **HIGH 0 · MED 0.** Every MED from the group reviews is resolved and none of the fixes introduced a meaning error.
- **LOW 5 (optional):** fr N09c apostrophes ’ · ja Q7 "sown in field" half dropped (screen covers it, no change) · ru N165 wording/length
  · fa N43b relative ی · bn N124 past tense.
