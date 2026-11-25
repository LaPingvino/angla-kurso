// importi-angla-org: one-off import of the old angla.org TiddlyWiki
// (github.com/LaPingvino/anglaorg-tiddlywiki, index.html) into
// wiki/tiddlers/angla-org/, keeping every title so #Title permalinks work.
//
// Left out on purpose:
//  - the old grammar tiddlers ("Gramatiko", "Gramatiko - ..."): the new grammar
//    replaces them, under the same titles or as aliases (front matter "aliasoj");
//  - the old exercises ("Ekzerco - ..."): rewritten for the <$ekzerco> widget in
//    wiki/tiddlers/ekzercoj/, same titles;
//  - the batch of 2025-09-13/14 (alphabet, vocabulary, expressions, resources,
//    placeholders): made by an earlier Claude and early attempts; Joop's
//    decision is to drop their content. Their titles live on as aliases
//    (wiki/aliasoj.json) to the new pages;
//  - tiddlers.zip (an export of the same wiki), its export button, the Tidme
//    plugins (third-party) and UI state.
//
// Usage: node tools/importi-angla-org.mjs [path/to/index.html]
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./gramatiko.mjs";

const src = process.argv[2] || path.join(ROOT, "..", "anglaorg-tiddlywiki", "index.html");
const OUT = path.join(ROOT, "wiki", "tiddlers", "angla-org");

const html = fs.readFileSync(src, "utf8");
const tiddlers = [];
for (const m of html.matchAll(
  /<script class="tiddlywiki-tiddler-store" type="application\/json">([\s\S]*?)<\/script>/g,
)) {
  tiddlers.push(...JSON.parse(m[1]));
}

const KEEP_SYSTEM = new Set([
  "$:/languages/eo",
  "$:/language",
  "$:/favicon.ico",
  "$:/palette",
  "$:/SiteTitle",
  "$:/SiteSubtitle",
  "$:/config/plugins/menubar/TableOfContents/Tag",
  "$:/plugins/tiddlywiki/menubar/items/contents",
  "$:/plugins/tiddlywiki/menubar/items/search",
  // The GitHub saver's settings, so the built file saves to the same repo
  // (the token stays in each browser, never in the file).
  "$:/GitHub/Repo",
  "$:/GitHub/Username",
  "$:/GitHub/Path",
  "$:/GitHub/Filename",
]);
// "Hazarda Hejmpaĝo": its lists had empty filters and showed nothing; an alias now.
const SKIP = new Set(["tiddlers.zip", "Export tiddlers as Zip file", "Gramatiko", "Gramatika Referenco", "Hazarda Hejmpaĝo"]);

function keep(t) {
  const title = t.title;
  if (title.startsWith("$:/")) return KEEP_SYSTEM.has(title);
  if (SKIP.has(title)) return false;
  if (title.startsWith("Gramatiko - ") || title.startsWith("Ekzerco - ")) return false;
  if (/^2025091[34]/.test(t.created || "")) return false;
  return true;
}

function fileName(title) {
  return title.replace(/^\$:\//, "_").replace(/[^\p{L}\p{N}-]+/gu, "_").slice(0, 120) + ".tid";
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
let n = 0;
for (const t of tiddlers.filter(keep)) {
  const { text = "", ...fields } = t;
  if (fields.tags) fields.tags = fields.tags.replace("[[Utilaj Rimedoj]]", "Rimedoj");
  delete fields.revision;
  delete fields.bag;
  const head = Object.entries(fields)
    .map(([k, v]) => `${k}: ${String(v).replace(/\n/g, " ")}`)
    .join("\n");
  fs.writeFileSync(path.join(OUT, fileName(t.title)), `${head}\n\n${text}`);
  n++;
}
// The table of contents lists the new pages instead of the dropped ones.
const toc = path.join(OUT, "Enhavtabelo.tid");
fs.writeFileSync(
  toc,
  fs
    .readFileSync(toc, "utf8")
    .replace(/^list: .*$/m, "list: Bonvenon Gramatiko Niveloj [[Kontrasto kun Esperanto]] Ekzercoj [[Mia progreso]] Vortaro Rimedoj Blogo Disvolvoplanoj [[Pri Angla.org]] [[What is this website?]]"),
);
// Links to dropped pages point at their replacements.
const vf = path.join(OUT, "Vortaroj_kaj_frazaroj.tid");
fs.writeFileSync(vf, fs.readFileSync(vf, "utf8").replace("[[Baza Vortaro por Tidme]]", "[[Vortaro]]"));
console.log(`importi-angla-org: ${n} tiddlers en ${path.relative(ROOT, OUT)}`);
