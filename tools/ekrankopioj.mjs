// ekrankopioj: plays the built wiki in headless Chromium over the DevTools
// protocol. It answers activities of each kind on the stage, checks progress
// survives a reload, reader mode for visitors and ?redakti for Joop, an old
// permalink and the arrival from esperanto-kurso.net, the learner's rating
// (stored, kept over a reload, shown in the header, steering the map), and saves screenshots on
// a phone and a desktop, in light and dark. Visitors leave a clean wiki (no
// unsaved-changes prompt); a real edit under ?redakti still warns.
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
const profile = path.join(outDir, ".profilo");

const chrome = spawn(
  "chromium",
  ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"],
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
let jsErrors = 0;
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && m.params.type === "error")) jsErrors++;
  if (m.method === "Runtime.exceptionThrown") console.log("JS-eraro:", m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") console.log("konzolo:", m.params.args.map((a) => a.value ?? a.description).join(" "));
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
  if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || expr);
  return r.result.value;
};

const PHONE = { width: 390, height: 844, mobile: true };
const DESK = { width: 1280, height: 860, mobile: false };
let view = PHONE;
let dark = false;
const setView = async (v, d) => {
  view = v;
  dark = d;
  await send("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: 1, mobile: v.mobile });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: d ? "dark" : "light" }] });
  await sleep(300);
};
const shot = async (name, full = true) => {
  let height = view.height;
  if (full) height = Math.min(4000, Math.max(view.height, await evaluate("document.documentElement.scrollHeight")));
  const { data } = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: view.width, height, scale: 1 },
  });
  const file = `${view === PHONE ? "telefono" : "labortablo"}-${dark ? "malhela" : "hela"}-${name}.png`;
  fs.writeFileSync(path.join(outDir, file), Buffer.from(data, "base64"));
  console.log("ekrankopio:", file);
};
const open = async (title) => {
  await evaluate(`$tw.wiki.addTiddler({title: "$:/StoryList", list: ${JSON.stringify("[[" + title + "]]")}}); window.scrollTo(0,0); true`);
  await sleep(700);
};
const reopen = async (title) => {
  await open("Bonvenon");
  await open(title);
};
const load = async (url) => {
  await send("Page.navigate", { url });
  await sleep(3500);
};
// Answer the current activity on the stage.
const act = (js) =>
  evaluate(`(async () => {
    const cur = [...document.querySelectorAll('.ak-ero')].find(e => !e.hidden);
    const btn = cur.querySelector('.dock .btn.big');
    const typeIn = (inp, v) => { inp.value = v; inp.dispatchEvent(new Event('input', {bubbles:true})); };
    const tile = (label) => [...cur.querySelectorAll('.tile')].find(t => t.firstChild.nodeValue === label && !t.disabled);
    ${js}
    await new Promise(r => setTimeout(r, 250));
    return { dock: cur.querySelector('.dock').className, text: cur.querySelector('.dock').textContent };
  })()`);
const next = () => evaluate(`(() => { const cur = [...document.querySelectorAll('.ak-ero')].find(e => !e.hidden); cur.querySelector('.dock .btn.big').click(); return true; })()`);

const results = [];
// Leaving the page: what TiddlyWiki's beforeunload would say (nothing = no prompt).
const leave = () => evaluate(`({ n: $tw.saverHandler.numChanges, prompt: window.onbeforeunload ? window.onbeforeunload({}) || "" : "" })`);
const check = (name, ok) => results.push(`${ok ? "bone" : "MALBONE"}: ${name}`);

