// md2tid: converts gramatiko/*.md and kurso/*.md into tiddlers under wiki/tiddlers/generated/
// and writes the machine-readable index data/indekso.json.
//
// One topic file  -> one topic tiddler (its introduction) tagged Gramatiko
// (kurso/: tagged with its "sekcio", e.g. Vortaro, Legado, Fakoj),
// each "##" sub-point -> its own tiddler, tagged with its topic, its level
// (A0..C2) and, for contrast points, "Kontrasto kun Esperanto".
// Old angla.org titles listed under "aliasoj" become small tiddlers that show
// the new one, so old #Title permalinks keep working.
import fs from "node:fs";
import path from "node:path";
import { ROOT, courseTopics, summary, CONTRAST_TAG } from "./gramatiko.mjs";

const OUT = path.join(ROOT, "wiki", "tiddlers", "generated");

function tagList(tags) {
  return tags.map((t) => (/\s/.test(t) ? `[[${t}]]` : t)).join(" ");
}

function safeName(title) {
  return title.replace(/[^\p{L}\p{N}-]+/gu, "_").slice(0, 120);
}

// plain drops Markdown emphasis, for captions shown in lists and links.
const plain = (s) => s.replace(/[*_`]/g, "");

function tid(fields, text) {
  const head = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  return `${head}\n\n${text}\n`;
}

// checkCollisions fails when a hand-written tiddler has the title of a
// generated one: the old superseded tiddler should be removed instead.
function checkCollisions() {
  const generated = new Set(
    fs.readdirSync(OUT).map((f) => fs.readFileSync(path.join(OUT, f), "utf8").match(/^title: (.*)$/m)[1]),
  );
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) return p === OUT ? [] : walk(p);
      return e.name.endsWith(".tid") ? [p] : [];
    });
  for (const f of walk(path.join(ROOT, "wiki", "tiddlers"))) {
    const m = fs.readFileSync(f, "utf8").match(/^title: (.*)$/m);
    if (m && generated.has(m[1])) {
      throw new Error(`${path.relative(ROOT, f)}: "${m[1]}" is generated from gramatiko/; remove the old tiddler`);
    }
  }
}

// examples turns runs of example lines ("- *English.* — Esperanto" and
// "- ✗ *wrong* → ✓ *right* — Esperanto") into the design's example list:
// <ul class="examples"> with the English and its translation on two lines and
// mistakes marked. Runs with anything unusual stay plain Markdown.
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (t) =>
  esc(t)
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/\*([^*]+)\*/g, '<span lang="en">$1</span>');
function splitExample(line) {
  const body = line.replace(/^- /, "");
  let inItalic = false;
  for (let i = 0; i < body.length; i++) {
    if (body[i] === "*") inItalic = !inItalic;
    else if (!inItalic && body.startsWith(" — ", i)) return [body.slice(0, i), body.slice(i + 3)];
  }
  return null;
}
function exampleItem(line) {
  if (/\{\{|<<|\[\[|\]\(|`/.test(line)) return null;
  const parts = splitExample(line);
  if (!parts) return null;
  const [left, tr] = parts;
  if (left.startsWith("✗")) {
    const k = left.indexOf(" → ✓");
    if (k < 0) return null;
    return `<li class="mistake"><span class="src"><span class="x">${inline(left.slice(0, k))}</span> → <span class="ok">${inline(left.slice(k + 3))}</span></span><span class="tr">${inline(tr)}</span></li>`;
  }
  return `<li><span class="src">${inline(left)}</span><span class="tr">${inline(tr)}</span></li>`;
}
function examples(text) {
  const lines = text.split("\n");
  const out = [];
  let i = 0;
  let fence = false;
  while (i < lines.length) {
    if (/^```/.test(lines[i])) fence = !fence;
    const isEx = (l) => /^- (✗ )?\*[^*]+\*/.test(l) && splitExample(l);
    if (!fence && isEx(lines[i])) {
      let j = i;
      while (j < lines.length && isEx(lines[j])) j++;
      const items = lines.slice(i, j).map(exampleItem);
      if (items.every(Boolean)) {
        out.push("", '<ul class="examples">', ...items, "</ul>", "");
      } else {
        out.push(...lines.slice(i, j));
      }
      i = j;
      continue;
    }
    out.push(lines[i]);
    i++;
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}

export function build() {
  const topics = courseTopics();
  const grammar = topics.filter((t) => t.section === "Gramatiko");
  // file -> topic, file#id -> sub-point title, for link rewriting.
  const byFile = new Map(topics.map((t) => [t.file, t]));
  const rewrite = (text, from) =>
    text.replace(/\]\(((\d\d-[a-z0-9-]+\.md)?(#[a-z0-9-]+)?)\)/g, (all, target, file, hash) => {
      if (!file && !hash) return all;
      const t = file ? byFile.get(file) : from;
      if (!t) {
        // Not written yet: point at the index; "npm run kontroli" reports it.
        console.warn(`md2tid: ${from.file}: link to missing ${file}`);
        return "](#Gramatiko)";
      }
      let title = t.title;
      if (hash) {
        const p = t.points.find((p) => p.id === hash.slice(1));
        if (p) title = p.title;
        else console.warn(`md2tid: ${from.file}: link to missing point ${target}`);
      }
      return `](#${encodeURIComponent(title)})`;
    });

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const index = [];
  for (const t of topics) {
    const write = (title, fields, text) =>
      fs.writeFileSync(path.join(OUT, safeName(title) + ".tid"), tid({ title, ...fields }, text));
    write(
      t.title,
      {
        caption: plain(t.caption),
        tags: tagList([t.section, ...t.tags]),
        list: tagList(t.points.map((p) => p.title)),
        "angla-temo": t.slug,
        "angla-niveloj": t.levels,
        "angla-fonto": t.source,
        type: "text/x-markdown",
      },
      examples(rewrite(t.intro, t)),
    );
    for (const p of t.points) {
      const tags = [t.title, p.level];
      if (p.contrast) tags.push(CONTRAST_TAG);
      write(
        p.title,
        {
          caption: plain(p.heading),
          tags: tagList(tags),
          "angla-temo": t.slug,
          "angla-punkto": p.id,
          "angla-nivelo": p.level,
          "angla-fonto": t.source,
          type: "text/x-markdown",
        },
        examples(rewrite(p.text, t)),
      );
      index.push({
        id: `${t.slug}/${p.id}`,
        temo: t.slug,
        tiddler: p.title,
        titolo: plain(p.heading),
        nivelo: p.level,
        kontrasto: p.contrast,
        resumo: summary(p.text),
      });
    }
    for (const alias of t.aliases) {
      write(
        alias,
        { tags: "", "angla-alias-de": t.title, type: "text/vnd.tiddlywiki" },
        `//Ĉi tiu paĝo nun estas parto de [[${t.title}]].//\n\n<$transclude tiddler="${t.title}" mode="block"/>`,
      );
    }
  }
  // Old angla.org titles whose pages were dropped (wiki/aliasoj.json): each
  // shows its replacement, so old #Title links keep working.
  const aliases = JSON.parse(fs.readFileSync(path.join(ROOT, "wiki", "aliasoj.json"), "utf8"));
  for (const [alias, target] of Object.entries(aliases)) {
    fs.writeFileSync(
      path.join(OUT, safeName(alias) + ".tid"),
      tid(
        { title: alias, "angla-alias-de": target, type: "text/vnd.tiddlywiki" },
        `//Ĉi tiu paĝo nun estas [[${target}]].//\n\n<$transclude tiddler="${target}" mode="block"/>`,
      ),
    );
  }
  // The front index: the old angla.org "Gramatiko" tiddler, now generated.
  fs.writeFileSync(
    path.join(OUT, "Gramatiko.tid"),
    tid(
      {
        title: "Gramatiko",
        caption: "Gramatiko",
        tags: "Enhavtabelo Kursoj",
        list: tagList(grammar.map((t) => t.title)),
        type: "text/vnd.tiddlywiki",
      },
      [
        "La tuta angla gramatiko, klarigita en Esperanto. Ĉiu temo havas subpunktojn kun sia nivelo (KER); vidu ankaŭ [[Niveloj]] kaj [[Kontrasto kun Esperanto]].",
        "",
        '<table class="ak-tabelo">',
        "<tr><th>Temo</th><th>Niveloj</th><th>Punktoj</th></tr>",
        '<$list filter="[tag[Gramatiko]]">',
        '<tr><td><$link><$transclude field="caption"/></$link></td><td>{{!!angla-niveloj}}</td><td><$count filter="[list<currentTiddler>]"/></td></tr>',
        "</$list>",
        "</table>",
      ].join("\n"),
    ),
  );
  checkCollisions();
  const topicIndex = topics.map((t) => ({
    temo: t.slug,
    tiddler: t.title,
    titolo: plain(t.caption),
    niveloj: t.levels,
    dosiero: t.source,
    punktoj: t.points.map((p) => `${t.slug}/${p.id}`),
  }));
  fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
  fs.writeFileSync(
    path.join(ROOT, "data", "indekso.json"),
    JSON.stringify({ temoj: topicIndex, punktoj: index }, null, 1) + "\n",
  );
  return { topics: topics.length, points: index.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = build();
  console.log(`md2tid: ${r.topics} temoj, ${r.points} punktoj`);
}
