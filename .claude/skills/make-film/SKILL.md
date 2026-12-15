---
name: make-film
description: Make a new film in the film series (motion/films/<name>/) from topic to publication — script, draft page shared with the maintainer's family, drawing, sound, upload, international tracks. Use when asked to start or continue a new film ("새 영상", "N번 해보자", "원고", "시안", "<film> 이어서"), or to show a film's draft for review.
---

# /make-film — one film, the same way every time

The rules live in **`motion/films/README.md`** (strategy, format, review order, lessons). This skill is the session procedure.
The general film-making method underneath is the **canvas-film** skill in `C:\Project\motion-skills\canvas-film` (SKILL.md +
`references/`): MESSAGE.md (12-question message check — before any script/storyboard is shown), STYLE-INDEX.md + `kits/`
(looks), SCENE-RULES.md (scene authoring), BODY-CHECK.md (figures that act), LESSONS.md. The films README adapts it to this
series; where they differ the README wins (e.g. many verbatim quotes on screen are intended here) — record the deviation.
Talk to the maintainer in Korean. Never publish, make public, merge to main or delete without their OK (README 0절 stop points).

## The pipeline is code — start every film session with it (maintainer, 2026-11-04)
"전부 코드화해서 항상 일관된 제작 절차와 동일한 수준의 결과물이 나올 수 있도록." The stages, gates, approvals and task briefs live in code:
`motion/films/film.mjs` + `motion/films/pipeline/` (`stages.mjs` gates, `targets.json` bars, `tasks/<stage>.md` fixed briefs).
1. `node motion/films/film.mjs status <film>`. Do **only** the NEXT it prints: read `film.mjs task <film> <stage>`, make what it lists, then
   `film.mjs run <film> <stage>` (build commands) and `film.mjs check <film> <stage>` until every gate is ✓. Never skip ahead of a ✗ stage.
2. Approvals: record one only when the maintainer said it, with their words: `film.mjs approve <film> <stage> "관리자: …"`.
3. A rule that matters for quality belongs in a gate, not only in prose. When a lesson is learned, add or tighten the gate in
   `stages.mjs` or the bar in `targets.json` (with source and date), then mention it in one line. The sections below are background for the briefs.
4. **The rules are `pipeline/rules.json`** (maintainer, 2026-11-09: "매번 같은 퀄리티로 고정 — 컴팩트하면 또 달라지고 하지 않게"). `film.mjs task`
   prints the brief + every rule of the stage + the insights — after a compaction, run it again instead of working from memory. A rule
   only in a memory file or a chat is not a rule until it is in rules.json (+ a gate when it can be measured). New rule → rules.json first.
5. **Feedback and rounds only through the CLI**: every remark from the maintainer or their wife → `film.mjs feedback <film> "<누가>" "<한 말>"`
   right away; when handled → `film.mjs applied <film> <n> "<무엇을>"`; before showing the next version → `film.mjs round <film> "<요약>"`
   (refuses while feedback is open or an earlier stage fails — a stale mix or old clips; `--force "<이유>"` only with a reason).
   `film.mjs diff <film>` shows what moved since the approved script; tell the maintainer when it is more than wording.
6. New film: `topic.mjs evidence` → `cite` → `recommend` → (maintainer picks) → `film.mjs new <film> --topic <id>` → `film.mjs status`.

## 0 · Where are we? (every session, first)
1. Run `node motion/films/film.mjs status <name>`, then `film.mjs task <name> <next stage>` — that is the starting point, not
   this file or memory. Then glance at the film's **`motion/films/<name>/review.json`** for open `decisions`, `artifact_url`
   and `process_changes`. No folder yet → stage 1: `topic.mjs evidence` / `list` (topics live in `pipeline/topics.json`).
2. Read README 1–3절 and 8–9절 before writing or changing script text; 7절 before drawing.
3. If `artifact_url` is set, `Artifact read` it once (a publish to it from a new session is refused otherwise).
4. Long commands run in the background, never in the foreground: `film.mjs status`/`check` on a long film take over 2 min (they
   hash and probe the renders), `film.mjs run <film> picture` about 3 h, `rerender.mjs` tens of minutes. While a render runs, do
   not edit the film's picture code, script.json, shared picture code or voice timing (rules `no-edits-during-render`) — list the
   fixes and make them after; tools, rules and docs may change. When `rerender.mjs` refuses a splice, render whole — don't tune
   the splice (rules `splice-identity`).

## 1 · Script and style (stage 2)
- `script.json` (format: README 3절; ids are translation keys — never reuse an id for a different line).
  Quotes verbatim: `node motion/narration/krv.mjs gen.3.15 …` (John = `jhn`, 1 John = `1jn`; drop section headings
  that bskorea appends to a verse) → `node motion/films/check-quotes.mjs <name>` must print all `ok`.
