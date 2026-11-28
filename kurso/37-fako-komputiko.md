---
titolo: Fako - Komputiko
slug: fako-komputiko
niveloj: C2-C2
sekcio: Fakoj
etikedoj: []
---

# Scienco: komputiko

La kvara el la sciencaj fakoj. En komputiko la angla ne estas nur la lingvo de la
artikoloj, sed de la iloj mem: la ŝlosilvortoj de programlingvoj, la dokumentado, la
erarmesaĝoj, la diskutoj pri la kodo kaj en la raportoj pri cimoj. Ĝi estas ankaŭ la fako, kie
memlernanto sen universitato povas kontribui al tutmondaj projektoj. La bazaj vortoj de
reta laboro estas en la B2-fako [Reta laboro kaj IT](14-fako-reta-laboro.md); ĉi tie temas
pri la lingvo de programistoj kaj esploristoj inter si.

## Legi dokumentadon: *must*, *should*, *may* {#dokumentado nivelo=C2}

Teknikaj specifoj (ekzemple la RFC-oj de la interreto) uzas *MUST*, *SHOULD* kaj *MAY* en
preciza senco, ofte en majuskloj:

| Vorto | Senco |
|-------|-------|
| *MUST*, *REQUIRED*, *SHALL* | deviga |
| *MUST NOT*, *SHALL NOT* | malpermesita |
| *SHOULD*, *RECOMMENDED* | rekomendita; eblas alie nur kun bona kialo |
| *SHOULD NOT* | malrekomendita |
| *MAY*, *OPTIONAL* | laŭvola |

Dokumentado mem havas fiksajn formojn: la *imperative* por instrukcioj (*Run the
installer*, *Set the variable*), la prezenco por priskribo (*This function returns...*), kaj
avertoj (*Note:*, *Warning:*, *Deprecated:*).

- *The client MUST close the connection after an error.* — La kliento devas fermi la konekton post eraro.
- *This function returns null if the key is not found.* — Ĉi tiu funkcio liveras null, se la ŝlosilo ne estas trovita.
- *This option is deprecated and will be removed in version 3.* — Ĉi tiu opcio estas malrekomendata kaj estos forigita en la versio 3.

**Atentu.** *Deprecated* ne estas *malaprobita* ĝenerale: ĝi signifas, ke io ankoraŭ funkcias,
sed ne plu estas subtenata kaj malaperos. *Returns* (liveras) estas la normala verbo por la
rezulto de funkcio.

## Raporto pri cimo {#cimraporto nivelo=C2}

Bona raporto pri cimo (*bug report*, *issue*) estas mallonga, preciza kaj ripetebla. La norma
strukturo:

<div lang="en" class="legajxo">

**Title:** Export to CSV fails when a field contains a line break

**Steps to reproduce:**
1. Create a record with a line break in the *Notes* field.
2. Click *Export* and choose *CSV*.

**Expected behaviour:** The file is created, with the field in quotes.

**Actual behaviour:** The export stops with *Error: unexpected end of row*.

**Environment:** version 2.4.1, Ubuntu 24.04, Firefox 131.

I'm happy to submit a fix if this is confirmed.

</div>

- *I can reproduce this on version 2.4.1.* — Mi povas reprodukti tion en la versio 2.4.1.
- *This is a regression: it worked in 2.3.* — Tio estas *regression*: ĝi funkciis en 2.3.
- *Closing as a duplicate of #412.* — Fermite kiel duoblaĵo de #412.

