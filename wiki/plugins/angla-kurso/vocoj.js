/*\
title: $:/plugins/angla-kurso/ekzercoj/vocoj.js
type: application/javascript
module-type: library

The browser's English speechSynthesis voices, sorted by region. One rule: a
region plays only with a voice of that region. Without one the caller says so;
it never lets the browser fall back to another accent behind the learner's back
(u.lang alone does exactly that).

  regionoj                 the regions, in display order: { key, nomo, mallonga }
  voco(win, key)           the voice for a region, or null
  nombro(win)              how many English voices the device has
  sciigi(win, fn)          call fn whenever the voice list changes (voices load
                           late); returns the unsubscribe function
  paroli(win, text, voice, rate, lang)

\*/
(function () {
  "use strict";

  // tag: the normalised BCP 47 tag of a voice; nomo: its name.
  // Scotland and the north of England are en-GB sub-tags (espeak-ng) or show
  // up in the name only (some system voices), so they are tested before BA.
  var REGIONOJ = [
    { key: "ba", nomo: "Britio (BA)", mallonga: "BA", tags: ["en-gb-x-rp", "en-gb"], prefix: "en-gb" },
    { key: "ua", nomo: "Usono (UA)", mallonga: "UA", tags: ["en-us"], prefix: "en-us" },
    { key: "ca", nomo: "Kanado", mallonga: "CA", prefix: "en-ca" },
    { key: "au", nomo: "Aŭstralio", mallonga: "AU", prefix: "en-au" },
    { key: "nz", nomo: "Nov-Zelando", mallonga: "NZ", prefix: "en-nz" },
    { key: "ie", nomo: "Irlando", mallonga: "IE", prefix: "en-ie" },
    { key: "sk", nomo: "Skotlando", mallonga: "SK", tags: ["en-gb-scotland", "en-gb-x-sco"], name: /scot/i },
    { key: "na", nomo: "Norda Anglio", mallonga: "NA", tags: ["en-gb-x-gbclan"], name: /lancaster|yorkshire|geordie|northern|manchester/i },
    { key: "in", nomo: "Barato", mallonga: "IN", prefix: "en-in" },
    { key: "za", nomo: "Sudafriko", mallonga: "ZA", prefix: "en-za" },
    { key: "ng", nomo: "Niĝerio", mallonga: "NG", prefix: "en-ng" },
    { key: "gh", nomo: "Ganao", mallonga: "GH", prefix: "en-gh" },
    { key: "ke", nomo: "Kenjo", mallonga: "KE", prefix: "en-ke" },
    { key: "ph", nomo: "Filipinoj", mallonga: "PH", prefix: "en-ph" }
  ];
  var SPECIAL = REGIONOJ.filter(function (r) { return r.name; });

  var cache = null;
  var listeners = [];

  function tagOf(v) { return String(v.lang || "").toLowerCase().replace(/_/g, "-"); }

  function special(v) {
    var t = tagOf(v);
    for (var i = 0; i < SPECIAL.length; i++) {
      var r = SPECIAL[i];
      if (r.tags.indexOf(t) >= 0 || (t.indexOf("en-gb") === 0 && r.name.test(v.name))) return r.key;
    }
    return null;
  }

  function matches(r, v) {
    var t = tagOf(v);
    if (r.name) return special(v) === r.key;
    if (special(v)) return false;
    if (r.tags && r.tags.indexOf(t) >= 0) return true;
    return t === r.prefix || (t.indexOf(r.prefix + "-") === 0 && !/-(x-|nyc|scotland)/.test(t.slice(r.prefix.length)));
  }

  function build(win) {
    var all = [];
    try { all = win.speechSynthesis.getVoices() || []; } catch (e) { all = []; }
    // espeak-ng lists every voice again per "+variant" (thousands): base voices only.
    var en = all.filter(function (v) { return /^en\b/i.test(v.lang || "") && String(v.name).indexOf("+") < 0; });
    var by = {};
    REGIONOJ.forEach(function (r) {
      var cands = en.filter(function (v) { return matches(r, v); });
      // Preferred tags first, in their order (espeak-ng's plain en-gb has a
      // northern short "bath"; its x-rp variant is the BA model), then remote
      // (often neural) voices before local ones.
      var rank = function (v) { var i = (r.tags || [r.prefix]).indexOf(tagOf(v)); return i < 0 ? 99 : i; };
      cands.sort(function (a, b) {
        return rank(a) - rank(b) || (a.localService === b.localService ? 0 : a.localService ? 1 : -1);
      });
      by[r.key] = cands[0] || null;
    });
    return { by: by, count: en.length };
  }

  function ensure(win) {
    if (!win || !win.speechSynthesis) return null;
    if (!cache) {
      cache = build(win);
      win.speechSynthesis.addEventListener("voiceschanged", function () {
        cache = build(win);
        listeners.slice().forEach(function (fn) { try { fn(); } catch (e) {} });
      });
    }
    return cache;
  }

  exports.regionoj = REGIONOJ.map(function (r) { return { key: r.key, nomo: r.nomo, mallonga: r.mallonga }; });
  exports.regiono = function (key) { return exports.regionoj.filter(function (r) { return r.key === key; })[0] || null; };
  exports.ebla = function (win) { return !!(win && win.speechSynthesis && win.SpeechSynthesisUtterance); };
  exports.voco = function (win, key) { var c = ensure(win); return c ? c.by[key] || null : null; };
  exports.nombro = function (win) { var c = ensure(win); return c ? c.count : 0; };
  exports.sciigi = function (win, fn) {
    if (!ensure(win)) return function () {};
    listeners.push(fn);
    return function () { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
  };
  exports.paroli = function (win, text, voice, rate, lang) {
    var u = new win.SpeechSynthesisUtterance(text);
    if (voice) { u.voice = voice; u.lang = voice.lang; } else if (lang) u.lang = lang;
    u.rate = rate || 0.95;
    win.speechSynthesis.cancel();
    win.speechSynthesis.speak(u);
  };
})();
