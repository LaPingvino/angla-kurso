# Writing conventions for the grammar (`gramatiko/`)

The grammar is written in Markdown, one file per topic, and converted one-to-one
into TiddlyWiki tiddlers by `tools/md2tid.mjs` (`npm run konverti`). Keep to the
format below exactly: the converter and the checker (`npm run kontroli`) rely on it.

## kurso/

Vocabulary, readings and sector tracks live in `kurso/NN-slug.md`, in the same
format, with one more front-matter key: `sekcio` (`Vortaro`, `Legado` or
`Fakoj`), the hub page the topic is tagged with instead of `Gramatiko`. File
names are unique across both folders. English running text (a reading, a
scene) goes in `<div lang="en" class="legajxo">`, with blank lines after the
opening tag and before `</div>`, not in italics; the tools skip that block as
English. See [kurso/README.md](../kurso/README.md).

## Files and slugs

`gramatiko/NN-slug.md`, NN giving the reading order. The slug is stable: it is the
key-point id prefix in `data/` and never changes once committed. Full list:

| NN | slug | Tiddler title |
|----|------|---------------|
| 01 | sonsistemo | Gramatiko - Sonsistemo |
| 02 | literoj-kaj-sonoj | Gramatiko - Literoj kaj Sonoj |
| 03 | artikoloj | Gramatiko - Artikoloj |
| 04 | substantivoj | Gramatiko - Substantivoj |
| 05 | pronomoj | Gramatiko - Pronomoj |
| 06 | determinantoj | Gramatiko - Determinantoj kaj Kvantoroj |
| 07 | adjektivoj | Gramatiko - Adjektivoj |
| 08 | adverboj | Gramatiko - Adverboj |
| 09 | numeraloj | Gramatiko - Numeraloj |
| 10 | verboj | Gramatiko - Verboj |
| 11 | prezenco | Gramatiko - Verboj - Prezenco |
| 12 | pasinteco | Gramatiko - Verboj - Pasinteco |
| 13 | perfekto | Gramatiko - Verboj - Perfekto |
| 14 | futuro | Gramatiko - Verboj - Futuro |
| 15 | modalaj-verboj | Gramatiko - Verboj - Modalaj Verboj |
| 16 | pasivo | Gramatiko - Pasiva Voĉo |
| 17 | kondicionaloj | Gramatiko - Kondiĉaj Frazoj |
| 18 | subjunktivo | Gramatiko - Subjunktivo |
| 19 | infinitivo-kaj-gerundio | Gramatiko - Gerundioj kaj Infinitivoj |
| 20 | participoj | Gramatiko - Participoj |
| 21 | frazverboj | Gramatiko - Frazverboj |
| 22 | neregulaj-verboj | Gramatiko - Neregulaj Verboj |
| 23 | demandoj-kaj-neado | Gramatiko - Demandoj kaj Neado |
| 24 | vortordo | Gramatiko - Frazstrukturo |
| 25 | rilativaj-subfrazoj | Gramatiko - Relativaj Subpropozicioj |
| 26 | nerekta-parolo | Gramatiko - Nerekta Parolo |
| 27 | prepozicioj | Gramatiko - Prepozicioj |
| 28 | konjunkcioj | Gramatiko - Konjunkcioj kaj Subfrazoj |
| 29 | vortfarado | Gramatiko - Vortfarado |
| 30 | literumaj-reguloj | Gramatiko - Literumaj Reguloj |
| 31 | interpunkcio | Gramatiko - Interpunkcio kaj Majuskloj |
| 32 | registro | Gramatiko - Formala kaj Neformala Lingvaĵo |
| 33 | brita-kaj-usona | Gramatiko - Brita kaj Usona Angla |
| 34 | altnivela-stilo | Gramatiko - Altnivela Stilo |

Several titles are the old angla.org tiddler titles on purpose (Artikoloj,
Substantivoj, Pronomoj, Prepozicioj, Frazstrukturo, Relativaj Subpropozicioj,
Pasiva Voĉo, Kondiĉaj Frazoj, Gerundioj kaj Infinitivoj, Participoj, Formala kaj
Neformala Lingvaĵo, Verboj, Verboj - Modalaj Verboj), so `#Title` permalinks keep
working. Other old titles are listed under `aliasoj` in the front matter (below).

