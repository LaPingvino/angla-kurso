// kursvortoj: which Esperanto words in the grammar does esperanto-kurso.net
// not teach? The reader is assumed to have done that course first, so every
// word it lacks is a candidate for PREREQS.md.
//
//   node tools/kursvortoj.mjs --konstrui [path/to/esperanto-kurso-gae/seed]
//       reads the course's seed (vocabulary cards and every reading text) and
//       writes data/kurso-radikoj.json (the roots the course shows);
//       and data/kurso-radikoj-a1.json (only the items rated below 1200, i.e.
//       what the course shows by the end of its A1, plus the items tagged as
//       basics, whose seed rating is a default);
//   node tools/kursvortoj.mjs [--gis A1] [gramatiko/NN-x.md | kurso/NN-x.md ...]
//       lists the Esperanto words of the grammar and of kurso/ (explanations and
//       translations; not the English in italics) whose roots are not in it;
//       with --gis A1, the A0 sub-points only (and the Esperanto of the exercise
//       sets tagged A0), against the A1 roots: the A0 reader has done just the
//       first levels of the course.
import fs from "node:fs";
import path from "node:path";
import { ROOT, GRAMATIKO, KURSO, topicFiles } from "./gramatiko.mjs";

const ROOTS_FILE = path.join(ROOT, "data", "kurso-radikoj.json");
const ROOTS_A1_FILE = path.join(ROOT, "data", "kurso-radikoj-a1.json");
// esperanto-kurso.net's scale: A0 below 1000, A1 1000–1199.
const A1_TOP = 1200;
const BASICS = /^(baza|komencanto|a0|a1)$/i;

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
  const all = new Set();
  const a1 = new Set();
  for (const f of fs.readdirSync(seedDir).filter((f) => f.endsWith(".json"))) {
    for (const item of JSON.parse(fs.readFileSync(path.join(seedDir, f), "utf8"))) {
      const c = item.Content || item.content || {};
      const rating = Number(item.Rating ?? item.rating ?? 0);
      const early = rating < A1_TOP || (item.Tags || item.tags || []).some((t) => BASICS.test(t));
      const texts = [c.word, c.text, c.question, c.answer, c.title, ...(c.options || [])];
      for (const t of texts) {
        if (typeof t !== "string") continue;
        for (const w of tokens(cxToHat(t))) {
          for (const r of [w, stripEnding(w)]) {
            all.add(r);
            if (early) a1.add(r);
          }
        }
      }
    }
  }
  const write = (file, set) => {
    const list = [...set].filter((r) => r.length > 1).sort();
    fs.writeFileSync(file, JSON.stringify(list) + "\n");
    return list.length;
  };
  console.log(`kursvortoj: ${write(ROOTS_FILE, all)} formoj kaj radikoj el ${seedDir}; ${write(ROOTS_A1_FILE, a1)} ĝis A1`);
}

// a0Only keeps the intro (when the whole topic is A0) and the nivelo=A0
// sub-points of a topic file; other lines become empty, so line numbers stay.
function a0Only(src) {
  const whole = /^niveloj:\s*A0-A0\s*$/m.test(src);
  let keep = whole;
  return src
    .split("\n")
    .map((line) => {
      const h = line.match(/^## .*\{#[^}]*nivelo=(A[0-2]|B[12]|C[12])/);
      if (h) keep = h[1] === "A0";
      return keep ? line : "";
    })
    .join("\n");
}

// setText: the Esperanto of an exercise set (.tid): description, prompts,
// translations, explanations.
function setText(src) {
  const out = [];
  const d = src.match(/^angla-priskribo: (.*)$/m);
  if (d) out.push(d[1]);
  for (const m of src.matchAll(/ (demando|traduko|klarigo)="([^"]*)"/g)) out.push(m[2]);
  return out.join("\n");
}

const SETS = path.join(ROOT, "wiki", "tiddlers", "ekzercoj");
const a0Sets = () =>
  fs.readdirSync(SETS)
    .filter((f) => f.endsWith(".tid") && /^tags:.*\bA0\b/m.test(fs.readFileSync(path.join(SETS, f), "utf8")))
    .map((f) => path.join(SETS, f));

function report(files, a1 = false) {
  const known = makeKnown(new Set(JSON.parse(fs.readFileSync(a1 ? ROOTS_A1_FILE : ROOTS_FILE, "utf8"))));
  const unknown = new Map();
  for (const file of files) {
    const inDir = (d) => path.join(d, path.basename(file));
    const p = path.isAbsolute(file) ? file : fs.existsSync(file) ? file : fs.existsSync(inDir(GRAMATIKO)) ? inDir(GRAMATIKO) : inDir(KURSO);
    let src = fs.readFileSync(p, "utf8");
    const text = p.endsWith(".tid") ? setText(src) : esperantoText(a1 ? a0Only(src) : src);
    text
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
  const a1 = args[0] === "--gis" && /^a1$/i.test(args[1] || "");
  if (args[0] === "--gis" && !a1) throw new Error("kursvortoj: --gis knows only A1");
  const files = a1 ? args.slice(2) : args;
  const topics = [...topicFiles(), ...topicFiles(KURSO).map((f) => path.join(KURSO, f))];
  report(files.length ? files : a1 ? [...topics, ...a0Sets()] : topics, a1);
}
