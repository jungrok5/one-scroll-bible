# 「그만하고 싶은가요」 (love, Elijah · 1 Kings 19) — native review: es · pt-BR · fr · it · de

One reviewer per language, each a native-speaking evangelical/Reformed Bible teacher and lyricist. This is a report only; no language file was edited.

Sources:
- `motion/films/love/sound/theme/lyrics.json` (ids, `echo`)
- `i18n/ko.json` (source) and `i18n/en.json` (reviewed meaning)
- `i18n/<code>.json` and `i18n/backtr-<code>.md`
- `song.json` → `translate_notes`
- site packs `i18n/<code>.json` (yv, `ui.version`, `books`, `bookopt.sep`, hero title)

Audience: Christians aged 55+ who don't know the Bible well and read these lines as captions under the Korean song.

## Checks run on all five languages

**Verse check.** I fetched every echo verse again with `fetch-verse.mjs`. Versions: es 149 RVR1960 · pt-BR 212 ARC · fr 93 LSG · it 122 NR · de 51 Luther 1912.
Verses fetched: 1KI 19:4, 5, 6, 8, 9, 10, 11, 12, 13, 14 · MAT 27:45, 46.

Every echo line uses its own Bible's wording:
- **19:4** "It is enough": Basta ya / Já basta / C'est assez ! / Basta! / Es ist genug
- **19:4–5** broom tree: enebro / zimbro / genêt / ginestra / Wacholder
- **19:5** "Arise and eat": Levántate, come / Levanta-te e come / Lève-toi, mange / Àlzati e mangia / Steh auf und iß!
- **19:6** cake and jar:
  - es: torta cocida · vasija de agua
  - pt-BR: pão cozido · botija de água
  - fr: gâteau cuit · cruche d'eau
  - it: focaccia cotta · brocca d'acqua
  - de: geröstetes Brot · Kanne mit Wasser
- **19:9** cave: cueva / caverna / caverne / spelonca / Höhle
- **19:10** "I only am left": sólo yo he quedado / eu fiquei só / je suis resté, moi seul / sono rimasto io solo / ich bin allein übriggeblieben
- **19:12** the low whisper: un silbo apacible y delicado / uma voz mansa e delicada / un murmure doux et léger / un mormorio di vento leggero / ein stilles, sanftes Sausen
- **19:9/13** God's question, with the name Elijah left out as in the Korean: ¿Qué haces aquí? / Que fazes aqui? / Que fais-tu ici ? / Che fai qui? / Was machst du hier?
  - de takes the 19:9 wording. Luther 19:13 reads "Was hast du hier zu tun". Using 19:9 is fine, as the translator note says.
- **Horeb**: Horeb / Horebe (ARC spelling, correct) / Horeb / Oreb (NR, correct) / Horeb

**Book names and references** match each site pack's `books` and `bookopt.sep`: 1 Reyes / 1 Reis / 1 Rois / 1 Re / 1. Könige; Mateo / Mateus / Matthieu / Matteo / Matthäus; ":" everywhere and "," in de. Digits are Latin, which is correct for all five.

**Channel names** match each site's hero title, and the earlier song 「빈손」 uses the same ones.

**fr typography**: 41 U+00A0 before ? ! : » and inside « ». No plain space comes before French punctuation. Fine.

**Caption timing.** I measured each line against its shortest cue in `mv-lyrics.json`. Every line is at or under 14 characters a second.
- The tightest line is fr L18: 53 characters in a 3.8 s cue = 14.0 cps.
- Next are es L19 (11.7), pt-BR L27 (11.8) and it L18 (12.1).

The lines that run across captions all read correctly as one sentence, and each fragment also makes sense on its own: L05→L06, L10→L11, L12→L13, L14→L17, L18→L20, L21→L24, L26→L28.

**Titles.** All `title_*` are under 100 characters. The longest is fr title_loop at 88.

**The title / L08 「그만하고 싶은가요」.** All five keep it a gentle question about weariness: es ¿Quieres rendirte? · pt-BR Você quer desistir? · fr Tu veux baisser les bras ? · it Vuoi arrenderti? · de Willst du aufgeben?
- None reads as suicide or as quitting a job.
- With L09 right after it ("Do you feel alone?"), none reads as a rebuke.
- fr *baisser les bras* is the most idiomatic and tender of the five.
- es *rendirse* and de *Willst du* each have a small shade, noted as LOW below. Neither needs a change.

