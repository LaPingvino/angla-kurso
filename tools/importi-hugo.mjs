// importi-hugo: one-off import of the 2019–2021 Hugo version of angla.org
// (~/Projects/angla.org, content/) into wiki/tiddlers/hugo-2019/, as Markdown
// tiddlers. Joop's own writing (the welcome, the blog, two lessons). Hugo
// shortcodes become plain Markdown: youtube → a link, forvo → a 🔊 link to
// Forvo, vortlisto → a code block. The old URLs are redirected to these
// tiddlers by wiki/files/_redirects.
//
// Usage: node tools/importi-hugo.mjs [path/to/angla.org]
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./gramatiko.mjs";

const src = process.argv[2] || path.join(ROOT, "..", "angla.org");
const OUT = path.join(ROOT, "wiki", "tiddlers", "hugo-2019");

// Hugo file → tiddler title, tags, old URL path.
const PAGES = [
  ["content/_index.md", "Bonvenon al angla.org (2019)", "Blogo", "/"],
  ["content/blogo/bonvenon.md", "Blogo - Bonvenon", "Blogo", "/blogo/bonvenon/"],
  ["content/blogo/kiel-lerni-lingvon.md", "Blogo - Kiel Lerni Lingvon", "Blogo", "/blogo/kiel-lerni-lingvon/"],
  ["content/kurso/saluti.md", "Saluti", "Kursoj", "/kurso/saluti/"],
  ["content/kurso/alfabeto-kaj-prononco.md", "Alfabeto kaj Prononco", "Kursoj", "/kurso/alfabeto-kaj-prononco/"],
];

function convert(body) {
  return body
    .replace(/\{\{<\s*youtube\s+(\S+)\s*>\}\}/g, "[Video ĉe YouTube](https://www.youtube.com/watch?v=$1)")
    .replace(/\{\{<\s*forvo\s+(\w+)\s+"?([^">]+?)"?\s*>\}\}/g, (m, kind, w) => `[🔊](https://forvo.com/${kind}/${w}/#en)`)
    .replace(/\{\{<\s*vortlisto\s*>\}\}\n?([\s\S]*?)\{\{<\s*\/vortlisto\s*>\}\}/g, "**Vortlisto** (kopiebla al lernilo de vortoj):\n\n```\n$1```");
}

function tw(date) {
  const d = new Date(date);
  return d.toISOString().replace(/[-:T]/g, "").replace(/\..*/, "") + "000";
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const redirects = [];
for (const [file, title, tags, url] of PAGES) {
  const raw = fs.readFileSync(path.join(src, file), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const date = (m[1].match(/^date:\s*"?([^"\n]+)"?/m) || [])[1];
  const fields = [`title: ${title}`, `tags: ${tags}`, "type: text/x-markdown", "angla-fonto: angla.org (Hugo, 2019–2021)"];
  if (date) fields.push(`created: ${tw(date)}`, `modified: ${tw(date)}`);
  fs.writeFileSync(
    path.join(OUT, title.replace(/[^\p{L}\p{N}-]+/gu, "_") + ".tid"),
    `${fields.join("\n")}\n\n${convert(m[2]).trim()}\n`,
  );
  if (url !== "/") redirects.push(`${url} /#${encodeURIComponent(title)} 301`);
}
// Section pages and feeds of the Hugo site.
// The forum post announced forum.angla.org, which no longer exists: left out.
redirects.push("/blogo/forumo/ /#Blogo 301", "/blogo/ /#Blogo 301", "/kurso/ /#Kursoj 301", "/kontribui/ /#Pri%20Angla.org 301", "/etikedoj/* / 301");
const files = path.join(ROOT, "wiki", "files");
fs.mkdirSync(files, { recursive: true });
fs.writeFileSync(
  path.join(files, "_redirects"),
  "# Cloudflare Pages redirects: the 2019–2021 Hugo URLs of angla.org.\n# The TiddlyWiki #Title permalinks need none: the titles are kept.\n" +
    redirects.join("\n") +
    "\n",
);
console.log(`importi-hugo: ${PAGES.length} tiddlers, ${redirects.length} alidirektoj`);
