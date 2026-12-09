# 「빈손」 (kingdom theme song) — native review: es · pt-BR · fr · it · de

Reviewer: one native-speaking evangelical/Reformed Bible teacher and lyricist per language. Report only: no language file was edited.
Sources: `motion/films/kingdom/sound/theme/lyrics.json` (ids, `echo`) · `i18n/ko.json` (source) · `i18n/en.json` (reviewed meaning) ·
`i18n/<code>.json` · `i18n/backtr-<code>.md` · site packs `i18n/<code>.json` (yv, `ui.version`, hero title, `bookopt.sep`).
Audience: Christians 55+ who don't know the Bible well, reading these lines as captions under the Korean song.

**Verse check.** I fetched every echo verse again with `fetch-verse.mjs` (es 149 RVR1960 · pt-BR 212 · fr 93 LSG · it 122 NR · de 51 Luther 1912):
LUK 5:2, 5:3, 5:5, 5:6, 5:8, 5:11 · LUK 22:32, 22:33, 22:34, 22:55, 22:57, 22:61, 22:62 · JHN 21:9, 21:12, 21:15, 21:16, 21:17.
yv 212 is **Almeida Revista e Corrigida (ARC)**: the fetched text has ARC's "porque mandas, lançarei a rede", "Vinde, jantai", "amas-me?".
Every echo line takes that Bible's word for the phrase it leans on (details in each table).

**Caption timing.** I measured each line against its shortest cue in `mv-lyrics.json`. Almost every line stays at or under about 14 characters a second.
L03 is the tight line in all five languages, because its cue is only 3.0 s: 15–17 cps. L14 is 15–16 cps in fr and it. These are LOW items, not blockers.
The lines that run across captions (L14→L17, L18→L20, L26→L27, L12→L13) read correctly as one sentence, and each fragment also makes sense on its own.

**Short titles.** These are `title_short` with the real hooks from `mv-edit.json`: chorus1 = L08, verse2 = L20, final = L25.
fr chorus1 is **102** characters and fr final is **101**, which is over YouTube's 100-character title limit → MED.
Four others are over the brief's 90 but under 100 (LOW): es final 93, it verse2 91, de verse2 96, de final 91.

**Cross-language note (LOW, code not language files).** The verse2 hook L20 starts in lower case in every language
("sin saber…", "sem saber…", "sans savoir…", "senza sapere…", "und wusste nicht…"). At the head of a YouTube title this looks unfinished.
Fix: in `sheet.mjs`, upper-case the first letter of the hook when it builds `title_short`. For de, "Und wusste nicht…" would still be an odd way to start a title.

**Totals: HIGH 0 · MED 1 · LOW 19.**

| lang | HIGH | MED | LOW | HIGH/MED ids |
|---|---|---|---|---|
| es | 0 | 0 | 3 | — |
| pt-BR | 0 | 0 | 4 | — |
| fr | 0 | 1 | 3 | title_short |
| it | 0 | 0 | 4 | — |
| de | 0 | 0 | 5 | — |

Theology holds in all five languages:
- **Peter's denial** is a real denial, three times, before the rooster crowed.
- **Jesus' look** is the Lord turning to look at Peter (Lk 22:61 wording in each Bible).
- **Jesus' prayer** came before the denial, and Peter did not know of it (L20, using each Bible's own verb: rogar / rogar / prier / pregare / bitten).
- **The threefold question** is put in each Bible's own words.
- **Grace**: the King calls the sinner who comes with nothing in his hands (L26–L27). This is grace, not reward. Nothing in the five versions suggests a sinner earns the call.

---

## es — Reina-Valera 1960 (yv 149)

**Verdict: ready (0 HIGH/MED).** Faithful, tender, and it sounds like RVR at the right places: "En su palabra eché la red", "Soy hombre pecador",
"Dejándolo todo, le sigo", "lloré amargamente", "había rogado por mí", "¿Me amas?". "Tal como soy" is the Spanish title of the hymn "Just as I am", so L25 lands well.

