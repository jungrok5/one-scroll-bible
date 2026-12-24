# AGENTS.md — Project guide

> Concise project rules so any agent/developer can pick up fast. Read this before working.
> Written in English. **Communicate with the maintainer in Korean.**
> This is the single source of truth. Claude Code loads it via `CLAUDE.md` (just `@AGENTS.md`); other AI tools read this file directly.

## Project
**Bible in One Scroll (한눈에 보는 성경 이야기)** — the whole Bible's redemptive history
(Creation → Fall → … → Church → Restoration/Second Coming) told as a single mobile scroll,
leading from understanding the gospel to a **prayer to receive Christ**.
- Live: **https://one-scroll-bible.com/**
- Repo: `jungrok5/one-scroll-bible` (formerly `jungrok5/history`, renamed 2026-06-21; old URLs redirect)
- Maintainer's working language: **Korean** — reply in Korean.

## Content perspective (the standard for every edit — must follow)
**The evangelical · Reformed redemptive-historical (구속사) view shared by most of the Korean
Protestant church; Korean Revised Version (개역개정) as the Korean baseline.**
- Quote Scripture **verbatim from each language's representative official translation** — never
  paraphrase or invent. (ko 개역개정 · en ESV · zh 和合本/CUV · ja 新共同訳 · es RVR1960 ·
  pt-BR Almeida · fr LSG · de Lutherbibel(1912) · ru Синодальный · ar Van Dyck/SVD · etc. The
  exact version per language lives in `YV` / each pack's `ui.version` — never hard-code a second list.)
- **Terminology follows the quoted translation**: in prose, render key religious terms (God, Jesus/Christ, sin,
  grace, salvation, prayer, heaven/hell, prophet, and proper names) with the **same words the quoted Scripture uses**
  on that page — do NOT introduce a different religious register (e.g. Islamic-idiom আল্লা/ইসা when the quoted Bible
  reads ঈশ্বর/যীশু). **Bridge mode**: match the **bridge language's** Bible. This keeps each page internally consistent
  and defers the contextualization choice to the official Bible translators, not to us per page. (See SKILL.md.)
- **Scripture copyright / licence scope (never regress this).** Quoted Scripture is **not** under the site's
  CC BY 4.0 — that licence covers only our own writing. Every page shows `s['ui.legal']` in the footer: the
  quoted translation's copyright notice **+** the CC-scope sentence. `en` carries Crossway's ESV notice
  **verbatim** (it includes "may not be quoted in any publication made available to the public by a Creative
  Commons license" — hence the explicit scoping), `es` the UBS RVR1960 notice, `ko` 「개역개정」 © 대한성서공회.
  Other languages use an accurate generic line naming their version. New packs inherit the key via the i18n
  completeness gate — **fill in a publisher-verified notice when one is known; never invent one**, and never
  claim "used by permission" without a real allowance.
  **English is carved out of CC BY entirely** (ESV forbids CC-licensed publications): the footer `#ccLink`
  is hidden for `en` at runtime (`doApply`/`applyText`) **and** statically at build (build-pages/build-subpages),
  and README/README.ko state the exception. Don't re-add a CC badge to English pages. (about/maps reuse the main pack's line, injected by
  `build-subpages`, so there is one source per language.)
- Keep sensitive topics gently worded (murderer / "cheap grace" / "just be a good person";
  for non-ko, FAQ q3/a3 must reference **no specific films or events**). Rom 12:19 = "vengeance
  belongs to God," not a justification of revenge.
- **Quality gate before deploy — correctness > scale.** Publish a language only if its translated *prose*
  (storyline/FAQ/prayer — the AI-generated part; verbatim Scripture is always safe) is **verifiably faithful**:
  `verify-prose` back-translation matches the English source AND native review has **no unresolved BLOCKER/MAJOR**.
  If not, **defer** it ("coming soon — needs a human translator"), however many speakers. The 7,400-language vision is
  bounded by this — *a faithful "not yet" beats an unreliable AI translation.* (Resource proxies like FLORES-200/
  Wikipedia size are **advisory only** — `detect-mode` shows them as a "scrutinize harder" flag; they never auto-exclude.)

## File structure
- `index.html` — single-file app (HTML/CSS/vanilla JS). **ko & en content is inline**
  (KO_PACK/EN_PACK; EPOCHS/CORE/MIS/LOVE arrays), plus render functions, `LANGS`, **only ko/en**
  verse-link data (`BOOKS`/`BOOKOPT`/`YV` — every other language's lives in its i18n pack), NAV_MAP, and GA4.
- `i18n/<code>.json` — **every other language pack**, loaded at runtime via `fetch`. Keys:
  menuName, share, ui, labels, s.{…}, epochs[13], love[13], mis[13] (index **8 & 12 = null**), core[7],
  **plus its own verse-link data `books`/`yv`/`bookopt`** (doApply registers them into `BOOKS`/`YV`/`BOOKOPT` on language-switch).
- `i18n/en.json` — English template for contributors (kept in sync from EN_PACK by build-pages; **committed**).
- `tools/build-pages.mjs` — static page generator (uses index.html as the template). For each
  non-ko language it **prerenders the localized body** (so search/AI crawlers see real text without
  JS), bakes in per-language `<title>`/OG/canonical/hreflang + JSON-LD (WebSite + FAQPage), and
  writes `sitemap.xml` + `llms.txt`. It also stamps the service-worker cache name from the
  index.html hash and refreshes `i18n/en.json`.
- **Generated output is NOT committed** (Vercel regenerates it every deploy via the buildCommand):
  `/<code>/index.html`, `sitemap.xml`, `llms.txt`. See `.gitignore`.
- **Committed binaries**: `og.png` (a **single shared OG image** for all languages) + `icon-192/512.png`
  need `rsvg-convert`+fonts (Vercel can't make them → committed).
  Every page's `og:image` points to the shared `/og.png`; `og:title`/`og:description` stay per-language.
  (**No committed QR PNGs** — QR is rendered client-side at runtime; see below.)
- PWA: `manifest.webmanifest` + `sw.js` (navigate = network-first, assets = cache-first, same-origin only).
- Share: global + per-scene adaptive UI (mobile native + copy/QR; desktop social + copy/QR),
  QR modal — **`/qr.js` is lazy-loaded on first open** (kazuhikoarase encoder, EC-M) and renders the current
  URL as **SVG on screen + high-res PNG on download**; no per-language image, no `qrcode` build dep. Deep links `#s1`–`#s13`.
  (The canvas verse-image option was removed — canvas fonts can't render most non-Latin scripts.)
- Search/AI-citation work (SEO·AEO·GEO·LLMO·Naver): the **/fire-your-seo-agency skill** (`.claude/skills/fire-your-seo-agency/`, vendored MIT); changes, baselines and re-measure dates go in `tools/seo-log.md`. After each deploy `.github/workflows/indexnow.yml` pings IndexNow (Bing·Naver·Yandex) with the URLs whose `<lastmod>` changed.
- GA4 events (all carry `site_language` — never `language`, which gtag treats as the reserved browser-language field `ul` and drops; maps/about also `page_type`) — main: language_select · share{method} · scene_view{scene} ·
  section_view{section} · prayer_view · prayer_complete · read_more · faq_open{q} · scroll_depth{percent} · verse_open{ref} ·
  film_cta_click{dest youtube|film, video_id} · nav_click{to} · outbound_click{host,url} · contact_click · theme_toggle · qr_download.
  Film: film_play{start_scene,from_link} · film_scene{scene,scene_index} · film_progress{percent 10/25/50/75/90 of time actually
  watched} · film_complete{watched_sec} · film_pause/film_exit{scene,position_sec,watched_sec} (drop-off) · film_chapter · film_nav ·
  film_orientation · film_fullscreen · film_stall{scene} (picture not ready 5 s — slow device) · film_error{kind} · share.
  Maps: map_play · map_step · map_journey · map_point{map} · section_view. Params show in GA reports only once registered as
  custom dimensions (Admin → Custom definitions). Inbound links we control carry UTM (`?utm_source=youtube&utm_medium=video&utm_campaign=film_<lang>`). Account-side setup (GA4 custom dimensions·key events, YouTube description links, Instagram bio): **`tools/ANALYTICS-SETUP.md`**.
- `vercel.json` (`buildCommand = node tools/build-pages.mjs` + security/cache headers), `robots.txt`.
  **`.vercelignore` keeps `AGENTS.md`, `CLAUDE.md` and `.claude` out of the deploy.**
- **Film** (`/film/`): 21 canvas scenes drawn live per language — sources in `motion/` (see `motion/README.md`), published
  copies in `film/s/` (`python3 motion/publish-film.py`). Korean scene strings are translation keys shared by every language —
  change looks/timing freely, but changing a Korean string drops that line in every language until re-translated.
  New film language → the **/add-film-language skill** (`.claude/skills/add-film-language/`).
  The 14-min film's language expansion (music/narrated, captions, site button, cross-links) is code: start with
  `node motion/youtube/film14.mjs status` (rules `motion/youtube/film14.json`, policy `motion/youtube/LANGUAGES.md` §4-1).
- **Film series** (new films, `motion/films/<name>/`): the pipeline is code — start every session (and after a compaction) with
  `node motion/films/film.mjs status <name>` → `film.mjs task <name> <stage>`; rules in `motion/films/pipeline/rules.json`, topics via
  `motion/films/topic.mjs`. Procedure: the **/make-film skill**; background: `motion/films/README.md`.
  A film's **theme song** has its own pipeline, from topic to song (brief → lyrics → three reviews → Suno sketches → owners pick → master)
  and then release (music video, 1-hour loop, Shorts, 27-language lyric captions, cross-links): `node motion/films/song/song.mjs new|status|songs <film>[:<song>]` (several songs per film)
  (README §11). Start with the **/make-song skill** — also for a song from a topic alone, without a film (`song.mjs new <id> "<topic>" --alone`). **Read `motion/films/song/CRAFT.md` before writing a song** — the reference-song analysis, research and the owners' ear criteria live there.
- **Studio operations** (`motion/studio/`): one producer + five desks, each a separate session started by its brief in `motion/studio/desks/` (start with `node motion/studio/studio.mjs status`); decisions go to the decision box (`decide.mjs`), not chat; scheduled jobs run in Windows Task Scheduler folder `\OSB\` (`jobs/register.ps1`).
- `.claude/skills/add-language/` — the **/add-language skill**. Follow its `SKILL.md` when adding a
  language. Helpers in `lib/`: detect-mode (probe sources → recommend mode) · validate · audit-links ·
  integrate · convert-digits · fetch-verse · verify-verbatim · verify-inline · verify-prose · native-review-prompt.

## Single source of truth — do NOT track per-language state in this file
The language list/codes live in **`index.html`** (`LANGS`) — the **single source**. Each entry carries
`code`/`native`/`en` + `locale` (+ `dir:'rtl'` for RTL); `tools/build-pages.mjs` **parses LANGS from
index.html** (`parseLangs()`) instead of keeping its own copy, and `tools/build-subpages.mjs` reads the same
list for switcher order + `__XLANGS__`. Each language's **verse-link data (`books`/`yv`/`bookopt`) lives in its
`i18n/<code>.json` pack** (only ko/en inline in index.html, as `BOOKS`/`YV`/`BOOKOPT`). **Derive from code;
never keep a duplicate list here** — duplicating the list across files is what caused a merge conflict on every
language PR (now removed: build-pages no longer has its own LANGS array).
- **When adding/changing a language, do NOT edit AGENTS.md.** New cross-cutting gotchas/decisions go in
  the skill's `NOTES.md` (the file that grows), not here and not in `SKILL.md` (procedure, rarely touched).
- Count languages: `node -e "console.log(require('fs').readdirSync('i18n').filter(f=>f.endsWith('.json')).length)"` (+ ko inline).

## Multilingual behavior
- For non-ko/en pages the **body is fetched at runtime from `i18n/<code>.json`** → verify live
  content against the **JSON file, not the HTML** (e.g. `curl .../i18n/th.json`). head/OG/meta carry
  per-language values baked in at build time.
- `window.__BOOTLANG__` boots each language page; browser-language auto-detect + 🌐 search switcher.

## Build & deploy pipeline
1. After editing content (index.html / i18n), run `node tools/build-pages.mjs`. Its page output is
   gitignored, so locally the run is to **confirm it succeeds** and to refresh the **committed**
   side-effects: `i18n/en.json`, the `sw.js` cache stamp, and `tools/lastmod.json` (per-source
   content dates from git for sitemap `<lastmod>`; Vercel's shallow clone reads this table instead of git). **A shallow clone (cloud sessions) can't compute it — run `git fetch --unshallow` before building**, or the table silently stays stale (it sat at July dates until 2026-10-22). (OG/icon image steps need
   `rsvg-convert` + Noto/Nanum fonts; without them they are skipped and the committed PNGs are used.)
   - The generator uses index.html as the template, so editing index.html (en inline) re-derives all
     language pages — expected.
2. Pass validation (below), then commit.
3. **Deploy**: push the work branch → checkout `main` → `git merge --ff-only <branch>` →
   `git push origin main` → **Vercel auto-deploys** (it runs build-pages.mjs and serves the freshly
   generated pages — live output is identical whether or not the pages were committed).
   Other sessions push `main` too, so use **`node tools/deploy-main.mjs`** (preview), then `--yes` after the OK: it fetches and
   merges `origin/main` into the branch first (stops on a conflict), pushes the branch and fast-forwards `main`.

## Git rules
- Work branch: **`claude/bible-timeline-mobile-site-cb8u6x`** (work & push here).
- Merge/push to `main` **only with explicit user permission** (it triggers a deploy). Prefer ff-only.
- Commits: Korean message; footer `Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>`
  and `Claude-Session: …`. **Never put a model identifier (e.g. `claude-opus-4-8`) in commits, code,
  or any artifact** — chat only.
- Record files changed by two sessions (`uploaded.json` etc.) conflict line by line when merged — merge them by key: `node tools/merge-json.mjs <base> <mine> <theirs> <out>`.
- Open PRs only when asked.

## Validation (before commit) — run from repo root
```
node .claude/skills/add-language/lib/validate.mjs <code>        # structure, s-keys, HTML, film-free, native-digit, APP_JS — offline gate
node .claude/skills/add-language/lib/audit-links.mjs <code>     # display↔USFM, 0 missed links, anchors
node .claude/skills/add-language/lib/verify-verbatim.mjs <code> # epoch q + core vtext quotes verbatim
node .claude/skills/add-language/lib/verify-inline.mjs <code>   # inline quotes in body, EN baseline
node .claude/skills/add-language/lib/verify-prose.mjs <code>    # prose meaning via back-translation (candidates only)
```
`fetch-verse.mjs <YV> <USFM,…>` pulls verbatim verse text from bible.com — **the only trusted source;
WebFetch hallucinates verses.** `validate` is the deterministic offline gate; the verify-* tools are
advisory (they hit the network). Full procedure for a new language: see `SKILL.md`.
`fetch-verse` reads both YouVersion reader formats (old verse-page `__NEXT_DATA__` + new chapter `data-usfm`),
so "new format" alone no longer blocks a language.

## Gotchas / pitfalls
- **Read a file in-session before you Edit it** (grep alone errors out).
- **Don't undo linter/user formatting**: i18n JSON uses `JSON.stringify(p,null,1)` (1-space indent);
  sitemap is one `<url>` per line; keep robots/README formatting as-is.
- zh-Hant uses **Taiwan standard glyphs** (為/裡/啟/吃/背); watch simplified→traditional miscoversions.
- Versification differs by translation: Isa 9:6 (CUV/ESV/Синод./Luther 1912 on YV 51) vs 9:5 (TB/BTT/Luther 2017/新共同訳);
  LXX/Slavonic Psalms (exile = Ps 136, MT 137) for ru/uz/uk/tg/kk/ka/tk/tt — write each `cite` in the
  translation's own numbering (YouVersion does not remap). Per-language details are in the skill's `NOTES.md` digest.
- Verse links: `verseUrl(usfm,code)` → ko → bskorea (개역개정); all others → YouVersion
  (`bible.com/bible/<YV>/<USFM>`). `linkifyRefs` is a tag-safe parser over `BOOKS[code]`/`BOOKOPT[code]`
  (registered at language-switch from the pack's `books`/`bookopt`; only ko/en inline);
  `bookopt.bare` (colon-less chapter refs) is enabled only where book names don't collide with common words.
- Native-script prose can't be guaranteed by the model — use `lib/native-review-prompt.md` to run a
  per-language reviewer agent (it **reports only**; the main session applies real fixes after re-fetching verses).

## Partial mode (NT-only / partially translated languages)
Languages without a full OT are still added: NT quotes verbatim; OT key verses substituted from the NT
(e.g. Isa 53:5 → 1 Pet 2:24); OT storyline as unquoted summary; **OT references dropped**
(epoch[0..8].cite = "", OT inline refs removed, but NT refs in the same spot kept). `s["partial.note"]`
banner + `s["respond.read"]` (John button). First case = **ff (Fula)**.
**Richer-partial**: if the edition has *some* OT books (e.g. **ky** = NT+Genesis+Judges), handle each epoch by
its own ref's availability — present-book epochs keep real verbatim `q`+`cite`, absent ones stay empty-cite summaries (see SKILL.md).
