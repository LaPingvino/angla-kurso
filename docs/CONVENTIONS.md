# Writing conventions for the grammar (`gramatiko/`)

The grammar is written in Markdown, one file per topic, and converted one-to-one
into TiddlyWiki tiddlers by `tools/md2tid.mjs` (`npm run konverti`). Keep to the
format below exactly: the converter and the checker (`npm run kontroli`) rely on it.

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

## Formo de la perfekta prezenco {#formo nivelo=A2}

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
- One term per concept:

| Concept | Term |
|---------|------|
| CEFR | **KER** (Komuna Eŭropa Referenckadro), as on esperanto-kurso.net |
| noun, adjective, adverb, verb, pronoun | substantivo, adjektivo, adverbo, verbo, pronomo |
| article | artikolo (difina *the*, nedifina *a/an*) |
| preposition | prepozicio (PMEG: rolvorteto; mention once) |
| coordinating / subordinating conjunction | konjunkcio / subjunkcio |
| clause / main clause / subordinate clause | frazo / ĉeffrazo / subfrazo |
| relative clause | rilativa subfrazo |
| tense / aspect / mood | tempo / aspekto / modo |
| present, past, future | prezenco, pasinteco, futuro |
| progressive (continuous) | progresiva aspekto (*-ing*-formo kun *be*) |
| perfect | perfekto, perfekta aspekto |
| present perfect, past perfect, future perfect | perfekta prezenco, perfekta pasinteco, perfekta futuro |
| present progressive etc. | progresiva prezenco, progresiva pasinteco, progresiva futuro |
| present perfect progressive | perfekta progresiva prezenco |
| auxiliary verb, modal verb, main verb | helpverbo, modala verbo, ĉefverbo |
| infinitive, bare infinitive | infinitivo, nuda infinitivo (sen *to*) |
| gerund | gerundio |
| participle (-ing / -ed) | participo: *-ing*-participo, *-ed*-participo (pasiva/perfekta) |
| passive (voice) | pasivo |
| conditional | kondicionalo; conditional sentence: kondiĉa frazo |
| subjunctive | subjunktivo |
| imperative | imperativo (EO: volitivo) |
| phrasal verb | frazverbo |
| subject, object, direct/indirect object | subjekto, objekto, rekta/nerekta objekto |
| subject complement | predikativo |
| accusative, nominative | akuzativo, nominativo |
| singular, plural | ununombro, multenombro |
| countable / uncountable noun | kalkulebla / nekalkulebla substantivo |
| determiner, quantifier | determinanto, kvantoro |
| correlatives (EO) | tabelvortoj |
| stress / syllable / vowel / consonant / diphthong | akcento / silabo / vokalo / konsonanto / diftongo |
| voiced / voiceless | voĉa / senvoĉa |
| reported speech / indirect question | nerekta parolo / nerekta demando (not the same thing) |
| affix, prefix, suffix, root | afikso, prefikso, sufikso, radiko |
| question tag | demanda vosto |
| do-support | *do*-subteno |
| stative / dynamic verb | verbo de stato / verbo de ago |
| mandative subjunctive | devig-subjunktivo |
| backshift (reported speech) | retroiro |
| reporting verb | raporta verbo |
| defining / non-defining relative clause | identiga / aldona rilativa subfrazo |
| cleft sentence | fenda frazo |
| fronting | antaŭenmeto |
| discourse marker | diskursa markilo |
| end-weight / information structure | fina pezo / informa strukturo |

- Give the English term once in parentheses where learners will meet it
  (*present perfect*, *phrasal verb*), since that is what other English materials
  use.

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