Rulings on the translator's questions:
- **L22 "desayuno"** — keep. The Korean says 아침, and RVR's "Venid, comed" is the invitation, not the name of the meal. "Desayuno" uses no non-biblical religious word, and older readers will see the shore breakfast straight away.
- **L13 "le sigo"** — keep. This is RVR's own wording (Lk 5:11 "le siguieron"). The RAE accepts *le* for a male person as direct object, and RVR mixes le and lo just like the song does (Lk 22:57 "no lo conozco").
- **Lowercase "reino" in «El reino de Dios»** — keep. It is correct twice over: the RAE capitalises only the first word of a work's title, and RVR writes "el reino de Dios".

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Toda la noche trabajé sin rendirme | 밤새 포기하지 않고 일했는데 | Faithful. "trabajé" echoes RVR 5:5 "hemos estado trabajando". | — | — |
| L02 | y solo me quedó una red mojada | 남은 건 젖은 그물 하나뿐 | Faithful. | — | — |
| L03 | Al amanecer, cuando iba a desistir y volver, | 새벽, 단념하고 돌아가려던 참에 | Faithful. 15 cps, acceptable. | — | — |
| L04 | él entró en mi barca | 그분이 내 배에 오르셨죠 | RVR 5:3 "entrando en … barcas". | — | — |
| L05 | En su palabra eché la red | 그분 말씀에 의지해 그물을 내렸죠 | RVR 5:5 verbatim, moved into the past tense. | — | — |
| L06 | y ante la red repleta caí de rodillas | 가득 찬 그물 앞에서 무릎 꿇었죠 | RVR 5:8 "cayó de rodillas". | — | — |
| L07 | y confesé: «Soy hombre pecador» | "나는 죄인입니다" 고백했죠 | RVR 5:8 verbatim. | — | — |
| L08 | ¿Hoy también tienes las manos vacías? | 오늘도 손이 비어 있나요? | Tender, direct. | — | — |
| L09 | ¿Por más que te esfuerces, nunca es suficiente? | 아무리 애써도 늘 모자란가요? | RAE punctuation puts the opening ¿ where the question begins, after the concessive clause. | LOW | Por más que te esfuerces, ¿nunca es suficiente? |
| L10 | Allí, en la barca vacía, | 거기, 텅 빈 배 위에 | Faithful. | — | — |
| L11 | él estaba sentado | 그분이 앉아 계셨죠 | Faithful (RVR 5:3 "sentándose"). | — | — |
| L12 | Dejándolo todo, | 모든 걸 버려두고 | RVR 5:11 verbatim. | — | — |
| L13 | le sigo | 그분을 따라가요 | RVR leísmo; keep (see above). | — | — |
| L14 | Dije que iría con él aun a la muerte, | 죽는 데라도 함께 가겠다 했는데 | Echoes RVR 22:33 "también a la muerte"; the "pero" in L15 carries the Korean -더니. | — | — |
| L15 | pero antes que el gallo cantara, tres veces, | 닭이 울기 전에 세 번이나 | RVR 22:34 wording. | — | — |
| L16 | calentándome junto al fuego, | 불 곁에서 몸을 녹이며 | Faithful. | — | — |
| L17 | negué que lo conocía | 그분을 안다는 걸 부인했죠 | RVR 22:34 "niegues … que me conoces". The whole sentence L14–L17 reads naturally. | — | — |
| L18 | Cuando él se volvió y me miró, | 그분이 돌이켜 나를 보셨을 때 | RVR 22:61 "vuelto el Señor, miró". | — | — |
| L19 | salí fuera y lloré amargamente, | 밖에 나가 비통하게 울었죠 | RVR 22:62 verbatim; "amargamente" for 한참을 is the right choice for the echo. | — | — |
| L20 | sin saber que él había rogado por mí | 그분이 날 위해 기도하신 줄도 모르고 | RVR 22:32 "he rogado por ti". *Rogar por* is clearly intercession in church Spanish. | — | — |
| L21 | En la orilla, unas brasas encendidas, | 바닷가에 피워 놓은 숯불 | RVR 21:9 "brasas". | — | — |
| L22 | y el desayuno ya preparado | 아침 식사가 이미 차려져 | Keep (see above). | — | — |
| L23 | «¿Me amas?» | "네가 나를 사랑하느냐?" | RVR 21:15–17 verbatim. | — | — |
| L24 | tres veces me llamó por mi nombre | 세 번 내 이름을 부르셨죠 | Faithful. | — | — |
| L25 | Tal como soy, con las manos vacías, vengo | 있는 모습 그대로, 빈손으로 나아가요 | Hymn echo, good. | — | — |
| L26 | A este pecador de manos vacías | 빈손인 이 죄인을 | Faithful; the object comes first and is picked up by "lo" in L27. | — | — |
| L27 | lo llamó el Rey de aquel reino | 그 나라의 왕이 부르셨죠 | Faithful. | — | — |
| text.film / song | El reino de Dios / Manos vacías | 하나님의 나라 / 빈손 | Correct RAE title case; matches RVR. | — | — |
| text.title_single / title_loop | Manos vacías \| Canción tema de «El reino de Dios» (OST) · Letra / … — 1 hora en bucle … | 빈손 \| 「하나님의 나라」 주제곡(OST) · 가사 | Natural YouTube titles; 63 / 81 chars. | — | — |
| text.title_short | {hook} \| Manos vacías — canción tema de «El reino de Dios» | {hook} \| 빈손 — 「하나님의 나라」 주제곡 | final (L25 hook) = 93 chars: under YouTube's 100 but over the brief's 90. | LOW | (optional) {hook} \| Manos vacías — tema de «El reino de Dios» |
| text.read_refs | … Juan 21:1–19 (el desayuno en la orilla; la pregunta tres veces) | … (바닷가 아침 식사; 질문 세 번) | Book names and 5:1–11 style match RVR and the site pack. "la pregunta tres veces" has no verb and reads like a fragment. | LOW | Lucas 5:1–11 (las redes vacías; Jesús entra en la barca) → Lucas 22:31–34, 54–62 (Pedro lo niega tres veces) → Juan 21:1–19 (el desayuno en la orilla; tres veces la misma pregunta) |
| text (other) | blurb · intro · read_head · read_link · site · full · loop · loop_intro · lyrics_head · short_from · ai_note | — | Natural. blurb "nada pescó" echoes RVR 5:5. Channel name matches the site pack. | — | — |