**Theology holds in all five.** God's care comes before any word to Elijah: a touch, food and rest (L05–L07). God speaks in the whisper, not in the wind, earthquake or fire (L18–L20). Despair is never scolded: L17 is a lament or pouring-out (*me lamenté*, *desabafei*, *me suis-je plaint*, *mi sono lamentato*, *klagte ich*), not a sin. Wanting to die is never glamorised: L04 keeps only "It is enough", as the Korean does.

The cross lines (L21–L24) say that Jesus was truly left alone in the darkness so that I would never be alone. Each language reuses its L16 verb for this (*quedó solo*, *ficou só*, *resté seul*, *rimasto solo*, *allein*), which deliberately echoes Elijah's "I only am left". That matches the Korean 「남았다고 / 남으신 분」.

The God pronouns are capitalised consistently in every file:
- es: Él · Aquel
- pt-BR: Ele · Aquele
- fr: Il · Lui · Celui
- it: Lui · Colui
- de: Er · Ihm

**Totals: HIGH 0 · MED 1 · LOW 11.**

| lang | HIGH | MED | LOW | HIGH/MED ids |
|---|---|---|---|---|
| es | 0 | 0 | 3 | — |
| pt-BR | 0 | 1 | 1 | text.intro |
| fr | 0 | 0 | 3 | — |
| it | 0 | 0 | 0 | — |
| de | 0 | 0 | 4 | — |

---

## es — Reina-Valera 1960 (yv 149)

