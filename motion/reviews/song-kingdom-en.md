# 「빈손」 ("Empty Hands", kingdom theme song) — native review: en (ESV)

Reviewer: native English speaker, evangelical/Reformed Bible teacher and lyricist. Report only: no language file was edited.
Sources: `motion/films/kingdom/sound/theme/i18n/en.json` (reviewed) · `i18n/ko.json` (source) · `lyrics.json` (ids, `echo`, sung order) ·
`mv-lyrics.json` (cue times) · `mv-edit.json` (`shorts.*.hook`) · `motion/films/song/sheet.mjs` (how `text` is assembled).
Audience: Christians 55+ who don't know the Bible well, reading these lines as captions under the Korean song, plus English viewers of the international channel.

**Verdict: ready after one MED fix (L03). HIGH 0 · MED 1 · LOW 9.**

**Verse check.** I fetched every echo verse again with `fetch-verse.mjs 59` (ESV): LUK 5:3, 5:5, 5:6, 5:8, 5:11 · LUK 22:32, 22:33, 22:34, 22:55, 22:57, 22:61, 22:62 · JHN 21:9, 21:12, 21:15, 21:17.
The echo lines use ESV wording where they lean on a verse: "At his word I let down the nets" (5:5 "at your word I will let down the nets"), "I am a sinful man" (5:8), "left everything … followed him" (5:11), "go with … to death" (22:33), "rooster" (22:34, not KJV "cock"), "I do not know him" (22:57), "turned and looked at" (22:61), "went out and wept bitterly" (22:62), "prayed for" (22:32), "charcoal fire" (Jn 21:9), "breakfast" (21:12), "Do you love me?" (21:15–17).
L19 follows ESV "bitterly" and not the Korean 한참을 ("for a long while"). That is correct under the echo rule, and the meaning is the same.

**Theology holds.**
- **Peter's denial** is a real denial, three times, before the rooster crowed (L14–L17).
- **Jesus' look** is the Lord turning to look at Peter, in Lk 22:61's words (L18).
- **Jesus' prayer** came before the denial (L20). See the LOW note on "not knowing".
- **The threefold question** "Do you love me?" is asked three times by name (L23–L24), and it answers the three denials.
- **Grace**: the King calls the empty-handed sinner (L26–L27), and the sinner comes "just as I am" (L25). This is grace, not reward.
L25 "Just as I am, … I come" echoes Charlotte Elliott's hymn, which every older English-speaking evangelical knows. This is a strong choice.

**L11 "with me" (the Korean 앉아 계셨죠 has no "with me").** My ruling is keep (LOW). It is an addition, but it is not wrong. The singer is Peter ("my boat", L04), and in Lk 5:3 Jesus did sit in Simon's boat. The line also says what the Korean implies: he was there in my emptiness.
The only cost is a small shift of person inside the chorus: "your hands … you try" turns into "with me". But the chorus turns to "I follow him" two lines later anyway, so the shift does not jar.
If the owner wants the literal reading: L10 "In the empty boat" / L11 "there he sat". This also echoes ESV 5:3 "he sat down".

**Pronouns for Jesus.** The song never names Jesus, so in English he is "he/him" throughout (Korean 그분). I would keep lower case, because ESV, the quoted translation, does not capitalise divine pronouns. The antecedent is always clear from the story and the pictures.

**Caption timing.** I measured each line against its shortest cue in `mv-lyrics.json`. The fastest lines are L14 13.2 cps (41 chars / 3.10 s), L06 13.0, L03 12.8 and L15 12.5. Everything else is at 12 cps or under. All lines can be read in time.
The lines that run across captions read correctly as one sentence, and each fragment also makes sense on its own: L03→L04, L05→L07, L10→L11, L12→L13, L14→L17, L18→L20, L21→L24 and L26→L27.
**Exception: L03→L04 has a dangling modifier.** As the lines stand, "about to give up and go home" grammatically belongs to *he*, so it reads as if Jesus was the one about to give up. That is the one MED. The fix is also shorter (11.8 cps).

**Titles** (`title_short` with the real hooks from `mv-edit.json`, first letter capitalised as `sheet.mjs` does):
- single 63 · loop 77
- chorus1 (L08) 84: "Are your hands empty again today? | Empty Hands — Theme Song of “The Kingdom of God”"
- verse2 (L20) 83: "Not knowing he had prayed for me | Empty Hands — Theme Song of “The Kingdom of God”"
- final (L25) 89: "Just as I am, with empty hands, I come | Empty Hands — Theme Song of “The Kingdom of God”"