- `review.json`: `logline` (the whole film in one sentence), `parts` (name + **`feel`** = one-word emotion (MESSAGE.md q7) +
  **`key`** = id of the part's key line + style + source kit, README 7절, **`story`** = 1–2 sentence synopsis of what is seen, **`samples`** =
  frames of an earlier film drawn in that look `{film, t, cap}` — the page renders and embeds them; the maintainer judges the
  style by eye, never from a style name alone), `decisions` (what only the maintainer can choose —
  title, dates, framing; each with `detail` and `options`), `rounds[0]`, `ref_film` (the previous film, for length estimates).
- Draft page: `node motion/films/review-page.mjs <name>` → publish `motion/out/review/<name>.html` with the Artifact tool
  (first time: no url, icon `script`, then write the URL into `artifact_url`; later: the same file path in this session, or
  `url` = `artifact_url` from a new session). **The page is the draft only, readable at a glance** — logline + one-screen
  board (per part: frame, name, feel, key line), then the words as heard, the open decisions, and the full line-by-line
  script folded. No feedback widgets, no checks on the page (maintainer, 2026-11-02). Screenshot it at 1280 and 400 px
  before publishing (playwright, as render.mjs loads it). Tell the
  maintainer it is private until they share it (Share menu) with their wife.
- `review.json` `message_check`: answer MESSAGE.md's 12 questions for this script (`flag: true` where the maintainer must
  judge or the script should change). Checks stay off the page: say the flagged ones in chat, in a few lines.
- The generator prints the checks — fix what it flags before sending if it is cheap: quote mismatch (never send), voice estimate over the target length,
  tight reading time.

**Before the maintainer sees any draft** (maintainer, 2026-11-02): run README 8절 2·3 first — one theology reviewer
(관점 검수) + viewer reviewers (성경 잘 모르는 크리스천 63세 · 성경 잘 아는 신자 · 비신자), background agents, report only,
each scoring every part 감동 0–5 / 전율 0–5 with the moment they would swipe away. Apply, re-review weak parts for the
primary audience, record in `motion/reviews/film-<name>-script.md`, then build and publish the draft page. In chat: what
the reviews said, what changed, and what is left for the maintainer to choose.

**Every film is cinematic, never illustration** (maintainer, 2026-11-02 — "이 채널에서 만드는 영상은 전부 지금 방향으로"): the first
film is the bar — space with a camera moving through it, light as the main character (a source that blooms like a lens),
small people in a vast world, restraint (dark calm palette, empty space, subtitle-like serif, grain, vignette; no
counters, labelled maps, numbered lists), looks taken from films and paintings (OPUSCAR film looks with depth and light).
Flat graphic / poster / cartoon-character / game looks are out (README 7절). Check a phone-size portrait still: cinematic?
readable in one second?