---

## pt-BR — Almeida Revista e Corrigida (yv 212)

**Verdict: ready (0 HIGH/MED).** It follows ARC well: "porque mandas", "Sou um homem pecador", "o sigo", "chorei amargamente", "rogado por mim", "brasas", "Amas-me?".
"Tal qual estou" is the hymn Brazilian evangelicals sing, so L25 is a good choice.

Rulings on the translator's questions:
- **L05 "Porque ele mandou"** — keep. It is ARC's own wording ("porque mandas"), and it shows obedience to Jesus' word. That is the point of 말씀에 의지하여. Do not borrow ARA's "sob a tua palavra", because the link opens ARC.
- **L06 "caí de joelhos"** — keep. This line is not a quotation. It follows the Korean 무릎 꿇고 (and the picture on screen). ARC's "prostrou-se" means the same humbling, and swapping it in would change the Korean image for no gain.
- **L22 "refeição da manhã"** — acceptable. "café da manhã" is the everyday Brazilian word. Some readers might picture coffee, but most won't. Both are fine. Avoid ARC's "jantai/jantar": in today's Brazil it means supper.
- **yv 212 and read_link** — yv 212 is ARC. Plain "Almeida" is true, but Brazilian evangelicals 55+ tell ARC and ARA apart. When the link opens, YouVersion shows "ARC". Naming it in full avoids "this isn't my Almeida" confusion (LOW).

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Toda a noite trabalhei e resisti | 밤새 일했고 저항했죠 | On its own, "resisti" leans toward "I resisted" (someone/something) rather than "I held on". Brazilians would say "aguentei firme". | LOW | Toda a noite trabalhei, aguentei firme |
| L02 | e só me restou uma rede molhada | 남은 건 젖은 그물 하나뿐 | Faithful. | — | — |
| L03 | Ao amanhecer, já a ponto de desistir e voltar, | 새벽, 막 포기하고 돌아가려던 참에 | Faithful. 15 cps, acceptable. | — | — |
| L04 | ele entrou no meu barco | 그분이 내 배에 들어오셨죠 | ARC 5:3 "entrando num dos barcos". | — | — |
| L05 | Porque ele mandou, lancei a rede | 그분이 명하셨기에 그물을 던졌죠 | ARC 5:5; keep. | — | — |
| L06 | e diante da rede cheia caí de joelhos | 가득 찬 그물 앞에서 무릎 꿇었죠 | Keep (see above). | — | — |
| L07 | e confessei: “Sou um homem pecador” | "나는 죄인입니다" 고백했죠 | ARC 5:8 verbatim. | — | — |
| L08 | Hoje, de novo, suas mãos estão vazias? | 오늘도 또 (당신/그의) 손이 비어 있나요? | Right after lines about "ele", *suas* can be read for a moment as "his hands". Naming *você* makes it clearly a question to the viewer. | LOW | Hoje, de novo, você está de mãos vazias? |
| L09 | Por mais que se esforce, nunca é o bastante? | 아무리 애써도 늘 모자란가요? | Faithful. | — | — |
| L10 | Ali, no barco vazio, | 거기, 텅 빈 배 위에 | Faithful. | — | — |
| L11 | ele estava sentado | 그분이 앉아 계셨죠 | ARC 5:3 "assentando-se". | — | — |
| L12 | Deixando tudo, | 모든 걸 버려두고 | ARC 5:11 "deixaram tudo". | — | — |
| L13 | eu o sigo | 나는 그분을 따라가요 | ARC 5:11 "o seguiram". | — | — |
| L14 | Eu disse que iria com ele até a morte, | 죽는 데까지 함께 가겠다 했는데 | ARC 22:33. | — | — |
| L15 | mas antes que o galo cantasse, três vezes, | 닭이 울기 전에 세 번이나 | ARC 22:34. | — | — |
| L16 | me aquecendo junto ao fogo, | 불 곁에서 몸을 녹이며 | Starting with the pronoun "me" is normal in sung Brazilian Portuguese. | — | — |
| L17 | neguei que o conhecia | 그분을 안다는 걸 부인했죠 | ARC 22:34 "negues que me conheces". | — | — |
| L18 | Quando ele se virou e olhou para mim, | 그분이 돌아서서 나를 보셨을 때 | ARC 22:61 "virando-se o Senhor, olhou". | — | — |
| L19 | saí e chorei amargamente, | 나가서 비통하게 울었죠 | ARC 22:62. | — | — |
| L20 | sem saber que ele tinha rogado por mim | 그분이 날 위해 간구하신 줄도 모르고 | ARC 22:32 "roguei por ti". | — | — |
| L21 | Na praia, brasas acesas, | 바닷가에 피운 숯불 | ARC 21:9 "brasas". | — | — |
| L22 | e a refeição da manhã já servida | 아침 식사가 이미 차려져 | Acceptable (see above). | LOW | (optional) e o café da manhã já servido |
| L23 | “Amas-me?” | "네가 나를 사랑하느냐?" | ARC 21:15–17 verbatim. The formal pronoun order is exactly how older readers know the verse. | — | — |
| L24 | três vezes me chamou pelo nome | 세 번 내 이름을 부르셨죠 | Faithful. | — | — |
| L25 | Tal qual estou, de mãos vazias, eu venho | 있는 모습 그대로, 빈손으로 나아가요 | Hymn echo, good. | — | — |
| L26 | Este pecador de mãos vazias | 빈손인 이 죄인이 | Passive across L26–L27; natural. | — | — |
| L27 | foi chamado pelo Rei daquele reino | 그 나라의 왕께 부르심을 받았죠 | Faithful; grace stays with the King. | — | — |
| text.bible / read_link | Almeida / Ler na Almeida | 알메이다 / 알메이다로 읽기 | yv 212 = ARC; say so (see above). | LOW | bible: "Almeida Revista e Corrigida" · read_link: "Ler na Almeida Revista e Corrigida" |
| text (other) | song · film · channel · titles (60 / 77 chars; shorts 87–89) · blurb · intro · read_head · read_refs · site · full · loop · loop_intro · lyrics_head · short_from · ai_note | — | Natural Brazilian YouTube wording. "Música-tema" is the right term. Lucas/João and the 5:1–11 style match ARC and the site pack. "nada apanhou" echoes ARC 5:5. | — | — |

