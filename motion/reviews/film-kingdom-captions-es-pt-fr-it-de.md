# 「kingdom」 caption review — es · pt-BR · fr · it · de (captions only)

Reviewer: native-speaker evangelical/Reformed Bible-teacher persona, one per language. Report only — no language file edited.
Sources: `motion/films/kingdom/i18n/<code>.json` vs `script.json` (Korean) and `en.json` (reviewed English meaning);
key point from `CAPTIONS-BRIEF.md`; translator back-translations `backtr-<code>.md`. Severity: HIGH = wrong meaning/theology/unreadable ·
MED = fix before upload · LOW = optional. Back-translations in the tables are my own literal Korean renderings.

This round **es and pt-BR are captions only (no narration track)**, so they were judged as on-screen captions plus their labels
(L1 … E1, C10–C15), not for speakability. No quote in these five files has a `voice`, so the caption is always the full `text`.

**Totals: HIGH 0 · MED 1 (fr N09c) · LOW 20.** All five can ship. fr needs its one MED fix first.

## Common checks (all five)

- `node motion/films/check-quotes.mjs kingdom <code>`: **38/38 `ok` in es, pt-BR, fr, it, de** (run 2026-12-17).
- Editions match the site packs: es RVR1960 (YV 149) · pt-BR Almeida ARC (YV 212) · fr LSG (YV 93) · it Nuova Riveduta (YV 122) ·
  de Luther 1912 (YV 51). No versification differences in the 38 refs, so no `usfm` overrides are needed. Cite styles match each pack
  (de `Markus 1,15` · `1. Petrus 5,2` · `Apostelgeschichte`; the others `Book 1:15`).
- Digits: all five packs use ASCII digits; narration writes numbers as words.
- Key-point words, checked line by line:

| key term | es | pt-BR | fr | it | de |
|---|---|---|---|---|---|
| kingdom of God (= Mk 1:15) | el reino de Dios | o Reino de Deus | le royaume de Dieu | il regno di Dio | das Reich Gottes |
| kingdom of heaven (N07 = Mt 13:31) | el reino de los cielos | o Reino dos céus | le royaume des cieux | il regno dei cieli | Himmelreich |
| refrain K02/K04/K07/K09 (identical ×4) | Esto / es el reino de Dios. | Isto / é o Reino de Deus. | Voilà / le royaume de Dieu. | Questo / è il regno di Dio. | Das / ist das Reich Gottes. |
| Your kingdom come (N100 · N30 · Q2 = Mt 6:10) | Venga tu reino | Venha o teu Reino | Que ton règne vienne | Venga il tuo regno | Dein Reich komme |
| charcoal fire ×5 (= Jn 21:9) | brasas | brasas | charbons allumés | brace | Kohlen |
| catching men (Q102 ↔ N172) | serás pescador de hombres | serás pescador de homens | tu seras pêcheur d'hommes | sarai pescatore di uomini | von nun an wirst du Menschen fangen |
| sword / cross | espada / cruz | espada / cruz | épée / croix | spada / croce | Schwert / Kreuz |
| empty hands (N21 · N25c) | con las manos vacías | de mãos vazias | les mains vides | a mani vuote | mit leeren Händen |
| least (Q20 ↔ N29e) | más pequeños | pequeninos | plus petits | minimi | geringsten |

All of them are consistent through every line. The film's key point lands in all five languages (details per language below).

- **N172 "three thousand" vs Acts 2:41 (translator flag for pt-BR, but it applies to all five).** Every edition says "about"
  (RVR "como tres mil", ARC "quase três mil", LSG "environ trois mille", NR "circa tremila", Luther "bei dreitausend"). The Korean
  source ("삼천 명") and en.json both round it. N172 is narration, not a quote, so the round number is a normal retelling. **Keep.**
  (If the owner wants it exact, the Korean source should change first, then all languages.)
- Some quote captions end on `,` or `;` because the verse goes on (Q19b, Q5, Q140, Q21 in several languages). That is cosmetic and comes
  from verbatim text. It is not counted below.

