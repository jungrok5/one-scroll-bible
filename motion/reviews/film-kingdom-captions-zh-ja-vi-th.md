# 「kingdom」 caption review — zh-Hans · zh-Hant · ja · vi · th (captions only)

Reviewer: native-speaker evangelical/Reformed Bible-teacher persona, one per language. Report only — no language file edited.
Sources: `motion/films/kingdom/i18n/<code>.json` vs `script.json` (Korean) and `en.json` (reviewed English meaning);
key point from `CAPTIONS-BRIEF.md`. Severity: HIGH = wrong meaning/theology/unreadable · MED = fix before upload · LOW = optional.
Back-translations in the tables are my own literal Korean renderings.

---

## ja (新共同訳, YV 1819)

**Verdict: ship after 1 MED fix.** check-quotes 38/38 ok. Prose is natural, reverent, and closely follows the Korean; Bible
terms match 新共同訳 throughout (神の国 · 天の国 · 御国が来ますように · 炭火 ×5 · 人間をとる漁師 ×2 · 剣/十字架 · 空っぽの手 ×2 ·
罪状書き · 徴税人の頭 · 大祭司の手下 · 湖 · 「主だ」 · 「わたしはあの人を知らない」 · 「あなたがたはわたしを何者だと言うのか」).
Refrain K02/K04/K07/K09 identical (「これが、/ 神の国です。」). Digits ASCII as in the site pack.

Key point lands: 神の国 (Mk 1:15) = 天の国 (Mt 13:31) stated in N07; N09c distinguishes 天の国 from the popular 天国
「死んでから行く天国」 — a natural Japanese way to make exactly the film's point. **メシア (translator flag):** 新共同訳 has
メシア at Mt 16:16 and Acts 2:36, so N121b correctly explains 「メシア」 rather than キリスト — this is the right choice (terminology
follows the quoted Bible). Japanese 55+ church-goers know both words; an optional gloss is listed as LOW.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| Q7 | 天の国はからし種に似ている。/ 人がこれを取って畑に蒔けば、 | 천국은 겨자씨와 같다. / 사람이 이것을 가져다 밭에 뿌리면, | Caption ends on a dangling conditional 「蒔けば、」 (the verse continues into v.32). Viewer is left hanging mid-sentence. | MED | `"text": "天の国はからし種に似ている。"` (keep `hl` からし種; contiguous verbatim, check-quotes still passes) — or keep text and add `"voice": "天の国はからし種に似ている。"` |
| N121b | 「メシア」とは「油を注がれた者」、/ 神が遣わすと約束された、あの王のことです。 | '메시아'란 '기름 부음 받은 자', / 하나님이 보내시겠다고 약속하신 그 왕을 말합니다. | Faithful and correctly tied to 新共同訳. Optional: many Japanese viewers know the title as キリスト; a gloss bridges both without changing the Bible word. | LOW | 「メシア」（キリスト）とは「油を注がれた者」、/ 神が遣わすと約束された、あの王のことです。 |
| Q140 / Q21 | cite 一ペトロ 5:2 · ヨハネの黙示録 21:4 | — | Cite style mixes short (マタイ, 一ペトロ) and full (ヨハネの黙示録, 使徒言行録) names. Both are in the site pack; harmless. | LOW | optional: 黙示録 21:4 · 使徒 1:6 / 1:8 / 2:36 |
| Q1 Q101 Q42 Q43 Q105 Q109 Q14 Q130 Q6 | (no closing 。) | — | Some quotes end with 。, others without. Cosmetic on captions. | LOW | optional: end all quote captions the same way |
| N180 | …王はもう一度捜し出して、帰っておいでと呼んでくださいます。 | …왕은 다시 찾아내어 '돌아오너라' 하고 불러 주십니다. | 「帰っておいで」 is tender (parent to child) — fits the father-heart, slightly informal. Acceptable. | LOW | optional: …王はもう一度捜し出し、「帰って来なさい」と呼んでくださいます。 |

Counts — HIGH 0 · MED 1 · LOW 4.

---

