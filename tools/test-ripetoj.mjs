// test-ripetoj: the repetition logic (ripetoj.js) without a browser: the
// cards the real vocabulary pages give, the order of new cards, what is due,
// and merging a backup.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { ROOT } from "./gramatiko.mjs";

const plug = (f) => {
  const ex = {};
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "wiki", "plugins", "angla-kurso", f), "utf8"), { exports: ex });
  return ex;
};
const R = plug("ripetoj.js");
const F = plug("fsrs.js");
const J = (x) => JSON.parse(JSON.stringify(x));

let n = 0;
const t = (name, fn) => {
  fn();
  n++;
};
const GEN = path.join(ROOT, "wiki", "tiddlers", "generated");
const tid = (name) => fs.readFileSync(path.join(GEN, name), "utf8");

t("vocab: words, not example sentences or ✗/✓ pairs", () => {
  const v = J(R.vocab(tid("Vortoj_B2_-_Laboro_kaj_kariero.tid")));
  const en = v.map((x) => x.en);
  assert.ok(en.includes("apply for a job"));
  assert.ok(en.includes("a CV (BA), a résumé (UA)"));
  assert.ok(!en.some((x) => /[.?!]$/.test(x)), "no sentences");
  assert.ok(!en.some((x) => /[✗✓]/.test(x)), "no ✗/✓");
  const fire = v.find((x) => x.en === "fire, dismiss");
  assert.equal(fire.eo, "maldungi (fire estas neformala)");
  assert.equal(fire.prompt, "maldungi", "the note with the English answer is not in the prompt");
  assert.deepEqual(fire.words, ["fire", "dismiss"]);
});
t("vocab: every real word list gives cards, with no sentence among them", () => {
  let words = 0;
  for (const f of fs.readdirSync(GEN)) {
    const text = fs.readFileSync(path.join(GEN, f), "utf8");
    for (const x of J(R.vocab(text))) {
      words++;
      assert.ok(x.en && x.eo && x.prompt, f);
      assert.ok(!x.words.some((w) => /[.?!]$/.test(w)), `${f}: ${x.en}`);
    }
  }
  assert.ok(words > 300, `${words} words`);
});
t("vocabCards: both ways, ids by page and word, not by position", () => {
  const c = J(R.vocabCards("fako-sano/vortoj", J(R.vocab(tid("Fako_-_Sano_-_Vortoj.tid")))));
  assert.equal(c[0].id, "v>fako-sano/vortoj/patient");
  assert.equal(c[1].id, "v<fako-sano/vortoj/patient");
  assert.equal(c[0].sib, c[1].sib);
  assert.equal(new Set(c.map((x) => x.id)).size, c.length);
});

