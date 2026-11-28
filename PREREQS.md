# PREREQS: Esperanto that angla.org assumes

The path is esperanto-kurso.net first, then English at angla.org. The grammar's
explanations keep to the course's words and grammar where they can; the words,
terms and constructions below are used but may not be taught by the course yet.
For the esperanto-kurso side to fill.

- **Vorto / punkto**: what the English grammar uses.
- **Kie**: `file#sub-point` in `gramatiko/` (first places only).
- **KER**: the level at which esperanto-kurso.net should have taught it.

How this list was made: `node tools/kursvortoj.mjs` lists every Esperanto word
of the grammar whose root does not occur in esperanto-kurso-gae's seed
(vocabulary cards and reading texts); since batch 1 (B2, 2026-11-27) it also
reads `kurso/` (vocabulary, readings, sector tracks), batch 2 (C1, 2026-11-27)
added the university-entry track, batch 3 (C2, 2026-11-28) the science and
specialist track, batch 4 (2026-11-28) the B1 customer-facing job track, and batch 5 (2026-11-28) the A0
starter pages and the A1 gaps; the authors then kept what a course should teach on purpose.
The A0 pages assume less: `node tools/kursvortoj.mjs --gis A1` checks only their A0
sub-points (and the A0 exercise sets) against the roots the course shows by the end of
its A1 (`data/kurso-radikoj-a1.json`: seed items rated below 1200, plus those tagged as
basics). What the A0 pages still need beyond that is in the rows marked A1 with
`A0 pages` under *Kie*. The seed in the repo is smaller than the live course,
so the tool also flags basic words (*kutime, laca, buso, diferenco, teksto,
naĝi, bileto...*) that the live site may well teach already; those are left
out here. Rerun the tool after the course grows.

