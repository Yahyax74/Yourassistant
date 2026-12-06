// 2.16.168: pending results.
// A pending result is a task with k:"res", so nothing migrates and Today, tap to
// finish, delete, undo and handover keep working on one array.
// Covers: ordering from a plan chip and from the tasks add row, Today's own card and
// the Result tag inside Due now, entering a value and the follow-up line it writes,
// the identifier check on the note, the case sheet block, closing a case with results
// still out, the conditional Waiting on column in the printed logbook, the two new
// CSV columns at the end, and a handover that carries the result fields.
// Runs at phone width (360) and at desktop width (1024).
// Run: YL_ROOT=/path/to/tree node test/results.js
const http = require("http"), fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const ROOT = process.env.YL_ROOT || path.resolve(__dirname, "..");
const PORT = parseInt(process.env.YL_PORT || "8192", 10);
const SHOTS = process.env.YL_SHOTS || path.resolve(__dirname, "shots");
const DL = process.env.YL_DL || "/tmp/yl-res-dl";
fs.rmSync(DL, { recursive: true, force: true }); fs.mkdirSync(DL, { recursive: true }); fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css" };
function serve() { return new Promise((res) => { const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split("?")[0]); if (p === "/") p = "/index.html"; const f = path.join(ROOT, p); fs.readFile(f, (e, d) => { if (e) { rs.writeHead(404); rs.end("no"); return } rs.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); rs.end(d) }) }); s.listen(PORT, () => res(s)) }) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(n, ok, d) { results.push({ n, ok: !!ok }); console.log((ok ? "PASS " : "FAIL ") + n + (d ? "  [" + String(d).slice(0, 240) + "]" : "")) }
const today = new Date().toISOString().slice(0, 10);
const tomorrow = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10) })();
function seed() {
  const cases = [
    { id: "c0", date: "2026-12-01", tag: "B20", age: "34", sex: "F", setting: "Ward", cc: "Other", ccOther: "Fever", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "Viral illness", notes: "", created: 0, updated: 0 },
    { id: "c1", date: "2026-12-02", tag: "B21", age: "50", sex: "M", setting: "ER", cc: "Headache", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "Migraine", notes: "", created: 1, updated: 1 },
  ];
  return { lb: { logbooks: [], reqs: [] }, cases };
}
async function boot(browser, desktop) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  await page.setViewport(desktop ? { width: 1024, height: 900, deviceScaleFactor: 1 } : { width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  const cdp = await page.target().createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: DL });
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  const d = seed();
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem("wardlog.mode", "form"); localStorage.setItem("wardlog.v1", JSON.stringify(x.cases)); localStorage.setItem("wardlog.lb", JSON.stringify(x.lb)) }, d);
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())) } catch (e) {} });
  return { page, errs };
}
const click = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s); if (b) { b.click(); return true } return false }, sel);
const txt = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\n+/g, " | ") : "" }, sel);
const store = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem("wardlog.v1") || "[]") } catch (e) { return [] } });
async function tab(page, t) { await page.evaluate((x) => { const b = document.querySelector('nav [data-tab="' + x + '"]'); if (b) b.click() }, t); await sleep(450) }
async function openSheet(page, id) { await tab(page, "cases"); await page.evaluate((i) => { const it = document.querySelector('#clist .item[data-edit="' + i + '"]'); if (it) it.click() }, id); await sleep(450) }
async function openForm(page, id) { await openSheet(page, id); await click(page, '#hosheet [data-xact="cvedit"]'); await sleep(550) }
async function save(page) { await click(page, '#actions [data-act="save"]'); await sleep(700) }
async function openPlan(page) { await page.evaluate(() => { const d = document.querySelector('#v-add details[data-sec="plan"]'); if (d) d.open = true }); await sleep(250) }
function parseCsv(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cur); cur = "" }
    else if (ch === "\r") { }
    else if (ch === "\n") { row.push(cur); rows.push(row); row = []; cur = "" }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  return rows;
}
async function waitFile(prefix) {
  for (let i = 0; i < 40; i++) { const f = fs.readdirSync(DL).filter((x) => x.startsWith(prefix) && x.endsWith(".csv")); if (f.length) return path.join(DL, f[0]); await sleep(150) }
  return "";
}
async function exportCsv(page) {
  await tab(page, "bk");
  await click(page, '#v-bk [data-xact="exportpick"]'); await sleep(400);
  await page.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Spreadsheet \(CSV\)$/.test(x.textContent.trim())); if (b) b.click() }); await sleep(600);
  const w = await page.evaluate(() => { const s = document.getElementById("chsheet"); return !!s && !s.classList.contains("hide") && /Check before saving/.test(s.innerText) });
  if (w) { await page.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")][0]; if (b) b.click() }); await sleep(400) }
  const f = await waitFile("yourlog-cases-"); return f ? fs.readFileSync(f).toString("utf8").replace(/^\uFEFF/, "") : "";
}
async function printLogbook(page) {
  await tab(page, "bk");
  await page.evaluate(() => { window.print = function () {} });
  await click(page, '#v-bk [data-xact="exportpick"]'); await sleep(400);
  await page.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Logbook table/.test(x.textContent.trim())); if (b) b.click() }); await sleep(600);
  return page.evaluate(() => {
    const pv = document.getElementById("printview"); if (!pv) return null;
    const th = [...pv.querySelectorAll("thead th")].map((x) => x.textContent.trim());
    const rows = [...pv.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent.trim()));
    return { th, rows };
  });
}
(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] });
  try {
    // ================= A. phone width =================
    const { page, errs } = await boot(browser, false);

    // --- order a test from a plan chip ---
    await openForm(page, "c0");
    await openPlan(page);
    const chipSeen = await page.evaluate(() => !!document.querySelector('#v-add [data-pl="CBC"]') && !!document.querySelector('#v-add [data-plres="CBC"]'));
    check("R1 every plan chip carries a small waiting-for-result action", chipSeen, "");
    await click(page, '#v-add [data-pl="CBC"]'); await sleep(350);
    await page.screenshot({ path: path.join(SHOTS, "r1-plan-chip-phone.png") });
    await click(page, '#v-add [data-plres="CBC"]'); await sleep(500);
    const taskTxt = await txt(page, "#tasklist");
    check("R2 one tap on the chip action adds it at once, no dialog", /CBC/.test(taskTxt) && /Result/.test(taskTxt) && /expected/i.test(taskTxt), taskTxt);
    await save(page);
    const chipSaved = ((await store(page)).find((c) => c.id === "c0") || {}).tasks || [];
    check("R3 it is stored as a pending result on the case", chipSaved.length === 1 && chipSaved[0].k === "res" && chipSaved[0].t === "CBC", JSON.stringify(chipSaved));
    check("R4 it is ordered on the case date and expected tomorrow", chipSaved[0] && chipSaved[0].o === "2026-12-01" && chipSaved[0].due === tomorrow && chipSaved[0].done === false, JSON.stringify(chipSaved[0]));
    await openForm(page, "c0"); await openPlan(page);

    // --- and one by hand, from the add row ---
    await click(page, "#tk-res"); await sleep(250);
    await page.evaluate((t) => { document.getElementById("tasknew").value = "Troponin"; document.getElementById("taskdue").value = t }, today);
    await click(page, "#tk-add"); await sleep(450);
    await click(page, "#tk-task"); await sleep(200);
    await page.evaluate((t) => { document.getElementById("tasknew").value = "Call the lab"; document.getElementById("taskdue").value = t }, tomorrow);
    await click(page, "#tk-add"); await sleep(450);
    await save(page);
    const afterHand = ((await store(page)).find((c) => c.id === "c0") || {}).tasks || [];
    check("R5 the add row can add a result as well as a task", afterHand.length === 3 && afterHand[1].k === "res" && afterHand[1].t === "Troponin" && afterHand[1].due === today, JSON.stringify(afterHand));
    check("R6 a plain task still carries no kind", afterHand[2] && !afterHand[2].k && afterHand[2].t === "Call the lab", JSON.stringify(afterHand[2]));
    const saved = (await store(page)).find((c) => c.id === "c0");
    check("R7 saving keeps the result fields on the case", saved && saved.tasks.length === 3 && saved.tasks[0].k === "res" && saved.tasks[0].val === "" && saved.tasks[0].done === false, JSON.stringify((saved || {}).tasks));

    // --- the case sheet block ---
    await openSheet(page, "c0");
    const sheetTxt = await txt(page, "#hosheet");
    check("R8 the case sheet has a Waiting on results block", /waiting on results/i.test(sheetTxt), sheetTxt.slice(0, 160));
    check("R9 each waiting item reads test · expected date", /CBC[\s\S]*expected/i.test(sheetTxt) && /Troponin[\s\S]*expected today/i.test(sheetTxt), sheetTxt.slice(0, 220));
    check("R10 the sheet counts the plain task, not the two results", /1 open task/.test(sheetTxt), (sheetTxt.match(/\d+ open tasks?/) || [""])[0]);
    await page.screenshot({ path: path.join(SHOTS, "r2-sheet-phone.png") });

    // --- Today ---
    await tab(page, "today");
    const tCards = await page.evaluate(() => [...document.querySelectorAll("#v-today .card")].map((c) => ({ h: (c.querySelector("h2") || {}).textContent || "", t: c.innerText.replace(/\n+/g, " | ") })));
    const waitCard = tCards.find((c) => /Waiting on results/.test(c.h));
    check("R11 Today has its own Waiting on results card", !!waitCard, tCards.map((c) => c.h).join(" / "));
    check("R12 the card lists the test, the case and when it is expected", !!waitCard && /CBC/.test(waitCard.t) && /B20/.test(waitCard.t) && /Expected/i.test(waitCard.t), waitCard ? waitCard.t.slice(0, 200) : "");
    const waitIdx = tCards.findIndex((c) => /Waiting on results/.test(c.h));
    const soonIdx = tCards.findIndex((c) => /Coming up/.test(c.h));
    const openIdx = tCards.findIndex((c) => /Open cases/.test(c.h));
    check("R13 it sits after Coming up and before Open cases", waitIdx > soonIdx && soonIdx > -1 && waitIdx < openIdx, [soonIdx, waitIdx, openIdx].join(","));
    const dueNow = tCards.find((c) => /Due now/.test(c.h));
    check("R14 a result whose day has come is in Due now, tagged Result", !!dueNow && /Troponin/.test(dueNow.t) && /Result/.test(dueNow.t), dueNow ? dueNow.t.slice(0, 200) : "no Due now card");
    check("R15 a result expected tomorrow stays out of Due now", !!dueNow && !/CBC/.test(dueNow.t), dueNow ? dueNow.t.slice(0, 200) : "");
    const hero = await page.evaluate(() => [...document.querySelectorAll("#v-today .stats > div")].map((d) => d.innerText.replace(/\n+/g, " ")));
    const dueNum = (hero[1] || "").match(/(\d+)/);
    check("R16 the due-today number counts the result that is due", !!dueNum && dueNum[1] === "1" && /due today/.test(hero[1] || ""), hero.join(" / "));
    check("R17 open cases still counts open cases", /2/.test(hero[0] || "") && /open cases/.test(hero[0] || ""), hero[0]);
    await page.screenshot({ path: path.join(SHOTS, "r3-today-phone.png") });

    // a row opens the case sheet, not the form
    await page.evaluate(() => { const b = [...document.querySelectorAll('#v-today [data-xact="cvview"]')][0]; if (b) b.click() }); await sleep(500);
    const opened = await page.evaluate(() => ({ sheet: !!document.getElementById("hosheet") && !document.getElementById("hosheet").classList.contains("hide"), sheetHas: /waiting on results/i.test((document.getElementById("hosheet") || {}).innerText || ""), formShown: (() => { const v = document.getElementById("v-add"); return !!v && !v.classList.contains("hide") })() }));
    check("R18 tapping a waiting row opens the case sheet, not the form", opened.sheet && opened.sheetHas && !opened.formShown, JSON.stringify(opened));

    // --- enter a result ---
    await page.evaluate(() => { const b = [...document.querySelectorAll('#hosheet [data-xact="cvres"]')].find((x) => /CBC/.test(x.closest(".trow").innerText)); if (b) b.click() }); await sleep(500);
    check("R19 the Result button asks for a value and a note", await page.evaluate(() => !!document.getElementById("resval") && !!document.getElementById("resnote")), "");
    await page.screenshot({ path: path.join(SHOTS, "r4-result-entry.png") });
    await page.evaluate(() => { document.getElementById("resval").value = "0.02"; document.getElementById("resnote").value = "repeat in 3 hours" });
    await click(page, '[data-xact="ressave"]'); await sleep(700);
    const c0 = (await store(page)).find((c) => c.id === "c0");
    const cbc = (c0.tasks || []).find((t) => t.t === "CBC");
    check("R20 saving sets the value, the date and done", cbc && cbc.done === true && cbc.val === "0.02" && cbc.rd === today && cbc.rn === "repeat in 3 hours", JSON.stringify(cbc));
    check("R21 it writes one follow-up line on the case", (c0.fu || []).some((f) => /^Result: CBC 0\.02 - repeat in 3 hours$/.test(f.t) && f.d === today), JSON.stringify(c0.fu));
    const backSheet = await txt(page, "#hosheet");
    check("R22 the sheet now lists it under Results back with its note", /results back/i.test(backSheet) && /CBC 0\.02/.test(backSheet) && /repeat in 3 hours/.test(backSheet), backSheet.slice(0, 320));
    const stillWait = await page.evaluate(() => [...document.querySelectorAll('#hosheet .trow')].map((r) => r.innerText.replace(/\n+/g, " ")));
    check("R23 a received result leaves the waiting list", stillWait.length === 1 && !/CBC/.test(stillWait.join(" | ")) && /Troponin/.test(stillWait.join(" | ")), JSON.stringify(stillWait));

    // --- the identifier check runs on the note ---
    await page.evaluate(() => { const b = [...document.querySelectorAll('#hosheet [data-xact="cvres"]')].find((x) => /Troponin/.test(x.closest(".trow").innerText)); if (b) b.click() }); await sleep(450);
    await page.evaluate(() => { document.getElementById("resval").value = "1.2"; document.getElementById("resnote").value = "call 01001234567" });
    await click(page, '[data-xact="ressave"]'); await sleep(500);
    const refused = await page.evaluate(() => { const w = document.getElementById("reswarn"); return { shown: !!w && w.style.display !== "none" && w.textContent.length > 5, still: !!document.getElementById("resval") } });
    const tRow = ((await store(page)).find((c) => c.id === "c0") || {}).tasks || [];
    refused.done = (tRow.filter((t) => t.t === "Troponin")[0] || {}).done;
    check("R24 a long number in the note stops the save", refused.shown && refused.still && refused.done === false, JSON.stringify(refused));
    await page.evaluate(() => { document.getElementById("resnote").value = "negative" });
    await click(page, '[data-xact="ressave"]'); await sleep(700);
    const c0b = (await store(page)).find((c) => c.id === "c0");
    check("R25 a clean note saves and the value is kept", (c0b.tasks || []).filter((t) => t.t === "Troponin")[0].val === "1.2", JSON.stringify((c0b.tasks || []).filter((t) => t.t === "Troponin")));
    const todayAfter = await page.evaluate(() => [...document.querySelectorAll("#v-today .card")].map((c) => (c.querySelector("h2") || {}).textContent || ""));
    check("R26 with everything back, Today drops the waiting card", !todayAfter.some((h) => /Waiting on results/.test(h)), todayAfter.join(" / "));

    // --- one more waiting result, then close the case ---
    await openForm(page, "c0");
    await click(page, "#tk-res"); await sleep(200);
    await page.evaluate(() => { document.getElementById("tasknew").value = "CXR" });
    await click(page, "#tk-add"); await sleep(450);
    await save(page);
    await openSheet(page, "c0");
    await click(page, '#hosheet [data-xact="cvtoggle"]'); await sleep(450);
    await page.evaluate(() => { const b = [...document.querySelectorAll("#chsheet [data-ch]")].find((x) => /^Close/i.test(x.textContent.trim())); if (b) b.click() }); await sleep(700);
    const closed = (await store(page)).find((c) => c.id === "c0");
    check("R27 a case closes with a result still waiting", closed.status === "Closed" && (closed.tasks || []).some((t) => t.t === "CXR" && t.k === "res" && !t.done), JSON.stringify((closed.tasks || []).filter((t) => t.k === "res")));
    await tab(page, "cases");
    const rowTxt = await txt(page, '#clist .item[data-edit="c0"]');
    check("R28 the case row says how many results are waiting", /1 result waiting/.test(rowTxt), rowTxt.slice(0, 220));

    // --- the printed logbook ---
    const pr1 = await printLogbook(page);
    check("R29 the printed logbook gains a Waiting on column", !!pr1 && pr1.th.indexOf("Waiting on") > -1, pr1 ? pr1.th.join(" | ") : "no print view");
    check("R30 it is the last column before the signature column", !!pr1 && pr1.th[pr1.th.length - 2] === "Waiting on" && pr1.th[pr1.th.length - 1] === "Supervisor sign", pr1 ? pr1.th.join(" | ") : "");
    const b20 = pr1 ? pr1.rows.find((r) => r.indexOf("B20") > -1) : null;
    check("R31 the cell carries the waiting test's name", !!b20 && b20[b20.length - 2] === "CXR", b20 ? b20.join(" | ") : "no row");
    check("R32 every printed row has the header's columns", !!pr1 && pr1.rows.every((r) => r.length === pr1.th.length), pr1 ? pr1.rows.map((r) => r.length).join(",") : "");

    // --- the CSV ---
    const csv = await exportCsv(page);
    const rows = parseCsv(csv);
    const head = rows[0] || [];
    check("R33 the two new columns are appended at the end", head[head.length - 2] === "pending_results" && head[head.length - 1] === "results_back", head.slice(-3).join(" | "));
    check("R34 the supervisor column has not moved", head[31] === "supervisor" && head.length === 37, head[31] + " / " + head.length);
    const r0 = rows.find((r) => r[1] === "B20") || [];
    check("R35 pending_results lists what is still out", /CXR \(\d{4}-\d{2}-\d{2}\)/.test(r0[35] || ""), JSON.stringify(r0[35]));
    check("R36 results_back lists what came back", /CBC: 0\.02 \(\d{4}-\d{2}-\d{2}\)/.test(r0[36] || ""), JSON.stringify(r0[36]));
    check("R37 the followup column labels a waiting result Result:, not Task:", /Result: CXR \(\d{4}-\d{2}-\d{2}\)/.test(r0[16] || "") && !/Task: CXR/.test(r0[16] || ""), JSON.stringify((r0[16] || "").slice(0, 160)));
    check("R38 a case with nothing waiting has empty new columns", (() => { const r1 = rows.find((r) => r[1] === "B21") || []; return (r1[35] || "") === "" && (r1[36] || "") === "" })(), "");

    // --- the handover carries the result fields ---
    await openSheet(page, "c0");
    await click(page, '#hosheet [data-xact="cvho"]'); await sleep(450);
    // pending results ride along with the tasks group, so tick it
    await page.evaluate(() => { const l = [...document.querySelectorAll("#hosheet label")].find((x) => /tasks/i.test(x.textContent)); const cb = l && l.querySelector("input"); if (cb && !cb.checked) cb.click() }); await sleep(300);
    await click(page, '#hosheet [data-xact="hocreate"]'); await sleep(900);
    const url = await page.evaluate(() => window._hoUrl || "");
    check("R39 the handover offers a link", /#h=/.test(url), url.slice(0, 40));
    const rctx = await browser.createBrowserContext(); const rp = await rctx.newPage();
    const rerrs = []; rp.on("pageerror", (e) => rerrs.push(String(e)));
    await rp.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await rp.goto(url, { waitUntil: "networkidle2" });
    await rp.waitForFunction(() => /Case from a colleague/.test(document.body.innerText), { timeout: 8000 });
    const prev = await rp.evaluate(() => document.querySelector(".sheetbody").innerText.replace(/\n+/g, " | "));
    check("R40 the preview shows the waiting result, not as a plain task", /waiting on results/i.test(prev) && /CBC/.test(prev) && /Tasks/.test(prev), prev.slice(0, 300));
    await rp.evaluate(() => { const b = document.querySelector('[data-xact="hoadd"]'); if (b) b.click() }); await sleep(800);
    const got = await rp.evaluate(() => { try { const cs = JSON.parse(localStorage.getItem("wardlog.v1") || "[]"); return (cs[0] || {}).tasks || [] } catch (e) { return [] } });
    const gotRes = got.filter((t) => t.k === "res");
    check("R41 a received pending result keeps every field", gotRes.some((t) => t.t === "CBC" && t.val === "0.02" && t.rn === "repeat in 3 hours" && t.rd === today && t.done === true), JSON.stringify(gotRes));
    check("R42 the plain task arrives as a plain task", got.some((t) => t.t === "Call the lab" && !t.k), JSON.stringify(got.map((t) => t.t + ":" + (t.k || "task"))));
    check("R43 no page errors on the receiving side", rerrs.length === 0, rerrs.join(" | "));
    await rctx.close();

    // --- the printed column goes away when nothing waits ---
    await openSheet(page, "c0");
    await page.evaluate(() => { const b = [...document.querySelectorAll('#hosheet [data-xact="cvres"]')][0]; if (b) b.click() }); await sleep(450);
    await page.evaluate(() => { document.getElementById("resval").value = "clear"; document.getElementById("resnote").value = "" });
    await click(page, '[data-xact="ressave"]'); await sleep(700);
    const pr2 = await printLogbook(page);
    check("R41 with nothing waiting the column is left out entirely", !!pr2 && pr2.th.indexOf("Waiting on") === -1, pr2 ? pr2.th.join(" | ") : "");
    check("R42 and every row still matches the header", !!pr2 && pr2.rows.every((r) => r.length === pr2.th.length), pr2 ? pr2.rows.map((r) => r.length).join(",") : "");

    // --- old cases are untouched ---
    const plain = (await store(page)).find((c) => c.id === "c1");
    check("R44 a case with no results has an untouched task list", (plain.tasks || []).length === 0, JSON.stringify(plain.tasks));
    check("R45 no page errors on the phone", errs.length === 0, errs.join(" | "));

    // --- one row per result on Today, a real tap target, no duplicate orders ---
    {
      const { page: np, errs: nerrs } = await boot(browser, false);
      const y1 = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10) })();
      const y5 = (() => { const d = new Date(); d.setDate(d.getDate() + 5); return d.toISOString().slice(0, 10) })();
      const custom = { cases: [
        { id: "c9", date: y1, tag: "B30", age: "44", sex: "F", setting: "ER", cc: "Other", ccOther: "Fatigue", role: "Clerked", sv: "Observation", status: "Open", outcome: "", dx: "x", notes: "", created: 1, updated: 1, tasks: [
          { t: "CXR", k: "res", o: y1, due: y1, done: false, val: "", rn: "", rd: "" },
          { t: "Troponin", k: "res", o: today, due: today, done: false, val: "", rn: "", rd: "" },
          { t: "FBC", k: "res", o: today, due: y5, done: false, val: "", rn: "", rd: "" } ] } ],
        lb: { logbooks: [], reqs: [] } };
      await np.evaluate((d) => { localStorage.setItem("wardlog.v1", JSON.stringify(d.cases)); localStorage.setItem("wardlog.lb", JSON.stringify(d.lb)) }, custom);
      await np.reload({ waitUntil: "networkidle2" }); await np.waitForSelector("#v-today .card"); await sleep(400);
      const once = await np.evaluate(() => {
        const cards = [...document.querySelectorAll("#v-today .card")];
        const due = cards.find((c) => /Due now/i.test((c.querySelector("h2") || {}).textContent || ""));
        const wait = cards.find((c) => /Waiting on results/i.test((c.querySelector("h2") || {}).textContent || ""));
        const all = document.getElementById("v-today").innerText;
        const n = (w) => (all.match(new RegExp(w, "g")) || []).length;
        return { cxr: n("CXR"), trop: n("Troponin"), fbc: n("FBC"),
          dueTxt: due ? due.innerText : "", waitTxt: wait ? wait.innerText : "" };
      });
      check("R52 a result whose day has come shows once, in Due now only", once.cxr === 1 && once.trop === 1 && /CXR/.test(once.dueTxt) && /Troponin/.test(once.dueTxt) && !/CXR/.test(once.waitTxt) && !/Troponin/.test(once.waitTxt), JSON.stringify(once).slice(0, 320));
      check("R53 a later result shows once, in the waiting card only", once.fbc === 1 && /FBC/.test(once.waitTxt) && !/FBC/.test(once.dueTxt), once.waitTxt.replace(/\n+/g, " ").slice(0, 200));

      // the R badge: 44 by 44 of tap area, and a tap just left of the drawn circle lands on it
      await openForm(np, "c9");
      await openPlan(np);
      await np.evaluate(() => { const b = document.querySelector('#v-add [data-plres="CXR"]'); if (b) b.scrollIntoView({ block: "center" }) });
      await sleep(500);
      const hit = await np.evaluate(() => {
        const b = document.querySelector('#v-add [data-plres="CXR"]'); if (!b) return { err: "no badge" };
        const r = b.getBoundingClientRect(); const cs = getComputedStyle(b, "::after");
        const x = r.left - 9, y = r.top + r.height / 2;
        const at = document.elementFromPoint(x, y);
        const owner = at && at.closest ? at.closest("[data-plres]") : null;
        return { w: Math.round(r.width), h: Math.round(r.height), aw: cs.width, ah: cs.height, owner: owner ? owner.dataset.plres : "", planOn: (() => { const c = document.querySelector('#v-add [data-pl="CXR"]'); return !!c && c.classList.contains("on") })() };
      });
      check("R54 the R badge carries a 44 by 44 tap area", hit.aw === "44px" && hit.ah === "44px", JSON.stringify(hit));
      check("R55 a tap just outside the drawn circle opens the result sheet, it does not tick the plan", hit.owner === "CXR", JSON.stringify(hit));
      await np.evaluate(() => { const r = document.querySelector('#v-add [data-plres="CXR"]'); if (r) { const b = r.getBoundingClientRect(); const at = document.elementFromPoint(b.left - 9, b.top + b.height / 2); if (at) at.click() } });
      await sleep(500);
      const afterTap = await np.evaluate(() => ({
        rows: (document.getElementById("tasklist") || {}).textContent || "",
        planOn: (() => { const c = document.querySelector('#v-add [data-pl="CXR"]'); return !!c && c.classList.contains("on") })(),
        chips: document.querySelectorAll('#v-add [data-plres="CXR"]').length
      }));
      check("R56 that tap orders the result and leaves the plan alone", /CXR/.test(afterTap.rows) && /Result/.test(afterTap.rows) && !afterTap.planOn, JSON.stringify(afterTap));

      // ordering the same test twice does not make two waiting rows
      await np.evaluate(() => { const r = document.querySelector('#v-add [data-plres="CXR"]'); if (r) r.click() }); await sleep(350);
      await np.evaluate(() => { const r = document.querySelector('#v-add [data-plres="CXR"]'); if (r) r.click() }); await sleep(350);
      const dupRows = await np.evaluate(() => (document.getElementById("tasklist") || {}).textContent || "");
      await save(np);
      const dupSaved = ((await store(np)).find((c) => c.id === "c9") || {}).tasks || [];
      const cxrWait = dupSaved.filter((t) => t.t === "CXR" && t.k === "res" && !t.done);
      check("R57 ordering the same test twice leaves one waiting row", cxrWait.length === 1 && (dupRows.match(/CXR/g) || []).length === 1, cxrWait.length + " waiting / " + (dupRows.match(/CXR/g) || []).length + " in the list");
      // re-saving a result replaces its follow-up line instead of adding a second
      await openForm(np, "c9");
      await np.evaluate(() => { const b = document.querySelector('#tasklist [data-xact="taskres"]'); if (b) b.click() }); await sleep(500);
      await np.evaluate(() => { const v = document.getElementById("resval"); if (v) v.value = "150000" });
      await click(np, '[data-xact="ressave"]'); await sleep(650);
      await openForm(np, "c9");
      await np.evaluate(() => { const b = document.querySelector('#tasklist [data-xact="taskres"]'); if (b) b.click() }); await sleep(500);
      const prefilled = await np.evaluate(() => (document.getElementById("resval") || {}).value);
      await np.evaluate(() => { const v = document.getElementById("resval"); if (v) v.value = "160000" });
      await click(np, '[data-xact="ressave"]'); await sleep(650);
      const fuLines = (((await store(np)).find((c) => c.id === "c9") || {}).fu || []).filter((f) => /^Result: CXR /.test(f.t));
      check("R58 re-saving a result replaces its follow-up line", prefilled === "150000" && fuLines.length === 1 && /160000/.test(fuLines[0].t), prefilled + " / " + JSON.stringify(fuLines));

      // a long numeric result is a value, not an identifier
      await np.evaluate(() => { const b = document.querySelector('nav [data-tab="bk"]'); if (b) b.click() }); await sleep(500);
      await np.evaluate(() => { const b = document.querySelector('[data-act="exp-csv"]'); if (b) b.click() }); await sleep(1200);
      const exportWarn = await np.evaluate(() => /long number/i.test(document.body.innerText));
      const csvFiles = fs.readdirSync(DL).filter((f) => /\.csv$/.test(f));
      check("R59 a long numeric result does not trip the export warning", !exportWarn && csvFiles.length === 1, exportWarn + " / " + csvFiles.join(","));

      // a pending result is ordered on the case date
      await openForm(np, "c9");
      await openPlan(np);
      await np.evaluate(() => { const b = document.querySelector('#v-add [data-plres="CBC"]'); if (b) b.click() }); await sleep(400);
      await save(np);
      const orderedOn = (((await store(np)).find((c) => c.id === "c9") || {}).tasks || []).filter((t) => t.t === "CBC" && t.k === "res")[0] || {};
      check("R60 a result ordered on a back-dated case carries the case date", orderedOn.o === y1, JSON.stringify(orderedOn) + " vs case " + y1);

      check("R61 no page errors on this pass", nerrs.length === 0, nerrs.join(" | "));
      await np.close();
    }

    // ================= B. desktop width =================
    const { page: dp, errs: derrs } = await boot(browser, true);
    await openForm(dp, "c0");
    await openPlan(dp);
    await click(dp, '#v-add [data-pl="CXR"]'); await sleep(300);
    await click(dp, '#v-add [data-plres="CXR"]'); await sleep(450);
    await save(dp);
    const dSaved = (await store(dp)).find((c) => c.id === "c0");
    check("R46 ordering from a plan chip works at desktop width", (dSaved.tasks || []).some((t) => t.t === "CXR" && t.k === "res"), JSON.stringify((dSaved.tasks || [])));
    await tab(dp, "today");
    const dWait = await page2Card(dp);
    check("R47 Today shows the waiting card at desktop width", !!dWait && /CXR/.test(dWait.t), dWait ? dWait.t.slice(0, 160) : "");
    await dp.screenshot({ path: path.join(SHOTS, "r5-today-desktop.png") });
    await openSheet(dp, "c0");
    const dSheet = await txt(dp, "#hosheet");
    check("R48 the case sheet block shows at desktop width", /waiting on results/i.test(dSheet) && /CXR/.test(dSheet), dSheet.slice(0, 160));
    await dp.screenshot({ path: path.join(SHOTS, "r6-sheet-desktop.png") });
    // the chest pain plan (a different renderer) offers it too
    await openForm(dp, "c1");
    await openPlan(dp);
    const cpItem = await dp.evaluate(() => { const b = [...document.querySelectorAll('#v-add [data-cpl]')].filter((x) => !x.classList.contains("gip"))[0]; return b ? b.dataset.cpl : "" });
    const cpRes = await dp.evaluate((l) => !!document.querySelector('#v-add [data-plres="' + l + '"]'), cpItem);
    check("R49 the complaint-specific plan offers the same action on the row", cpRes, cpItem);
    await dp.evaluate((l) => { const b = document.querySelector('#v-add [data-plres="' + l + '"]'); if (b) b.click() }, cpItem); await sleep(450);
    const cpDom = await txt(dp, "#tasklist");
    await save(dp);
    const cpTasks = (((await store(dp)).find((c) => c.id === "c1") || {}).tasks || []).filter((t) => t.k === "res").map((t) => t.t);
    check("R50 it creates a pending result on that plan too", cpTasks.indexOf(cpItem) > -1 && /Result/.test(cpDom), JSON.stringify(cpTasks) + " vs " + cpItem);
    const strip = await dp.evaluate(() => ({ box: !!document.getElementById("plresbox"), hint: /Tap R beside an order/.test((document.getElementById("plancard") || {}).textContent || "") }));
    check("R50b the old Waiting for result strip is gone and one helper line explains R", !strip.box && strip.hint, JSON.stringify(strip));
    check("R51 no page errors at desktop width", derrs.length === 0, derrs.join(" | "));
  } finally {
    await browser.close(); srv.close();
  }
  const bad = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - bad.length) + "/" + results.length + " checks passed");
  if (bad.length) { console.log("FAILED: " + bad.map((b) => b.n).join(", ")); process.exit(1) }
})();
async function page2Card(page) {
  return page.evaluate(() => {
    const c = [...document.querySelectorAll("#v-today .card")].find((x) => /Waiting on results/.test((x.querySelector("h2") || {}).textContent || ""));
    return c ? { h: "Waiting on results", t: c.innerText.replace(/\n+/g, " | ") } : null;
  });
}