## File format

```markdown
---
titolo: Gramatiko - Verboj - Perfekto
slug: perfekto
niveloj: A2-C1
etikedoj: [Verboj]
aliasoj: [Gramatiko - Verboj - Prezenco Perfekta]
---

# La perfekto (have + participo)

Introductory paragraphs (become the topic tiddler's own text).

## Formo de la *present perfect* {#formo nivelo=A2}

Text of the sub-point...

## Since kaj for {#since-for nivelo=A2 kontrasto}
```

- Front matter keys: `titolo` (tiddler title), `slug`, `niveloj` (range shown in
  the index), `etikedoj` (extra topic tags), `aliasoj` (old tiddler titles that
  should keep working; optional).
- One `#` heading: the display title.
- Every `##` heading is a **sub-point** and becomes its own tiddler, titled
  `<titolo> - <heading text>`. It must carry `{#id nivelo=XX}`; add `kontrasto` when
  the sub-point is mainly about a contrast with Esperanto or a typical
  Esperantist's mistake. `id`: lowercase ASCII, hyphens, unique within the file
  (ĉ→cx style is not used: write `c`, `g`, `u`... e.g. `cxu` → `cu`).
- `###` and lower headings stay inside their sub-point.
- Levels: `A0 A1 A2 B1 B2 C1 C2`. They are *indicative*: the level at which the
  point is usually taught, not a hard rule.
- Cross-references: `[teksto](13-perfekto.md#since-for)` or
  `[teksto](13-perfekto.md)`. The converter turns them into tiddler links.

## Examples

Examples are list items, English in italics, then ` — ` (space, em dash, space),
then the Esperanto translation:

```markdown
- *I have lived here for five years.* — Mi loĝas ĉi tie jam de kvin jaroj.
```

Mistakes typical for Esperantists: mark the wrong form with ✗ and the right with
✓, then the translation:

```markdown
- ✗ *I live here since 2010.* → ✓ *I have lived here since 2010.* — Mi loĝas ĉi tie ekde 2010.
```

Tables are fine for paradigms; a table of examples has an `English` and an
`Esperanto` column. Short inline examples inside running text (*the*, *a/an*) need
no translation.

## Language and terminology

- Explanations in correct, natural Esperanto, in the style of PMEG; English in
  italics. Speak to the reader with *vi*.
- One term per concept (PMEG for Esperanto terms):

| Concept | Term |
|---------|------|
| CEFR | **KER** (Komuna Eŭropa Referenckadro), as on esperanto-kurso.net |
| noun, adjective, adverb, verb, pronoun | substantivo, adjektivo, adverbo, verbo, pronomo |
| article | artikolo (difina *the*, nedifina *a/an*) |
| preposition | prepozicio (PMEG: rolvorteto; mention once) |
| coordinating / subordinating conjunction | konjunkcio / subjunkcio |
| clause / main clause / subordinate clause | frazo / ĉefa frazo / subfrazo |
| relative clause | rilativa subfrazo |
| tense / mood | tempo (as-/is-/os-tenso) / modo |
| present, past, future | prezenco, pasinteco, futuro |
| Esperanto -u / -us | u-modo (volitivo) / us-modo |
| auxiliary verb, main verb | helpverbo, ĉefverbo |
| infinitive | infinitivo |
| participle (-ing / -ed) | participo: *-ing*-participo, *-ed*-participo |
| passive (voice) | pasivo |
| conditional sentence | kondiĉa frazo |
| subject, object, direct/indirect object | subjekto, objekto, rekta/nerekta objekto |
| subject complement | perverba priskribo |
| accusative, nominative | akuzativo, nominativo |
| singular, plural | ununombro, multenombro |
| countable / uncountable noun | kalkulebla / nekalkulebla substantivo |
| correlatives (EO) | tabelvortoj |
| stress / syllable / vowel / consonant / diphthong | akcento / silabo / vokalo / konsonanto / diftongo |
| voiced / voiceless | voĉa / senvoĉa |
| reported speech / indirect question | nerekta parolo / nerekta demando (not the same thing) |
| affix, prefix, suffix, root | afikso, prefikso, sufikso, radiko |

