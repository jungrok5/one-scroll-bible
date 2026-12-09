# 「빈손」 (kingdom theme song) — native review: ar · fa · hi · bn · ta · ne

Reviewer: one native reviewer per language (evangelical/Reformed Bible teacher + lyricist). Report only — no language file edited.
Sources: `motion/films/kingdom/sound/theme/lyrics.json`, `i18n/ko.json`, `i18n/en.json`, `i18n/<code>.json`, `i18n/backtr-<code>.md`.
Echo verses fetched verbatim with `fetch-verse.mjs` (yv from site pack: ar 13 · fa 136 · hi 1683 · bn 1681 · ta 339 · ne 1483) for
LUK 5:3,5,6,8,11 · LUK 22:32,33,34,55,57,61,62 · **MRK 14:54** · JHN 21:9,12,15,16,17 — all six returned text.
Caption timing from `mv-lyrics.json` (most lines 3–4 s; L03 3.0 s, L18 2.8 s).

Severity: HIGH = wrong meaning/theology/unreadable · MED = fix before upload · LOW = optional · OK = flagged by translator, checked, keep.

## One cross-language finding (L03 ↔ L12)

Korean L03 「다 접고 돌아가려던 새벽」 = "about to *give up* and go home" (en: "about to give up and go home").
All six render it as "leave everything / let go of all and return" — the same idea the refrain L12 uses for the call
(「모든 걸 버려두고」 = Luke 5:11 "left everything"). In **ar, hi, ta** L03 is almost word-for-word L12
(ar أترك كلَّ شيء = أتركُ كلَّ شيء; hi सब छोड़कर ≈ सब कुछ छोड़कर; ta எல்லாம் விட்டு ≈ எல்லாவற்றையும் விட்டு), so the
song's turn — *giving up* at dawn vs *leaving everything to follow* Him — is flattened, and L12 loses its weight. MED there;
LOW in bn/fa/ne where the verb differs. Replacements below say "give up / disheartened" instead.

## Translator's flagged questions — decisions

