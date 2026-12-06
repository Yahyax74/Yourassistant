// Sub-requirements: a case counted in a child rolls up to its parent, the parent's
// target follows the sum of its children, and a requirement with no children is
// unchanged. Run: YL_ROOT=/path/to/tree node test/nest.js
const http = require("http"), fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const ROOT = process.env.YL_ROOT || path.resolve(__dirname, "..");
const PORT = parseInt(process.env.YL_PORT || "8144", 10);
const SHOTS = process.env.YL_SHOTS || path.resolve(__dirname, "shots");
fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css" };
function serve() { return new Promise((res) => { const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split("?")[0]); if (p === "/") p = "/index.html"; const f = path.join(ROOT, p); fs.readFile(f, (e, d) => { if (e) { rs.writeHead(404); rs.end("no"); return; } rs.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); rs.end(d); }); }); s.listen(PORT, () => res(s)); }); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(n, ok, d) { results.push({ n, ok: !!ok }); console.log((ok ? "PASS " : "FAIL ") + n + (d !== undefined && d !== "" ? "  [" + String(d).slice(0, 170) + "]" : "")); }
function seed() {
  const lb = { id: "lbN", name: "Emergency", place: "ED", start: "2026-10-01", end: "2026-12-31", archived: false, created: 1, updated: 1 };
  const reqs = [
    { id: "rTr", lb: "lbN", title: "Trauma", target: 5, notes: "", type: "count", min: "", order: 0, updated: 1 },
    { id: "rRTA", lb: "lbN", title: "RTA", target: 3, notes: "", type: "count", min: "", order: 0, updated: 1, parent: "rTr" },
    { id: "rDT", lb: "lbN", title: "DT", target: 2, notes: "", type: "count", min: "", order: 1, updated: 1, parent: "rTr" },
    { id: "rCh", lb: "lbN", title: "Chest pain", target: 5, notes: "", type: "count", min: "", order: 1, updated: 1 },
  ];
  const mk = (i, rq) => ({ id: "c" + i, date: "2026-11-0" + ((i % 9) + 1), tag: "E10" + i, age: "30", sex: "M", setting: "Ward", cc: "Trauma", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "Dx" + i, notes: "", created: i, updated: i, lbk: rq ? [{ l: "lbN", r: rq, t: 1 }] : [] });
  return { lb: { logbooks: [lb], reqs }, cases: [mk(1, "rDT"), mk(2, "rCh"), mk(3, ""), mk(4, "")] };
}
(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] });
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  await page.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  const d = seed();
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem("wardlog.mode", "form"); localStorage.setItem("wardlog.v1", JSON.stringify(x.cases)); localStorage.setItem("wardlog.lb", JSON.stringify(x.lb)); }, d);
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())); } catch (e) {} });
  const sleep2 = async () => sleep(280);
  const shot = async (n) => { await sleep2(); await page.screenshot({ path: path.join(SHOTS, n + ".png") }); };
  const click = async (sel) => { const ok = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel); await sleep2(); return ok; };
  const txt = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ""; }, sel);
  const lbdata = () => page.evaluate(() => JSON.parse(localStorage.getItem("wardlog.lb")));

  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); }); await sleep2();
  await click('[data-lb="open"][data-l="lbN"]');
  const home = await txt("#lbsheet");
  await shot("n1-nested-home");

  check("N1 parent reads the rolled-up count", /Trauma[\s\S]{0,60}1\/5/.test(home), (home.match(/Trauma[\s\S]{0,40}/) || [""])[0].replace(/\n/g, " "));
  check("N2 child reads its own count", /DT[\s\S]{0,40}1\/2/.test(home), "");
  check("N3 children are indented rows", (await page.$$("#lbsheet .lbr.lbkid")).length === 2, (await page.$$("#lbsheet .lbr.lbkid")).length);
  check("N4 parent is a heading, not a tappable count row", (await page.$$("#lbsheet .lbr.lbgrp")).length === 1, (await page.$$("#lbsheet .lbr.lbgrp")).length);
  const flat = await page.evaluate(() => { const rows = [...document.querySelectorAll("#lbsheet .lbr")]; const r = rows.find((x) => /Chest pain/.test(x.innerText)); return r ? { cls: r.className, text: r.innerText.replace(/\n/g, " ") } : null; });
  check("N5 flat requirement looks like today", flat && !/lbkid|lbgrp/.test(flat.cls) && /1\/5/.test(flat.text), flat && flat.cls + " | " + flat.text);
  check("N6 header counts units, not headings", /0 of 3 requirements done/.test(home), (home.match(/\d of \d requirements done/) || [""])[0]);

  // parent page
  await click('[data-lb="rqopen"][data-r="rTr"]');
  const pv = await txt("#lbsheet");
  check("N7 parent page shows the roll-up", /1 of 5 counted/.test(pv), (pv.match(/\d of \d counted/) || [""])[0]);
  check("N8 parent page lists its sub-requirements", /RTA/.test(pv) && /DT/.test(pv) && /Sub-requirements|sub-requirement/i.test(pv), "");
  check("N9 add a sub-requirement is offered", await page.evaluate(() => !!document.querySelector('[data-lb="addsub"]')), null);
  await shot("n2-parent-page");

  // target disagreement offers one tap to the sum
  await page.evaluate(() => { const x = JSON.parse(localStorage.getItem("wardlog.lb")); x.reqs.find((r) => r.id === "rTr").target = 9; localStorage.setItem("wardlog.lb", JSON.stringify(x)); });
  await page.reload({ waitUntil: "networkidle2" }); await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); }); await sleep2();
  await click('[data-lb="open"][data-l="lbN"]'); await click('[data-lb="rqopen"][data-r="rTr"]');
  const setchip = await page.evaluate(() => { const b = document.querySelector('[data-lb="setneed"]'); return b ? b.innerText.trim() : ""; });
  check("N10 a parent whose target disagrees offers the sum", /Set to 5/.test(setchip), setchip);
  await click('[data-lb="setneed"]');
  const after = (await lbdata()).reqs.find((r) => r.id === "rTr");
  check("N11 the tap sets the parent to the children's sum", after.target === 5, after.target);

  // a case tied straight to the parent still counts for it
  await page.evaluate(() => { const x = JSON.parse(localStorage.getItem("wardlog.v1")); x.push({ id: "c9", date: "2026-11-09", tag: "E109", age: "44", sex: "F", setting: "Ward", cc: "Trauma", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "Dx9", notes: "", created: 9, updated: 9, lbk: [{ l: "lbN", r: "rTr", t: 1 }] }); localStorage.setItem("wardlog.v1", JSON.stringify(x)); });
  await page.reload({ waitUntil: "networkidle2" }); await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); }); await sleep2();
  await click('[data-lb="open"][data-l="lbN"]');
  const home2 = await txt("#lbsheet");
  check("N12 a direct case counts toward the parent too", /Trauma[\s\S]{0,60}2\/5/.test(home2), "");

  // add a sub-requirement through the composer
  await click('[data-lb="rqopen"][data-r="rTr"]'); await click('[data-lb="addsub"]');
  const under = await txt("#lbsheet");
  check("N13 the composer says which heading it adds under", /Under Trauma/.test(under), (under.match(/Under [^\n]*/) || [""])[0]);
  await page.evaluate(() => { const e = document.getElementById("nrt"); if (e) { e.value = "Falls"; e.dispatchEvent(new Event("input", { bubbles: true })); } });
  await click('[data-lb="addone"]');
  const added = (await lbdata()).reqs.find((r) => r.title === "Falls");
  check("N14 the new requirement is a child of the heading", added && added.parent === "rTr", added && added.parent);
  check("N15 the parent target rose to fit the new child", (await lbdata()).reqs.find((r) => r.id === "rTr").target === 6, (await lbdata()).reqs.find((r) => r.id === "rTr").target);

  // move a child back out
  await page.evaluate(() => { const sh = document.getElementById("lbsheet"); if (sh) sh.scrollTop = 0; });
  await click('[data-lb="back"]'); await click('[data-lb="rqopen"][data-r="rRTA"]');
  check("N16 a child page offers moving out", await page.evaluate(() => !!document.querySelector('[data-lb="moveout"]')), null);
  await click('[data-lb="moveout"]');
  const moved = (await lbdata()).reqs.find((r) => r.id === "rRTA");
  check("N17 moving out makes it a top-level requirement", moved && !moved.parent, moved && moved.parent);

  // deleting a heading keeps its children
  await click('[data-lb="rqopen"][data-r="rTr"]');
  await page.evaluate(() => { const b = document.querySelector('[data-lb="delrq"]'); if (b) b.click(); });
  await sleep2();
  const msg = await page.evaluate(() => document.body.innerText);
  check("N18 deleting a heading says what happens to its children", /move up to the top level/.test(msg), (msg || "").replace(/\n/g, " ").slice(0, 120));

  // the print page carries the nesting too
  await page.reload({ waitUntil: "networkidle2" }); await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); }); await sleep2();
  await click('[data-lb="open"][data-l="lbN"]'); await click('[data-lb="more"]'); await click('[data-lb="printcopy"]');
  const phtml = await page.evaluate(() => { const e = document.getElementById("printview"); return e ? e.innerHTML : ""; });
  check("N19 the printed page indents a child row", /padding-left:18px/.test(phtml), phtml.indexOf("padding-left:18px"));
  check("N20 the printed page marks a heading as a roll-up", /Includes its sub-requirements/.test(phtml), "");
  await shot("n3-print");
  check("N21 no page errors", errs.length === 0, errs.join(" | "));

  // a case tied straight to a heading must not drop out of the summary when the heading gains a child
  const seed2 = {
    lb: { logbooks: [{ id: "lbQ", name: "Surgery", place: "", start: "", end: "", archived: false, created: 1, updated: 1 }], reqs: [
      { id: "qTr", lb: "lbQ", title: "Trauma", target: 2, notes: "", type: "count", min: "", order: 0, updated: 1 },
      { id: "qCh", lb: "lbQ", title: "Chest pain", target: 5, notes: "", type: "count", min: "", order: 1, updated: 1 },
    ] },
    cases: [
      { id: "q1", date: "2026-11-02", tag: "S1", age: "30", sex: "M", setting: "Ward", cc: "Trauma", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "D", notes: "", created: 1, updated: 1, lbk: [{ l: "lbQ", r: "qTr", t: 1 }] },
      { id: "q2", date: "2026-11-03", tag: "S2", age: "31", sex: "F", setting: "Ward", cc: "Chest pain", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "D", notes: "", created: 2, updated: 2, lbk: [{ l: "lbQ", r: "qCh", t: 1 }] },
    ],
  };
  await page.evaluate((x) => { localStorage.setItem("wardlog.v1", JSON.stringify(x.cases)); localStorage.setItem("wardlog.lb", JSON.stringify(x.lb)); }, seed2);
  await page.reload({ waitUntil: "networkidle2" }); await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); }); await sleep2();
  await click('[data-lb="open"][data-l="lbQ"]');
  const h1 = await txt("#lbsheet");
  const n1 = parseInt((h1.match(/(\d+) of \d+ cases? counted/) || [0, "0"])[1], 10);
  await shot("n8-before-child");
  await click('[data-lb="rqopen"][data-r="qTr"]'); await click('[data-lb="addsub"]');
  await page.evaluate(() => { const e = document.getElementById("nrt"); if (e) { e.value = "RTA"; e.dispatchEvent(new Event("input", { bubbles: true })); } });
  await click('[data-lb="addone"]'); await click('[data-lb="back"]'); await click('[data-lb="back"]');
  const h2 = await txt("#lbsheet");
  const n2 = parseInt((h2.match(/(\d+) of \d+ cases? counted/) || [0, "0"])[1], 10);
  check("N22 a direct case stays in the header total when the heading gains a child", n2 === n1, n1 + " -> " + n2);
  check("N23 the heading row says the case is counted there", /counted directly in this heading/.test(h2), (h2.match(/\d+ cases? (?:is|are) counted directly[^\n]*/) || [""])[0]);
  const row2 = await page.evaluate(() => { const r = [...document.querySelectorAll("#lbsheet .lbr.lbgrp")][0]; return r ? r.innerText.replace(/\n/g, " ") : ""; });
  check("N24 the heading row's denominator is its children's sum, not the stale stored target", /1\/1/.test(row2), row2);
  await page.evaluate(() => { const x = JSON.parse(localStorage.getItem("wardlog.lb")); x.reqs.find((r) => r.id === "qTr").target = 7; localStorage.setItem("wardlog.lb", JSON.stringify(x)); });
  await page.reload({ waitUntil: "networkidle2" }); await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); }); await sleep2();
  await click('[data-lb="open"][data-l="lbQ"]'); await click('[data-lb="rqopen"][data-r="qTr"]');
  check("N25 a stored target stale from an older logbook is still reachable as Set to N", await page.evaluate(() => { const b = document.querySelector('[data-lb="setneed"]'); return b ? b.innerText.trim() : ""; }) !== "", await page.evaluate(() => { const b = document.querySelector('[data-lb="setneed"]'); return b ? b.innerText.trim() : ""; }));
  await click('[data-lb="back"]');
  await shot("n9-after-child");

  const bad = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - bad.length) + "/" + results.length + " checks passed");
  await browser.close(); srv.close();
  process.exit(bad.length ? 1 : 0);
})();
