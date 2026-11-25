/*\
title: $:/plugins/angla-kurso/ekzercoj/navigado.js
type: application/javascript
module-type: startup

One page at a time, like a website: in reader mode, following a link replaces
the open page instead of stacking tiddlers, and scrolls to the top. With the
editing tools on (Ctrl+Alt+E), TiddlyWiki's usual story stack is back.

\*/
(function () {
  "use strict";
  exports.name = "angla-navigado";
  exports.after = ["story"];
  exports.platforms = ["browser"];
  exports.synchronous = true;
  exports.startup = function () {
    $tw.hooks.addHook("th-navigating", function (event) {
      if ($tw.wiki.getTiddlerText("$:/state/angla-kurso/redakto") === "jes") return event;
      var to = event.navigateTo;
      if (to) {
        $tw.wiki.addTiddler({ title: "$:/StoryList", list: [to] });
        window.scrollTo(0, 0);
      }
      return event;
    });
  };
})();
