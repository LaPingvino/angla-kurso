# angla-kurso

A complete English course for Esperanto speakers, to become the new
**angla.org**. The path is: Esperanto first at
[esperanto-kurso.net](https://esperanto-kurso.net), then English here, with
everything explained in Esperanto and every point compared with Esperanto.

## Audience

Esperanto speakers learning English, from nothing (KER/CEFR A0) to mastery
(C2). The reader is assumed to have done esperanto-kurso.net: the
explanations use that course's words and grammar, and link back to its
lessons where an English point leans on an Esperanto one. Words the
explanations need that the course does not teach are listed in
[PREREQS.md](PREREQS.md), for the esperanto-kurso side to fill.

## What is here

| Path | What |
|------|------|
| [gramatiko/](gramatiko/README.md) | A reference grammar of English written in Esperanto: one Markdown file per topic, each split into levelled sub-points, with contrasts and translated examples. |
| [kurso/](kurso/README.md) | The rest of the course in the same format: vocabulary, readings and sector tracks (B1: shop, café, reception, delivery, cleaning, phone helpline; B2: study, customer service, health, online work, tourism, humanitarian work; C1: the university-entry track; C2: the science and specialist track, with medicine, biology, physics and computing), level by level. Why these tracks: [docs/B1-ESPLORO.md](docs/B1-ESPLORO.md), [docs/B2-ESPLORO.md](docs/B2-ESPLORO.md), [docs/C1-ESPLORO.md](docs/C1-ESPLORO.md), [docs/C2-ESPLORO.md](docs/C2-ESPLORO.md). |
| [data/](data/) | Machine-readable data: `indekso.json` (topic → level → key points, generated), `neregulaj-verboj.json` (the irregular verbs), `kurso-radikoj.json` (the Esperanto roots esperanto-kurso.net shows). |
| [wiki/](wiki/) | The site: a TiddlyWiki node edition. `plugins/angla-kurso/` holds the exercise widget, the grammar templates and the one stylesheet; `tiddlers/` the hand-written pages, the exercises and the imported old angla.org content. |
| [tools/](tools/) | Converter (`md2tid`), checks (`kontroli`, `test-ekzerco`, `test-takso`, `kursvortoj`), the headless browser check (`ekrankopioj`), and the one-off imports of the old site. |
| [docs/PLAN.md](docs/PLAN.md) | The plan: inventory of the old angla.org, the course from A0 to C2, architecture, switchover, open questions. |
| [docs/CONVENTIONS.md](docs/CONVENTIONS.md) | How the grammar files are written, and how an exercise set gets its rating. |

## Building

```sh
npm install          # TiddlyWiki 5.3.8, pinned
npm run kontroli     # format checks of the grammar, widget answer rules, the rating
npm run build        # gramatiko/ + kurso/ → tiddlers → wiki/output/index.html (+ _redirects)
npm run servi        # or: a local TiddlyWiki server on :8080 for editing
npm run ekrankopioj -- /some/dir   # play the built wiki in headless Chromium (phone/desktop, light/dark)
node tools/el-retejo.mjs          # bring edits saved on angla.org back first
npm run publiki                   # commit the build into ../anglaorg-tiddlywiki (branch angla-kurso; no push)
```

`wiki/output/index.html` is the whole site in one file: it works offline,
and Cloudflare Pages can serve it as angla.org does today.

## Plan in short

1. **Grammar first** (now): the complete reference grammar, every point a
   tiddler with its level, so the site's tags, lists and search do the
   indexing.
2. **Exercises** on every grammar point, from `data/indekso.json`, in the
   exercise kinds esperanto-kurso.net uses (fill-in, multiple choice,
   vocabulary cards, reading, listening, phrasebook) plus sentence building.
3. **Vocabulary and readings** level by level, A0 to C2.
4. **Switchover** of angla.org: the build is committed into
   `anglaorg-tiddlywiki` as `index.html`, keeping every old permalink.

## Editing the live site

angla.org stays an editable TiddlyWiki. Visitors see a clean site; press
**Ctrl+Alt+E** (or open it once with `?redakti`) to get the editing tools,
then save to GitHub as before. Bring those edits back here with
`node tools/el-retejo.mjs` before the next build. See docs/PLAN.md §6.

## Licence

Content CC BY-SA 4.0, code MIT: see [LICENSE.md](LICENSE.md).
