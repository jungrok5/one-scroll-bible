# 「빈손」 (theme song of 「하나님 나라」) — lyric caption native review: pl · ru · tr · uz · id

Reviewer: one native-speaking evangelical/Reformed Bible teacher and lyricist per language. Report only: no language file was edited.
Sources: `motion/films/kingdom/sound/theme/lyrics.json` + `i18n/ko.json` (Korean source, echo verses) · `i18n/en.json` (reviewed English) ·
`i18n/<code>.json` · the translator's `i18n/backtr-<code>.md` · `mv-lyrics.json` (caption times) · site packs `i18n/<code>.json` (yv, `books`).
Audience: Christians 55+ who don't know the Bible well, reading these lines as captions under the Korean song.

Echo verses fetched with `fetch-verse.mjs` (pl yv 132 Biblia Gdańska · ru 400 Синодальный · tr 170 Kutsal Kitap Yeni Çeviri · uz 1939 OʻzbMK · id 306 TB):
LUK 5:3, 5–8, 11 · 22:32–34, 55–57, 60–62 · JHN 21:9, 12, 15–17 · MRK 1:15 · MAT 25:34. Every echo phrase the translators cite matches the fetched text,
apart from the uz L14 pronoun noted below. Book names in `read_refs` match each site pack's `books` table (Ewangelia Łukasza/Jana · Луки/Иоанна ·
Luka/Yuhanna · Luqo/Yuhanno · Lukas/Yohanes). Digits are Western, which is right for all five.

Reading speed: I used the shortest time each line is on screen (`mv-lyrics.json`). Up to about 16 characters a second counts as fine for this audience, 16–17 as LOW, and over 17 as MED.
Lines over 15 cps: pl L03 17.5 · uz L14 17.1 · uz L03 16.5 · ru L18 16.3 · id L03 15.5 · pl L18 15.2 · ru L03 15.2. Everything else is under 15.

## Points that apply to all five languages

- **L11 "with me / beside me"** (przy mnie · рядом со мной · yanımda · yonimda · bersamaku). Korean 「그분이 앉아 계셨죠」 does not say it.
  It follows the reviewed English, and the picture is Luke 5:3, where Jesus sat in Simon's boat. The chorus then goes into the first person ("I follow him"),
  so "beside me" changes no meaning, and it states the song's point that he stays with the empty-handed. **Keep. No issue.**
- **L19 drops 한참을** ("for a long while"). All five use their Bible's "wept bitterly" (gorzko płakał · горько заплакал · acı acı ağladı ·
  achchiq-achchiq yigʻladi · menangis dengan sedihnya). That is a better trade than a literal "for a long time": it is the Luke 22:62 echo, and the grief comes through stronger. **Keep.**
- **L24/L27 verb echo.** Korean uses the same verb, 부르셨죠, for "called my name" (L24) and "the King called" (L27). uz (chaqirdi/chaqirdi) and
  id (memanggil/dipanggil) keep it, and ru comes close (позвал/призвал). pl (zawołał/wezwał) and tr (seslendi/çağırdı) lose it. That is LOW only, with replacements below.
- **L03 vs L12 (added at the coordinator’s request).** 「다 접고」 means *giving up*, not 「모든 걸 버려두고」 (Luke 5:11 *left everything*). The song turns from quitting at dawn to leaving everything to follow him, and if L03 already says "leave everything", that turn goes flat. Judged per language: **tr** uses the identical phrase (MED). **pl** (wszystko rzucić / Wszystko opuszczam), **ru** (всё бросить / Оставив всё) and **uz** (hammasini tashlab / Hamma narsani qoldirib) share "everything" plus a near-synonymous "leave" verb, so the overlap is real (MED). **id** uses "menyerah" (give up) and has no overlap (ok). Each replacement below is shorter than the current line.
- Theology, checked line by line in every language: the empty net and the word (Luke 5:5) · "I am a sinful man" (5:8) · leaving everything to follow (5:11) ·
  the boast and the denial by the fire (22:33–57) · **the Lord turned and looked** (22:61) · **he had prayed for me** (22:32) · the charcoal fire, breakfast,
  "Do you love me?" and three times (John 21) · an empty-handed sinner called by the King. **No HIGH issue in any language.** No line adds works or merit, and grace stays unconditional in all five.

