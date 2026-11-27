// kontroli: mechanical checks of the grammar (docs/CONVENTIONS.md).
//   - every topic file parses, has titolo/slug/niveloj and a "#" title;
//   - every sub-point has a unique id and a valid level;
//   - every example sentence in a list has a translation (" — ");
//   - every cross-reference points to an existing file and sub-point;
//   - gramatiko/README.md links every topic file;
//   - data/neregulaj-verboj.json: no duplicates, three forms each, and the
//     same verbs as the table in 22-neregulaj-verboj.md.
//   - the same for kurso/ (vocabulary, readings, sector tracks): each topic has
//     a "sekcio", and file names are unique across both folders;
// Exit status 1 when anything fails. Pass file names to check only those.
import fs from "node:fs";
import path from "node:path";
import { ROOT, GRAMATIKO, KURSO, DIRS, LEVELS, topicFiles, parseTopic } from "./gramatiko.mjs";

const errors = [];
const err = (msg) => errors.push(msg);

const only = process.argv.slice(2).map((f) => path.basename(f));
const files = topicFiles();
const topics = new Map();
for (const dir of DIRS) {
  for (const f of topicFiles(dir)) {
    if (topics.has(f)) err(`${f}: the same file name in gramatiko/ and kurso/`);
    try {
      topics.set(f, parseTopic(f, dir));
    } catch (e) {
      err(e.message);
    }
  }
}

for (const [f, t] of topics) {
  if (only.length && !only.includes(f)) continue;
  if (!t.title || !t.slug || !t.levels) err(`${f}: front matter needs titolo, slug, niveloj`);
  if (t.slug && !f.endsWith(`-${t.slug}.md`)) err(`${f}: slug ${t.slug} does not match the file name`);
  if (!t.caption) err(`${f}: no "# " title`);
  if (!t.points.length) err(`${f}: no sub-points`);
  if (t.dir === KURSO && t.section === "Gramatiko") err(`${f}: kurso/ topics need a sekcio (Vortaro, Legado, Fakoj)`);
  const ids = new Set();
  for (const p of t.points) {
    if (!/^[a-z0-9-]+$/.test(p.id)) err(`${f}:${p.line}: bad or missing id "${p.id}"`);
    if (ids.has(p.id)) err(`${f}:${p.line}: duplicate id ${p.id}`);
    ids.add(p.id);
    if (!LEVELS.includes(p.level)) err(`${f}:${p.line}: bad level "${p.level}"`);
  }
  const idx = t.points.map((p) => LEVELS.indexOf(p.level)).filter((i) => i >= 0);
  const range = idx.length ? `${LEVELS[Math.min(...idx)]}-${LEVELS[Math.max(...idx)]}` : "";
  if (range && t.levels !== range) err(`${f}: niveloj ${t.levels}, but the sub-points span ${range}`);
  const src = fs.readFileSync(path.join(t.dir, f), "utf8").split("\n");
  src.forEach((line, i) => {
    // An example: a list item whose first italic span is a sentence.
    if (/^\s*- (✗ )?\*[^*]+[.?!]\*/.test(line) && !/ — \S/.test(line)) {
      err(`${f}:${i + 1}: example without translation: ${line.trim().slice(0, 70)}`);
    }
    if (/^\s*- ✗/.test(line) && !/→ ✓/.test(line)) err(`${f}:${i + 1}: ✗ without → ✓`);
    for (const m of line.matchAll(/\]\(((\d\d-[a-z0-9-]+\.md)?(#[a-z0-9-]+)?)\)/g)) {
      const [, , file, hash] = m;
      if (!file && !hash) continue;
      const target = file ? topics.get(file) : t;
      if (!target) {
        err(`${f}:${i + 1}: link to missing file ${file}`);
        continue;
      }
      if (hash && !target.points.some((p) => p.id === hash.slice(1))) {
        err(`${f}:${i + 1}: link to missing point ${file || ""}${hash}`);
      }
    }
  });
}

// The front index lists every topic.
const readme = path.join(GRAMATIKO, "README.md");
if (!only.length) {
  if (!fs.existsSync(readme)) err("gramatiko/README.md missing");
  else {
    const r = fs.readFileSync(readme, "utf8");
    for (const f of files) if (!r.includes(`(${f})`)) err(`gramatiko/README.md does not link ${f}`);
  }
  const kr = path.join(KURSO, "README.md");
  const kfiles = topicFiles(KURSO);
  if (kfiles.length && !fs.existsSync(kr)) err("kurso/README.md missing");
  else if (kfiles.length) {
    const r = fs.readFileSync(kr, "utf8");
    for (const f of kfiles) if (!r.includes(`(${f})`)) err(`kurso/README.md does not link ${f}`);
  }
}

// Irregular verbs: the JSON list and the table in 22-neregulaj-verboj.md agree.
const verbsFile = path.join(ROOT, "data", "neregulaj-verboj.json");
const verbsMd = files.find((f) => f.endsWith("-neregulaj-verboj.md"));
if (fs.existsSync(verbsFile) && verbsMd && (!only.length || only.includes(verbsMd))) {
  const verbs = JSON.parse(fs.readFileSync(verbsFile, "utf8"));
  const seen = new Set();
  for (const v of verbs) {
    if (!v.infinitivo || !v.pasinteco || !v.participo || !v.signifo) err(`neregulaj-verboj.json: incomplete ${JSON.stringify(v)}`);
    if (seen.has(v.infinitivo)) err(`neregulaj-verboj.json: duplicate ${v.infinitivo}`);
    seen.add(v.infinitivo);
  }
  const md = fs.readFileSync(path.join(GRAMATIKO, verbsMd), "utf8");
  // Only the table whose header starts "| Infinitivo |".
  const tableStart = md.search(/^\| Infinitivo \|/m);
  const table = tableStart < 0 ? "" : md.slice(tableStart).split(/\n(?!\|)/)[0];
  const inTable = new Set(
    [...table.matchAll(/^\| \*([a-z][a-z ()/-]*)\* \|/gm)].map((m) => m[1].trim()),
  );
  for (const v of seen) if (!inTable.has(v)) err(`${verbsMd}: table lacks ${v} (in the JSON list)`);
  for (const v of inTable) if (!seen.has(v)) err(`${verbsMd}: table has ${v}, not in the JSON list`);
}

if (errors.length) {
  console.log(errors.join("\n"));
  console.log(`kontroli: ${errors.length} eraro(j)`);
  process.exit(1);
}
console.log(`kontroli: bone (${topics.size} temoj)`);
