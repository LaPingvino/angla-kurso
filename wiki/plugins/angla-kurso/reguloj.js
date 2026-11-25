/*\
title: $:/plugins/angla-kurso/ekzercoj/reguloj.js
type: application/javascript
module-type: library

The answer rules of the exercises (tested by tools/test-ekzerco.mjs).

\*/
(function () {
  "use strict";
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
    return String(s).split(sep).map(function (x) { return x.trim(); }).filter(function (x) { return x !== ""; });
  }
  function parseAnswers(s) {
    return String(s || "").split("|").map(function (gap) { return splitList(gap, " / "); });
  }
  function matches(given, accepted) {
    var g = normalize(given);
    return accepted.some(function (a) { return normalize(a) === g; });
  }
  function seededShuffle(arr, seed) {
    var a = arr.slice();
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    for (var j = a.length - 1; j > 0; j--) {
      h = (Math.imul(h, 1103515245) + 12345) >>> 0;
      var k = h % (j + 1);
      var t = a[j]; a[j] = a[k]; a[k] = t;
    }
    if (a.length > 1 && a.join(" ") === arr.join(" ")) a.push(a.shift());
    return a;
  }

  exports.normalize = normalize;
  exports.splitList = splitList;
  exports.parseAnswers = parseAnswers;
  exports.matches = matches;
  exports.seededShuffle = seededShuffle;
})();