**Verdict: ready — no HIGH/MED.** The lyrics follow RVR1960 word for word on every echo line, including RVR's accented *sólo*. The Spanish is natural and reads well as captions.

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Después de dar todas mis fuerzas, | 내 모든 힘을 다 주고 나서 | Faithful. | — | — |
| L02 | miré a mi alrededor: era el desierto. | 주위를 둘러보니 광야였죠 | RVR 19:4 "desierto". | — | — |
| L03 | A la sombra de un enebro | 로뎀나무 그늘 아래 | RVR "enebro". | — | — |
| L04 | lloré: «Basta ya». | "이제 됐습니다" 하고 울었죠 | RVR 19:4 verbatim. The death wish is left out, as in the Korean. | — | — |
| L05 | Alguien me tocó | 누군가 나를 만졌죠 | RVR 19:5 "le tocó". | — | — |
| L06 | y me dijo: «Levántate, come». | "일어나 먹으라" 하셨죠 | RVR 19:5 verbatim. | — | — |
| L07 | A mi cabecera, una torta cocida y una vasija de agua. | 머리맡에 구운 떡과 물 한 병 | RVR 19:6 verbatim. | — | — |
| L08 | ¿Quieres rendirte? | 포기하고(손 놓고) 싶은가요? | Gentle, and not suicide, job or rebuke. In evangelical Spanish, *rendirse* also means "surrender (to God)" (*ríndete a Cristo*), and "¿Quieres rendirte?" can sound like a coach's challenge. With "La historia de Elías" and L09 beside it, the weary sense wins. Keep. Owner's option: "¿Ya no puedes más?" is the most tender Spanish phrase for exhaustion, but it shifts "want to stop" to "can't go on". | LOW | (keep) |
| L09 | ¿Te sientes solo? | 혼자라고 느끼나요? | Faithful. Generic masculine is normal. | — | — |
| L10 | Bajo el enebro | 로뎀나무 아래 | — | — | — |
| L11 | una mano me despertó. | 한 손이 나를 깨웠죠 | Faithful. | — | — |
| L12 | Aunque yo no lo dije todo, | 비록 내가 다 말하지 않았지만 | Understandable. The stressed *yo* with indicative *dije* is a little stiff. A smoother, more song-like line: "Aunque no lo dijera todo,". | LOW | Aunque no lo dijera todo, |
| L13 | Él lo sabía todo. | 그분은 다 알고 계셨죠 | Faithful. | — | — |
| L14 | Caminé cuarenta días y cuarenta noches, | 사십 일 사십 밤을 걸었죠 | RVR 19:8. | — | — |
| L15 | escondido en una cueva oscura, | 어두운 굴속에 숨어 | RVR "cueva". Reads correctly as an adjunct of L17. | — | — |
| L16 | «Sólo yo he quedado», | "나만 남았습니다" | RVR 19:10 verbatim. | — | — |
| L17 | me lamenté ante Él. | 그분 앞에 탄식했죠 | Faithful (하소연). | — | — |
| L18 | Pasaron el viento, el terremoto y el fuego, | 바람, 지진, 불이 지나갔죠 | RVR 19:11–12. | — | — |
| L19 | y luego, un silbo apacible y delicado: | 그 뒤에, 고요하고 세미한 소리 | RVR 19:12 verbatim. 11.7 cps, fine. | — | — |
| L20 | «¿Qué haces aquí?» | "네가 여기서 무엇을 하느냐?" | RVR 19:9/13. | — | — |
| L21 | En las tinieblas de la cruz, | 십자가의 어둠 속에 | RVR Mt 27:45 "tinieblas". | — | — |
| L22 | Aquel que de verdad quedó solo, | 정말로 홀로 남으신 그분이 | Faithful. Echoes L16. | — | — |
| L23 | para no dejarme nunca solo, | 나를 결코 혼자 두지 않으려고 | Faithful. | — | — |
| L24 | recorrió ese camino hasta el final. | 그 길을 끝까지 걸으셨죠 | Faithful. | — | — |
| L25 | Nunca estuve solo. | 나는 한 번도 혼자가 아니었어요 | Answers L09. | — | — |
| L26 | La mano que me despertó, | 나를 깨운 그 손이 | — | — | — |
| L27 | Aquel que conoce todo mi corazón, | 내 마음을 다 아시는 분이 | — | — | — |
| L28 | hoy también me levanta. | 오늘도 나를 일으켜요 | — | — | — |
| text.title_* | ¿Quieres rendirte? \| La historia de Elías · 1 Reyes 19 · Letra (62/80/73) | — | Natural. | — | — |
| text.blurb | …Elías se dejó caer y dijo: «Basta ya»… silbo apacible y delicado. | — | Faithful. RVR wording. | — | — |
| text.intro | …cantada a partir de la historia de Elías (1 Reyes 19)… | …엘리야 이야기에서 출발해 불린… | "cantada a partir de" is a calque of English "sung from". | LOW | «¿Quieres rendirte?» es una canción de «La Biblia de un vistazo», inspirada en la historia de Elías (1 Reyes 19). Porque Jesús quedó solo en las tinieblas de la cruz, nosotros nunca quedamos solos. |
| text (rest) | read_refs / read_link / loop_intro / guitar_intro … | — | Natural. Refs are in RVR form. | — | — |

## pt-BR — Almeida Revista e Corrigida (yv 212)

