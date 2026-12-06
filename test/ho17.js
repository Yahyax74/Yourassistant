// 2.16.162: the handover's "cases counted" line must equal the app's logbook sheet
// figure, including a case counted straight on a heading (a requirement that has
// sub-requirements). Also checks a handover link made before this build (no `x`
// field on rows) and that the composer copy is true in every state.
// Run: YL_ROOT=/path/to/tree node test/ho17.js
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib"), puppeteer = require("puppeteer-core");
const ROOT = process.env.YL_ROOT || path.resolve(__dirname, "..");
const PORT = parseInt(process.env.YL_PORT || "8166", 10);
const SHOTS = process.env.YL_SHOTS || path.resolve(__dirname, "shots");
fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css" };
function serve() { return new Promise((res) => { const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split("?")[0]); if (p === "/") p = "/index.html"; const f = path.join(ROOT, p); fs.readFile(f, (e, d) => { if (e) { rs.writeHead(404); rs.end("no"); return } rs.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); rs.end(d) }) }); s.listen(PORT, () => res(s)) }) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(n, ok, d) { results.push({ n, ok: !!ok }); console.log((ok ? "PASS " : "FAIL ") + n + (d ? "  [" + String(d).slice(0, 200) + "]" : "")) }

// Trauma is a heading (target = its children's sum) and also holds one case of its
// own. RTA 1/3, DT 0/2, Stroke 1/2.
//   app: units = leaves (RTA, DT, Stroke) -> 1 of 3 done; sum 1+0+1 = 2, plus the
//        heading's own 1 = 3; tot 3+2+2 = 7  => "3 of 7 cases counted"
//   before this build the handover said "2 of 7"
function seed() {
  const lbN = { id: "lbN", name: "Neurology", place: "Neuro ward", start: "2026-09-01", end: "2026-12-31", archived: false, created: 1, updated: 1 };
  const R = [
    { id: "rTr", lb: "lbN", title: "Trauma", target: 5, notes: "", type: "count", min: "", order: 0, updated: 1 },
    { id: "rRTA", lb: "lbN", title: "RTA", target: 3, notes: "", type: "count", min: "", order: 1, updated: 1, parent: "rTr" },
    { id: "rDT", lb: "lbN", title: "DT", target: 2, notes: "", type: "count", min: "", order: 2, updated: 1, parent: "rTr" },
    { id: "rSt", lb: "lbN", title: "Stroke", target: 2, notes: "", type: "count", min: "", order: 3, updated: 1 },
  ];
  const cases = [];
  const mk = (i, rid) => ({ id: "c" + i, date: "2026-11-0" + (i + 1), tag: "N10" + i, age: String(30 + i), sex: i % 2 ? "M" : "F", setting: "Ward", cc: "Headache", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "Diagnosis " + i, notes: "", created: i, updated: i, lbk: rid ? [{ l: "lbN", r: rid, t: 1 }] : [] });
  cases.push(mk(0, "rTr"));   // straight on the heading
  cases.push(mk(1, "rRTA"));  // in a child
  cases.push(mk(2, "rSt"));
  return { lb: { logbooks: [lbN], reqs: R }, cases };
}
async function boot(browser) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  await page.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  const d = seed();
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem("wardlog.mode", "form"); localStorage.setItem("wardlog.v1", JSON.stringify(x.cases)); localStorage.setItem("wardlog.lb", JSON.stringify(x.lb)) }, d);
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())) } catch (e) {} });
  return { page, errs };
}
async function openSheet(page) {
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click() }); await sleep(350);
  await page.evaluate(() => { const b = document.querySelector('[data-lb="open"][data-l="lbN"]'); if (b) b.click() }); await sleep(350);
}
async function makeLink(page, strip) {
  await page.evaluate(() => { const b = document.querySelector('[data-lb="more"]'); if (b) b.click() }); await sleep(300);
  await page.evaluate(() => { const b = document.querySelector('[data-lb="hand"]'); if (b) b.click() }); await sleep(300);
  await page.evaluate(() => { const b = document.querySelector('[data-xact="lbhcreate"]'); if (b) b.click() }); await sleep(600);
  const url = await page.evaluate(() => document.getElementById("ho-url").value);
  if (!strip) return url;
  // a link made by the build before this one: same payload without the `x` field
  const [base, code] = url.split("#l=");
  const o = JSON.parse(zlib.inflateRawSync(Buffer.from(code.slice(1), "base64url")).toString("utf8"));
  o.reqs.forEach((q) => { delete q.x });
  const old = "z" + zlib.deflateRawSync(Buffer.from(JSON.stringify(o), "utf8")).toString("base64url");
  return base + "#l=" + old;
}
async function openReceiver(browser, url) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  await page.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(url, { waitUntil: "networkidle2" });
  await page.waitForFunction(() => /Logbook from a trainee/.test(document.body.innerText), { timeout: 8000 });
  return { page, errs };
}
const casesLine = (t) => { const m = t.match(/(\d+) of (\d+) cases? counted/); return m ? m[1] + " of " + m[2] : "none" };
(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] });
  try {
    const { page, errs } = await boot(browser);
    await openSheet(page);
    const sheetTxt = await page.evaluate(() => document.getElementById("lbsheet").innerText);
    const appLine = casesLine(sheetTxt);
    check("H1 app sheet counts the heading's own case", appLine === "3 of 7", appLine);
    const headingRow = await page.evaluate(() => { const r = [...document.querySelectorAll("#lbsheet .lbr.lbgrp")].map((x) => x.innerText.replace(/\n/g, " ")); return r.join(" / ") });
    check("H2 the heading row shows 2/5 (its own case plus the child's)", /2\/5/.test(headingRow), headingRow);
    await page.screenshot({ path: path.join(SHOTS, "h1-app-sheet.png"), fullPage: false });

    const url = await makeLink(page, false);
    const { page: rp, errs: rerrs } = await openReceiver(browser, url);
    const recTxt = await rp.evaluate(() => document.querySelector(".sheetbody").innerText);
    const recLine = casesLine(recTxt);
    check("H3 receiver line equals the app's line", recLine === appLine, recLine + " vs " + appLine);
    check("H4 receiver requirements line unchanged", /0 of 3 requirements? done/.test(recTxt), (recTxt.match(/\d of \d requirements? done/) || [""])[0]);
    await rp.screenshot({ path: path.join(SHOTS, "h2-handover-screen.png") });

    await rp.evaluate(() => { window.print = function () {} });
    await rp.evaluate(() => { const b = document.querySelector('[data-xact="lbhprint"]'); b.click() }); await sleep(250);
    await rp.emulateMediaType("print"); await sleep(200);
    await rp.screenshot({ path: path.join(SHOTS, "h3-handover-print.png") });
    const prTxt = await rp.evaluate(() => document.getElementById("printview").innerText);
    check("H5 print still lists the heading and its own case row", /Trauma/.test(prTxt) && /N100/.test(prTxt), prTxt.split("\n").slice(0, 3).join(" / "));
    await rp.emulateMediaType("screen");
    check("H6 no page errors (receiver)", rerrs.length === 0, rerrs.join(" | "));

    // a link made before this build: same figure, worked out from the rows alone
    await page.evaluate(() => { const b = document.querySelector('[data-xact="hoclose"]'); if (b) b.click() }); await sleep(250);
    const oldUrl = await makeLink(page, true);
    const { page: op } = await openReceiver(browser, oldUrl);
    const oldLine = casesLine(await op.evaluate(() => document.querySelector(".sheetbody").innerText));
    check("H7 a pre-2.16.162 link shows the same figure", oldLine === appLine, oldLine + " vs " + appLine);
    await op.screenshot({ path: path.join(SHOTS, "h4-old-link.png") });

    // composer copy is true in every state
    await page.evaluate(() => { const b = document.querySelector('[data-xact="hoclose"]'); if (b) b.click() }); await sleep(250);
    await page.evaluate(() => { const b = document.querySelector('#lbsheet [data-lb="back"]'); if (b) b.click() }); await sleep(300);
    await page.evaluate(() => { const b = document.querySelector('[data-lb="rqopen"][data-r="rTr"]'); if (b) b.click() }); await sleep(300);
    await page.evaluate(() => { const b = document.querySelector('[data-lb="addsub"]'); if (b) b.click() }); await sleep(300);
    const addTxt = await page.evaluate(() => document.getElementById("lbsheet").innerText);
    console.log("COMPOSER>>", addTxt.replace(/\n+/g, " | ").slice(0, 600));
    check("H8 composer copy no longer claims a heading's number is their sum", !/sum of theirs/.test(addTxt) && /Sub-requirements add to its number/.test(addTxt), (addTxt.match(/Sub-requirements[^\n]*/) || [""])[0]);
    await page.screenshot({ path: path.join(SHOTS, "h5-composer.png") });
    check("H9 no page errors (creator)", errs.length === 0, errs.join(" | "));
  } finally {
    await browser.close(); srv.close();
  }
  const bad = results.filter((r) => !r.ok).length;
  console.log("\n" + (results.length - bad) + "/" + results.length + " checks passed");
  process.exit(bad ? 1 : 0);
})();
