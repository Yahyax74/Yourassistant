// 2.16.163: sharing the backup file, and the What's new notes.
// Runs at phone width and at desktop width.
//   Share: offered only where the browser can share files, same file name and
//   contents as the download, and the stale-backup banner leads to it.
//   What's new: one small dismissable card on Today after an update, the whole
//   list in Settings > About, stored in the app and keyed by version.
// Run: YL_ROOT=/path/to/tree node test/wn.js
const http = require("http"), fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const ROOT = process.env.YL_ROOT || path.resolve(__dirname, "..");
const PORT = parseInt(process.env.YL_PORT || "8177", 10);
const SHOTS = process.env.YL_SHOTS || path.resolve(__dirname, "shots");
fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css" };
function serve() { return new Promise((res) => { const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split("?")[0]); if (p === "/") p = "/index.html"; const f = path.join(ROOT, p); fs.readFile(f, (e, d) => { if (e) { rs.writeHead(404); rs.end("no"); return } rs.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); rs.end(d) }) }); s.listen(PORT, () => res(s)) }) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(n, ok, d) { results.push({ n, ok: !!ok }); console.log((ok ? "PASS " : "FAIL ") + n + (d ? "  [" + String(d).slice(0, 220) + "]" : "")) }
function seed() {
  const lbE = { id: "lbE", name: "Emergency", place: "Emergency dept", start: "2026-10-01", end: "2026-12-31", archived: false, created: 1, updated: 1 };
  const R = [["Chest pain", 5], ["Sepsis", 2]].map((x, i) => ({ id: "rE" + i, lb: "lbE", title: x[0], target: x[1], notes: "", type: "count", min: "", order: i, updated: 1 }));
  const cases = [];
  for (let i = 0; i < 4; i++) cases.push({ id: "c" + i, date: "2026-11-0" + (i + 1), tag: "E10" + i, age: String(30 + i), sex: i % 2 ? "M" : "F", setting: "Ward", cc: "Chest pain", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "Diagnosis " + i, notes: "", created: i, updated: i, lbk: i < 2 ? [{ l: "lbE", r: "rE0", t: 1 }] : [] });
  return { lb: { logbooks: [lbE], reqs: R }, cases };
}
// a browser that can share files: navigator.canShare says yes and share records what it got
const SHARE_STUB = () => {
  window.__shared = [];
  Object.defineProperty(Navigator.prototype, "canShare", { configurable: true, value: function (d) { return !!(d && d.files && d.files.length) } });
  Object.defineProperty(Navigator.prototype, "share", {
    configurable: true, value: function (d) {
      const f = (d.files || [])[0] || null;
      const rec = { title: d.title || "", name: f ? f.name : "", type: f ? f.type : "", size: f ? f.size : 0, text: "" };
      window.__shared.push(rec);
      if (f && f.text) return f.text().then((t) => { rec.text = t; return undefined });
      return Promise.resolve();
    },
  });
};
const NO_SHARE_STUB = () => { try { delete Navigator.prototype.canShare; delete Navigator.prototype.share } catch (e) {} };
async function boot(browser, opts) {
  const vp = opts.desktop ? { width: 1024, height: 900, deviceScaleFactor: 1 } : { width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  await page.setViewport(vp);
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  if (opts.share) await page.evaluateOnNewDocument(SHARE_STUB); else await page.evaluateOnNewDocument(NO_SHARE_STUB);
  if (opts.savePicker) await page.evaluateOnNewDocument((mode) => {
    window.showSaveFilePicker = function () {
      if (mode === "reject") { const e = new Error("cancelled"); e.name = "AbortError"; return Promise.reject(e) }
      return Promise.resolve({ createWritable: function () { return Promise.resolve({ write: function () { return Promise.resolve() }, close: function () { return Promise.resolve() } }) } });
    };
  }, opts.savePicker);
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  const d = seed();
  await page.evaluate((x) => { const keep = localStorage.getItem("wardlog.seenv"); localStorage.clear(); if (keep !== null) localStorage.setItem("wardlog.seenv", keep); localStorage.setItem("wardlog.mode", "form"); localStorage.setItem("wardlog.v1", JSON.stringify(x.cases)); localStorage.setItem("wardlog.lb", JSON.stringify(x.lb)) }, d);
  if (opts.seen) await page.evaluate((v) => localStorage.setItem("wardlog.seenv", v), opts.seen);
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())) } catch (e) {} });
  return { page, errs };
}
async function settings(page) { await page.evaluate(() => { const b = document.querySelector('nav [data-tab="bk"]'); if (b) b.click() }); await sleep(400) }
async function today(page) { await page.evaluate(() => { const b = document.querySelector('nav [data-tab="today"]'); if (b) b.click() }); await sleep(400) }
const click = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s); if (b) { b.click(); return true } return false }, sel);
const txt = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\n+/g, " | ") : "" }, sel);
const btn = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s); if (b) { b.click(); return true } return false }, sel);
(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] });
  try {
    // ---------- A. a browser that can share files, phone width ----------
    {
      const { page, errs } = await boot(browser, { share: true, seen: "2.16.161" });
      const V = await page.evaluate(() => window.APPV || "");
      // what's new card, first thing on Today
      const card = await txt(page, "#wncard");
      check("A1 an update puts a small What's new card on Today", new RegExp("what's new in " + V.replace(/\./g, "\\."), "i").test(card), card);
      check("A2 the card carries this version's lines", card.split("|").length >= 3 && !/\|\s*$/.test(card), card);
      check("A3 the card is a card, not a dialog over the app", await page.evaluate(() => { const c = document.getElementById("wncard"); return !!c && c.closest(".sheet") === null && c.offsetParent !== null }), "");
      await page.screenshot({ path: path.join(SHOTS, "w1-today-card.png") });
      // the stale-backup banner leads to the same action
      const banner = await page.evaluate(() => { const b = [...document.querySelectorAll("#v-today .card")].find((c) => /back up your cases/i.test(c.innerText)); return b ? b.innerText.replace(/\n+/g, " | ") : "" });
      check("A4 the backup reminder leads with Share backup", /share backup/i.test(banner), banner);
      await page.evaluate(() => { const b = [...document.querySelectorAll("#v-today [data-act=\"share-json\"]")][0]; if (b) b.click() }); await sleep(400);
      let sh = await page.evaluate(() => window.__shared || []);
      check("A5 the banner's button shares a backup file", sh.length === 1 && /^yourlog-backup-\d{4}-\d{2}-\d{2}\.json$/.test(sh[0].name), JSON.stringify(sh.map((x) => x.name)));
      check("A6 the shared file is the backup JSON", (() => { try { const o = JSON.parse(sh[0].text); return o.app === "ward-log" && o.cases.length === 4 && !!o.logbooks } catch (e) { return false } })(), (sh[0] || {}).text ? sh[0].text.slice(0, 60) : "none");
      check("A7 sharing counts as a backup", await page.evaluate(() => { try { return !!(JSON.parse(localStorage.getItem("wardlog.meta") || "{}").lastBackup) } catch (e) { return false } }), "");
      // settings: the backup card offers it beside the download
      await settings(page);
      check("A8 Settings offers Share backup beside Export", await page.evaluate(() => !!document.querySelector('#v-bk [data-act="share-json"]')), "");
      const bkTxt = await txt(page, "#v-bk");
      check("A9 the last-backup line updated", /Last backup: (?!never)/.test(bkTxt), (bkTxt.match(/Last backup:[^|]*/) || [""])[0]);
      await page.screenshot({ path: path.join(SHOTS, "w2-settings-share.png") });
      // the export picker lists it too
      await btn(page, '#v-bk [data-xact="exportpick"]'); await sleep(350);
      const pick = await txt(page, "#chsheet");
      check("A10 the export picker lists Share backup file", /Share backup file/.test(pick), pick);
      await page.screenshot({ path: path.join(SHOTS, "w3-export-picker.png") });
      await page.evaluate(() => { const s = document.getElementById("chsheet"); if (s) { s.classList.add("hide"); s.onclick = null; document.body.style.overflow = "" } });
      // the download path is untouched
      const dl = await page.evaluate(() => { const b = document.querySelector('#v-bk [data-act="exp-json"]'); return !!b && /Download backup file \(\.json\)/.test(b.textContent) });
      check("A11 the download button and its wording are unchanged", dl, "");
      // what's new from Settings
      await page.evaluate(() => { const b = document.querySelector('#v-bk [data-xact="wnopen"]'); if (b) b.click() }); await sleep(400);
      const sheet = await txt(page, "#hosheet");
      check("A12 Settings > About opens the What's new list", /version 2\.16\.163/i.test(sheet), sheet.slice(0, 120));
      const lowSheet = sheet.toLowerCase();
      check("A13 the list runs newest first", lowSheet.indexOf("version 2.16.163") < lowSheet.indexOf("version 2.16.162") && lowSheet.indexOf("version 2.16.162") < lowSheet.indexOf("version 2.16.150"), "");
      check("A14 it covers the versions shipped since 2.16.150", ["2.16.162", "2.16.157", "2.16.155", "2.16.150"].every((v) => lowSheet.indexOf("version " + v) > -1), "");
      check("A15 no mention of AI, agents or who wrote the code", !/\bAI\b|agent|assistant|developer|programmer/i.test(sheet), "");
      check("A16 each version is a few lines at most", (() => { const parts = lowSheet.split("version ").slice(1); return parts.every((p) => p.split("|").length <= 8) })(), "");
      await page.screenshot({ path: path.join(SHOTS, "w4-whatsnew-sheet.png") });
      await btn(page, '#hosheet [data-xact="wnclose"]'); await sleep(300);
      check("A17 Close shuts the sheet", await page.evaluate(() => document.getElementById("hosheet").classList.contains("hide")), "");
      // dismiss the card
      await today(page);
      await btn(page, '#wncard [data-xact="wndismiss"]'); await sleep(400);
      check("A18 Got it removes the card", await page.evaluate(() => !document.getElementById("wncard")), "");
      check("A19 the version is remembered", await page.evaluate((v) => localStorage.getItem("wardlog.seenv") === v, V), "");
      await page.reload({ waitUntil: "networkidle2" }); await page.waitForSelector("#v-today .card", { timeout: 8000 }); await sleep(300);
      check("A20 it does not come back on the next visit", await page.evaluate(() => !document.getElementById("wncard")), "");
      check("A21 no page errors", errs.length === 0, errs.join(" | "));
    }
    // ---------- B. a browser that cannot share files ----------
    {
      const { page, errs } = await boot(browser, { share: false, seen: "2.16.163" });
      // (seen is set to a version this build has already read; the card stays away)
      const banner = await page.evaluate(() => { const b = [...document.querySelectorAll("#v-today .card")].find((c) => /back up your cases/i.test(c.innerText)); return b ? b.innerText.replace(/\n+/g, " | ") : "" });
      check("B1 no dead share button on Today", !/share backup/i.test(banner) && /open backup/i.test(banner), banner);
      await settings(page);
      check("B2 no share button in the backup card", await page.evaluate(() => !document.querySelector('#v-bk [data-act="share-json"]')), "");
      await btn(page, '#v-bk [data-xact="exportpick"]'); await sleep(350);
      const pick = await txt(page, "#chsheet");
      check("B3 the export picker offers the download only", /Backup file \(JSON\)/.test(pick) && !/Share backup file/.test(pick), pick);
      await page.screenshot({ path: path.join(SHOTS, "w5-noshare-picker.png") });
      check("B4 no page errors", errs.length === 0, errs.join(" | "));
    }
    // ---------- C. first run on this phone: no card ----------
    {
      const { page } = await boot(browser, { share: true });
      check("C1 a fresh phone shows no What's new card", await page.evaluate(() => !document.getElementById("wncard")), "");
      check("C2 and remembers the version quietly", await page.evaluate(() => localStorage.getItem("wardlog.seenv") === window.APPV), "");
    }

    // ---------- the download path only marks a backup when the save finishes ----------
    {
      const { page } = await boot(browser, { share: true, seen: "2.16.163", savePicker: "reject" });
      await settings(page);
      await click(page, '#v-bk [data-act="exp-json"]'); await sleep(600);
      const marked = await page.evaluate(() => { try { return !!(JSON.parse(localStorage.getItem("wardlog.meta") || "{}").lastBackup) } catch (e) { return false } });
      check("E1 a cancelled save does not count as a backup", !marked, String(marked));
      await today(page);
      const banner = await page.evaluate(() => { const b = [...document.querySelectorAll("#v-today .card")].find((c) => /back up your cases/i.test(c.innerText)); return !!b });
      check("E2 the banner still asks for a backup after a cancel", banner, String(banner));
    }
    {
      const { page } = await boot(browser, { share: true, seen: "2.16.163", savePicker: "resolve" });
      await settings(page);
      await click(page, '#v-bk [data-act="exp-json"]'); await sleep(600);
      const marked = await page.evaluate(() => { try { return !!(JSON.parse(localStorage.getItem("wardlog.meta") || "{}").lastBackup) } catch (e) { return false } });
      check("E3 a finished save counts as a backup", marked, String(marked));
    }
    // ---------- Update now keeps the screen and a clean address bar ----------
    {
      const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
      await page.setViewport({ width: 360, height: 800 });
      await page.goto("http://localhost:" + PORT + "/index.html?u=1700000000000#bk", { waitUntil: "networkidle2" });
      await page.waitForSelector("#v-bk .card", { timeout: 8000 });
      await sleep(400);
      const st = await page.evaluate(() => ({ search: location.search, hash: location.hash, bk: !document.getElementById("v-bk").classList.contains("hide"), url: window.wlReloadURL ? window.wlReloadURL() : "" }));
      check("F1 the address bar is clean after a cache-busting load", st.search === "", st.search + " " + st.hash);
      check("F2 the app comes back on the screen it was on", st.bk === true, String(st.bk));
      check("F3 Update now keeps the route in the reload URL", /\?u=\d+#bk$/.test(st.url), st.url);
    }
    // ---------- D. desktop width ----------
    {
      const { page, errs } = await boot(browser, { share: true, seen: "2.16.150", desktop: true });
      check("D1 the card sits at desktop width too", new RegExp("what's new in " + (await page.evaluate(() => window.APPV || "")).replace(/\./g, "\\."), "i").test(await txt(page, "#wncard")), "");
      await page.screenshot({ path: path.join(SHOTS, "w6-desktop-today.png") });
      await settings(page);
      await page.screenshot({ path: path.join(SHOTS, "w7-desktop-settings.png") });
      await page.evaluate(() => { const b = document.querySelector('#v-bk [data-xact="wnopen"]'); if (b) b.click() }); await sleep(400);
      await page.screenshot({ path: path.join(SHOTS, "w8-desktop-whatsnew.png") });
      check("D2 no page errors at desktop width", errs.length === 0, errs.join(" | "));
    }
  } finally { await browser.close(); srv.close(); }
  const bad = results.filter((r) => !r.ok).length;
  console.log("\n" + (results.length - bad) + "/" + results.length + " checks passed");
  process.exit(bad ? 1 : 0);
})();
