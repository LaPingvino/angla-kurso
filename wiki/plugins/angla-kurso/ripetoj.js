/*\
title: $:/plugins/angla-kurso/ekzercoj/ripetoj.js
type: application/javascript
module-type: library

Spaced repetition (ripetoj) without the wiki: the cards a page's text gives,
which new card comes next, what is due, and merging two saved states. Pure
functions only (tested by tools/test-ripetoj.mjs); the scheduling itself is
FSRS (fsrs.js), storage and the wiki side are in ripetoj-starto.js.

Cards
  vocabulary  every word of a vocabulary list (the converted
              <li><span class="src">…</span><span class="tr">…</span></li>),
              both ways: "v>" English → Esperanto, "v<" Esperanto → English.
              Example sentences (English ending in . ? !) and ✗/✓ pairs are
              not words and give no card.
  exercises   every <$ekzerco> item, "e:" + its id.

New cards: at most a daily number; in each page or set the authored order is
a weak chain (a card is open once one of the two before it has been seen); of
the open cards the three nearest the learner's rating make the window, and
one of them is taken by a seed, so the order is shuffled a little.

Sessions: a fixed set chosen when the session begins (plan), at most CAP
cards; it ends when the set is done (answer, progress), a wrong card back
once inside it. A new card answered right graduates at once (grade). The
same on esperanto-kurso.net (static/ripetoj.js).

\*/
(function () {
  "use strict";

  var WINDOW = 3, MIX = 3, CAP = 20, GAP = 3, ROLLOVER_H = 4;

  function decode(s) {
    return String(s).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  }
  function strip(html) { return decode(String(html).replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim(); }
  function key(s) { return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim(); }

  // The words of a vocabulary page: [{en, eo, prompt, words}] in order.
  //   en      the English side (all of it: "laboratory (lab)")
  //   eo      the Esperanto side, with its notes
  //   prompt  the Esperanto without notes in brackets, for Esperanto → English
  //   words   the English words in it, for finding a pronunciation
  function vocab(text) {
    var out = [], seen = {}, m;
    var re = /<li><span class="src">([\s\S]*?)<\/span><span class="tr">([\s\S]*?)<\/span><\/li>/g;
    while ((m = re.exec(text || ""))) {
      var src = m[1], tr = m[2];
      if (/[✗✓→]/.test(src)) continue;
      var words = [], w, wre = /<span lang="en">([\s\S]*?)<\/span>/g;
      while ((w = wre.exec(src))) words.push(strip(w[1]));
      if (!words.length || words.some(function (x) { return /[.?!]$/.test(x); })) continue;
      var en = strip(src), eo = strip(tr);
      if (!en || !eo || seen[key(en)]) continue;
      seen[key(en)] = true;
      var prompt = eo.replace(/\s*\([^)]*\)/g, "").replace(/\s+([,;])/g, "$1").trim() || eo;
      out.push({ en: en, eo: eo, prompt: prompt, words: words });
    }
    return out;
  }
  // The cards of one vocabulary page, both ways, word by word.
  function vocabCards(page, entries) {
    var out = [];
    entries.forEach(function (x) {
      var k = page + "/" + key(x.en);
      out.push({ id: "v>" + k, kind: "v", dir: ">", sib: k, x: x });
      out.push({ id: "v<" + k, kind: "v", dir: "<", sib: k, x: x });
    });
    return out;
  }

  // A card in a chain is open when it is the first, or one of the two before it was seen.
  function open(chain, i, seen) {
    return i === 0 || seen(chain[i - 1].id) || (i >= 2 && seen(chain[i - 2].id));
  }
  function hash(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  // The open, unseen cards nearest the rating (at most WINDOW), nearest first.
  function window_(chains, seen, rating, skip) {
    var c = [], order = 0;
    chains.forEach(function (chain) {
      chain.forEach(function (card, i) {
        var o = order++;
        if (seen(card.id) || (skip && skip(card)) || !open(chain, i, seen)) return;
        c.push({ card: card, o: o, d: card.r === null || card.r === undefined ? Infinity : Math.abs(card.r - rating) });
      });
    });
    c.sort(function (a, b) { return a.d - b.d || a.o - b.o; });
    return c.slice(0, WINDOW).map(function (x) { return x.card; });
  }
  function pickNew(chains, seen, rating, seed, skip) {
    var w = window_(chains, seen, rating, skip);
    return w.length ? w[hash(seed) % w.length] : null;
  }

  // Days roll over at 04:00 local time, as in Anki.
  function dayStart(now) {
    var d = new Date(now - ROLLOVER_H * 3600000);
    d.setHours(ROLLOVER_H, 0, 0, 0);
    return d.getTime();
  }
  function dayEnd(now) {
    var d = new Date(dayStart(now));
    d.setDate(d.getDate() + 1);
    d.setHours(ROLLOVER_H, 0, 0, 0);
    return d.getTime();
  }
  function dayKey(now) {
    var d = new Date(dayStart(now));
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  // A stored state, checked: { c: {id: card}, k: {day, n} } (n new cards begun that day).
  function clean(s) {
    var out = { c: {}, k: { day: "", n: 0, extra: 0 } };
    if (!s || typeof s !== "object") return out;
    var c = s.c && typeof s.c === "object" ? s.c : {};
    Object.keys(c).forEach(function (id) {
      var x = c[id];
      if (x && isFinite(x.due) && isFinite(x.s) && x.s > 0 && isFinite(x.d) && (x.t === 1 || x.t === 2 || x.t === 3)) out.c[id] = x;
    });
    if (s.k && typeof s.k.day === "string") out.k = { day: s.k.day, n: Math.max(0, parseInt(s.k.n, 10) || 0), extra: Math.max(0, parseInt(s.k.extra, 10) || 0) };
    return out;
  }
  // How many new cards may still begin today.
  function newLeft(state, now, limit) {
    var k = state.k.day === dayKey(now) ? state.k : { n: 0, extra: 0 };
    return Math.max(0, limit + k.extra - k.n);
  }
  function countNew(state, now) {
    var today = dayKey(now);
    if (state.k.day !== today) state.k = { day: today, n: 0, extra: 0 };
    state.k.n += 1;
  }
  function moreNew(state, now, n) {
    var today = dayKey(now);
    if (state.k.day !== today) state.k = { day: today, n: 0, extra: 0 };
    state.k.extra += n;
  }

  // What is due now among the known cards (ids in `ids`): learning cards
  // (state 1 or 3) whose step has passed, and review cards due before the
  // day ends. A learning card still waiting on its step is not due yet.
  function due(state, ids, now) {
    var end = dayEnd(now), learn = [], rev = [];
    Object.keys(state.c).forEach(function (id) {
      if (ids && !ids[id]) return;
      var c = state.c[id];
      if (c.t === 2) { if (c.due < end) rev.push(id); } else if (c.due <= now) learn.push(id);
    });
    var by = function (a, b) { return state.c[a].due - state.c[b].due || (a < b ? -1 : 1); };
    learn.sort(by);
    rev.sort(by);
    return { learn: learn, rev: rev };
  }

  // One answer through FSRS (F, fsrs.js; o its options). A new card
  // answered right (Good or Easy) graduates straight to review, skipping the
  // learning steps' repeat 10 min on; every other answer is plain FSRS.
  function grade(F, old, g, now, o) {
    var opts = {};
    for (var k in o || {}) opts[k] = o[k];
    if (!old && g >= F.GOOD) opts.learning = [];
    return F.review(old, g, now, opts);
  }

  // ---- the session: a fixed set, chosen when it begins
  //
  // { set: [{id, n}], i, re }: the cards in order (n: a new one), how many
  // are done, the ids already brought back. A card answered wrong comes back
  // once, GAP cards later, and counts in the set; the session ends when the
  // set is done. Nothing joins it on the way: no look-ahead, no tail.

  // The set for a session begun now: what is due (learning first, then
  // reviews, by due time), then up to newLeft new cards, at most cap in all;
  // every MIX-th card is a new one while both last. skip(card, picked)
  // passes a new card over when another is open (a word's other direction).
  function plan(state, chains, ids, now, newLeft, rating, cap, skip) {
    cap = cap || CAP;
    var d = due(state, ids, now);
    var old = d.learn.concat(d.rev).slice(0, cap);
    var picked = {}, fresh = [];
    var seen = function (id) { return !!state.c[id] || !!picked[id]; };
    var hold = skip ? function (card) { return skip(card, picked); } : null;
    var seed = dayKey(now) + ":" + (state.k.day === dayKey(now) ? state.k.n : 0);
    var want = Math.min(Math.max(0, newLeft), cap - old.length);
    while (fresh.length < want) {
      var sd = seed + ":" + fresh.length;
      var c = (hold && pickNew(chains, seen, rating, sd, hold)) || pickNew(chains, seen, rating, sd);
      if (!c) break;
      picked[c.id] = true;
      fresh.push(c.id);
    }
    var set = [], i = 0, j = 0;
    while (i < old.length || j < fresh.length) {
      if (j < fresh.length && (i >= old.length || set.length % MIX === MIX - 1)) set.push({ id: fresh[j++], n: 1 });
      else set.push({ id: old[i++] });
    }
    return { set: set, i: 0, re: {} };
  }
  // The card to show now, or null when the set is done.
  function current(s) { return s && s.i < s.set.length ? s.set[s.i] : null; }
  // An answer to card `id` with grade g: when it is the current card, the
  // session moves on (a wrong first answer brings it back once) → the entry
  // answered; any other card → null.
  function answer(s, id, g) {
    var e = current(s);
    if (!e || e.id !== id) return null;
    s.i++;
    if (g === 1 && !s.re[id]) {
      s.re[id] = 1;
      s.set.splice(Math.min(s.i + GAP, s.set.length), 0, { id: id });
    }
    return e;
  }
  // Leaves out the current card (gone from the content) → the entry.
  function pass(s) { var e = current(s); if (e) s.i++; return e; }
  // {done, total, finished} for the bar.
  function progress(s) {
    if (!s) return { done: 0, total: 0, finished: false };
    return { done: s.i, total: s.set.length, finished: s.i >= s.set.length };
  }

  // Two saved states as one: per card the one reviewed last; the day count of `a`.
  function merge(a, b) {
    a = clean(a);
    b = clean(b);
    var out = { c: {}, k: a.k };
    Object.keys(a.c).forEach(function (id) { out.c[id] = a.c[id]; });
    Object.keys(b.c).forEach(function (id) {
      if (!out.c[id] || (b.c[id].l || 0) > (out.c[id].l || 0)) out.c[id] = b.c[id];
    });
    return out;
  }

  // A short Esperanto label for a wait in ms: "1 min", "10 min", "3 h", "4 t", "2 mon", "1,5 j".
  function wait(ms) {
    var m = ms / 60000;
    if (m < 60) return Math.max(1, Math.round(m)) + " min";
    var h = m / 60;
    if (h < 24) return Math.round(h) + " h";
    var d = h / 24;
    if (d < 30.5) return Math.round(d) + " t";
    if (d < 365) return Math.round(d / 30.4) + " mon";
    return String(Math.round(d / 36.5) / 10).replace(".", ",") + " j";
  }

  exports.WINDOW = WINDOW;
  exports.vocab = vocab;
  exports.vocabCards = vocabCards;
  exports.key = key;
  exports.open = open;
  exports.window = window_;
  exports.pickNew = pickNew;
  exports.hash = hash;
  exports.dayStart = dayStart;
  exports.dayEnd = dayEnd;
  exports.dayKey = dayKey;
  exports.clean = clean;
  exports.newLeft = newLeft;
  exports.countNew = countNew;
  exports.moreNew = moreNew;
  exports.due = due;
  exports.CAP = CAP;
  exports.GAP = GAP;
  exports.grade = grade;
  exports.plan = plan;
  exports.current = current;
  exports.answer = answer;
  exports.pass = pass;
  exports.progress = progress;
  exports.merge = merge;
  exports.wait = wait;
})();