**Verdict: ready after 1 MED (text.intro).** The lyrics follow ARC closely on every echo line: Já basta, zimbro, Levanta-te e come, pão cozido, botija, eu fiquei só, voz mansa e delicada, Que fazes aqui.
- Using *só* instead of *sozinho/a* keeps L09 and L25 gender-neutral. That is a good choice.
- "Você quer desistir?" is gentle. Without "da vida" it does not carry the suicide sense ("desistir da vida").

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Depois de dar todas as minhas forças, | 내 모든 힘을 다 주고 나서 | Faithful. | — | — |
| L02 | olhei ao redor: era o deserto. | 둘러보니 광야였죠 | ARC 19:4. | — | — |
| L03 | À sombra de um zimbro | 로뎀나무 그늘 아래 | ARC "zimbro". | — | — |
| L04 | chorei: “Já basta”. | "이제 됐습니다" 하고 울었죠 | ARC 19:4 verbatim. | — | — |
| L05 | Alguém me tocou | 누군가 나를 만졌죠 | ARC 19:5 "o tocou". | — | — |
| L06 | e disse: “Levanta-te e come”. | "일어나 먹으라" 하셨죠 | ARC 19:5 verbatim. | — | — |
| L07 | À minha cabeceira, um pão cozido e uma botija de água. | 머리맡에 구운 떡과 물 한 병 | ARC 19:6. *botija* is archaic but it is the Bible's word. | — | — |
| L08 | Você quer desistir? | 포기하고 싶은가요? | Gentle and right. | — | — |
| L09 | Você se sente só? | 혼자라고 느끼나요? | Faithful. | — | — |
| L10–L11 | Debaixo do zimbro / uma mão me acordou. | 로뎀나무 아래 / 한 손이 나를 깨웠죠 | Faithful. | — | — |
| L12–L13 | Mesmo sem eu dizer tudo, / Ele já sabia tudo. | 내가 다 말하지 않아도 / 그분은 이미 다 아셨죠 | Faithful. *já* adds a fitting "already". | — | — |
| L14–L17 | Caminhei quarenta dias e quarenta noites, / escondido numa caverna escura, / “Eu fiquei só”, / desabafei com Ele. | 사십 일 사십 밤을 걸었고 / 어두운 굴에 숨어 / "나만 홀로 남았습니다" / 그분께 털어놓았죠 | ARC 19:8–10. *desabafar* = 하소연, exact. | — | — |
| L18–L20 | Passaram o vento, o terremoto e o fogo, / e depois, uma voz mansa e delicada: / “Que fazes aqui?” | 바람, 지진, 불이 지나고 / 그 뒤 온유하고 세미한 소리 / "네가 여기서 무엇을 하느냐?" | ARC verbatim. | — | — |
| L21–L23 | Nas trevas da cruz, / Aquele que ficou só de verdade, / para nunca me deixar só, | 십자가 어둠 속에 / 정말로 홀로 남으신 분이 / 나를 결코 혼자 두지 않으려고 | Faithful. Echoes L16. | — | — |
| L24 | foi por esse caminho até o fim. | 그 길로 끝까지 가셨죠 | Understandable but flat. "seguiu esse caminho" is the natural verb for walking a road to its end. | LOW | seguiu esse caminho até o fim. |
| L25–L28 | Eu não estava só. / A mão que me acordou, / Aquele que conhece todo o meu coração, / hoje também me levanta. | 나는 혼자가 아니었어요 / 나를 깨운 손이 / 내 마음을 다 아시는 분이 / 오늘도 나를 일으켜요 | Faithful. L27 is 11.8 cps, fine. | — | — |
| text.title_* | Você quer desistir? \| A história de Elias · 1 Reis 19 · Letra (61/78/71) | — | Natural. | — | — |
| text.blurb | …Debaixo de um zimbro no deserto, Elias se deixou cair… voz mansa e delicada. | — | Faithful. | — | — |
| text.intro | “Você quer desistir?” é uma música de A Bíblia num relance, cantada a partir da história de Elias (1 Reis 19). … | 「그만하고 싶은가요?」는 A 성경 한눈에의 노래로, 엘리야 이야기에서 출발해 불린… | The channel name has no quotes, so "uma música de A Bíblia num relance" reads as broken grammar: *de A* would normally contract to *da*. This is the first line of the description. 「빈손」 used “A Bíblia num relance” in quotes. Also, "cantada a partir da" is a calque. | **MED** | “Você quer desistir?” é uma música de “A Bíblia num relance”, inspirada na história de Elias (1 Reis 19). Porque Jesus ficou só nas trevas da cruz, nós nunca ficamos sós. |
| text (rest) | read_refs (Horebe, Mateus 27:45–46) / read_link / guitar "Versão no violão" … | — | Natural. *violão* is correct for Brazil. | — | — |

## fr — Louis Segond 1910 (yv 93)

