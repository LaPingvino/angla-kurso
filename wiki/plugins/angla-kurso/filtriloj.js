/*\
title: $:/plugins/angla-kurso/ekzercoj/filtriloj.js
type: application/javascript
module-type: filteroperator

Filter operators over exercise sets (tiddlers holding <$ekzerco id="..."> items)
and the learner's progress ($:/state/angla-kurso/progreso/<id>, field solvita):

  [aknefinitaj[]]   sets with at least one item not yet solved
  [akfinitaj[]]     sets whose items are all solved
  [akkalkulo[]]     "solved/total" for each set
  [akstato[]]       farita | nun | nova for each set (nun: started, not finished)

and over the learner's rating (takso-starto.js):

  [aktakso[]]           the rating, rounded; [aktakso[devio]] its deviation
  [aktakso[nivelo]]     the level it stands for, once placed (else nothing)
  [aktakso[tendenco]]   supren | malsupren over the last answers (else nothing)
  [aklaurtakso[]]       the sets, nearest the rating first (unchanged until placed)

\*/
(function () {
  "use strict";
  var PREFIX = "$:/state/angla-kurso/progreso/";
  var T = require("$:/plugins/angla-kurso/ekzercoj/takso.js");
  var takso = require("$:/plugins/angla-kurso/ekzercoj/takso-starto.js");

  function ids(wiki, title) {
    var t = wiki.getTiddler(title);
    return t ? T.itemIds(t.fields.text) : [];
  }
  function solved(wiki, id) {
    var p = wiki.getTiddler(PREFIX + id);
    return !!(p && p.fields.solvita === "jes");
  }
  function tally(wiki, title) {
    var all = ids(wiki, title);
    var n = all.filter(function (id) { return solved(wiki, id); }).length;
    var tried = all.filter(function (id) { return !!wiki.getTiddler(PREFIX + id); }).length;
    return { total: all.length, solved: n, tried: tried };
  }

  exports.aknefinitaj = function (source, operator, options) {
    var out = [];
    source(function (t, title) { var c = tally(options.wiki, title); if (c.total && c.solved < c.total) out.push(title); });
    return out;
  };
  exports.akfinitaj = function (source, operator, options) {
    var out = [];
    source(function (t, title) { var c = tally(options.wiki, title); if (c.total && c.solved === c.total) out.push(title); });
    return out;
  };
  exports.akkalkulo = function (source, operator, options) {
    var out = [];
    source(function (t, title) { var c = tally(options.wiki, title); out.push(c.solved + "/" + c.total); });
    return out;
  };
  exports.akstato = function (source, operator, options) {
    var out = [];
    source(function (t, title) {
      var c = tally(options.wiki, title);
      out.push(c.total && c.solved === c.total ? "farita" : c.tried ? "nun" : "nova");
    });
    return out;
  };
  exports.aktakso = function (source, operator, options) {
    var s = takso.stato(options.wiki);
    var v;
    switch (operator.operand) {
      case "nivelo": v = T.placed(s) ? T.level(s.r) : ""; break;
      case "tendenco": v = T.trend(s); break;
      case "devio": v = String(Math.round(s.rd)); break;
      default: v = String(Math.round(s.r));
    }
    return v ? [v] : [];
  };
  exports.aklaurtakso = function (source, operator, options) {
    var wiki = options.wiki, s = takso.stato(wiki), out = [];
    source(function (t, title) { out.push(title); });
    if (!T.placed(s)) return out;
    var dist = function (title) { var d = takso.aroTakso(wiki, title); return d === null ? Infinity : Math.abs(d - s.r); };
    return out.map(function (title, i) { return { t: title, i: i, d: dist(title) }; })
      .sort(function (a, b) { return a.d - b.d || a.i - b.i; })
      .map(function (x) { return x.t; });
  };
})();