---

## fr — Louis Segond 1910 (yv 93)

**Verdict: ready after 1 MED (title_short).** The lyrics are excellent and follow LSG closely: "Sur sa parole, j'ai jeté le filet", "Je suis un homme pécheur",
"il était assis", "Laissant tout", "pleuré amèrement", "prié pour moi", "Des charbons allumés", "M'aimes-tu ?". "Tel que je suis" is the French hymn.

Rulings on the translator's questions:
- **L13 "je marche à sa suite"** — keep. "Je le suis" really can be misread as *être*, and "marcher à la suite de Jésus" is familiar French church language for following him as a disciple.
- **title_loop without "(OST)"** — keep. "Chanson du film" already says it, and the title stays at 86 characters.

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | J'ai travaillé toute la nuit sans relâche | 밤새 쉬지 않고 수고했는데 | LSG 5:5 "travaillé toute la nuit". | — | — |
| L02 | et il ne me restait qu'un filet mouillé | 남은 건 젖은 그물 하나뿐 | Faithful. | — | — |
| L03 | À l'aube, sur le point de renoncer et de rentrer, | 새벽, 단념하고 돌아가려던 참에 | 49 chars in a 3.0 s cue (16 cps); tight for readers 55+. | LOW | À l'aube, prêt à renoncer et à rentrer, |
| L04 | il est monté dans ma barque | 그분이 내 배에 오르셨죠 | LSG 5:3 "Il monta dans … barques". | — | — |
| L05 | Sur sa parole, j'ai jeté le filet | 그분 말씀에 의지해 그물을 던졌죠 | LSG 5:5 verbatim, moved into the past tense. | — | — |
| L06 | et devant le filet rempli, je suis tombé à genoux | 가득 찬 그물 앞에서 무릎 꿇었죠 | LSG 5:8 "tomba aux genoux". 14 cps, fine. | — | — |
| L07 | j'ai confessé : « Je suis un homme pécheur » | "나는 죄인입니다" 고백했죠 | LSG 5:8 verbatim. | — | — |
| L08 | Aujourd'hui encore, as-tu les mains vides ? | 오늘도 손이 비어 있나요? | Good. Typography: use a non-breaking space before « ? » and inside « » so the mark can't wrap onto its own line (applies to L07, L23, all `text` too). | LOW | (same text, U+00A0/U+202F before ? : » and after «) |
| L09 | Malgré tous tes efforts, ce n'est jamais assez ? | 아무리 애써도 늘 모자란가요? | Faithful. | — | — |
| L10 | Là, sur la barque vide, | 거기, 빈 배 위에 | Faithful. | — | — |
| L11 | il était assis | 그분이 앉아 계셨죠 | LSG 5:3 "il s'assit". | — | — |
| L12 | Laissant tout, | 모든 걸 버려두고 | LSG 5:11 "laissèrent tout". | — | — |
| L13 | je marche à sa suite | 그분 뒤를 따라가요 | Keep (see above). | — | — |
| L14 | J'avais dit que j'irais avec lui jusqu'à la mort, | 죽는 데까지라도 함께 가겠다 했는데 | LSG 22:33 echo. 49 chars in 3.1 s (16 cps). | LOW | J'avais dit : avec lui jusqu'à la mort, |
| L15 | mais avant que le coq ne chante, trois fois, | 닭이 울기 전에 세 번이나 | LSG 22:34. | — | — |
| L16 | me chauffant près du feu, | 불 곁에서 몸을 녹이며 | Faithful. | — | — |
| L17 | j'ai dit que je ne le connaissais pas | 그분을 모른다 했죠 | LSG 22:57 "je ne le connais pas". The sentence L14–L17 holds together. | — | — |
| L18 | Quand il s'est retourné et m'a regardé, | 그분이 돌이켜 나를 보셨을 때 | LSG 22:61 "s'étant retourné, regarda". | — | — |
| L19 | je suis sorti et j'ai pleuré amèrement, | 밖에 나가 비통하게 울었죠 | LSG 22:62. | — | — |
| L20 | sans savoir qu'il avait prié pour moi | 그분이 날 위해 기도하신 줄도 모르고 | LSG 22:32. | — | — |
| L21 | Des charbons allumés sur le rivage, | 바닷가에 피운 숯불 | LSG 21:9 verbatim. | — | — |
| L22 | et le repas du matin déjà prêt | 아침 식사가 이미 차려져 | Good: neutral across France, Belgium, Switzerland, Québec and Africa (*déjeuner* means different meals in different places). | — | — |
| L23 | « M'aimes-tu ? » | "네가 나를 사랑하느냐?" | LSG 21:15–17 verbatim. | — | — |
| L24 | trois fois il m'a appelé par mon nom | 세 번 내 이름을 부르셨죠 | Faithful. | — | — |
| L25 | Tel que je suis, les mains vides, je viens | 있는 모습 그대로, 빈손으로 나아가요 | Hymn echo, good. | — | — |
| L26 | Ce pécheur aux mains vides, | 빈손인 이 죄인을 | Faithful. | — | — |
| L27 | le Roi de ce royaume l'a appelé | 그 나라의 왕이 부르셨죠 | Faithful. | — | — |
| text.title_short | {hook} \| Les mains vides — chanson du film « Le Royaume de Dieu » | {hook} \| 빈손 — 영상 「하나님의 나라」의 노래 | With the real hooks it comes to chorus1 **102** and final **101** characters, over YouTube's 100-character title limit, so the upload would fail or cut the title. The replacement gives 91 / 85 / 90. | **MED** | {hook} \| Les mains vides — film « Le Royaume de Dieu » |
| text.title_loop | … — 1 heure en boucle \| Chanson du film « Le Royaume de Dieu » · Paroles | … 1시간 반복 \| 영상의 노래 · 가사 | Keep without (OST) (see above). | — | — |
| text (other) | song · film · channel · title_single (72) · blurb · intro · read_head · read_refs · read_link · site · full · loop · loop_intro · lyrics_head · short_from · ai_note | — | Natural. Luc/Jean with ":" match the site pack. "sans rien prendre" in the blurb echoes LSG 5:5. "la Bible Louis Segond" is the usual name. | — | — |

