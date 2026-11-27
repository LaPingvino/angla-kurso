/*\
title: $:/plugins/angla-kurso/ekzercoj/takso-starto.js
type: application/javascript
module-type: startup

The learner's rating in the browser (the arithmetic is in takso.js). It lives
in localStorage under "angla-kurso/takso", so it works offline; a copy in
$:/temp/angla-kurso/takso (never saved) lets the pages follow it. Deleting
that tiddler (Mia progreso → Forigi) forgets the rating.

Exports for the widget and the filters:
  respondi(wiki, aro, id, ok, nivelo)  one answer to item `id` of set `aro`
  aroTakso(wiki, aro)                  the fixed difficulty of a set, or null
  itemTakso(wiki, aro, id, nivelo)     the fixed difficulty of one item, or null
  stato(wiki)                          the current state {r, rd, vol, n, hist}
  restarigi(wiki, s)                   take a state from a backup if it has more answers

An item's level is its own nivelo="…" when given, else its set's level tag
(A0 … C2); an item with neither does not count.

\*/
(function () {
  "use strict";
  var T = require("$:/plugins/angla-kurso/ekzercoj/takso.js");
  var KEY = "angla-kurso/takso";
  var TEMP = "$:/temp/angla-kurso/takso";
  var RE = /^[ABC][0-2]$/;

  function storage() {
    try { return typeof window !== "undefined" ? window.localStorage : null; } catch (e) { return null; }
  }
  function load() {
    var ls = storage();
    if (!ls) return null;
    try {
      var raw = ls.getItem(KEY);
      return raw ? T.clean(JSON.parse(raw)) : null;
    } catch (e) { return null; }
  }
  function store(s) {
    var ls = storage();
    if (!ls) return;
    try { if (s) ls.setItem(KEY, JSON.stringify(s)); else ls.removeItem(KEY); } catch (e) { /* full or blocked: the copy in the wiki still holds */ }
  }
  function mirror(wiki, s) {
    wiki.addTiddler(new $tw.Tiddler({
      title: TEMP,
      type: "application/json",
      text: JSON.stringify(s),
      takso: String(Math.round(s.r)),
      devio: String(Math.round(s.rd)),
      nivelo: T.level(s.r),
      lokita: T.placed(s) ? "jes" : "ne",
      tendenco: T.trend(s),
      respondoj: String(s.n)
    }));
  }
  function stato(wiki) {
    var t = wiki.getTiddler(TEMP);
    if (t) { try { return T.clean(JSON.parse(t.fields.text)); } catch (e) { /* fall through */ } }
    return T.clean(null);
  }

  function setLevel(wiki, aro) {
    var t = wiki.getTiddler(aro);
    var tags = (t && t.fields.tags) || [];
    for (var i = 0; i < tags.length; i++) if (RE.test(tags[i])) return tags[i];
    return null;
  }
  function placeOf(wiki, aro, lvl) {
    var same = wiki.filterTiddlers("[tag[Ekzercoj]tag[" + lvl + "]]");
    var i = same.indexOf(aro);
    return i < 0 ? { i: 0, n: 1 } : { i: i, n: same.length };
  }
  function aroTakso(wiki, aro) {
    var lvl = setLevel(wiki, aro);
    if (!lvl) return null;
    var p = placeOf(wiki, aro, lvl);
    return T.setDifficulty(lvl, p.i, p.n);
  }
  function itemTakso(wiki, aro, id, nivelo) {
    var lvl = RE.test(nivelo || "") ? nivelo : setLevel(wiki, aro);
    if (!lvl) return null;
    var p = placeOf(wiki, aro, lvl);
    var t = wiki.getTiddler(aro);
    var ids = T.itemIds(t && t.fields.text);
    var j = ids.indexOf(id);
    return j < 0 ? T.levelRating(lvl) : T.difficulty(lvl, p.i, p.n, j, ids.length);
  }
  function respondi(wiki, aro, id, ok, nivelo) {
    var r = itemTakso(wiki, aro, id, nivelo);
    if (r === null) return null;
    var s = T.answer(stato(wiki), r, ok);
    store(s);
    mirror(wiki, s);
    return s;
  }

  // A rating from a backup (Mia progreso → Restarigi), kept when it has more answers.
  function restarigi(wiki, s) {
    var cur = stato(wiki), n = T.clean(s);
    if (!s || n.n <= cur.n) return false;
    store(n);
    mirror(wiki, n);
    return true;
  }

  exports.respondi = respondi;
  exports.aroTakso = aroTakso;
  exports.itemTakso = itemTakso;
  exports.stato = stato;
  exports.restarigi = restarigi;

  exports.name = "angla-takso";
  exports.after = ["startup"];
  exports.platforms = ["browser"];
  exports.synchronous = true;
  exports.startup = function () {
    var s = load();
    if (s && s.n) mirror($tw.wiki, s);
    $tw.wiki.addEventListener("change", function (changes) {
      if (changes[TEMP] && changes[TEMP].deleted) store(null);
    });
  };
})();
