# 「kingdom」 captions native review — tl · sw · km · mn · my

Reviewer: native evangelical/Reformed Bible teacher per language (report only, no language file edited).
Inputs: `motion/films/kingdom/i18n/<code>.json`, `script.json` (Korean source), `en.json`, `backtr-<code>.md`, `CAPTIONS-BRIEF.md`.
check-quotes: 38/38 ok for all five (run by the main session; not re-run). Inline-quoted narration (N120 Mt 16:15, N147 Lk 22:57,
N164 Jn 21:7, N172 Lk 5:10, N141 ≈ Lk 22:34) and the key-term verses (Mk 1:15, Mt 6:10, Jn 18:18, Jn 21:9) re-fetched with
`fetch-verse.mjs` for each edition.

## Completeness (all five)
- Every narration line in script.json (kind narr, voice not null — 119 lines), T1 and all 38 quotes are present in each file. Missing: none.
- Each `backtr-<code>.md` covers all 119 narration lines + T1. Missing: none.
- Each file also carries the six unread (voice: null) narr lines N136 N152 N25e N25g N163b N167 — en.json has them too; harmless
  (they are never captioned), no action needed.
- `_scope: "captions"` set in all five; `_yv` matches the site pack (tl 399 MBB · sw 1818 SRUV · km 85 គខប · mn 369 АБ2004 · my 386 Judson).

---

## tl (Tagalog, MBB) — verdict: PASS (0 HIGH · 0 MED · 5 LOW)

