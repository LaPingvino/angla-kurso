// publiki: puts the built site into ../anglaorg-tiddlywiki (the repo Cloudflare
// serves angla.org from) and commits it there on the branch "angla-kurso".
// Nothing is pushed: merging into main and pushing is Joop's step.
//
//   npm run build && node tools/publiki.mjs
// Before a build, bring edits saved in the browser back with tools/el-retejo.mjs.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./gramatiko.mjs";
import { FILES as PWA } from "./pwa.mjs";

const site = path.join(ROOT, "..", "anglaorg-tiddlywiki");
const git = (...a) => execFileSync("git", ["-C", site, ...a], { encoding: "utf8" }).trim();
const branch = "angla-kurso";

if (git("status", "--porcelain")) throw new Error(`${site}: has uncommitted changes; not touching it`);
const before = git("branch", "--show-current");
const branches = git("branch", "--list", branch);
git("checkout", "-q", ...(branches ? [branch] : ["-b", branch]));
const files = ["index.html", "_redirects", ...PWA];
for (const f of files) {
  fs.copyFileSync(path.join(ROOT, "wiki", "output", f), path.join(site, f));
}
git("add", ...files);
if (!git("status", "--porcelain")) {
  console.log("publiki: nenio nova");
} else {
  const head = execFileSync("git", ["-C", ROOT, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
  git("commit", "-q", "-m", `angla.org from angla-kurso ${head}\n\nBuilt from the angla-kurso repo (~/Projects/angla-kurso) at ${head}.\nNot pushed; merge into main and push to publish.`);
  console.log(`publiki: ${git("log", "--oneline", "-1")} (branĉo ${branch}, ne puŝita)`);
}
// Leave the site repo on the branch it was on.
git("checkout", "-q", before);
