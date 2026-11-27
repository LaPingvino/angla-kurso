/*\
title: $:/plugins/angla-kurso/ekzercoj/ekzerco.js
type: application/javascript
module-type: widget

<$ekzerco>: one activity on the kurso-design stage. <$ekzercaro> (below) holds
a set of them: one at a time, a top bar with progress and close, and a finish
screen. Outside an <$ekzercaro> an <$ekzerco> works on its own.

Attributes of <$ekzerco>
  id          stable id; progress in $:/state/angla-kurso/progreso/<id>
  speco       plenigi (text field) | elekto (tiles) | ordigi (build a sentence)
              | auskulti (listen; tiles when opcioj is given, else a text field)
  demando     the prompt; for plenigi, ___ marks each gap
  respondoj   accepted answers: gaps separated by "|", alternatives by " / "
  opcioj      elekto, auskulti: the tiles, separated by "|"
  gusta       elekto, auskulti: 0-based index of the right tile
  ipa         optional IPA per tile ("ʃɪp|ʃiːp"), shown on the tiles and in the verdict
  vortoj      ordigi: the tiles, separated by "|" (default: the answer's words)
  teksto      auskulti: the English read aloud (default: the right tile / answer)
  voco        auskulti: region whose voice must read it (keys in vocoj.js). Set it
              for contrasts that only some accents keep: without that voice the
              item says so and stays silent. Unset: BA, else UA, else any English
              voice, with a line naming the accent actually heard.
  traduko     Esperanto translation, shown in the verdict
  klarigo     one line of why, shown in the verdict
  nivelo      optional KER level of this item (A0 … C2); default: the set's level tag

Every answer also moves the learner's rating (takso-starto.js): the item's
difficulty comes from its level and its place, so a new set needs nothing more
than its level tag.

Attributes of <$ekzercaro>
  reen        tiddler that close (×) and the finish screen lead back to

Answer rules follow esperanto-kurso.net's checkAnswer: trimmed and compared
case-insensitively against the answer and its alternatives. Additions for
English: typographic apostrophes and quotes count as plain ones, final . ! ?
are ignored, and fill-in gaps may have alternatives (don't / do not).

\*/
(function () {
  "use strict";

  var Widget = require("$:/core/modules/widgets/widget.js").widget;
  var ik = require("$:/plugins/angla-kurso/ekzercoj/ikonoj.js");
  var PREFIX = "$:/state/angla-kurso/progreso/";
  var takso = require("$:/plugins/angla-kurso/ekzercoj/takso-starto.js");
  var ripetoj = require("$:/plugins/angla-kurso/ekzercoj/ripetoj-starto.js");

  var V = require("$:/plugins/angla-kurso/ekzercoj/vocoj.js");
  var R = require("$:/plugins/angla-kurso/ekzercoj/reguloj.js");
  var splitList = R.splitList, parseAnswers = R.parseAnswers, matches = R.matches, seededShuffle = R.seededShuffle, fixedShuffle = R.fixedShuffle;

  var KINDS = {
    plenigi: { ico: "pen", word: "Plenigi", ask: "Skribu la mankantan parton" },
    elekto: { ico: "match", word: "Elekti", ask: "Elektu la ĝustan respondon" },
    ordigi: { ico: "blocks", word: "Konstrui frazon", ask: "Diru en la angla" },
    auskulti: { ico: "sound", word: "Aŭskulti", ask: "Kion vi aŭdas?" }
  };

  // ---------------------------------------------------------------- ekzerco
  var EkzercoWidget = function (parseTreeNode, options) { this.initialise(parseTreeNode, options); };
  EkzercoWidget.prototype = new Widget();
  EkzercoWidget.prototype.isAkEro = true;

  EkzercoWidget.prototype.execute = function () {
    this.ekId = this.getAttribute("id", "");
    this.speco = this.getAttribute("speco", "plenigi");
    this.demando = this.getAttribute("demando", "");
    this.respondoj = parseAnswers(this.getAttribute("respondoj", ""));
    this.opcioj = splitList(this.getAttribute("opcioj", ""), "|");
    this.gusta = parseInt(this.getAttribute("gusta", "0"), 10) || 0;
    this.ipa = String(this.getAttribute("ipa", "")).split("|").map(function (x) { return x.trim(); });
    this.vortoj = splitList(this.getAttribute("vortoj", ""), "|");
    this.teksto = this.getAttribute("teksto", "");
    this.voco = this.getAttribute("voco", "");
    this.traduko = this.getAttribute("traduko", "");
    this.klarigo = this.getAttribute("klarigo", "");
    this.nivelo = this.getAttribute("nivelo", "");
  };

  EkzercoWidget.prototype.el = function (tag, cls, text, lang) {
    var e = this.document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    if (lang) e.setAttribute("lang", lang);
    return e;
  };
  EkzercoWidget.prototype.html = function (tag, cls, markup) {
    var e = this.el(tag, cls);
    e.innerHTML = markup; // static icon markup from ikonoj.js only
    return e;
  };

  EkzercoWidget.prototype.record = function (ok) {
    if (!this.ekId) return;
    var title = PREFIX + this.ekId;
    var old = this.wiki.getTiddler(title);
    var f = old ? old.fields : {};
    this.wiki.addTiddler(new $tw.Tiddler({
      title: title,
      "angla-ekzerco": this.ekId,
      provoj: String((parseInt(f.provoj, 10) || 0) + 1),
      gustaj: String((parseInt(f.gustaj, 10) || 0) + (ok ? 1 : 0)),
      rezulto: ok ? "gusta" : "malgusta",
      solvita: ok || f.solvita === "jes" ? "jes" : "ne",
      text: ""
    }, this.wiki.getModificationFields()));
    takso.respondi(this.wiki, this.getVariable("currentTiddler"), this.ekId, ok, this.nivelo);
    ripetoj.ekzerco(this.wiki, this.ekId, ok);
  };

  EkzercoWidget.prototype.render = function (parent, nextSibling) {
    this.parentDomNode = parent;
    this.computeAttributes();
    this.execute();
    var self = this;
    var kind = KINDS[this.speco];
    var root = this.el("section", "ak-ero");
    root.setAttribute("data-speco", this.speco);
    var body = this.el("div", "stage-body");
    var dock = this.el("div", "dock");
    dock.setAttribute("role", "status");
    root.appendChild(body);
    root.appendChild(dock);
    this.root = root;
    this.dock = dock;
    this.answered = false;
    if (!kind) {
      body.appendChild(this.el("p", "ak-eraro", "Nekonata speco de ekzerco: " + this.speco));
    } else {
      var k = this.html("span", "kind", ik.svg(kind.ico));
      k.appendChild(this.document.createTextNode(kind.word));
      body.appendChild(k);
      body.appendChild(this.el("p", "ask", kind.ask));
      this["build_" + this.speco](body);
    }
    this.button = this.el("button", "btn big", "Kontroli");
    this.button.type = "button";
    this.button.disabled = true;
    this.button.addEventListener("click", function () { self.onButton(); });
    var done = this.wiki.getTiddler(PREFIX + this.ekId);
    if (done && done.fields.solvita === "jes") {
      var hint = this.html("p", "hint", ik.svg("check"));
      hint.appendChild(this.document.createTextNode("Vi jam solvis ĉi tion."));
      dock.appendChild(hint);
    }
    dock.appendChild(this.button);
    root.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !self.button.disabled) { e.preventDefault(); self.onButton(); }
    });
    parent.insertBefore(root, nextSibling);
    this.domNodes.push(root);
  };

  EkzercoWidget.prototype.ready = function (yes) {
    if (!this.answered) this.button.disabled = !yes;
  };

  EkzercoWidget.prototype.onButton = function () {
    if (!this.answered) {
      var ok = this.check();
      this.answered = true;
      this.record(ok);
      this.showVerdict(ok);
      this.button.textContent = this.stage ? "Daŭrigi" : "Denove";
      this.button.disabled = false;
      this.button.focus();
    } else if (this.stage) {
      this.stage.next();
    } else {
      this.refreshSelf();
    }
  };

  EkzercoWidget.prototype.showVerdict = function (ok) {
    var d = this.dock;
    d.className = "dock " + (ok ? "right" : "wrong");
    var hint = d.querySelector(".hint");
    if (hint) d.removeChild(hint);
    var v = this.el("div", "verdict");
    v.appendChild(this.html("span", "mark-big", ik.svg(ok ? "check" : "x")));
    var txt = this.el("div");
    txt.appendChild(this.el("p", "head", ok ? "Ĝuste!" : "Ne tute."));
    var ans = this.rightAnswer();
    if (ans.text) {
      var p = this.el("p", "ak-respondo");
      p.appendChild(this.el("span", "tr", ans.text, "en"));
      if (ans.ipa) { p.appendChild(this.document.createTextNode(" ")); p.appendChild(this.el("span", "ipa", "/" + ans.ipa + "/")); }
      txt.appendChild(p);
    }
    if (this.traduko) txt.appendChild(this.el("p", "ak-traduko", this.traduko, "eo"));
    if (this.klarigo) txt.appendChild(this.el("p", "ak-klarigo", this.klarigo, "eo"));
    v.appendChild(txt);
    d.insertBefore(v, this.button);
  };

  // ---- kinds
  EkzercoWidget.prototype.build_plenigi = function (body) {
    var self = this;
    var q = this.el("p", "prompt-text", null, "en");
    var parts = this.demando.split("___");
    this.inputs = [];
    parts.forEach(function (part, i) {
      q.appendChild(self.document.createTextNode(part));
      if (i < parts.length - 1) {
        var inp = self.el("input", "answer-input ak-truo");
        inp.type = "text";
        inp.setAttribute("autocomplete", "off");
        inp.setAttribute("autocapitalize", "off");
        inp.setAttribute("spellcheck", "false");
        inp.setAttribute("aria-label", "Respondo " + (i + 1));
        inp.addEventListener("input", function () {
          self.ready(self.inputs.every(function (x) { return x.value.trim() !== ""; }));
        });
        self.inputs.push(inp);
        q.appendChild(inp);
      }
    });
    body.appendChild(q);
  };

  EkzercoWidget.prototype.tileGrid = function (body, labels, ipas) {
    var self = this;
    var grid = this.el("div", "tiles", null, "en");
    this.tiles = [];
    this.picked = -1;
    // Authors tend to put the answer first: show the tiles in a fixed shuffle per item.
    var order = labels.map(function (x, i) { return i; });
    if (this.ekId) order = fixedShuffle(order, this.ekId);
    order.forEach(function (i) {
      var label = labels[i];
      var t = self.el("button", "tile", label);
      t.type = "button";
      t.orig = i;
      if (ipas && ipas[i]) t.appendChild(self.el("small", null, "/" + ipas[i] + "/"));
      t.addEventListener("click", function () {
        if (self.answered) return;
        self.tiles.forEach(function (x) { x.removeAttribute("data-s"); x.setAttribute("aria-pressed", "false"); });
        t.setAttribute("data-s", "pick");
        t.setAttribute("aria-pressed", "true");
        self.picked = i;
        self.ready(true);
      });
      t.setAttribute("aria-pressed", "false");
      self.tiles.push(t);
      grid.appendChild(t);
    });
    body.appendChild(grid);
  };

  EkzercoWidget.prototype.build_elekto = function (body) {
    if (this.demando) body.appendChild(this.el("p", "prompt-text", this.demando, "en"));
    this.tileGrid(body, this.opcioj, null);
  };

  EkzercoWidget.prototype.build_ordigi = function (body) {
    var self = this;
    var target = (this.respondoj[0] || [])[0] || "";
    var words = this.vortoj.length ? this.vortoj : target.replace(/[.!?]+$/, "").split(/\s+/);
    if (this.traduko) body.appendChild(this.el("p", "prompt-text", this.traduko, "eo"));
    var built = this.el("div", "built", null, "en");
    built.setAttribute("aria-label", "Via frazo");
    var bank = this.el("div", "bank", null, "en");
    this.chosen = [];
    this.built = built;
    seededShuffle(words, this.ekId || target).forEach(function (w) {
      var t = self.el("button", "tile", w);
      t.type = "button";
      t.addEventListener("click", function () {
        if (self.answered) return;
        if (t.parentNode === bank) {
          var slot = self.el("span", "tile slot", w);
          slot.setAttribute("aria-hidden", "true");
          bank.replaceChild(slot, t);
          t.slot = slot;
          t.setAttribute("data-s", "pick");
          built.appendChild(t);
          self.chosen.push(t);
        } else {
          built.removeChild(t);
          t.removeAttribute("data-s");
          bank.replaceChild(t, t.slot);
          self.chosen.splice(self.chosen.indexOf(t), 1);
        }
        self.ready(self.chosen.length > 0);
      });
      bank.appendChild(t);
    });
    body.appendChild(built);
    body.appendChild(bank);
    this.traduko = ""; // already shown as the prompt
  };

  EkzercoWidget.prototype.build_auskulti = function (body) {
    var self = this;
    var text = this.teksto || (this.opcioj.length ? this.opcioj[this.gusta] : (this.respondoj[0] || [])[0] || "");
    var row = this.el("div", "listen");
    var win = this.document.defaultView;
    var note = this.el("p", "ak-voco muted", null, "eo");
    var strict = this.voco;
    // The voice to use now, and the line saying which accent that is.
    function pick() {
      var want = strict || "ba";
      var v = V.voco(win, want);
      var r = V.regiono(want);
      if (v || !V.nombro(win)) return { v: v, msg: "" };
      if (strict) return { v: null, msg: "Ĉi tiu ekzerco bezonas voĉon de " + r.nomo + ", kaj via aparato ne havas ĝin. Rigardu la IFA sur la kaheloj." };
      var alt = V.voco(win, "ua") ? "ua" : null;
      v = alt ? V.voco(win, alt) : null;
      if (!v) V.regionoj.some(function (x) { v = V.voco(win, x.key); alt = x.key; return !!v; });
      return { v: v, msg: v ? "Vi aŭdas " + V.regiono(alt).nomo + ": via aparato ne havas voĉon por " + r.nomo + "." : "" };
    }
    function shownote() { var p = pick(); note.textContent = p.msg; note.hidden = !p.msg; }
    function speak(rate) {
      if (!V.ebla(win)) { note.textContent = "Via retumilo ne povas legi laŭte."; note.hidden = false; return; }
      var p = pick();
      shownote();
      if (!p.v && strict && V.nombro(win)) return;
      V.paroli(win, text, p.v, rate, "en-GB");
    }
    var play = this.html("button", "play", ik.svg("sound"));
    play.type = "button";
    play.setAttribute("aria-label", "Aŭskulti");
    play.addEventListener("click", function () { speak(0.95); });
    var slow = this.el("button", "play slow");
    slow.type = "button";
    slow.setAttribute("aria-label", "Aŭskulti malrapide");
    slow.appendChild(this.el("span", null, "0,7×"));
    slow.addEventListener("click", function () { speak(0.7); });
    row.appendChild(play);
    row.appendChild(slow);
    body.appendChild(row);
    body.appendChild(note);
    shownote();
    this.unsub = V.ebla(win) ? V.sciigi(win, shownote) : null;
    if (this.demando) body.appendChild(this.el("p", "prompt-text", this.demando, "en"));
    if (this.opcioj.length) {
      this.tileGrid(body, this.opcioj, this.ipa[0] ? this.ipa : null);
    } else {
      var inp = this.el("input", "answer-input", null, "en");
      inp.type = "text";
      inp.setAttribute("autocomplete", "off");
      inp.setAttribute("spellcheck", "false");
      inp.setAttribute("aria-label", "Skribu, kion vi aŭdas");
      inp.addEventListener("input", function () { self.ready(inp.value.trim() !== ""); });
      this.inputs = [inp];
      this.listenText = text;
      body.appendChild(inp);
    }
  };

  // ---- checking
  EkzercoWidget.prototype.check = function () {
    var self = this;
    if (this.tiles && this.speco !== "ordigi") {
      var ok = this.picked === this.gusta;
      this.tiles.forEach(function (t) {
        var i = t.orig;
        t.disabled = true;
        if (i === self.picked) {
          t.setAttribute("data-s", ok ? "right" : "wrong");
          t.appendChild(self.html("span", "badge", ik.svg(ok ? "check" : "x")));
        } else if (i === self.gusta) {
          t.setAttribute("data-s", "right");
          t.appendChild(self.html("span", "badge", ik.svg("check")));
        } else {
          t.setAttribute("data-s", "done");
        }
      });
      return ok;
    }
    if (this.speco === "ordigi") {
      var given = this.chosen.map(function (t) { return t.firstChild.nodeValue; }).join(" ");
      var good = matches(given, this.respondoj[0] || []);
      this.chosen.forEach(function (t) { t.setAttribute("data-s", good ? "right" : "wrong"); t.disabled = true; });
      var last = this.chosen[this.chosen.length - 1];
      if (last) last.appendChild(this.html("span", "badge", ik.svg(good ? "check" : "x")));
      this.root.querySelectorAll(".bank .tile").forEach(function (t) { t.disabled = true; });
      return good;
    }
    var accepted = this.speco === "auskulti" ? [this.listenText] : null;
    var all = true;
    this.inputs.forEach(function (inp, i) {
      var acc = accepted || self.respondoj[i % Math.max(1, self.respondoj.length)] || [];
      var right = matches(inp.value, acc);
      inp.setAttribute("data-s", right ? "right" : "wrong");
      inp.setAttribute("aria-invalid", right ? "false" : "true");
      inp.readOnly = true;
      all = all && right;
    });
    return all;
  };

  EkzercoWidget.prototype.rightAnswer = function () {
    if (this.opcioj.length && this.speco !== "ordigi") {
      return { text: this.opcioj[this.gusta], ipa: this.ipa[this.gusta] || "" };
    }
    if (this.speco === "plenigi" && this.respondoj.length) {
      var parts = this.demando.split("___");
      var out = parts[0];
      for (var i = 1; i < parts.length; i++) out += (this.respondoj[(i - 1) % this.respondoj.length][0] || "") + parts[i];
      return { text: out.trim() };
    }
    if (this.speco === "auskulti") return { text: this.listenText };
    return { text: (this.respondoj[0] || [])[0] || "" };
  };

  EkzercoWidget.prototype.removeChildDomNodes = function () {
    if (this.unsub) { this.unsub(); this.unsub = null; }
    Widget.prototype.removeChildDomNodes.call(this);
  };

  EkzercoWidget.prototype.refresh = function () {
    var changed = this.computeAttributes();
    if (Object.keys(changed).length) { this.refreshSelf(); return true; }
    return false;
  };

  // --------------------------------------------------------------- ekzercaro
  var EkzercaroWidget = function (parseTreeNode, options) { this.initialise(parseTreeNode, options); };
  EkzercaroWidget.prototype = new Widget();

  EkzercaroWidget.prototype.render = function (parent, nextSibling) {
    this.parentDomNode = parent;
    this.computeAttributes();
    this.execute(); // makes the child widgets
    this.reen = this.getAttribute("reen", "Ekzercoj");
    var self = this;
    var doc = this.document;
    var stage = doc.createElement("div");
    stage.className = "stage ak-stage";
    var top = doc.createElement("div");
    top.className = "stage-top";
    top.innerHTML = ik.mark;
    var bar = doc.createElement("div");
    bar.className = "bar";
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "Progreso");
    var fill = doc.createElement("i");
    bar.appendChild(fill);
    var count = doc.createElement("span");
    count.className = "count";
    var close = doc.createElement("button");
    close.className = "icon-btn";
    close.type = "button";
    close.setAttribute("aria-label", "Fermi");
    close.innerHTML = ik.svg("x");
    close.addEventListener("click", function () { self.leave(self.reen); });
    top.appendChild(bar);
    top.appendChild(count);
    top.appendChild(close);
    var items = doc.createElement("div");
    items.className = "ak-eroj";
    stage.appendChild(top);
    stage.appendChild(items);
    this.renderChildren(items, null);
    this.items = [];
    (function find(ws) {
      ws.forEach(function (w) { if (w.isAkEro) self.items.push(w); else if (w.children) find(w.children); });
    })(this.children);
    this.items.forEach(function (w) { w.stage = self; });
    this.fill = fill;
    this.count = count;
    this.bar = bar;
    this.stageEl = stage;
    this.itemsEl = items;
    this.pos = 0;
    this.right = 0;
    this.show();
    parent.insertBefore(stage, nextSibling);
    this.domNodes.push(stage);
  };

  EkzercaroWidget.prototype.show = function () {
    var self = this;
    var n = this.items.length;
    this.items.forEach(function (w, i) { if (w.root) w.root.hidden = i !== self.pos; });
    var shown = Math.min(this.pos + 1, n);
    this.count.textContent = shown + "/" + n;
    this.fill.style.width = (n ? Math.round((this.pos / n) * 100) : 0) + "%";
    this.bar.setAttribute("aria-valuenow", String(this.pos));
    this.bar.setAttribute("aria-valuemax", String(n));
    var cur = this.items[this.pos];
    if (cur && cur.root) {
      var first = cur.root.querySelector("input, .tile, .play");
      if (first && this.pos > 0) first.focus();
    }
  };

  EkzercoWidget.prototype.isRight = function () { return this.dock && this.dock.className.indexOf("right") >= 0; };

  EkzercaroWidget.prototype.next = function () {
    var cur = this.items[this.pos];
    if (cur && cur.isRight()) this.right++;
    this.pos++;
    if (this.pos < this.items.length) { this.show(); return; }
    this.fill.style.width = "100%";
    this.count.textContent = this.items.length + "/" + this.items.length;
    this.items.forEach(function (w) { if (w.root) w.root.hidden = true; });
    this.finish();
  };

  EkzercaroWidget.prototype.finish = function () {
    var self = this;
    var doc = this.document;
    var end = doc.createElement("div");
    end.className = "stage-body ak-fino";
    var stamp = doc.createElement("span");
    stamp.className = "stamp";
    stamp.setAttribute("aria-hidden", "true");
    stamp.innerHTML = "Finita<b></b>";
    stamp.querySelector("b").textContent = "angla.org";
    var h = doc.createElement("p");
    h.className = "ask";
    h.textContent = "Bone farite!";
    var p = doc.createElement("p");
    p.className = "muted";
    p.textContent = this.right + " el " + this.items.length + " ĝustaj je la unua provo.";
    end.appendChild(stamp);
    end.appendChild(h);
    end.appendChild(p);
    var dock = doc.createElement("div");
    dock.className = "dock";
    var go = doc.createElement("button");
    go.type = "button";
    go.className = "btn big";
    go.textContent = "Daŭrigi";
    go.addEventListener("click", function () { self.leave("Bonvenon"); });
    var again = doc.createElement("button");
    again.type = "button";
    again.className = "btn quiet";
    again.textContent = "Denove";
    again.addEventListener("click", function () { self.refreshSelf(); });
    var row = doc.createElement("div");
    row.className = "stack";
    row.appendChild(go);
    row.appendChild(again);
    dock.appendChild(row);
    this.stageEl.appendChild(end);
    this.stageEl.appendChild(dock);
    go.focus();
  };

  EkzercaroWidget.prototype.leave = function (to) {
    this.dispatchEvent({ type: "tm-navigate", navigateTo: to, navigateFromTitle: this.getVariable("currentTiddler") });
  };

  EkzercaroWidget.prototype.refresh = function (changedTiddlers) {
    var changed = this.computeAttributes();
    if (Object.keys(changed).length) { this.refreshSelf(); return true; }
    // Progress tiddlers change while answering: never re-render mid-set.
    return false;
  };

  exports.ekzerco = EkzercoWidget;
  exports.ekzercaro = EkzercaroWidget;
})();