---

## it — Nuova Riveduta (yv 122)

**Verdict: ready (0 HIGH/MED).** It follows NR very closely: "ci siamo affaticati", "Secondo la tua parola … le reti", "sono un peccatore",
"Lasciando ogni cosa … lo seguo", "pianto amaramente", "ho pregato per te", "brace", "colazione". That last word matches the Korean 아침 exactly.

Ruling on the translator's question:
- **L23 «Mi ami?»** — keep. NR uses "mi ami?" for the first two questions and "mi vuoi bene?" for the third, which mirrors *agapaō/phileō*. The lyric is the question as Jesus asks it, and "Mi ami?" is NR's form of that question.
  In Italian "mi vuoi bene?" sounds softer, so using it alone would weaken the line. Putting both on one caption would be too long and would add to the Korean.

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Tutta la notte mi sono affaticato | 밤새 애쓰며 수고했는데 | NR 5:5 echo. | — | — |
| L02 | e mi restava solo una rete bagnata | 남은 건 젖은 그물 하나뿐 | Faithful. | — | — |
| L03 | All'alba, quando stavo per arrendermi e tornare, | 새벽, 포기하고 돌아가려던 참에 | 48 chars in 3.0 s (16 cps). | LOW | All'alba, pronto ad arrendermi e tornare, |
| L04 | lui è salito sulla mia barca | 그분이 내 배에 오르셨죠 | NR 5:3 "Montato su una di quelle barche". | — | — |
| L05 | Secondo la sua parola, ho gettato le reti | 그분 말씀대로 그물을 던졌죠 | NR 5:5 verbatim (plural reti as NR). | — | — |
| L06 | e davanti alle reti colme mi sono inginocchiato | 가득 찬 그물 앞에서 무릎 꿇었죠 | Faithful (follows the Korean; NR has "si gettò ai piedi"). | — | — |
| L07 | ho confessato: «Sono un peccatore» | "나는 죄인입니다" 고백했죠 | NR 5:8 verbatim. | — | — |
| L08 | Anche oggi hai le mani vuote? | 오늘도 손이 비어 있나요? | Tender, direct. | — | — |
| L09 | Per quanto ti sforzi, non basta mai? | 아무리 애써도 늘 모자란가요? | Faithful. | — | — |
| L10 | Lì, sulla barca vuota, | 거기, 빈 배 위에 | Faithful. | — | — |
| L11 | lui era seduto | 그분이 앉아 계셨죠 | NR 5:3 "sedutosi". | — | — |
| L12 | Lasciando ogni cosa, | 모든 걸 버려두고 | NR 5:11. | — | — |
| L13 | lo seguo | 그분을 따라가요 | NR 5:11. | — | — |
| L14 | Avevo detto che sarei andato con lui alla morte, | 그분과 함께 죽음으로 가겠다 했는데 | NR 22:33 echo, but on its own "andato … alla morte" sounds abrupt in Italian. "fino alla morte" is what people say, and it is also shorter (it is 15 cps now). | LOW | Avevo detto: «Con te fino alla morte», |
| L15 | ma prima che il gallo cantasse, tre volte, | 닭이 울기 전에 세 번이나 | NR 22:34. | — | — |
| L16 | scaldandomi accanto al fuoco, | 불 곁에서 몸을 녹이며 | Faithful. | — | — |
| L17 | ho detto di non conoscerlo | 그분을 모른다 했죠 | NR 22:57 "non lo conosco". | — | — |
| L18 | Quando si è voltato e mi ha guardato, | 그분이 돌이켜 나를 보셨을 때 | NR 22:61 "voltatosi, guardò". | — | — |
| L19 | sono uscito e ho pianto amaramente, | 밖에 나가 비통하게 울었죠 | NR 22:62. | — | — |
| L20 | senza sapere che lui aveva pregato per me | 그분이 날 위해 기도하신 줄도 모르고 | NR 22:32. | — | — |
| L21 | Sulla riva, la brace accesa, | 바닷가에 피운 숯불 | NR 21:9 "brace". | — | — |
| L22 | e la colazione già pronta | 아침 식사가 이미 차려져 | NR 21:12 "fare colazione". | — | — |
| L23 | «Mi ami?» | "네가 나를 사랑하느냐?" | Keep (see above). | — | — |
| L24 | tre volte mi ha chiamato per nome | 세 번 내 이름을 부르셨죠 | Faithful. | — | — |
| L25 | Così come sono, a mani vuote, io vengo | 있는 모습 그대로, 빈손으로 나아가요 | Faithful; natural. | — | — |
| L26 | Questo peccatore a mani vuote | 빈손인 이 죄인을 | Faithful. | — | — |
| L27 | l'ha chiamato il Re di quel regno | 그 나라의 왕이 부르셨죠 | Faithful. | — | — |
| text.title_short | {hook} \| Mani vuote — canzone del film «Il regno di Dio» | {hook} \| 빈손 — 영상 「하나님의 나라」의 노래 | verse2 (L20 hook) = 91 chars: under 100, one over the brief. | LOW | (optional) {hook} \| Mani vuote — dal film «Il regno di Dio» |
| text.intro | «Mani vuote» è la canzone del film «Il regno di Dio», il nuovo video de «La Bibbia in un solo scorrimento». | … 「한눈에 보는 성경」의 새 영상 … | The form "de «La …»" is accepted but sounds like journalese. Naming the channel reads more cleanly. | LOW | «Mani vuote» è la canzone del film «Il regno di Dio», il nuovo video del canale «La Bibbia in un solo scorrimento». |
| text (other) | song · film · channel · title_single (61) / title_loop (77) · blurb · read_head · read_refs · read_link · site · full · loop · loop_intro · lyrics_head · short_from · ai_note | — | Natural. Title case is correct for Italian. Luca/Giovanni with ":" match NR and the site pack. | — | — |

