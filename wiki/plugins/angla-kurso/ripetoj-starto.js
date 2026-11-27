/*\
title: $:/plugins/angla-kurso/ekzercoj/ripetoj-starto.js
type: application/javascript
module-type: startup

Spaced repetition in the browser (the pure parts are in ripetoj.js, the
scheduler in fsrs.js). The cards come from the content, built when first
needed and again after a page changes:

  exercises   every <$ekzerco> of every set tagged Ekzercoj, in [list[Ekzercoj]]
              order; its difficulty is the rating's (takso-starto.js)
  vocabulary  the word lists of every sub-point of a topic tagged Vortaro or
              whose slug has "vortoj" as a part (Vortoj B2, Vortoj C1, Fako -
              Akademiaj vortoj), and
              of every sub-point "Vortoj" of a sector track; difficulty by the
              sub-point's level, place and direction, as for exercises.
              A word that has a <$prononcoj vorto="…"> anywhere gets that widget.

The state lives in localStorage under "angla-kurso/ripetoj" (seen cards only);
$:/temp/angla-kurso/ripetoj (never saved) holds the counts for the pages:
  nun      what a session would show today (due + new still allowed)
  ripetoj  due cards, novaj  new cards still allowed today, konataj  cards seen
Deleting that tiddler (Mia progreso → Forigi) forgets the state.

An answer to an exercise, in its set or in a session, grades its card: a hit
is Good (Bone), a miss Again (Ankoraŭ ne).

\*/
(function () {
  "use strict";
  var F = require("$:/plugins/angla-kurso/ekzercoj/fsrs.js");
  var R = require("$:/plugins/angla-kurso/ekzercoj/ripetoj.js");
  var takso = require("$:/plugins/angla-kurso/ekzercoj/takso-starto.js");
  var T = require("$:/plugins/angla-kurso/ekzercoj/takso.js");
  var KEY = "angla-kurso/ripetoj", TAKSO_KEY = "angla-kurso/takso";
  var TEMP = "$:/temp/angla-kurso/ripetoj";
  var LIMIT = "$:/config/angla-kurso/ripetoj/novaj";
  var PROGRESO = "$:/state/angla-kurso/progreso/";
  var NEW_PER_DAY = 10;

  var state = R.clean(null), deck = null, timer = null;

  function storage() {
    try { return typeof window !== "undefined" ? window.localStorage : null; } catch (e) { return null; }
  }
  function load() {
    var ls = storage();
    if (!ls) return R.clean(null);
    try { var raw = ls.getItem(KEY); return R.clean(raw ? JSON.parse(raw) : null); } catch (e) { return R.clean(null); }
  }
  function store() {
    var ls = storage();
    if (!ls) return;
    try {
      if (Object.keys(state.c).length || state.k.n || state.k.extra) ls.setItem(KEY, JSON.stringify(state)); else ls.removeItem(KEY);
    } catch (e) { /* full or blocked: the session still holds it until reload */ }
  }
  function limit(wiki) {
    var n = parseInt(wiki.getTiddlerText(LIMIT, ""), 10);
    return n >= 0 ? n : NEW_PER_DAY;
  }

  // ---- the cards
  function attr(node, name) {
    var a = node.attributes && node.attributes[name];
    return a && a.type === "string" ? a.value : "";
  }
  function items(tree, out) {
    (tree || []).forEach(function (n) {
      if (n.type === "ekzerco" && attr(n, "id")) out.push(n);
      else if (n.children) items(n.children, out);
    });
    return out;
  }
  function pronunciations(wiki) {
    var map = {};
    wiki.each(function (t, title) {
      var text = t.fields.text;
      if (title.charAt(0) === "$" || !text || text.indexOf("<$prononcoj") < 0) return;
      var re = /<\$prononcoj\b[^>]*?\/>/g, m;
      while ((m = re.exec(text))) {
        var v = m[0].match(/\bvorto="([^"]+)"/);
        if (v && !map[R.key(v[1])]) map[R.key(v[1])] = m[0];
      }
    });
    return map;
  }
  function bare(w) { return R.key(w).replace(/^(to|a|an|the) /, ""); }

  function build(wiki) {
    var chains = [], byId = {}, bySib = {};
    function add(chain) {
      chain = chain.filter(function (c) { if (byId[c.id]) return false; byId[c.id] = c; return true; });
      chain.forEach(function (c) { if (c.sib) (bySib[c.sib] = bySib[c.sib] || []).push(c.id); });
      if (chain.length) chains.push(chain);
    }
    wiki.filterTiddlers("[list[Ekzercoj]] [tag[Ekzercoj]]").forEach(function (aro) {
      var p = wiki.parseTiddler(aro);
      if (!p) return;
      add(items(p.tree, []).map(function (node) {
        var id = attr(node, "id");
        return { id: "e:" + id, kind: "e", aro: aro, node: node, r: takso.itemTakso(wiki, aro, id, attr(node, "nivelo")) };
      }));
    });
    var pron = pronunciations(wiki), pages = [];
    wiki.filterTiddlers("[has[angla-temo]has[angla-niveloj]sort[angla-fonto]]").forEach(function (topic) {
      var t = wiki.getTiddler(topic);
      var whole = t.hasTag("Vortaro") || /(^|-)vortoj(-|$)/.test(t.fields["angla-temo"]);
      var fako = t.hasTag("Fakoj");
      var subs = wiki.getTiddlerList(topic);
      if (!subs.length) subs = wiki.filterTiddlers("[tag[" + topic + "]]");
      subs.forEach(function (title) {
        var s = wiki.getTiddler(title);
        if (!s || (!whole && !(fako && s.fields["angla-punkto"] === "vortoj"))) return;
        var entries = R.vocab(s.fields.text);
        if (entries.length) pages.push({ title: title, level: s.fields["angla-nivelo"], cards: R.vocabCards(s.fields["angla-temo"] + "/" + s.fields["angla-punkto"], entries) });
      });
    });
    pages.forEach(function (pg) {
      var same = pages.filter(function (x) { return x.level === pg.level; });
      var i = same.indexOf(pg);
      pg.cards.forEach(function (c, j) {
        c.page = pg.title;
        c.r = T.difficulty(pg.level, i, same.length, j, pg.cards.length);
        c.pr = null;
        c.x.words.some(function (w) { c.pr = pron[R.key(w)] || pron[bare(w)] || null; return !!c.pr; });
      });
      add(pg.cards);
    });
    var ids = {};
    Object.keys(byId).forEach(function (id) { ids[id] = true; });
    return { chains: chains, byId: byId, bySib: bySib, ids: ids, size: Object.keys(byId).length };
  }
  function kartoj(wiki) {
    if (!deck) deck = build(wiki);
    return deck;
  }

  // ---- counts for the pages
  function counts(wiki, now) {
    var k = kartoj(wiki), d = R.due(state, k.ids, now);
    var seen = 0;
    Object.keys(state.c).forEach(function (id) { if (k.ids[id]) seen++; });
    var nov = Math.min(R.newLeft(state, now, limit(wiki)), k.size - seen);
    return { nun: d.learn.length + d.rev.length + nov, ripetoj: d.learn.length + d.rev.length, novaj: nov, konataj: seen };
  }
  function mirror(wiki) {
    var c = counts(wiki, Date.now()), t = wiki.getTiddler(TEMP);
    var f = { title: TEMP, nun: String(c.nun), ripetoj: String(c.ripetoj), novaj: String(c.novaj), konataj: String(c.konataj), text: "" };
    if (t && Object.keys(f).every(function (k) { return (t.fields[k] || "") === f[k]; })) return;
    wiki.addTiddler(new $tw.Tiddler(f));
  }
  function later(wiki, ms) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = null; mirror(wiki); }, ms || 0);
  }

  // ---- reviewing
  function respondi(wiki, id, grade, now) {
    now = now || Date.now();
    var old = state.c[id] || null;
    var h = R.hash(id + ":" + (old ? old.r : 0));
    state.c[id] = F.review(old, grade, now, { fuzz: function () { return (h % 100000) / 100000; } });
    store();
    mirror(wiki);
    return state.c[id];
  }
  function ekzerco(wiki, ekId, ok) {
    if (ekId) respondi(wiki, "e:" + ekId, ok ? F.GOOD : F.AGAIN);
  }
  // What each grade would give: [wait label for 1, 2, 3, 4].
  function antauvido(id, now) {
    return [1, 2, 3, 4].map(function (g) { return R.wait(F.review(state.c[id] || null, g, now).due - now); });
  }
  // The next card of a session, or null: {card, nova}.
  function sekva(wiki, now, sinceNew, skipId) {
    var k = kartoj(wiki);
    var canNew = R.newLeft(state, now, limit(wiki)) > 0;
    var n = R.next(state, k.ids, now, canNew, sinceNew, skipId);
    if (n === "new") {
      var start = R.dayStart(now);
      var seen = function (id) { return !!state.c[id]; };
      var buried = function (card) {
        return (k.bySib[card.sib] || []).some(function (id) { return state.c[id] && state.c[id].l >= start; });
      };
      // A word's other direction waits for another day, unless nothing else is open.
      var seed = R.dayKey(now) + ":" + (state.k.day === R.dayKey(now) ? state.k.n : 0), r = takso.stato(wiki).r;
      var card = R.pickNew(k.chains, seen, r, seed, buried) || R.pickNew(k.chains, seen, r, seed);
      if (card) return { card: card, nova: true };
      n = R.next(state, k.ids, now, false, sinceNew, skipId);
    }
    if (!n) return null;
    return { card: k.byId[n.slice(n.indexOf(":") + 1)], nova: false };
  }
  function novaKomencita(wiki, now) { R.countNew(state, now || Date.now()); store(); mirror(wiki); }
  function pliNovaj(wiki, n) { R.moreNew(state, Date.now(), n); store(); mirror(wiki); }
  function konata(id) { return !!state.c[id]; }

  // ---- backup: all progress (rating, repetition, exercises) as one file
  function eksporti(wiki) {
    var ls = storage(), tk = null;
    try { tk = ls ? JSON.parse(ls.getItem(TAKSO_KEY) || "null") : null; } catch (e) { tk = null; }
    if (!tk) { var s = takso.stato(wiki); tk = s.n ? s : null; }
    var progreso = wiki.filterTiddlers("[prefix[" + PROGRESO + "]]").map(function (title) { return wiki.getTiddler(title).getFieldStrings(); });
    return JSON.stringify({ "angla.org": 1, dato: new Date().toISOString(), takso: tk, ripetoj: state, progreso: progreso });
  }
  // → {kartoj, ekzercoj, takso} taken over, or throws when the file is not ours.
  function importi(wiki, text) {
    var o = JSON.parse(text);
    if (!o || o["angla.org"] !== 1) throw new Error("ne kopio de angla.org");
    var before = Object.keys(state.c).length;
    var merged = R.merge(state, o.ripetoj);
    var changed = Object.keys(merged.c).filter(function (id) { return merged.c[id] !== state.c[id]; }).length;
    state = merged;
    store();
    var ex = 0;
    (Array.isArray(o.progreso) ? o.progreso : []).forEach(function (f) {
      if (!f || typeof f.title !== "string" || f.title.indexOf(PROGRESO) !== 0) return;
      var cur = wiki.getTiddler(f.title);
      if (cur && (parseInt(cur.fields.provoj, 10) || 0) >= (parseInt(f.provoj, 10) || 0)) return;
      var clean = {};
      ["title", "angla-ekzerco", "provoj", "gustaj", "rezulto", "solvita", "modified", "created"].forEach(function (k) { if (typeof f[k] === "string") clean[k] = f[k]; });
      clean.text = "";
      wiki.addTiddler(new $tw.Tiddler(clean));
      ex++;
    });
    var tk = takso.restarigi(wiki, o.takso);
    mirror(wiki);
    return { kartoj: changed, ekzercoj: ex, takso: tk, antaue: before };
  }

  exports.kartoj = kartoj;
  exports.counts = counts;
  exports.respondi = respondi;
  exports.ekzerco = ekzerco;
  exports.antauvido = antauvido;
  exports.sekva = sekva;
  exports.novaKomencita = novaKomencita;
  exports.pliNovaj = pliNovaj;
  exports.konata = konata;
  exports.eksporti = eksporti;
  exports.importi = importi;

  exports.name = "angla-ripetoj";
  exports.after = ["startup"];
  exports.platforms = ["browser"];
  exports.synchronous = true;
  exports.startup = function () {
    var wiki = $tw.wiki;
    state = load();
    later(wiki, 50);
    setInterval(function () { mirror(wiki); }, 5 * 60000);
    wiki.addEventListener("change", function (changes) {
      if (changes[TEMP] && changes[TEMP].deleted) {
        state = R.clean(null);
        store();
        later(wiki, 0);
      }
      if (Object.keys(changes).some(function (t) { return t.charAt(0) !== "$"; })) {
        deck = null;
        later(wiki, 500);
      }
    });
  };
})();
