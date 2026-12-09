# 「빈손」 (kingdom theme song): native review of zh-Hans, zh-Hant, ja, vi, th

Reviewer: one native-speaking evangelical/Reformed Bible teacher and lyricist per language. This is a report only. No language file was edited.
Sources:
- `motion/films/kingdom/sound/theme/lyrics.json` (line ids, `echo`)
- `i18n/ko.json` and `i18n/en.json` (the reviewed English meaning)
- `i18n/<code>.json`
- the translator's `backtr-<code>.md`
- timings in `mv-lyrics.json`
- `motion/films/song/sheet.mjs` (how the `text` values are put together)
- the title rule in `briefs/translate.md`: titles must be **90 characters or fewer**

Audience: Christians aged 55+ who don't know the Bible well. They read these lines as captions under a Korean song.

**Verse check.** I fetched every echo verse with `fetch-verse.mjs` on 2026-12-10. The editions come from each site pack's `yv`:

| Language | Edition | yv |
|---|---|---|
| zh-Hans | 和合本 | 48 |
| zh-Hant | 和合本 | 46 |
| ja | 新共同訳 | 1819 |
| vi | Truyền Thống | 193 |
| th | THSV | 174 |

I fetched: Lk 5:3, 5, 6, 8, 11 · Lk 22:32, 33, 34, 55, 57, 61, 62 · Jn 21:9, 12, 15–17 · Mk 1:15 · Mt 25:34. For vi/th/zh I also fetched Lk 18:13, Jn 18:36–37, Rev 19:16 and Rev 1:9.

**Caption time.** Most lines are on screen for 2.5–3.5 s. Exceptions:
- L18 has only **2.76 s**, the shortest window for any long line.
- L07, L08, L20 and L25 get 4.8–6.2 s.

**Theology.** All five languages carry the story without drift:
- Peter's own pledge, then his denial three times by the fire.
- Jesus turns and looks at him; Peter weeps.
- Jesus had already prayed for him (Lk 22:32, before the denial).
- The charcoal fire and the breakfast, then "Do you love me?" asked three times.
- At the end, the King calls an empty-handed sinner who brings nothing.

There are no additions that change meaning. I found no HIGH issue.

**Totals: HIGH 0 · MED 6 · LOW 14.**

| lang | HIGH | MED | LOW | HIGH/MED ids |
|---|---|---|---|---|
| zh-Hans | 0 | 1 | 3 | L27 |
| zh-Hant | 0 | 1 | 2 | L27 |
| ja | 0 | 2 | 3 | L07, L18 |
| vi | 0 | 1 | 4 | title_short |
| th | 0 | 1 | 2 | L15+L17 (one fix) |

---

## zh-Hans (和合本, yv 48)

**Verdict: upload after one MED fix (L27).** The echo wording is excellent and follows 和合本 almost word for word:
- 整夜劳力 · 依从你的话…下网
- 俯伏 · 我是个罪人
- 撇下所有的 · 跟从
- 同你受死也甘心 · 鸡还没有叫…三次 · 我不认得他
- 转过身来看 · 出去痛哭 · 为你祈求
- 炭火 · 早饭 · 你爱我吗

Flagged items:
- **L06 俯伏:** endorsed. Lk 5:8 has 俯伏在耶稣膝前, and 俯伏 is truer to the Bible than "kneel".
- **L22 他 added:** endorsed. A Chinese line needs a subject here, and without one 备好早饭 would read as "I prepared breakfast".
- **L27:** see the table.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| L27 | 蒙那国的王呼召 | 그 나라의 왕의 부르심을 입었다 | 那国 does not read naturally. A bare 那 + 国 sounds like "that country (a foreign nation)", so a reader may picture an earthly king. 国 alone is the 和合本 word, but 那国 is not a natural phrase. 神国 ties straight back to the film title 《神的国》, which is what Korean 「그 나라」 refers to. | MED | 蒙神国的王呼召 (to keep the "that" nuance instead: 蒙那国度的王呼召; 国度 is 和合本 at Rev 1:9 and Dan 7:14) |
| L15–L17 | 鸡还没有叫，我却三次 / 坐在火边烤火， / 说"我不认得他" | 닭이 아직 울기 전에 나는 도리어 세 번이나 / 불가에 앉아 불을 쬐며 / "나는 그를 모른다" 했다 | The sentence is split the way the Korean is. For a moment 三次 can attach to 坐在火边烤火 ("sat by the fire three times"), but the sense settles at L17. | LOW | keep |
| intro | …「一卷读懂圣经」新影片… | | The channel name sits in 「」 while titles use 《》 and lyrics use " ". It is acceptable, because the site pack also uses 「」 for terms. | LOW | optional: "一卷读懂圣经" |
| L07 | 承认说："我是个罪人！" | 고백하기를 "나는 죄인입니다!" | 承认 is plain. 认罪 would be churchier, but it repeats 罪 right before 罪人. | LOW | keep |

