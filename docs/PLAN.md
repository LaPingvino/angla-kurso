# Plan: angla-kurso, the new angla.org

Status: November 2026. Local repository only; nothing pushed or deployed.

## 1. What angla.org is today

### The live site: a TiddlyWiki

- **Source:** the public repo `LaPingvino/anglaorg-tiddlywiki` (cloned
  read-only to `~/Projects/anglaorg-tiddlywiki`). It holds one `index.html`
  (TiddlyWiki 5.3.6, 7.7 MB), `README.md`, an MIT `LICENSE` (© 2024 Joop
  Kiefte) and `research/index.html` (a separate "TiddlyResearch" wiki).
- **Build:** there is none. Cloudflare serves the committed `index.html`
  as is. Every one of the 74 commits is "Konservita de TiddlyWiki": the wiki
  saved itself to GitHub from the browser (GitHub saver), Dec 2024 – Sep 2025.
  The live page is byte-identical to the repo's `index.html`.
- **Content:** 95 non-system tiddlers.

| Group | Tiddlers | Notes |
|-------|----------|-------|
| Grammar | `Gramatiko` + 15 topics + `Verboj` with 11 sub-pages | Short (100–250 words each), correct but thin. |
| Exercises | 9 sets, `Ekzerco - …`, 31 questions | Checkbox/reveal widgets, exact-match answers. |
| Alphabet | `Lerni la alfabeton` + 26 letter pages | Letter names in Esperanto spelling, one-line notes per letter. |
| Vocabulary | `Vortprovizo` + 5 lists, `Baza Vortaro por Tidme` (from Ogden's Basic English) | Short lists. |
| Expressions | `Oftaj Esprimoj` + 3 (phrasal verbs, idioms, first steps) | Short lists. |
| Resources | YouTube lists: Extra English, Sesame Street | Links only. |
| Site | `Pri Angla.org`, `What is this website?`, `Disvolvoplanoj` (development plan), `Enhavtabelo`, `Kursoj`, placeholders | |
| Plugins | Esperanto language plugin (author Joop Kiefte), menubar, jszip, Tidme (FSRS flashcards, third-party), a shuffle filter | |
| Other | `tiddlers.zip` (an export of the same wiki, 4 MB), Telegram icon | |

**Authorship.** The site texts (`Pri Angla.org`, `What is this website?`,
`Disvolvoplanoj`) are Joop's. The batch saved on 2025-09-13/14 (grammar,
exercises, alphabet, vocabulary, expressions, resources, placeholders) was
made by an earlier Claude and Joop's own early attempts. **Joop's decision:
drop their content entirely**; their titles live on only as aliases to the
new pages (§5).

**Third-party, not ours to reuse as content:** Ogden's Basic English word
list (the list itself is old and widely reproduced, but its status should be
checked before shipping it as ours), the Extra English and Sesame Street
videos (we only link to them, which is fine), the Tidme plugins (open source
by their author; not carried over), the Cupper Hugo theme (MIT, history only).

The Telegram group is `t.me/anglaorg`.

### The older Hugo site (history)

`~/Projects/angla.org`: Hugo + Cupper theme, 2019–2021, served via IPFS at
the time. Six pages, all Joop's own writing, signed: the welcome page, three
blog posts (Bonvenon, Kiel Lerni Lingvon, and a third, out of date,
left out), two lessons (Saluti,
Alfabeto kaj Prononco), plus Forvo and word-list shortcodes and Disqus
comments. Reusable as is.

### What was carried over

- `angla-org/`: the 25 tiddlers that are not from the 2025-09 batch: Joop's
  site pages, the two video pages, the menubar, the Esperanto language plugin,
  the GitHub saver settings (`tools/importi-angla-org.mjs`);
- `hugo-2019/`: five Hugo pages as Markdown tiddlers (`tools/importi-hugo.mjs`),
  and `wiki/files/_redirects` for their URLs;
- everything else is new: the grammar, new exercise sets (`ekzercoj/`), and
  the pages `Vortaro`, `Rimedoj`, `Ekzercoj`, `Blogo`.

## 2. Architecture: TiddlyWiki first

Joop's direction: build the whole thing as a TiddlyWiki. That is what this
repo does. An honest account of the fit:

### What TiddlyWiki makes easy

- **One file, offline.** `wiki/output/index.html` is the whole site. A
  learner can save it and use it on a train; it costs nothing to host.