Key point: MBB renders Mk 1:15 verbally ("Malapit nang maghari ang Diyos") and Mt 6:10 as "Nawa'y maghari ka sa amin". The translator
uses the MBB noun "kaharian ng Diyos" (Mk 10:14, Mt 13:31 "kaharian ng langit", Jn 18:36 "kaharian ko") in prose and bridges it with
N09d "kung saan naghahari ang Diyos", while N40/N43 quote the Mk 1:15 phrase verbatim. This is the most faithful solution available —
the viewer hears the same root (hari / maghari / kaharian) in verse and narration. Refrain K02/K04/K07/K09 identical ("Ito / ang kaharian
ng Diyos."). "Your kingdom come" (N100, N30, Q2) = "Nawa'y maghari ka sa amin" each time. Charcoal fire = "baga" (Jn 21:9) in N146,
Q117, N165, N174 (MBB Jn 18:18 says "apoy", so the Jn 21:9 word is correctly used throughout). Sword = "tabak" (N143 N144 K05 N14b S3
K11); empty hands = "walang laman ang mga kamay" (N21, N25c). Inline quotes N120, N147, N164, N172 are verbatim MBB. Back-translation
of every narration line matches the Korean; no theological drift.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| Q114 | Lumingon ang Panginoon at tumingin kay Pedro, | 주께서 돌이켜 베드로를 보시니, | caption ends on a trailing comma (verse continues) | LOW | `Lumingon ang Panginoon at tumingin kay Pedro.` if check-quotes tolerates the final mark; else leave |
| Q10 Q41 Q14 Q140 Q150 | start lowercase (`ang sinumang…`, `nakakakita…`, `isasama kita…`, `alagaan…`, `itong si Jesus…`) | — | mid-verse fragments begin lowercase on screen | LOW | capitalise the first letter if check-quotes is case-insensitive |
| N145 | …hinipo at pinagaling ang tainga, at saka siya dinala. | …귀를 만져 고치셨고, 그리고 그가 끌려갔다. | "siya" could be read as Peter | LOW | `…hinipo at pinagaling ang tainga, at saka dinala si Jesus.` |
| N12 | Nang araw na limang tinapay at dalawang isda | 떡 다섯 개와 물고기 두 마리가 | "barley" (보리) dropped | LOW | `Nang araw na limang tinapay na sebada at dalawang isda` |
| N30 | “Diyos, maghari po kayo / sa buong sanlibutan at sa aking buhay.” | "하나님, 다스려 주십시오 / 온 세상과 제 삶을." | prayer uses "po kayo", Q2/N100 use "ka" — fine as reverent paraphrase; note only | LOW | none required |

## sw (Swahili, SRUV) — verdict: PASS (0 HIGH · 0 MED · 6 LOW)

Key point: SRUV Mk 1:15 "ufalme wa Mungu umekaribia" — the noun matches the narration exactly (N09, N09d, N40, N43, S1, T1 "Ufalme wa
Mungu"). Refrain K02/K04/K07/K09 identical ("Huu / ndio ufalme wa Mungu."). "Ufalme wako uje" in N100, N30, Q2 (SRUV prints it at the
end of Mt 6:9, so Q2 is cited "Mathayo 6:9-10" with usfm MAT.6.9-10 — confirmed by fetch: 6:10 alone begins "Mapenzi yako"). Charcoal
fire = "moto wa makaa" — SRUV uses this very phrase in BOTH Jn 18:18 and Jn 21:9, so N146 → Q117 → N165 → N174 tie perfectly (best of
the five). Sword "upanga", cross "msalaba", empty hands "mikono mitupu" consistent. Inline quotes N120 ("Nanyi mwaninena mimi kuwa ni
nani?"), N147 ("Simjui."), N164 ("Ndiye Bwana"), N172 (Lk 5:10) verbatim SRUV. N29e "mmojawapo wa walio wadogo" echoes Q20. Back-
translation matches the Korean line by line; register reverent and simple.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| N01 | Yesu alisema nini / kuliko kitu kingine chochote? | 예수님은 무엇을 말씀하셨을까 / 다른 어떤 것보다? | understandable but stiff as the opening hook | LOW | `Ni jambo gani Yesu alilolisema / mara nyingi kuliko yote?` |
| N24 | Shtaka walilolibandika juu yake / kwa kweli lilikuwa kweli. | 그들이 붙인 죄목은 / 참으로 참이었다. | "kwa kweli … kweli" reads as a stutter | LOW | `Shtaka walilolibandika juu yake / kumbe lilikuwa kweli.` |
| N14 | …Pilato, mtawala. | …통치자 빌라도 | SRUV calls Pilate "liwali" (Mt 27:2) | LOW | `Kulipopambazuka, Yesu / alisimama mbele ya Pilato, liwali.` |
| N11 | kile ambacho watu wengi walikingojea / kilikuwa mfalme… | 많은 사람이 기다린 것은 / 왕이었다 | ki-class for a person, slightly awkward | LOW | `watu wengi walimngojea / mfalme atakayewafukuza Warumi.` |
| Q19b Q140 Q7 Q21 | end on `,` / `;` | — | caption ends on a trailing comma/semicolon (verse continues) | LOW | drop the trailing mark if check-quotes allows |
| Q14 Q132 Q140 Q10 Q41 | start lowercase | — | mid-verse fragment starts lowercase | LOW | capitalise first letter if check-quotes allows |

## km (Khmer, គខប) — verdict: PASS (0 HIGH · 0 MED · 6 LOW)

Key point: Mk 1:15 "ព្រះរាជ្យរបស់ព្រះជាម្ចាស់" is used for T1, N09, N09d, N40/N43 (quoted "…មកជិតបង្កើយ"), S1 and the refrain
K02/K04/K07/K09 — identical all four times ("នេះហើយ / ជាព្រះរាជ្យរបស់ព្រះជាម្ចាស់។"). N07 "ព្រះរាជ្យនៃស្ថានបរមសុខ" = Mt 13:31 wording.
"Your kingdom come" = "សូមឲ្យព្រះរាជ្យព្រះអង្គបានមកដល់" in N100, N30, Q2. Royal register for Jesus (យាង, មានព្រះបន្ទូល, សុគត, ព្រះជន្ម)
is correct and consistent; earthly/expected king = ស្ដេច (N11, N119, N124, N151 = the Bible's "ស្ដេចជនជាតិយូដា"), Jesus as King =
ព្រះមហាក្សត្រ — a good, natural distinction. Peter's sword-kingdom = រាជ្យ (as Jn 18:36 "រាជ្យរបស់ខ្ញុំ"), consistent in N144 K05 N14b K11.
Charcoal fire = "រងើកភ្លើង" (Jn 21:9) in N146, Q117, N165, N174. This edition's Mt 13:31 has "a very tiny kind of seed" (no "mustard"),
and N131/S4 follow it ("គ្រាប់ពូជដ៏ល្អិត") — correct per the terminology rule. Inline quotes N120, N147, N164, N172 verbatim; N141
follows Lk 22:34 ("នៅយប់នោះ មុនមាន់រងាវ…"). Back-translation faithful throughout. Digits Latin, as in the site pack.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| N22e | លោះ / គឺបង់ថ្លៃជំនួសមនុស្សជាច្រើន… | 대속: 많은 사람을 대신해 값을 치르는 것… | correct to the Korean ("many"), but this edition's Mk 10:45 just above says "មនុស្សទាំងអស់" (all people); viewers see two words. Note only — do not change the verse | LOW | none required (optionally `លោះ / គឺបង់ថ្លៃជំនួសមនុស្ស ដើម្បីសងបាបរបស់ពួកគេ។`) |
| N41 | មនុស្សដំបូងចង់បានដូចព្រះជាម្ចាស់ | 첫 사람은 하나님처럼 '얻고' 싶어 | "ចង់បានដូច" is colloquial ("want to have like") | LOW | `ប៉ុន្តែ មនុស្សដំបូងចង់ក្លាយដូចព្រះជាម្ចាស់ / ក៏បានប្រឆាំងនឹងព្រះបន្ទូលរបស់ព្រះមហាក្សត្រ។` |
| N42 | ពិភពលោកក៏មានជំងឺ។ / ជំងឺ និងសេចក្ដីស្លាប់… | 세상에 병이 생겼다. / 병과 죽음… | "ជំងឺ" twice in a row; Korean is "세상이 아파졌다" | LOW | `តាំងពីថ្ងៃនោះមក ពិភពលោកក៏ឈឺចាប់។ / ជំងឺ និងសេចក្ដីស្លាប់ ការស្អប់ និងទឹកភ្នែក។` |
| N151 | នៅលើឈើឆ្កាង មានសរសេរថា | 십자가 위에 쓰여 있기를 | the sign (죄패) itself dropped; N24 then refers back to it | LOW | `នៅលើផ្លាកពីលើឈើឆ្កាង មានសរសេរថា / «ស្ដេចជនជាតិយូដា»។` |
| N12 | នំប៉័ងប្រាំដុំ | 빵 다섯 덩이 | "barley" dropped | LOW | `នំប៉័ងធ្វើពីស្រូវបាឡេប្រាំដុំ` (or leave) |
| N45 | អ្នកពិការម្នាក់ | 장애인 한 사람 | generic "disabled"; Mk 2:3 is a paralytic | LOW | `អ្នកស្លាប់ដៃស្លាប់ជើងម្នាក់` |

## mn (Mongolian, АБ2004) — verdict: PASS (0 HIGH · 0 MED · 3 LOW)

Key point: Mk 1:15 "Бурханы хаанчлал ойрхон байна" — "Бурханы хаанчлал" used in T1, N09, N09d, N40/N43 (verse phrase quoted), S1 and
the refrain K02/K04/K07/K09, identical ("Энэ бол / Бурханы хаанчлал юм."). "Хаанчлал" (reign/kingdom) carries the "where the King
reigns" sense naturally — the key point lands better here than in most languages. N07 "Тэнгэрийн хаанчлал" = Mt 13:31 wording (Тэнгэр is
this Bible's own word, so no register problem). "Таны хаанчлал ирэх болтугай" identical in N100, N30, Q2. Charcoal fire = "модны нүүрсний
гал": АБ2004 uses модны нүүрс in BOTH Jn 18:18 and Jn 21:9, so N146 → Q117 → N165 → N174 tie exactly. Sword "илд", cross "загалмай",
empty hands "хоосон гараар" consistent; capitalised pronouns for Jesus (Тэр/Түүний/Өөрөө) and айлдах used consistently. Inline quotes
N120, N147 ("Түүнийг чинь би танихгүй"), N164 ("Энэ чинь Эзэн мөн байна"), N172 verbatim. N29e "хамгийн дорд нэгэн" echoes Q20.
Back-translation faithful line by line.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| Q150 | Бурхан та нарын цовдолсон тэр Есүсийг / Эзэн, бас Христ болгосныг / Израилийн айл бүхэн баттай мэдэгтүн | 하나님이 너희가 못 박은 그 예수를 / 주와 그리스도로 삼으신 것을 / 이스라엘 온 집은 확실히 알지어다 | verb-final verse forces the "let all Israel know" clause in (Korean shows only the second half); verbatim and grammatical, just longer — note only | LOW | none required |
| N15c | Гэвч Түүнийг дээш өргөгдөхийн өмнөхөн | 그러나 그분이 위로 들려 올라가시기 직전 | "to heaven" (하늘로) implied only | LOW | `Гэвч Түүнийг тэнгэр өөд өргөгдөхийн өмнөхөн / шавь нар нь асуув.` |
| N29d | …тэр хаанчлал яг одоо бидний амьдралд ирдэг. | …그 나라가 바로 지금 우리 삶에 온다 | Korean "내 삶" (my life); en has "our lives" — fine | LOW | none required |

## my (Burmese, Judson) — verdict: PASS after 1 MED (0 HIGH · 1 MED · 3 LOW)

Key point: Mk 1:15 "ဘုရားသခင်၏နိုင်ငံတော်သည် တည်လုနီးပြီ" quoted verbatim in N40/N43; "ဘုရားသခင်၏နိုင်ငံတော်" in T1, N09, N09d, S1
and the refrain K02/K04/K07/K09, identical ("ဤသည်ကား / ဘုရားသခင်၏နိုင်ငံတော် ဖြစ်ပါသည်။"). "နိုင်ငံတော် တည်ထောင်ပါစေသော" (Mt 6:10)
in N100, N30, Q2. Good, deliberate contrast: God's kingdom = နိုင်ငံတော်, Peter's sword-kingdom and the force-kingdom = နိုင်ငံ (N21,
N144, K05, K11), and N14b "ဤနိုင်ငံ" follows Jn 18:36 "ငါ၏နိုင်ငံ". Charcoal fire = "မီးခဲပုံ" — Judson has it in BOTH Jn 18:18 and
Jn 21:9, so the N146 → Q117 → N165 → N174 tie is exact. Versification handled: Q41 LUK.7.22-23, Q18 LUK.19.6, Q108b LUK.19.43-44
(Judson numbering). Inline quotes N120, N147 ("ထိုသူကို ငါမသိ"), N164 ("ငါတို့သခင်ပေတည်း"), N172 verbatim; N141 follows Lk 22:34.
Polite narration register (-ပါသည်) and royal honorifics for Jesus (-တော်မူ) consistent. N22d/Q11/Q19c "လူသား", N22e "ရွေးဖိုး" ↔ Q11
"ရွေးခြင်း", N23c "အစေခံရန်" ↔ Q11 — all tied. Back-translation faithful.

| id | current | back-translation | issue | severity | replacement |
|---|---|---|---|---|---|
| N170 | …/ ကျွန်မရှေ့၌ တုန်လှုပ်ခဲ့သော ထိုပေတရုသည် ထ၍ ယေရှုကို ဟောပြောပါသည်။ | …여종 앞에서 떨던 그 베드로가… | bare "ကျွန်မ" is also the everyday female "I"; without a classifier "ကျွန်မရှေ့၌" reads first as "in front of me" — on Peter's turning-point line | MED | `ကတိတော်အတိုင်း ဝိညာဉ်တော် ဆင်းသက်တော်မူသော နေ့တွင် / ကျွန်မတစ်ယောက်ရှေ့၌ တုန်လှုပ်ခဲ့သော ထိုပေတရုသည် ထ၍ ယေရှုကို ဟောပြောပါသည်။` |
| Q140 Q108b | contain a mid-verse `…` (en.json has none) | — | verb-final Judson: object and main verb are separated by a clause, so the skip is unavoidable; check-quotes ok — note only | LOW | none required |
| N32 N33 vs K01 K06 S2 | "ဆိုးသောသူ" (Judson Lk 15:2 / 19:7) vs "အပြစ်ရှိသူ" | 악한 자 / 죄 있는 자 | two words for "sinner"; each follows the nearby verse (Q43 vs Q42 "အပြစ်… လွတ်"), so acceptable — note only | LOW | none required |
| N147 | ကျွန်မတစ်ယောက်က သူ့ကို သိမှတ်လိုက်သောအခါ… | 여종 하나가 그를 알아보자… | fine (classifier present); listed only as the model for N170 | LOW | none required |

---

## Summary
| lang | HIGH | MED | LOW | missing lines |
|---|---|---|---|---|
| tl | 0 | 0 | 5 | none |
| sw | 0 | 0 | 6 | none |
| km | 0 | 0 | 6 | none |
| mn | 0 | 0 | 3 | none |
| my | 0 | 1 (N170) | 3 | none |

All five carry the film's key point faithfully: refrain identical ×4, "kingdom of God" = each Bible's Mk 1:15 wording (tl bridges MBB's
verbal "Malapit nang maghari ang Diyos" with the noun "kaharian ng Diyos" via N09d — the best available), "Your kingdom come" = each
Bible's Mt 6:10 (sw 6:9-10), charcoal fire = each Bible's Jn 21:9 word (sw, mn, my have the same word in Jn 18:18 too). No theology
drift, no foreign religious register.