The text values are fine:
- Book names 路加福音 and 约翰福音, ranges written with 、.
- 用和合本阅读.
- Titles are 23, 31 and 27–35 characters, all within 90.
- ASCII digits match the site pack.

## zh-Hant (和合本, yv 46)

**Verdict: upload after the same MED fix (L27).** The meaning is identical to zh-Hans.

The glyphs follow Taiwan standard: 著 (撐著/生著), 裡 (那裡/聖經裡), 為, 卻, 濕, 雞, 麼. A scan found none of 着/裏/爲/啓/衆/麽/喫/鷄. The 和合本 text on yv 46 prints 着/裏, but these lyrics are not verbatim quotes, so Taiwan glyphs are right. 「」 quotation marks are correct for Taiwan.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| L27 | 蒙那國的王呼召 | 그 나라의 왕의 부르심을 입었다 | Same problem as zh-Hans: 那國 is not a natural phrase and suggests a foreign country. | MED | 蒙神國的王呼召 (alternative: 蒙那國度的王呼召) |
| L15–L17 | 雞還沒有叫，我卻三次 / … | | Same as zh-Hans. | LOW | keep |
| L07 | 承認說：「我是個罪人！」 | | Same as zh-Hans. | LOW | keep |

## ja (新共同訳, yv 1819)

**Verdict: upload after two MED fixes (L07, L18).** The echo lines follow 新共同訳 closely:
- 夜通し苦労した · お言葉ですから · 網を降ろした · ひれ伏して
- 腰を下ろして · すべてを捨てて · 従っていきます
- 死んでもよい · 鶏が鳴く前に · あの人を知らない
- 振り向いて…見つめられた · 外に出て、激しく泣いた
- 炭火がおこしてある · 朝の食事 · わたしを愛しているか

舟, ペトロ and イエス (without 様) all follow the site pack.

Flagged items:
- **Plain vs です/ます:** endorsed. The narrative verses use plain past with honorifics for Jesus (乗られた・おられた・呼ばれた). The lines that speak to the listener (L08, L09) and the decisions (L13, L25) use です/ます. Japanese worship lyrics often mix like this, and here it marks "story" against "address/decision". The Korean keeps one register (해요체 -죠/-요) throughout, so a little warmth is lost in the verses, but that is acceptable.
- **L18 length:** this is a real problem. See the table.
- **L07 shortened quote:** see the table.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| L07 | 「わたしは罪深い者です」と 告白した | "나는 죄 많은 자입니다" 하고 고백했다 | The line is inside 「」, so it reads as a quotation, yet it is not verbatim. 新共同訳 Lk 5:8 reads わたしは罪深い者なのです. Length was the reason for shortening, but it doesn't apply: L07 has the longest window in the song (6.2 s). Compare L14 and L17, which quote exact fragments. | MED | 「わたしは罪深い者なのです」と 告白した |
| L18 | 振り向いて わたしを見つめられた そのまなざしに | 돌아보시며 나를 바라보신 그 눈빛에 | 24 characters in 2.76 s is about 8.7 characters per second, roughly double the Japanese subtitle norm (about 4/s) and double every other line here. 55+ readers will lose it. わたしを is implied by the story. | MED | 振り向いて見つめられた そのまなざしに |
| L11 | あの方が 腰を下ろしておられた | 그분이 앉아 계셨다 | The chorus mixes ですか/ませんか, plain おられた and ます. Natural enough in lyrics. | LOW | keep (optional: 腰を下ろしておられました) |
| L27 | その国の王が 呼んでくださった | 그 나라의 왕이 불러 주셨다 | その国 can read as "that country", the same as Korean 「그 나라」. It is grammatical and deliberately understated, but 神の国 would make the King unmistakable for readers new to the Bible. | LOW | optional: 神の国の王が 呼んでくださった |
| L26 | 手の空っぽな この罪人を | 손이 텅 빈 이 죄인을 | Slightly stiff, but it keeps the 空っぽの手 motif. 罪人 will be read つみびと in context. | LOW | keep |