| Vorto / punkto | Kie | KER |
|---|---|---|
| "je la 18:40", "la deka kaj kvarono" (clock time) | `09-numeraloj.md#horoj` | A1 |
| bebo, buso, stacio, kinejo, biciklo | `examples throughout` | A1 |
| everyday words not in the seed: laca, buso, biciklo, banko, hospitalo, kinejo, fiŝo, supo, bebo, ferioj, ekzameno, ŝteli, parki, naĝi, ripozi, promesi, gajni, loterio, frizisto, paciento, leĝo, firmao, afabla | `various examples` | A1 |
| komo, citiloj, demandosigno | `25-rilativaj-subfrazoj.md#komoj`, `26-nerekta-parolo.md` | A1 |
| laca, laciga | `19#post-prepozicio`, `20#bored-boring`, `24#inversio` | A1 |
| naĝi | `19 (many)`, `22` | A1 |
| prononco, prononci | `01-sonsistemo.md#modeloj`, `02-literoj-kaj-sonoj.md`, `11-prezenco#s-prononco` | A1 |
| vokalo, konsonanto (course has vokal-, needs konsonanto) | `01-sonsistemo.md#vokaloj` | A1 |
| angla, anglo, brita, usona, usonano; Anglio, Britio, Usono, Aŭstralio, Barato, Niĝerio, Ganao (Akro), Hispanio, Francio, Brazilo, Peruo; hispana, franca, portugala, ĉina (lingvoj) | A0 pages: `01#modeloj`, `kurso/51#prezenti`, `kurso/52#landoj` | A1 |
| aĝo, aĝi (Kiom vi aĝas?) | A0 pages: `09-numeraloj.md#ciutagaj-nombroj`, `10-verboj.md#be` | A1 |
| pluraj, koni, elekti, aŭskulti, ripeti, registri (voĉon) | A0 pages: `01#modeloj`, `01#lerni`, `kurso/51`, `kurso/54#kompreni` | A1 |
| lango, dentoj, lipoj, aero; ronda, mola (sono) | A0 pages: `01-sonsistemo.md#unuaj-konsonantoj`, `01#vokaloj-komenco`, `Ekzercoj - Sonoj` | A1 |
| literumi, litero post litero; retadreso, punkto (en adreso); cifero, telefonnumero | A0 pages: `02-literoj-kaj-sonoj.md#literumi`, `09#ciutagaj-nombroj` | A1 |
| prononco, modelo, akcento (regiona), signo, streko (/kæt/), butono | A0 pages: `01-sonsistemo.md#modeloj`, `01#lerni` | A1 |
| ĝentila / ĝentileco | A0 pages: `kurso/51-vortoj-a0-saluti.md#gentilaj`; `32-registro.md#gentileco` | A1 |
| prezo, karto, dolaro, pundo, kontanta mono, kalkulo (en restoracio) | A0 pages: `09#ciutagaj-nombroj`, `kurso/54#aceti`, `kurso/54#mangi` | A1 |
| everyday glosses of the A0 word lists not in the A1 seed: kuracisto, ŝlosilo, lito, sako, kato, ŝafo, pomo, ovo, rizo, fiŝo, kokidaĵo, stacio, restoracio, dekstre, maldekstre, malsata, soifa, studento | A0 pages: `kurso/52`, `kurso/54`, A0 sets | A1 |
| artikolo (nedifina), subjekto, numeraloj, bildo (in link titles to the A1 points and pages) | A0 pages: `03#unua-rigardo`, `05#personaj`, `01#vokaloj-komenco`, A0 sets | A1 |
| paro, suda, filmo, lasi, kurso, kanti, tanko, vinbero | A0 pages: `01-sonsistemo.md#modeloj`, `01#unuaj-konsonantoj`, `01#konsonantoj-samaj`, A0 sets | A1 |
| glosses in the A0 sound sets: okcidento, subĉemizo, frapi, lavujo, vito, bestkuracisto, dorso, glacio | `Ekzercoj - Sonoj`, `Ekzercoj - Literoj kaj Sonoj A0` | A1 |
| -ad- for repeated past habits (iradis, rakontadis) | `12-pasinteco#would` | A2 |
| afikso, prefikso, sufikso | `29-vortfarado.md` | A2 |
| akcento (vorta) | `04-substantivoj.md#kunmetitaj`, `29-vortfarado.md#konverto` | A2 |
| akcento, akcenti, (ne)akcentita | `01-sonsistemo.md#akcento` | A2 |
| akuzativo de direkto / de mezuro / de tempo | `24-vortordo.md#direkto` | A2 |
| dato "la 3-an de majo" (accusative of time) | `09-numeraloj.md#datoj` | A2 |
| de + daŭro ĝis nun (Mi loĝas ĉi tie de kvin jaroj) | `13-perfekto.md#since-for` | A2 |
| demandvorto | `23-demandoj-kaj-neado.md#demandvortoj` | A2 |
| diferenco, diferenci | `19#ambaux-sama`, `20#esperanto-tabelo`, `24 intro` | A2 |
| diferenco, diferenci, komparu | `14-futuro`, `15-modalaj-verboj`, `16-pasivo#esperanto` | A2 |
| ekzameno | `19#post-prepozicio`, `25#komoj` | A2 |
| frakcio; -on- numeraloj (duono, triono, kvarono) | `09-numeraloj.md#frakcioj` | A2 |
| interpunkcio; komo, punkto, dupunkto, punktokomo, demandosigno, krisigno, citilo(j), streketo, apostrofo | `31-interpunkcio.md` | A2 |
| komo | `07-adjektivoj.md#ordo` | A2 |
| konversacio | `21#registro`, `23`, `25#whom` | A2 |
| kutime, kutima, kutimo, kutimi | `everywhere (19`, `20`, `21` | A2 |
| kutimo, kutima, kutime, kutimi, kutimiĝi | `11-prezenco#simpla-uzo`, `12-pasinteco#used-to` | A2 |
| palato | `01-sonsistemo.md#konsonantoj-novaj` | A2 |
| listo | `21#listo`, `22#listo` | A2 |
| majusklo | `03-artikoloj.md#generala` | A2 |
| majusklo / minusklo, majuskligi | `31-interpunkcio.md#majuskloj` | A2 |
| monbileto, valuto, pundo, dolaro | `09-numeraloj.md#mono-mezuroj` | A2 |
| mordi | `24#svo` | A2 |
| nominativo; objekta formo | `24-vortordo.md#pronomoj` | A2 |
| oni as the translation of the English passive | `16-pasivo#uzo` | A2 |
| orda numeralo | `09-numeraloj.md#ordaj` | A2 |
| permeso, permesi, malpermeso | `15-modalaj-verboj#permeso` | A2 |
| prezenco, pasinteco, futuro (as terms) | `13-perfekto.md#formo` | A2 |
| rifuzi, promesi, insisti, klopodi, permesi, eviti | `19#verboj-to`, `19#verboj-ing`, `26#verboj` | A2 |
| silabo | `01-sonsistemo.md#akcento` | A2 |
| silabo, voĉa / senvoĉa sono | `22-neregulaj-verboj.md#regulaj` | A2 |
| stiri (aŭton) | `19#to-prepozicio`, `26#demandoj` | A2 |
| streketo | `29-vortfarado.md#prefiksoj` | A2 |
| tekstmesaĝo | `29-vortfarado.md#konverto` | A2 |
| testo | `19#to-prepozicio`, `25#forlaso` | A2 |
| the -n of direction on adverbs (hejmen, tien, supren) — contrasted | `08-adverboj.md#loko-direkto`, `27-prepozicioj.md#direkto` | A2 |
| volitivo | `28-konjunkcioj.md#that` | A2 |
| vortordo | `24-vortordo.md#svo` | A2 |
| ĉeffrazo, subfrazo | `25-rilativaj-subfrazoj.md`, `24-vortordo.md#frazoj` | A2 |
| ĵus | `13-perfekto.md#adverboj` | A2 |
| ŝteli, ŝtelita | `20`, `25#whose` | A2 |
| everyday words of kurso/ and the new B2 grammar not in the seed: universitato, hospitalo, restoracio, oficejo, prezo, ŝoforo, ĵurnalo, vilaĝo, merkato, rizo, kilogramo, piedpilko, turisto, ponto, paŭzo | `kurso/ (various)`, `05#it-objekto`, `09#proksimumaj`, `28#dusencaj` | A2 |
| "kvankam ... (ne kun sed)" construction | `28-konjunkcioj.md#kondico-koncedo` | B1 |
| "tiel ... ke / tia ... ke" | `28-konjunkcioj.md#kialo-celo` | B1 |
| -ebla with facile (facile lernebla) | `07-adjektivoj.md#komplemento` | B1 |
| -ig- in "tondigi, riparigi, farbigi" (have something done) | `16-pasivo#have-done` | B1 |
| akordiĝi (gramatika akordo) | `04-substantivoj.md#sen-akuzativo`, `07-adjektivoj.md#sen-akordo` | B1 |
| citaĵo | `31-interpunkcio.md#citiloj` | B1 |
| diftongo | `01-sonsistemo.md#diftongoj` | B1 |
| dungito / dunganto | `29-vortfarado.md#personoj` | B1 |
| ebleco, malprobabla, verŝajne | `15-modalaj-verboj#ebleco`, `17-kondicionaloj#dua` | B1 |
| emfazo, emfaza, emfazi | `23-demandoj-kaj-neado.md#emfazo`, `24-vortordo.md#emfazo` | B1 |
| enui, enuiga | `20#bored-boring`, `25#that` | B1 |
| escepto | `14-futuro#subfrazoj`, `17-kondicionaloj#gxentileco` | B1 |
| falsa amiko (lingva) | `29-vortfarado.md#falsaj-amikoj` | B1 |
| fiksa | `20#pendantaj`, `21#idiomoj`, `26#say-tell` | B1 |
| fiksa esprimo | `15-modalaj-verboj#need-dare`, `18-subjunktivo#fiksaj` | B1 |
| fiksita (esprimo, prepozicio) | `03-artikoloj.md#esprimoj`, `27-prepozicioj.md#dependaj` | B1 |
| fondi | `21#registro`, `22#paroj` | B1 |
| vorteto (particle) | `21-frazverboj.md#difino` | B1 |
| helpverbo | `23-demandoj-kaj-neado.md#do-subteno` | B1 |
| helpverbo, ĉefverbo | `10-verboj#helpverboj`, `15-modalaj-verboj#formo` | B1 |
| u-modo (volitivo) as a term | `10-verboj#imperativo` | B1 |
| institucio | `03-artikoloj.md#institucioj` | B1 |
| insularo, dezerto, oceano | `03-artikoloj.md#nomoj` | B1 |
| intenco, intenci | `14-futuro#going-to` | B1 |
| ju..., des... | `07-adjektivoj.md#ju-des` | B1 |
| kalkulebla / nekalkulebla (substantivo) | `04-substantivoj.md#kalkuleblaj`, `03-artikoloj.md#nekalkuleblaj` | B1 |
| komparativo | `07-adjektivoj.md#komparo` | B1 |
| kondicionalo, kondicionala, kondiĉa frazo, kondiĉo | `10-verboj#tempo-aspekto`, `15-modalaj-verboj#will-would`, `17-kondicionaloj` | B1 |
| kondiĉo, koncedo | `28-konjunkcioj.md#kondico-koncedo` | B1 |
| konfuzi | `19#to-prepozicio`, `22#paroj`, `25#whose` | B1 |
| konjunkcio / subjunkcio | `28-konjunkcioj.md` | B1 |
| konjunkcio, subjunkcio | `24-vortordo.md#frazoj` | B1 |
| konkludo, konkludi | `15-modalaj-verboj#konkludo` | B1 |
| kunmetitaj verboformoj (estas -inta, estis -inta, estos -inta) | `13-perfekto.md#esperanto` | B1 |
| kunteksto | `12-pasinteco#progresiva`, `15-modalaj-verboj#permeso`, `19#formoj` | B1 |
| kvazaŭ (with -us) | `18-subjunktivo#nereala-pasinteco` | B1 |
| maltrafi | `13-perfekto.md#infinitivo` | B1 |
| miliardo / biliono (10^9 vs 10^12) | `09-numeraloj.md#grandaj-nombroj` | B1 |
| nerekta demando / nerekta parolo / rekta parolo | `26-nerekta-parolo.md`, `23-demandoj-kaj-neado.md#nerektaj` | B1 |
| parkere | `03-artikoloj.md#esprimoj` | B1 |
| participoj -ata/-ita/-ota and the ata/ita distinction | `16-pasivo#esperanto` | B1 |
| pasivo, aktiva/pasiva | `20-participoj.md#esperanto-tabelo` | B1 |
| prezenco, pasinteco, futuro (as grammar terms; pasinteco is in the course seed) | `10-verboj#tempo-aspekto`, `11-prezenco`, `12-pasinteco` | B1 |
| prezenco, pasinteco, futuro (as nouns for tenses) | `20-participoj.md#kunmetitaj`, `26-nerekta-parolo.md#retroiro` | B1 |
| prezenco, pasinteco, futuro, perfekto, subjunktivo, kondicionalo (as terms) | `28`, `30`, `33` | B1 |
| rarer words kept: fantomo, specimeno, arkitekto, sekurzono, graveda, alteriĝi, eksiĝi, promocii | `16-pasivo#is-said`, `16-pasivo#uzo`, `15-modalaj-verboj#devo` | B1 |
| reciproka (unu la alian) | `05-pronomoj.md#reciproko` | B1 |
| refleksiva pronomo | `10-verboj#transitiveco` | B1 |
| refleksivo, refleksiva pronomo | `05-pronomoj.md#refleksivo` | B1 |
| rilativa subfrazo | `25-rilativaj-subfrazoj.md#komoj` | B1 |
| Se nur ...-us! (wish construction) | `17-kondicionaloj#wish` | B1 |
| specifa | `03-artikoloj.md#the`, `#generala` | B1 |
| stilo | `19#gerundio`, `24#inversio`, `25#whom` | B1 |
| strukturo | `15-modalaj-verboj#konkludo`, `16-pasivo#is-said` | B1 |
| studfako, fako | `03-artikoloj.md#generala` | B1 |
| subfrazo / ĉeffrazo | `28-konjunkcioj.md`, `31-interpunkcio.md#komo-subfrazoj` | B1 |
| superlativo | `07-adjektivoj.md#komparo` | B1 |
| transitiva / netransitiva verbo | `10-verboj#transitiveco`, `20-participoj.md#esperanto-tabelo` | B1 |
| unika | `03-artikoloj.md#the` | B1 |
| validi | `03-artikoloj.md#generala`, `11-prezenco#s-prononco`, `12-pasinteco#nereala` | B1 |
| variante / varianto (lingva) | `33-brita-kaj-usona.md` | B1 |
| verboj de stato / de ago (stativa, dinamika) | `10-verboj#stato-ago` | B1 |
| vidpunkto | `13-perfekto.md#pasinteco-progresiva` | B1 |
| vortordo, frazstrukturo | `04-substantivoj.md#sen-akuzativo` | B1 |
| vortspeco | `29-vortfarado.md#konverto` | B1 |
| voĉa / senvoĉa (sono) | `01-sonsistemo.md#aspiracio` | B1 |
| voĉa / senvoĉa / sibla sono | `11-prezenco#s-prononco`, `12-pasinteco#ed-prononco` | B1 |
| voĉa / senvoĉa konsonanto | `04-substantivoj.md#multenombro` | B1 |
| ĝermana / latina (lingva deveno) | `32-registro.md#vortoj` | B1 |
| ĵus + -inta (la ĵus alveninta letero) | `34-altnivela-stilo.md#tradukado` | B1 |
| kliento, servo, programo, programisto, ekrano, konfirmi, solvi, solvo | `kurso/12-fako-klientservo.md`, `kurso/14-fako-reta-laboro.md` | B1 |
| rezervi, rezervo, gvidisto, permesilo, sperta, sperto | `kurso/15-fako-turismo.md`, `kurso/01-vortoj-b2.md#laboro` | B1 |
| organizo, organizaĵo, tasko, kolego, protekti, dungi, firmao | `kurso/12`, `kurso/13`, `kurso/16`, `15-modalaj-verboj.md#supposed-to` | B1 |
| kliniko, flegisto, flegistino, paciento | `kurso/13-fako-sano.md`, `07-adjektivoj.md#kunmetitaj` | B1 |
| gazeto, revuo, partio, gimnazio, humuro, kultivi, intervjuo | `kurso/01-vortoj-b2.md`, `kurso/02-legado-b2.md` | B1 |
| kvartalo, landlimo, limdato, valoro, trafiko, kontakti | `kurso/11`, `kurso/13#sceno`, `09#proksimumaj`, `19#fiksaj-ing`, `32#formalaj-leteroj` | B1 |
| probabla, probableco | `15-modalaj-verboj.md#probableco` | B1 |
| akurate | `27-prepozicioj.md#tempaj-paroj` | B1 |
| kaso, kasisto, kvitanco, restmono, rabato, breto, stoko, garantio, interŝanĝi, repago, etikedo, provejo | `kurso/41-fako-butiko.md` | B1 |
| mendi, mendo, menuo, kelnero, trinkmono, antaŭmanĝaĵo, deserto, alergio, ingredienco, vegetarano | `kurso/42-fako-kafejo.md` | B1 |
| akceptejo, akceptisto, registriĝi, inkluzivita, teretaĝo, lifto, bagaĝo, pasvorto, formularo | `kurso/43-fako-akceptejo.md` | B1 |
| aplikaĵo, liveri, liveristo, pakaĵo, kasko, orientilo, pordego, vojkruciĝo, motorciklo, blokita | `kurso/44-fako-liverado.md` | B1 |
| ĉambristino, litotuko, kapkuseno, mantuko, balai, ŝvabri, senpolvigi, polvosuĉilo, rubujo, krano, liki, trovitaĵo | `kurso/45-fako-purigado.md` | B1 |
| helpolinio, vokanto, revoki, literumi, konekti, glumarko, tajpi, teknikisto | `kurso/46-fako-telefona-helpo.md` | B1 |
| akademia, ĵurnalista, oficiala | `34-altnivela-stilo.md#nominaligo` | B2 |
| aktuale (vs fakte) | `34-altnivela-stilo.md#kohero` | B2 |
| analizo, tendenco | `34-altnivela-stilo.md#nominaligo` | B2 |
| aserto, asertas | `34-altnivela-stilo.md#singardo` | B2 |
| demonstrativo | `05-pronomoj.md#demonstrativoj`, `06-determinantoj.md#this-that` | B2 |
| ekstrema (adjektivo) | `07-adjektivoj.md#grado` | B2 |
| emfazo, emfazi, emfaza | `10-verboj#have-do`, `10-verboj#tempo-aspekto` | B2 |
| eventuale, eventuala | `34-altnivela-stilo.md#kalkoj` | B2 |
| falsa amiko | `32-registro.md#vortoj` | B2 |
| fleksii | `03-artikoloj.md#the` | B2 |
| forpasi (euphemism for morti) | `21#listo` | B2 |
| idiomo | `21-frazverboj.md#idiomoj` | B2 |
| IFA (Internacia Fonetika Alfabeto) | `01-sonsistemo.md (intro)` | B2 |
| intonacio, melodio | `01-sonsistemo.md#intonacio` | B2 |
| kadro (en la kadro de) | `34-altnivela-stilo.md#kalkoj` | B2 |
| kiel ajn + -u (Kiel ajn strange tio ŝajnu) | `34-altnivela-stilo.md#antauenmeto` | B2 |
| kongrui | `03-artikoloj.md#nomoj` | B2 |
| konsekvenca | `01-sonsistemo.md#modeloj`, `33-brita-kaj-usona.md` | B2 |
| kunmetitaj verboformoj (estas -anta, estis -inta, estos -inta, estus -inta) | `10-verboj#tempo-aspekto`, `12-pasinteco#progresiva`, `17-kondicionaloj#tria` | B2 |
| kunmetitaj verboformoj (estas -inta) | `20-participoj.md#kunmetitaj` | B2 |
| latinida, ĝermana (lingvoj) | `29-vortfarado.md#duobla` | B2 |
| malnovstila | `27-prepozicioj.md#aliaj-lokaj` | B2 |
| mildigi (aserton) | `34-altnivela-stilo.md#singardo` | B2 |
| participo -ante/-inte/-ite (adverbaj participoj) | `20-participoj.md#participaj-frazoj` | B2 |
| partikulo | `27-prepozicioj.md#partikuloj` | B2 |
| perverba priskribo (PMEG) | `07-adjektivoj.md#loko` | B2 |
| prudenta | `29-vortfarado.md#falsaj-amikoj` | B2 |
| referenco (en teksto) | `34-altnivela-stilo.md#kohero` | B2 |
| rigide | `06-determinantoj.md#much-many` | B2 |
| rondigi (lipojn), rondigita | `01-sonsistemo.md#mallongaj-vokaloj` | B2 |
| seniluziigi | `20#bored-boring` | B2 |
| si vs lia in comparisons (ol lia patro) — construction used | `07-adjektivoj.md#as-as` | B2 |
| sibla (sono) | `04-substantivoj.md#multenombro` | B2 |
| slango | `32-registro.md#parola` | B2 |
| stilo, stila | `34-altnivela-stilo.md (ĉie)` | B2 |
| subjunktivo | `17-kondicionaloj#were`, `18-subjunktivo`, `26-nerekta-parolo.md#subjunktivo` | B2 |
| varianto | `22#variantoj` | B2 |
| verboj de percepto (percepto) | `19-infinitivo-kaj-gerundio.md#percepto` | B2 |
| templimo, servilo, kodo, konekto, prokrasti, fiksita (horaro) | `kurso/14-fako-reta-laboro.md`, `kurso/11#frazoj` | B2 |
| tagordo, resumi, konfidenca, kunordigo, loĝistiko, vivresumo | `kurso/16-fako-humanitara.md`, `32-registro.md#formalaj-leteroj` | B2 |
| kandidatiĝi, kandidatiĝo, stipendio, kotizo, skalo | `kurso/11-fako-studado.md`, `32-registro.md#formalaj-leteroj` | B2 |
| deĵoro, identeco, heziti | `kurso/12-fako-klientservo.md` | B2 |
| imposto, norma | `07-adjektivoj.md#kunmetitaj`, `kurso/13#sceno` | B2 |
| tribunalo, proceso, kompatema, rifuĝinto | `kurso/01-vortoj-b2.md#lego`, `#sentoj`, `kurso/02-legado-b2.md#radio` | B2 |
| universitato, universitata, fakultato, magistra / doktora grado, prelego, seminario, studento | `kurso/21-25` (the university track), `kurso/11-fako-studado.md` | B2 |
| eseo, tezo, alineo, resumo, konkludo, citaĵo | `kurso/22-fako-akademia-skribado.md`, `31-interpunkcio.md#akademia` | B2 |
| argumento, argumenti, aserto, pruvo, vidpunkto, kritiko | `kurso/03-vortoj-c1.md#argumento`, `kurso/21#argumento` | B2 |
| "ju ... des" not used; "kiom ajn ..." concessive | `28-konjunkcioj.md#formalaj` | C1 |
| anstataŭigo (gramatika senco) | `34-altnivela-stilo.md#anstatauigo` | C1 |
| inversio | `34-altnivela-stilo.md#antauenmeto` | C1 |
| arkaika | `22#listo` | C1 |
| elipso | `34-altnivela-stilo.md#elipso` | C1 |
| fonemo | `01-sonsistemo.md (intro)` | C1 |
| gradigebla | `07-adjektivoj.md#grado` | C1 |
| konata/nova informo | `34-altnivela-stilo.md#informa-strukturo` | C1 |
| inversio | `24-vortordo.md#inversio` | C1 |
| tradukprunto | `34-altnivela-stilo.md#kalkoj` | C1 |
| kohero | `34-altnivela-stilo.md#kohero` | C1 |
| koncedi, koncedo | `34-altnivela-stilo.md#koncedo` | C1 |
| konverto (vortspeca) | `29-vortfarado.md#konverto` | C1 |
| nominaligo | `34-altnivela-stilo.md#nominaligo` | C1 |
| ritmo, retoriko | `34-altnivela-stilo.md#paralelismo` | C1 |
| registro (lingva) | `32-registro.md` | C1 |
| ŝvao | `01-sonsistemo.md#svao` | C1 |
| kolokacio (English *collocation*) | `kurso/01-vortoj-b2.md#make-do` | C1 |
| akademia (stilo, vortoj) | `kurso/21-fako-akademiaj-vortoj.md`, `16-pasivo.md#akademia` | C1 |
| koncedi, kontesti, valida, konvinka, sugesti | `kurso/03-vortoj-c1.md#argumento`, `kurso/22#kontrauargumento` | C1 |
| specimeno, hipotezo, korelacio, variablo, procentpoento, tendenco | `kurso/21#esplorado`, `kurso/24-fako-akademia-legado.md`, `09-numeraloj.md#datumoj` | C1 |
| plagiato, parafrazo, parafrazi | `kurso/22-fako-akademia-skribado.md#citi` | C1 |
| sektoro (neformala / formala), subvencio, vivtenado | `kurso/03-vortoj-c1.md#evoluigo` | C1 |
| leĝaro, konstitucio, apelacii, travidebleco, respondeco | `kurso/03-vortoj-c1.md#lego`, `#politiko` | C1 |
| ambivalenta, rankora, indignita, konsternita | `kurso/03-vortoj-c1.md#sentoj` | C1 |
| litoto / mildigita neado (term) | `23-demandoj-kaj-neado.md#mildigita` | C1 |
| elizio, similiĝo (fonetikaj) | `01-sonsistemo.md#rapida-parolo` | C2 |
| intonacio, tono (falanta-leviĝanta) | `01-sonsistemo.md#intonacio-sinteno` | C2 |
| amplekso de neado (term) | `23-demandoj-kaj-neado.md#amplekso` | C2 |
| perverba priskribo de objekto (*igi ion facila*) | `10-verboj.md#objekta-priskribo` | C2 |
| fiksaj juraj vortoj: ĉi-ene, ĉi-poste, la subskribinto, konforme al | `32-registro.md#juraj` | C2 |
| grekaj/latinaj elementoj: hipertensio, -ito (inflamo), -cido, hidrofoba | `29-vortfarado.md#sciencaj-elementoj` | C2 |
| aserti, pruvo, kongrui kun, fortika (rezulto) | `kurso/31-fako-scienca-sinteno.md` | C2 |
| meznombro, mezumo, mediano, varianca devio, statistike signifa | `kurso/32-fako-metodo.md#statistiko` | C2 |
| kaŭzeco, asocio, erarmarĝeno; ĝusteco kontraŭ precizeco | `kurso/32-fako-metodo.md#kauzeco`, `#necerteco` | C2 |
| recenzisto, recenzado, revuo (scienca), manuskripto, subvencio, farebleco | `kurso/33-fako-publikigi.md` | C2 |
| kaza prezento, gvidlinio, kontraŭindiko, kromefiko, hazardigita klinika studo, duoble blinda, placebo | `kurso/34-fako-medicino.md` | C2 |
| specio, genro, endemia, invada specio, ŝlosila specio, vivejo, sekvenco | `kurso/35-fako-biologio.md` | C2 |
| proporcia al, derivaĵo, integralo, aproksimo, distingivo, povumo, movokvanto | `kurso/36-fako-fiziko.md` | C2 |
| cimo, restrukturi, malrekomendata, taksgarnituro, ripetebleco | `kurso/37-fako-komputiko.md` | C2 |
| misinformo, eŭfemismo, kromsenco, alterni lingvojn | `kurso/05-vortoj-c2.md#teknologio`, `#lingvo` | C2 |
| mildigo kontraŭ adaptiĝo (klimato), dezertiĝo | `kurso/05-vortoj-c2.md#klimato` | C2 |
| konflikto de interesoj, miskonduto | `kurso/05-vortoj-c2.md#etiko` | C2 |
