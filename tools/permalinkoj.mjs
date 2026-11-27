// permalinkoj: every non-system title of the old angla.org wiki must exist in
// the built wiki, so old #Title links keep working; and no two generated
// tiddlers may share a file name.
import fs from "node:fs";
import path from "node:path";
import { ROOT, courseTopics } from "./gramatiko.mjs";

const store = (file) => {
  const html = fs.readFileSync(file, "utf8");
  const out = [];
  for (const m of html.matchAll(/<script class="tiddlywiki-tiddler-store" type="application\/json">([\s\S]*?)<\/script>/g)) {
    out.push(...JSON.parse(m[1]));
  }
  return out;
};
const old = store(process.argv[2] || path.join(ROOT, "..", "anglaorg-tiddlywiki", "index.html"));
const built = new Set(store(path.join(ROOT, "wiki", "output", "index.html")).map((t) => t.title));
const skip = new Set(["tiddlers.zip", "Export tiddlers as Zip file"]);
const missing = old.map((t) => t.title).filter((t) => !t.startsWith("$:/") && !skip.has(t) && !built.has(t));

const topics = courseTopics();
const aliases = JSON.parse(fs.readFileSync(path.join(ROOT, "wiki", "aliasoj.json"), "utf8"));
const expected = topics.reduce((n, t) => n + 1 + t.points.length + t.aliases.length, 1) + Object.keys(aliases).length;
const badTargets = Object.entries(aliases).filter(([, to]) => !built.has(to));
for (const [from, to] of badTargets) console.log(`  alias ${from} → ${to}: celo mankas`);
const generated = fs.readdirSync(path.join(ROOT, "wiki", "tiddlers", "generated")).length;

console.log(`permalinkoj: ${old.length} malnovaj tiddler-oj, ${missing.length} mankas`);
for (const t of missing) console.log("  mankas:", t);
console.log(`generitaj dosieroj: ${generated}, atenditaj ${expected}`);
if (missing.length || badTargets.length || generated !== expected) process.exit(1);