try {
  await send("Page.enable");
  await send("Runtime.enable");
  await setView(PHONE, false);
  await load(page);

  // Reader mode: no editing tools for visitors.
  const hidden = await evaluate(`getComputedStyle(document.querySelector('.tc-tiddler-controls') || document.body).display === 'none' || !document.querySelector('.tc-tiddler-controls')`);
  check("legantoj ne vidas la redaktilojn", hidden);
  const takso = `(() => { let s = null; try { s = JSON.parse(localStorage.getItem('angla-kurso/takso')); } catch (e) {} const t = $tw.wiki.getTiddler('$:/temp/angla-kurso/takso'); const c = document.querySelector('.sh .who .chip'); return { n: s ? s.n : 0, r: s ? Math.round(s.r) : 0, mirror: t ? t.fields.respondoj : '', chip: c ? c.textContent : '' }; })()`;
  const tk0 = await evaluate(takso);
  if (!tk0.n) check(`sen respondoj la kapo montras A0 (${tk0.chip})`, tk0.chip === "A0");

  for (const [v, d] of [[PHONE, false], [DESK, false], [PHONE, true], [DESK, true]]) {
    await setView(v, d);
    await open("Bonvenon");
    await shot("1-hejmo");
    await open("Mapo");
    await shot("2-mapo");
    await open("Gramatiko - Verboj - Perfekto - Daŭro ĝis nun: since kaj for");
    await shot("3-gramatiko");

    await reopen("Ekzercoj - Sonoj");
    await act(`tile('sheep').click();`);
    await shot("4-aktiveco-elektita", false);
    const r1 = await act(`btn.click();`);
    if (!d && v === PHONE) check("aŭskulti + kaheloj: ĝusta respondo", r1.dock.includes("right"));
    await shot("5-aktiveco-gusta", false);

    await reopen("Ekzercoj - Artikoloj");
    await act(`tile('a').click();`);
    await act(`btn.click();`);
    await next();
    const r2 = await act(`tile('a').click(); btn.click();`);
    if (!d && v === PHONE) check("elekto: malĝusta respondo montras la ĝustan (the)", r2.dock.includes("wrong") && r2.text.includes("the"));
    await shot("6-aktiveco-malgusta", false);

    await reopen("Ekzercoj - Prezenco");
    const r3 = await act(`typeIn(cur.querySelector('input'), 'lives'); btn.click();`);
    if (!d && v === PHONE) check("plenigi: 'lives'", r3.dock.includes("right"));
    for (let i = 0; i < 4; i++) {
      await next();
      if (i < 3) await act(`const inp = cur.querySelector('input'); if (inp) { typeIn(inp, 'x'); } else { cur.querySelector('.tile').click(); } btn.click();`);
    }
    await act(`for (const w of ['Where','does','your','brother','work']) tile(w).click();`);
    await shot("7-konstrui-frazon", false);
    const r4 = await act(`btn.click();`);
    if (!d && v === PHONE) check("ordigi: la frazo konstruita", r4.dock.includes("right"));
    await next();
    await sleep(300);
    const fin = await evaluate(`!!document.querySelector('.ak-fino .stamp')`);
    if (!d && v === PHONE) check("la aro finiĝas per la stampo", fin);
    await shot("8-fino", false);
  }

  // Regional pronunciations: every region keeps its row; without voices (headless
  // Chromium has none unless started with --enable-speech-dispatcher) each row
  // says "mankas" and the line under it says so, instead of another accent.
  await setView(PHONE, false);
  await open("Gramatiko - Sonsistemo - Kunfandiĝoj: kie regionoj diferencas");
  const pr = await evaluate(`(() => { const f = [...document.querySelectorAll('.ak-prononcoj')]; const rows = f.flatMap(x => [...x.querySelectorAll('.ak-pr-regiono')]); return { n: f.length, rows: rows.length, silent: rows.filter(r => r.querySelector('button').disabled && r.textContent.includes('mankas')).length, note: f.every(x => !x.querySelector('.ak-pr-mankas').hidden), voices: speechSynthesis.getVoices().length }; })()`);
  check(`prononcoj laŭ regiono: ${pr.n} vicoj, ${pr.rows} regionoj, ${pr.voices} voĉoj`, pr.n >= 6 && pr.rows >= 20 && (pr.voices > 0 || (pr.silent === pr.rows && pr.note)));
  await shot("11-prononcoj");
  await reopen("Ekzercoj - Sonoj laŭ regiono");
  const r5 = await act(`tile('bad').click(); btn.click();`);
  check("sonoj laŭ regiono: bad kun brita voĉo", r5.dock.includes("right") && r5.text.includes("Sudafriko"));

  // Every answer moved the rating; the header shows its level.
  const tk = await evaluate(takso);
  check(`takso post ${tk.n} respondoj: ${tk.r}, kapo ${tk.chip}`, tk.n >= 10 && String(tk.n) === tk.mirror && /^[ABC][0-2]/.test(tk.chip));

  // A visitor who answered and navigated leaves a clean wiki: no unsaved-changes prompt.
  const l1 = await leave();
  check(`legantoj: neniu averto pri nekonservitaj ŝanĝoj (${l1.n} ŝanĝoj)`, l1.n === 0 && !l1.prompt);

  // Progress survives a reload; home shows the next set.
  await setView(PHONE, false);
  await load(page);
  const l2 = await leave();
  check(`post reŝargo kun progreso: neniu averto (${l2.n} ŝanĝoj)`, l2.n === 0 && !l2.prompt);
  const kept = await evaluate(`$tw.wiki.filterTiddlers('[prefix[$:/state/angla-kurso/progreso/]solvita[jes]]').length`);
  check(`progreso post reŝargo (${kept} solvitaj)`, kept >= 3);
  const tk2 = await evaluate(takso);
  check(`takso post reŝargo (${tk2.n} respondoj, ${tk2.chip})`, tk2.n === tk.n && tk2.mirror === String(tk.n) && tk2.chip === tk.chip);
  await open("Mapo");
  const here = await evaluate(`(() => { const h = document.querySelector('.stop.here h3'); return h ? h.textContent : ''; })()`);
  check(`mapo: "Vi estas ĉi tie" ĉe ${here}`, !!here && tk2.chip.startsWith(here));
  await open(here || "A1");
  const lv = await evaluate(`({ next: !!document.querySelector('.ak-por-vi'), sets: [...document.querySelectorAll('.tc-story-river a')].filter(a => decodeURIComponent(a.getAttribute('href') || '').includes('Ekzercoj - ')).length })`);
  check(`nivelpaĝo ${here}: sekva aro kaj ekzercoj`, lv.next && lv.sets > 0);
  await shot("12-nivelo");

  // An old permalink of a dropped page shows its replacement.
  await load(page + "#Lerni%20la%20alfabeton%20-%20A");
  const alias = await evaluate(`document.querySelector('.tc-story-river').textContent.includes('Literoj')`);
  check("malnova ligilo #Lerni la alfabeton - A → Literoj kaj sonoj", alias);

  // Arrival from esperanto-kurso.net, with the way back.
  await load(page + "?de=esperanto-kurso");
  const arr = await evaluate(`!!document.querySelector('.stamp') && [...document.querySelectorAll('a')].some(a => a.href.startsWith('https://esperanto-kurso.net'))`);
  check("alveno el esperanto-kurso.net kun la vojo reen", arr);
  await shot("9-alveno");
  await setView(DESK, true);
  await shot("9-alveno");

  // Joop: ?redakti shows the tools.
  await setView(DESK, false);
  await load(page + "?redakti#Pri%20Angla.org");
  const tools = await evaluate(`!!document.querySelector('.tc-tiddler-controls') && getComputedStyle(document.querySelector('.tc-tiddler-controls')).display !== 'none'`);
  check("?redakti montras la redaktilojn", tools);
  await shot("10-redaktado");
  // A real edit in edit mode still counts and warns before leaving.
  await evaluate(`$tw.wiki.addTiddler({title: "Provo de redakto", text: "x"}); true`);
  await sleep(300);
  const l3 = await leave();
  check("?redakti: vera redakto avertas antaŭ foriro", l3.n > 0 && !!l3.prompt);
  await evaluate(`$tw.wiki.deleteTiddler("Provo de redakto"); $tw.saverHandler.numChanges = 0; $tw.saverHandler.updateDirtyStatus(); true`);
  await load(page + "?redakti=0");
  check(`neniu JS-eraro (${jsErrors})`, jsErrors === 0);
} finally {
  console.log(results.join("\n"));
  ws.close();
  chrome.kill();
}
if (results.some((r) => r.startsWith("MALBONE"))) process.exit(1);
