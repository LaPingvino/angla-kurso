/*\
title: $:/plugins/angla-kurso/ekzercoj/prononcoj.js
type: application/javascript
module-type: widget

<$prononcoj>: one word (or a few) in several regional pronunciations side by
side, each with its label, its IPA and a play button using a voice of that
region. A region without a voice on this device stays in the row, marked
"mankas", and a line under the row names them: the learner never hears one
accent labelled as another.

Attributes
  vorto      what is shown, e.g. "bath" or "cot · caught"
  teksto     what is read aloud (default: vorto); a sentence when the word alone
             is ambiguous ("I live here.")
  regionoj   region keys in order (default "ba ua au ie sk in za"); keys in vocoj.js
  ipa        per region, "ba=bɑːθ; ua=bæθ" (no "|": it would split a markdown table)
  noto       optional line in Esperanto under the row

\*/
(function () {
  "use strict";

  var Widget = require("$:/core/modules/widgets/widget.js").widget;
  var ik = require("$:/plugins/angla-kurso/ekzercoj/ikonoj.js");
  var V = require("$:/plugins/angla-kurso/ekzercoj/vocoj.js");

  var Prononcoj = function (parseTreeNode, options) { this.initialise(parseTreeNode, options); };
  Prononcoj.prototype = new Widget();

  Prononcoj.prototype.execute = function () {
    this.vorto = this.getAttribute("vorto", "");
    this.teksto = this.getAttribute("teksto", "") || this.vorto.replace(/\s*·\s*/g, ". ");
    this.keys = this.getAttribute("regionoj", "ba ua au ie sk in za").split(/[\s,]+/).filter(function (k) { return V.regiono(k); });
    var ipa = {};
    this.getAttribute("ipa", "").split(";").forEach(function (p) {
      var m = p.match(/^\s*([a-z]+)\s*=\s*(.+?)\s*$/);
      if (m) ipa[m[1]] = m[2];
    });
    this.ipa = ipa;
    this.noto = this.getAttribute("noto", "");
  };

  Prononcoj.prototype.el = function (tag, cls, text, lang) {
    var e = this.document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    if (lang) e.setAttribute("lang", lang);
    return e;
  };

  Prononcoj.prototype.render = function (parent, nextSibling) {
    this.parentDomNode = parent;
    this.computeAttributes();
    this.execute();
    var self = this;
    var win = this.document.defaultView;
    var root = this.el("figure", "ak-prononcoj");
    var head = this.el("figcaption", "ak-pr-kapo");
    head.appendChild(this.el("span", "ak-pr-vorto", this.vorto, "en"));
    head.appendChild(this.el("span", "ak-pr-titolo muted", "laŭ regiono", "eo"));
    root.appendChild(head);
    var list = this.el("ul", "ak-pr-listo");
    root.appendChild(list);
    var missing = this.el("p", "ak-pr-mankas muted", null, "eo");
    root.appendChild(missing);
    if (this.noto) root.appendChild(this.el("p", "ak-pr-noto", this.noto, "eo"));
    this.rows = this.keys.map(function (k) {
      var r = V.regiono(k);
      var li = self.el("li", "ak-pr-regiono");
      li.setAttribute("data-regiono", k);
      var b = self.el("button", "ak-pr-ludi");
      b.type = "button";
      b.innerHTML = ik.svg("sound"); // static icon markup
      b.setAttribute("aria-label", "Aŭskulti: " + r.nomo);
      b.addEventListener("click", function () {
        var v = V.voco(win, k);
        if (v) V.paroli(win, self.teksto, v, 0.9);
      });
      var lab = self.el("span", "ak-pr-nomo", r.nomo, "eo");
      li.appendChild(b);
      li.appendChild(lab);
      if (self.ipa[k]) li.appendChild(self.el("span", "ipa", "/" + self.ipa[k] + "/"));
      var st = self.el("span", "ak-pr-stato", null, "eo");
      li.appendChild(st);
      list.appendChild(li);
      return { key: k, r: r, li: li, b: b, st: st };
    });
    this.update = function () {
      var can = V.ebla(win);
      var gone = [];
      self.rows.forEach(function (row) {
        var v = can ? V.voco(win, row.key) : null;
        row.b.disabled = !v;
        row.li.setAttribute("data-voco", v ? "jes" : "ne");
        row.st.textContent = v ? "" : "mankas";
        row.b.title = v ? v.name : "";
        if (!v) gone.push(row.r.nomo);
      });
      if (!can) missing.textContent = "Via retumilo ne povas legi laŭte; la IFA tamen montras la diferencon.";
      else if (!V.nombro(win)) missing.textContent = "Via aparato montras neniun anglan voĉon; la IFA tamen montras la diferencon.";
      else if (gone.length) missing.textContent = "Via aparato ne havas voĉon por: " + gone.join(", ") + ". Ni ne anstataŭas ĝin per alia regiona prononco.";
      else missing.textContent = "";
      missing.hidden = !missing.textContent;
    };
    this.update();
    this.unsub = V.sciigi(win, this.update);
    parent.insertBefore(root, nextSibling);
    this.domNodes.push(root);
  };

  Prononcoj.prototype.removeChildDomNodes = function () {
    if (this.unsub) { this.unsub(); this.unsub = null; }
    Widget.prototype.removeChildDomNodes.call(this);
  };

  Prononcoj.prototype.refresh = function () {
    var changed = this.computeAttributes();
    if (Object.keys(changed).length) { this.refreshSelf(); return true; }
    return false;
  };

  exports.prononcoj = Prononcoj;
})();