**Esperanto grammar terms follow PMEG.** For grammar elements that only English
has, use the proper English term in italics, with a plain Esperanto paraphrase at
its first use in a topic where the meaning is not obvious; do not coin Esperanto
terms. These include: *the progressive* (*present / past / future progressive*,
also called *continuous*), *the perfect* (*present / past / future perfect*,
*present perfect progressive*...), *modal verb*, *bare infinitive*, *gerund*,
*imperative* (for English; Esperanto: u-modo), *phrasal verb*, *determiner*,
*quantifier*, *question tag*, *do-support*, *stative / dynamic verb*, *mandative
subjunctive*, *backshift*, *reporting verb*, *defining / non-defining relative
clause*, *cleft sentence*, *fronting*, *discourse marker*, *end weight*,
*information structure*, *hedging*. Old permalink titles (e.g. "Gramatiko -
Frazverboj") stay as they are.


## Pronunciation

- IPA between slashes for phonemes (/θ/), square brackets for phonetic detail.
- Two reference accents, named once in `01-sonsistemo.md`: **BA** (brita angla:
  modern Standard Southern British) and **UA** (usona angla: General American).
  Where they differ give both: *car* BA /kɑː/, UA /kɑr/.
- Symbols: BA vowels /ɪ e æ ʌ ɒ ʊ ə iː ɑː ɔː uː ɜː eɪ aɪ ɔɪ əʊ aʊ ɪə eə ʊə/; UA
  /ɪ ɛ æ ʌ ɑ ɔ ʊ ə i u ɝ ɚ eɪ aɪ ɔɪ oʊ aʊ/ and rhotic r. Stress mark ˈ before the
  stressed syllable.
- Esperanto comparisons in Esperanto letters (*ŝ*, *ĉ*, *ĝ*, *ĵ*, *ŭ*); never
  pretend an English sound *is* an Esperanto one when it is only near.

## Scope

- Describe English from general linguistic knowledge. Do not copy or paraphrase
  any copyrighted grammar or course; invent your own examples.
- Joop's BEL (Bahaa Esperanto-Ligo) terminology preference governs Bahá'í
  material only; it does not decide grammar terms. If an example touches Bahá'í
  terms, use BEL forms.

## The reader has done esperanto-kurso.net

The path is esperanto-kurso.net first, then English here. Write the Esperanto
in the words and constructions that course teaches, as far as possible: short
sentences, common roots, few rare affix chains. `node tools/kursvortoj.mjs
NN-x.md` lists the Esperanto words whose roots the course's seed does not show
(heuristic: it strips the English in italics; proper names and English left in
plain text show up as noise). Grammar terms the explanation cannot do without
(*prezenco*, *perfekto*, *kondicionalo*...) stay, and go into `PREREQS.md` with
where they were used and the level expected, so the esperanto-kurso side can
teach them. Prefer a common word to a rare one when both are right.

Write English in tables in italics too, so the tools can tell the languages apart.

## Links back to esperanto-kurso.net

Where the English point leans on an Esperanto one, link the matching lesson
(the real slugs, `https://esperanto-kurso.net/ekzerco/<slug>`):

| Esperanto point | Lesson |
|-----------------|--------|
| the alphabet, pronunciation | `ekc-la-alfabeto-de-esperanto` |
| nouns, -o, -j, -n | `pmeg-substantivoj` |
| singular/plural | `pmeg-nombroj` |
| the accusative | `gramatiko-mc-02-akuzativo` (exercise) and `pmeg-substantivoj` |
| adjectives | `pmeg-adjektivoj` |
| verb endings (-as -is -os -us -u -i) | `pmeg-verboj` |
| pronouns | `pmeg-pronomoj` |
| correlatives (tabelvortoj) | `pmeg-tabelvortoj` |
| participles, compound tenses | `pmeg-participoj` |
| prepositions | `pmeg-prepozicioj` |
| affixes and word building | `pmeg-vortfarado` |

Link text names the lesson, e.g. `[Participoj ĉe esperanto-kurso.net](https://esperanto-kurso.net/ekzerco/pmeg-participoj)`.

## Exercise sets and the learner's rating

An exercise set is a tiddler tagged `Ekzercoj` and one level (`A0` … `C2`),
holding `<$ekzerco id="…">` items (see the comment in
`wiki/plugins/angla-kurso/ekzerco.js`); add it to the `list` of `Ekzercoj` for
its place in the course. That is all a new set needs to count in the rating:

- **Scale.** esperanto-kurso.net's: each level is a band 200 wide (A0 below
  1000, A1 1000–1199, … C1 1800–1999, C2 from 2000), with the middle as the
  level's rating (A0 900, A1 1100, … C2 2100), as its builder gives new items.