**A fitting look per scene, never one look for the whole film; every film adds new looks — at least one, more is fine** (maintainer and wife, 2026-11-03; 2026-11-04 "화풍 많은 건 나쁜 게 아님, 3개 화풍 좋아",
after 「메시아」 round 1 — "비주얼이 심심하다, 중간에 끄고 싶더라", "씬마다 적절하게 잘 표현할 화풍들을 다채롭게", "영상을 하나씩 추가할 때마다
새로운 화풍 한두 개를 만들고 추가해서 점점 다양한 화풍을 얻게"). At stage 2 give each scene (or part) its own look from STYLE-INDEX
(first-film looks, kits, OPUSCAR/Lemo-Opuscar) and make **at least one of them new** (`looks[].style_new: true`, `looks[].kit`). Kit every new one into motion-skills canvas-film (stage `kits`, `film.mjs task <film> kits`)
when the film ships. Neighbouring scenes in the same look need a reason. One event on screen per verse, and no near-still stretch over 3 s.
After each render, run `node motion/films/look-check.mjs <film.mp4>` and compare with the first film's Shorts (README 7절; for format long compare the landscape main cut and the scene Shorts): brightness
78–97/255, dark frames 1–11%, still frames 0–1%. 「메시아」 round 1 scored 49, 58% and 24%.

**Drawing (stage 4) — portrait first (format short), legibility first** (maintainer, 2026-11-02): for format short compose every scene for 1080×1920
(Shorts) and adapt landscape for TV; pilots, stills and preview videos are portrait first. For format long (review.json
`format`, maintainer 2026-11-17 D3) landscape is the main cut — compose landscape first; the portrait side is the 30–60 s scene
Shorts cut from it (the long portrait cut is not uploaded unless `publish_plan.portrait_long` says '올림 — 관리자 …'). Search STYLE-INDEX, the
Lemo-Opuscar repo, the word-log kits (`kits/templates.jpg` — portrait-native, figures that read) AND the claude-drawing-skill gallery (https://github.com/cloveric/claude-drawing-skill/blob/main/docs/GIFS.md · STYLES.md — 91 draw-on styles; 관리자 2026-11-11). Compose each scene for what it must convey first (colour, composition, light), then pick the look that does that best — a repeated look is fine when the scene reads differently (관리자 2026-11-11); reject a look whose
texture buries the map, the words or the people on a phone (the mosaic pilot did). Pilot 2–3 parts → `review.json`
`pilot` → draft page + a preview video in the main orientation (portrait for short, landscape for long; SendUserFile) before building the rest.

**Sound (stage 5) — the first film is the bar: read `motion/films/SOUND.md` first** (maintainer, 2026-11-03: "선이 지나갈 땐
사각사각 소리도 나고 그랬거든 — 첫 번째 영상의 퀄리티가 기준"). Make an action sheet from `film.html` (every line drawn, light
lit, gold word, lamp, camera move, particle — start and length from the code) and give each its own effect at that frame with
`duration_seconds` = the action's length, in the material of the look (a drawn line = a pen scratching paper). Put a breath of
silence (`cues.json` `ducks`) before the title, each climax and the end card. Music = one instrument family per scene, 2–3 cues
written as sentences of the picture. Check the mix with `sound-check.mjs` against the first film's numbers. Before writing prompts,
read `motion/pilot/audio/prompts/first-film.md` (the first film's 262 music/effect prompts) and the last film's
`sound/prompts.md`, and write in the same way: named instruments, mode and tempo, what happens at which second, "quiet under
a spoken voice", "no drums, no synths", one theme that returns across parts. Narration uses the same voice (HYALOqtTLlRjxo4uBKeg,
eleven_v4, one take per line, numbers in Hangul). Right after generating, archive: `node motion/films/sound-prompts.mjs logs
motion/films/<name>/sound/prompts.json <flow_id> <session .jsonl>` → `names` (sessions-*.json) → `md`. Measure trimmed take
lengths and move the picture's TEXT times to the voice, not the other way round.

**Verse-to-verse links — the maintainer picks per link** (2026-11-03: "4개 다 다음에 말씀 연결 시 골라 쓰게 해줘"). Never stack two
verses with a line between them. Use `motion/films/lib-link.js`: `['link', 'A', a, b, { to: 'B', style }]`, where style is
`carry` (light crosses, same place) · `depth` (old recedes, new comes forward) · `horizon` (camera trucks along a gold
horizon) · `ember` (the shared words become embers and settle into the new ones). The shared words are each line's
script.json `hl`. For each link in a new film, render the four as 12 s clips in the main orientation (portrait for short, landscape for long) (`RENDER_QUERY=link=<style>&lab=1`,
`--from/--to` around the link), join them into one video, and ask which to use. 「메시아」 picked `ember`.

## 2 · Review loop (stages 2–4)
1. Feedback comes in chat (the maintainer and their wife read the draft page).
2. Log each remark at once: `film.mjs feedback <name> "<누가>" "<한 말>"`. Apply, then `film.mjs applied <name> <n> "<무엇을>"`;
   decided items leave `decisions`. Anything unclear → ask.
3. `film.mjs round <name> "<요약>"` (it bumps `round` and computes `changed` — never write `rounds`/`feedback_log` by hand),
   set `status`, regenerate, republish the same URL.
4. When the script changes a lot after feedback, run the reviewers again before republishing.
5. Only after explicit 컨펌 move `stage` forward and start drawing.

## 3 · Later stages
Follow README 0절 rows 4–14 with the tools named there (render → sound → upload.md → Studio/API → social → intl → captions →
/film → routines). Keep `stage`/`status` in `review.json` current at every stop point, and `uploaded.json` for every id.
- **Before anything goes public — stage 6.5 `final`** (rule final-cut-confirm, maintainer 2026-12-15 「kingdom」 #309): the
  maintainer watches the exact upload files and confirms them → `film.mjs approve <film> final "관리자: …"`. A conditional OK
  ("끝나는 대로/되면 공개") is not a confirmation; yt-api refuses public/schedule before it, and a changed file voids it. Scene Shorts too.

## 4 · Make the process stronger as you go (the point of this skill)
Whenever something was missing, went wrong, cost a retry, or a better way was found:
- this film only → `review.json` `process_changes` (date + what);
- every future film → fix the rule in the README section it belongs to (and 9절 for a lesson), or this SKILL.md if it is
  session procedure; a tool fix goes in the tool. Mention it to the maintainer in one line.
Commit with the film work (Korean message), push the work branch; main only with permission.
