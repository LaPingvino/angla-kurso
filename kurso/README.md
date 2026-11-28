# kurso/: vocabulary, readings and sector tracks

The course beside the grammar, in the same Markdown format as `gramatiko/`
(see [docs/CONVENTIONS.md](../docs/CONVENTIONS.md)), converted by
`tools/md2tid.mjs` into tiddlers. Each file has one extra front-matter key,
`sekcio`: the hub tiddler its topic is tagged with (`Vortaro`, `Legado` or
`Fakoj`). File names are unique across `gramatiko/` and `kurso/`, so links
such as `(13-perfekto.md#since-for)` work from here too.

Why these tracks, and in this order: [docs/B1-ESPLORO.md](../docs/B1-ESPLORO.md)
(B1, the customer-facing jobs), [docs/B2-ESPLORO.md](../docs/B2-ESPLORO.md)
(B2), [docs/C1-ESPLORO.md](../docs/C1-ESPLORO.md) (C1, the university-entry track)
and [docs/C2-ESPLORO.md](../docs/C2-ESPLORO.md) (C2, the science and specialist track).

| File | Tiddler | Level |
|------|---------|-------|
| [51-vortoj-a0-saluti.md](51-vortoj-a0-saluti.md) | Vortoj A0 - Saluti kaj prezenti | A0 |
| [52-vortoj-a0-homoj.md](52-vortoj-a0-homoj.md) | Vortoj A0 - Homoj kaj aferoj | A0 |
| [53-vortoj-a0-tempo.md](53-vortoj-a0-tempo.md) | Vortoj A0 - Tagoj kaj horoj | A0 |
| [54-vortoj-a0-frazoj.md](54-vortoj-a0-frazoj.md) | Vortoj A0 - Ĉiutagaj frazoj | A0 |
| [41-fako-butiko.md](41-fako-butiko.md) | Fako - Butiko | B1 |
| [42-fako-kafejo.md](42-fako-kafejo.md) | Fako - Kafejo | B1 |
| [43-fako-akceptejo.md](43-fako-akceptejo.md) | Fako - Akceptejo | B1 |
| [44-fako-liverado.md](44-fako-liverado.md) | Fako - Liverado | B1 |
| [45-fako-purigado.md](45-fako-purigado.md) | Fako - Purigado | B1 |
| [46-fako-telefona-helpo.md](46-fako-telefona-helpo.md) | Fako - Telefona helpo | B1 |
| [01-vortoj-b2.md](01-vortoj-b2.md) | Vortoj B2 | B2 |
| [02-legado-b2.md](02-legado-b2.md) | Legado B2 | B2 |
| [11-fako-studado.md](11-fako-studado.md) | Fako - Studado kaj ekzamenoj | B2 |
| [12-fako-klientservo.md](12-fako-klientservo.md) | Fako - Klientservo | B2 |
| [13-fako-sano.md](13-fako-sano.md) | Fako - Sano | B2 |
| [14-fako-reta-laboro.md](14-fako-reta-laboro.md) | Fako - Reta laboro kaj IT | B2 |
| [15-fako-turismo.md](15-fako-turismo.md) | Fako - Turismo | B2 |
| [16-fako-humanitara.md](16-fako-humanitara.md) | Fako - Humanitara laboro | B2 |
| [03-vortoj-c1.md](03-vortoj-c1.md) | Vortoj C1 | C1 |
| [04-legado-c1.md](04-legado-c1.md) | Legado C1 | C1 |
| [21-fako-akademiaj-vortoj.md](21-fako-akademiaj-vortoj.md) | Fako - Akademiaj vortoj | C1 |
| [22-fako-akademia-skribado.md](22-fako-akademia-skribado.md) | Fako - Akademia skribado | C1 |
| [23-fako-seminarioj.md](23-fako-seminarioj.md) | Fako - Seminarioj kaj prelegoj | C1 |
| [24-fako-akademia-legado.md](24-fako-akademia-legado.md) | Fako - Akademia legado | C1 |
| [25-fako-ekzamenoj-c1.md](25-fako-ekzamenoj-c1.md) | Fako - Ekzamenoj C1 | C1 |
| [05-vortoj-c2.md](05-vortoj-c2.md) | Vortoj C2 | C2 |
| [06-legado-c2.md](06-legado-c2.md) | Legado C2 | C2 |
| [31-fako-scienca-sinteno.md](31-fako-scienca-sinteno.md) | Fako - Scienca sinteno | C2 |
| [32-fako-metodo.md](32-fako-metodo.md) | Fako - Metodo kaj statistiko | C2 |
| [33-fako-publikigi.md](33-fako-publikigi.md) | Fako - Publikigi kaj prezenti | C2 |
| [34-fako-medicino.md](34-fako-medicino.md) | Fako - Medicino | C2 |
| [35-fako-biologio.md](35-fako-biologio.md) | Fako - Biologio | C2 |
| [36-fako-fiziko.md](36-fako-fiziko.md) | Fako - Fiziko | C2 |
| [37-fako-komputiko.md](37-fako-komputiko.md) | Fako - Komputiko | C2 |
| [38-fako-ekzamenoj-c2.md](38-fako-ekzamenoj-c2.md) | Fako - Ekzamenoj C2 | C2 |

The A0 files 51–54 are the first words for absolute beginners: greetings and
introducing oneself (it replaces the old *Saluti* page, which stays as an alias),
family, countries and things, days and the time, and the phrases for the first days
abroad. They are tagged `Vortaro`, so every word is a card in Ripetoj; their
explanations keep to what esperanto-kurso.net teaches by its A1 (`node
tools/kursvortoj.mjs --gis A1`).

The B1 files 41–46 are the customer-facing job track: shop, café, reception,
delivery, cleaning and a basic phone helpline, each with *Vortoj* (cards in
Ripetoj), *Tipaj frazoj*, a scene set in the learners' own cities, *Sonoj*
where it helps, and an exercise set `Ekzercoj - Fako ...` at B1.

Each sector track has the sub-points *Vortoj*, *Tipaj frazoj*, *Sceno: ...*
and *Sonoj* (the regional pronunciation widget, where the words differ by
region), plus an exercise set `Ekzercoj - Fako ...` in
`wiki/tiddlers/ekzercoj/` with `angla-temo` set to the track's slug.

The C1 files 21–25 are one track in five parts, the university-entry track
(academic vocabulary, writing, seminars and lectures, reading, the C1 exams).
Their sub-points are not the four of the B2 tracks; each part has its own
scene, and an exercise set `Ekzercoj - Akademia/Akademiaj ...`, `Ekzercoj -
Seminarioj` or `Ekzercoj - Ekzamenoj C1`.

The C2 files 31–38 are the science and specialist track: three field-neutral
parts (stance and *hedging*; method and statistics; publishing and
presenting), four fields (medicine, biology, physics, computing) and the C2
exams. Every part has a `{#vortoj}` word list (cards in Ripetoj) and a scene;
the fields also have *Sonoj*. Each has its exercise set at C2.
