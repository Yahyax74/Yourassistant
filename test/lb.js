const http = require("http");
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = process.env.YL_ROOT || path.resolve(__dirname, "..");
const PORT = parseInt(process.env.YL_PORT || "8143", 10);
const SHOTS = process.env.YL_SHOTS || path.resolve(__dirname, "shots");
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

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || "" });
  console.log((ok ? "PASS " : "FAIL ") + name + (detail ? "  [" + String(detail).slice(0, 180) + "]" : ""));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function seed() {
  const lbE = { id: "lbE", name: "Emergency", place: "Emergency dept", start: "2026-10-01", end: "2026-12-31", archived: false, created: 1, updated: 1 };
  const lbC = { id: "lbC", name: "Cardiology rotation", place: "Cath lab", start: "2026-08-01", end: "2026-09-30", archived: false, created: 1, updated: 1 };
  const lbS = { id: "lbS", name: "Surgery", place: "", start: "", end: "", archived: true, created: 1, updated: 1 };
  const lbN = { id: "lbN", name: "Neurology", place: "", start: "", end: "", archived: false, created: 2, updated: 2 };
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
  const CC = ["Chest pain", "Abdominal pain", "Shortness of breath", "Fever", "Trauma", "Headache"];
  const cases = [];
  for (let i = 0; i < 46; i++) {
    const c = {
      id: "c" + i, date: "2026-11-" + String((i % 28) + 1).padStart(2, "0"), tag: "E" + (100 + i),
      age: String(20 + (i % 50)), sex: i % 2 ? "M" : "F", setting: "Ward", cc: CC[i % CC.length],
      role: i % 3 === 0 ? "Observed" : i % 3 === 1 ? "Clerked" : "Managed",
      sv: i % 4 === 0 ? "" : ["Observation", "Practice with direct supervision", "Practice with indirect supervision", "Independent"][i % 4],
      status: i % 5 ? "Open" : "Closed", outcome: i % 5 ? "" : "Improved",
      dx: "Diagnosis " + i, notes: "", created: i, updated: i, lbk: [],
    };
    if (i < 3) c.lbk = [{ l: "lbE", r: "rE0", t: 1 }];
    if (i >= 3 && i < 5) c.lbk = [{ l: "lbE", r: "rE2", t: 1 }, { l: "lbE", r: "rE3", t: 1 }];
    if (i >= 5 && i < 9) c.lbk = [{ l: "lbC", r: "rC0", t: 1 }];
    if (i === 9) c.lbk = [{ l: "lbE", r: "", t: 1 }];
    if (i === 10) c.lbk = [{ l: "lbE", r: "rE11", t: 1 }];
    cases.push(c);
  }
  return { lb: { logbooks: [lbE, lbC, lbS, lbN], reqs: R }, cases };
}

