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

\*/
(function () {
  "use strict";

  var WINDOW = 3, MIX = 3, AHEAD = 20 * 60000, ROLLOVER_H = 4;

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

  // What is due among the known cards (ids in `ids`): learning cards (state 1
  // or 3) and review cards due before the day ends.
  function due(state, ids, now) {
    var end = dayEnd(now), learn = [], rev = [];
    Object.keys(state.c).forEach(function (id) {
      if (ids && !ids[id]) return;
      var c = state.c[id];
      if (c.t === 2) { if (c.due < end) rev.push(id); } else if (c.due < end) learn.push(id);
    });
    var by = function (a, b) { return state.c[a].due - state.c[b].due || (a < b ? -1 : 1); };
    learn.sort(by);
    rev.sort(by);
    return { learn: learn, rev: rev };
  }
  // The next card of a session: "learn:id", "rev:id", "new" or "" (done).
  // `sinceNew` counts the cards shown since the last new one.
  function next(state, ids, now, canNew, sinceNew, skipId) {
    var d = due(state, ids, now);
    var notSkip = function (id) { return id !== skipId; };
    var ready = d.learn.filter(function (id) { return state.c[id].due <= now && notSkip(id); });
    if (ready.length) return "learn:" + ready[0];
    var rev = d.rev.filter(notSkip);
    if (canNew && (!rev.length || sinceNew >= MIX)) return "new";
    if (rev.length) return "rev:" + rev[0];
    var ahead = d.learn.filter(function (id) { return state.c[id].due <= now + AHEAD && notSkip(id); });
    if (ahead.length) return "learn:" + ahead[0];
    if (skipId && state.c[skipId] && state.c[skipId].due <= now + AHEAD) return (state.c[skipId].t === 2 ? "rev:" : "learn:") + skipId;
    return "";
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
  exports.next = next;
  exports.merge = merge;
  exports.wait = wait;
})();