- **Item difficulty** is fixed: the level's middle, plus up to ±50 by the
  set's place among the sets of that level (in `Ekzercoj` order: later is
  harder) and up to ±40 by the item's place in its set. The total stays under
  ±100, so an item never leaves its level. An item may set its own level with
  `nivelo="B1"`; an item with no level (neither its own nor its set's) does not
  count. Items do not learn from answers; their deviation is 200.
- **The learner** starts at 900 ± 350 (A0, volatility 0.06) and every answer,
  first try or repeat, is one Glicko-2 game against the item (a port of
  esperanto-kurso's `internal/glicko`, τ = 0.5). The rating lives in the
  browser (localStorage `angla-kurso/takso`), shown once the deviation is
  under 250 (esperanto-kurso's "placed"); before that the level is the one of
  the next unfinished set.
- **What it steers:** the level chip in the header (with ↗/↘ for the trend
  over the last ten answers), "you are here" on the map, the next set on the
  home page and each level page (the unfinished set nearest the rating), and
  the order of the sets on the level pages.

Code: `takso.js` (arithmetic, tested by `tools/test-takso.mjs`),
`takso-starto.js` (storage), `filtriloj.js` (`aktakso`, `aklaurtakso`).

## Repetition (Ripetoj)

Spaced repetition runs in the browser beside the rating, offline. A new page
or set needs nothing to get cards:

- **Cards.** Every `<$ekzerco>` item is a card (`e:<id>`). Every word of a
  vocabulary list (a `- *English* — Esperanto` item that is not a sentence
  ending in `. ? !` and not a ✗/✓ pair) gives two cards, English → Esperanto
  and Esperanto → English, in every sub-point of a topic tagged `Vortaro` or
  whose slug has `vortoj` as a part (`vortoj-b2`, `vortoj-c1`,
  `fako-akademiaj-vortoj`) and in every
  sub-point `{#vortoj}` of a sector track. Card ids are page + word, so
  inserting a word keeps everyone's progress. Notes in brackets on the
  Esperanto side are hidden on the Esperanto → English prompt; a word with a
  `<$prononcoj vorto="…">` anywhere shows that widget on the back.
- **Scheduling** is FSRS-6, a port of py-fsrs 6.3.3 with its defaults
  (retention 0.9, learning steps 1 and 10 min, relearning 10 min), tested
  against py-fsrs's own expected values. Grades: Ankoraŭ ne / Malfacile /
  Bone / Facile; an exercise answer, in its set or in a session, is Bone when
  right and Ankoraŭ ne when wrong.
- **New cards:** 10 a day (`$:/config/angla-kurso/ripetoj/novaj`; "+5 novaj"
  at the end of a session). In each page or set a card opens once one of the
  two before it has been seen; of the open cards the three nearest the
  learner's rating form a window, one of which comes next. A word's other
  direction waits for another day.
- **Choices** of `elekto`/`auskulti` items are shown in a fixed shuffle per
  item id, so authors need not vary the position of the answer.
- **Storage:** localStorage `angla-kurso/ripetoj`; the counts in
  `$:/temp/angla-kurso/ripetoj` (the header chip, the home page, Mia
  progreso). "Forigi mian progreson" clears it; Mia progreso saves and restores
  all progress (rating, repetition, exercises) as a JSON file.

Code: `fsrs.js` (tested by `tools/test-fsrs.mjs`), `ripetoj.js` (cards and
order, `tools/test-ripetoj.mjs`), `ripetoj-starto.js` (storage, the deck,
backup), `ripetoj-vido.js` (`<$ripetoj>`, `<$sekurkopio>`).