---

## pl — Biblia Gdańska (yv 132)

**Verdict: faithful and well echoed. Fix the pronoun capitals (MED) and shorten L03 (MED) before upload.**

Translator's questions:
- **Lowercase "on" for Jesus:** this needs fixing (MED). The lyrics never name Jesus. In Korean, 그분 marks a revered person, and in Polish only a capital **On / Jego / Nim / Go** does that.
  With "on" in lowercase, L04 and L11 read as just "he", with no sign of who. Gdańska's lowercase is the Bible's own convention. Our own pl writing capitalises:
  the site pack has "On wreszcie przychodzi", "On wszystko dokonał" and "Go", and the 「그리스도」 captions have "Jego szaty". Keep lowercase only inside verbatim quotes (L17 „Nie znam go”).
- **L07 / L15 / L20 archaic forms:** "Jestem człowiek grzeszny" is also the Biblia Tysiąclecia wording of Łk 5:8, so it is well known. "kur" lives on in the idiom "zanim kur zapieje".
  "trzykroć" is clear. "**prosił za mną**" is the wording of every Polish Bible at Łk 22:32 (BT "prosiłem za tobą"), and it is read as "interceded for me", which is right.
  It is not quite the everyday "modlił się", but it is not a misreading. Adding "On" (L20 below) removes the only real ambiguity, which is the subject.
- **L23 „Miłujesz mię?”:** keep. It is verbatim J 21:16–17, and "miłujesz" is shared with BT. "mię" is old, but readers 55+ know it from Scripture and prayers.
- **L22 posiłek vs obiadujcie:** "obiadujcie" can't be used ("obiad" means lunch today). "posiłek" is fine, and BT has "posilcie się". "śniadanie" (Biblia Warszawska's word) would match the Korean 아침 more closely. Optional.

