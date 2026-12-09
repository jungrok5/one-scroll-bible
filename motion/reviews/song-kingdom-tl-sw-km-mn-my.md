# 「빈손」 (kingdom theme song): native review of tl, sw, km, mn, my

Reviewer: one native-speaking evangelical/Reformed Bible teacher and lyricist per language. This is a report only. No language file was edited.
Sources:
- `motion/films/kingdom/sound/theme/lyrics.json` (line ids, `echo`)
- `i18n/ko.json` and `i18n/en.json` (the reviewed English meaning)
- `i18n/<code>.json`
- the translator's `backtr-<code>.md`
- timings in `mv-lyrics.json`
- Shorts hooks in `mv-edit.json` (`chorus1` = L08, `verse2` = L20, `final` = L25)
- `motion/films/song/sheet.mjs` (it capitalises the hook and warns above 100 characters)
- `motion/films/song/briefs/translate.md` (titles should be ≤ 90 characters)

Audience: Christians aged 55+ who don't know the Bible well. They read these lines as captions under a Korean song.

**Verse check.** I fetched every echo verse with `fetch-verse.mjs` on 2026-12-10. The editions come from each site pack's `yv`:

| Language | Edition | yv |
|---|---|---|
| tl | MBB | 399 |
| sw | SRUV | 1818 |
| km | គខប | 85 |
| mn | АБ2004 | 369 |
| my | Judson | 386 |

I fetched: Lk 5:3, 5, 6, 7, 8, 11 · Lk 22:32, 33, 34, 55, 56, 57, 61, 62 · Jn 21:9, 12, 15, 16, 17 · Mk 1:15 · Lk 19:38. I also fetched these extra verses:
- tl: Jn 3:3, Lk 17:21, Mt 6:33, Jn 18:36, Lk 4:43, Mk 14:54, Jn 18:18
- sw: Mk 14:54, Jn 18:18
- km: Lk 22:41, 44

I checked version names against the YouVersion version pages.

**Caption time.** Most lines are on screen for 2.5–3.5 s. Tight spots:
- L03 has 2.97 s.
- L14 has 3.10 s.
- L18 has 2.76 s.
- L22 has 2.65 s.

**Theology.** All five languages get the theology right:
- Peter's denial: three times, before the rooster crows.
- The Lord turns and looks at Peter.
- Jesus prayed for Peter before the denial. The verb is perfective or perfect everywhere.
- The threefold question, in each Bible's own words.
- The empty-handed sinner is called by the King.

I found **no HIGH errors of meaning** in any language. The only HIGH is a technical one: one Burmese Shorts title is too long for YouTube.

