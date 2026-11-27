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
  function fnv(seed) {
    var h = 2166136261;
    seed = String(seed);
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  // A fixed, fair permutation of arr for the seed: Fisher–Yates, each step
  // drawing from the high bits of a mixed hash. The authored order may come
  // back. For answer choices.
  function fixedShuffle(arr, seed) {
    var a = arr.slice(), h = fnv(seed);
    for (var j = a.length - 1; j > 0; j--) {
      h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
      h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
      h = (h ^ (h >>> 16)) >>> 0;
      var k = Math.floor(h / 4294967296 * (j + 1));
      var t = a[j]; a[j] = a[k]; a[k] = t;
      h = (h + 0x9e3779b9) >>> 0;
    }
    return a;
  }
  // Word tiles: never the authored order, which would show the answer.
  function seededShuffle(arr, seed) {
    var a = arr.slice();
    var h = fnv(seed);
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
  exports.fixedShuffle = fixedShuffle;
  exports.seededShuffle = seededShuffle;
})();
