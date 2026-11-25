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
`Disvolvoplanoj`) are Joop's. The bulk of the grammar, exercise, vocabulary
and expression tiddlers were added on one day (2025-09-13, 20 saves) with
round-number timestamps and no modifier field; whether they are Joop's own
writing or generated is **a question for Joop**. Either way they are in his
MIT repo, so reuse is not a licence problem. Content-wise they are
**superseded** by the new grammar: they are correct in what they say but
cover little, and a few things are off (the "British Council" blurb in
`Rimedoj de YouTube` linked a Cookie Monster song — fixed in the import;
"Nerektaj Demandoj" (indirect questions) is used as the title for reported
speech, which is a different thing).

**Third-party, not ours to reuse as content:** Ogden's Basic English word
list (the list itself is old and widely reproduced, but its status should be
checked before shipping it as ours), the Extra English and Sesame Street
videos (we only link to them, which is fine), the Tidme plugins (open source
by their author; not carried over), the Cupper Hugo theme (MIT, history only).

`forum.angla.org` could not be checked from here (the sandbox proxy
returned 502 on the tunnel); its state is **unverified**, not known to be down.
The Telegram group is `t.me/anglaorg`.

### The older Hugo site (history)

`~/Projects/angla.org`: Hugo + Cupper theme, 2019–2021, served via IPFS at
the time. Six pages, all Joop's own writing, signed: the welcome page, three
blog posts (Bonvenon, Kiel Lerni Lingvon, Forumo), two lessons (Saluti,
Alfabeto kaj Prononco), plus Forvo and word-list shortcodes and Disqus
comments. Reusable as is.

### What was carried over

Everything worth keeping is now in `wiki/tiddlers/`, under its old title:

- `angla-org/`: the 66 live tiddlers except the old grammar and exercises
  (superseded under the same titles, see §5) and `tiddlers.zip`
  (`tools/importi-angla-org.mjs`);
- `ekzercoj/`: the nine old exercise sets, rewritten for the new widget,
  same titles, same questions plus a few more, with translations;
- `hugo-2019/`: the six Hugo pages as Markdown tiddlers
  (`tools/importi-hugo.mjs`), and `wiki/files/_redirects` for their URLs.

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
  reaches a server, so server redirects cannot help; the wiki itself must
  have a tiddler with that title. It does:
  - kept as is: every imported tiddler (alphabet, vocabulary, resources,
    site pages) and the nine `Ekzerco - …` sets;
  - same title, new content: `Gramatiko`, `Gramatiko - Artikoloj`,
    `Substantivoj`, `Pronomoj`, `Prepozicioj`, `Frazstrukturo`,
    `Relativaj Subpropozicioj`, `Pasiva Voĉo`, `Kondiĉaj Frazoj`,
    `Gerundioj kaj Infinitivoj`, `Participoj`, `Formala kaj Neformala
    Lingvaĵo`, `Verboj`, `Verboj - Modalaj Verboj`;
  - alias tiddlers (generated from `aliasoj` in the front matter, showing the
    new page): `Gramatiko - Adjektivoj kaj Adverboj`, `Pri Esprimoj`,
    `Nerektaj Demandoj`, and the ten old verb-tense pages (`Verboj - Simpla
    Prezenco` … `Perfektaj Kontinuaj Tempoj`);
  - `Gramatika Referenco` now shows the grammar index.
  `tools/ekrankopioj.mjs` checks one old permalink in a real browser.
- **Hugo URLs** (2019–2021: `/kurso/saluti/`, `/blogo/…`, `/kontribui/`,
  `/etikedoj/…`): `wiki/files/_redirects` (Cloudflare Pages format) sends
  them to the imported tiddlers.
- If the site ever moves off TiddlyWiki (option 2 below), the `#Title`
  links need a small script on the new front page that reads
  `location.hash` and redirects to the new URL from a mapping table that the
  build can generate from the tiddler titles.

## 6. Switchover

The live site is the `anglaorg-tiddlywiki` repo served by Cloudflare.
Replacing it is Joop's call; nothing has been pushed.

**Option 1: stay static, on Cloudflare (recommended).**
Either (a) commit the built `index.html` and `_redirects` into
`anglaorg-tiddlywiki` — Cloudflare needs no change at all — or (b) point the
Cloudflare Pages project at this repo with build command
`npm ci && npm run build` and output directory `wiki/output`. (b) is cleaner
(one source, every change reviewed as a file diff); (a) is the zero-risk
first step and can be done today by hand.

**Option 2: App Engine, like esperanto-kurso.** Serve the course from the Go
engine (Datastore, Glicko, accounts), point angla.org there, redirect the
old permalinks with the hash script above.

**Recommendation: option 1, and add the sync API on esperanto-kurso's App
Engine when accounts are wanted.** It keeps the TiddlyWiki strengths (offline
file, free hosting, the old links working natively, community editing), and
the things only a server can do (sync, item calibration, the game's
progress) go to the one server that already does them for Esperanto. Option
2 would rebuild in Go what the wiki already gives, and lose the offline file.

One consequence of option 1(b): the in-browser "edit and save to GitHub"
workflow of the current wiki ends, because the files in this repo become the
source. Edits made in the browser come back as a saved HTML file;
`tiddlywiki --load saved.html --savewikifolder` (or a small script) turns
them into file changes for review.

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

## 9. Open questions for Joop

1. **Hosting:** option 1(a), 1(b) or 2 (§6)? And which Cloudflare project /
   account builds angla.org today?
2. **Licence for the content.** The old wiki repo is MIT (a software
   licence). For the grammar and exercises a content licence fits better,
   e.g. CC BY-SA 4.0 or CC BY 4.0. Code MIT.
3. **Authorship of the 2025-09-13 tiddlers** (§1): yours, or generated?
   (Affects only how they are credited; they are superseded.)
4. **forum.angla.org:** still running? Link it or drop it?
5. **British or American first?** The grammar gives both, British first
   (BA = modern Standard Southern British, UA = General American). Exercises
   accept both where they differ. Keep that?
6. **Audio:** the browser's speech synthesis for now. Recorded or TTS audio
   (like the esperanto-voice work) for listening and every example?
7. **Tidme / FSRS flashcards** from the old wiki: bring back for vocabulary,
   or use esperanto-kurso's own vocab cards via the sync API?
8. **TiddlyWiki version:** pinned 5.3.8 (the old site is 5.3.6); 5.4.x exists.
   Upgrade after the switchover?
9. **Sync API on esperanto-kurso** (§2): yes in principle? It touches the
   live Esperanto site, so it waits for your go.