The text values are fine:
- ルカによる福音書 and ヨハネによる福音書 are 新共同訳's own book names.
- 新共同訳で読む.
- Titles are 22, 30 and 35–42 characters, within 90.
- ASCII digits are normal in Japanese.
- In the blurb, 見捨てられませんでした can be read as honorific or as "could not abandon". Both readings are true, so leave it.

## vi (Truyền Thống, yv 193)

**Verdict: upload after one MED fix (title_short length).** The lyrics are faithful, and the echo lines are verbatim or near-verbatim 1925 wording:
- theo lời … mà thả lưới · sấp mình xuống · tôi là người có tội · bỏ hết thảy
- khi gà chưa gáy … ba lần · chối không biết · xây mặt lại · đi ra ngoài, khóc lóc thảm thiết
- cầu nguyện cho · lửa than · Ngươi yêu ta chăng?

Flagged items:
- **"bạn" for 55+ viewers:** acceptable. The site pack uses bạn 16 times, and it is the normal way Vietnamese Christian media address a general audience. There is a better option, though: drop the pronoun (LOW below).
- **L22 "bữa sáng":** endorsed. The 1925 Bible has no noun for breakfast here (Jn 21:12 says "Hãy lại mà ăn"), and bữa sáng is the plain word.
- **Blurb "Chúa Giê-xu":** endorsed. Site prose uses Chúa Giê-xu 44 times, and the 「그리스도」 caption review set the same rule: quotes keep Jêsus, prose uses Giê-xu.
- **title_loop dropping "Lời bài hát":** see the table.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| title_short | {hook} \| Đôi Tay Trống Không – Nhạc chủ đề "Nước Đức Chúa Trời" | {hook} \| 텅 빈 두 손 – 「하나님 나라」 주제곡 | With the real hooks the titles are **92 (L08) and 94 (L20)** characters, over the 90 limit in briefs/translate.md. L25 gives 89. | MED | {hook} \| Đôi Tay Trống Không – OST "Nước Đức Chúa Trời"  (84 / 86 / 81 characters) |
| title_loop | Đôi Tay Trống Không – Nghe lặp 1 giờ \| Nhạc chủ đề "Nước Đức Chúa Trời" (OST) | 텅 빈 두 손 – 1시간 반복 듣기 \| 「하나님 나라」 주제곡(OST) | Dropping "Lời bài hát" fixed the length, but "lời bài hát" is one of the most-searched add-on words for Vietnamese songs. "(OST)" repeats "Nhạc chủ đề" anyway. | LOW | Đôi Tay Trống Không – Nghe lặp 1 giờ \| Nhạc chủ đề "Nước Đức Chúa Trời" · Lời bài hát  (85 characters) |
| L08 | Hôm nay, tay bạn lại trống không ư? | 오늘, 당신의 손은 또 비어 있나요? | "bạn" is fine (see above). Leaving the pronoun out keeps the Korean ambiguity (me or you), avoids a peer-level tone with older viewers, and repeats the song title word for word. | LOW | optional: Hôm nay, đôi tay lại trống không ư? |
| L26 | Người có tội tay trống không này | 빈손인 이 죄 있는 사람이 | The run of words "có tội tay trống không" parses a little awkwardly. | LOW | optional: Người có tội với đôi tay trống không |
| intro | …phim mới của Kinh Thánh trong một cái nhìn. | …「한눈에 보는 성경」의 새 영상 | The channel name is not marked, so it reads as "a new film of the Bible at a glance". | LOW | …phim mới của kênh "Kinh Thánh trong một cái nhìn". |