## zh-Hans (和合本 神版, YV 48)

**Verdict: ship after 1 MED fix.** check-quotes 38/38 ok. Faithful, simple, reverent; prose borrows 和合本 wording wherever the
story retells a verse (强逼他作王 · 俯伏在耶稣膝前 · 收刀入鞘 · 刀棒 · 大祭司的仆人 · 巡抚彼拉多 · 牌子 · 税吏长/财主 · 私下议论 ·
讥诮 · 束上一件外衣，跳在海里 · 那一夜并没有打着什么 · 被接升天) — excellent for this audience. God = 神 (same as the quotes and
site pack, which has no 上帝). Refrain identical ×4 (「这，/ 就是神的国。」). 神的国 = Mk 1:15; 天国 = Mt 13:31; 愿你的国降临 =
Mt 6:10 (N100, N30, Q2). 炭火 ×5 (和合本 John 18:18 and 21:9 both 炭火 — the Greek tie survives perfectly). 得人 (Q102 ↔ N172).
刀 (和合本's word for sword) used in every sword line N142 N143 N144 N145 K05 N14b K11 S3 — contrast 刀/十字架 holds. 空着手 ×2.

Key point lands fully — 和合本 itself says 天国 and 神的国, and the prose ties them in N07/N09c/N09d.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| N122 | 这是正确的告白。/ 可是，当耶稣说他必须… | 이것은 올바른 고백이었다. / 그런데 예수님이… | 「告白」 in today's Chinese mainly means a romantic declaration of love; church usage for Peter's confession is 认信. Reads oddly to older believers. | MED | 这是正确的认信。/ 可是，当耶稣说他必须在耶路撒冷受苦、/ 被杀，并且复活的时候， |
| N134 | 耶稣 / 看见那城，就哭了。 | 예수님은 / 그 성을 보고 우셨다. | Drops the Korean 「그런데」 contrast (crowds cheer — but he weeps); first caption line is a lone 「耶稣」. | LOW | 耶稣却 / 看见那城，就哭了。 |
| N101 | 可是，三年来在最近处听这话的人，/ 直到十字架前，都还误会了。 | 그런데 3년 동안 가장 가까운 곳에서 이 말을 들은 사람이, / 십자가 앞까지 모두 여전히 오해했다. | 「在最近处听」 stiff; 「都」 sits oddly with one person. | LOW | 可是，三年来离耶稣最近、听这话的那个人，/ 直到十字架前，还是误会了。 |
| N41 | 可是，起初的人想要像神一样，… | 그런데 처음 사람이 하나님처럼 되려고… | 「起初的人」 is understandable but unusual; 「最初的人」 is the common phrase. | LOW | 可是，最初的人想要像神一样，/ 违背了这位王的话。 |
| K11 | 曾等候用刀建立的国的他，/ 这样高声宣告： | 칼로 세우는 나라를 기다리던 그가, / 이렇게 높이 선포했다 | 「…的国的他」 double 的 is clunky to read on screen. | LOW | 那曾等候用刀建立国的人，/ 这样高声宣告： |
| Q21 | …/ 也不再有悲哀、哭号、疼痛， | — | Caption ends on a trailing 「，」 (verbatim fragment). Cosmetic. | LOW | optional: drop the final 「，」 if check-quotes allows |
| N168 | …而是把那工作重新交给了他。 | …그 일을 다시 맡기셨다 | 「那工作」 is fine; 「那托付」/「那职分」 would sound more biblical. | LOW | optional: 而是把牧养的托付重新交给了他。 |

Counts — HIGH 0 · MED 1 · LOW 6.

---

## zh-Hant (和合本 神版, YV 46)

**Verdict: ship after 1 MED fix.** check-quotes 38/38 ok. Same text as zh-Hans in Traditional characters; conversion is clean
(為 · 裡 · 啟示錄 · 雞 · 眾 · 餵養 echoing Q120 · 「」 quotes). All zh-Hans findings apply identically.

**Translator flags:** (a) prose 什麼 vs 和合本 甚麼 — 什麼 is the Taiwan MoE standard and what the site pack uses (4×, 0× 甚麼); keep.
(b) prose 裡 vs quoted 裏 (Q7 田裏, Q18 你家裏, Q14 樂園裏, Q14a 殿裏, Q117/Q130 那裏) — quotes must stay verbatim and prose should
use Taiwan-standard 裡 (site pack uses 裡 15×; 裏 only inside its own verbatim quotes, 3×). The adjacent N33 家裡 / Q18 家裏 pair
is the only place a viewer could notice; it is the same convention as the site — keep.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| N122 | 這是正確的告白。/ … | 이것은 올바른 고백이었다 | Same as zh-Hans (告白 = romantic confession). Taiwan churches say 認信. | MED | 這是正確的認信。/ 可是，當耶穌說他必須在耶路撒冷受苦、/ 被殺，並且復活的時候， |
| N134 | 耶穌 / 看見那城，就哭了。 | 예수님은 / 그 성을 보고 우셨다 | Same as zh-Hans. | LOW | 耶穌卻 / 看見那城，就哭了。 |
| N101 | 可是，三年來在最近處聽這話的人，/ 直到十字架前，都還誤會了。 | (zh-Hans 동일) | Same as zh-Hans. | LOW | 可是，三年來離耶穌最近、聽這話的那個人，/ 直到十字架前，還是誤會了。 |
| N41 | 可是，起初的人想要像神一樣，… | (동일) | Same as zh-Hans. | LOW | 可是，最初的人想要像神一樣，/ 違背了這位王的話。 |
| K11 | 曾等候用刀建立的國的他，/ 這樣高聲宣告： | (동일) | Same as zh-Hans. | LOW | 那曾等候用刀建立國的人，/ 這樣高聲宣告： |
| N11 | 那時羅馬軍隊佔據著這片土地，… | (동일) | Taiwan MoE standard form is 占 (佔 is a common variant; the site pack uses 占). | LOW | 那時羅馬軍隊占據著這片土地，/ 許多人所等候的，/ 是一位能趕走羅馬的王。 |
| Q21 | …哭號、疼痛， | — | Trailing 「，」. | LOW | optional, as zh-Hans |

Counts — HIGH 0 · MED 1 · LOW 6.

---

## vi (Kinh Thánh Truyền Thống 1925, YV 193)

**Verdict: ship as is (LOW items optional).** check-quotes 38/38 ok. Prose is faithful, calm and reverent, and repeatedly reuses
the 1925 wording when retelling a verse (chèo ra chỗ sâu · sấp mình xuống ngang đầu gối · bà gia … chỗi dậy · dỡ mái nhà, dòng
một người bại xuống · bánh mạch nha · làm đầu … thâu thuế · lằm bằm · đem Ngài riêng ra mà can gián · tra gươm vào vỏ · quan tổng
đốc Phi-lát · Vua dân Giu-đa · tắt hơi · nơi chí thánh · lấy áo quấn mình rồi nhảy xuống nước). Key terms: nước Đức Chúa Trời
(Mk 1:15) everywhere; Nước thiên đàng (Mt 13:31) in N07; refrain identical ×4 (「Đây / chính là nước Đức Chúa Trời.」); “Nước Cha
được đến” = Mt 6:10 in N100 · N30 · Q2; lửa than ×5 (1925 has lửa than at John 18:18 and 21:9 — tie intact); đánh lưới người
(Q102 ↔ N172); gươm vs thập tự giá; đôi tay trắng ×2 (the Vietnamese idiom “tay trắng” = having nothing — an ideal fit).
Key point lands fully.

**Translator flags.** (a) Prose “Chúa Giê-xu” vs Bible “Jêsus”: the site pack uses “Chúa Giê-xu” 44× in prose (Jêsus only inside
its verbatim quotes) — same convention, keep. (b) Prose without the 1925 hyphens matches the site pack (“thập tự giá”, unhyphenated)
— keep. (c) “Bài Cầu Nguyện Chung” (N100, N30): the site pack never names the Lord's Prayer, so there is nothing to mismatch. It is
the established Vietnamese Protestant name (Catholics say “Kinh Lạy Cha”, which would be the wrong register here) — keep; an optional
gloss for viewers who don't know church terms is listed as LOW.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| N121b | “Christ” nghĩa là “Đấng chịu xức dầu”, / là Vua mà Đức Chúa Trời đã hứa sẽ sai đến. | 'Christ'는 '기름 부음 받은 분'이라는 뜻, / 하나님이 보내시겠다고 약속하신 왕입니다. | The quoted verses (Q105, Q150) say “Đấng Christ”; a bare “Christ” is unusual in Vietnamese prose. Use the Bible's own word. | LOW | “Đấng Christ” nghĩa là “Đấng chịu xức dầu”, / là Vua mà Đức Chúa Trời đã hứa sẽ sai đến. |
| N134 | Chúa Giê-xu, / nhìn thành mà khóc. | 예수님은, / 성을 보며 우셨다. | Korean 「그런데」 contrast (crowd cheers — he weeps) is lost. | LOW | Nhưng Chúa Giê-xu / nhìn thành mà khóc. |
| N100 / N30 | …trong Bài Cầu Nguyện Chung… | …주기도문에서… | Correct Protestant term; optional gloss for viewers less familiar with church words. | LOW | optional (N100): Đó chính là nước mà chúng ta luôn cầu xin trong Bài Cầu Nguyện Chung Chúa dạy: / “Nước Cha được đến.” |
| Q10 Q14 Q115 Q140 | ai chẳng… · hôm nay… · rồi đi ra… · hãy chăn… | — | Verbatim fragments start lowercase (mid-verse). Cosmetic; Q115 starting on “rồi” reads as a continuation of Q114, fine. | LOW | none needed |

Counts — HIGH 0 · MED 0 · LOW 4.

---

## th (ฉบับมาตรฐาน THSV 2011, YV 174)

**Verdict: ship after 2 MED fixes.** check-quotes 38/38 ok. Prose is faithful and natural, with correct royal register for Jesus
(ตรัส · เสด็จ · ทรง · ทอดพระเนตร · ทรงกันแสง · สิ้นพระชนม์ · พระโลหิต). Inline verses checked against THSV by fetch-verse: N120
「แล้วพวกท่านว่าเราเป็นใคร?」 = Mt 16:15 ✓ · N147 「คนนั้นข้าไม่รู้จัก」 = Lk 22:57 ✓ · N164 「เป็นองค์พระผู้เป็นเจ้า」 + หยิบเสื้อมาสวม
… กระโดดลงทะเล = Jn 21:7 ✓ · N172 = Lk 5:10 ผู้จับคน ✓. Key terms: แผ่นดินของพระเจ้า (Mk 1:15) everywhere; แผ่นดินสวรรค์ (Mt 13:31)
in N07; refrain identical ×4 (「นี่แหละ / คือแผ่นดินของพระเจ้า」); 「ขอให้แผ่นดินของพระองค์มาตั้งอยู่」 = Mt 6:10 in N100 · N30 · Q2, and
N29d echoes 「มาตั้งอยู่」 — lovely; ดาบ in every sword line; มือเปล่า ×2; Acts 1:6 ราชอาณาจักร echoed in N15d (Israel's political
kingdom — the contrast helps). Digits ASCII as in the site pack.

**Translator flags.** (a) **Jn 18:36 ราชอำนาจ** — THSV renders βασιλεία here as "royal authority/reign", not แผ่นดิน. Theologically this
is not a loss: it says exactly what N09d defines (where God *reigns* as King). The quote must stay verbatim; the tie to "kingdom" is
carried by N14b, which can name both ideas (optional LOW below). (b) **กางเขน vs ไม้กางเขน** — the site pack uses กางเขน 12× and
ไม้กางเขน 0×, and the film's own quote (Q150 「ตรึงไว้บนกางเขน」) uses กางเขน. Rule 4 → pick **กางเขน** (MED below). (c) **N146** — THSV
Jn 18:18 reads 「เอาถ่านมาก่อไฟ … ยืนผิงไฟกัน เปโตรก็ยืนผิงไฟอยู่กับเขาด้วย」 (no ถ่านติดไฟ), so the film's tie rests on carrying Jn 21:9's
「ถ่านติดไฟ」 into N146 — keep the word, but 「ยืนผิงถ่านติดไฟ」 is stiff; use the Bible's own verb 「ยืนผิงไฟ」 + 「ข้างถ่านติดไฟ」 (MED).

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| N146 | เปโตรตามไปห่างๆ / แล้วยืนผิงถ่านติดไฟอยู่ในลานบ้านของมหาปุโรหิต | 베드로는 멀찍이 따라가 / 대제사장 집 뜰에서 불붙은 숯을 쬐며 서 있었다 | 「ยืนผิงถ่านติดไฟ」 is stiff (verb + compound noun jammed). Key charcoal-fire line — must read naturally and keep 「ถ่านติดไฟ」. | MED | เปโตรตามไปห่างๆ / แล้วยืนผิงไฟอยู่ข้างถ่านติดไฟ ในลานบ้านของมหาปุโรหิต |
| N101 N23c N151 N24c N27 K12 S3 | …ไม้กางเขน… (7 lines) | 십자가 | Prose ไม้กางเขน vs the quoted Bible (Q150) and site pack กางเขน. Same meaning, but one word should be used throughout (rule 4). | MED | replace ไม้กางเขน → กางเขน in all 7: N101 「…ก็ยังเข้าใจผิดไปจนถึงกางเขน」 · N23c 「…/ ถูกตรึงบนกางเขน」 · N151 「ป้ายเหนือกางเขน / เขียนว่า “กษัตริย์ของชนชาติยิว”」 · N24c 「…/ ที่นั่นมีกางเขนตั้งอยู่」 · N27 「ในวันที่สามหลังจากสิ้นพระชนม์บนกางเขน กษัตริย์องค์นั้น / …」 · K12 「ผู้ที่ถูกตรึงบนกางเขน / คือกษัตริย์องค์นั้นเอง」 · S3 「กษัตริย์ทรงเปิดแผ่นดินนั้น / ไม่ใช่ด้วยดาบ แต่ด้วยกางเขน」 |
| N14b | ดาบที่เปโตรชักออกมาเมื่อไม่กี่ชั่วโมงก่อน / ไม่มีวันสร้างแผ่นดินนี้ได้ | 몇 시간 전 베드로가 뽑은 칼은 / 결코 이 나라를 세울 수 없었다 | After Q5's 「ราชอำนาจ」, an optional bridge that names both "kingdom" and "reign" makes the tie explicit. | LOW | ดาบที่เปโตรชักออกมาเมื่อไม่กี่ชั่วโมงก่อน / ไม่มีวันสร้างแผ่นดินที่พระองค์ทรงครอบครองนี้ได้ |
| N134 | พระเยซู / ทอดพระเนตรเมืองนั้นแล้วทรงกันแสง | 예수님은 / 그 성을 보시고 우셨다 | Korean 「그런데」 contrast (crowd cheers — he weeps) lost. | LOW | แต่พระเยซู / ทอดพระเนตรเมืองนั้นแล้วทรงกันแสง |

Counts — HIGH 0 · MED 2 · LOW 2.

---

## Summary

| lang | check-quotes | HIGH | MED | LOW | MED ids |
|---|---|---|---|---|---|
| ja | 38/38 | 0 | 1 | 4 | Q7 |
| zh-Hans | 38/38 | 0 | 1 | 6 | N122 |
| zh-Hant | 38/38 | 0 | 1 | 6 | N122 |
| vi | 38/38 | 0 | 0 | 4 | — |
| th | 38/38 | 0 | 2 | 2 | N146 · ไม้กางเขน→กางเขน (N101 N23c N151 N24c N27 K12 S3) |

Cross-language note: N134 drops the Korean 「그런데」 contrast in zh/vi/th (LOW everywhere) — the English master has the same
flattening ("Jesus, / looking at the city, wept."), so it is a source-side choice, not a translation error.
