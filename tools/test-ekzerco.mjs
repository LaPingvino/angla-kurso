// test-ekzerco: the answer rules of the <$ekzerco> widget, run without a browser.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { ROOT } from "./gramatiko.mjs";

const src = fs.readFileSync(path.join(ROOT, "wiki", "plugins", "angla-kurso", "reguloj.js"), "utf8");
const exports = {};
vm.runInNewContext(src, { exports });
// Arrays from the vm context are another realm's; compare through JSON.
const plain = (f) => (...a) => JSON.parse(JSON.stringify(f(...a)));
const { normalize, matches } = exports;
const parseAnswers = plain(exports.parseAnswers);
const seededShuffle = plain(exports.seededShuffle);
const fixedShuffle = plain(exports.fixedShuffle);

let n = 0;
const t = (name, fn) => {
  fn();
  n++;
};

t("normalize trims, folds case and spaces, drops final punctuation", () => {
  assert.equal(normalize("  She  WAS happy. "), "she was happy");
  assert.equal(normalize("Have you eaten yet?"), "have you eaten yet");
});
t("typographic apostrophes count as plain ones", () => {
  assert.equal(normalize("doesn’t"), "doesn't");
  assert.ok(matches("I’ve finished", ["I've finished"]));
});
t("parseAnswers: gaps by |, alternatives by ' / '", () => {
  assert.deepEqual(parseAnswers("has lived / 's lived | for"), [["has lived", "'s lived"], ["for"]]);
  assert.deepEqual(parseAnswers("an"), [["an"]]);
});
t("matches accepts any alternative, not near misses", () => {
  const acc = parseAnswers("doesn't like / does not like")[0];
  assert.ok(matches("does not like", acc));
  assert.ok(matches("Doesn't like", acc));
  assert.ok(!matches("don't like", acc));
  assert.ok(!matches("", acc));
});
t("seededShuffle is stable and never returns the answer order", () => {
  const w = ["Does", "your", "sister", "live", "in", "Paris?"];
  const a = seededShuffle(w, "prez-05");
  assert.deepEqual(a, seededShuffle(w, "prez-05"));
  assert.notDeepEqual(a, w);
  assert.deepEqual([...a].sort(), [...w].sort());
});

t("fixedShuffle: stable, fair over many seeds", () => {
  assert.deepEqual(fixedShuffle([0, 1, 2], "fh-03"), fixedShuffle([0, 1, 2], "fh-03"));
  for (const k of [2, 3, 4]) {
    const pos = Array(k).fill(0);
    const N = 6000;
    for (let i = 0; i < N; i++) pos[fixedShuffle([...Array(k).keys()], "x-" + i).indexOf(0)]++;
    for (const c of pos) assert.ok(Math.abs(c - N / k) < N / k * 0.1, `${k} kaheloj: ${pos}`);
  }
});
t("the choice tiles of the real sets: the answer is not stuck in one place", () => {
  const dir = path.join(ROOT, "wiki", "tiddlers", "ekzercoj");
  const by = {};
  for (const f of fs.readdirSync(dir)) {
    for (const m of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/<\$ekzerco\b([^>]*?)\/>/g)) {
      const id = m[1].match(/\bid="([^"]+)"/)?.[1], op = m[1].match(/\bopcioj="([^"]*)"/);
      if (!id || !op) continue;
      const k = op[1].split("|").filter((x) => x.trim()).length;
      const g = +(m[1].match(/\bgusta="(\d+)"/)?.[1] || 0);
      (by[k] ??= Array(k).fill(0))[fixedShuffle([...Array(k).keys()], id).indexOf(g)]++;
    }
  }
  for (const [k, pos] of Object.entries(by)) {
    const n = pos.reduce((a, b) => a + b, 0);
    if (n >= 20) for (const c of pos) assert.ok(c / n < 1.6 / k, `${k} kaheloj: ${pos}`);
  }
});

console.log(`test-ekzerco: ${n} testoj bone`);
