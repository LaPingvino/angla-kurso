/*\
title: $:/plugins/angla-kurso/ekzercoj/ekzerco.js
type: application/javascript
module-type: widget

The <$ekzerco> widget: one exercise.

Attributes
  id          stable id; progress is kept in $:/state/angla-kurso/progreso/<id>
  speco       plenigi | elekto | ordigi | auskulti
  demando     the prompt; for plenigi, ___ marks each gap
  respondoj   accepted answers: gaps separated by "|", alternatives by " / "
  opcioj      elekto: the options, separated by "|"
  gusta       elekto: 0-based index of the right option
  vortoj      ordigi: the tiles, separated by "|" (default: the first answer's words)
  teksto      auskulti: the English text read aloud (default: the first answer)
  traduko     Esperanto translation, shown after answering
  klarigo     explanation, shown after answering

Answer rules follow esperanto-kurso.net's checkAnswer: trimmed and compared
case-insensitively against the answer and its alternatives. Two additions for
English: typographic apostrophes and quotes count as plain ones, and final
. ! ? are ignored; fill-in gaps may also have alternatives (don't / do not).

\*/
(function () {
  "use strict";

  var Widget = require("$:/core/modules/widgets/widget.js").widget;
  var PREFIX = "$:/state/angla-kurso/progreso/";

  function normalize(s) {
    return String(s || "")
      .replace(/[‘’ʼ`]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[.!?]+$/, "")
      .trim()
      .toLowerCase();
  }

  function splitList(s, sep) {
    if (!s) return [];
    return String(s)
      .split(sep)
      .map(function (x) { return x.trim(); })
      .filter(function (x) { return x !== ""; });
  }

  // parseAnswers: "has lived / 's lived | for" -> [["has lived","'s lived"],["for"]]
  function parseAnswers(s) {
    return String(s || "")
      .split("|")
      .map(function (gap) { return splitList(gap, " / "); });
  }

  function matches(given, accepted) {
    var g = normalize(given);
    return accepted.some(function (a) { return normalize(a) === g; });
  }

  // A small seeded shuffle, so the tiles come out the same on every render.
  function seededShuffle(arr, seed) {
    var a = arr.slice();
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    for (var j = a.length - 1; j > 0; j--) {
      h = (Math.imul(h, 1103515245) + 12345) >>> 0;
      var k = h % (j + 1);
      var t = a[j]; a[j] = a[k]; a[k] = t;
    }
    if (a.length > 1 && a.join(" ") === arr.join(" ")) a.push(a.shift());
    return a;
  }

  var EkzercoWidget = function (parseTreeNode, options) {
    this.initialise(parseTreeNode, options);
  };
  EkzercoWidget.prototype = new Widget();

  EkzercoWidget.prototype.execute = function () {
    this.ekId = this.getAttribute("id", "");
    this.speco = this.getAttribute("speco", "plenigi");
    this.demando = this.getAttribute("demando", "");
    this.respondoj = parseAnswers(this.getAttribute("respondoj", ""));
    this.opcioj = splitList(this.getAttribute("opcioj", ""), "|");
    this.gusta = parseInt(this.getAttribute("gusta", "0"), 10) || 0;
    this.vortoj = splitList(this.getAttribute("vortoj", ""), "|");
    this.teksto = this.getAttribute("teksto", "");
    this.traduko = this.getAttribute("traduko", "");
    this.klarigo = this.getAttribute("klarigo", "");
  };

  EkzercoWidget.prototype.el = function (tag, cls, text) {
    var e = this.document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  EkzercoWidget.prototype.progressTitle = function () {
    return PREFIX + this.ekId;
  };

  EkzercoWidget.prototype.record = function (ok) {
    if (!this.ekId) return;
    var title = this.progressTitle();
    var old = this.wiki.getTiddler(title);
    var f = old ? old.fields : {};
    this.wiki.addTiddler(new $tw.Tiddler({
      title: title,
      "angla-ekzerco": this.ekId,
      provoj: String((parseInt(f.provoj, 10) || 0) + 1),
      gustaj: String((parseInt(f.gustaj, 10) || 0) + (ok ? 1 : 0)),
      rezulto: ok ? "gusta" : "malgusta",
      text: ""
    }, this.wiki.getModificationFields()));
  };

  EkzercoWidget.prototype.showResult = function (box, ok, correctText) {
    box.textContent = "";
    box.className = "ak-rezulto " + (ok ? "ak-gusta" : "ak-malgusta");
    box.appendChild(this.el("strong", null, ok ? "✓ Ĝuste!" : "✗ Ne ĝuste."));
    if (!ok && correctText) {
      box.appendChild(this.el("span", null, " Ĝusta respondo: "));
      box.appendChild(this.el("em", null, correctText));
    }
    if (this.traduko) box.appendChild(this.el("div", "ak-traduko", this.traduko));
    if (this.klarigo) box.appendChild(this.el("div", "ak-klarigo", this.klarigo));
    this.record(ok);
  };

  EkzercoWidget.prototype.render = function (parent, nextSibling) {
    this.parentDomNode = parent;
    this.computeAttributes();
    this.execute();
    var self = this;
    var root = this.el("div", "ak-ekzerco ak-" + this.speco);
    var done = this.wiki.getTiddler(this.progressTitle());
    if (done && done.fields.rezulto === "gusta") {
      root.appendChild(this.el("span", "ak-jam", "✓ jam solvita"));
    }
    var result = this.el("div", "ak-rezulto");
    var builders = {
      plenigi: this.renderFillIn,
      elekto: this.renderChoice,
      ordigi: this.renderOrder,
      auskulti: this.renderListen
    };
    var b = builders[this.speco];
    if (!b) {
      root.appendChild(this.el("div", "ak-eraro", "Nekonata speco de ekzerco: " + this.speco));
    } else {
      b.call(self, root, result);
    }
    root.appendChild(result);
    parent.insertBefore(root, nextSibling);
    this.domNodes.push(root);
  };

  EkzercoWidget.prototype.checkButton = function (label, onClick) {
    var btn = this.el("button", "ak-kontroli", label || "Kontroli");
    btn.type = "button";
    btn.addEventListener("click", onClick);
    return btn;
  };

  EkzercoWidget.prototype.renderFillIn = function (root, result) {
    var self = this;
    var q = this.el("div", "ak-demando");
    var parts = this.demando.split("___");
    var inputs = [];
    parts.forEach(function (part, i) {
      q.appendChild(self.document.createTextNode(part));
      if (i < parts.length - 1) {
        var inp = self.el("input", "ak-truo");
        inp.type = "text";
        inp.setAttribute("autocomplete", "off");
        inp.setAttribute("autocapitalize", "off");
        inp.setAttribute("spellcheck", "false");
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") check();
        });
        inputs.push(inp);
        q.appendChild(inp);
      }
    });
    function check() {
      var ok = inputs.length > 0 && inputs.every(function (inp, i) {
        var acc = self.respondoj[i % Math.max(1, self.respondoj.length)] || [];
        return matches(inp.value, acc);
      });
      var correct = self.respondoj.map(function (alts) { return alts[0]; }).join(" … ");
      self.showResult(result, ok, correct);
    }
    root.appendChild(q);
    root.appendChild(this.checkButton("Kontroli", check));
  };

  EkzercoWidget.prototype.renderChoice = function (root, result) {
    var self = this;
    root.appendChild(this.el("div", "ak-demando", this.demando));
    var list = this.el("div", "ak-opcioj");
    var buttons = [];
    this.opcioj.forEach(function (opt, i) {
      var btn = self.el("button", "ak-opcio", opt);
      btn.type = "button";
      btn.addEventListener("click", function () {
        buttons.forEach(function (b, j) {
          b.disabled = true;
          if (j === self.gusta) b.className += " ak-opcio-gusta";
        });
        if (i !== self.gusta) btn.className += " ak-opcio-malgusta";
        var ok = i === self.gusta;
        self.showResult(result, ok, self.opcioj[self.gusta]);
      });
      buttons.push(btn);
      list.appendChild(btn);
    });
    root.appendChild(list);
  };

  EkzercoWidget.prototype.renderOrder = function (root, result) {
    var self = this;
    var target = (this.respondoj[0] || [])[0] || "";
    var words = this.vortoj.length ? this.vortoj : target.replace(/[.!?]+$/, "").split(/\s+/);
    if (this.demando) root.appendChild(this.el("div", "ak-demando", this.demando));
    var line = this.el("div", "ak-frazo");
    var pool = this.el("div", "ak-kaheloj");
    var chosen = [];
    function redraw() {
      line.textContent = chosen.length ? chosen.map(function (c) { return c.word; }).join(" ") : "…";
    }
    seededShuffle(words, this.ekId || target).forEach(function (w) {
      var tile = self.el("button", "ak-kahelo", w);
      tile.type = "button";
      tile.addEventListener("click", function () {
        if (tile.disabled) return;
        tile.disabled = true;
        chosen.push({ word: w, tile: tile });
        redraw();
      });
      pool.appendChild(tile);
    });
    var undo = this.el("button", "ak-malfari", "↶ Malfari");
    undo.type = "button";
    undo.addEventListener("click", function () {
      var last = chosen.pop();
      if (last) last.tile.disabled = false;
      redraw();
    });
    redraw();
    root.appendChild(line);
    root.appendChild(pool);
    root.appendChild(undo);
    root.appendChild(this.checkButton("Kontroli", function () {
      var given = chosen.map(function (c) { return c.word; }).join(" ");
      self.showResult(result, matches(given, self.respondoj[0] || []), target);
    }));
  };

  EkzercoWidget.prototype.renderListen = function (root, result) {
    var self = this;
    var text = this.teksto || ((this.respondoj[0] || [])[0] || "");
    var accepted = (this.respondoj[0] && this.respondoj[0].length) ? this.respondoj[0] : [text];
    if (this.demando) root.appendChild(this.el("div", "ak-demando", this.demando));
    var play = this.el("button", "ak-ludi", "▶ Aŭskulti");
    play.type = "button";
    var win = this.document.defaultView;
    play.addEventListener("click", function () {
      if (!win || !win.speechSynthesis) {
        play.textContent = "Via retumilo ne povas legi laŭte.";
        return;
      }
      var u = new win.SpeechSynthesisUtterance(text);
      u.lang = "en-GB";
      u.rate = 0.9;
      win.speechSynthesis.cancel();
      win.speechSynthesis.speak(u);
    });
    var inp = this.el("input", "ak-truo ak-longa");
    inp.type = "text";
    inp.setAttribute("autocomplete", "off");
    inp.setAttribute("spellcheck", "false");
    function check() { self.showResult(result, matches(inp.value, accepted), text); }
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    root.appendChild(play);
    root.appendChild(inp);
    root.appendChild(this.checkButton("Kontroli", check));
  };

  EkzercoWidget.prototype.refresh = function (changedTiddlers) {
    var changed = this.computeAttributes();
    if (Object.keys(changed).length) {
      this.refreshSelf();
      return true;
    }
    return false;
  };

  exports.ekzerco = EkzercoWidget;

  // Exposed for the node test (tools/test-ekzerco.mjs).
  exports._test = { normalize: normalize, parseAnswers: parseAnswers, matches: matches, seededShuffle: seededShuffle };
})();