| lang | question | decision |
|---|---|---|
| ar | L22 الفطور vs Van Dyck تغدّوا | **Keep الفطور.** In modern Arabic غداء/تغدّى = lunch; the Korean says 아침. Meaning wins over the archaic word. |
| ar | L16 أستدفئ | **Correct.** Van Dyck MRK 14:54 fetched: «يَسْتَدْفِئُ عِنْدَ ٱلنَّارِ». |
| ar | sparse vowel marks | **Fine.** Captions with only disambiguating tashkeel are normal; every mark present is correct. |
| fa | L13 «از عقبِ او روانه می‌شوم» | **Keep.** Exact echo of LUK 5:11 «از عقب او روانه شدند» (fetched); readable; older Persian Christians know this phrasing. (Optional modern alternative: «از پیِ او می‌روم».) |
| fa | L21 «آتشی افروخته» | **Keep.** JHN 21:9 Old Version has «آتشی افروخته» (no "charcoal"); follow the Bible. |
| fa / ar | read_refs arrow | **← is right for both.** U+2192/2190 are not bidi-mirrored; a description paragraph that starts with لوقا is RTL, so ← points the reading direction. (The site pack's → sits inside HTML spans, not plain text.) |
| hi | L17 उन्हें vs Bible उसे | **Keep उन्हें.** The Hindi Bible uses non-honorific pronouns for Jesus *throughout* (5:3 उसने, 5:11 उसके पीछे), so उसे in 22:57 carries no special signal; the song is consistently honorific. |
| bn | L17 তাঁকে vs Bible তাহাকে | **Follow the Bible (MED).** O.V. calls Jesus তিনি/তাঁহার everywhere (5:3, 5:11, MRK 14:54) but Peter's denial in 22:57 drops to «আমি তাহাকে চিনি না» — the Bible makes the denial's distancing audible. Put it in quotation marks so it is clearly Peter's words then, not the singer's attitude now. |
| ta | L17 அவரை vs Bible அவனை | **Follow the Bible (MED).** Same pattern: O.V. narrator says அவர் for Jesus (5:3, 5:11, MRK 14:54) but Peter says «அவனை அறியேன்» (22:57). Quote it. |
| hi | L23 प्रेम vs प्रीति | **Keep प्रेम.** "क्या तू मुझ से प्रेम रखता है?" is 21:15–16 verbatim; the first, best-known form. |
| bn | L15 কুকুড়া vs মোরগ | **Keep কুকুড়া.** It is O.V. 22:34/61 «কুকুড়া ডাকিবার পূর্ব্বে», the phrase older Bengali Christians hear every Passion week; "ডাকার আগে" makes it clear even to a non-reader. |
| bn | L19 অত্যন্ত রোদন | **Keep.** O.V. 22:62 «অত্যন্ত রোদন করিলেন»; «রোদন করলাম» is grammatical চলিত, solemn register fits the scene. |
| ta | "மையப் பாடல்" | **Acceptable** next to "(OST)". Optional LOW: "தீம் பாடல்" is what Tamil YouTube viewers actually type. |
| ne | "मूल गीत" | **Fine** (main song). |
| ne | ZWJ removed (यूहन्ना) | **Fine.** Plain Unicode spelling, same reading, better for search. |
| ne | read_link "NNRV मा पढ्नुहोस्" | **OK; optional LOW.** YouVersion's own title for 1483 (checked): «नेपाली नयाँ संशोधित संस्करण (NNRV)» — the full name is now verified, so it can be used. |

---

## ar — Arabic (Van Dyck) — verdict: **ready after 1 MED fix** (0 HIGH · 1 MED · 4 LOW)

Echo check: L01/L05/L07/L12–13/L14/L15/L17/L18/L19/L20/L23 match Van Dyck wording (تعبنا الليل كله · على كلمتك ألقي الشبكة · رجل خاطئ · تركوا كل شيء وتبعوه · أمضي معك … إلى الموت · يصيح الديك · لست أعرفه · فالتفت … ونظر · خرج … إلى خارج وبكى بكاءً مرًّا · طلبت من أجلك · أتحبني). Names/terms: ملكوت الله, يسوع, بطرس, لوقا/يوحنا — as the pack. Digits ASCII as pack. Punctuation ، ؛ « » correct for RTL.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| L03 | وعند الفجر، وقد هممتُ أن أترك كلَّ شيء وأعود، | 새벽에, 모든 것을 버리고 돌아가려던 참에 | Same words as refrain L12 «أتركُ كلَّ شيء» (Luke 5:11 call) → "give up" becomes "leave everything"; also longest ar line (42 graphemes in 3.0 s). | MED | وعند الفجر، وقد يئستُ وهممتُ بالرجوع، |
| L04 | دخلَ هو سفينتي | 그가 내 배에 들어왔다 | Emphatic هو is stilted Arabic. | LOW | إذا به يدخلُ سفينتي |
| L11 | كان هو جالسًا معي | 그분이 나와 함께 앉아 계셨다 | Same stilted هو. | LOW | كان جالسًا معي |
| L09 | مهما تعبتَ، أيظلّ دائمًا ناقصًا؟ | 아무리 애써도, 늘 모자란 채인가? | Subject of أيظلّ unclear ("does *it* stay lacking?"). | LOW | مهما تعبتَ، أما زال لا يكفي؟ |
| L20 | ولم أكن أعلم أنه طلبَ من أجلي | 그분이 나를 위해 간구하신 줄 몰랐네 | Van Dyck idiom (22:32), correct; a non-reader may read طلب as "requested". Keep for the echo, or clarify. | LOW | (optional) ولم أكن أعلم أنه صلّى من أجلي |
| L22 | وقد أعدَّ لنا الفطور | 우리를 위해 아침을 차려 두셨네 | Translator flag — keep (see decisions). | OK | — |
| L16 | وأنا أستدفئ عند النار، | 불 곁에서 몸을 녹이며 | Matches MRK 14:54 Van Dyck (fetched). | OK | — |

Text values: natural; titles within length; «يدان فارغتان» good; read_refs ← correct. No change needed.

---

## fa — Persian (Old Version / ترجمه قدیم) — verdict: **ready** (0 HIGH · 0 MED · 3 LOW)

Echo check vs fetched Old Version: رنج بردن (5:5) · به حکم تو دام … انداخت (5:5) · مردی گناهکارم (5:8) · همه را ترک کرده، از عقب او روانه شدند (5:11) · حاضرم … با تو بروم … درموت (22:33) · بانگ خروس · سه مرتبه (22:34/61) · او را نمی‌شناسم (22:57) · روگردانیده … نظر افکند (22:61) · بیرون رفته زارزار بگریست (22:62) · برای تو دعا کردم (22:32) · خود را گرم می‌نمود (MRK 14:54) · آتشی افروخته (21:9) · مرا دوست می‌داری؟ (21:17) — all faithful. Digits: ASCII in refs (pack cite convention), Persian ۱۸ in prose (pack prose convention) — consistent with the pack.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| L03 | سحرگاه، می‌خواستم همه را رها کنم و برگردم، | 새벽, 모든 것을 놓고 돌아가려 했네 | "let go of everything" echoes L12 «همه را ترک کرده»; "give up" sense softer; 41 graphemes in 3.0 s. | LOW | سحرگاه، ناامید، می‌خواستم برگردم، |
| L18 | وقتی روگردانیده به من نظر افکند، | 그분이 돌이켜 나를 바라보셨을 때 | Exact 22:61 wording; but in modern Persian «روگرداندن» often means "turn *away*". «به من نظر افکند» rescues it, so keep unless a native wants it plainer. | LOW | (optional) وقتی برگشت و به من نگاه کرد، |
| L13 | از عقبِ او روانه می‌شوم | 그분 뒤를 따라 길을 나서요 | Translator flag — keep (Bible echo). | OK | (optional) از پیِ او می‌روم |
| L21 | آتشی افروخته در کنارِ دریا، | 바닷가에 피워 놓은 불 | Translator flag — keep (Bible has no "charcoal"). | OK | — |
| L08 | آیا امروز هم دستانت خالی است؟ | 오늘도 네 손은 비어 있니? | Informal تو to the listener — normal in Persian song/hymn; fine. | LOW | (optional, more formal) آیا امروز هم دستانتان خالی است؟ |

Text values: natural. read_refs ← correct for RTL.

---

## hi — Hindi (हिन्दी बाइबल, OV) — verdict: **ready after 1 MED fix** (0 HIGH · 1 MED · 0 LOW)

Echo check vs fetched Hindi Bible: सारी रात मेहनत की (5:5) · तेरे कहने से जाल डालूँगा (5:5) · मैं पापी मनुष्य हूँ (5:8) · सब कुछ छोड़कर उसके पीछे हो लिए (5:11) · मरने को भी तैयार हूँ (22:33) · मुर्ग़ … बाँग (22:34/61) · घूमकर … की ओर देखा (22:61) · बाहर निकलकर फूट-फूट कर रोया (22:62) · तेरे लिये विनती की (22:32) · आग तापने लगा (MRK 14:54) · कोयले की आग (21:9) · भोजन (21:12) · क्या तू मुझ से प्रेम रखता है? (21:15–16) — all faithful.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| L03 | भोर को, सब छोड़कर लौटने ही वाला था, | 새벽에, 다 버리고 막 돌아가려던 참이었네 | सब छोड़कर ≈ refrain L12 सब कुछ छोड़कर (Luke 5:11 call); Korean means "give up". | MED | भोर को, हार मानकर लौटने ही वाला था, |
| L17 | मैंने कहा, मैं उन्हें नहीं जानता | 나는 그분을 모른다고 했네 | Translator flag — keep honorific (see decisions). | OK | — |
| L23 | “क्या तू मुझ से प्रेम रखता है?” | "네가 나를 사랑하느냐?" | Translator flag — keep प्रेम (21:15–16 verbatim). | OK | — |

Text values: natural; थीम गीत fine; book names लूका/यूहन्ना as pack; ASCII digits as pack.

---

## bn — Bengali (O.V.) — verdict: **ready after 1 MED fix** (0 HIGH · 1 MED · 3 LOW)

Echo check vs fetched O.V.: সমস্ত রাত্রি পরিশ্রম (5:5) · আপনার কথায় আমি জাল ফেলিব (5:5) · আমি পাপী (5:8) · সকলই পরিত্যাগ করিয়া (5:11) · মরিতেও প্রস্তুত আছি (22:33) · কুকুড়া ডাকিবার পূর্ব্বে (22:34/61) · মুখ ফিরাইয়া (22:61) · বাহিরে গিয়া অত্যন্ত রোদন (22:62) · তোমার নিমিত্ত বিনতি করিয়াছি (22:32) · আগুন পোহাইতে (MRK 14:54) · কয়লার আগুন (21:9) · তুমি কি আমাকে প্রেম কর? (21:16) — faithful. Register ঈশ্বর/যীশু throughout — no Islamic idiom. ✔

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| L17 | বলেছিলাম, তাঁকে আমি চিনি না | 그분을 나는 모른다고 했네 | O.V. deliberately switches to non-honorific in the denial («আমি তাহাকে চিনি না», 22:57) while honoring Jesus everywhere else; the echo line should keep that. Quote it as Peter's words. | MED | বলেছিলাম, “আমি তাকে চিনি না” |
| L03 | ভোরে, সব ছেড়ে ফিরে যেতে চাইছিলাম, | 새벽에, 다 버리고 돌아가고 싶었네 | "leave all" leans toward L12 call; Korean = give up. | LOW | ভোরে, হাল ছেড়ে ফিরে যেতে চাইছিলাম, |
| L20 | না জেনেই যে, তিনি আমার জন্য বিনতি করেছিলেন | 그분이 나를 위해 간청하신 줄도 모르고 | O.V. word (22:32), fine; a non-reader may hear বিনতি as "begged (someone)". Keep for the echo. | LOW | (optional) না জেনেই যে, তিনি আমার জন্য প্রার্থনা করেছিলেন |
| text.blurb | …কিছুই পাননি। … আর যে তাঁকে তিন বার অস্বীকার করেছিল, তাকে কখনো ছেড়ে যাননি। | 베드로는 … 얻지 못하셨다(존칭). … 그를 세 번 부인한 자(비존칭)를 … | Peter honorific in sentence 1 (পাননি), non-honorific in sentence 2 (করেছিল/তাকে) — inconsistent. | LOW | পিতর সারা রাত পরিশ্রম করেও কিছুই পাননি। যীশু সেই খালি নৌকায় উঠলেন — আর যিনি তাঁকে তিন বার অস্বীকার করেছিলেন, সেই পিতরকে তিনি কখনো ছেড়ে যাননি। |
| L15 | তবু কুকুড়া ডাকার আগে তিন বার | 그런데 닭이 울기 전에 세 번 | Translator flag — keep (O.V. word). | OK | — |
| L19 | বাইরে গিয়ে অত্যন্ত রোদন করলাম | 밖에 나가 몹시 통곡했네 | Translator flag — keep (O.V. 22:62). | OK | — |

Text values: natural. Digits ASCII — the site pack's prose uses Bengali digits (৬৬, ১৯৪৭) but the existing YouTube texts (`motion/youtube/lang/bn.json`: "14 মিনিট") use ASCII; staying with the YouTube convention is fine.

---

## ta — Tamil (O.V. BSI) — verdict: **ready after 2 MED fixes** (0 HIGH · 2 MED · 1 LOW)

Echo check vs fetched O.V.: இராமுழுவதும் … பிரயாசப்பட்டும் (5:5) · உம்முடைய வார்த்தையின்படியே வலையைப் போடுகிறேன் (5:5) · நான் பாவியான மனுஷன் (5:8) · எல்லாவற்றையும் விட்டு, அவருக்குப் பின்சென்றார்கள் (5:11) · சாவிலும் … ஆயத்தமாயிருக்கிறேன் (22:33) · சேவல் கூவுகிறதற்கு முன்னே … மூன்றுதரம் (22:34) · திரும்பி … நோக்கிப் பார்த்தார் (22:61) · வெளியே போய், மனங்கசந்து அழுதான் (22:62) · உனக்காக வேண்டிக்கொண்டேன் (22:32) · நெருப்பண்டையிலே குளிர்க்காய்ந்து (MRK 14:54; lyric uses modern spelling குளிர்காய் — fine) · கரிநெருப்பு (21:9) · போஜனம் (21:12) · நீ என்னை நேசிக்கிறாயா (21:17) — faithful.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| L03 | எல்லாம் விட்டுத் திரும்ப நினைத்த விடியலில், | 모든 것을 버리고 돌아가려던 새벽에 | எல்லாம் விட்டு ≈ refrain L12 எல்லாவற்றையும் விட்டு (Luke 5:11 call); Korean = give up. | MED | மனம் தளர்ந்து திரும்ப நினைத்த விடியலில், |
| L17 | அவரை அறியேன் என்றேன் | 그분을 알지 못한다고 했네 | O.V. honors Jesus (அவர்) everywhere but Peter's denial is «அவனை அறியேன்» (22:57) — keep the Bible's own drop; quote it. | MED | “அவனை அறியேன்” என்றேன் |
| text (title_single/loop/short, intro, short_from) | மையப் பாடல் | 중심 노래 | Understandable with (OST); "தீம் பாடல்" is the search term Tamil viewers use. | LOW | (optional) தீம் பாடல் |

---

## ne — Nepali (NNRV) — verdict: **ready** (0 HIGH · 0 MED · 2 LOW)

Echo check vs fetched NNRV: रातभरि मेहनत गरेर (5:5) · तपाईंको वचनअनुसार … जाल हान्नेछु (5:5) · म पापी मानिस हुँ (5:8) · सबै थोक त्यागे, र उहाँको पछि लागे (5:11) · मृत्युसम्मै जान तयार छु (22:33) · भाले बास्न अघि … तीन पल्ट (22:34/61) · म उहाँलाई चिन्दिनँ (22:57 — NNRV itself is honorific, L17 matches exactly) · फर्केर … हेर्नुभयो (22:61) · बाहिर निस्केर धुरुधुरु रोए (22:62) · तिम्रो निम्ति प्रार्थना गरें (22:32) · आगो ताप्न (MRK 14:54) · कोइलाको भुङ्ग्रो (21:9) · के तिमी मलाई प्रेम गर्छौ? (21:17) · नाउँ (19:38 spelling confirmed) — all faithful.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| L03 | सबै छोडेर फर्कन लागेको बिहानीमा, | 다 버리고 돌아가려던 새벽에 | "leave all" close to L12 सबै थोक त्यागेर; Korean = give up. | LOW | हार मानेर फर्कन लागेको बिहानीमा, |
| text.read_link | NNRV मा पढ्नुहोस् | NNRV로 읽기 | Abbreviation alone is opaque to older viewers; YouVersion's own name is now verified. | LOW | नेपाली नयाँ संशोधित संस्करण (NNRV) मा पढ्नुहोस् |
| text (मूल गीत / यूहन्ना without ZWJ) | — | — | Translator flags — fine as is. | OK | — |

---

## Counts

| lang | HIGH | MED | LOW |
|---|---|---|---|
| ar | 0 | 1 (L03) | 4 |
| fa | 0 | 0 | 3 |
| hi | 0 | 1 (L03) | 0 |
| bn | 0 | 1 (L17) | 3 |
| ta | 0 | 2 (L03, L17) | 1 |
| ne | 0 | 0 | 2 |

No theology problems found: Peter's denial, Jesus' turning look, his prayer for Peter, the threefold question and the King calling an
empty-handed sinner are carried faithfully in all six.