**Verdict: ready — no HIGH/MED.** Every echo line is LSG verbatim: C'est assez !, genêt, Lève-toi, mange, gâteau cuit, cruche d'eau, je suis resté, moi seul, un murmure doux et léger, Que fais-tu ici ?
- "Tu veux baisser les bras ?" is exactly the gentle, idiomatic French for weariness. It is the best title choice of the five.
- The incise in L17 ("…», me suis-je plaint à Lui.") is correct French.

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Après avoir donné toutes mes forces, | 모든 힘을 다 주고 나서 | Faithful. | — | — |
| L02 | j'ai regardé autour : c'était le désert. | 둘러보았죠: 광야였어요 | Bare *regarder autour* is colloquial. Written French says *autour de moi*. The cue is 7.3 s, so the longer line fits easily. | LOW | j'ai regardé autour de moi : c'était le désert. |
| L03–L07 | À l'ombre d'un genêt, / j'ai pleuré : « C'est assez ! » / Quelqu'un m'a touché / et m'a dit : « Lève-toi, mange. » / À mon chevet, un gâteau cuit et une cruche d'eau. | 로뎀나무 그늘 아래 / "넉넉합니다!" 울었죠 / 누군가 나를 만지며 / "일어나 먹으라" 하셨죠 / 머리맡에 구운 떡과 물 한 병 | LSG 19:4–6 verbatim. | — | — |
| L08 | Tu veux baisser les bras ? | 손 놓고(포기하고) 싶은가요? | Excellent. Weariness, not death and not resignation from a job. | — | — |
| L09 | Tu te sens seul ? | 혼자라고 느끼나요? | Faithful. | — | — |
| L10–L13 | Sous le genêt, / une main m'a réveillé. / Même si je n'ai pas tout dit, / Il savait tout. | 로뎀나무 아래 / 한 손이 나를 깨웠죠 / 내가 다 말하지 않았어도 / 그분은 다 아셨죠 | Faithful. | — | — |
| L14–L17 | J'ai marché quarante jours et quarante nuits, / caché dans une caverne obscure, / « Je suis resté, moi seul », / me suis-je plaint à Lui. | 사십 일 사십 밤을 걸었죠 / 어두운 굴에 숨어 / "나만 홀로 남았습니다" / 그분께 하소연했죠 | LSG 19:8–10. | — | — |
| L18 | Le vent, le tremblement de terre, le feu sont passés, | 바람도 지진도 불도 지나갔죠 | LSG terms. This is the tightest caption of the five: 53 characters in 3.8 s (14.0 cps). Dropping the articles keeps "tremblement de terre" and gives 45 characters (11.8 cps). | LOW | Vent, tremblement de terre et feu sont passés, |
| L19–L20 | et puis, un murmure doux et léger : / « Que fais-tu ici ? » | 그다음 부드럽고 가벼운 속삭임 / "네가 여기서 무엇을 하느냐?" | LSG verbatim. | — | — |
| L21–L28 | Dans les ténèbres de la croix, / Celui qui est vraiment resté seul, / pour ne jamais me laisser seul, / a suivi ce chemin jusqu'au bout. / Je n'étais pas seul. / La main qui m'a réveillé, / Celui qui connaît tout mon cœur, / aujourd'hui encore me relève. | 십자가 어둠 속에 / 정말로 홀로 남으신 분이 / 나를 결코 혼자 두지 않으려 / 그 길을 끝까지 가셨죠 / 나는 혼자가 아니었어요 / 나를 깨운 손이 / 내 마음을 다 아시는 분이 / 오늘도 나를 일으켜요 | Faithful. Echoes L16. | — | — |
| text.title_* | Tu veux baisser les bras ? \| L'histoire d'Élie · 1 Rois 19 · Paroles (68/88/77) | — | Natural. | — | — |
| text.blurb / intro | Les jours où tu veux baisser les bras… / …inspirée de l'histoire d'Élie… | — | Faithful and natural. | — | — |
| text.read_head | 📖 Lisez dans la Bible l'histoire derrière la chanson | 📖 노래 속 이야기를 성경에서 읽어 보세요(존댓말) | The blurb just above speaks to the reader as *tu*, and this line switches to *vous*. Within one description a French reader notices the change. Either is acceptable. This is the shared template line used for 「빈손」. | LOW | 📖 Lis dans la Bible l'histoire derrière la chanson |

## it — Nuova Riveduta (yv 122)