| id | current | back-translation (ko) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Przez całą noc się trudziłem, | 밤새 나는 수고했는데, | ok (Gdańska "robiąc" modernised to the same meaning) | — | — |
| L02 | a została mi tylko mokra sieć | 남은 건 젖은 그물 하나뿐 | ok | — | — |
| L03 | O świcie, gdy chciałem już wszystko rzucić i wrócić, | 새벽에, 이제 다 집어치우고 돌아가려 했을 때, | (1) "wszystko rzucić" foreshadows L12 "Wszystko opuszczam" (5:11), which flattens the turn from giving up to leaving all to follow. (2) 52 characters in 2.97 s is 17.5 cps, the fastest line in this review | MED | O świcie, gdy chciałem się poddać i wrócić, |
| L04 | on wstąpił do mojej łodzi | 그가 내 배에 올랐다 | Lowercase "on": nothing marks him as the Lord (no 그분) | MED | On wstąpił do mojej łodzi |
| L05 | Na jego słowo zapuściłem sieć | 그의 말에 그물을 내렸다 | Echo of 5:5 ok. Pronoun capital | MED | Na Jego słowo zapuściłem sieć |
| L06 | i padłem na kolana przed pełną siecią | 가득 찬 그물 앞에 무릎 꿇었다 | ok (5:8 "przypadł do kolan") | — | — |
| L07 | wyznałem: „Jestem człowiek grzeszny” | 고백했다: "나는 죄 많은 사람입니다" | ok (same wording as Gdańska and BT) | — | — |
| L08 | Czy i dziś masz puste ręce? | 오늘도 당신 손이 비어 있나요? | ok | — | — |
| L09 | Choć się starasz, wciąż za mało? | 애써도 여전히 모자란가요? | ok, natural | — | — |
| L10 | W pustej łodzi | 빈 배 안에 | ok | — | — |
| L11 | on siedział przy mnie | 그가 내 곁에 앉아 있었다 | "przy mnie" ok (see all-language note). Pronoun capital | MED | On siedział przy mnie |
| L12 | Wszystko opuszczam | 모든 것을 버리고 | ok (5:11 "wszystko opuściwszy") | — | — |
| L13 | i idę za nim | 그를 따라갑니다 | Pronoun capital | MED | i idę za Nim |
| L14 | Mówiłem, że pójdę z nim i na śmierć, | 그와 함께 죽음에라도 가겠다 말했는데, | Echo of 22:33 ok. Pronoun capital | MED | Mówiłem, że pójdę z Nim i na śmierć, |
| L15 | a zanim kur zapiał — aż trzykroć, | 닭이 울기 전에 — 세 번이나, | ok. The fragment reads well on its own | — | — |
| L16 | grzejąc się przy ogniu, | 불 곁에서 몸을 녹이며, | ok | — | — |
| L17 | mówiłem: „Nie znam go” | "나는 그를 모른다" 말했다 | ok. Verbatim 22:57, so keep the lowercase inside the quote | — | — |
| L18 | Gdy Pan, obróciwszy się, spojrzał na mnie, | 주께서 돌이켜 나를 보셨을 때, | ok (verbatim 22:61, 15.2 cps) | — | — |
| L19 | wyszedłem precz i gorzko płakałem | 밖으로 물러 나가 슬피 울었다 | "precz" is Gdańska. Today it sounds like "away!/get out", which jars a little. The echo is "gorzko płakał" | LOW | wyszedłem i gorzko płakałem |
| L20 | nie wiedząc, że prosił za mną | 그가 나를 위해 간구한 줄 모르고 | Correct ("interceded", every Polish Bible). Adding the subject makes clear it is the Lord, and puts the capital in | LOW | nie wiedząc, że On prosił za mną |
| L21 | Na brzegu żarzące się węgle, | 바닷가에 이글거리는 숯, | ok (Jn 21:9 "węgle") | — | — |
| L22 | a posiłek już gotowy | 식사는 이미 준비되어 있고 | ok. "śniadanie" is closer to 아침 and the dawn scene | LOW | a śniadanie już gotowe |
| L23 | „Miłujesz mię?” | "나를 사랑하느냐?" | ok, verbatim | — | — |
| L24 | trzykroć zawołał mnie po imieniu | 세 번 내 이름을 불렀다 | ok | — | — |
| L25 | Z pustymi rękami przychodzę — tak, jak jestem | 빈손으로 나아갑니다 — 있는 그대로 | ok. It recalls the Polish hymn "Tak, jak jestem" | — | — |
| L26 | Grzesznika z pustymi rękami | 빈손인 죄인을 | ok | — | — |
| L27 | wezwał Król tego królestwa | 그 나라의 왕이 소환했다(불러들였다) | Fine, but "wezwać" has a formal, summons-like tone, and it loses the echo of L24 "zawołał" | LOW | zawołał Król tego królestwa |

text: all keys natural, and the book names match the pack. One MED goes with the pronoun fix:

| key | current | issue | severity | replacement |
|---|---|---|---|---|
| blurb | … nie opuścił człowieka, który trzykroć się go zaparł. | Our own writing, so capitalise as in the site pack | MED | Piotr trudził się całą noc i nic nie złowił. Jezus wstąpił do tej pustej łodzi — i nie opuścił człowieka, który trzykroć się Go zaparł. |

---

## ru — Синодальный перевод (yv 400)

**Verdict: very good. Every echo is verbatim Synodal and every pronoun for Jesus is capitalised. One MED (L03 overlapping L12), the rest LOW.**

Translator's questions:
- **«Царство Божие» vs «Царствие»:** keep «Царство Божие». The Synodal text has both forms, the site ru pack title uses «Царство Божие», and it is the normal form today.
  «Царствие Божие» stays only inside the verbatim Mk 1:15 quote.
- **L21 «Разложенный огонь»:** keep. It is the Synodal word at Jn 21:9 and is clear ("a fire that had been built"). It also echoes L16 «у огня», so the two fires are paired just as 불/숯불 are in Korean.
- **L22 трапеза:** fine and dignified for church readers. «завтрак» would match 아침 more closely. Optional.