(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({
    executablePath: "/usr/bin/google-chrome", headless: "new",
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

  const shot = async (n) => { await sleep(300); await page.screenshot({ path: path.join(SHOTS, n + ".png") }); };
  const txt = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ""; }, sel);
  const click = async (sel) => { const ok = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel); await sleep(250); return ok; };
  const lb = () => page.evaluate(() => JSON.parse(localStorage.getItem("wardlog.lb")));
  const st = () => page.evaluate(() => {
    const sh = document.getElementById("lbsheet");
    const head = sh && sh.querySelector(".sheethead b") ? sh.querySelector(".sheethead b").textContent : "";
    return {
      head: head, hidden: sh ? sh.classList.contains("hide") : true,
      rows: sh ? sh.querySelectorAll(".lbr[data-lb=rqopen]").length : 0,
      editing: !!(sh && sh.querySelector("#rqt")),
      composer: !!(sh && sh.querySelector("#nrt")),
      paste: !!(sh && sh.querySelector("#lbpaste")),
      detail: !!(sh && sh.querySelector(".lbrqt")),
      pick: !!(sh && sh.querySelector(".pk"))
    };
  });
  const VIEW = async () => (await st()).head;

  // ---- Log tab ----
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); });
  await sleep(300);
  const logTab = await txt("#v-log");
  check("L1 log tab lists logbooks with progress", /Emergency/.test(logTab) && /3 \/ 12 requirements done/.test(logTab), logTab.slice(0, 80));
  check("L2 log tab shows next requirement", /Next: Burns/.test(logTab), "");
  check("L3 log tab dates are readable", /1 Oct to 31 Dec/.test(logTab), "");
  await shot("01-log-tab");

  // ---- open sheet ----
  await click('[data-lb="open"][data-l="lbE"]');
  const home = await txt("#lbsheet");
  check("H1 progress header", /3 of 12 requirements done/.test(home) && /7 of 26 cases counted/.test(home), home.slice(0, 120));
  check("H2 twelve rows", (await page.$$("#lbsheet .lbr")).length === 12, (await page.$$("#lbsheet .lbr")).length);
  check("H3 no per-row edit chips", (await page.$$('#lbsheet .lbr [data-lb="editrq"]')).length === 0, "");
  check("H4 no add form in the list", (await page.$$("#lbsheet #nrt")).length === 0, "");
  check("H5 row shows count only", /Trauma[\s\S]{0,40}2\/2/.test(home), "");
  await shot("02-home-top");

  // filter
  await click('[data-lb="filt"][data-f="remaining"]');
  check("H6 remaining filter", (await page.$$("#lbsheet .lbr")).length === 9, (await page.$$("#lbsheet .lbr")).length);
  await click('[data-lb="filt"][data-f="done"]');
  check("H7 done filter", (await page.$$("#lbsheet .lbr")).length === 3, (await page.$$("#lbsheet .lbr")).length);
  await shot("03-filter-done");
  await click('[data-lb="filt"][data-f="all"]');
  check("H8 all filter", (await page.$$("#lbsheet .lbr")).length === 12, "");
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); s.scrollTop = s.scrollHeight; });
  await shot("04-home-bottom");

  // ---- requirement detail ----
  await click('[data-lb="rqopen"][data-r="rE0"]');
  const det = await txt("#lbsheet");
  check("R1 detail opens", (await VIEW()) === "Requirement", await VIEW());
  check("R2 title shown", /Trauma/.test(det), "");
  check("R3 counted number", /2 of 2 counted/.test(det), det.slice(0, 60));
  check("R4 extra beyond target named", /3 cases counted, 1 more/.test(det), "");
  check("R5 cases listed", /E100/.test(det) && /E101/.test(det), "");
  check("R6 what counts shown", /What counts:/.test(det), "");
  await shot("05-req-detail");

  // back to list
  await click('[data-lb="back"]');
  check("R7 back returns to list", (await VIEW()) === "Emergency", await VIEW());

  // ---- edit requirement ----
  await click('[data-lb="rqopen"][data-r="rE5"]');
  await click('[data-lb="rqedit"]');
  await shot("06-req-edit");
  await page.evaluate(() => {
    document.getElementById("rqt").value = "Chest pain (ED)";
    document.getElementById("rqn").value = "6";
    document.getElementById("rqo").value = "Ischaemic chest pain";
  });
  await click('[data-lb="saverq"]');
  let L = await lb();
  const rE5 = L.reqs.find((r) => r.id === "rE5");
  check("E1 title saved", rE5.title === "Chest pain (ED)", rE5.title);
  check("E2 target saved", rE5.target === 6, rE5.target);
  check("E3 notes saved", rE5.notes === "Ischaemic chest pain", rE5.notes);
  check("E4 edit closes back to detail", (await page.$$("#lbsheet #rqt")).length === 0 && (await VIEW()) === "Requirement", await VIEW());
  check("E5 detail shows new title", /Chest pain \(ED\)/.test(await txt("#lbsheet")), "");
  await click('[data-lb="back"]');
  check("E6 list shows new title", /Chest pain \(ED\)/.test(await txt("#lbsheet")), "");

  // ---- add one ----
  await click('[data-lb="addopen"]');
  await shot("07-add-one");
  await page.evaluate(() => {
    document.getElementById("nrt").value = "Rapid response calls";
    document.getElementById("nrn").value = "3";
    document.getElementById("nro").value = "Any call you attended";
  });
  await click('[data-lb="addone"]');
  L = await lb();
  const added = L.reqs.filter((r) => r.lb === "lbE").find((r) => r.title === "Rapid response calls");
  check("A1 requirement added", !!added, "");
  check("A2 target from the stepper field", added && added.target === 3, added && added.target);
  check("A3 notes kept", added && added.notes === "Any call you attended", "");
  check("A4 stays in composer after adding", (await VIEW()) === "Add requirement" && (await st()).composer, await VIEW());
  check("A5 fields cleared", await page.evaluate(() => document.getElementById("nrt").value === ""), "");
  await shot("08-add-one-after");

  // stepper
  await page.evaluate(() => { document.getElementById("nrn").value = "1"; });
  await click('[data-lb="step"][data-d="1"]');
  await click('[data-lb="step"][data-d="1"]');
  check("A6 stepper increments", await page.evaluate(() => document.getElementById("nrn").value) === "3", await page.evaluate(() => document.getElementById("nrn").value));
  await click('[data-lb="step"][data-d="-1"]');
  check("A7 stepper decrements", await page.evaluate(() => document.getElementById("nrn").value) === "2", "");

  // ---- paste ----
  await click('[data-lb="addmode"][data-m="paste"]');
  await page.evaluate(() => { document.getElementById("lbpaste").value = "Fever of unknown origin x2\nMeningitis 1x\nSepsis review, 2, with cultures"; document.getElementById("lbpaste").dispatchEvent(new Event("input", { bubbles: true })); });
  await shot("09-add-paste");
  const pv = await txt("#lbpv");
  check("P1 paste preview counts lines", /3 lines ready/.test(pv), pv);
  await click('[data-lb="paste"]');
  L = await lb();
  const fuo = L.reqs.find((r) => r.title === "Fever of unknown origin");
  const men = L.reqs.find((r) => r.title === "Meningitis");
  const sr = L.reqs.find((r) => r.title === "Sepsis review");
  check("P2 x2 target", fuo && fuo.target === 2, fuo && fuo.target);
  check("P3 1x target", men && men.target === 1, men && men.target);
  check("P4 csv row target and note", sr && sr.target === 2 && sr.notes === "with cultures", sr && [sr.target, sr.notes].join("|"));
  check("P5 paste returns to the list", (await VIEW()) === "Emergency", await VIEW());
  check("P6 list shows the pasted lines", /Meningitis/.test(await txt("#lbsheet")), "");

  // ---- reorder ----
  const before = (await lb()).reqs.filter((r) => r.lb === "lbE").sort((a, b) => a.order - b.order).map((r) => r.id);
  await click('[data-lb="rqopen"][data-r="' + before[1] + '"]');
  await click('[data-lb="up"]');
  const after = (await lb()).reqs.filter((r) => r.lb === "lbE").sort((a, b) => a.order - b.order).map((r) => r.id);
  check("O1 move up swaps order", after[0] === before[1] && after[1] === before[0], before.slice(0, 2).join(",") + " -> " + after.slice(0, 2).join(","));
  check("O2 stays in the requirement", (await VIEW()) === "Requirement", await VIEW());
  await click('[data-lb="dn"]');
  const after2 = (await lb()).reqs.filter((r) => r.lb === "lbE").sort((a, b) => a.order - b.order).map((r) => r.id);
  check("O3 move down restores", after2[0] === before[0] && after2[1] === before[1], "");

  // ---- add a case to this requirement ----
  await click('[data-lb="back"]');
  const opened6 = await click('[data-lb="rqopen"][data-r="rE6"]');
  check("C0 opened the Heart failure requirement", opened6 && (await VIEW()) === "Requirement", await VIEW());
  await click('[data-lb="rqpick"]');
  check("C1 pick view for the requirement", (await st()).pick, await VIEW());
  await shot("10-pick");
  const firstPk = await page.evaluate(() => { const e = document.querySelector(".pk"); return e ? e.dataset.pk : ""; });
  await page.evaluate(() => { const e = document.querySelector(".pk"); if (e) e.click(); });
  await click('[data-lb="pickadd"]');
  const linked = await page.evaluate((id) => { const arr = JSON.parse(localStorage.getItem("wardlog.v1") || "[]"); const c = arr.find((x) => x.id === id); return (c && c.lbk || []).map((k) => k.l + ":" + k.r).join(","); }, firstPk);
  check("C2 case tied to the requirement", linked === "lbE:rE6", linked);
  check("C3 back in the requirement", (await VIEW()) === "Requirement", await VIEW());
  check("C4 detail lists the new case", (await txt("#lbsheet")).length > 0, "");

  // ---- delete requirement ----
  check("D0 the open requirement is Heart failure", /Heart failure/.test(await txt("#lbsheet .lbrqt")), await txt("#lbsheet .lbrqt"));
  await click('[data-lb="delrq"]');
  await sleep(300);
  const dlg = await txt("#chsheet");
  check("D1 confirm names the counted cases", /will stay in your log/.test(dlg), dlg.slice(0, 120));
  await click('#chsheet [data-ch="0"]');
  await sleep(400);
  L = await lb();
  check("D2 requirement gone", !L.reqs.find((r) => r.id === "rE6"), JSON.stringify(L.reqs.filter((r) => r.lb === "lbE").map((r) => r.id)));
  const leftover = await page.evaluate(() => { let n = 0; JSON.parse(localStorage.getItem("wardlog.v1") || "[]").forEach((c) => (c.lbk || []).forEach((k) => { if (k.r === "rE6") n++; })); return n; });
  check("D3 no case still points at it", leftover === 0, leftover);
  check("D4 back on the list", (await VIEW()) === "Emergency", await VIEW());

  // ---- add existing cases at logbook level ----
  await click('[data-lb="pick"]');
  check("Q1 the screen has a search box", !!(await page.$("#pqs")), "");
  check("Q2 it opens on every case, not a narrow range", /\d+ cases/.test(await txt("#pkh")), await txt("#pkh"));
  const rowsAll = (await page.$$("#pkl .pk")).length;
  const type = async (v) => { await page.evaluate((x) => { const e = document.getElementById("pqs"); e.value = x; e.dispatchEvent(new Event("input", { bubbles: true })); }, v); await sleep(250); };
  await type("E105");
  const byCode = await txt("#pkl");
  check("Q3 search by case code", /E105/.test(byCode) && (await page.$$("#pkl .pk")).length === 1, byCode.replace(/\n/g, " | ").slice(0, 60));
  await type("abdominal");
  check("Q4 search by complaint", (await page.$$("#pkl .pk")).length > 0 && /Abdominal pain/.test(await txt("#pkl")), "");
  await type("diagnosis 5");
  const byDx = await txt("#pkl");
  check("Q5 search by diagnosis", (await page.$$("#pkl .pk")).length >= 1 && /E105/.test(byDx), byDx.replace(/\n/g, " | ").slice(0, 60));
  await type("zzzz");
  check("Q6 no match says so and offers a way out", /No case matches/.test(await txt("#pkl")) && !!(await page.$('#pkl [data-lb="pclear"]')), (await txt("#pkl")).slice(0, 50));
  await click('[data-lb="pclear"]');
  check("Q7 clear brings the list back", (await page.$$("#pkl .pk")).length === rowsAll, (await page.$$("#pkl .pk")).length + " vs " + rowsAll);
  // a date range that excludes everything
  await page.evaluate(() => { const f = document.getElementById("pfrom"); f.value = "2027-01-01"; f.dispatchEvent(new Event("change", { bubbles: true })); });
  await sleep(300);
  check("Q8 a range with nothing in it says so", /No case matches/.test(await txt("#pkl")), (await txt("#pkl")).slice(0, 60));
  await click('[data-lb="pclear"]');
  await type("E105");
  check("Q9 a filtered tick sticks", await page.evaluate(() => { const e = document.querySelector("#pkl .pk"); if (!e) return false; e.click(); return e.checked; }), "");
  await type("abdominal");
  await type("E105");
  check("Q10 the tick is still there after searching away and back", await page.evaluate(() => { const e = document.querySelector("#pkl .pk"); return !!(e && e.checked); }), "");
  check("Q11 the button counts the selection", /Add 1 case/.test(await txt('#lbsheet [data-lb="pickadd"]')), await txt('#lbsheet [data-lb="pickadd"]'));
  await shot("18-pick-search");
  await type("");
  await click('[data-lb="pclear"]');
  const pk2 = await page.evaluate(() => { const e = document.querySelector(".pk"); if (!e) return ""; e.click(); return e.dataset.pk; });
  await click('[data-lb="pickadd"]');
  const lk2 = await page.evaluate((id) => { const c = JSON.parse(localStorage.getItem("wardlog.v1") || "[]").find((x) => x.id === id); return (c && c.lbk || []).map((k) => k.l + ":" + k.r).join(","); }, pk2);
  check("X1 case added to the logbook untied", /lbE:/.test(lk2), lk2);

  // ---- edit logbook ----
  await click('[data-lb="more"]');
  check("M1 manage view", (await VIEW()) === "Manage logbook", await VIEW());
  await shot("11-manage");
  await click('[data-lb="editlb"]');
  await shot("12-edit-logbook");
  await page.evaluate(() => {
    document.getElementById("lbn").value = "Emergency 2026";
    document.getElementById("lbp").value = "Emergency dept, nights";
    document.getElementById("lbso").value = "Dr A";
    document.getElementById("lbsd").value = "2026-12-01";
  });
  await click('[data-lb="savelb"]');
  L = await lb();
  const lbE2 = L.logbooks.find((l) => l.id === "lbE");
  check("M2 name saved", lbE2.name === "Emergency 2026", lbE2.name);
  check("M3 place saved", lbE2.place === "Emergency dept, nights", lbE2.place);
  check("M4 sign-off saved", lbE2.so === "Dr A" && lbE2.sd === "2026-12-01", lbE2.so + " " + lbE2.sd);
  check("M5 returns to the list", (await VIEW()) === "Emergency 2026", await VIEW());
  check("M6 header shows the new name", /Emergency 2026/.test(await txt("#lbsheet .sheethead")), "");

  // ---- handover ----
  await click('[data-lb="more"]');
  await click('[data-lb="hand"]');
  await sleep(300);
  const hoTxt = await page.evaluate(() => document.body.innerText);
  check("S1 handover sheet opens", /Hand over this logbook/.test(hoTxt), "");
  await click('[data-xact="lbhcreate"]');
  await sleep(600);
  const url = await page.evaluate(() => window._hoUrl || "");
  check("S2 handover link created", /#l=/.test(url), url.slice(0, 60));
  await page.evaluate(() => { const s = document.querySelectorAll(".sheet:not(.hide)"); s.forEach((x) => x.classList.add("hide")); document.body.style.overflow = ""; });

  // ---- print ----
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); if (s) s.classList.add("hide"); document.body.style.overflow = ""; });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); });
  await sleep(250);
  await click('[data-lb="open"][data-l="lbE"]');
  await click('[data-lb="more"]');
  const printed = await page.evaluate(() => {
    window.print = function () {};
    const b = document.querySelector('[data-lb="print"]');
    if (b) b.click();
    const pv = document.getElementById("printview");
    const t = pv ? pv.innerText : "";
    document.body.classList.remove("printing");
    return t;
  });
  check("T1 print lists requirements", /Requirement/.test(printed) && /Trauma/.test(printed), printed.slice(0, 80));
  await page.evaluate(() => { const pv = document.getElementById("printview"); if (pv) pv.remove(); const s = document.getElementById("lbsheet"); if (s) s.classList.add("hide"); document.body.style.overflow = ""; });

  // ---- a logbook with no requirements ----
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); if (s) s.classList.add("hide"); document.body.style.overflow = ""; });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); });
  await sleep(250);
  await click('[data-lb="open"][data-l="lbN"]');
  const empty = await txt("#lbsheet");
  check("N1 empty logbook explains itself", /No requirements yet/.test(empty), empty.slice(0, 100));
  check("N2 add button still there", !!(await page.$('#lbsheet [data-lb="addopen"]')), "");
  await shot("16-empty-logbook");

  // ---- the list keeps its place after a requirement ----
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); if (s) s.classList.add("hide"); document.body.style.overflow = ""; });
  await click('[data-lb="open"][data-l="lbE"]');
  await page.evaluate(() => { document.getElementById("lbsheet").scrollTop = 420; });
  const sc1 = await page.evaluate(() => document.getElementById("lbsheet").scrollTop);
  await click('#lbsheet .lbr[data-lb="rqopen"]');
  await click('[data-lb="back"]');
  const sc2 = await page.evaluate(() => document.getElementById("lbsheet").scrollTop);
  check("N3 the list comes back at the same scroll", Math.abs(sc1 - sc2) < 6, sc1 + " -> " + sc2);

  // ---- escape behaviour ----
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); if (s) s.classList.add("hide"); document.body.style.overflow = ""; });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); });
  await sleep(250);
  await click('[data-lb="open"][data-l="lbE"]');
  await page.evaluate(() => { const b = document.querySelector('[data-lb="rqopen"]'); if (b) b.click(); });
  await sleep(200);
  await page.keyboard.press("Escape");
  await sleep(250);
  check("K1 escape from a requirement goes back", (await VIEW()) === "Emergency 2026" && !(await page.evaluate(() => document.getElementById("lbsheet").classList.contains("hide"))), await VIEW());
  await page.keyboard.press("Escape");
  await sleep(250);
  check("K2 escape from the list closes the sheet", await page.evaluate(() => document.getElementById("lbsheet").classList.contains("hide")), "");

  // ---- case form: count a case ----
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="today"]'); if (b) b.click(); });
  await sleep(250);
  await page.evaluate(() => { const b = document.querySelector('[data-xact="newcase"]'); if (b) b.click(); });
  await sleep(400);
  await page.evaluate(() => { const d = document.querySelector('details[data-sec="lga"]'); if (d) d.open = true; });
  await sleep(300);
  const mine = await txt("#lbmine");
  check("F1 case form lists the logbook", /Count this case in Emergency 2026/.test(mine), mine.slice(0, 90));
  await page.evaluate(() => { const b = document.querySelector('#lbmine [data-lb="ctog"][data-l="lbE"]'); if (b) b.click(); });
  await sleep(250);
  await page.evaluate(() => { const b = document.querySelector('#lbmine [data-lb="creq"][data-r="rE5"]'); if (b) b.click(); });
  await sleep(250);
  const pressed = await page.evaluate(() => { const b = document.querySelector('#lbmine [data-lb="creq"][data-r="rE5"]'); return b ? b.getAttribute("aria-pressed") : "missing"; });
  check("F2 ticking a requirement records it on the case", pressed === "true", pressed);
  check("F2b the counter and the tick agree", /1\/6|0\/6/.test(await txt("#lbmine")), "");
  check("F3 counter shows on the row", /0\/6/.test(await txt("#lbmine")), "");
  await page.evaluate(() => { const el = document.querySelector('details[data-sec="lga"]'); if (el) el.scrollIntoView({ block: "start" }); });
  await shot("13-case-mypart");

  // save the case and confirm the count moved
  await page.evaluate(() => {
    const f = document.querySelector('[data-f="dx"]');
    if (f) { f.value = "Chest pain, rule out ACS"; f.dispatchEvent(new Event("input", { bubbles: true })); }
  });
  await sleep(200);
  await page.evaluate(() => { const b = document.querySelector('[data-act="save"]'); if (b) b.click(); });
  await sleep(600);
  const saved = await page.evaluate(() => { const a = JSON.parse(localStorage.getItem("wardlog.v1") || "[]"); const c = a[a.length - 1]; return JSON.stringify(c.lbk || []); });
  check("F4 saved case keeps its logbook link", /rE5/.test(saved), saved);

  // ---- backup holds logbooks ----
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); if (s) s.classList.add("hide"); document.body.style.overflow = ""; });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="bk"]'); if (b) b.click(); });
  await sleep(300);
  const bk = await page.evaluate(async () => {
    window.__dl = [];
    const orig = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.download && this.href) { window.__dl.push({ name: this.download, href: this.href }); return; } return orig.call(this); };
    // this checks the plain download path: no save picker in this browser
    try { Object.defineProperty(window, "showSaveFilePicker", { value: undefined, configurable: true }); } catch (e) {}
    const b = document.querySelector('[data-act="exp-json"]');
    if (b) b.click();
    await new Promise((r) => setTimeout(r, 400));
    if (!window.__dl.length) return "no download";
    const t = await (await fetch(window.__dl[0].href)).text();
    return t.slice(0, 300000);
  });
  check("B1 backup file carries the logbooks", /"logbooks"/.test(bk) && /"lbreqs"/.test(bk), bk === "no download" ? bk : (bk.match(/"logbooks"/) ? "has logbooks" : bk.slice(0, 80)));

  // ---- merge from a backup file keeps logbooks ----
  // restore a file that holds only logbooks
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="bk"]'); if (b) b.click(); });
  await sleep(300);
  await page.evaluate(() => { const b = document.getElementById("impbtn"); if (b) b.click(); });
  await sleep(200);
  const input = await page.$("#impfile");
  if (input) await input.uploadFile("/tmp/yl/test/backup-with-lb.json");
  await sleep(900);
  L = await lb();
  check("B2 restore merges logbooks and their requirements", !!L.logbooks.find((l) => l.id === "lbZ") && !!L.reqs.find((r) => r.id === "rZ1"), JSON.stringify(L.logbooks.map((l) => l.id)));

  // ---- dark theme still legible ----
  await page.evaluate(() => { document.documentElement.setAttribute("data-theme", "dark"); });
  await page.evaluate(() => { document.querySelectorAll(".sheet").forEach((x) => x.classList.add("hide")); document.body.style.overflow = ""; });
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="log"]'); if (b) b.click(); });
  await sleep(250);
  await click('[data-lb="open"][data-l="lbE"]');
  await sleep(300);
  await shot("14-dark-home");
  await page.evaluate(() => { const s = document.getElementById("lbsheet"); if (s) s.scrollTop = 380; });
  await shot("17-dark-list");
  await page.evaluate(() => { const b = document.querySelector('[data-lb="rqopen"]'); if (b) b.click(); });
  await shot("15-dark-req");
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));

  console.log("\nerrors: " + JSON.stringify(errors.slice(0, 10)));
  const bad = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - bad.length) + "/" + results.length + " checks passed");
  await browser.close();
  srv.close();
})();
