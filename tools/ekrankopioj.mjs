// ekrankopioj: plays the built wiki in headless Chromium over the DevTools
// protocol: opens pages, answers exercises, reloads to see progress kept in
// localStorage, and saves screenshots.
//
//   node tools/ekrankopioj.mjs <output-dir>
// Needs chromium on PATH and wiki/output/index.html (npm run build).
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./gramatiko.mjs";

const outDir = path.resolve(process.argv[2] || "ekrankopioj");
fs.mkdirSync(outDir, { recursive: true });
const page = "file://" + path.join(ROOT, "wiki", "output", "index.html");
const port = 9300 + Math.floor(Math.random() * 500);

const chrome = spawn(
  "chromium",
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${path.join(outDir, ".profilo")}`,
    "--window-size=1200,1400",
    "about:blank",
  ],
  { stdio: "ignore" },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function target() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const t = list.find((x) => x.type === "page");
      if (t) return t.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error("chromium did not start");
}

const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || expr);
  return r.result.value;
};
const shot = async (name, height = 1400) => {
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height, deviceScaleFactor: 1, mobile: false });
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(outDir, name + ".png"), Buffer.from(data, "base64"));
  console.log("ekrankopio:", name);
};
const open = async (title) => {
  await evaluate(`$tw.wiki.addTiddler({title: "$:/StoryList", list: ${JSON.stringify("[[" + title + "]]")}}); window.scrollTo(0,0); true`);
  await sleep(600);
};

const results = [];
const check = (name, ok) => {
  results.push(`${ok ? "bone" : "MALBONE"}: ${name}`);
};

try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: page });
  await sleep(4000);

  // The sample topic, a level page, the contrast index.
  await open("Gramatiko - Verboj - Perfekto");
  await shot("1-perfekto");
  await open("A2");
  await shot("2-nivelo-A2");
  await open("Kontrasto kun Esperanto");
  await shot("3-kontrasto");
  await open("Gramatiko");
  await shot("4-gramatiko");

  // Exercises: a fill-in (right), a multiple choice (wrong), sentence building (right).
  await open("Ekzerco - Simpla Prezenco");
  const r = await evaluate(`(async () => {
    const box = id => [...document.querySelectorAll('.ak-ekzerco')][id];
    const all = [...document.querySelectorAll('.ak-ekzerco')];
    // prez-04: "He ___ (not / like) coffee." — accepts both forms
    const fill = all[3];
    const inp = fill.querySelector('input');
    inp.value = 'does not like';
    fill.querySelector('.ak-kontroli').click();
    // prez-05: build "Does your sister live in Paris?"
    const order = all[4];
    const tiles = [...order.querySelectorAll('.ak-kahelo')];
    for (const w of ['Does','your','sister','live','in','Paris']) {
      tiles.find(t => t.textContent === w && !t.disabled).click();
    }
    order.querySelector('.ak-kontroli').click();
    await new Promise(r => setTimeout(r, 300));
    return {
      fill: fill.querySelector('.ak-rezulto').textContent,
      order: order.querySelector('.ak-rezulto').textContent,
    };
  })()`);
  check("plenigi: 'does not like' akceptita", r.fill.startsWith("✓"));
  check("ordigi: la frazo konstruita", r.order.startsWith("✓"));
  await shot("5-ekzercoj-prezenco", 1600);

  await open("Ekzerco - Artikoloj");
  const mc = await evaluate(`(async () => {
    const ex = document.querySelectorAll('.ak-ekzerco')[1];
    [...ex.querySelectorAll('.ak-opcio')][0].click(); // "a apple": wrong
    await new Promise(r => setTimeout(r, 300));
    return ex.querySelector('.ak-rezulto').textContent;
  })()`);
  check("elekto: malĝusta respondo montras la ĝustan", mc.startsWith("✗") && mc.includes("an"));
  await shot("6-ekzercoj-artikoloj");

  // Progress survives a reload (browser-storage).
  await sleep(500);
  await send("Page.reload");
  await sleep(4000);
  const kept = await evaluate(`$tw.wiki.filterTiddlers('[prefix[$:/state/angla-kurso/progreso/]]').length`);
  check(`progreso post reŝargo (${kept} ekzercoj)`, kept >= 3);
  await open("Mia progreso");
  await shot("7-mia-progreso", 900);

  // An old angla.org permalink.
  await send("Page.navigate", { url: page + "#Gramatiko%20-%20Verboj%20-%20Prezenco%20Perfekta" });
  await sleep(4000);
  const alias = await evaluate(`document.querySelector('.tc-tiddler-frame .tc-title').textContent.trim()`);
  check(`malnova ligilo #Gramatiko - Verboj - Prezenco Perfekta (${alias})`, alias.includes("Prezenco Perfekta"));
  await shot("8-malnova-ligilo", 1000);
} finally {
  console.log(results.join("\n"));
  ws.close();
  chrome.kill();
}
if (results.some((r) => r.startsWith("MALBONE"))) process.exit(1);
