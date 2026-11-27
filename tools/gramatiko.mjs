// Shared parser for the grammar files in gramatiko/ (format: docs/CONVENTIONS.md).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const GRAMATIKO = path.join(ROOT, "gramatiko");
// kurso/: the rest of the course in the same format (vocabulary, readings,
// sector tracks). Its topics carry "sekcio" (the hub tiddler they are tagged
// with) instead of being grammar. File names are unique across both folders,
// so a link like (13-perfekto.md#x) works from either.
export const KURSO = path.join(ROOT, "kurso");
export const DIRS = [GRAMATIKO, KURSO];
export const LEVELS = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];
export const CONTRAST_TAG = "Kontrasto kun Esperanto";

// topicFiles lists gramatiko/NN-slug.md in reading order.
export function topicFiles(dir = GRAMATIKO) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /^\d\d-[a-z0-9-]+\.md$/.test(f))
    .sort();
}

function parseFrontMatter(src, file) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error(`${file}: no front matter`);
  const fm = {};
  for (const line of m[1].split("\n")) {
    if (!line.trim()) continue;
    const kv = line.match(/^([a-z]+):\s*(.*)$/);
    if (!kv) throw new Error(`${file}: bad front matter line: ${line}`);
    let v = kv[2].trim();
    if (v.startsWith("[")) {
      v = v
        .replace(/^\[|\]$/g, "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    fm[kv[1]] = v;
  }
  return { fm, body: src.slice(m[0].length) };
}

// parseHeadingAttrs reads "Text {#id nivelo=A2 kontrasto}".
function parseHeading(line, file) {
  const m = line.match(/^##\s+(.*?)\s*\{([^}]*)\}\s*$/);
  if (!m) throw new Error(`${file}: sub-point heading without {#id nivelo=..}: ${line}`);
  const attrs = { text: m[1].trim(), id: "", nivelo: "", kontrasto: false };
  for (const part of m[2].trim().split(/\s+/)) {
    if (part.startsWith("#")) attrs.id = part.slice(1);
    else if (part.startsWith("nivelo=")) attrs.nivelo = part.slice(7);
    else if (part === "kontrasto") attrs.kontrasto = true;
    else throw new Error(`${file}: unknown heading attribute ${part}`);
  }
  return attrs;
}

// parseTopic splits one file into the topic and its sub-points.
export function parseTopic(file, dir = GRAMATIKO) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  const { fm, body } = parseFrontMatter(src, file);
  const lines = body.split("\n");
  let caption = "";
  const intro = [];
  const points = [];
  let cur = null;
  let fence = false;
  lines.forEach((line, i) => {
    if (/^```/.test(line)) fence = !fence;
    if (!fence && /^# /.test(line) && !caption) {
      caption = line.slice(2).trim();
      return;
    }
    if (!fence && /^## /.test(line)) {
      const h = parseHeading(line, file);
      cur = { ...h, line: i + 1, lines: [] };
      points.push(cur);
      return;
    }
    (cur ? cur.lines : intro).push(line);
  });
  const trim = (ls) => ls.join("\n").replace(/^\n+|\n+$/g, "");
  return {
    file,
    dir,
    source: `${path.basename(dir)}/${file}`,
    section: fm.sekcio || "Gramatiko",
    slug: fm.slug,
    title: fm.titolo,
    caption,
    levels: fm.niveloj || "",
    tags: Array.isArray(fm.etikedoj) ? fm.etikedoj : fm.etikedoj ? [fm.etikedoj] : [],
    aliases: Array.isArray(fm.aliasoj) ? fm.aliasoj : fm.aliasoj ? [fm.aliasoj] : [],
    intro: trim(intro),
    points: points.map((p) => ({
      id: p.id,
      heading: p.text,
      level: p.nivelo,
      contrast: p.kontrasto,
      line: p.line,
      title: `${fm.titolo} - ${p.text.replace(/[*_`]/g, "")}`,
      text: trim(p.lines),
    })),
  };
}

export function allTopics(dir = GRAMATIKO) {
  return topicFiles(dir).map((f) => parseTopic(f, dir));
}

// courseTopics: the grammar, then kurso/.
export function courseTopics() {
  return DIRS.flatMap((d) => allTopics(d));
}

// summary returns the first sentence of a text, without Markdown markup.
export function summary(text) {
  const para = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !/^[|#>-]/.test(p) && !/^```/.test(p));
  if (!para) return "";
  const plain = para
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ");
  const m = plain.match(/^(.*?[.!?:])(\s|$)/);
  return (m ? m[1] : plain).slice(0, 300);
}