- **Linking and navigation for free.** Every grammar sub-point is its own
  tiddler, tagged with its topic, its level (A0–C2) and, where it is about a
  difference from Esperanto, `Kontrasto kun Esperanto`. The level pages, the
  contrast index, the topic pages and search are all just TiddlyWiki lists
  over those tags. Permalinks (`#Title`) come built in.
- **Community editing.** Anyone can open the site, edit a page and send the
  changes (the way angla.org asks for help today), or edit the Markdown in
  the repo. The node edition keeps every tiddler a reviewable file.
- **Continuity.** The live site is already a TiddlyWiki, so the old
  `#Title` links keep working when titles are kept (§5).

### Where it strains

- **Size at C2 scale.** The build is about 4 MB with the complete grammar (TiddlyWiki core and plugins
  ~2.6 MB; the grammar, ~89,000 words in 361 tiddlers, ~1.2 MB). That is fine. A full course
  — thousands of exercises, vocabulary for 8–16 thousand words, readings —
  would take the single file to perhaps 10–20 MB, and audio cannot live
  inside it at all. Ways out, in order: audio as external files
  (`_canonical_uri`); then one wiki per level band (A, B, C) sharing the
  grammar; or TiddlyWiki's lazy loading, which needs a server.
- **Ratings and Glicko.** esperanto-kurso.net calibrates *items* from every
  learner's answers. A static wiki has no shared data, so it cannot. What
  works offline: each exercise gets a fixed starting difficulty from its
  level (the `RatingToCEFR` bands: A1 1000–1200 … C2 2000+), and the
  learner's own rating is updated locally with the same Glicko-2 maths (the
  JS is small). Calibrating the items needs answers sent somewhere (below).
- **Accounts and sync.** Progress now lives in the browser
  (`$:/state/angla-kurso/progreso/*`, saved by the browser-storage plugin): it
  survives reloads but not a change of device or browser. Options: export /
  import of a progress file (cheap, do first); later a small sync API.
- **The game.** The `/ludo/` GameViber game is live on esperanto-kurso.net
  (deployed from the `game` branch, not yet merged into `main`). It reads its
  course over HTTP in a tab-separated text format (`/ludo-api/kurso`,
  `/ludo-api/leciono/{slug}`) and syncs progress to the site's account
  (`/ludo-progreso`). It does not care what serves the course files.

### How esperanto-kurso's pieces still connect

- **The game:** the TiddlyWiki build can render the same text format as
  static files (`tiddlywiki --render` with a template per lesson into
  `output/ludo-api/…`), and the game, given a base URL, plays the English
  course from angla.org. Progress sync from the game would need the API below.
- **Glicko, accounts, sync:** one small JSON API on esperanto-kurso's App
  Engine (it already has accounts, magic links, passkeys and the game's
  `/ludo-progreso` sync, which the new endpoint should extend with a course
  key rather than duplicate): `GET/PUT /api/progreso?kurso=angla` for the
  wiki's progress tiddlers, and `POST /api/provo` to log answers for item
  calibration. The wiki stays static; signing in is optional. That is also
  the "later sync to an account" for the widget.
- **Content format:** exercises should be authored in esperanto-kurso's seed
  format (`ContentItem`: type, content with question/answers/options/
  alternatives, tags, series, rating) as JSON under `ekzercoj/`, and
  converted to `<$ekzerco>` tiddlers at build time, the way the grammar is.
  Then the same items can also be loaded into the Go engine unchanged. The
  nine sets written so far are hand-written tiddlers; converting them is a
  small step once the generator exists.

### Answer rules