---

## es (RVR1960, YV 149)

**Verdict: ship as is.** check-quotes 38/38 ok. The prose is faithful to the Korean, simple and reverent. It reuses RVR wording when the
story retells a verse ("cayó de rodillas ante Jesús", "se ciñó la ropa", "fue alzado al cielo", "el Hijo del Hombre"). Every key term
follows RVR1960 (see the common table). N22e "Rescate … en lugar de muchos" ties cleanly to Q11 "en rescate por muchos". N29e "uno
de los más pequeños" echoes Q20 "uno de estos mis hermanos más pequeños". Labels are short, correct and use RVR book names, and C5
"Hasta lo último de la tierra" = Acts 1:8. No drift, omissions or additions were found against the Korean.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| N137 | Aun así, él / entró en esa ciudad. | 그래도, 그는 / 그 성으로 들어갔습니다. | The line break leaves the bare pronoun "él" at the end of caption line 1. It looks unfinished on screen. | LOW | `Aun así, / él entró en esa ciudad.` |
| N14 | Al llegar el día, Jesús / compareció ante el gobernador Pilato. | 날이 밝자, 예수님은 / 총독 빌라도 앞에 서셨습니다. | Same issue: the subject sits at the line end. This is harmless. | LOW | `Al llegar el día, / Jesús compareció ante el gobernador Pilato.` |

Counts: HIGH 0 · MED 0 · LOW 2.

---

## pt-BR (Almeida Revista e Corrigida, YV 212)

**Verdict: ship as is (LOW polish optional).** check-quotes 38/38 ok. The prose is faithful and warm, with good Brazilian register
("disparou", "foram crucificados", "Pai-Nosso"). The key terms follow ARC. "Reino" is capitalised exactly as ARC prints it in Mk 1:15,
Mt 6:10 and Lk 23:42, and the lowercase "reino a Israel" (Q6, N15d) keeps the earthly kingdom visibly apart. The ties land: N29e "um dos
pequeninos" ↔ Q20 "meus pequeninos irmãos", N22e "Resgate" ↔ Q11 "em resgate de muitos", N167 "amava" ↔ Q118 "amas-me?". Labels are
correct, with ARC book names, and C5 "Até aos confins da terra" = Acts 1:8 ARC.

**Translator flags:**
- **Q101 "por que sou um homem pecador".** I re-fetched LUK.5.8 from YV 212. ARC prints exactly «Senhor, ausenta-te de mim, por que
  sou um homem pecador.» Verbatim is the rule, so it stays. On screen a modern reader may take "por que" for a typo of "porque". There is
  no question mark, so nobody will read it as "why". Older evangelicals who use ARC know this text. The `hl` "sou um homem pecador" is
  unaffected. Keep it; this is LOW and informational only.
- **N172 "três mil" vs Acts 2:41 "quase três mil almas":** keep. See the common note. The Korean source rounds the number too.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| Q101 | Senhor, ausenta-te de mim, / por que sou um homem pecador. | 주여, 나를 떠나소서, / 나는 죄인이기 때문입니다. | This is ARC's own spelling (verified). Modern orthography would be "porque". Verbatim wins. | LOW | keep (no change) |
| N146 | …e se aquentava junto às brasas no pátio do sumo sacerdote. | …대제사장의 뜰 숯불 곁에서 몸을 녹이고 있었습니다. | "aquentar-se" is ARC's old word (Jn 18:18). A 55+ Brazilian reads "aquecer-se" more naturally in prose. | LOW | `Pedro o seguiu de longe / e se aquecia junto às brasas no pátio do sumo sacerdote.` |
| N24 | A acusação que pregaram contra ele / era, na verdade, a pura verdade. | 그에게 못 박아 붙인 죄목은 / 사실, 순전한 진실이었습니다. | "na verdade … a pura verdade" repeats a word, and "pura" adds emphasis the Korean doesn't have. | LOW | `A acusação que pregaram contra ele / era, na realidade, a verdade.` |
| C15 | A manhã em que chamou de novo | 다시 부른 아침 | The object is missing ("called whom?"). The Korean implies Peter. | LOW | `A manhã em que o chamou de novo` |
| N137 / N14 | Mesmo assim, ele / entrou… · Quando amanheceu, Jesus / ficou… | 그래도, 그는 / 들어갔다 · 날이 밝자, 예수님은 / 섰다 | The subject is left alone at the end of caption line 1. | LOW | `Mesmo assim, / ele entrou naquela cidade.` · `Quando amanheceu, / Jesus ficou diante do governador Pilatos.` |