**Atentu.** *Expected* kaj *actual* estas la ŝlosilo. *Actual* ĉi tie signifas *reala*, ne
*aktuala* (vidu [Falsaj amikoj](05-vortoj-c2.md#falsaj-amikoj)). Kaj ne skribu nur ✗ *It doesn't
work*: diru, kion vi faris, kion vi atendis kaj kion vi vidis.

## *Code review* {#kodrevizio nivelo=C2}

En *code review* (kontrolo de kodo fare de aliaj programistoj) programistoj komentas la ŝanĝojn de aliaj. La tono estas
rekta, sed ĝentila; multaj projektoj havas skribitajn regulojn pri ĝi. Tipaj formuloj:

| Celo | Formulo |
|------|---------|
| demando | *Is there a reason we're not using the existing helper here?* |
| propono | *Consider extracting this into a separate function.* / *What do you think about...?* |
| malgranda punkto | *nit: extra space* (*nit* = bagatelo, ne bloka) |
| bloka problemo | *This will break on empty input. Could you add a check?* |
| laŭdo | *Nice, this is much clearer.* |
| aprobo | *LGTM* (*looks good to me*) / *Approved with minor comments.* |

- *Could you add a test for the empty case?* — Ĉu vi povus aldoni teston por la malplena kazo?
- *I'd rather keep this in one place, so it doesn't drift out of sync.* — Mi preferus teni tion en unu loko, por ke ĝi ne malsinkroniĝu.
- *Good catch, fixed in the latest commit.* — Bone rimarkite, korektita en la lasta *commit*.

**Atentu.** Komentu la kodon, ne la personon: *This function is hard to follow* anstataŭ
✗ *You wrote this badly*. Demandoj (*Is there a reason...?*) estas pli ĝentilaj ol ordonoj
kaj ofte trovas bonan kialon, kiun vi ne vidis.

## La komputika artikolo {#artikolo nivelo=C2}

Komputikaj artikoloj (ofte en konferencoj, ne revuoj) havas siajn proprajn formulojn,
precipe en maŝinlernado kaj sistemoj:

- *We propose a novel method for...* — Ni proponas novan metodon por...
- *Our approach outperforms the state of the art by 4%.* — Nia aliro superas la plej bonan konatan rezulton je 4 %.
- *We compare against three strong baselines.* — Ni komparas kun tri fortaj bazaj metodoj.
- *An ablation study shows that both components are necessary.* — Studo, kiu forigas po unu parton (*ablation study*), montras, ke ambaŭ komponantoj estas necesaj.
- *Code and data are available at...* — La kodo kaj la datumoj estas haveblaj ĉe...

| Vorto | Senco |
|-------|-------|
| *the state of the art* | la plej bona konata metodo nun |
| *a baseline* | baza metodo por komparo |
| *a benchmark* | taksgarnituro: aro de testoj por komparo |
| *an ablation study* | studo, kiu forigas partojn unu post la alia |
| *to scale* | funkcii ankaŭ ĉe granda kvanto |
| *a trade-off* | kompromiso (rapido kontraŭ precizeco) |
| *reproducibility* | ripetebleco: ĉu aliaj povas ricevi la samajn rezultojn |

**Atentu.** *Novel* en artikolo signifas *nova, originala*, ne *romano*. Kaj *outperforms the
state of the art* estas forta aserto: recenzistoj kontrolos, ĉu la komparo estas justa.

## Paroli pri kodo {#paroli nivelo=C2}

Kiam vi parolas pri kodo laŭte (en kunveno, en video, en programado kune), vi bezonas la
nomojn de la signoj kaj kelkajn konvenciojn.

| Signo | Nomo |
|-------|------|
| *( )* | *parentheses*, BA ankaŭ *brackets* |
| *[ ]* | *square brackets* |
| *{ }* | *curly brackets*, *braces* |
| *< >* | *angle brackets* |
| */* | *slash*, *forward slash* |
| *\\* | *backslash* |
| *_* | *underscore* |
| *-* | *hyphen*, *dash*, *minus* |
| *#* | *hash* (BA), *pound sign* aŭ *number sign* (UA) |
| *@* | *at* |
| *&* | *ampersand*, *and* |
| *\|* | *pipe* |
| *~* | *tilde* |
| *;* | *semicolon* |

Mallongigoj: iuj legiĝas litero post litero (*URL* /juː ɑːr el/, *API*, *CPU*), aliaj kiel vorto
(*GUI* /ˈɡuːi/, *JSON* /ˈdʒeɪsən/, *SQL* /es kjuː el/ aŭ /ˈsiːkwəl/). *char* (signo) estas
/tʃɑː/ aŭ /keə/; ambaŭ estas oftaj.

- *Put the key in square brackets, then add a semicolon.* — Metu la ŝlosilon inter kvadrataj krampoj, poste aldonu punktokomon.

## Sonoj {#sonoj nivelo=C2}

*Router* sonas malsame en Britio kaj Usono (vidu la B2-fakon [Reta laboro](14-fako-reta-laboro.md)).
Ankaŭ *cache* kaj *suite* ofte estas prononcataj erare de lernantoj:

- *cache* /kæʃ/, kiel *cash*, ne ✗ /kætʃ/ aŭ /ˈkaʃe/
- *suite* /swiːt/, kiel *sweet*, ne ✗ /suːt/
- *queue* /kjuː/, kiel la litero *Q*
- *Linux* /ˈlɪnəks/ en ambaŭ landoj
- *daemon* /ˈdiːmən/

<$prononcoj vorto="cache" regionoj="ba ua" ipa="ba=kæʃ; ua=kæʃ" noto="Sama en ambaŭ: kiel cash."/>

## Vortoj {#vortoj nivelo=C2}

- *a bug* — cimo, programeraro
- *a bug report*, *an issue* — raporto pri cimo
- *steps to reproduce* — paŝoj por reprodukti
- *expected behaviour* — atendita konduto
- *actual behaviour* — reala konduto
- *a regression* — nova cimo en funkcio, kiu antaŭe funkciis
- *a duplicate* — duoblaĵo
- *a commit* — registrita aro de ŝanĝoj en la historio de la kodo
- *a pull request*, *a merge request* — peto, ke oni kunigu viajn ŝanĝojn en la ĉefan kodon
- *code review* — kontrolo de kodo fare de aliaj programistoj
- *a nit* — bagatela komento
- *to refactor* — restrukturi (kodon)
- *deprecated* — malrekomendata (malaperonta)
- *to return* — liveri (rezulton)
- *a dependency* — alia programo aŭ biblioteko, de kiu via kodo dependas
- *backwards compatible* — kongrua kun la antaŭaj versioj
- *the state of the art* — la plej bona konata metodo nun
- *a baseline* — baza metodo por komparo
- *a benchmark* — taksgarnituro (aro de testoj por komparo)
- *an ablation study* — studo, kiu forigas po unu parton por vidi ĝian efikon
- *to scale* — funkcii bone ankaŭ ĉe multe pli granda kvanto
- *reproducibility* — ripetebleco (ĉu aliaj ricevas la samajn rezultojn)
- *a maintainer* — prizorganto (de projekto)
- *a release* — eldono

## Sceno: prizorgantoj en Koĉabambo {#sceno nivelo=C2}

Valeria Quispe, programistino en Koĉabambo, estas unu el la prizorgantoj de libera
programo por lernejaj registroj. Ŝi parolas per video kun nova kontribuanto, Arash el
Ŝirazo, pri lia unua *pull request*.

<div lang="en" class="legajxo">

**Valeria:** Thanks for the pull request, Arash. The fix for the CSV export looks right. I left a few comments.

**Arash:** I saw them. The one about the empty case, you're right, it crashes. I'll add a check and a test.

**Valeria:** Great. The other comments are just nits. You don't have to change the variable names if you don't want to.

**Arash:** No, I'll change them. *tmp2* isn't very clear. There's one comment I didn't understand, though. You wrote *this will drift*.

**Valeria:** Ah. You copied the list of column names into the export function. There's already the same list in the import function. If someone adds a column later, they'll change one list and forget the other, and the two will drift out of sync.

**Arash:** So I should use the same list in both places.

**Valeria:** Exactly. There's a constant in *columns.py*. Import that, and then there's only one place to change.

**Arash:** Makes sense. Should I also update the documentation?

**Valeria:** Yes, please: one line in the changelog under *Fixed*. Then I'll approve it, and it'll go into the next release.

**Arash:** Thank you. Is it all right if I pick up another issue afterwards?

**Valeria:** Of course. The ones labelled *good first issue* are a good place to start.

</div>

- *I left a few comments.* — Mi lasis kelkajn komentojn.
- *The other comments are just nits.* — La aliaj komentoj estas nur bagateloj.
- *The two will drift out of sync.* — La du iom post iom malsinkroniĝos.
- *Is it all right if I pick up another issue afterwards?* — Ĉu estas en ordo, se mi poste prenos alian taskon?
