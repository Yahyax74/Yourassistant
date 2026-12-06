const http = require("http");
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = process.env.YL_ROOT || path.resolve(__dirname, "..");
const PORT = parseInt(process.env.YL_PORT || "8141", 10);
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css" };
function serve() {
  return new Promise((res) => {
    const s = http.createServer((req, rq) => {
      let p = decodeURIComponent(req.url.split("?")[0]);
      if (p === "/") p = "/index.html";
      fs.readFile(path.join(ROOT, p), (e, d) => {
        if (e) { rq.writeHead(404); rq.end("no"); return; }
        rq.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
        rq.end(d);
      });
    });
    s.listen(PORT, () => res(s));
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });

  // 30 cases, 4 of them already in the logbook, dates spread over months
  const cases = [];
  for (let i = 0; i < 30; i++) {
    cases.push({
      id: "c" + i, date: "2026-0" + (1 + (i % 9)) + "-" + String(1 + (i % 28)).padStart(2, "0"),
      tag: (i % 2 ? "B" : "E") + (10 + i), age: "40", sex: "M", setting: "Ward",
      cc: ["Chest pain", "Abdominal pain", "Fever"][i % 3], dx: "Dx " + i, fdx: i % 5 === 0 ? "Final " + i : "",
      status: "Open", created: i, updated: i, lbk: i < 4 ? [{ l: "lbE", r: "", t: 1 }] : [],
    });
  }
  const lb = {
    logbooks: [{ id: "lbE", name: "Emergency", place: "", start: "", end: "", archived: false, created: 1, updated: 1 }],
    reqs: [{ id: "rE0", lb: "lbE", title: "Trauma", target: 2, notes: "", type: "count", order: 0, updated: 1 }],
  };
  await page.evaluate((d) => {
    localStorage.clear();
    localStorage.setItem("wardlog.mode", "form");
    localStorage.setItem("wardlog.v1", JSON.stringify(d.cases));
    localStorage.setItem("wardlog.lb", JSON.stringify(d.lb));
  }, { cases, lb });
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())); } catch (e) {} });

  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); });
  await sleep(300);
  await page.evaluate(() => { const b = document.querySelector('[data-lb="open"][data-l="lbE"]'); if (b) b.click(); });
  await sleep(300);
  await page.evaluate(() => { const b = document.querySelector('[data-lb="pick"]'); if (b) b.click(); });
  await sleep(400);
  const out = await page.evaluate(() => {
    const sh = document.getElementById("lbsheet");
    return {
      text: sh ? sh.innerText.slice(0, 400) : "",
      boxes: sh ? sh.querySelectorAll(".pk").length : 0,
      from: sh && sh.querySelector("#pfrom") ? sh.querySelector("#pfrom").value : "none",
      to: sh && sh.querySelector("#pto") ? sh.querySelector("#pto").value : "none",
      search: !!(sh && sh.querySelector('input[type="search"]')),
    };
  });
  console.log(JSON.stringify(out, null, 1));
  await page.screenshot({ path: "/tmp/yl/shots/pick-before.png" });
  console.log("errors", errors.slice(0, 4));
  await browser.close();
  srv.close();
})();