Counts: HIGH 0 · MED 0 · LOW 5.

---

## fr (Louis Segond 1910, YV 93)

**Verdict: ship after 1 MED fix (N09c).** check-quotes 38/38 ok. The prose is faithful, clear and reverent. It borrows LSG vocabulary
where the story retells a verse ("souverain sacrificateur", "reprirent ceux qui les amenaient", "a mis son vêtement et sa ceinture",
"brigands", "lieu très saint"), which is right for a Protestant audience that reads LSG. The ties hold: Q11 "la rançon" ↔ N22e "Une
rançon", Q20 "ces plus petits de mes frères" ↔ N29e "l'un des plus petits", and "charbons allumés" appears in all 5 charcoal lines.

**Translator flag: "règne" (Mt 6:10, Lk 23:42) vs "royaume" (Mk 1:15).** The link does land, and French makes it *stronger*.
N09d defines the kingdom as «là où Dieu **règne** comme Roi», and N30 explains «Que ton **règne** vienne» as «Dieu, **règne** en
Roi». So the viewer hears royaume = règne = God reigning, which is exactly the film's key point. «Que ton règne vienne» is also the
Notre Père every French Christian prays (Protestant and Catholic), so N100/N30/Q2 are instantly recognised. Q13 «quand tu viendras
dans ton règne» → N25c «il est entré dans ce royaume» reads naturally after N09d. Keep each verse's own word. An optional bridge in N100
is listed as LOW.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| N09c | Quand on entend « le ciel », / on pense facilement au seul lieu où l'on va après la mort. | '하늘'이라는 말을 들으면, / 죽은 뒤에 가는 유일한 곳을 쉽게 떠올립니다. | «au seul lieu où l'on va» reads first as "the *only/single* place one goes after death". The key "*only* think of" (= not only a place after death, N09c → N09d) is blurred on the key-point line. | MED | `Quand on entend « le ciel », / il est facile de ne penser qu'au lieu où l'on va après la mort.` |
| N105 | Il est venu tant de poissons que les filets se rompaient. | 고기가 너무 많이 와서 그물이 찢어지고 있었습니다. | «Il est venu tant de poissons» is a calque. LSG Lk 5:6 says «ils prirent une grande quantité de poissons». | LOW | `Ils ont pris tant de poissons que leurs filets se rompaient.` |
| N111 | …sa belle-mère, couchée avec la fièvre, s'est levée… | …열병으로 누워 있던 장모가 일어나… | «couchée avec la fièvre» is slightly odd French. | LOW | `Dans la maison de Pierre, / sa belle-mère, alitée avec de la fièvre, s'est levée / et a servi Jésus et ceux qui étaient avec lui.` |
| N20b | Jésus, voyant cela, a été indigné. | 예수님은 그것을 보시고 분개하셨습니다. | «s'indigner» is the natural verb (LSG Mc 10:14 «fut indigné» is fine in a verse, but the passé composé «a été indigné» is stiff). | LOW | `Jésus, voyant cela, s'est indigné.` |
| N137 / N14 | Pourtant, il / est entré… · Au lever du jour, Jésus / a comparu… | 그래도, 그는 / 들어갔다 · 날이 밝자, 예수님은 / 나섰다 | The clitic «il» is cut off from its verb by the line break, which is awkward in French. Moving the break fixes it. | LOW | `Pourtant, / il est entré dans cette ville.` · `Au lever du jour, / Jésus a comparu devant le gouverneur Pilate.` |
| N100 | C'est ce royaume même que nous demandons chaque fois que nous prions : / « Que ton règne vienne. » | 우리가 기도할 때마다 구하는 바로 그 나라입니다: / '당신의 다스리심이 임하소서.' | Optional: make the royaume→règne step explicit at first mention. N09d already bridges it, so this is not needed. | LOW | `C'est ce royaume, ce règne de Dieu, que nous demandons chaque fois que nous prions : / « Que ton règne vienne. »` |
| Q109 | je suis prêt à aller avec toi / et en prison et à la mort. | 나는 당신과 함께 / 옥에도 죽음에도 갈 준비가 되어 있습니다. | The caption starts lowercase and has no «Seigneur», because LSG interrupts with «lui dit Pierre». The meaning is intact. Keep verbatim. | LOW | keep |

Typography (not counted): the LSG quotes print `;` `!` `:` without the French space before them (Q102 «point;», Q106 «Seigneur!»,
Q130 «Galilée:»), while the narration uses the space. That comes from the verbatim source, so leave it.

Counts: HIGH 0 · MED 1 · LOW 6.

---

## it (Nuova Riveduta 2006, YV 122)

**Verdict: ship as is.** check-quotes 38/38 ok. The Italian is natural, sober and reverent, and close to the Korean, with no drift or
additions. NR vocabulary is reused in the prose ("prendere il largo", "si fece avanti", "si cinse la veste", "elevato in cielo",
"il Figlio dell'uomo"). The key terms are consistent: N07 "il regno dei cieli" = Mt 13:31 and "il regno di Dio" = Mk 1:15, and
N09c «è facile pensare *solo* al luogo dove si va dopo la morte» makes the "not only after death" point cleanly. N167 «voleva bene al
Signore» picks up NR's own «mi vuoi bene?» (Q118/Q119), so the love dialogue stays in one register. N29e «uno dei minimi» ↔ Q20
«miei minimi fratelli» ties too.

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| N22e | Il prezzo di riscatto: / il prezzo pagato al posto di molti, per i loro peccati. | 속전의 값: / 많은 사람 대신 그들의 죄를 위해 치른 값. | "prezzo … prezzo" is repetitive. The first term only needs to echo Q11 «prezzo di riscatto». | LOW | `Prezzo di riscatto: / ciò che si paga al posto di molti, per i loro peccati.` |
| N137 / N14 | Eppure egli / entrò in quella città. · Fattosi giorno, Gesù / comparve… | 그래도 그는 / 그 성으로 들어갔습니다. · 날이 밝자, 예수님은 / 나타나셨다… | The subject is left at the end of caption line 1. | LOW | `Eppure, / egli entrò in quella città.` · `Fattosi giorno, / Gesù comparve davanti al governatore Pilato.` |

Counts: HIGH 0 · MED 0 · LOW 2.

---

## de (Lutherbibel 1912, YV 51)

**Verdict: ship as is (LOW polish optional).** check-quotes 38/38 ok. The German prose is faithful and dignified and leans on Luther
wording where the story retells a verse ("auf die Höhe fahren", "des Menschen Sohn", "fuhren … an", "wurde er unwillig",
"Zur Bezahlung für viele", "gürtete das Hemd um sich", "aufgehoben"). That suits a Luther-reading audience. The key terms are
consistent: Himmelreich (Mt 13:31) = Reich Gottes (Mk 1:15) in N07, «Dein Reich komme» ×3, «Menschen fangen» Q102 = N172, Schwert/Kreuz,
«mit leeren Händen» ×2, and «geringsten» Q20 ↔ N29e. N167 «liebhabe» echoes Luther's «hast du mich lieb?». The narration uses modern
spelling (dass). The Luther 1912 quotes keep daß/zerriß, and the inline quote in N120 correctly keeps Luther's «daß». Luther 1912's
«HERR» for Jesus (Q101, Q19, Q109, Q114, Q119, Q6, Q13, Q150, N164) is verbatim. The narration's own «den Herrn» (N167) is right.

**Translator flags:**
- **«Kohlen» (Jn 21:9) vs «Kohlenfeuer» (Jn 18:18):** keep «Kohlen» in all five lines, as the rule requires. The link still
  lands: a reader who opens Jn 18:18 finds «Kohlenfeuer», which visibly contains the same word, and N165 states the
  identity. «wärmte sich an den Kohlen» (N146) and «an den Kohlen» (N174) are natural German.
- **1 Pet 5:2 «die Herde Christi» (Luther 1912) where Greek/Korean say "flock of God":** this is verbatim Luther and theologically sound,
  since Christ is God and the flock is his. It even sharpens the film's tie: Jesus said «Weide meine Schafe!» (Q120), and Peter writes
  «Weidet die Herde Christi» (Q140). The shepherd verb is the same and the flock is Christ's own. N174 doesn't name the flock, so
  nothing clashes. **Keep.**

| id | current | back-translation (ko) | issue | sev | replacement |
|---|---|---|---|---|---|
| N111 | Im Haus des Petrus / stand seine Schwiegermutter, die mit Fieber daniederlag, auf / und diente… | 베드로의 집에서 / 열병으로 누워 있던 그의 장모가 일어나 / 섬겼다… | The separable «auf» is held back to the end of caption line 2, after a relative clause. It reads heavily. | LOW | `Im Haus des Petrus / lag seine Schwiegermutter mit Fieber, doch sie stand auf / und diente Jesus und denen, die bei ihm waren.` |
| N25e | Als Jesus verschied, / geschah im Tempel dies. | 예수님이 숨지실 때, / 성전에서 이것이 일어났습니다. | «geschah … dies» at the end is stilted. | LOW | `Als Jesus verschied, / geschah im Tempel Folgendes.` |
| N22e | „Zur Bezahlung für viele“: / der Preis, der an ihrer Stelle für die Sünden vieler bezahlt wird. | '많은 사람을 위한 값': / 그들 대신 많은 이의 죄를 위해 치러지는 값. | «ihrer» comes before its referent «vieler», which makes the clause briefly unclear. | LOW | `„Zur Bezahlung für viele“: / der Preis, der für die Sünden vieler an ihrer Stelle bezahlt wird.` |
| N29d | Wenn wir diesem Ruf folgen und Jesus als unserem König vertrauen und nachfolgen, / … | 우리가 이 부르심을 따르고 예수님을 우리 왕으로 믿고 따를 때, / … | «folgen … nachfolgen» repeats a word. The Korean says "before that call", which is closer to «antworten». | LOW | `Wenn wir auf diesen Ruf antworten und Jesus als unserem König vertrauen und nachfolgen, / kommt dieses Reich jetzt in unser Leben.` |
| Q108b | keinen Stein auf dem andern lassen, / darum daß du nicht erkannt hast… | 돌 하나도 돌 위에 남기지 않을 것이니, / 네가 알지 못했기 때문이다… | The caption opens on a bare infinitive phrase with no subject or finite verb, so it reads as a fragment. The verbatim contiguous text from the same verse gives it a verb. | LOW | `"text": "und werden dich schleifen und keinen Stein auf dem andern lassen, / darum daß du nicht erkannt hast die Zeit, darin du heimgesucht bist."` (keep `hl`. Re-run check-quotes) |

Counts: HIGH 0 · MED 0 · LOW 5.

---

## Totals

| lang | HIGH | MED | LOW | HIGH/MED ids |
|---|---|---|---|---|
| es | 0 | 0 | 2 | — |
| pt-BR | 0 | 0 | 5 | — |
| fr | 0 | 1 | 6 | N09c |
| it | 0 | 0 | 2 | — |
| de | 0 | 0 | 5 | — |
| **all** | **0** | **1** | **20** | |

Only fix before upload: **fr N09c** → `Quand on entend « le ciel », / il est facile de ne penser qu'au lieu où l'on va après la mort.`
