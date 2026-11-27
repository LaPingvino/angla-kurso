/*\
title: $:/plugins/angla-kurso/ekzercoj/takso.js
type: application/javascript
module-type: library

The learner's rating (takso), as on esperanto-kurso.net: Glicko-2, a port of
its internal/glicko/glicko.go. Pure functions only (tested by
tools/test-takso.mjs); storage and the wiki side are in takso-starto.js.

The scale is esperanto-kurso's (model.RatingToCEFR): each KER level is a band
200 wide, A0 below 1000 up to C2 from 2000. An item's difficulty is fixed:
the middle of its level's band (builderLevelRating: A0 900 … C2 2100), spread
a little by the set's place among the sets of that level (±50) and the item's
place in its set (±40), so harder sets and later items count a little more.
The spread stays under ±100, so every item keeps its own level. Items do not
learn from the answers; their deviation is 200, what esperanto-kurso gives a
new item. A learner starts at the middle of A0 (900 ± 350, volatility 0.06).

\*/
(function () {
  "use strict";

  var TAU = 0.5, EPSILON = 0.000001, SCALE = 173.7178;
  var LEVELS = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];
  var START = { r: 900, rd: 350, vol: 0.06 };
  var ITEM_RD = 200;
  var SET_SPREAD = 50, ITEM_SPREAD = 40;
  var PLACED_RD = 250; // esperanto-kurso's User.Placed
  var TREND_SPAN = 10, TREND_MIN = 20;

  function g(phi) { return 1 / Math.sqrt(1 + 3 * phi * phi / (Math.PI * Math.PI)); }
  function e(mu, muJ, phiJ) { return 1 / (1 + Math.exp(-g(phiJ) * (mu - muJ))); }

  // update(rating, rd, volatility, [{r, rd, s}]) → {r, rd, vol}; glicko.Update.
  function update(rating, rd, volatility, results) {
    var mu = (rating - 1500) / SCALE, phi = rd / SCALE;
    if (!results || !results.length) {
      return { r: rating, rd: Math.sqrt(phi * phi + volatility * volatility) * SCALE, vol: volatility };
    }
    var opps = results.map(function (x) {
      var muJ = (x.r - 1500) / SCALE, phiJ = x.rd / SCALE;
      return { g: g(phiJ), e: e(mu, muJ, phiJ), s: x.s };
    });
    var v = 0, deltaSum = 0;
    opps.forEach(function (o) { v += o.g * o.g * o.e * (1 - o.e); });
    v = 1 / v;
    opps.forEach(function (o) { deltaSum += o.g * (o.s - o.e); });
    var delta = v * deltaSum;
    var lnSigma2 = Math.log(volatility * volatility), phi2 = phi * phi, delta2 = delta * delta;
    function f(x) {
      var ex = Math.exp(x), d = phi2 + v + ex;
      return ex * (delta2 - phi2 - v - ex) / (2 * d * d) - (x - lnSigma2) / (TAU * TAU);
    }
    var a = lnSigma2, b;
    if (delta2 > phi2 + v) {
      b = Math.log(delta2 - phi2 - v);
    } else {
      var k = 1;
      while (f(lnSigma2 - k * TAU) < 0) k++;
      b = lnSigma2 - k * TAU;
    }
    var fA = f(a), fB = f(b);
    while (Math.abs(b - a) > EPSILON) {
      var c = a + (a - b) * fA / (fB - fA), fC = f(c);
      if (fC * fB <= 0) { a = b; fA = fB; } else { fA = fA / 2; }
      b = c; fB = fC;
    }
    var sigmaPrime = Math.exp(a / 2);
    var phiStar = Math.sqrt(phi2 + sigmaPrime * sigmaPrime);
    var phiPrime = 1 / Math.sqrt(1 / phiStar / phiStar + 1 / v);
    var muPrime = mu + phiPrime * phiPrime * deltaSum;
    return { r: SCALE * muPrime + 1500, rd: SCALE * phiPrime, vol: sigmaPrime };
  }

  // model.RatingToCEFR
  function level(rating) {
    var i = Math.floor((rating - 800) / 200);
    return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];
  }
  function levelRating(lvl) {
    var i = LEVELS.indexOf(lvl);
    return i < 0 ? null : 900 + 200 * i;
  }
  // -spread at the first of n, +spread at the last, 0 when alone.
  function spread(i, n, width) { return n > 1 ? -width + 2 * width * i / (n - 1) : 0; }
  // The difficulty of item `pos` of `count` in set `setIndex` of `setCount` at level lvl.
  function difficulty(lvl, setIndex, setCount, pos, count) {
    var mid = levelRating(lvl);
    if (mid === null) return null;
    return mid + spread(setIndex, setCount, SET_SPREAD) + spread(pos, count, ITEM_SPREAD);
  }
  function setDifficulty(lvl, setIndex, setCount) { return difficulty(lvl, setIndex, setCount, 0, 1); }

  // The ids of the <$ekzerco> items in a set's text, in order.
  function itemIds(text) {
    var out = [], re = /<\$ekzerco\b[^>]*?\bid=["']([^"']+)["']/g, m;
    while ((m = re.exec(text || ""))) out.push(m[1]);
    return out;
  }

  // A stored state, checked: anything unusable gives the start.
  function clean(s) {
    var ok = s && isFinite(s.r) && isFinite(s.rd) && s.rd > 0 && isFinite(s.vol) && s.vol > 0;
    var hist = ok && Array.isArray(s.hist) ? s.hist.filter(function (x) { return isFinite(x); }).map(Number) : [];
    return ok ? { r: +s.r, rd: +s.rd, vol: +s.vol, n: Math.max(0, parseInt(s.n, 10) || 0), hist: hist.slice(-TREND_SPAN) }
      : { r: START.r, rd: START.rd, vol: START.vol, n: 0, hist: [] };
  }
  // One answer (ok true/false) against an item of rating itemR → the new state.
  function answer(state, itemR, ok) {
    var s = clean(state);
    var u = update(s.r, s.rd, s.vol, [{ r: itemR, rd: ITEM_RD, s: ok ? 1 : 0 }]);
    var hist = s.hist.concat([s.r]).slice(-TREND_SPAN);
    return { r: u.r, rd: u.rd, vol: u.vol, n: s.n + 1, hist: hist };
  }
  function placed(state) { return clean(state).rd < PLACED_RD; }
  // "supren" | "malsupren" | "": now against the oldest of the last answers.
  function trend(state) {
    var s = clean(state);
    if (!s.hist.length) return "";
    var d = s.r - s.hist[0];
    return d >= TREND_MIN ? "supren" : d <= -TREND_MIN ? "malsupren" : "";
  }

  exports.LEVELS = LEVELS;
  exports.START = START;
  exports.ITEM_RD = ITEM_RD;
  exports.update = update;
  exports.level = level;
  exports.levelRating = levelRating;
  exports.difficulty = difficulty;
  exports.setDifficulty = setDifficulty;
  exports.itemIds = itemIds;
  exports.clean = clean;
  exports.answer = answer;
  exports.placed = placed;
  exports.trend = trend;
})();
