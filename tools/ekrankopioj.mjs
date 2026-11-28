// ekrankopioj: plays the built wiki in headless Chromium over the DevTools
// protocol. It answers activities of each kind on the stage, checks progress
// survives a reload, reader mode for visitors and ?redakti for Joop, an old
// permalink and the arrival from esperanto-kurso.net, the learner's rating
// (stored, kept over a reload, shown in the header, steering the map), a repetition
// session (words and exercises, kept over a reload, a backup back after Forigi), and saves screenshots on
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
// A fresh profile every run: progress left from an earlier run changes what the
// rating and the repetition checks see.
fs.rmSync(profile, { recursive: true, force: true });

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
  const takso = `(() => { let s = null; try { s = JSON.parse(localStorage.getItem('angla-kurso/takso')); } catch (e) {} const t = $tw.wiki.getTiddler('$:/temp/angla-kurso/takso'); const c = document.querySelector('.sh .who .chip.lvl'); return { n: s ? s.n : 0, r: s ? Math.round(s.r) : 0, mirror: t ? t.fields.respondoj : '', chip: c ? c.textContent : '' }; })()`;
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

  // Repetition: the count in the header, a session of words and exercises,
  // kept over a reload, and a backup that brings everything back after Forigi.
  const srs = `$tw.modules.execute('$:/plugins/angla-kurso/ekzercoj/ripetoj-starto.js')`;
  const rp = `(() => { let s = null; try { s = JSON.parse(localStorage.getItem('angla-kurso/ripetoj')); } catch (e) {} const t = $tw.wiki.getTiddler('$:/temp/angla-kurso/ripetoj'); const c = document.querySelector('.sh .ak-ripetoj-chip'); return { known: s ? Object.keys(s.c).length : 0, nun: t ? +t.fields.nun : -1, konataj: t ? +t.fields.konataj : -1, chip: c ? c.textContent : '', ex: $tw.wiki.filterTiddlers('[prefix[$:/state/angla-kurso/progreso/]]').length }; })()`;
  const deck = await evaluate(`(() => { const k = ${srs}.kartoj($tw.wiki); const ids = Object.keys(k.byId); const has = (p) => ids.filter(i => i.startsWith(p)).length; return { size: k.size, b2: has('v>vortoj-b2/'), c1: has('v>vortoj-c1/'), ak: has('v>fako-akademiaj-vortoj/'), sano: has('v>fako-sano/vortoj/'), c2: has('v>vortoj-c2/'), a0: has('v>vortoj-a0-'), sci: ['scienca-sinteno', 'metodo', 'publikigi', 'medicino', 'biologio', 'fiziko', 'komputiko'].reduce((n, f) => n + has('v>fako-' + f + '/vortoj/'), 0), b1: ['butiko', 'kafejo', 'akceptejo', 'liverado', 'purigado', 'telefona-helpo'].reduce((n, f) => n + has('v>fako-' + f + '/vortoj/'), 0), e: has('e:') }; })()`);
  check(`ripetoj: ${deck.size} kartoj (${deck.e} ekzercoj; vortoj A0 ${deck.a0}, B2 ${deck.b2}, C1 ${deck.c1}, C2 ${deck.c2}, akademiaj ${deck.ak}, sano ${deck.sano}, scienco C2 ${deck.sci}, laboroj B1 ${deck.b1})`, deck.a0 > 100 && deck.b1 > 100 && deck.b2 > 50 && deck.c1 > 50 && deck.c2 > 50 && deck.ak > 20 && deck.sano > 20 && deck.sci > 100 && deck.e > 100);
  await open("Bonvenon");
  await sleep(300);
  const rp0 = await evaluate(rp);
  check(`ripetoj: la kapo montras ${rp0.chip}; ${rp0.known} kartoj el la ekzercoj`, rp0.nun > 0 && rp0.chip === String(rp0.nun) && rp0.known >= 5 && rp0.known === rp0.konataj);
  // An advanced learner, so that the window brings C1 words as well as exercises.
  await evaluate(`$tw.wiki.addTiddler({ title: '$:/temp/angla-kurso/takso', type: 'application/json', text: JSON.stringify({ r: 1900, rd: 60, vol: 0.06, n: 99, hist: [] }), takso: '1900', devio: '60', nivelo: 'C1', lokita: 'jes', respondoj: '99' }); true`);
  await open("Ripetoj");
  const card = () => evaluate(`(() => { const s = document.querySelector('.ak-ripetoj'); if (!s) return { none: true }; if (s.querySelector('.ak-fino')) return { end: true }; return { vorto: !!s.querySelector('.ak-vorto'), front: (s.querySelector('.ak-karto') || {}).textContent || '' }; })()`);
  let words = 0, exercises = 0, shotWord = false;
  for (let i = 0; i < 14; i++) {
    const c = await card();
    if (c.none || c.end) break;
    if (c.vorto) {
      if (!shotWord) await shot("13-ripeto-vorto", false);
      await evaluate(`document.querySelector('.ak-ripetoj .ak-vorto .dock .btn.big').click(); true`);
      await sleep(250);
      const grades = await evaluate(`[...document.querySelectorAll('.ak-ripetoj .ak-notoj button')].map(b => b.textContent)`);
      if (!shotWord) {
        check(`ripeto de vorto: "${c.front}", kvar notoj (${grades.join(" · ")})`, grades.length === 4 && grades[0].startsWith("Ankoraŭ ne") && grades[3].startsWith("Facile"));
        await shot("14-ripeto-notoj", false);
        shotWord = true;
      }
      await evaluate(`document.querySelector('.ak-ripetoj .ak-n3').click(); true`);
      words++;
    } else {
      await evaluate(`(() => { const cur = document.querySelector('.ak-ripetoj .ak-ero'); const inp = cur.querySelector('input'); if (inp) { inp.value = 'x'; inp.dispatchEvent(new Event('input', { bubbles: true })); } else { const t = cur.querySelector('.tiles .tile, .bank .tile'); if (t) t.click(); } cur.querySelector('.dock .btn.big').click(); return true; })()`);
      await sleep(250);
      await evaluate(`document.querySelector('.ak-ripetoj .ak-ero .dock .btn.big').click(); true`);
      exercises++;
    }
    await sleep(250);
  }
  const rp1 = await evaluate(rp);
  check(`ripetoj: ${words} vortoj kaj ${exercises} ekzercoj, ${rp1.known} kartoj konataj`, words >= 1 && exercises >= 1 && rp1.known > rp0.known && rp1.known === rp1.konataj);
  await load(page);
  const rp2 = await evaluate(rp);
  check(`ripetoj post reŝargo: ${rp2.known} kartoj, ${rp2.nun} por hodiaŭ`, rp2.known === rp1.known && rp2.konataj === rp1.known && rp2.nun >= 0);
  await open("Ripetoj");
  const again = await card();
  check("ripetoj post reŝargo: la sesio daŭras", !again.none);
  await shot("15-ripetoj", false);
  // Backup round trip: save, forget everything, take it back.
  const backup = await evaluate(`${srs}.eksporti($tw.wiki)`);
  await open("Mia progreso");
  const sk = await evaluate(`document.querySelectorAll('.ak-sekurkopio button').length`);
  await evaluate(`[...document.querySelectorAll('.tc-story-river button')].find(b => b.textContent.includes('Forigi mian progreson')).click(); true`);
  await sleep(400);
  const rp3 = await evaluate(rp);
  check(`Forigi: ripetoj kaj ekzercoj forgesitaj (${rp3.known}, ${rp3.konataj}, ${rp3.ex})`, rp3.known === 0 && rp3.konataj === 0 && rp3.ex === 0);
  const imp = await evaluate(`${srs}.importi($tw.wiki, ${JSON.stringify(backup)})`);
  await sleep(300);
  const rp4 = await evaluate(rp);
  check(`kopio: ${sk} butonoj; restarigitaj ${imp.kartoj} kartoj kaj ${imp.ekzercoj} ekzercoj`, sk === 2 && rp4.known === rp2.known && rp4.ex === rp2.ex && imp.ekzercoj === rp2.ex);

  // An old permalink of a dropped page shows its replacement.
  await load(page + "#Lerni%20la%20alfabeton%20-%20A");
  const alias = await evaluate(`document.querySelector('.tc-story-river').textContent.includes('Literoj')`);
  check("malnova ligilo #Lerni la alfabeton - A → Literoj kaj sonoj", alias);

  // The A0 starter level: its page lists the word pages and the six sets; the
  // old Saluti page now shows the greetings page with its pronunciations; a
  // greetings item can be answered.
  await setView(PHONE, false);
  await open("A0");
  const a0 = await evaluate(`(() => { const r = document.querySelector('.tc-story-river'); const hrefs = [...r.querySelectorAll('a')].map(a => decodeURIComponent(a.getAttribute('href') || '')); return { sets: new Set(hrefs.filter(h => h.includes('Ekzercoj - '))).size, words: new Set(hrefs.filter(h => h.includes('Vortoj A0 - '))).size }; })()`);
  check(`nivelpaĝo A0: ${a0.sets} aroj, ${a0.words} ligiloj al vortoj A0`, a0.sets >= 6 && a0.words >= 4);
  await shot("16-nivelo-a0");
  await open("Saluti");
  const sal = await evaluate(`document.querySelector('.tc-story-river').textContent.includes('Saluti kaj prezenti')`);
  await open("Vortoj A0 - Saluti kaj prezenti - Saluti");
  const pr0 = await evaluate(`document.querySelectorAll('.tc-story-river .ak-prononcoj').length`);
  check(`malnova paĝo Saluti → Vortoj A0; la unua punkto havas ${pr0} prononcojn`, sal && pr0 >= 2);
  await shot("17-saluti");
  await reopen("Ekzercoj - Saluti A0");
  const r6 = await act(`tile('Good morning!').click(); btn.click();`);
  check("saluti A0: Good morning! estas ĝusta", r6.dock.includes("right"));
  await shot("18-saluti-a0", false);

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
