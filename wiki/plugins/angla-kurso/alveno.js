/*\
title: $:/plugins/angla-kurso/ekzercoj/alveno.js
type: application/javascript
module-type: startup

Arrivals from esperanto-kurso.net (https://angla.org/?de=esperanto-kurso) open
on the "Alveno" page; the origin is remembered for the way back.

\*/
(function () {
  "use strict";
  exports.name = "angla-alveno";
  exports.after = ["story"];
  exports.platforms = ["browser"];
  exports.synchronous = true;
  exports.startup = function () {
    var m = /[?&]de=([^&#]*)/.exec(window.location.search || "");
    if (!m || decodeURIComponent(m[1]) !== "esperanto-kurso") return;
    $tw.wiki.addTiddler({ title: "$:/state/angla-kurso/de", text: "esperanto-kurso" });
    if (!window.location.hash || window.location.hash === "#") {
      $tw.wiki.addTiddler({ title: "$:/StoryList", list: "Alveno" });
    }
  };
})();
