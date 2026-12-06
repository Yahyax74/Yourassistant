const http = require("http");
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = "/tmp/yl";
const PORT = 8131;
const SHOTS = process.argv[2] || "/tmp/yl/shots/lb";
fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css" };

function serve() {
  return new Promise((res) => {
    const s = http.createServer((req, rq) => {
      let p = decodeURIComponent(req.url.split("?")[0]);
      if (p === "/") p = "/index.html";
      const f = path.join(ROOT, p);
      fs.readFile(f, (e, d) => {
        if (e) { rq.writeHead(404); rq.end("no"); return; }
        rq.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" });
        rq.end(d);
      });
    });
    s.listen(PORT, () => res(s));
  });
}

const L = [
  ["Observation", "Practice with direct supervision", "Practice with indirect supervision", "Independent"],
];

function seed() {
  // 3 logbooks, requirements close to his Emergency list
  const lbE = { id: "lbE", name: "Emergency", place: "Emergency dept", start: "2026-10-01", end: "2026-12-31", archived: false, created: 1, updated: 1 };
  const lbC = { id: "lbC", name: "Cardiology rotation", place: "Cath lab", start: "2026-08-01", end: "2026-09-30", archived: false, created: 1, updated: 1 };
  const lbS = { id: "lbS", name: "Surgery", place: "", start: "", end: "", archived: true, created: 1, updated: 1 };
  const R = [];
  const E = [
    ["Trauma", 2, "Motorvehicle, accidents, Falls, Shotgun wounds, Stab wounds, Blunt trauma, Penetrating trauma, Head injuries, Spinal cord injuries"],
    ["Burns and Inhalation Injuries", 2, "Fractures, Dislocations"],
    ["Orthopedic Emergencies", 2, "Fractures, Dislocations"],
    ["Acute Abdominal Cases", 3, "Appendicitis, Cholecystitis, Perforated viscus (e.g., perforated peptic ulcer), Intestinal obstruction"],
    ["Gastrointestinal bleeding, Acute pancreatitis, Acute liver failure", 2, ""],
    ["Chest pain", 5, "Ischaemic chest pain worked up in the ED"],
    ["Heart failure", 2, "Acute decompensation"],
    ["Acute kidney injury", 2, ""],
    ["Sepsis", 2, "Any source, with cultures"],
    ["Stroke", 2, "Within 24 hours of onset"],
    ["Diabetic emergencies", 1, "DKA, hypoglycaemia"],
    ["Airway management", 1, "Intubation or supraglottic airway"],
  ];
  E.forEach((x, i) => R.push({ id: "rE" + i, lb: "lbE", title: x[0], target: x[1], notes: x[2], type: "count", min: i === 11 ? "Practice with direct supervision" : "", order: i, updated: 1 }));
  [["Chest pain", 5], ["Heart failure", 2], ["Arrhythmia", 3], ["Valve disease", 2], ["ECG interpretation", 5], ["Echocardiography", 3]].forEach((x, i) =>
    R.push({ id: "rC" + i, lb: "lbC", title: x[0], target: x[1], notes: "", type: "count", min: "", order: i, updated: 1 })
  );
  [["Hernia repair", 2], ["Appendicectomy", 3]].forEach((x, i) => R.push({ id: "rS" + i, lb: "lbS", title: x[0], target: x[1], notes: "", type: "procedure", min: "", order: i, updated: 1 }));

  // 46 cases; some counted in Emergency requirements, a few in Cardiology
  const CC = ["Chest pain", "Abdominal pain", "Shortness of breath", "Fever", "Trauma", "Headache"];
  const cases = [];
  for (let i = 0; i < 46; i++) {
    const c = {
      id: "c" + i, date: "2026-11-" + String((i % 28) + 1).padStart(2, "0"), tag: "E" + (100 + i),
      age: String(20 + (i % 50)), sex: i % 2 ? "M" : "F", setting: "Ward", cc: CC[i % CC.length],
      role: i % 3 === 0 ? "Observed" : i % 3 === 1 ? "Clerked" : "Managed",
      sv: i % 4 === 0 ? "" : L[0][i % 4], status: i % 5 ? "Open" : "Closed", outcome: i % 5 ? "" : "Improved",
      dx: "Diagnosis " + i, notes: "", created: i, updated: i, lbk: [],
    };
    if (i < 3) c.lbk = [{ l: "lbE", r: "rE0", t: 1 }];
    if (i >= 3 && i < 5) c.lbk = [{ l: "lbE", r: "rE2", t: 1 }, { l: "lbE", r: "rE3", t: 1 }];
    if (i >= 5 && i < 9) c.lbk = [{ l: "lbC", r: "rC0", t: 1 }];
    if (i === 9) c.lbk = [{ l: "lbE", r: "", t: 1 }];
    if (i === 10) c.lbk = [{ l: "lbE", r: "rE11", t: 1 }];
    cases.push(c);
  }
  return { lb: { logbooks: [lbE, lbC, lbS], reqs: R }, cases };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
  });
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/404|Failed to load|ERR_FILE/.test(m.text())) errors.push("console: " + m.text()); });
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  const data = seed();
  await page.evaluate((d) => {
    localStorage.clear();
    localStorage.setItem("wardlog.mode", "form");
    localStorage.setItem("wardlog.v1", JSON.stringify(d.cases));
    localStorage.setItem("wardlog.lb", JSON.stringify(d.lb));
  }, data);
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())); } catch (e) {} });

  const shot = async (name) => { await sleep(350); await page.screenshot({ path: path.join(SHOTS, name + ".png") }); console.log("shot " + name); };

  // Log tab
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"], nav [data-xact="tab"][data-v="log"]'); if (b) b.click(); });
  await sleep(400);
  await shot("01-log-tab");

  // open Emergency sheet
  await page.evaluate(() => { const b = document.querySelector('[data-lb="open"][data-l="lbE"]'); if (b) b.click(); });
  await sleep(400);
  await shot("02-sheet-top");
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); s.scrollTop = 520; });
  await shot("03-sheet-mid");
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); s.scrollTop = s.scrollHeight; });
  await shot("04-sheet-bottom");
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); s.scrollTop = 300; });
  await shot("05-sheet-reqrows");

  // open one requirement
  await page.evaluate(() => { const b = document.querySelector('[data-lb="rqopen"]'); if (b) b.click(); });
  await shot("06-req-open");

  // case form My part
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); if (s) s.classList.add("hide"); document.body.style.overflow = ""; });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="today"], nav [data-xact="tab"][data-v="today"]'); if (b) b.click(); });
  await sleep(300);
  await page.evaluate(() => { const b = document.querySelector('[data-xact="newcase"]'); if (b) b.click(); });
  await sleep(500);
  await page.evaluate(() => { const el = document.getElementById("lbmine"); if (el) el.scrollIntoView({ block: "center" }); });
  await shot("07-case-mypart");
  await page.evaluate(() => { const el = document.getElementById("lbmine"); if (el) el.scrollIntoView({ block: "start" }); });
  await shot("08-case-lbmine");

  console.log("errors: " + JSON.stringify(errors.slice(0, 8)));
  await browser.close();
  srv.close();
})();