| id | current | back-translation (ko) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Всю ночь я трудился, | 밤새 나는 수고했고, | ok (5:5) | — | — |
| L02 | а осталась лишь мокрая сеть | 남은 건 젖은 그물뿐 | ok | — | — |
| L03 | На рассвете хотел я всё бросить и уйти домой, | 새벽에 다 내던지고 집에 가려 했는데, | «всё бросить» (quit it all) is close to L12 «Оставив всё» (5:11 leaving all to follow), so the turn from giving up to leaving everything goes flat | MED | На рассвете хотел я сдаться и уйти домой, |
| L04 | но Он вошёл в мою лодку | 그런데 그분이 내 배에 들어오셨다 | ok (5:3 «Войдя в одну лодку») | — | — |
| L05 | По слову Его я закинул сеть | 그분 말씀대로 그물을 던졌다 | ok (5:5) | — | — |
| L06 | и пал на колени перед полной сетью | 가득 찬 그물 앞에 무릎 꿇었다 | ok | — | — |
| L07 | и сказал: «Я человек грешный» | 그리고 말했다: "나는 죄 많은 사람입니다" | 고백 becomes a plain "said". It also repeats «и» at the start of L06 and L07 | LOW | и признался: «Я человек грешный» |
| L08 | И сегодня руки твои пусты? | 오늘도 당신 손은 비었나요? | ok | — | — |
| L09 | Как ни стараешься — всё не хватает? | 아무리 애써도 늘 모자란가요? | Understandable, but «всё не хватает» has no object and is a bit loose | LOW | Как ни стараешься — всё мало? |
| L10 | В пустой лодке | 빈 배 안에 | ok | — | — |
| L11 | Он сидел рядом со мной | 그분이 내 옆에 앉아 계셨다 | ok (see all-language note) | — | — |
| L12 | Оставив всё, | 모든 것을 남겨 두고, | ok (5:11) | — | — |
| L13 | я следую за Ним | 나는 그분을 따라간다 | ok (5:11) | — | — |
| L14 | Говорил, что пойду с Ним и на смерть, | 그분과 함께 죽음에라도 가겠다 말했는데, | ok (22:33). «пойду» makes the "I" clear | — | — |
| L15 | но прежде чем пропел петух, трижды, | 닭이 울기 전에, 세 번, | ok | — | — |
| L16 | греясь у огня, | 불가에서 몸을 녹이며, | ok | — | — |
| L17 | я отрёкся: «Не знаю Его» | 나는 부인했다: "그를 모른다" | ok. «отрёкся» is the Synodal verb and makes the denial clear | — | — |
| L18 | Когда Господь, обратившись, взглянул на меня, | 주께서 돌이켜 나를 바라보셨을 때, | Verbatim 22:61, but 16.3 cps. Keep it if the timing can't change, since it is the key echo | LOW | (keep), or if pressed: Когда Господь взглянул на меня, |
| L19 | я вышел вон и горько заплакал | 나는 밖으로 나가 슬피 울었다 | ok, verbatim | — | — |
| L20 | не зная, что Он молился обо мне | 그분이 나를 위해 기도하신 줄 모르고 | ok (22:32) | — | — |
| L21 | Разложенный огонь на берегу, | 바닷가에 피워 놓은 불, | ok, Synodal word | — | — |
| L22 | и трапеза уже готова | 식사가 이미 차려져 있고 | ok. «завтрак» is closer to 아침 | LOW | и завтрак уже готов |
| L23 | «Любишь ли ты Меня?» | "네가 나를 사랑하느냐?" | ok, verbatim | — | — |
| L24 | трижды Он позвал меня по имени | 세 번 그분이 내 이름을 부르셨다 | ok | — | — |
| L25 | Как есть, с пустыми руками, я прихожу | 있는 그대로, 빈손으로 나아갑니다 | ok. The gender-neutral «Как есть» is a good choice | — | — |
| L26 | Грешника с пустыми руками | 빈손인 죄인을 | ok | — | — |
| L27 | призвал Царь того Царства | 그 나라의 왕이 부르셨다 | ok (Mt 25:34 «Царь … Царство») | — | — |

text: all ok. «Главная песня фильма» is understandable. «Заглавная песня» is slightly more idiomatic, but no change is needed.

---

## tr — Kutsal Kitap Yeni Çeviri (yv 170)

**Verdict: excellent. Echoes are verbatim, the "O" capital convention is followed, and the wording is natural. One MED (L03 repeats L12), the rest LOW.**

