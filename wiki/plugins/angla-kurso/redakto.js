/*\
title: $:/plugins/angla-kurso/ekzercoj/redakto.js
type: application/javascript
module-type: startup

Reader mode by default. "?redakti" in the URL turns the editing tools on for
this browser, "?redakti=0" turns them off (the state is kept by browser-storage).

\*/
(function () {
  "use strict";
  exports.name = "angla-redakto";
  exports.after = ["startup"];
  exports.platforms = ["browser"];
  exports.synchronous = true;
  exports.startup = function () {
    // kurso-design: the angla.org flavour of the shared tokens.
    document.documentElement.setAttribute("data-site", "en");
    document.documentElement.setAttribute("lang", "eo");
    var m = /[?&]redakti(=([^&#]*))?/.exec(window.location.search || "");
    if (!m) return;
    var on = m[2] !== "0" && m[2] !== "ne";
    $tw.wiki.addTiddler({ title: "$:/state/angla-kurso/redakto", text: on ? "jes" : "ne" });
  };
})();
