// kontrasto: the colour pairs angla.org's stylesheet uses, checked in both themes
// from the shared tokens (wiki/plugins/angla-kurso/tokens.css, a verbatim copy
// of kurso-design's tokens.css). The same method as kurso-design's
// tools/contrast.py: WCAG relative luminance, 7:1 for all text, 3:1 for control
// edges and meaningful icons. The design's own pairs come first; below them the
// pairs that only angla.org's components add. Exit 1 on any failure, and when
// the copy of tokens.css differs from ~/Projects/kurso-design/tokens.css.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./gramatiko.mjs";

const TOKENS = path.join(ROOT, "wiki", "plugins", "angla-kurso", "tokens.css");
const DESIGN_TOKENS = path.join(ROOT, "..", "kurso-design", "tokens.css");
const TEXT = 7, EDGE = 3;

const DESIGN = [
  ["ink", "paper", TEXT], ["ink", "surface", TEXT], ["ink", "sunk", TEXT], ["ink", "en-tint", TEXT],
  ["ink", "right-tint", TEXT], ["ink", "wrong-tint", TEXT], ["ink", "note-tint", TEXT],
  ["ink-muted", "paper", TEXT], ["ink-muted", "surface", TEXT], ["ink-muted", "sunk", TEXT],
  ["ink-muted", "right-tint", TEXT], ["ink-muted", "wrong-tint", TEXT],
  ["en-text", "paper", TEXT], ["en-text", "surface", TEXT], ["en-text", "en-tint", TEXT], ["en-on-fill", "en-fill", TEXT],
  ["right-text", "right-tint", TEXT], ["right-text", "surface", TEXT], ["wrong-text", "wrong-tint", TEXT],
  ["wrong-text", "surface", TEXT], ["note-text", "note-tint", TEXT],
  ["edge", "paper", EDGE], ["edge", "surface", EDGE], ["en-fill", "paper", EDGE], ["en-fill", "surface", EDGE],
  ["en-line", "paper", EDGE], ["en-line", "surface", EDGE], ["en-line", "sunk", EDGE], ["en-on-fill", "en-line", EDGE],
  ["eo-line", "surface", EDGE], ["right-edge", "surface", EDGE], ["wrong-edge", "surface", EDGE],
  ["surface", "right-edge", EDGE], ["surface", "wrong-edge", EDGE], ["edge", "sunk", EDGE],
  ["star-edge", "paper", EDGE], ["star-edge", "surface", EDGE],
];
// Pairs angla.org's components add.
const OURS = [
  ["en-fill", "en-on-fill", TEXT, "button text on the inverted 'next' button, the next card's icon"],
  ["right-tint", "right-text", TEXT, "Daŭrigi on the 'right' dock"],
  ["wrong-tint", "wrong-text", TEXT, "Daŭrigi on the 'wrong' dock"],
  ["ink-muted", "en-tint", TEXT, "small line in the practice card"],
  ["en-text", "en-tint", TEXT, "header place you are on"],
  ["eo-line", "surface", EDGE, "the Esperanto line in the footer strip and way-back card"],
  ["en-fill", "en-tint", EDGE, "practice card icon tile"],
];

function block(css, re) {
  const m = css.match(new RegExp(re.source + String.raw`\s*\{([\s\S]*?)\n\s*\}`));
  if (!m) throw new Error(`tokens.css: no block ${re}`);
  return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})\s*;/g)].map((x) => [x[1], x[2]]));
}
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const css = fs.readFileSync(TOKENS, "utf8");
let fails = 0;
if (fs.existsSync(DESIGN_TOKENS) && fs.readFileSync(DESIGN_TOKENS, "utf8") !== css) {
  console.log("MALBONE: tokens.css ne plu egalas al kurso-design/tokens.css (kopiu ĝin denove)");
  fails++;
}
const light = block(css, /(?:^|\n):root/);
const dark = { ...light, ...block(css, /:root\[data-theme="dark"\]/) };
for (const [fg, bg, need, use] of [...DESIGN, ...OURS]) {
  for (const [name, t] of [["hela", light], ["malhela", dark]]) {
    const r = ratio(t[fg], t[bg]);
    if (r < need) {
      fails++;
      console.log(`MALBONE ${name}: --${fg} sur --${bg} ${r.toFixed(2)} < ${need}${use ? " (" + use + ")" : ""}`);
    }
  }
}
console.log(`kontrasto: ${(DESIGN.length + OURS.length) * 2} kontroloj, ${fails} malbonaj`);
process.exit(fails ? 1 : 0);
