// kursvortoj: which Esperanto words in the grammar does esperanto-kurso.net
// not teach? The reader is assumed to have done that course first, so every
// word it lacks is a candidate for PREREQS.md.
//
//   node tools/kursvortoj.mjs --konstrui [path/to/esperanto-kurso-gae/seed]
//       reads the course's seed (vocabulary cards and every reading text) and
//       writes data/kurso-radikoj.json (the roots the course shows);
//   node tools/kursvortoj.mjs [gramatiko/NN-x.md | kurso/NN-x.md ...]
//       lists the Esperanto words of the grammar and of kurso/ (explanations and
//       translations; not the English in italics) whose roots are not in it.
import fs from "node:fs";
import path from "node:path";
import { ROOT, GRAMATIKO, KURSO, topicFiles } from "./gramatiko.mjs";

const ROOTS_FILE = path.join(ROOT, "data", "kurso-radikoj.json");

// Grammatical words and affixes: always known after any Esperanto course.
const SMALL = `la mi vi li ŝi ĝi ni ili oni si kaj aŭ sed ĉar ke se ĉu do ja ne jes nur
jam ankoraŭ ankaŭ eĉ tre tro pli plej ol kiel tiel kio tio io ĉio nenio kiu tiu iu ĉiu neniu
kie tie ie ĉie nenie kiam tiam iam ĉiam neniam kial tial ial ĉial nenial kia tia ia ĉia nenia
kiom tiom iom ĉiom neniom kies ties ies ĉies nenies al de da el en sur sub super por pro per
pri kun sen ĝis post antaŭ apud ĉe ĉirkaŭ inter kontraŭ laŭ malgraŭ preter tra trans dum je
krom anstataŭ ekster an nun hodiaŭ morgaŭ hieraŭ baldaŭ ankaŭ almenaŭ preskaŭ apenaŭ ambaŭ
kvazaŭ ĉi for mem plu ajn ju des unu du tri kvar kvin ses sep ok naŭ dek cent mil nu ho jen
kvankam dume tamen ĉiuj ĝin min vin lin ŝin nin ilin sin ĉiujn`.split(/\s+/);
const PREFIXES = ["mal", "ge", "re", "ek", "dis", "mis", "bo", "pra", "eks", "fi", "ne", "sen", "ĉef"];
const SUFFIXES = ["ul", "in", "et", "eg", "ej", "ist", "ism", "ar", "ad", "aĵ", "ec", "ebl", "ind", "ig", "iĝ",
  "an", "er", "estr", "id", "il", "um", "uj", "ing", "end", "ant", "int", "ont", "at", "it", "ot", "aĉ", "em",
  "obl", "on", "op", "ĉj", "nj", "ism"];

function stripEnding(w) {
  return w
    .replace(/(as|is|os|us|u|i)$/, "")
    .replace(/(o|a|e)(j)?(n)?$/, "");
}

function tokens(text) {
  return (text.toLowerCase().match(/[a-zĉĝĥĵŝŭ]+/g) || []).filter((w) => w.length > 1);
}

function cxToHat(s) {
  return s.replace(/([cghjsu])x/gi, (m, c) => ({ c: "ĉ", g: "ĝ", h: "ĥ", j: "ĵ", s: "ŝ", u: "ŭ" })[c.toLowerCase()]);
}

// known reports whether a word's root can be built from course roots and affixes.
function makeKnown(roots) {
  const small = new Set(SMALL);
  const memo = new Map();
  function rootOk(r, depth) {
    if (r.length < 2) return false;
    if (roots.has(r) || small.has(r)) return true;
    if (depth > 3) return false;
    const key = r + depth;
    if (memo.has(key)) return memo.get(key);
    let ok = false;
    for (const p of PREFIXES) if (!ok && r.startsWith(p) && r.length > p.length + 1) ok = rootOk(r.slice(p.length), depth + 1);
    for (const s of SUFFIXES) if (!ok && r.endsWith(s) && r.length > s.length + 1) ok = rootOk(r.slice(0, -s.length), depth + 1);
    // compounds: root + (o/a)? + root
    for (let i = 2; !ok && i <= r.length - 2; i++) {
      const a = r.slice(0, i), b = r.slice(i);
      if ((roots.has(a) || small.has(a)) && rootOk(b.replace(/^[oa](?=..)/, ""), depth + 1)) ok = true;
    }
    memo.set(key, ok);
    return ok;
  }
  return (w) => small.has(w) || roots.has(w) || rootOk(stripEnding(w), 0) || rootOk(w, 1);
}

// esperantoText keeps the Esperanto of a grammar file: drops front matter,
// italics (English), English blocks (<div lang="en">: readings, scenes),
// pronunciation widgets, code, IPA, link targets and tables' English columns.
function esperantoText(src) {
  return src
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<div lang="en"[^>]*>[\s\S]*?<\/div>/g, " ")
    .replace(/<\$prononcoj[^>]*>/g, " ")
    .replace(/\{#[^}]*\}/g, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/\*\*/g, "")
    .replace(/\*[^*\n]+\*/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/\/[^/\n]{1,40}\//g, " ")
    .replace(/\[[^\]\n]*ˈ[^\]\n]*\]/g, " ")
    .replace(/https?:\S+/g, " ");
}

function build(seedDir) {
  const roots = new Set();
  for (const f of fs.readdirSync(seedDir).filter((f) => f.endsWith(".json"))) {
    for (const item of JSON.parse(fs.readFileSync(path.join(seedDir, f), "utf8"))) {
      const c = item.Content || item.content || {};
      const texts = [c.word, c.text, c.question, c.answer, c.title, ...(c.options || [])];
      for (const t of texts) {
        if (typeof t !== "string") continue;
        for (const w of tokens(cxToHat(t))) {
          roots.add(w);
          roots.add(stripEnding(w));
        }
      }
    }
  }
  const list = [...roots].filter((r) => r.length > 1).sort();
  fs.writeFileSync(ROOTS_FILE, JSON.stringify(list) + "\n");
  console.log(`kursvortoj: ${list.length} formoj kaj radikoj el ${seedDir}`);
}

function report(files) {
  const known = makeKnown(new Set(JSON.parse(fs.readFileSync(ROOTS_FILE, "utf8"))));
  const unknown = new Map();
  for (const file of files) {
    const inDir = (d) => path.join(d, path.basename(file));
    const p = path.isAbsolute(file) ? file : fs.existsSync(inDir(GRAMATIKO)) ? inDir(GRAMATIKO) : inDir(KURSO);
    const src = fs.readFileSync(p, "utf8");
    esperantoText(src)
      .split("\n")
      .forEach((line, i) => {
        for (const w of tokens(line)) {
          if (known(w)) continue;
          const e = unknown.get(w) || { n: 0, where: new Set() };
          e.n++;
          e.where.add(`${path.basename(file)}:${i + 1}`);
          unknown.set(w, e);
        }
      });
  }
  for (const [w, e] of [...unknown].sort((a, b) => b[1].n - a[1].n)) {
    console.log(`${w}\t${e.n}\t${[...e.where].slice(0, 4).join(" ")}`);
  }
}

const args = process.argv.slice(2);
if (args[0] === "--konstrui") {
  build(args[1] || path.join(ROOT, "..", "esperanto-kurso-gae", "seed"));
} else {
  report(args.length ? args : [...topicFiles(), ...topicFiles(KURSO).map((f) => path.join(KURSO, f))]);
}
