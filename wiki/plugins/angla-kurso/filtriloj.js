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

\*/
(function () {
  "use strict";
  var PREFIX = "$:/state/angla-kurso/progreso/";

  function ids(wiki, title) {
    var t = wiki.getTiddler(title);
    if (!t) return [];
    var out = [];
    var re = /<\$ekzerco\b[^>]*?\bid=["']([^"']+)["']/g;
    var m;
    while ((m = re.exec(t.fields.text || ""))) out.push(m[1]);
    return out;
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
})();
