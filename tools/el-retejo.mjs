// el-retejo: brings edits made in the browser back into this repo.
//
// angla.org stays an editable TiddlyWiki: Joop turns on the tools (Ctrl+Alt+E
// or ?redakti), edits, and saves to GitHub (anglaorg-tiddlywiki/index.html).
// Before the next build from this repo, run
//   node tools/el-retejo.mjs [path/to/saved/index.html]
// It compares the saved file with wiki/output/index.html (build first) and
//   - rewrites the .tid file of every changed hand-written tiddler,
//   - writes new tiddlers to wiki/tiddlers/el-retejo/,
//   - lists changed grammar tiddlers (generated from gramatiko/*.md), whose
//     text must be carried into the Markdown by hand, and deleted tiddlers.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./gramatiko.mjs";

const saved = process.argv[2] || path.join(ROOT, "..", "anglaorg-tiddlywiki", "index.html");
const built = path.join(ROOT, "wiki", "output", "index.html");

function store(file) {
  const html = fs.readFileSync(file, "utf8");
  const map = new Map();
  for (const m of html.matchAll(/<script class="tiddlywiki-tiddler-store" type="application\/json">([\s\S]*?)<\/script>/g)) {
    for (const t of JSON.parse(m[1])) map.set(t.title, t);
  }
  return map;
}

const IGNORE = /^\$:\/(state|temp|StoryList|HistoryList|Import|plugins|themes|languages|core|boot|library|isEncrypted|status)/;
const same = (a, b) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) if (!["modified", "created", "revision", "bag"].includes(k) && (a[k] || "") !== (b[k] || "")) return false;
  return true;
};

// Where each hand-written tiddler lives.
const sources = new Map();
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "generated") walk(p);
    } else if (e.name.endsWith(".tid")) {
      const m = fs.readFileSync(p, "utf8").match(/^title: (.*)$/m);
      if (m) sources.set(m[1], p);
    }
  }
};
walk(path.join(ROOT, "wiki", "tiddlers"));

function toTid(t) {
  const { text = "", ...fields } = t;
  delete fields.revision;
  delete fields.bag;
  return Object.entries(fields).map(([k, v]) => `${k}: ${String(v).replace(/\n/g, " ")}`).join("\n") + `\n\n${text}`;
}

const a = store(saved);
const b = store(built);
const newDir = path.join(ROOT, "wiki", "tiddlers", "el-retejo");
const report = { rewritten: [], added: [], grammar: [], deleted: [] };
for (const [title, t] of a) {
  if (IGNORE.test(title)) continue;
  const old = b.get(title);
  if (old && same(t, old)) continue;
  if (old && old["angla-fonto"] && old["angla-fonto"].startsWith("gramatiko/")) {
    report.grammar.push(`${title}  (${old["angla-fonto"]}${old["angla-punkto"] ? "#" + old["angla-punkto"] : ""})`);
    continue;
  }
  if (old && old["angla-alias-de"]) {
    report.grammar.push(`${title}  (alias of ${old["angla-alias-de"]}: edit wiki/aliasoj.json or the target)`);
    continue;
  }
  if (sources.has(title)) {
    fs.writeFileSync(sources.get(title), toTid(t));
    report.rewritten.push(path.relative(ROOT, sources.get(title)));
  } else {
    fs.mkdirSync(newDir, { recursive: true });
    const f = path.join(newDir, title.replace(/^\$:\//, "_").replace(/[^\p{L}\p{N}-]+/gu, "_").slice(0, 120) + ".tid");
    fs.writeFileSync(f, toTid(t));
    report.added.push(path.relative(ROOT, f));
  }
}
for (const title of b.keys()) if (!IGNORE.test(title) && !a.has(title)) report.deleted.push(title);

const show = (label, list) => list.length && console.log(`${label} (${list.length}):\n  ${list.join("\n  ")}`);
show("Reskribitaj dosieroj", report.rewritten);
show("Novaj tiddler-oj", report.added);
show("Ŝanĝitaj gramatikaj tiddler-oj: portu la ŝanĝon en la Markdown-on", report.grammar);
show("Forigitaj en la retejo (forigu ankaŭ ĉi tie, se intence)", report.deleted);
if (!Object.values(report).some((l) => l.length)) console.log("el-retejo: neniu ŝanĝo");
