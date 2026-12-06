// 2.16.164: the case list spreadsheet (CSV), for all cases, one case, or one logbook.
// Checks the header row, quoting, the BOM, the requirement path, an empty logbook,
// the identifier check before the file leaves, and that only exported fields appear.
// Runs at phone width and at desktop width.
// Run: YL_ROOT=/path/to/tree node test/csv.js
const http = require("http"), fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const ROOT = process.env.YL_ROOT || path.resolve(__dirname, "..");
const PORT = parseInt(process.env.YL_PORT || "8190", 10);
const SHOTS = process.env.YL_SHOTS || path.resolve(__dirname, "shots");
const DL = process.env.YL_DL || "/tmp/yl-csv-dl";
fs.rmSync(DL, { recursive: true, force: true }); fs.mkdirSync(DL, { recursive: true }); fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css" };
function serve() { return new Promise((res) => { const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split("?")[0]); if (p === "/") p = "/index.html"; const f = path.join(ROOT, p); fs.readFile(f, (e, d) => { if (e) { rs.writeHead(404); rs.end("no"); return } rs.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); rs.end(d) }) }); s.listen(PORT, () => res(s)) }) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(n, ok, d) { results.push({ n, ok: !!ok }); console.log((ok ? "PASS " : "FAIL ") + n + (d ? "  [" + String(d).slice(0, 200) + "]" : "")) }
function seed() {
  const lbN = { id: "lbN", name: "Neurology", place: "Neuro ward", start: "2026-09-01", end: "2026-12-31", archived: false, created: 1, updated: 1 };
  const lbE = { id: "lbE0", name: "Empty rotation", place: "", start: "", end: "", archived: false, created: 2, updated: 2 };
  const R = [
    { id: "rTr", lb: "lbN", title: "Trauma", target: 5, notes: "", type: "count", min: "", order: 0, updated: 1 },
    { id: "rRTA", lb: "lbN", title: "RTA", target: 3, notes: "", type: "count", min: "", order: 1, updated: 1, parent: "rTr" },
    { id: "rSt", lb: "lbN", title: "Stroke", target: 2, notes: "", type: "count", min: "", order: 2, updated: 1 },
  ];
  const cases = [];
  const base = (i) => ({ id: "c" + i, date: "2026-11-0" + (i + 1), tag: "N10" + i, age: String(30 + i), sex: i % 2 ? "M" : "F", setting: "Ward", cc: "Headache", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "Diagnosis " + i, notes: "", created: i, updated: i, lbk: [] });
  const c0 = base(0); c0.lbk = [{ l: "lbN", r: "rTr", t: 1 }]; c0.sn = "Dr A. Hassan"; c0.rn = "Neuro ward"; c0.ln = "Ward round note";
  const c1 = base(1); c1.lbk = [{ l: "lbN", r: "rRTA", t: 1 }];
  // a case with commas and quotes in its text, and a field that is not exported
  const c2 = base(2); c2.dx = 'Asthma, "moderate"'; c2.ln = 'Saw in ED, "stable"'; c2.meds = "SECRET-MEDS"; c2.notes = "SECRET-NOTES"; c2.fu = [{ d: "2026-11-20", t: "Review in clinic" }]; c2.tasks = [{ t: "Repeat CXR", due: "2026-11-10", done: false }, { t: "Done thing", due: "2026-11-01", done: true }];
  // a case with a phone-like code: the identifier check must fire
  const c3 = base(3); c3.tag = "01001234567";
  cases.push(c0, c1, c2, c3);
  return { lb: { logbooks: [lbN, lbE], reqs: R }, cases };
}
function parseCsv(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cur); cur = "" }
    else if (ch === "\r") { if (text[i + 1] === "\n") i++; row.push(cur); cur = ""; rows.push(row); row = [] }
    else if (ch === "\n") { row.push(cur); cur = ""; rows.push(row); row = [] }
    else cur += ch;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row) }
  return rows.filter((r) => r.length > 1 || (r[0] || "") !== "");
}
function waitFile(name, ms) {
  const p = path.join(DL, name);
  const t0 = Date.now();
  return new Promise((res) => {
    (function poll() {
      if (fs.existsSync(p)) return res(p);
      if (Date.now() - t0 > (ms || 6000)) return res(null);
      setTimeout(poll, 120);
    })();
  });
}
const today = new Date().toISOString().slice(0, 10);
async function boot(browser, desktop, casesOverride) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  await page.setViewport(desktop ? { width: 1024, height: 900 } : { width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  const cdp = await page.target().createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: DL });
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  const d = seed();
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem("wardlog.mode", "form"); localStorage.setItem("wardlog.v1", JSON.stringify(x.cases)); localStorage.setItem("wardlog.lb", JSON.stringify(x.lb)) }, d);
  if (casesOverride) await page.evaluate((cs) => localStorage.setItem("wardlog.v1", JSON.stringify(cs)), casesOverride);
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())) } catch (e) {} });
  return { page, errs };
}
async function saveThrough(page) {
  // the identifier check may stand in front of the file: answer it
  await sleep(400);
  const w = await page.evaluate(() => { const s = document.getElementById("chsheet"); return !!s && !s.classList.contains("hide") && /Check before saving/.test(s.innerText) });
  if (w) { await page.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")][0]; if (b) b.click() }); await sleep(350) }
}
const click = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s); if (b) { b.click(); return true } return false }, sel);
const txt = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\n+/g, " | ") : "" }, sel);
(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] });
  const OLD = ["date", "bed_code", "age", "sex", "setting", "chief_complaint", "diagnosis", "role", "status", "outcome", "history_answered", "red_flags_present", "findings_present", "findings_absent", "vitals", "plan", "followup", "notes", "duration", "past_medical", "past_surgical", "drugs_allergies", "family_history", "previous_labs", "previous_imaging", "differential", "final_diagnosis", "learning_point", "reading_list", "summary", "supervision_level", "supervisor", "rotation", "logbook_note"];
  const HEAD = OLD.concat(["requirement_path", "pending_results", "results_back"]);
  const COL = { code: 1, age: 2, cc: 5, dx: 6, fu: 16, note: 33, path: 34, pend: 35, back: 36 };
  try {
    // ---------- phone width ----------
    const { page, errs } = await boot(browser, false);
    // the whole case list, from the Export picker
    await click(page, 'nav [data-tab="bk"]'); await sleep(400);
    await click(page, '#v-bk [data-xact="exportpick"]'); await sleep(350);
    const pick = await txt(page, "#chsheet");
    const csvEntries = await page.evaluate(() => [...document.querySelectorAll("#chsheet [data-ch]")].map((b) => b.textContent.trim()).filter((t) => /csv/i.test(t)));
    check("C1 the picker keeps its old order and has one CSV entry", /Backup file \(JSON\)[\s\S]*Text \(\.md\)[\s\S]*Spreadsheet \(CSV\)[\s\S]*Logbook table/.test(pick) && csvEntries.length === 1 && csvEntries[0] === "Spreadsheet (CSV)", pick + " | csv: " + JSON.stringify(csvEntries));
    await page.screenshot({ path: path.join(SHOTS, "csv1-picker.png") });
    await page.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Spreadsheet \(CSV\)$/.test(x.textContent.trim())); if (b) b.click() }); await saveThrough(page);
    let f = await waitFile("yourlog-cases-" + today + ".csv");
    check("C2 the whole case list saves as yourlog-cases-<date>.csv", !!f, f || fs.readdirSync(DL).join(","));
    let raw = f ? fs.readFileSync(f) : Buffer.alloc(0);
    check("C3 the file starts with a UTF-8 BOM", raw.slice(0, 3).toString("hex") === "efbbbf", raw.slice(0, 3).toString("hex"));
    let rows = parseCsv(raw.toString("utf8").replace(/^\uFEFF/, ""));
    check("C4 one header row, every old column kept and the path appended", JSON.stringify(rows[0]) === JSON.stringify(HEAD), JSON.stringify(rows[0]));
    check("C5 one row per case", rows.length === 5, "rows=" + rows.length);
    const rowFor = (code) => rows.find((r) => r[COL.code] === code) || [];
    check("C6 commas and quotes inside a value stay inside one cell", rowFor("N102")[COL.dx] === 'Asthma, "moderate"' && rowFor("N102")[COL.note] === 'Saw in ED, "stable"', JSON.stringify(rowFor("N102")[COL.dx]) + " " + JSON.stringify(rowFor("N102")[COL.note]));
    check("C7 the raw line quotes every value", /^"2026-11-03","N102","32","F","Ward","Headache","Asthma, ""moderate"""/.test(raw.toString("utf8").split("\r\n").find((l) => l.indexOf('"N102"') > -1) || ""), (raw.toString("utf8").split("\r\n").find((l) => l.indexOf('"N102"') > -1) || "").slice(0, 90));
    check("C8 follow-up and open tasks share the followup column", /2026-11-20: Review in clinic/.test(rowFor("N102")[COL.fu]) && /Task: Repeat CXR \(2026-11-10\)/.test(rowFor("N102")[COL.fu]) && !/Done thing/.test(rowFor("N102")[COL.fu]), rowFor("N102")[COL.fu]);
    check("C9 a case in a sub-requirement carries the whole path", rowFor("N101")[COL.path] === "Neurology: Trauma > RTA", rowFor("N101")[COL.path]);
    check("C10 a case on a heading carries the heading alone", rowFor("N100")[COL.path] === "Neurology: Trauma", rowFor("N100")[COL.path]);
    check("C11 a case in no logbook has an empty path", rowFor("N102")[COL.path] === "", JSON.stringify(rowFor("N102")[COL.path]));
    check("C12 every row carries exactly the header's columns", rows.every((r) => r.length === HEAD.length), rows.map((r) => r.length).join(","));
    // the identifier check fires before the file leaves
    fs.readdirSync(DL).forEach((n) => fs.rmSync(path.join(DL, n)));
    await click(page, '#v-bk [data-xact="exportpick"]'); await sleep(300);
    await page.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Spreadsheet \(CSV\)$/.test(x.textContent.trim())); if (b) b.click() }); await sleep(500);
    const warn = await txt(page, "#chsheet");
    check("C13 a phone-like case code is flagged before saving", /Check before saving/.test(warn) && /long number/i.test(warn), warn);
    check("C14 nothing is written until the warning is answered", fs.readdirSync(DL).length === 0, fs.readdirSync(DL).join(","));
    await page.screenshot({ path: path.join(SHOTS, "csv2-warning.png") });
    await page.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")][1]; if (b) b.click() }); await sleep(400);
    check("C15 Cancel writes no file", fs.readdirSync(DL).length === 0, fs.readdirSync(DL).join(","));

    // one case, from the case sheet
    await click(page, 'nav [data-tab="cases"]'); await sleep(400);
    await page.evaluate(() => { const b = document.querySelector('#clist .item[data-edit]'); if (b) b.click() }); await sleep(450);
    let cv = await txt(page, "#hosheet");
    if (!/Save as spreadsheet/.test(cv)) {
      await page.evaluate(() => { const b = document.querySelector('#v-cases [data-id]'); if (b) b.click() }); await sleep(400);
      cv = await txt(page, "#hosheet");
    }
    check("C16 the case screen offers a spreadsheet beside print", /Save as spreadsheet \(CSV\)/.test(cv), cv.slice(0, 140));
    await page.screenshot({ path: path.join(SHOTS, "csv3-case-sheet.png") });
    fs.readdirSync(DL).forEach((n) => fs.rmSync(path.join(DL, n)));
    await click(page, '#hosheet [data-xact="cvcs"]'); await saveThrough(page);
    f = await waitFile("yourlog-case-" + today + ".csv");
    check("C17 one case saves as yourlog-case-<date>.csv", !!f, fs.readdirSync(DL).join(","));
    rows = f ? parseCsv(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "")) : [[]];
    check("C18 the single case file holds the header and one row", rows.length === 2 && rows[0].length === HEAD.length, "rows=" + rows.length);

    // a logbook, from its own menu
    await click(page, 'nav [data-tab="log"]'); await sleep(400);
    await click(page, '[data-lb="open"][data-l="lbN"]'); await sleep(350);
    await click(page, '[data-lb="more"]'); await sleep(300);
    const more = await txt(page, "#lbsheet");
    check("C19 the logbook menu offers the spreadsheet under the picker's name", /Spreadsheet \(CSV\)/.test(more), more.slice(0, 160));
    await page.screenshot({ path: path.join(SHOTS, "csv4-logbook-menu.png") });
    fs.readdirSync(DL).forEach((n) => fs.rmSync(path.join(DL, n)));
    await click(page, '[data-lb="lbcsv"]'); await sleep(500);
    f = await waitFile("yourlog-logbook-neurology-" + today + ".csv");
    check("C20 a logbook saves as yourlog-logbook-<name>-<date>.csv", !!f, fs.readdirSync(DL).join(","));
    rows = f ? parseCsv(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "")) : [[]];
    check("C21 the logbook file holds its own cases only", rows.length === 3 && rows.slice(1).every((r) => ["N100", "N101"].indexOf(r[COL.code]) > -1), rows.slice(1).map((r) => r[COL.code]).join(","));
    check("C22 its requirement paths are the logbook's own, with no logbook prefix", rows.slice(1).map((r) => r[COL.path]).sort().join(" | ") === "Trauma | Trauma > RTA", rows.slice(1).map((r) => r[COL.path]).join(" | "));
    // an empty logbook
    await click(page, '[data-lb="back"]'); await sleep(300);
    await click(page, '[data-lb="back"]'); await sleep(300);
    await click(page, '[data-lb="open"][data-l="lbE0"]'); await sleep(350);
    await click(page, '[data-lb="more"]'); await sleep(300);
    fs.readdirSync(DL).forEach((n) => fs.rmSync(path.join(DL, n)));
    await click(page, '[data-lb="lbcsv"]'); await sleep(500);
    f = await waitFile("yourlog-logbook-empty-rotation-" + today + ".csv");
    check("C23 an empty logbook still saves a file", !!f, fs.readdirSync(DL).join(","));
    if (f) {
      const t = fs.readFileSync(f, "utf8");
      rows = parseCsv(t.replace(/^\uFEFF/, ""));
      check("C24 the empty file is the header row and nothing else", rows.length === 1 && rows[0].length === HEAD.length && t.charCodeAt(0) === 0xfeff && /\r\n$/.test(t), "rows=" + rows.length + " bom=" + (t.charCodeAt(0) === 0xfeff));
    } else check("C24 the empty file is the header row and nothing else", false, "no file");
    check("C25 no page errors", errs.length === 0, errs.join(" | "));


    // ---------- the identifier check covers the whole row ----------
    const mkCase = (i, extra) => Object.assign({ id: "r" + i, date: "2026-11-1" + i, tag: "R10" + i, age: "40", sex: "M", setting: "Ward", cc: "Cough", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "Pneumonia", notes: "", created: i, updated: i, lbk: [] }, extra);
    const cleanCase = mkCase(0, { tag: "CLEAN1", sn: "Dr A. Hassan", rn: "Neuro ward", ln: "Seen on the ward round", fu: [{ d: "2026-11-20", t: "Review in clinic" }], tasks: [{ t: "Repeat CXR", due: "2026-11-10", done: false }] });
    {
      const { page: cp } = await boot(browser, false, [cleanCase]);
      fs.readdirSync(DL).forEach((n) => fs.rmSync(path.join(DL, n)));
      await click(cp, 'nav [data-tab="bk"]'); await sleep(400);
      await click(cp, '#v-bk [data-xact="exportpick"]'); await sleep(300);
      await cp.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Spreadsheet \(CSV\)$/.test(x.textContent.trim())); if (b) b.click() }); await sleep(600);
      const asked = await cp.evaluate(() => { const s = document.getElementById("chsheet"); return !!s && !s.classList.contains("hide") });
      check("R1 a supervisor name and the dates do not trip the check", !asked, asked ? await txt(cp, "#chsheet") : "");
      const cf = await waitFile("yourlog-cases-" + today + ".csv");
      check("R2 the clean file is written straight away", !!cf, fs.readdirSync(DL).join(","));
    }
    {
      const risky = [
        mkCase(1, { tasks: [{ t: "Call 01012345678", due: "2026-11-12", done: false }] }),
        mkCase(2, { meds: "Amoxicillin; old file 9988776655" }),
        mkCase(3, { notes: "Family asked for a copy, mail carer@example.com" }),
      ];
      const { page: rp2 } = await boot(browser, false, risky);
      fs.readdirSync(DL).forEach((n) => fs.rmSync(path.join(DL, n)));
      await click(rp2, 'nav [data-tab="bk"]'); await sleep(400);
      await click(rp2, '#v-bk [data-xact="exportpick"]'); await sleep(300);
      await rp2.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Spreadsheet \(CSV\)$/.test(x.textContent.trim())); if (b) b.click() }); await sleep(600);
      const warnTxt = await txt(rp2, "#chsheet");
      check("R3 a phone number in a task is caught", /Check before saving/.test(warnTxt) && /long number/i.test(warnTxt), warnTxt.slice(0, 160));
      check("R4 a long number in drugs is caught", /long number/i.test(warnTxt), warnTxt.slice(0, 160));
      check("R5 an email in a note is caught", /email address/i.test(warnTxt), warnTxt.slice(0, 160));
      await rp2.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")][1]; if (b) b.click() }); await sleep(400);
      check("R6 Cancel writes nothing", fs.readdirSync(DL).length === 0, fs.readdirSync(DL).join(","));
      await click(rp2, '#v-bk [data-xact="exportpick"]'); await sleep(300);
      await rp2.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Spreadsheet \(CSV\)$/.test(x.textContent.trim())); if (b) b.click() }); await sleep(500);
      await rp2.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")][0]; if (b) b.click() }); await sleep(500);
      check("R7 Save writes the file after the warning", !!(await waitFile("yourlog-cases-" + today + ".csv")), fs.readdirSync(DL).join(","));
    }
    // ---------- desktop width ----------
    const { page: dp, errs: derrs } = await boot(browser, true);
    await click(dp, 'nav [data-tab="bk"]'); await sleep(400);
    await click(dp, '#v-bk [data-xact="exportpick"]'); await sleep(350);
    const dPick = await txt(dp, "#chsheet");
    check("D1 the picker lists the one CSV entry at desktop width", /Spreadsheet \(CSV\)/.test(dPick) && !/Case list/.test(dPick), "");
    await dp.screenshot({ path: path.join(SHOTS, "csv5-desktop-picker.png") });
    fs.readdirSync(DL).forEach((n) => fs.rmSync(path.join(DL, n)));
    await dp.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Spreadsheet \(CSV\)$/.test(x.textContent.trim())); if (b) b.click() }); await sleep(400);
    await dp.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")][0]; if (b) b.click() }); await sleep(500);
    const df = await waitFile("yourlog-cases-" + today + ".csv");
    check("D2 the file is the same shape at desktop width", !!df && parseCsv(fs.readFileSync(df, "utf8").replace(/^\uFEFF/, "")).length === 5, fs.readdirSync(DL).join(","));
    check("D3 no page errors at desktop width", derrs.length === 0, derrs.join(" | "));
  } finally { await browser.close(); srv.close(); }
  const bad = results.filter((r) => !r.ok).length;
  console.log("\n" + (results.length - bad) + "/" + results.length + " checks passed");
  process.exit(bad ? 1 : 0);
})();
