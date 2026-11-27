// test-takso: the learner's rating (takso.js), run without a browser. The
// Glicko-2 values are what esperanto-kurso's internal/glicko/glicko.go gives.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { ROOT } from "./gramatiko.mjs";

const src = fs.readFileSync(path.join(ROOT, "wiki", "plugins", "angla-kurso", "takso.js"), "utf8");
const T = {};
vm.runInNewContext(src, { exports: T });

let n = 0;
const t = (name, fn) => {
  fn();
  n++;
};
const near = (got, want, tol, what) => assert.ok(Math.abs(got - want) <= tol, `${what}: ${got}, want ${want}`);
const same = (u, [r, rd, vol]) => {
  near(u.r, r, 1e-6, "rating");
  near(u.rd, rd, 1e-6, "deviation");
  near(u.vol, vol, 1e-9, "volatility");
};

t("Glicko-2: Glickman's worked example, as glicko.go", () => {
  const u = T.update(1500, 200, 0.06, [
    { r: 1400, rd: 30, s: 1 },
    { r: 1550, rd: 100, s: 0 },
    { r: 1700, rd: 300, s: 0 },
  ]);
  same(u, [1464.0506705393, 151.5165241239, 0.0599959843]);
});
t("Glicko-2: one answer each way, as glicko.go", () => {
  same(T.update(1500, 350, 0.06, [{ r: 1100, rd: 200, s: 1 }]), [1556.6416290063, 305.0943577095, 0.0599992868]);
  same(T.update(1500, 350, 0.06, [{ r: 1100, rd: 200, s: 0 }]), [1104.2533521032, 305.0943719323, 0.0600034447]);
  same(T.update(1200, 120, 0.06, [{ r: 1700, rd: 200, s: 1 }]), [1263.1973732121, 118.9458181328, 0.060007034]);
  same(T.update(1800, 60, 0.07, [{ r: 900, rd: 200, s: 0 }]), [1782.0309637836, 61.1870974932, 0.0700146907]);
});
t("Glicko-2: no answers only widens the deviation", () => {
  same(T.update(1500, 200, 0.06, []), [1500, 200.2714166988, 0.06]);
});
t("level: esperanto-kurso's bands (RatingToCEFR)", () => {
  const cases = [[0, "A0"], [999.9, "A0"], [1000, "A1"], [1199.9, "A1"], [1200, "A2"], [1400, "B1"], [1599.9, "B1"],
    [1600, "B2"], [1800, "C1"], [1999.9, "C1"], [2000, "C2"], [3000, "C2"]];
  for (const [r, l] of cases) assert.equal(T.level(r), l, `level(${r})`);
  for (const l of T.LEVELS) assert.equal(T.level(T.levelRating(l)), l);
  assert.equal(T.levelRating("B1"), 1500);
  assert.equal(T.levelRating("C2"), 2100);
  assert.equal(T.levelRating("X1"), null);
});
t("difficulty: spread by set and place, always inside its own level", () => {
  assert.equal(T.difficulty("B1", 0, 1, 0, 1), 1500);
  assert.equal(T.difficulty("B1", 0, 3, 0, 5), 1500 - 50 - 40);
  assert.equal(T.difficulty("B1", 2, 3, 4, 5), 1500 + 50 + 40);
  assert.equal(T.difficulty("B1", 1, 3, 2, 5), 1500);
  assert.ok(T.difficulty("A2", 0, 2, 1, 3) < T.difficulty("A2", 0, 2, 2, 3));
  assert.ok(T.difficulty("A2", 0, 2, 0, 3) < T.difficulty("A2", 1, 2, 0, 3));
  assert.equal(T.difficulty("Z9", 0, 1, 0, 1), null);
  for (const l of T.LEVELS) for (const [i, k] of [[0, 9], [8, 9]]) for (const [j, m] of [[0, 20], [19, 20]]) {
    assert.equal(T.level(T.difficulty(l, i, k, j, m)), l, `${l} ${i}/${k} ${j}/${m}`);
  }
  assert.equal(T.setDifficulty("A1", 0, 5), 1050);
});
t("itemIds: the <$ekzerco> ids of a set, in order", () => {
  assert.deepEqual([...T.itemIds(`<$ekzerco id="a-1" speco="x"/>\n<$ekzerco speco="y" id='a-2'/>`)], ["a-1", "a-2"]);
  assert.equal(T.itemIds("").length, 0);
});
t("answer: starts at A0 900 ± 350, moves with each answer, keeps a short history", () => {
  let s = T.answer(null, 900, true);
  assert.equal(s.n, 1);
  assert.ok(s.r > 900 && s.rd < 350);
  for (let i = 0; i < 30; i++) s = T.answer(s, 1100, true);
  assert.equal(s.n, 31);
  assert.equal(s.hist.length, 10);
  assert.ok(T.placed(s));
  assert.equal(T.trend(s), "supren");
  for (let i = 0; i < 20; i++) s = T.answer(s, 1000, false);
  assert.equal(T.trend(s), "malsupren");
});
t("placed: not before the deviation is under 250, as esperanto-kurso", () => {
  assert.ok(!T.placed(null));
  assert.ok(!T.placed({ r: 1500, rd: 250, vol: 0.06 }));
  assert.ok(T.placed({ r: 1500, rd: 249, vol: 0.06 }));
});
t("clean: bad stored data gives the start", () => {
  for (const bad of [null, {}, { r: "x", rd: 100, vol: 0.06 }, { r: 1000, rd: -1, vol: 0.06 }, { r: Infinity, rd: 100, vol: 0.06 }]) {
    const c = T.clean(bad);
    assert.deepEqual([c.r, c.rd, c.vol, c.n], [900, 350, 0.06, 0]);
  }
  assert.deepEqual([...T.clean({ r: 1200, rd: 90, vol: 0.06, n: 4, hist: [1, "z", 3] }).hist], [1, 3]);
});

console.log(`test-takso: ${n} testoj bone`);