Translator's questions:
- **"o Egemenliğin Kralı":** keep. In this Bible the Kingdom of God *is* "Tanrı'nın Egemenliği" (Mk 1:15), and Mt 25:34 puts "Kral" and "egemenlik" in the same sentence.
  The capital E plus "o" points back to the film's title, just as 「그 나라」 does. On its own, "egemenlik" can sound like "sovereignty", but readers of this Bible know the term.
- **L22 kahvaltı:** right. The scene is at dawn (Jn 21:4 "sabah olurken"), and the Bible's "yemek yiyin" adds nothing for a caption.
- Note that L19 matches 22:61–62, which this edition prints as one block (the fetch returns the same text for both verses).

| id | current | back-translation (ko) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Bütün gece çabaladım, | 밤새 애썼다, | ok (5:5) | — | — |
| L02 | elimde kalan tek şey ıslak bir ağdı | 내 손에 남은 유일한 것은 젖은 그물 하나였다 | ok. "elimde" is a nice tie to empty hands | — | — |
| L03 | Şafakta her şeyi bırakıp dönecekken | 새벽에 모든 걸 내려놓고 돌아가려던 참에 | Uses exactly the same phrase as L12 "Her şeyi bırakıp" (5:11, leaving all *to follow*). Here it means quitting, so the same words carry opposite senses and the turn goes flat | MED | Şafakta artık pes edip dönecekken |
| L04 | O, tekneme bindi | 그분이 내 배에 오르셨다 | ok. The comma correctly blocks reading "o tekne" ("that boat") | — | — |
| L05 | O'nun sözü üzerine ağları attım | 그분 말씀에 따라 그물을 던졌다 | ok (5:5) | — | — |
| L06 | dolu ağların önünde diz çöktüm | 가득 찬 그물 앞에 무릎 꿇었다 | ok | — | — |
| L07 | “Ben günahlı bir adamım” diye itiraf ettim | "나는 죄 많은 사람입니다" 하고 고백했다 | ok, verbatim | — | — |
| L08 | Bugün de ellerin boş mu? | 오늘도 네 손은 비었니? | ok | — | — |
| L09 | Ne kadar çabalasan da hep yetmiyor mu? | 아무리 애써도 늘 모자라니? | ok | — | — |
| L10 | Bomboş teknede | 텅 빈 배에서 | ok | — | — |
| L11 | O yanımda oturuyordu | 그분이 내 곁에 앉아 계셨다 | ok | — | — |
| L12 | Her şeyi bırakıp | 모든 것을 버려두고 | ok (5:11) | — | — |
| L13 | O'nun ardından gidiyorum | 그분 뒤를 따라간다 | ok (5:11) | — | — |
| L14 | “Seninle ölüme de gitmeye hazırım” demiştim, | "당신과 함께 죽음에라도 갈 준비가 되었습니다" 했었는데, | ok (22:33, direct speech kept in the second person) | — | — |
| L15 | ama horoz ötmeden üç kez, | 그러나 닭이 울기 전 세 번, | ok | — | — |
| L16 | ateşin başında ısınırken, | 불가에서 몸을 녹이면서, | ok | — | — |
| L17 | “O'nu tanımıyorum” dedim | "나는 그를 모릅니다" 했다 | ok (22:57) | — | — |
| L18 | Rab dönüp bana baktığında, | 주께서 돌아서서 나를 보셨을 때, | ok (22:61) | — | — |
| L19 | dışarı çıkıp acı acı ağladım | 밖에 나가 몹시 슬피 울었다 | ok | — | — |
| L20 | benim için dua ettiğini bilmeden | 그분이 나를 위해 기도하신 줄 모르고 | ok (22:32) | — | — |
| L21 | Kıyıda yanan bir kömür ateşi, | 바닷가에 타오르는 숯불, | ok, verbatim Jn 21:9 | — | — |
| L22 | kahvaltı hazırlanmış, bekliyor | 아침 식사가 차려져 기다리고 있다 | ok | — | — |
| L23 | “Beni seviyor musun?” | "나를 사랑하느냐?" | ok, verbatim | — | — |
| L24 | üç kez adımla seslendi bana | 세 번 내 이름으로 나를 부르셨다 | Natural. "seslendi" breaks the Korean echo with L27 "çağırdı" (both 부르셨죠) | LOW | üç kez adımla çağırdı beni |
| L25 | Olduğum gibi, boş ellerle geliyorum | 있는 그대로, 빈손으로 나아갑니다 | ok | — | — |
| L26 | Eli boş bu günahkârı | 빈손인 이 죄인을 | ok | — | — |
| L27 | o Egemenliğin Kralı çağırdı | 그 나라의 왕이 부르셨다 | ok (see above) | — | — |

