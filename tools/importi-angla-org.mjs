// importi-angla-org: one-off import of the old angla.org TiddlyWiki
// (github.com/LaPingvino/anglaorg-tiddlywiki, index.html) into
// wiki/tiddlers/angla-org/, keeping every title so #Title permalinks work.
//
// Left out on purpose:
//  - the old grammar tiddlers ("Gramatiko", "Gramatiko - ..."): the new grammar
//    replaces them, under the same titles or as aliases (front matter "aliasoj");
//  - the old exercises ("Ekzerco - ..."): rewritten for the <$ekzerco> widget in
//    wiki/tiddlers/ekzercoj/, same titles;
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
]);
const SKIP = new Set(["tiddlers.zip", "Export tiddlers as Zip file", "Gramatiko", "Gramatika Referenco"]);

function keep(t) {
  const title = t.title;
  if (title.startsWith("$:/")) return KEEP_SYSTEM.has(title);
  if (SKIP.has(title)) return false;
  if (title.startsWith("Gramatiko - ") || title.startsWith("Ekzerco - ")) return false;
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
  delete fields.revision;
  delete fields.bag;
  const head = Object.entries(fields)
    .map(([k, v]) => `${k}: ${String(v).replace(/\n/g, " ")}`)
    .join("\n");
  fs.writeFileSync(path.join(OUT, fileName(t.title)), `${head}\n\n${text}`);
  n++;
}
// The old "Gramatika Referenco" placeholder now leads to the grammar itself.
fs.writeFileSync(
  path.join(OUT, "Gramatika_Referenco.tid"),
  "title: Gramatika Referenco\ntags: Enhavtabelo\n\n//La gramatika referenco nun estas la [[Gramatiko]].//\n\n<$transclude tiddler=\"Gramatiko\" mode=\"block\"/>\n",
);
console.log(`importi-angla-org: ${n + 1} tiddlers en ${path.relative(ROOT, OUT)}`);