**Verdict: ready — no issues.** Every echo line is NR verbatim: Basta!, ginestra, Àlzati e mangia, focaccia cotta, brocca d'acqua, spelonca, Sono rimasto io solo, un mormorio di vento leggero, Che fai qui?
- *spelonca* is literary, but it is NR's own word, and readers aged 55+ know it from church.
- "Vuoi arrenderti?" is gentle (cf. the common *Non arrenderti*). It carries no sense of death or of quitting a job.

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01–L02 | Dopo aver dato tutte le mie forze, / mi sono guardato attorno: era il deserto. | 내 모든 힘을 다 주고 나서 / 둘러보니 광야였죠 | Faithful. | — | — |
| L03–L07 | All'ombra di una ginestra / ho pianto: «Basta!» / Qualcuno mi ha toccato / e mi ha detto: «Àlzati e mangia». / Vicino alla mia testa, una focaccia cotta e una brocca d'acqua. | 로뎀나무 그늘 아래 / "이제 됐습니다!" 울었죠 / 누군가 나를 만지며 / "일어나 먹으라" 하셨죠 / 머리맡에 구운 떡과 물 한 병 | NR 19:4–6 verbatim. | — | — |
| L08–L09 | Vuoi arrenderti? / Ti senti solo? | 포기하고 싶은가요? / 혼자라고 느끼나요? | Gentle and right. | — | — |
| L10–L13 | Sotto la ginestra / una mano mi ha svegliato. / Anche se non ho detto tutto, / Lui sapeva tutto. | 로뎀나무 아래 / 한 손이 나를 깨웠죠 / 내가 다 말하지 않았어도 / 그분은 다 아셨죠 | Faithful. | — | — |
| L14–L17 | Ho camminato quaranta giorni e quaranta notti, / nascosto in una spelonca buia, / «Sono rimasto io solo», / mi sono lamentato con Lui. | 사십 일 사십 밤을 걸었고 / 캄캄한 굴에 숨어 / "나만 홀로 남았습니다" / 그분께 하소연했죠 | NR 19:8–10. | — | — |
| L18–L20 | Sono passati il vento, il terremoto, il fuoco, / e poi, un mormorio di vento leggero: / «Che fai qui?» | 바람, 지진, 불이 지나갔고 / 그 뒤 가벼운 바람 소리 / "네가 여기서 무엇을 하느냐?" | NR verbatim. 12.1 / 11.0 cps, fine. | — | — |
| L21–L28 | Nelle tenebre della croce, / Colui che è rimasto davvero solo, / per non lasciarmi mai solo, / ha percorso quella via fino in fondo. / Non ero solo. / La mano che mi ha svegliato, / Colui che conosce tutto il mio cuore, / anche oggi mi rialza. | 십자가 어둠 속에 / 정말로 홀로 남으신 분이 / 나를 결코 혼자 두지 않으려 / 그 길을 끝까지 가셨죠 / 나는 혼자가 아니었어요 / 나를 깨운 손이 / 내 마음을 다 아시는 분이 / 오늘도 나를 일으켜요 | Faithful. Echoes L16. | — | — |
| text.* | Vuoi arrenderti? \| La storia di Elia · 1 Re 19 · Testo (54/70/66); blurb; intro "nata dalla storia di Elia"; read_refs (Oreb, Matteo 27:45–46) | — | Natural, and the references are in NR form. | — | — |

## de — Lutherbibel 1912 (yv 51)