text: all ok. "Tanrı'nın Egemenliği" is the Bible's form, the channel name matches the site, and "1 Saat Kesintisiz" is the usual YouTube wording. The blurb's "hiçbir şey tutamadı" is a nice echo of 5:5.

---

## uz — Muqaddas Kitob, OʻzbMK (yv 1939)

**Verdict: faithful, warm and well echoed. Two MED: L03 overlaps L12, and in L14 the pronoun inside the quote is wrong and the line is slow to read.**

Translator's questions:
- **Title "Boʻsh qoʻllar" (plural) vs idiom "boʻsh qoʻl bilan":** keep. As a title the plural reads well, and it matches the chorus line L08 "qoʻllaringiz boʻshmi?". The idiom stays singular where it belongs (L25 "boʻsh qoʻl bilan", L26 "Qoʻli boʻsh").
- **siz in L08–L09:** keep. Addressing viewers 55+ with siz is the respectful norm. Jesus' "Sen" in L23 is verbatim and is a different speaker, so the two don't clash.
- **ʻ / ʼ:** correct. Every oʻ/gʻ uses U+02BB ʻ, the only ʼ (U+02BC) is in "sunʼiy", and there are no ASCII apostrophes. This matches OʻzbMK's own text.

| id | current | back-translation (ko) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Tun boʻyi astoydil harakat qildim, | 밤새 힘껏 애썼다, | ok, verbatim 5:5 | — | — |
| L02 | qoʻlimda faqat hoʻl toʻr qoldi | 내 손엔 젖은 그물만 남았다 | ok | — | — |
| L03 | Tongda hammasini tashlab, qaytmoqchi boʻlganimda, | 새벽에 다 내던지고 돌아가려 할 때, | (1) "hammasini tashlab" is close to L12 "Hamma narsani qoldirib" (5:11), which flattens the turn from giving up to leaving all to follow. (2) 16.5 cps. "umidni uzib" means *giving up hope*, which is exactly 다 접고 | MED | Tongda umidni uzib, qaytmoqchi boʻlganimda, |
| L04 | U qayigʻimga tushdi | 그분이 내 배에 오르셨다 | ok (5:3 "qayigʻiga tushib") | — | — |
| L05 | U aytgani uchun toʻr tashladim | 그분이 말씀하셨기에 그물을 던졌다 | ok (5:5) | — | — |
| L06 | toʻla toʻr oldida tiz choʻkdim | 가득 찬 그물 앞에서 무릎 꿇었다 | ok (5:8 "tiz choʻkib") | — | — |
| L07 | “Men gunohkor insonman”, deb tan oldim | "나는 죄인입니다" 하고 고백했다 | ok, verbatim | — | — |
| L08 | Bugun ham qoʻllaringiz boʻshmi? | 오늘도 당신 손은 비었나요? | ok | — | — |
| L09 | Qancha urinsangiz ham, hamon yetmayaptimi? | 아무리 애써도 아직 모자란가요? | ok | — | — |
| L10 | Bomboʻsh qayiqda | 텅 빈 배에서 | ok | — | — |
| L11 | U yonimda oʻtirardi | 그분이 내 곁에 앉아 계셨다 | ok | — | — |
| L12 | Hamma narsani qoldirib, | 모든 것을 남겨 두고, | ok (5:11) | — | — |
| L13 | Unga ergashaman | 그분을 따라갑니다 | ok (5:11) | — | — |
| L14 | “U bilan oʻlimga ham borishga tayyorman”, degan edim, | "그분과 함께 죽음에라도 갈 준비가 됐다" 했었는데, | Peter's words are in quotation marks (direct speech) but say "U bilan" ("with *Him*"). The Bible and the tr version have him speaking *to* Jesus: "Siz bilan". The line is also the longest in uz (53 characters, 17.1 cps) | MED | “Siz bilan oʻlimga ham tayyorman”, degan edim, |
| L15 | biroq xoʻroz qichqirmasdan oldin uch marta, | 그러나 닭이 울기 전 세 번, | ok (22:34) | — | — |
| L16 | gulxanda isinib oʻtirib, | 모닥불에 몸을 녹이며 앉아, | Understandable. "gulxan yonida" is clearer and is the Bible's own phrase (22:56) | LOW | gulxan yonida isinib, |
| L17 | “Men Uni tanimayman”, dedim | "나는 그를 모릅니다" 했다 | ok, verbatim 22:57 | — | — |
| L18 | Rabbimiz oʻgirilib menga qaraganida, | 우리 주님이 돌아서서 나를 보셨을 때, | ok (22:61) | — | — |
| L19 | tashqariga chiqib, achchiq-achchiq yigʻladim | 밖으로 나가 몹시 슬피 울었다 | ok | — | — |
| L20 | U men uchun ibodat qilganini bilmay | 그분이 나를 위해 기도하신 줄 모르고 | ok (22:32) | — | — |
| L21 | Qirgʻoqda yongan koʻmir, | 바닷가에 타는 숯, | ok (Jn 21:9) | — | — |
| L22 | nonushta tayyorlab qoʻyilgan | 아침이 차려져 있었다 | ok (Jn 21:12 "nonushta") | — | — |
| L23 | “Sen Meni yaxshi koʻrasanmi?” | "네가 나를 사랑하느냐?" | ok, verbatim | — | — |
| L24 | uch marta ismimni aytib chaqirdi | 세 번 내 이름을 부르며 부르셨다 | ok | — | — |
| L25 | Shu holimcha, boʻsh qoʻl bilan kelaman | 이 모습 그대로, 빈손으로 나아갑니다 | ok | — | — |
| L26 | Qoʻli boʻsh gunohkorni | 빈손인 죄인을 | ok. The context rules out the "free/idle" sense of qoʻli boʻsh | — | — |
| L27 | oʻsha Shohlikning Shohi chaqirdi | 그 나라의 왕이 부르셨다 | ok, and it keeps the echo with L24 | — | — |

