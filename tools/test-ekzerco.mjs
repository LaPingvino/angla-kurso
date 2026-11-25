// test-ekzerco: the answer rules of the <$ekzerco> widget, run without a browser.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { ROOT } from "./gramatiko.mjs";

const src = fs.readFileSync(path.join(ROOT, "wiki", "plugins", "angla-kurso", "ekzerco.js"), "utf8");
const exports = {};
vm.runInNewContext(src, {
  exports,
  require: () => ({ widget: function Widget() {} }),
  $tw: {},
});
// Arrays from the vm context are another realm's; compare through JSON.
const plain = (f) => (...a) => JSON.parse(JSON.stringify(f(...a)));
const { normalize, matches } = exports._test;
const parseAnswers = plain(exports._test.parseAnswers);
const seededShuffle = plain(exports._test.seededShuffle);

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

console.log(`test-ekzerco: ${n} testoj bone`);