All titles are ≤ 100 characters. With the optional L20 wording the verse2 title is 90 characters.

| id | current | back-translation (literal, to Korean) | issue | severity | replacement |
|---|---|---|---|---|---|
| L01 | I held on all through the night | 밤새도록 버텼다 | Faithful (붙들고 버텼는데). The concessive 는데 ("…but") is carried weakly by "and" in L02, and "all … all" repeats across L01–L02. Optional. | LOW | `All night long I held on,` (with L02 below) |
| L02 | and all I had left was one wet net | 그리고 남은 건 젖은 그물 하나뿐이었다 | Faithful. "but" restores the 는데 contrast. Optional. | LOW | `but all I had left was one wet net` |
| L03 | At dawn, about to give up and go home, | 새벽에, 포기하고 집에 가려던 참에 | **Dangling modifier.** It is joined to L04 "he stepped into my boat", so "about to give up" grammatically describes *Jesus*. 다 접고 = "packing it all up". The fix is also shorter (35 chars, 11.8 cps instead of 12.8). | MED | `At dawn, as I packed up to go home,` |
| L04 | he stepped into my boat | 그분이 내 배에 올라타셨다 | Faithful. ESV 5:3 "Getting into one of the boats, which was Simon's". | — | — |
| L05 | At his word I let down the nets | 그분 말씀대로 내가 그물을 내렸다 | ESV 5:5 verbatim, put into the past tense. | — | — |
| L06 | and fell to my knees before the bursting nets | 터질 듯한 그물 앞에 무릎을 꿇었고 | Faithful (가득 찬 → "bursting" also carries ESV 5:6 "nets were breaking"). 13.0 cps is the tight side. Optional trim to 41 chars. | LOW | `and fell on my knees by the bursting nets` (optional) |
| L07 | I confessed, “I am a sinful man” | "나는 죄인입니다" 하고 고백했다 | ESV 5:8 verbatim. | — | — |
| L08 | Are your hands empty again today? | 오늘도 당신 손이 비어 있나요? | Faithful. Carries the title word, so it works as a hook. | — | — |
| L09 | However hard you try, is it never enough? | 아무리 애써도 결코 충분하지 않나요? | Faithful (애써도 늘 모자란가요). | — | — |
| L10 | There on the empty boat | 저기 그 빈 배 위에 | Faithful. "in the boat" is the more natural English for a small fishing boat (ESV uses "in the boat"). Optional. | LOW | `There in the empty boat` (optional) |
| L11 | he was sitting with me | 그분이 나와 함께 앉아 계셨다 | "with me" is an addition (see ruling above). It is accurate to Lk 5:3 (Jesus sat in Peter's boat) and does not change the meaning. Keep. A literal option is given. | LOW | keep; literal option: L10 `In the empty boat` / L11 `there he sat` |
| L12 | Leaving everything behind, | 모든 것을 뒤에 두고 | ESV 5:11 "left everything". | — | — |
| L13 | I follow him | 나는 그분을 따라간다 | ESV 5:11 "followed him". The present tense matches 따라가요. | — | — |
| L14 | I said I would go with him even to death, | 그분과 함께 죽는 데까지라도 가겠다고 했건만 | ESV 22:33. The fastest line at 13.2 cps, but readable. Optional contraction. | LOW | `I said I'd go with him even to death,` (optional, 37 chars) |
| L15 | yet before the rooster crowed, three times, | 그런데 닭이 울기 전에, 세 번이나 | Faithful. "yet" carries -더니, and the comma before "three times" keeps the weight of 세 번이나. ESV "rooster". | — | — |
| L16 | warming myself by the fire, | 불 곁에서 몸을 녹이며 | Faithful. | — | — |
| L17 | I said I did not know him | 나는 그분을 모른다고 말했다 | ESV 22:57 "I do not know him". A clear denial. | — | — |
| L18 | When he turned and looked at me, | 그분이 돌아서서 나를 바라보셨을 때 | ESV 22:61 "turned and looked at". 그 눈빛 ("that gaze") turns into a clause, but the look is still the cause of the weeping. Fine. (Optional: "When the Lord turned and looked at me," is closer to ESV and names him. Not required.) | — | — |
| L19 | I went out and wept bitterly | 나는 밖에 나가 몹시 울었다 | ESV 22:62 verbatim. "bitterly" is used for 한참을, by the echo rule. | — | — |
| L20 | not knowing he had prayed for me | 그분이 날 위해 기도하셨던 것도 모른 채 | Faithful to the Korean, but the 도 ("even") is lost. In Lk 22:32 Jesus *told* Peter "I have prayed for you", so "realizing" is truer to the text than "knowing" (줄 모르다 also means "not realize"). This line is also the verse2 Shorts title (90 chars with the change). Optional. | LOW | `not even realizing he had prayed for me` |
| L21 | A charcoal fire on the shore, | 바닷가의 숯불 | ESV Jn 21:9 "charcoal fire". | — | — |
| L22 | breakfast ready and waiting | 아침 식사가 차려져 기다리고 | ESV 21:12 "breakfast". 차려 놓고 (he prepared it) is implied. Fine. | — | — |
| L23 | “Do you love me?” | "네가 나를 사랑하느냐?" | ESV 21:15–17 verbatim. | — | — |
| L24 | three times he called my name | 세 번 그분이 내 이름을 부르셨다 | Faithful ("Simon, son of John" three times). It mirrors the three denials. | — | — |
| L25 | Just as I am, with empty hands, I come | 있는 모습 그대로, 빈손으로, 나아갑니다 | Faithful (빈손 그대로 나아가요) and echoes the hymn "Just As I Am". Excellent. | — | — |
| L26 | This empty-handed sinner | 이 빈손의 죄인을 | "This" makes the singer the sinner, which fits the song. Grace is clear. | — | — |
| L27 | was called by the King of that kingdom | 그 나라의 왕에게 부르심을 받았다 | Faithful. 그 나라 → "that kingdom" points to the film's title, and the title card shows "The Kingdom of God". Keep. | — | — |
| text.title_single | Empty Hands \| Theme Song of “The Kingdom of God” (OST) · Lyrics | 빈손 \| 「하나님 나라」 주제곡(OST) · 가사 | 63 chars. "Theme Song … (OST)" says the same thing twice in English, but OST is the K-content search word, so keep it. | — | — |
| text.title_loop | Empty Hands — 1-Hour Loop \| Theme Song of “The Kingdom of God” (OST) · Lyrics | 빈손 — 1시간 반복 \| … | 77 chars. Natural. | — | — |
| text.title_short | {hook} \| Empty Hands — Theme Song of “The Kingdom of God” | {훅} \| 빈손 — 「하나님 나라」 주제곡 | Real titles are 84 / 83 / 89 chars, all under 100. | — | — |
| text.blurb | Peter worked all night and caught nothing. Jesus stepped into that empty boat — and never left the man who denied him three times. | 베드로는 밤새 일했지만 아무것도 잡지 못했다. 예수님은 그 빈 배에 오르셨고, 세 번 그분을 부인한 사람을 결코 떠나지 않으셨다. | Faithful to the Korean, and it names Peter and Jesus, which the lyrics never do. Optional ESV echo: "Peter toiled all night and took nothing." | — | — |
| text.intro | “Empty Hands” is the theme song of “The Kingdom of God,” the new film from Bible in One Scroll. | … | Natural. | — | — |
| text.read_head | 📖 Read the story behind the song in the Bible | … | Natural. | — | — |
| text.read_refs | … → Luke 22:31–34, 54–62 (denied three times) → … | … (세 번 부인당함) … | "(denied three times)" does not say who denied whom. A reader who doesn't know the Bible may read it as "Jesus was denied" or be unsure. Optional. | LOW | `Luke 5:1–11 (the empty nets; Jesus steps into the boat) → Luke 22:31–34, 54–62 (Peter denies Jesus three times) → John 21:1–19 (breakfast on the shore; asked three times)` |
| text.read_link | Read it in the ESV | ESV로 읽기 | Fine. The link goes to bible.com/59 (ESV). | — | — |
| text.site | The whole Bible story at once | 성경 전체 이야기를 한 번에 | Slightly flat in English. Using the site's own name reads better. Optional. | LOW | `The whole Bible story in one scroll` |
| text.full / loop / loop_intro / lyrics_head / short_from | Listen to the full song · 1-hour loop · “Empty Hands” for one hour — 18 times in a row, with lyrics. · [Lyrics — English translation] · From “Empty Hands,” the theme song of “The Kingdom of God.” | … | Natural and correct. | — | — |
| text.ai_note | The song was made with AI. | 노래는 AI로 만들었습니다. | Fine ("This song was made with AI." reads slightly better, but this is trivial). | — | — |

**LOW (9):** L01, L02, L06, L10, L11, L14, L20, text.read_refs, text.site. All are optional. The L18 "the Lord" wording and the blurb echo are suggestions only and are not counted.
