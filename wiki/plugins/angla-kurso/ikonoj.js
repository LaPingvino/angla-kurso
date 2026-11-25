/*\
title: $:/plugins/angla-kurso/ekzercoj/ikonoj.js
type: application/javascript
module-type: library

The drawn icons of kurso-design (24px grid, 1.8 stroke, currentColor), as SVG
strings for the widgets. The wikitext pages use the same icons through the
<<ak-ikono name>> macro.

\*/
(function () {
  "use strict";
  var P = {
    home: '<path d="M3.5 11 12 4l8.5 7M5.5 9.5V20h5v-6h3v6h5V9.5"/>',
    map: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M6 15.8V10a3 3 0 0 1 3-3h6.8M18 8.2V14a3 3 0 0 1-3 3H8.2"/>',
    book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7h6"/>',
    gram: '<path d="m3.5 18 4.5-12 4.5 12M5.2 13.5h5.6M15 8h5.5M15 12h5.5M15 16h4"/>',
    star: '<path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17.5 5-4.5 4 3.5 2.5-2 4.5 3.5"/>',
    match: '<rect x="3" y="4" width="7" height="6" rx="1.8"/><rect x="14" y="14" width="7" height="6" rx="1.8"/><rect x="3" y="14" width="7" height="6" rx="1.8"/><rect x="14" y="4" width="7" height="6" rx="1.8"/><path d="M10 7h4M10 17h4"/>',
    blocks: '<rect x="3" y="13" width="8" height="6" rx="1.8"/><rect x="13" y="13" width="8" height="6" rx="1.8"/><rect x="8" y="5" width="8" height="6" rx="1.8"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    undo: '<path d="M9 7 4.5 11.5 9 16M5 11.5h9a5 5 0 0 1 0 10h-2"/>'
  };
  exports.paths = P;
  exports.svg = function (name, cls) {
    return '<svg class="ico' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || "") + "</svg>";
  };
  // The angla.org sign: indigo square with an A (kurso-design m-en).
  exports.mark =
    '<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--en-fill)"/>' +
    '<path d="M9.5 23.5 16 8l6.5 15.5M11.8 18.2h8.4" fill="none" stroke="var(--en-on-fill)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="24.5" cy="23.5" r="1.8" fill="var(--en-on-fill)"/></svg>';
})();
