# 「kingdom」 10-4: 다시 쓰는 장면 — 관리자 2026-12-04 "가자"
Batch 10-3 is final (Jerusalem v18, Pentecost t10, mother-in-law room c9). Batch 10-4 redraws three blocks whose lines exist in the round-10
script but whose picture is old or missing. Read `common.md`, then `shared.md` (both in this folder), then `batch3.md` (the bar section and
"Common"), then this file. Where they disagree, this file wins. All times come from `script.json` `at` through `beats(B)`; only T0/T1 are literal.

## What the owner said during 10-3 (new — follow these too)
- A cut to a **clearly different composition** is fine. A cut to a **similar** composition reads as a camera jump — don't.
- **Don't depict words literally** (rules.json `not-literal`): "누워있다고 해서 누운 모습까지 넣을 필요 없잖아." Show the meaning, not each noun.
- Don't force emptiness: people may stand around; avoiding them looks more awkward. Crowds spread naturally, never clumped in a block.
- Camera rises/moves start and end softly (smootherstep); never "rushes up".
- Dark red/brown smoke masses and sourceless smoke were disliked. Low-poly blobs (trees as flat purple blobs floating in the sky) were caught.
- Every shadow has a visible caster. No black frames, no shaking, no ghosting from dissolves.
- Jesus ≤ 8 % of the frame, never central, no face or profile, no halo. Men: tied head cloth, broad level shoulders.
- Readable in 1 s on a phone. No near-still stretch over 3 s.

## Common for 10-4
- Own files only (names below). No git commits. Don't edit files another agent owns. Copy code with a source comment.
- Render, then run every check in `common.md`; also the 30 fps jump scan (90×160 grey frames; flag a frame whose diff is > 4× both
  neighbours; only planned cuts may flag) and cold-vs-sequential seams (render boundaries with `--from` mid-block and compare).
- Compare against the previous version of the same lines (paths below) — say plainly what got better and what got worse. If anything got
  worse, fix it before reporting.
- Report as `common.md` says, under 400 words, with honest weak spots. Korean or English.

## A. 3부 가이사랴 빌립보 N120–N124, film 265.3 → 320.0 (54.7 s). Files: `road-caesarea.js`, `sample-r10-caesarea.html`
The screen notes in script.json still say "큰 바위". **Ignore the rock.** In 「그리스도」 the owner rejected the rock/cave composition
("바위·동굴 구성이 이해 안 됨", 2026-11-11) and approved the road at magic hour: `motion/films/christ/road-pastel.js` (read its whole
header — every owner note in it applies here too), used in `motion/films/christ/film.html` lines 62–65, rendered in the published film
(`motion/out/christ-v.mp4` if present; otherwise render `films/christ/film.html` u 51–77 with `--from/--to`). Copy it into `road-caesarea.js`
(source comment) and retime it to this film's lines — the four modes stretched to fit, each with motion throughout (no still > 3 s):
- N120 265.3 "어느 날 예수님이 제자들에게 물으셨습니다 '너희는 나를 누구라 하느냐'" + N121 272.8 + L101/Q105 276.2 + N121b 283.1 →
  `confess` (≈ 26 s): the band walks up the road, he stops and turns to them (N120), Peter steps out into the warmest light (N121 → Q105);
  on N121b the gold light spreads over the whole hillside (the meaning: the promised king). Needs new continuous action for the length —
  e.g. the camera's slow rise over the fields while the light grows, the band settling around Peter; never a freeze.
- N122 291.5 → `foretell` (11.4 s). N123 302.9 + Q106 307.7 → `protest` (11.9 s; Peter hurries past, turns, spreads his arms, then holds
  his arm — slow it, add a beat of the two standing). N124 314.8 → `alone` (5.2 s, the first star).
- The next line N126 (320.0) is the woodcut road (`sample-part3b.html`?) — find the module that draws 320 and end on a frame that cuts to it.
  Previous line N119 (258.3, the lone figure climbing a darkening mountain) — check what draws it and start on a clearly different composition.
- Peter = RD_PETER in road-pastel (keep its look) — but check his head cloth against shared.md (indigo `#3b4f6b`); if they differ, use
  this film's Peter colours so he is the same man as in the lake and the rooster scenes, and say so.

## B. 4부 삭개오 N132–N35, film 412.5 → 496.1 (83.6 s). Files: `watercolour-jericho.js`, `gouache-house.js`, `nocturne3d.js` (you own all
three), new page `sample-r10-zacchaeus.html`
These lines used to be part 7 (pilots `sample-part7a/7b/7c.html`, old windows 735.8–767.8, 767.8–805.8, 805.8–). The script moved them
into part 4 and added N132 ("여리고에서는, 모두가 손가락질하던 한 사람을 찾아가셨습니다" — the Jericho road, a sycamore above the heads).
Make one page that plays the whole block from the three modules at the new times (beats from script `at`; drop the old part-7 chapter
title C6 and N31 — they are no longer in the script; check every line id still exists). The block ends at N133 (496.1), which is the
Jerusalem scene (`sample-r10-jerusalem.html`, 3D golden hour hillside) — end on a frame that cuts to it cleanly.
Fix every issue the blind checks found (`review.json` → `anomaly_checks` → `part7a-pilot2`, `part7b-pilot3`, and in `part7c-pilot2` those at
t ≤ 34, i.e. up to N35). Their times are seconds into the OLD pilot videos; map them to lines. The two MAJORs that must go:
Zacchaeus sliding down like an elevator and stretching 40–60 % (Q18 — he climbs down with arms and legs, BODY-CHECK); the money bag
flying in from the upper left and floating (Q19 — it slides across the table, pushed by a hand at mid distance); the guest's head turning
into a navy bell (keep the same man, same colours inside and out). MINORs: fix them all; if one would need a technique change, say so
instead of changing the technique.
Previous versions to compare: `motion/out/review/sample-part7a-720.mp4`, `sample-part7b-720.mp4`, `sample-part7c-720.mp4` (u 0–34).
`nocturne3d.js` from N36 on is agent C's copy — don't spend time on it.

## C. 8부 마태복음 25장 N36–Q20, film 1023.6 → 1062.1 (38.5 s). Files: `nocturne25.js` (copy of `nocturne3d.js` made by you at the start,
source comment; agent B owns nocturne3d.js), `sample-r10-matt25.html`
These lines used to be the second half of pilot 7c. Lines: N36 1023.6 (night alley, a small lamp at every door; the camera passes the doors
slowly) · L13/Q20b 1034.1 (door by door: bread handed over, a bowl of water, a stranger taken in — the same warm light) · N36c 1044.8
(people holding lamps turn round, surprised — backs) · Q20 1050.5 (the lamps of the doors join into one light and rise).
The old pilot's Q20a and N37 are no longer in the script — drop them.
Fix the `part7c-pilot2` issues at t > 34. The MAJOR: at the Q20 climax the gold alley turned into a dark blue-grey low-poly aerial
(brightness 116 → 57) — the light must grow and rise, never dim; no low-poly town seen from above. Also: hands as hollow hexagon rings,
bread vanishing in the hand-over, a body that is a bell-shaped lump, a stranger holding a round blob of light, N36c's turn not readable.
Before it is Q21 (1011.1, the golden world at morning — find its module) and after it N180 (1062.1, "a village in a golden landscape, one
house's door opens") — find what draws them; start on a clearly different composition from Q21 and end so N180 follows naturally (warm, rising).
Previous version to compare: `motion/out/review/sample-part7c-720.mp4` (u > 34).