text: all ok. "Xudoning Shohligi" is the Bible's form. "uch marta tondi" uses the Bible's word (22:61 "tonasan"). The channel name matches the site.

---

## id — Terjemahan Baru (yv 306)

**Verdict: excellent. It is the closest to TB of the five, with many lines verbatim. Only LOW polish.**

Translator's questions:
- **"Tangan Hampa":** right. It is the idiom ("pulang dengan tangan hampa", coming home with nothing, which is Peter's night), and it avoids "tangan kosong" (bare-handed / karate).
- **L06 "tersungkur" vs kneel:** keep. It is TB 5:8, and church readers know "tersungkur" as reverent falling-down. It is a little stronger than 무릎 꿇고, but the meaning is the same.
- **L27 passive:** keep. "Orang berdosa … ini / dipanggil oleh Raja Kerajaan itu" keeps the Korean order (sinner first, King last), is natural Indonesian, and keeps the L24 echo (memanggil/dipanggil).

| id | current | back-translation (ko) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Sepanjang malam aku bekerja keras, | 밤새도록 나는 애써 일했다, | ok (5:5) | — | — |
| L02 | yang tersisa hanya sebuah jala basah | 남은 것은 젖은 그물 하나뿐 | ok | — | — |
| L03 | Saat fajar, ketika hendak menyerah dan pulang, | 새벽에, 포기하고 집에 가려던 때, | ok (15.5 cps). "menyerah" means give up, so there is no overlap with L12 | — | — |
| L04 | Ia naik ke perahuku | 그분이 내 배에 오르셨다 | ok (5:3) | — | — |
| L05 | Karena Ia menyuruhnya, kutebarkan jala | 그분이 시키셨기에 그물을 던졌다 | ok (5:5) | — | — |
| L06 | dan di depan jala yang penuh aku tersungkur | 가득 찬 그물 앞에 나는 엎드러졌다 | ok (5:8) | — | — |
| L07 | kuakui: “Aku ini seorang berdosa” | 고백했다: "나는 죄인입니다" | ok, verbatim | — | — |
| L08 | Apakah hari ini pun tanganmu hampa? | 오늘도 네 손이 비었니? | ok | — | — |
| L09 | Walau berusaha keras, selalu tak cukup? | 애써도 늘 모자라니? | ok | — | — |
| L10 | Di perahu yang kosong itu | 그 빈 배에 | ok | — | — |
| L11 | Ia duduk bersamaku | 그분이 나와 함께 앉아 계셨다 | ok | — | — |
| L12 | Kutinggalkan segala sesuatu, | 모든 것을 버려두고, | ok (5:11) | — | — |
| L13 | lalu mengikut Dia | 그분을 따라간다 | ok (5:11 "lalu mengikut Yesus") | — | — |
| L14 | Kubilang aku bersedia mati bersama-Nya, | 그분과 함께 죽을 각오가 됐다고 (내가) 말했지 | "Kubilang" is colloquial (bilang), a register below the rest of the song and below TB | LOW | Kataku, aku bersedia mati bersama-Nya, |
| L15 | tetapi sebelum ayam berkokok, tiga kali, | 그러나 닭이 울기 전, 세 번, | ok | — | — |
| L16 | sambil menghangatkan diri di dekat api, | 불 가까이에서 몸을 녹이며, | ok | — | — |
| L17 | kukatakan: “Aku tidak kenal Dia” | 말했다: "나는 그를 모른다" | ok, verbatim | — | — |
| L18 | Ketika Tuhan berpaling memandang aku, | 주께서 돌이켜 나를 바라보셨을 때, | ok (22:61) | — | — |
| L19 | aku pergi ke luar dan menangis dengan sedihnya | 나는 밖으로 나가 슬피 울었다 | ok, verbatim | — | — |
| L20 | tanpa tahu Ia telah berdoa untukku | 그분이 나를 위해 기도하신 줄 모르고 | ok (22:32) | — | — |
| L21 | Api arang di tepi pantai, | 바닷가의 숯불, | ok (Jn 21:9) | — | — |
| L22 | sarapan telah disiapkan | 아침이 차려져 있었다 | ok (Jn 21:12 "sarapanlah") | — | — |
| L23 | “Apakah engkau mengasihi Aku?” | "네가 나를 사랑하느냐?" | ok, verbatim | — | — |
| L24 | tiga kali Ia memanggil namaku | 세 번 그분이 내 이름을 부르셨다 | ok | — | — |
| L25 | Apa adanya, dengan tangan hampa aku datang | 있는 그대로, 빈손으로 나는 나아간다 | ok | — | — |
| L26 | Orang berdosa yang bertangan hampa ini | 빈손인 이 죄인이 | ok | — | — |
| L27 | dipanggil oleh Raja Kerajaan itu | 그 나라의 왕에게 부르심을 받았다 | ok | — | — |

text:

| key | current | issue | severity | replacement |
|---|---|---|---|---|
| loop / title_loop | Diputar 1 jam · "Tangan Hampa — Diputar 1 Jam \| …" | Understandable, but Indonesian YouTube says "1 Jam Nonstop" (e.g. "Lagu Rohani 1 Jam Nonstop"), which is also what people search for | LOW | loop: "1 jam nonstop" · title_loop: "Tangan Hampa — 1 Jam Nonstop \| Lagu Tema Film “Kerajaan Allah” (OST) · Lirik" |

All other text keys are ok. "Kerajaan Allah" is the TB/site form, and the blurb echoes 5:5 "tidak menangkap apa-apa".

---

## Summary

| lang | HIGH | MED | LOW |
|---|---|---|---|
| pl | 0 | 7 (L03, L04, L05, L11, L13, L14, text.blurb) | 4 (L19, L20, L22, L27) |
| ru | 0 | 1 (L03) | 4 (L07, L09, L18, L22) |
| tr | 0 | 1 (L03) | 1 (L24) |
| uz | 0 | 2 (L03, L14) | 1 (L16) |
| id | 0 | 0 | 2 (L14, text.loop/title_loop) |