The other text values are fine:
- Lu-ca and Giăng are the 1925 book names.
- "Đọc trong bản Truyền Thống" matches the site pack's version label.
- title_single is 74 characters.

## th (THSV ฉบับมาตรฐาน, yv 174)

**Verdict: upload after one MED fix (L15 + L17, one change across two lines).** The echo lines are THSV verbatim:
- ทอดอวนมาตลอดทั้งคืน · หย่อนอวนลงตามคำของ · ทรุดตัวลง · ข้าพเจ้าเป็นคนบาป
- สละทิ้งทุกสิ่งทุกอย่าง · ตามพระองค์ไป · ก่อนไก่ขัน · ปฏิเสธว่าไม่รู้จัก
- ทรงเหลียว(มา)ดู · ออกไปข้างนอกร้องไห้ด้วยความทุกข์ใจ · อธิษฐานเผื่อ
- ถ่านติดไฟอยู่ · ท่านรักเราหรือ?

Flagged items:
- **Singer "ฉัน" vs ข้าพเจ้า:** endorsed. ฉัน is normal in Thai worship lyrics that speak of Jesus in the third person, and ข้าพเจ้า would sound stiff. Keeping ข้าพเจ้า only inside the L07 quote is correct.
- **Royal verbs:** these are complete and consistent: เสด็จ, ประทับ, ทรงเหลียว, ทรงอธิษฐาน, ทรงจัด and ทรงเรียก for Jesus, ทูล and เข้าเฝ้า for Peter towards him. เข้าเฝ้า in L25 also sets up the King in L27.
- **King = พระมหากษัตริย์:** this is THSV wording (Mt 25:34), so it is acceptable. THSV calls Jesus himself กษัตริย์ (Jn 18:37; Rev 19:16 กษัตริย์เหนือกษัตริย์ทั้งหลาย). See the L27 row for that shorter option.
- **L27 length:** 38 graphemes in 3.4 s is about 11 per second, readable on two lines. See the table.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| L15 (+L17) | แต่ก่อนไก่ขัน ฉันกลับถึงสามครั้ง / นั่งผิงไฟให้อุ่นกาย / ปฏิเสธว่าไม่รู้จักพระองค์ | 그러나 닭이 울기 전 나는 도리어 세 번이나 / 불을 쬐어 몸을 녹이며 / 그분을 모른다고 부인했다 | In the caption "ฉันกลับถึงสามครั้ง", กลับ is followed by the verb ถึง, so it parses first as **กลับถึง, "I got back (arrived) three times"**. The real verb only comes two captions later. Moving ปฏิเสธ into L15 makes each caption stand on its own and keeps the 22:34 wording (ปฏิเสธ…ถึงสามครั้ง). L17 then avoids repeating ปฏิเสธ. | MED | L15: แต่ก่อนไก่ขัน ฉันกลับปฏิเสธถึงสามครั้ง · L17: บอกว่าไม่รู้จักพระองค์ |
| L27 | ได้รับการทรงเรียกจากพระมหากษัตริย์แห่งแผ่นดินนั้น | 그 나라의 (대)왕께 부르심을 받았다 | This is the longest Thai line. It is readable, but tight for 55+ readers. กษัตริย์ is THSV's word for Jesus as King (Jn 18:37, Rev 19:16), saves 4 graphemes, and does not call up the Thai monarch's civil title. | LOW | optional: ได้รับการทรงเรียกจากกษัตริย์แห่งแผ่นดินนั้น |
| intro | …วิดีโอใหม่จากพระคัมภีร์ในพริบตา | …「한눈에 보는 성경」의 새 영상 | The channel name is not marked, so it reads as "a new video from the Bible in a blink". | LOW | …วิดีโอใหม่จากช่อง "พระคัมภีร์ในพริบตา" |

The other text values are fine:
- ลูกา and ยอห์น are THSV book names.
- "พระคริสตธรรมคัมภีร์ ฉบับมาตรฐาน" is the edition's official name.
- Arabic digits match the site pack.
- Titles are 59, 75 and 73–81 characters, within 90.
