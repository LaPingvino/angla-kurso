/*\
title: $:/plugins/angla-kurso/ekzercoj/ripetoj-vido.js
type: application/javascript
module-type: widget

<$ripetoj reen="Bonvenon"/>: today's repetition session on the activity
stage, one card at a time (cards and scheduling: ripetoj-starto.js). The
session is a fixed set, fixed when it begins (at most 20 cards, a wrong one
back once); the top bar shows "7 / 20" and the session ends with the set.
A word shows one side, "Montri" turns it, and four grades (Ankoraŭ ne /
Malfacile / Bone / Facile, keys 1–4) say how well it came; the wait each
grade gives stands under it. An exercise is the <$ekzerco> itself, graded by
its answer (a hit is Bone, a miss Ankoraŭ ne).

<$sekurkopio/>: two buttons, one saving all progress (rating, repetition and
exercises) as a file, one taking it back from such a file.

\*/
(function () {
  "use strict";

  var Widget = require("$:/core/modules/widgets/widget.js").widget;
  var ik = require("$:/plugins/angla-kurso/ekzercoj/ikonoj.js");
  var V = require("$:/plugins/angla-kurso/ekzercoj/vocoj.js");
  var srs = require("$:/plugins/angla-kurso/ekzercoj/ripetoj-starto.js");
  var R = require("$:/plugins/angla-kurso/ekzercoj/ripetoj.js");
  var GRADES = ["Ankoraŭ ne", "Malfacile", "Bone", "Facile"];
  var GRADE_CLS = ["ak-n1", "ak-n2", "ak-n3", "ak-n4"];
  var MORE = 5;

  function el(doc, tag, cls, text, lang) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    if (lang) e.setAttribute("lang", lang);
    return e;
  }
  function button(doc, cls, text) {
    var b = el(doc, "button", cls, text);
    b.type = "button";
    return b;
  }
  function englishVoice(win) {
    return V.voco(win, "ba") || V.voco(win, "ua") || null;
  }

  // ------------------------------------------------------------- ripetoj
  var Ripetoj = function (parseTreeNode, options) { this.initialise(parseTreeNode, options); };
  Ripetoj.prototype = new Widget();

  Ripetoj.prototype.render = function (parent, nextSibling) {
    this.parentDomNode = parent;
    this.computeAttributes();
    this.reen = this.getAttribute("reen", "Bonvenon");
    var self = this, doc = this.document;
    var stage = el(doc, "div", "stage ak-stage ak-ripetoj");
    var top = el(doc, "div", "stage-top");
    top.innerHTML = ik.mark; // static icon markup
    var bar = el(doc, "div", "bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "Progreso");
    this.fill = el(doc, "i");
    bar.appendChild(this.fill);
    this.count = el(doc, "span", "count");
    var close = button(doc, "icon-btn");
    close.setAttribute("aria-label", "Fermi");
    close.innerHTML = ik.svg("x");
    close.addEventListener("click", function () { self.leave(self.reen); });
    top.appendChild(bar);
    top.appendChild(this.count);
    top.appendChild(close);
    this.box = el(doc, "div", "ak-eroj");
    stage.appendChild(top);
    stage.appendChild(this.box);
    this.stageEl = stage;
    this.bar = bar;
    this.s = srs.plano(this.wiki, Date.now());
    this.children = [];
    // On the document, so keys work wherever the focus is; gone once the stage is.
    this.keys = function (e) {
      if (!self.stageEl.isConnected) { doc.removeEventListener("keydown", self.keys); return; }
      if (self.onKey) self.onKey(e);
    };
    doc.addEventListener("keydown", this.keys);
    parent.insertBefore(stage, nextSibling);
    this.domNodes.push(stage);
    this.step();
  };

  Ripetoj.prototype.clear = function () {
    this.children.forEach(function (c) { c.removeChildDomNodes(); });
    this.children = [];
    this.box.textContent = "";
    this.onKey = null;
  };

  // "7 / 20": the card shown and the set; the bar, the cards done.
  Ripetoj.prototype.progress = function () {
    var p = R.progress(this.s);
    this.count.textContent = p.total ? Math.min(p.done + 1, p.total) + " / " + p.total : "";
    this.fill.style.width = (p.total ? Math.round(p.done / p.total * 100) : 100) + "%";
    this.bar.setAttribute("aria-valuenow", String(p.done));
    this.bar.setAttribute("aria-valuemax", String(p.total));
    this.bar.setAttribute("aria-valuetext", p.done + " el " + p.total);
  };

  Ripetoj.prototype.step = function () {
    this.clear();
    var e = R.current(this.s), deck = srs.kartoj(this.wiki);
    // A card gone from the content since the set was made is left out.
    while (e && !deck.byId[e.id]) { R.pass(this.s); e = R.current(this.s); }
    this.progress();
    if (!e) { this.finish(); return; }
    var n = { card: deck.byId[e.id], nova: !!e.n };
    this.current = n;
    if (n.card.kind === "e") this.showExercise(n); else this.showWord(n);
  };

  Ripetoj.prototype.mount = function (tree, into) {
    this.makeChildWidgets(tree);
    this.children.forEach(function (w) { w.render(into, null); });
    return this.children;
  };
  Ripetoj.prototype.findItem = function (ws) {
    for (var i = 0; i < ws.length; i++) {
      if (ws[i].isAkEro) return ws[i];
      var f = ws[i].children && this.findItem(ws[i].children);
      if (f) return f;
    }
    return null;
  };

  Ripetoj.prototype.showExercise = function (n) {
    var self = this;
    var tree = [{ type: "tiddler", attributes: { tiddler: { type: "string", value: n.card.aro } }, children: [n.card.node] }];
    var ws = this.mount(tree, this.box);
    var item = this.findItem(ws);
    if (!item) { R.pass(this.s); this.step(); return; }
    item.stage = { next: function () { self.after(n, srs.notoDe(n.card.id)); } };
    if (n.nova) this.badge(item.root);
    var first = item.root && item.root.querySelector("input, .tile, .play");
    if (first) first.focus();
  };

  Ripetoj.prototype.badge = function (root) {
    var k = root && root.querySelector(".kind");
    if (k) k.appendChild(el(this.document, "span", "chip note ak-nova", "Nova"));
  };

  Ripetoj.prototype.showWord = function (n) {
    var self = this, doc = this.document, win = doc.defaultView, c = n.card, x = c.x;
    var toEo = c.dir === ">";
    var root = el(doc, "section", "ak-ero ak-vorto");
    var body = el(doc, "div", "stage-body");
    var dock = el(doc, "div", "dock");
    root.appendChild(body);
    root.appendChild(dock);
    var kind = el(doc, "span", "kind");
    kind.innerHTML = ik.svg("image");
    kind.appendChild(doc.createTextNode(toEo ? "Vorto" : "Diru angle"));
    body.appendChild(kind);
    if (n.nova) this.badge(root);
    var speak = function (text) {
      var v = englishVoice(win);
      if (v) V.paroli(win, text, v, 0.9, "en-GB");
    };
    var playBtn = function (text) {
      if (!V.ebla(win) || !V.nombro(win)) return null;
      var p = button(doc, "play slow ak-vorto-ludi");
      p.innerHTML = ik.svg("sound");
      p.setAttribute("aria-label", "Aŭskulti");
      p.addEventListener("click", function () { speak(text); });
      return p;
    };
    var front = el(doc, "div", "ak-flanko");
    front.appendChild(el(doc, "p", "prompt-text ak-karto", toEo ? x.en : x.prompt, toEo ? "en" : "eo"));
    var pf = toEo && playBtn(x.words[0] || x.en);
    if (pf) front.appendChild(pf);
    body.appendChild(front);
    var show = button(doc, "btn big", "Montri");
    dock.appendChild(show);
    this.box.appendChild(root);
    var turned = false;
    var turn = function () {
      if (turned) return;
      turned = true;
      var back = el(doc, "div", "ak-flanko ak-dorso");
      back.appendChild(el(doc, "p", "prompt-text ak-karto", toEo ? x.eo : x.en, toEo ? "eo" : "en"));
      var pb = !toEo && playBtn(x.words[0] || x.en);
      if (pb) back.appendChild(pb);
      body.appendChild(back);
      if (c.pr) {
        var pr = self.wiki.parseText("text/vnd.tiddlywiki", c.pr, { parseAsInline: false });
        self.mount(pr.tree, body);
      } else if (!toEo && pb) speak(x.words[0] || x.en);
      dock.textContent = "";
      var waits = srs.antauvido(c.id, Date.now());
      var row = el(doc, "div", "ak-notoj");
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", "Kiel bone vi sciis?");
      GRADES.forEach(function (label, i) {
        var b = button(doc, "btn " + GRADE_CLS[i]);
        b.appendChild(el(doc, "span", null, label));
        b.appendChild(el(doc, "small", null, waits[i]));
        b.addEventListener("click", function () { self.grade(n, i + 1); });
        row.appendChild(b);
      });
      dock.appendChild(row);
      row.querySelectorAll("button")[2].focus();
    };
    show.addEventListener("click", turn);
    show.focus();
    this.onKey = function (e) {
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (!turned && (e.key === " " || e.key === "Enter")) { e.preventDefault(); turn(); }
      else if (turned && /^[1-4]$/.test(e.key)) { e.preventDefault(); self.grade(n, +e.key); }
    };
  };

  Ripetoj.prototype.grade = function (n, g) {
    if (this.current !== n) return;
    this.current = null;
    srs.respondi(this.wiki, n.card.id, g);
    this.after(n, g);
  };

  // The card answered with grade g: the set moves on (a wrong card comes back once).
  Ripetoj.prototype.after = function (n, g) {
    if (n.nova && srs.konata(n.card.id)) srs.novaKomencita(this.wiki);
    if (!R.answer(this.s, n.card.id, g)) R.pass(this.s);
    this.step();
  };

  Ripetoj.prototype.finish = function () {
    var self = this, doc = this.document;
    var root = el(doc, "section", "ak-ero");
    var end = el(doc, "div", "stage-body ak-fino");
    var stamp = el(doc, "span", "stamp");
    stamp.setAttribute("aria-hidden", "true");
    stamp.innerHTML = "Finita<b></b>";
    stamp.querySelector("b").textContent = "angla.org";
    end.appendChild(stamp);
    var done = this.s.set.length;
    end.appendChild(el(doc, "p", "ask", done ? "Bone farite!" : "Nenio por hodiaŭ."));
    if (done) end.appendChild(el(doc, "p", "muted", done + (done === 1 ? " karto" : " kartoj")));
    var dock = el(doc, "div", "dock");
    var row = el(doc, "div", "stack");
    var go = button(doc, "btn big", "Daŭrigi");
    go.addEventListener("click", function () { self.leave(self.reen); });
    row.appendChild(go);
    var k = srs.counts(this.wiki, Date.now()), deck = srs.kartoj(this.wiki);
    if (k.konataj < deck.size) {
      var more = button(doc, "btn quiet ak-pli", "+" + MORE + " novaj");
      more.addEventListener("click", function () { srs.pliNovaj(self.wiki, MORE); self.s = srs.plano(self.wiki, Date.now()); self.step(); });
      row.appendChild(more);
    }
    dock.appendChild(row);
    root.appendChild(end);
    root.appendChild(dock);
    this.box.appendChild(root);
    go.focus();
  };

  Ripetoj.prototype.leave = function (to) {
    this.dispatchEvent({ type: "tm-navigate", navigateTo: to, navigateFromTitle: this.getVariable("currentTiddler") });
  };

  Ripetoj.prototype.removeChildDomNodes = function () {
    if (this.keys) this.document.removeEventListener("keydown", this.keys);
    this.keys = null;
    Widget.prototype.removeChildDomNodes.call(this);
  };

  // Grading writes progress tiddlers: never re-render mid-session.
  Ripetoj.prototype.refresh = function () {
    var changed = this.computeAttributes();
    if (Object.keys(changed).length) { this.refreshSelf(); return true; }
    return false;
  };

  // ---------------------------------------------------------- sekurkopio
  var Sekurkopio = function (parseTreeNode, options) { this.initialise(parseTreeNode, options); };
  Sekurkopio.prototype = new Widget();

  Sekurkopio.prototype.render = function (parent, nextSibling) {
    this.parentDomNode = parent;
    this.computeAttributes();
    var self = this, doc = this.document, win = doc.defaultView;
    var root = el(doc, "div", "ak-sekurkopio");
    var row = el(doc, "div", "ak-sk-butonoj");
    var save = button(doc, "btn quiet", "Elŝuti kopion");
    var load = button(doc, "btn quiet", "Restarigi el kopio");
    var input = el(doc, "input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.hidden = true;
    var note = el(doc, "p", "muted ak-sk-noto");
    note.setAttribute("role", "status");
    save.addEventListener("click", function () {
      try {
        var blob = new win.Blob([srs.eksporti(self.wiki)], { type: "application/json" });
        var a = el(doc, "a");
        a.href = win.URL.createObjectURL(blob);
        a.download = "angla-org-progreso-" + new Date().toISOString().slice(0, 10) + ".json";
        doc.body.appendChild(a);
        a.click();
        doc.body.removeChild(a);
        setTimeout(function () { win.URL.revokeObjectURL(a.href); }, 1000);
        note.textContent = "Konservu la dosieron.";
      } catch (e) { note.textContent = "Ne eblis elŝuti."; }
    });
    load.addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var r = new win.FileReader();
      r.onload = function () {
        try {
          var res = srs.importi(self.wiki, String(r.result));
          note.textContent = "Restarigita: " + res.kartoj + " kartoj, " + res.ekzercoj + " ekzercoj" + (res.takso ? ", la takso." : ".");
        } catch (e) { note.textContent = "Ĉi tiu dosiero ne estas kopio de angla.org."; }
        input.value = "";
      };
      r.readAsText(f);
    });
    row.appendChild(save);
    row.appendChild(load);
    root.appendChild(row);
    root.appendChild(input);
    root.appendChild(note);
    parent.insertBefore(root, nextSibling);
    this.domNodes.push(root);
  };
  Sekurkopio.prototype.refresh = function () { return false; };

  exports.ripetoj = Ripetoj;
  exports.sekurkopio = Sekurkopio;
})();
