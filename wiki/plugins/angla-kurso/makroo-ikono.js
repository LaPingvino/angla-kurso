/*\
title: $:/plugins/angla-kurso/ekzercoj/makroo-ikono.js
type: application/javascript
module-type: macro

<<ak-ikono name>>: one of the kurso-design icons as inline SVG; <<ak-ikono marko>>
gives the angla.org sign.

\*/
(function () {
  "use strict";
  var ik = require("$:/plugins/angla-kurso/ekzercoj/ikonoj.js");
  exports.name = "ak-ikono";
  exports.params = [{ name: "nomo" }];
  exports.run = function (nomo) {
    return nomo === "marko" ? ik.mark : ik.svg(nomo);
  };
})();