// Three chains of five, ratings rising along each chain.
const chains = ["a", "b", "c"].map((p, j) => [0, 1, 2, 3, 4].map((i) => ({ id: p + i, r: 1000 + 300 * j + 10 * i })));
t("chain: a card opens once one of the two before it is seen", () => {
  const seen = (s) => (id) => s.includes(id);
  const a = chains[0];
  assert.ok(R.open(a, 0, seen([])));
  assert.ok(!R.open(a, 1, seen([])));
  assert.ok(R.open(a, 1, seen(["a0"])) && R.open(a, 2, seen(["a0"])));
  assert.ok(!R.open(a, 3, seen(["a0"])));
  assert.ok(R.open(a, 3, seen(["a0", "a2"])) && R.open(a, 4, seen(["a0", "a2"])));
});
t("window: the three open cards nearest the rating", () => {
  const none = () => false;
  assert.deepEqual(J(R.window(chains, none, 1000)).map((x) => x.id), ["a0", "b0", "c0"]);
  const s = (id) => ["a0", "b0"].includes(id);
  assert.deepEqual(J(R.window(chains, s, 1300)).map((x) => x.id), ["b1", "b2", "a2"]);
  assert.deepEqual(J(R.window(chains, s, 1300, (c) => c.id === "b1")).map((x) => x.id), ["b2", "a2", "a1"]);
});
t("pickNew: a semi-shuffle, every pick from the window", () => {
  const seen = new Set();
  const order = [];
  for (let i = 0; i < 15; i++) {
    const w = J(R.window(chains, (id) => seen.has(id), 1000)).map((x) => x.id);
    const c = R.pickNew(chains, (id) => seen.has(id), 1000, "2026-11-27:" + i);
    assert.ok(w.includes(c.id));
    seen.add(c.id);
    order.push(c.id);
  }
  assert.equal(seen.size, 15);
  assert.equal(R.pickNew(chains, (id) => seen.has(id), 1000, "x"), null);
  const strict = chains.flat().map((x) => x.id);
  assert.notDeepEqual(order, strict, "not the authored order");
});
t("days roll over at 04:00 local time", () => {
  const d = new Date(2026, 10, 27, 3, 0).getTime();
  assert.equal(R.dayKey(d), "2026-11-26");
  assert.equal(R.dayKey(new Date(2026, 10, 27, 5, 0).getTime()), "2026-11-27");
  assert.equal(R.dayEnd(d), new Date(2026, 10, 27, 4, 0).getTime());
});
t("new cards per day: a limit, counted per day, extra on request", () => {
  const now = new Date(2026, 10, 27, 12).getTime();
  const s = J(R.clean(null));
  assert.equal(R.newLeft(s, now, 10), 10);
  for (let i = 0; i < 4; i++) R.countNew(s, now);
  assert.equal(R.newLeft(s, now, 10), 6);
  R.moreNew(s, now, 5);
  assert.equal(R.newLeft(s, now, 10), 11);
  assert.equal(R.newLeft(s, now + F.DAY, 10), 10, "a new day");
});
t("due: learning cards once their step has passed, reviews before the day ends", () => {
  const now = new Date(2026, 10, 27, 12).getTime();
  const s = { c: {}, k: { day: "", n: 0, extra: 0 } };
  s.c.l1 = F.review(null, F.AGAIN, now - 120000);  // learning, due a minute ago
  s.c.l2 = F.review(null, F.HARD, now);            // learning, due in 5 min: not yet
  s.c.r1 = { ...F.review(null, F.EASY, now - 30 * F.DAY), due: now + 3600000 };  // review, due later today
  s.c.r2 = { ...F.review(null, F.EASY, now), due: now + 2 * F.DAY };            // review, not today
  const d = J(R.due(s, { l1: 1, l2: 1, r1: 1, r2: 1 }, now));
  assert.deepEqual(d.learn, ["l1"]);
  assert.deepEqual(d.rev, ["r1"]);
});
t("grade: a new card answered right graduates at once; FSRS otherwise", () => {
  const now = new Date(2026, 10, 27, 12).getTime();
  assert.equal(R.grade(F, null, F.GOOD, now).t, F.REVIEW);
  assert.ok(R.grade(F, null, F.GOOD, now).due - now >= F.DAY);
  assert.equal(R.grade(F, null, F.AGAIN, now).t, F.LEARNING);
  assert.equal(R.grade(F, null, F.HARD, now).t, F.LEARNING);
  const a = F.review(null, F.AGAIN, now);
  assert.deepEqual(J(R.grade(F, a, F.GOOD, now + 60000)), J(F.review(a, F.GOOD, now + 60000)));
});
{
  const now = new Date(2026, 10, 27, 12).getTime();
  const deck = (k) => {
    const chains = [], ids = {};
    for (let i = 0; i < k; i++) { chains.push([{ id: "c" + i, r: 900 + i, sib: "w" + (i >> 1) }]); ids["c" + i] = true; }
    return { chains, ids };
  };
  const withDue = (d, k) => {
    const s = R.clean(null);
    for (let i = 0; i < k; i++) {
      s.c["r" + i] = R.grade(F, null, F.GOOD, now - 30 * F.DAY);
      d.chains.push([{ id: "r" + i, r: 900 }]);
      d.ids["r" + i] = true;
    }
    return s;
  };
  const run = (s, state, g) => {
    let n = 0;
    for (let e = R.current(s); e; e = R.current(s)) {
      if (e.n && !state.c[e.id]) R.countNew(state, now);
      state.c[e.id] = R.grade(F, state.c[e.id] || null, g, now + n * 60000);
      assert.ok(R.answer(s, e.id, g));
      assert.ok(++n < 1000, "the session does not end");
    }
    return n;
  };
  t("session: what is due, then today's new cards, at most CAP; a new card every third", () => {
    const d = deck(30), st = withDue(d, 7);
    const s = R.plan(st, d.chains, d.ids, now, 10, 900);
    assert.equal(s.set.length, 17);
    assert.deepEqual(J(s.set.slice(0, 3).map((e) => !!e.n)), [false, false, true]);
    const d2 = deck(5), st2 = withDue(d2, 25);
    assert.equal(R.plan(st2, d2.chains, d2.ids, now, 10, 900).set.length, R.CAP);
  });
  t("session: all right ends after exactly the set and leaves nothing for today (no endless tail)", () => {
    const d = deck(40), st = withDue(d, 6);
    const s = R.plan(st, d.chains, d.ids, now, 10, 900);
    const size = s.set.length;
    assert.equal(run(s, st, F.GOOD), size);
    assert.ok(R.progress(s).finished);
    for (const later of [now + 20 * 60000, now + 3 * 3600000]) {
      assert.equal(R.plan(st, d.chains, d.ids, later, R.newLeft(st, later, 10), 900).set.length, 0);
    }
  });
  t("session: a wrong card comes back once, GAP later, counted in the set", () => {
    const d = deck(20);
    const s = R.plan(R.clean(null), d.chains, d.ids, now, 10, 900);
    const first = s.set[0].id;
    R.answer(s, first, F.AGAIN);
    assert.equal(s.set.length, 11);
    assert.equal(s.set[1 + R.GAP].id, first);
    const s2 = R.plan(R.clean(null), d.chains, d.ids, now, 10, 900);
    assert.equal(run(s2, R.clean(null), F.AGAIN), 20, "each card back once only");
    assert.equal(R.answer(s2, first, F.GOOD), null, "a finished set takes no more");
  });
  t("session: a word's other direction waits while other new cards are open", () => {
    const d = deck(8);
    const skip = (card, picked) => d.chains.some((ch) => ch[0].sib === card.sib && picked[ch[0].id]);
    const s = R.plan(R.clean(null), d.chains, d.ids, now, 4, 900, 20, skip);
    const sibs = s.set.map((e) => "w" + (+e.id.slice(1) >> 1));
    assert.equal(new Set(sibs).size, 4, `both directions of a word in one session: ${s.set.map((e) => e.id)}`);
  });
}
t("merge: per card the later review; bad cards dropped", () => {
  const a = { c: { x: { t: 2, s: 3, d: 5, due: 10, l: 5 }, y: { t: 2, s: 3, d: 5, due: 10, l: 9 } }, k: { day: "2026-11-27", n: 2 } };
  const b = { c: { x: { t: 2, s: 4, d: 5, due: 20, l: 8 }, y: { t: 2, s: 1, d: 5, due: 30, l: 1 }, z: { t: 1, s: 1, d: 5, due: 1, l: 1 }, bad: { t: 9 } } };
  const m = J(R.merge(a, b));
  assert.equal(m.c.x.s, 4);
  assert.equal(m.c.y.s, 3);
  assert.ok(m.c.z && !m.c.bad);
  assert.equal(m.k.n, 2);
  assert.deepEqual(J(R.clean("rubaĵo")), { c: {}, k: { day: "", n: 0, extra: 0 } });
});
t("wait: short Esperanto labels", () => {
  assert.deepEqual([60000, 600000, 5 * 3600000, 2 * F.DAY, 90 * F.DAY, 800 * F.DAY].map(R.wait), ["1 min", "10 min", "5 h", "2 t", "3 mon", "2,2 j"]);
});

console.log(`test-ripetoj: ${n} testoj bone`);