The widget follows `checkAnswer` in esperanto-kurso-gae
(`internal/handler/exercise.go`): trimmed, case-insensitive, against the
answer and its alternatives. Three deliberate additions for English, which
should flow back to the Go side if the engines share content: typographic
apostrophes and quotes count as plain ones (*doesn’t* = *doesn't*); final
`. ! ?` are ignored; and fill-in gaps may have alternatives (*don't* / *do
not*), which esperanto-kurso does not allow for fill-ins today.

## 3. The course, A0 to C2

Each level is a set of units; each unit ties together grammar points (from
`data/indekso.json`, by level), vocabulary, a short reading or dialogue,
listening, and exercises.

| Level | Grammar (sub-points tagged for the level) | Vocabulary target | Texts |
|-------|------------------------------------------|-------------------|-------|
| A0 | sounds, letters, numbers, greetings | ~150 words | phrases |
| A1 | be, present simple, articles, plurals, pronouns, questions with do, can, basic prepositions | ~600 | short dialogues |
| A2 | past simple, present perfect, going to/will, comparison, countable/uncountable, adverbs of frequency | ~1,200 | graded readings |
| B1 | perfect vs past, passive, conditionals 1–2, relative clauses, reported speech, gerund/infinitive, phrasal verbs | ~2,500 | longer texts, simple news |
| B2 | perfect progressive, conditional 3 and mixed, modals of deduction, participle clauses, inversion basics | ~4,500 | articles, talks |
| C1 | cleft sentences, inversion, subjunctive, register, nuance of articles and aspect | ~8,000 | essays, literature extracts |
| C2 | stylistics, rare forms, idiom, register shifts | 12,000+ | unrestricted |

The vocabulary targets are rough working numbers, not a standard.

Readings: public-domain English texts (Project Gutenberg) for B2 upwards,
with Esperanto glosses; for A1–B1 graded texts have to be written. Where an
Esperanto classic exists in both languages (Andersen, Grimm),
parallel reading is a natural exercise for this
audience.

## 4. Exercise kinds

Reused from esperanto-kurso.net (`ContentItem.Type`): **fillin**,
**multiplechoice**, **vocab** (flashcards with the four-button self-rating),
**reading**, **listening**, **phrasebook**, **video**, **image**. Working in the
wiki now: fill-in (`plenigi`), multiple choice (`elekto`), sentence building
(`ordigi`, new — word order matters far more in English than in Esperanto)
and listening (`auskulti`, via the browser's speech synthesis for now).

English-specific kinds worth adding: minimal pairs (ship/sheep,
think/sink), the irregular-verb drill (from `data/neregulaj-verboj.json`),
stress marking, dictation, error correction (the grammar's ~520 ✗/✓ lines
are ready-made items; `data/indekso.json` gives each one's sub-point, and a
small extractor can turn them into fill-in and multiple-choice items).

## 5. Keeping angla.org's URLs

- **TiddlyWiki permalinks** (`https://angla.org/#Title`): the fragment never
  reaches a server, so the wiki itself must have a tiddler with that title.
  It does, for all 181 old titles (`tools/permalinkoj.mjs` checks the build):
  - kept: Joop's own pages (above);
  - same title, new content: `Gramatiko` and the old grammar topics that the
    new topics took over (`Artikoloj`, `Substantivoj`, `Pronomoj`,
    `Prepozicioj`, `Frazstrukturo`, `Relativaj Subpropozicioj`, `Pasiva Voĉo`,
    `Kondiĉaj Frazoj`, `Gerundioj kaj Infinitivoj`, `Participoj`, `Formala kaj
    Neformala Lingvaĵo`, `Verboj`, `Verboj - Modalaj Verboj`), and `Ekzercoj`;
  - aliases, which show the new page in place of the dropped one: the old
    verb-tense pages and the other grammar titles (front matter `aliasoj`),
    and everything else from the batch (`wiki/aliasoj.json`: the 27 alphabet
    pages → *Literoj kaj sonoj*, vocabulary → `Vortaro` / *Numeraloj* /
    `Saluti`, expressions → *Frazverboj*, resources → `Rimedoj`, the nine
    `Ekzerco - …` sets → the new `Ekzercoj - …` sets, placeholders → their
    nearest page).
- **Hugo URLs** (2019–2021: `/kurso/saluti/`, `/blogo/…`, `/kontribui/`,
  `/etikedoj/…`): `wiki/files/_redirects` (Cloudflare Pages format).
  Untested on Cloudflare so far.

## 6. Switchover (decided: option 1(a), editable)

**Joop's decision:** angla.org stays a TiddlyWiki he can edit in the browser
and save to GitHub, as today. The build from this repo is committed into
`anglaorg-tiddlywiki` as `index.html` (with `_redirects`); Cloudflare needs no
change. Not pushed yet.

- **Reader mode for visitors.** The tiddler toolbar, the page controls and the
  sidebar tools are hidden by default; a visitor sees a clean site.
  **Ctrl+Alt+E** toggles the tools, or open the site once with `?redakti`
  (`?redakti=0` turns them off). The choice is remembered in that browser
  (`$:/state/angla-kurso/redakto`, kept by browser-storage, never saved into
  the file). Saving works as before (the GitHub saver settings are carried
  over; the token stays in each browser).
- **The round trip.** Edits saved from the browser land in
  `anglaorg-tiddlywiki/index.html`. Before the next build here, run
  `node tools/el-retejo.mjs`: it rewrites the `.tid` files of changed pages,
  adds new ones under `wiki/tiddlers/el-retejo/`, and lists changed grammar
  pages, whose change goes into `gramatiko/*.md` by hand (the Markdown stays
  the source of the grammar). Then `npm run build` and `npm run publiki`,
  which commits the new `index.html` and `_redirects` into
  `anglaorg-tiddlywiki` on the branch `angla-kurso`. Merging that into
  `main` and pushing is Joop's step.
- **Look:** kurso-design (`~/Projects/kurso-design`, approved). `tokens.css` is
  copied verbatim into the plugin; the components are rebuilt in one
  stylesheet tiddler: the activity stage for `<$ekzerco>` (five tile states,
  the dock with *Kontroli* / *Daŭrigi*, a finish screen), home with the big
  "next" card and *Hodiaŭ*, the map with square stations, grammar pages
  ending in a practice card, the arrival page for `?de=esperanto-kurso` and
  the permanent way back. Whimsy: the passport stamp and the wonky display
  face. `tools/kontrasto.mjs` checks every colour pair (7:1 text, 3:1 edges)
  and that the tokens still match the design's.
- **Later, if wanted:** a sync API on esperanto-kurso's App Engine for
  accounts and item calibration (§2). App Engine for the whole site
  (option 2) is not planned.

## 7. Sharing code with esperanto-kurso

The engine README calls itself language-agnostic; nearly true: besides the
seed and locale strings, `internal/eo` (stop-words, base forms, vocabulary
extraction from readings) is Esperanto-specific, and the templates and URL
paths are in Esperanto (which suits this audience anyway).

| Option | For | Against |
|--------|-----|---------|
| Fork | Quick start | Two copies drift; every fix twice |
| Shared Go packages (glicko, model, store, auth as a module) | Clean boundaries | Versioning between two repos for a one-person project |
| **One codebase, two courses** (course chosen by host: esperanto-kurso.net / angla.org; `internal/eo` behind a per-language interface; seed per course) | One deploy, one account system, one place for Glicko | Course id has to be threaded through store keys |

**Recommendation:** with the TiddlyWiki as the site, share *formats and
rules*, not page code: the seed format for exercises, the answer rules, the
level bands. On the server side, if and when angla.org needs it, take the
"one codebase, two courses" route in esperanto-kurso-gae (starting with the
sync API keyed by course), not a fork.

## 8. The Esperanto of the grammar

The reader comes from esperanto-kurso.net, so the explanations keep to its
vocabulary where possible. `tools/kursvortoj.mjs` lists the Esperanto words
whose roots the course's seed (`esperanto-kurso-gae/seed`, the readings and
vocabulary cards) does not show; the ones the grammar really needs are in
`PREREQS.md` with where they are used and the level expected. Caveat: the
seed in the repo is not all of production (the builder API is adding
content, C1/C2 included), so some listed words may already be taught on the
live site. PREREQS.md is meant to feed esperanto-kurso's gap list
(`docs/GAPS.md` on its `builder-api` branch).

Links back to the course use real slugs, checked against the live site
(`/ekzerco/pmeg-participoj` etc.). One seed slug,
`ekc-baza-gramatiko-substantivoj-ka`, is 404 on production and is not used.

## 9. Decisions (Joop, 2026-11-25) and what is still open

Decided:

- hosting: option 1(a), the editable TiddlyWiki in `anglaorg-tiddlywiki`,
  with reader mode for visitors (§6);
- the 2025-09-13/14 tiddlers: content dropped, titles kept as aliases;
- no forum: nothing on the site mentions or links one;
- terms: PMEG for Esperanto grammar terms; for English-only elements the
  English term (*cleft sentence*, *end weight*, *phrasal verb*, *present
  perfect*…) with a paraphrase in Esperanto, no coined Esperanto terms;
- licence: content CC BY-SA 4.0, code MIT (`LICENSE.md`);
- British English first, American beside it;
- audio: the browser's speech synthesis for now;
- vocabulary: from esperanto-kurso's word cards, later;
- TiddlyWiki stays on 5.3.8;
- visual design: from `~/Projects/kurso-design`.

Still open:

1. Pushing the new `index.html` to `anglaorg-tiddlywiki` (Joop's go).
2. The sync API on the live esperanto-kurso (§2): needs Joop's yes.
3. Ogden's Basic English list is no longer used; nothing third-party is
   shipped as content except links to videos.