**Verdict: ready — no HIGH/MED.** Every echo line is Luther 1912 verbatim: Es ist genug, Wacholder, rührte an, Steh auf und iß!, geröstetes Brot, Kanne mit Wasser, Höhle, ich bin allein übriggeblieben, ein stilles, sanftes Sausen, Was machst du hier?
- Keeping 1912's *iß* inside the quotation is right, because it is verbatim. The new spelling outside the quote (*wusste*) is fine.
- L10→L11 ("Unter dem Wacholder / war eine Hand, die mich weckte.") keeps the Korean 「손이 있었죠」 nicely.

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01–L02 | Nachdem ich alle Kraft gegeben hatte, / sah ich mich um – nur Wüste. | 모든 힘을 다 주고 나서 / 둘러보니 광야뿐 | Faithful. | — | — |
| L03–L07 | Im Schatten eines Wacholders / weinte ich: „Es ist genug.“ / Jemand rührte mich an / und sprach: „Steh auf und iß!“ / Zu meinen Häupten ein geröstetes Brot und eine Kanne mit Wasser. | 로뎀나무 그늘에서 / "넉넉합니다" 울었죠 / 누군가 나를 어루만지며 / "일어나 먹으라" 하셨죠 / 머리맡에 구운 떡과 물 한 병 | Luther 19:4–6 verbatim. | — | — |
| L08 | Willst du aufgeben? | 포기하고 싶은가요? | Right meaning, with no sense of death or of quitting a job. Bare *Willst du…?* can sound like a coach's challenge in German. Here L09 ("Fühlst du dich allein?") makes it tender. Keep. | LOW | (keep) |
| L09 | Fühlst du dich allein? | 혼자라고 느끼나요? | Faithful. | — | — |
| L12 | Ich sagte nicht alles, | 나는 다 말하지 않았다 | Drift. As a plain statement it can be read as "I held something back", which sounds like hiding a secret. The Korean 「다 말하지 않아도」 and en "Even when I couldn't say it all" mean "even without my putting it all into words". This line is sung twice. | LOW | Auch wenn ich nicht alles sagte, |
| L13 | doch Er wusste alles. | 그래도 그분은 다 아셨죠 | Faithful. If L12 is changed, "Er wusste alles." reads more smoothly after the *auch wenn* clause. *doch* also works. | — | (optional: Er wusste alles.) |
| L14–L17 | Vierzig Tage und vierzig Nächte ging ich, / versteckt in einer dunklen Höhle, / „Ich bin allein übriggeblieben“, / so klagte ich Ihm. | 사십 일 사십 밤을 걸었고 / 어두운 굴에 숨어 / "나만 홀로 남았습니다" / 그렇게 그분께 하소연했죠 | Luther 19:8–10. | — | — |
| L18–L20 | Wind, Erdbeben und Feuer zogen vorüber, / und dann ein stilles, sanftes Sausen: / „Was machst du hier?“ | 바람, 지진, 불이 지나가고 / 그리고 고요하고 부드러운 소리 / "네가 여기서 무엇을 하느냐?" | Luther verbatim (19:9 form of the question). | — | — |
| L21–L22 | In der Finsternis am Kreuz / blieb Er wirklich ganz allein, | 십자가 어둠 속에서 / 그분은 정말 홀로 남으셨죠 | Faithful. L22 is a main clause, and L23–L24 is a second sentence, so the comma joins two sentences. The *damit* clause then floats between them. A full stop reads more cleanly in captions. | LOW | blieb Er wirklich ganz allein. / (L23) Damit ich nie allein bin, |
| L23–L24 | damit ich nie allein bin, / ging Er diesen Weg bis zum Ende. | 내가 결코 혼자가 아니도록 / 그분은 그 길을 끝까지 가셨죠 | Faithful. | — | — |
| L25–L28 | Ich war nie allein. / Die Hand, die mich weckte, / Er, der mein Herz ganz kennt, / richtet mich auch heute auf. | 나는 결코 혼자가 아니었어요 / 나를 깨운 손이 / 내 마음을 다 아시는 분이 / 오늘도 나를 일으켜요 | Faithful. | — | — |
| text.title_* | Willst du aufgeben? \| Die Geschichte von Elia · 1. Könige 19 · Liedtext (71/85/74) | — | Natural. title_loop drops "Liedtext", which is fine. | — | — |
| text.blurb | …sank Elia nieder und sprach: „Es ist genug.“… in einem stillen, sanften Sausen. | — | Faithful. | — | — |
| text.intro | „Willst du aufgeben?“ ist ein Lied von „Die Bibel auf einen Blick“, gesungen aus der Geschichte von Elia (1. Könige 19). … | …엘리야 이야기에서 나와 불린 노래… | "gesungen aus der Geschichte" is a calque. German says *nach* or *zur Geschichte*. | LOW | „Willst du aufgeben?“ ist ein Lied von „Die Bibel auf einen Blick“ nach der Geschichte von Elia (1. Könige 19). Weil Jesus in der Finsternis am Kreuz allein blieb, sind wir niemals allein. |
| text (rest) | read_refs „1. Könige 19,1–8 … Matthäus 27,45–46“ / read_link / loop_intro / guitar_intro | — | Natural. Luther book names and comma notation. | — | — |
