// pwa: puts the service worker, the manifest and the icons beside the built
// wiki (wiki/output). sw.js gets the wiki's hash as its version, so every new
// build is a new worker, which drops the old build's cache.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./gramatiko.mjs";

export const FILES = ["sw.js", "manifest.webmanifest", "ikono-192.png", "ikono-512.png", "ikono-maskable-192.png", "ikono-maskable-512.png", "apple-touch-icon.png"];
const files = path.join(ROOT, "wiki", "files");
const out = path.join(ROOT, "wiki", "output");

if (import.meta.url === `file://${process.argv[1]}`) {
  const wiki = fs.readFileSync(path.join(out, "index.html"));
  const version = crypto.createHash("sha256").update(wiki).digest("hex").slice(0, 12);
  for (const f of FILES) {
    if (f === "sw.js") {
      const src = fs.readFileSync(path.join(files, f), "utf8");
      if (!src.includes('"__VERSION__"')) throw new Error("sw.js: no __VERSION__");
      fs.writeFileSync(path.join(out, f), src.replace('"__VERSION__"', JSON.stringify(version)));
    } else {
      fs.copyFileSync(path.join(files, f), path.join(out, f));
    }
  }
  console.log(`pwa: sw.js ${version}, ${FILES.length - 1} dosieroj`);
}