---

## de — Lutherbibel 1912 (yv 51)

**Verdict: ready (0 HIGH/MED).** It sounds like Luther: "Auf sein Wort", "Ich bin ein sündiger Mensch", "verlasse alles und folge ihm nach",
"Ich kenne ihn nicht", "wandte sich um und sah … an", "weinte bitterlich", "für mich gebeten", "Mahl", "Hast du mich lieb?". "So wie ich bin" is the German "Just as I am".

Rulings on the translator's questions:
- **"Boot" vs Luther 1912 "Schiff"** — keep "Boot". This line is not a quotation. To a reader today, *Schiff* means a large ship, and Luther 1984/2017 also say *Boot* here.
- **L11 "saß er bei mir"** — acceptable. It follows the reviewed English ("with me"), and it is a small, warm addition, not a change of meaning.
  If you want to match the Korean exactly (앉아 계셨죠), use "saß er da" (LOW).
- **read_refs "Lukas 22,31–34.54–62"** — this is correct German citation style (Loccumer Richtlinien), but lay readers 55+ often don't know the dot as a verse separator. Writing the second range out in full is clearer (LOW).

| id | current | back-translation (literal) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | Die ganze Nacht hab ich durchgehalten | 밤새 버텼는데 | Faithful to 붙들고 버텼. "Die ganze Nacht" echoes Luther 5:5. | — | — |
| L02 | und mir blieb nur ein nasses Netz | 남은 건 젖은 그물 하나뿐 | Faithful. | — | — |
| L03 | Im Morgengrauen, kurz vorm Aufgeben und Heimgehen, | 새벽, 포기하고 집에 가기 직전 | 50 chars in 3.0 s (17 cps, the highest of all). The two nouns in a row read heavily. | LOW | Im Morgengrauen, als ich heimgehen wollte, |
| L04 | stieg er in mein Boot | 그분이 내 배에 오르셨죠 | Keep "Boot" (see above). | — | — |
| L05 | Auf sein Wort warf ich das Netz aus | 그분 말씀에 의지해 그물을 던졌죠 | Luther 5:5 verbatim, moved into the past tense. | — | — |
| L06 | und vor dem vollen Netz fiel ich auf die Knie | 가득 찬 그물 앞에서 무릎 꿇었죠 | Luther 5:8 "fiel … zu den Knieen". | — | — |
| L07 | und bekannte: „Ich bin ein sündiger Mensch“ | "나는 죄인입니다" 고백했죠 | Luther 5:8 verbatim. | — | — |
| L08 | Sind deine Hände heute wieder leer? | 오늘도 네 손이 비어 있나요? | Tender, direct. | — | — |
| L09 | So sehr du dich mühst – reicht es nie? | 아무리 애써도 늘 모자란가요? | Faithful. | — | — |
| L10 | Dort, im leeren Boot, | 거기, 빈 배 안에 | Faithful. | — | — |
| L11 | saß er bei mir | 그분이 내 곁에 앉아 계셨죠 | Small addition, same as the English (see above). | LOW | (optional) saß er da |
| L12 | Ich verlasse alles | 나는 모든 걸 버리고 | Luther 5:11 "verließen alles". | — | — |
| L13 | und folge ihm nach | 그분을 따라가요 | Luther 5:11 "folgten ihm nach". | — | — |
| L14 | Ich sagte, ich gehe mit ihm in den Tod, | 그분과 함께 죽음까지 가겠다 했는데 | Luther 22:33 "in den Tod zu gehen". | — | — |
| L15 | doch ehe der Hahn krähte, dreimal, | 닭이 울기 전에 세 번이나 | Luther 22:34 "ehe … dreimal". | — | — |
| L16 | mich am Feuer wärmend, | 불 곁에서 몸을 녹이며 | Correct, but the participle construction reads stiffly in a song. | LOW | (optional) am Feuer, wo ich mich wärmte, |
| L17 | sagte ich: Ich kenne ihn nicht | "나는 그를 모른다" 했죠 | Luther 22:57 verbatim; L14–L17 holds together. | — | — |
| L18 | Als er sich umwandte und mich ansah, | 그분이 돌이켜 나를 보셨을 때 | Luther 22:61. | — | — |
| L19 | ging ich hinaus und weinte bitterlich | 밖에 나가 비통하게 울었죠 | Luther 22:62 verbatim. | — | — |
| L20 | und wusste nicht, dass er für mich gebeten hatte | 그분이 날 위해 간구하신 줄도 모르고 | Luther 22:32. In everyday German *gebeten* alone would mean "asked", but "für mich gebeten" plus the Luther echo makes intercession clear. | — | — |
| L21 | Am Ufer ein Kohlenfeuer, | 바닷가에 숯불 | Luther 21:9 "Kohlen". | — | — |
| L22 | das Mahl schon bereitet | 식사가 이미 차려져 | Luther 21:12 "Mahl". The Korean 아침 is only implied by L21's dawn shore. Acceptable. | — | — |
| L23 | „Hast du mich lieb?“ | "네가 나를 사랑하느냐?" | Luther 21:15–17 verbatim. | — | — |
| L24 | dreimal rief er meinen Namen | 세 번 내 이름을 부르셨죠 | Faithful. | — | — |
| L25 | So wie ich bin, mit leeren Händen, komm ich | 있는 모습 그대로, 빈손으로 나아가요 | Hymn echo, good. | — | — |
| L26 | Den Sünder mit leeren Händen | 빈손인 죄인을 | The accusative comes first and carries over to L27; natural. | — | — |
| L27 | rief der König jenes Reiches | 그 나라의 왕이 부르셨죠 | Faithful. "jenes" is elevated, which fits the register. | — | — |
| text.title_short | {hook} \| Leere Hände – Titellied zu „Das Reich Gottes“ | {hook} \| 빈손 – 「하나님의 나라」 주제곡 | verse2 = 96 and final = 91 chars, under 100 but over the brief's 90. The verse2 title would start with "und wusste nicht …". | LOW | (optional) {hook} \| Leere Hände – Lied zu „Das Reich Gottes“ |
| text.read_refs | Lukas 5,1–11 (…) → Lukas 22,31–34.54–62 (…) → Johannes 21,1–19 (…) | 누가복음 5,1–11 → 누가복음 22,31–34.54–62 → 요한복음 21,1–19 | Correct but hard for lay readers (see above). | LOW | Lukas 5,1–11 (die leeren Netze; Jesus steigt ins Boot) → Lukas 22,31–34 und 54–62 (Petrus verleugnet ihn dreimal) → Johannes 21,1–19 (das Mahl am Ufer; dreimal gefragt) |
| text (other) | song · film · channel · title_single (62) / title_loop (87) · blurb · intro · read_head · read_link · site · full · loop · loop_intro · lyrics_head · short_from · ai_note | — | Natural. "Das Reich Gottes" is Luther's wording. The blurb echoes Luther 5:5 ("gearbeitet und nichts gefangen") and 22:61 ("verleugnet"). "18-mal" is spelled correctly. | — | — |