**L03 against L12 (coordinator's point).** Korean L03 「다 접고」 means *give up and go home*. Korean L12 「모든 걸 버려두고」 means *leave everything to follow* (Lk 5:11). If both lines use the same words, the turn from despair to discipleship goes flat.

| Language | L03 | L12 | Do they overlap? |
|---|---|---|---|
| sw | *kuacha yote* | *Nikaacha vyote* | **Yes.** Same verb, plus "all". → MED |
| km | *បោះបង់* | *បោះបង់…ចោល* | **Yes.** Same verb. → MED |
| my | *အားလုံးလက်လျှော့* ("lose heart, give up") | *စွန့်ပစ်* ("abandon") | No. The verbs differ, and *လက်လျှော့* is exactly 「접다」. Keep it. |
| tl | *susuko* | *iniwan* | No. |
| mn | *бууж өгөх* | *орхих* | No. |

**Shorts titles (`title_short` with each real hook, first letter capitalised).** YouTube's hard limit is 100 characters; the brief asks for 90.

| Language | L08 | L20 | L25 | Verdict |
|---|---|---|---|---|
| tl | 89 | 93 | 97 | Under 100, but over the 90 in the brief. → MED |
| sw | 84 | 78 | 85 | OK |
| km | 73 | 84 | 81 | OK |
| mn | 78 | 86 | 83 | OK |
| my | 90 | **101** | 97 | **L20 is over 100. YouTube refuses the upload.** → HIGH |

`title_single` and `title_loop` are 60–84 characters in all five languages, which is OK.

---

## tl — Tagalog (MBB)

**Verdict: ready after one MED (the Shorts title). Faithful, natural and verbatim where it echoes MBB. HIGH 0 · MED 1 · LOW 2.**

| id | current | back-translation (KO) | issue | severity | replacement |
|---|---|---|---|---|---|
| text.title_short | `{hook} \| Walang Dala — Theme Song ng “Ang Kaharian ng Diyos”` | {hook} \| 빈손 — 「하나님 나라」 주제곡 | With the L20 and L25 hooks the title is 93 and 97 characters, over the brief's 90. With the L20 fix below it would be 96. | MED | `{hook} \| Walang Dala — OST ng “Ang Kaharian ng Diyos”` (82 / 89 / 90) |
| L20 | nang hindi alam na idinalangin niya ako | 그분이 나를 위해 기도하신 줄도 모르고 | "nang hindi alam" has no subject, so it reads clipped. This line is also the `verse2` Shorts hook, where it stands alone as a title. | LOW | `nang hindi ko alam na idinalangin niya ako` |
| L23 | “Iniibig mo ba ako?” | "네가 나를 사랑하느냐?" | Both forms are verbatim MBB: *iniibig* in vv.15–16, *mahal* in v.17. In v.17 MBB itself sums up the question asked three times as *“Mahal mo ba ako?”*, and L24 echoes v.17. *Mahal* is also the warmer, everyday word for older Filipino readers. Optional. | LOW | `“Mahal mo ba ako?”` |
| L05 | Dahil sa sinabi niya, inihulog ko ang mga lambat | 그분이 말씀하셨기에 그물을 내렸죠 | Translator flag. MBB Lk 5:5 says "dahil sa sinabi ninyo" and has no *salita*, so keeping MBB's wording is right. 48 characters in 3.4 s is fine. | — | keep |
| film / L27 | Ang Kaharian ng Diyos · Hari ng kahariang iyon | 하나님 나라 · 그 나라의 왕 | Translator flag. MBB renders "kingdom of God" as *paghahari ng Diyos* (Mk 1:15, Jn 3:3, Lk 4:43), but uses *kaharian* for Christ's own kingdom (Jn 18:36, "ang aking kaharian"). The site pack prose also says "kaharian ng Diyos". "Paghahari ng Diyos" would make a weak title nobody searches for. Keep *kaharian*, and use the same title when the kingdom film gets Tagalog captions. | — | keep |
| title_* | Theme Song … · Lyrics | 주제곡 · 가사 | Translator flag. Taglish "Theme Song" / "Lyrics" is how Filipino YouTube titles and searches are written. "Awit-tema" is stilted. Keep it. "Liriko" in the description is fine. | — | keep |
| L08 | Ngayon ba’y wala ka na namang dala? | 오늘도 또 빈손인가요? | Natural. *walang dala* is the everyday phrase for coming home empty-handed, so it matches the title. | — | keep |
| L01–L04, L06–L07, L09–L19, L21–L22, L24–L27 | — | matches ko | MBB echoes are verbatim: *magdamag … nagpagod*, *sumakay*, *halos mapunit*, *ako'y isang makasalanan*, *iniwan … ang lahat*, *bago tumilaok ang manok*, *lumingon … at tumingin*, *umiyak nang buong pait*, *idinalangin*, *pampang*. L26–L27 *Akong makasalanang walang dala / ay tinawag…* follows the familiar prayer pattern *akong makasalanan*. | — | keep |

## sw — Kiswahili (SRUV)

**Verdict: ready after two MEDs. Very close to SRUV, and L25 "kama nilivyo" recalls the hymn *Kama Nilivyo*. HIGH 0 · MED 2 · LOW 0.**

| id | current | back-translation (KO) | issue | severity | replacement |
|---|---|---|---|---|---|
| L03 | Alfajiri, nilipotaka kuacha yote na kurudi nyumbani, | 새벽, 다 버리고 집에 돌아가려 했을 때 | (1) *kuacha yote* is the same wording as L12 *Nikaacha vyote* (Lk 5:11 "wakaacha vyote"). The Korean says "give up", not "leave everything", so the turn at L12 goes flat. (2) 52 characters in 2.97 s is about 17.5 characters per second, too fast for readers over 55. | MED | `Alfajiri, nilipokata tamaa nikataka kurudi,` (43 characters: "새벽, 낙심해 돌아가려던 때") |
| text.title_single / title_loop / title_short / intro / short_from | Wimbo Mkuu wa “Ufalme wa Mungu” | 「하나님 나라」의 큰 노래 | Translator flag. *Wimbo mkuu* reads as "the chief / great song", which is not the usual tag for a film's theme song and sounds boastful in a title. *Wimbo rasmi* ("official song") is the normal tag. The phrase appears in all three titles. | MED | Replace `Wimbo Mkuu` → `Wimbo Rasmi` (titles) and `wimbo mkuu` → `wimbo rasmi` (intro, short_from). Lengths stay under 90. |
| L16 | nikiota moto, | 불을 쬐며 | Translator flag. *Kuota moto* is SRUV's own phrase for Peter warming himself (Mk 14:54 "akiota moto", Jn 18:18 "anaota moto"). It is exactly right. | — | keep |
| L05, L07, L17, L19, L21, L23 | Kwa neno lake… · Mimi ni mtu mwenye dhambi · Simjui · nikalia kwa majonzi · Moto wa makaa · Wanipenda? | matches ko | Verbatim SRUV wording. | — | keep |
| L25 | Naja na mikono mitupu, kama nilivyo | 빈손으로, 있는 그대로 나아가요 | Good. It recalls the Swahili hymn *Kama Nilivyo* ("Just as I am"). | — | keep |
| other lines and text | — | matches ko | Natural. Names are as in SRUV: Petro, Yesu, Luka, Yohana. | — | keep |

## km — Khmer (គខប)

**Verdict: ready after three MEDs (a spelling fix, a register fix, and L03). Register and royal vocabulary are well handled. HIGH 0 · MED 3 · LOW 1.**

| id | current | back-translation (KO) | issue | severity | replacement |
|---|---|---|---|---|---|
| L18 | ពេលព្រះអង្គបែរព្រះភក្ត្រទតមកខ្ញុំ | 그분이 얼굴을 돌려 나를 보셨을 때 | **Misspelling.** The word is written ព្រះភក្ត្រ, missing the ័ (U+17D0). គខប Lk 22:61 and standard spelling have **ព្រះភ័ក្ត្រ**. | MED | `ពេលព្រះអង្គបែរព្រះភ័ក្ត្រទតមកខ្ញុំ` |
| L20 | ទាំងមិនដឹងថា ព្រះអង្គបានអង្វរឲ្យខ្ញុំ | 그분이 나를 위해 간구하신 줄도 모르고 | The song narrates Jesus in the royal register (ព្រះអង្គ, គង់, ទត, ត្រាស់), and គខប's narrator writes Jesus' praying as **ទូលអង្វរ** (Lk 22:41, 44). Plain អង្វរឲ្យខ្ញុំ can also be read as "begged me". | MED | `ទាំងមិនដឹងថា ព្រះអង្គបានទូលអង្វរឲ្យខ្ញុំ` |
| L03 | ព្រលឹមនោះ ខ្ញុំចង់បោះបង់ ហើយវិលទៅផ្ទះ | 그 새벽, 포기하고 집에 가려 했죠 | Uses the same verb បោះបង់ as L12 បោះបង់អ្វីៗទាំងអស់ចោល (Lk 5:11), so the turn from giving up to leaving everything goes flat. | MED | `ព្រលឹមនោះ ខ្ញុំអស់សង្ឃឹម ចង់វិលទៅផ្ទះ` (37 characters: "그 새벽, 낙심해 집에 가려 했죠") |
| L26–L27 | មនុស្សបាបដៃទទេម្នាក់នេះ / ព្រះមហាក្សត្រនៃព្រះរាជ្យនោះ បានត្រាស់ហៅ | 빈손인 이 죄인을 / 그 나라의 왕께서 부르셨죠 | Translator flag (object-first order). Putting the topic first is grammatical, and the royal verb ត្រាស់ makes clear the sinner is the one called. Still, L27 has no object, so readers seeing captions for under 3 s may hesitate. Adding ខ្ញុំ back in makes it instant. Optional. | LOW | L27: `ព្រះមហាក្សត្រនៃព្រះរាជ្យនោះ បានត្រាស់ហៅខ្ញុំ` |
| L05 | តាមព្រះបន្ទូលព្រះអង្គ ខ្ញុំទម្លាក់អួន | 그분의 말씀대로 그물을 내렸죠 | Translator flag. In the verse, Peter (who doesn't yet know who Jesus is) says plain ពាក្យ. The song's narrator speaks afterwards and calls Jesus ព្រះអង្គ, and ពាក្យ next to ព្រះអង្គ would clash. គខប's narrator also says ព្រះបន្ទូលរបស់ព្រះអង្គ (Lk 22:61). Keep ព្រះបន្ទូល. | — | keep |
| royal verbs (L04 យាង, L11 គង់, L18 ទត, L24/27 ត្រាស់ហៅ) | — | — | Translator flag. These are correct and match គខប. Peter's own words use ទូល (L07, L14). | — | keep |
| text | — | — | `read_link` matches YouVersion's name exactly: ព្រះគម្ពីរភាសាខ្មែរបច្ចុប្បន្ន ២០០៥ (គខប). References use ASCII digits as the pack does, and counts in prose use native digits (១ ម៉ោង, ១៨). Book names are as in the pack. | — | keep |

## mn — Mongolian (АБ2004)

**Verdict: ready. Clean, and it keeps "눈빛" (L18 *харцанд*) and the empty hands well. HIGH 0 · MED 0 · LOW 1.**

| id | current | back-translation (KO) | issue | severity | replacement |
|---|---|---|---|---|---|
| L22 | өглөөний хоол бэлдчихээд | 아침을 (다) 차려 놓고 | *-чихээд* is very colloquial next to the capitalised, reverent register used for Jesus. Neutral *бэлдээд* fits better. Optional. | LOW | `өглөөний хоол бэлдээд` |
| text (case suffixes) | «Бурханы хаанчлал»-ын · «Библи нэг хараагаар»-ын · «Хоосон гар»-ыг / -аас | — | Translator flag. Attaching a case suffix with a hyphen after a quoted title is standard. The forms are correct: genitive *хаанчлалын*, *хараагаарын*; accusative *гарыг*; ablative *гараас*. | — | keep |
| text (киноны гол дуу) | киноны гол дуу | 영화 주제곡 | Translator flag. This is the normal Mongolian term for a film's theme song. | — | keep |
| L05, L07, L12, L14, L15, L17, L19, L20, L23 | — | matches ko | Verbatim АБ2004: *шөнөжингөө зүдрэн*, *би нүгэлт хүн*, *бүхнийг орхин*, *үхэхэд ч бэлэн*, *тахиа донгодохоос өмнө гурвантаа*, *танихгүй гэж үгүйсгэх*, *гадагш гарч гашуудан уйлав*, *төлөө залбирсан*, *чи Намайг хайрладаг уу?*. Capitals for divine pronouns follow АБ2004. | — | keep |
| L26–L27 | Хоосон гартай нүгэлт намайг / тэр хаанчлалын Хаан дуудсан | 빈손인 죄인인 나를 / 그 나라의 왕이 부르셨죠 | The accusative *намайг* makes object-first order natural and clear. | — | keep |

## my — Burmese (Judson)

**Verdict: fix the HIGH Shorts title and one MED. The register is right for this audience. HIGH 1 · MED 1 · LOW 2.**

| id | current | back-translation (KO) | issue | severity | replacement |
|---|---|---|---|---|---|
| text.title_short | `{hook} \| လက်ချည်းသက်သက် — “ဘုရားသခင်၏နိုင်ငံတော်” ဇာတ်ကားတေး` | {hook} \| 빈손 — 「하나님 나라」 영화 주제곡 | **With the L20 hook the title is 101 characters. YouTube refuses titles over 100**, and `sheet.mjs` already warns about it. L25 is 97 and L08 is 90. | HIGH | `{hook} \| လက်ချည်းသက်သက် — “ဘုရားသခင်၏နိုင်ငံတော်” OST` (83 / 94 / 90). Strict ≤ 90 alternative that drops the song name: `{hook} \| “ဘုရားသခင်၏နိုင်ငံတော်” ဇာတ်ကားတေး` (73 / 84 / 80). |
| L14 | သေခြင်းသို့ပင် လိုက်ရန် အသင့်ရှိသည်ဟု ဆိုခဲ့သော်လည်း | 죽는 데라도 따라갈 준비가 됐다고 해 놓고 | Translator flag (length). 17 syllables (52 characters) in 3.1 s is too fast for readers over 55. Korean 「간다더니」 has no "ready", and dropping it keeps the Judson echo *သေခြင်းသို့ … လိုက်*. | MED | `သေခြင်းသို့ပင် လိုက်မည်ဟု ဆိုခဲ့သော်လည်း` (13 syllables: "죽는 데라도 따르겠다 해 놓고") |
| L18 | လှည့်၍ ကြည့်တော်မူသော ထိုအကြည့်တော်ကြောင့် | 돌아서서 보시던 그 눈길에 | 14 syllables in 2.76 s, the shortest cue. It can be trimmed without losing the "gaze". Optional. | LOW | `လှည့်ကြည့်တော်မူသော အကြည့်တော်ကြောင့်` |
| text.blurb | … ဘယ်တော့မှ စွန့်ပစ်တော်မမူခဲ့။ | 결코 버리지 않으셨다 | Colloquial *ဘယ်တော့မှ* inside a literary sentence. | LOW | `… အဘယ်အခါမျှ စွန့်ပစ်တော်မမူခဲ့။` |
| L20 | ကျွန်ုပ်အဖို့ ဆုတောင်းတော်မူကြောင်းကိုပင် မသိဘဲ | 그분이 나를 위해 기도하신 줄도 모르고 | Translator flag (length). 14 syllables in 5.6 s is fine. The title problem is fixed in `title_short` above. | — | keep |
| register (ကျွန်ုပ် / ကိုယ်တော် / ၏) | — | — | Translator flag. A semi-literary register is what Burmese church songs use, and it is what Judson readers over 55 know. Spoken forms in the chorus (L08/L09 *ပါသလား*, L10 *မှာ*) suit a line addressed to the listener, and Judson itself has *လှေပေါ်မှာ* (Lk 5:3). Keep the mix. | — | keep |
| L03 | အားလုံးလက်လျှော့၍ ပြန်တော့မည့် အရုဏ်ဦးတွင် | 다 포기하고 돌아가려던 새벽에 | Coordinator's L03/L12 check. *လက်လျှော့* ("give up, lose heart") is a different verb from L12 *စွန့်ပစ်* ("abandon"). It is exactly 「다 접고」, so there is no real overlap. | — | keep |
| L01, L07, L12, L15, L19, L21, L23 | — | matches ko | Verbatim Judson: *တစ်ညလုံးကြိုးစားသော်လည်း*, *အကျွန်ုပ်သည် အပြစ်များသောသူ ဖြစ်ပါ၏*, *ရှိသမျှတို့ကို စွန့်ပစ်၍*, *ကြက်မတွန်မီ … သုံးကြိမ်မြောက်အောင်*, *ပြင်သို့ထွက်၍ ပြင်းစွာငိုကြွေး*, *မီးခဲပုံ*, *သင်သည် ငါ့ကို ချစ်သလော*. Book names ရှင်လုကာ / ရှင်ယောဟန် match the pack. | — | keep |

---

## Summary

| lang | HIGH | MED | LOW |
|---|---|---|---|
| tl | 0 | 1 (title_short) | 2 (L20, L23) |
| sw | 0 | 2 (L03, "Wimbo Mkuu" → "Wimbo Rasmi") | 0 |
| km | 0 | 3 (L18 ភ័ក្ត្រ, L20 ទូលអង្វរ, L03) | 1 (L27) |
| mn | 0 | 0 | 1 (L22) |
| my | 1 (title_short 101 characters) | 1 (L14) | 2 (L18, blurb) |
