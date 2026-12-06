const http = require("http");
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = "/tmp/yl";
const PORT = 8123;
const SHOTS = "/tmp/yl/shots";
fs.mkdirSync(SHOTS, { recursive: true });

const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".gz": "application/gzip", ".css": "text/css" };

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
  console.log((ok ? "PASS " : "FAIL ") + name + (detail ? "  [" + detail + "]" : ""));
}

async function newPage(browser) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/404|Failed to load resource/.test(m.text())) errors.push("console: " + m.text()); });
  page.__errors = errors;
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  await page.evaluate(() => { try { localStorage.clear(); localStorage.setItem("wardlog.mode","form"); } catch (e) {} });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())); } catch (e) {} });
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  return page;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function setField(page, sel, val) {
  await page.evaluate((s, v) => {
    const el = document.querySelector(s);
    if (!el) throw new Error("no field " + s);
    el.focus();
    el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, sel, val);
  await sleep(120);
}
async function click(page, sel) {
  await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) throw new Error("no element " + s);
    el.click();
  }, sel);
  await sleep(350);
}
async function txt(page, sel) {
  return page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ""; }, sel);
}
async function store(page, key) {
  return page.evaluate((k) => localStorage.getItem(k), key);
}
async function shot(page, name) {
  await page.screenshot({ path: path.join(SHOTS, name + ".png") });
}

(async () => {
  const server = await serve();
  const browser = await puppeteer.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
  });

  /* ---------- A. empty form ---------- */
  let p = await newPage(browser);
  await click(p, 'nav [data-tab="add"]');
  check("A1 New opens a blank form", /new case/i.test(await txt(p, "#v-add .t-pat h2")), await txt(p, "#v-add .t-pat h2"));
  check("A2 empty form stores no draft", !(await store(p, "wardlog.draft")));
  await shot(p, "A-empty-form");

  /* ---------- B. draft survives a tab round trip ---------- */
  await setField(p, '[data-f="tag"]', "B12");
  await setField(p, '[data-f="notes"]', "Draft text survives the library.");
  await click(p, 'nav [data-tab="lib"]');
  await sleep(800);
  const d1 = JSON.parse((await store(p, "wardlog.draft")) || "{}");
  check("B1 leaving the form parks the draft", d1 && d1.draft && d1.draft.notes === "Draft text survives the library.", JSON.stringify(d1.draft && d1.draft.notes));
  const note = await txt(p, "#draftnote");
  check("B2 one notice while the draft is off screen", note.includes("Draft") && note.includes("Not saved"), note.replace(/\n/g, " | "));
  await shot(p, "B-draft-notice-off-form");
  await click(p, 'nav [data-tab="add"]');
  const notesBack = await p.evaluate(() => document.querySelector('[data-f="notes"]').value);
  check("B3 returning to New keeps the text", notesBack === "Draft text survives the library.", notesBack);
  check("B4 no notice while the draft is on screen", !(await p.$("#draftnote")));

  /* ---------- C. reload ---------- */
  await p.reload({ waitUntil: "networkidle2" });
  await sleep(900);
  const noteAfterReload = await txt(p, "#draftnote");
  check("C1 after reload the draft is announced", noteAfterReload.includes("Draft"), noteAfterReload.replace(/\n/g, " | "));
  await shot(p, "C-after-reload-today");
  await click(p, 'nav [data-tab="add"]');
  const notesReload = await p.evaluate(() => document.querySelector('[data-f="notes"]').value);
  check("C2 after reload the form holds the draft", notesReload === "Draft text survives the library.", notesReload);

  /* ---------- D. New while a draft is open ---------- */
  await click(p, 'nav [data-tab="add"]');
  await sleep(300);
  const blankNow = await p.evaluate(() => document.querySelector('[data-f="notes"]').value);
  check("D1 tapping New on a filled form starts blank", blankNow === "", JSON.stringify(blankNow));
  const nD = await txt(p, "#draftnote");
  check("D2 the kept draft is announced once", nD.includes("Kept"), nD.replace(/\n/g, " | "));
  await shot(p, "D-new-parks-draft");
  await click(p, '[data-notebtn="opendraft"]');
  const notesReopened = await p.evaluate(() => document.querySelector('[data-f="notes"]').value);
  check("D3 Open brings the draft back", notesReopened === "Draft text survives the library.", notesReopened);

  /* ---------- E. save ---------- */
  await setField(p, '[data-f="dx"]', "Community-acquired pneumonia");
  await click(p, '[data-act="save"]');
  await sleep(600);
  const cases1 = JSON.parse((await store(p, "wardlog.v1")) || "[]");
  check("E1 Save writes the case", cases1.length === 1 && cases1[0].notes === "Draft text survives the library.", "cases=" + cases1.length);
  check("E2 the draft is cleared after a real save", !(await store(p, "wardlog.draft")));
  const sheetTxt = await txt(p, "#hosheet");
  check("E3 the case page opens after saving", sheetTxt.includes("Case saved"), sheetTxt.split("\n")[0]);
  await shot(p, "E-case-saved");

  /* ---------- F. edit + cancel ---------- */
  await click(p, '[data-xact="cvview"]');
  await sleep(300);
  await click(p, '[data-xact="cvedit"]');
  await sleep(400);
  check("F1 edit opens the form with the saved case", (await p.evaluate(() => document.querySelector('[data-f="notes"]').value)).includes("Draft text survives"));
  await setField(p, '[data-f="notes"]', "changed but cancelled");
  await click(p, '[data-act="cancel"]');
  await sleep(500);
  const cases2 = JSON.parse((await store(p, "wardlog.v1")) || "[]");
  check("F2 Cancel leaves the saved case unchanged", cases2[0].notes === "Draft text survives the library.", cases2[0].notes);
  check("F3 Cancel leaves no draft behind", !(await store(p, "wardlog.draft")));
  const afterCancel = await txt(p, "#hosheet");
  check("F4 Cancel returns to the case page", afterCancel.includes("Edit"), afterCancel.split("\n")[0]);
  await shot(p, "F-cancel-case-page");

  /* ---------- G. edit + save changes ---------- */
  await click(p, '[data-xact="cvedit"]');
  await sleep(400);
  await setField(p, '[data-f="notes"]', "second version");
  await click(p, '[data-act="save"]');
  await sleep(500);
  const cases3 = JSON.parse((await store(p, "wardlog.v1")) || "[]");
  check("G1 Save changes updates the case", cases3.length === 1 && cases3[0].notes === "second version", cases3[0].notes);
  check("G2 Save changes returns to the case page", (await txt(p, "#hosheet")).includes("B12"), (await txt(p, "#hosheet")).split("\n")[0]);

  /* ---------- H. library round trip from the form ---------- */
  await click(p, '[data-xact="cvedit"]');
  await sleep(400);
  await setField(p, '[data-f="notes"]', "mid-edit notes");
  await p.evaluate(() => window.scrollTo(0, 400));
  await sleep(200);
  await click(p, 'nav [data-tab="lib"]');
  await sleep(2500);
  await shot(p, "H-library");
  const opened = await p.evaluate(() => {
    const b = document.querySelector('#v-lib [data-rxl="drug"],#v-lib [data-un="topic"],#v-lib [data-lib]');
    if (!b) return false; b.click(); return true;
  });
  await sleep(1500);
  const backBtn = await p.evaluate(() => {
    const b = document.querySelector('[data-rxl="back"],[data-un="back"],[data-libback="add"]');
    if (!b) return false; b.click(); return true;
  });
  await sleep(1500);
  const onForm = await p.evaluate(() => { const el = document.querySelector('[data-f="notes"]'); return el ? el.value : "(no form)"; });
  check("H1 a library round trip returns to the form with the text", onForm === "mid-edit notes", "opened=" + opened + " back=" + backBtn + " notes=" + JSON.stringify(onForm));
  const dlg = await p.$("#chsheet:not(.hide)");
  check("H2 the round trip never raises a dialog", !dlg);
  await shot(p, "H-back-from-library");

  /* ---------- I. storage full ---------- */
  await p.evaluate(() => {
    window.__blob = null;
    const o = URL.createObjectURL;
    URL.createObjectURL = function (b) { try { b.text().then((t) => { window.__blob = t; }); } catch (e) {} return o.call(URL, b); };
  });
  await p.evaluate(() => {
    let n = 1000000;
    for (; n <= 20000000; n += 250000) { try { localStorage.setItem("zz.fill", "x".repeat(n)); } catch (e) { break; } }
    for (let k = 0; k < 400; k++) { try { localStorage.setItem("zz.fill2", "y".repeat(2048 * (k + 1))); } catch (e) { break; } }
  });
  await setField(p, '[data-f="notes"]', "case that cannot be stored " + "x".repeat(6000));
  await click(p, '[data-act="save"]');
  await sleep(600);
  const notice = await txt(p, "#notice");
  check("I1 a failed save says it is not saved", /Not saved/i.test(notice), notice.replace(/\n/g, " | ").slice(0, 160));
  check("I2 a failed save does not claim a draft that was not written", !/kept as a draft/i.test(notice) || (await store(p, "wardlog.draft")) !== null, notice.includes("could not be stored either") ? "says draft failed" : "draft ok");
  const cases4 = JSON.parse((await store(p, "wardlog.v1")) || "[]");
  check("I3 a failed save leaves the list unchanged", cases4.length === 1, "cases=" + cases4.length);
  check("I4 the text stays in the form", (await p.evaluate(() => document.querySelector('[data-f="notes"]').value)).indexOf("case that cannot be stored") === 0);
  await shot(p, "I-save-failed");
  await click(p, '[data-notebtn="export"]');
  await sleep(500);
  const blob = await p.evaluate(() => window.__blob || "");
  check("I5 the notice can export the open case", blob.indexOf("case that cannot be stored") > -1, "len=" + blob.length);
  await p.evaluate(() => { try { localStorage.removeItem("zz.fill"); } catch (e) {} });

  /* ---------- J. lock ---------- */
  await click(p, 'nav [data-tab="bk"]');
  await sleep(500);
  await setField(p, "#lkpin", "4321");
  await click(p, '[data-xact="lkset"]');
  await sleep(600);
  const lockRaw = (await store(p, "wardlog.lock")) || "";
  check("J1 the PIN is stored as a hash", /"h":"s[0-9a-f]{64}"/.test(lockRaw) && !lockRaw.includes("4321"), lockRaw.slice(0, 60));
  await shot(p, "J-lock-settings");
  await p.reload({ waitUntil: "networkidle2" });
  await sleep(1200);
  const locked = await p.$("#lkshade:not(.hide)");
  check("J2 reload shows the lock", !!locked);
  await shot(p, "J-locked");
  await p.evaluate(() => { const i = document.getElementById("lkin"); i.value = "0000"; document.getElementById("lkgo").click(); });
  await sleep(400);
  check("J3 a wrong PIN is refused", (await txt(p, "#lkerr")).includes("not right"));
  await p.evaluate(() => { const i = document.getElementById("lkin"); i.value = "4321"; document.getElementById("lkgo").click(); });
  await sleep(600);
  check("J4 the right PIN unlocks", !(await p.$("#lkshade:not(.hide)")));

  /* ---------- L. second tab ---------- */
  await p.evaluate(() => { try { localStorage.clear(); localStorage.setItem("wardlog.mode","form"); } catch (e) {} });
  await p.reload({ waitUntil: "networkidle2" });
  await sleep(800);
  const p2 = await p.browserContext().newPage();
  const e2 = [];
  p2.on("pageerror", (e) => e2.push(String(e)));
  p2.on("console", (m) => { if (m.type() === "error" && !/404|Failed to load resource/.test(m.text())) e2.push("console: " + m.text()); });
  p2.__errors = e2;
  await p2.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  await sleep(1200);
  await click(p, 'nav [data-tab="add"]');
  await setField(p, '[data-f="tag"]', "T9");
  await setField(p, '[data-f="dx"]', "Second tab case");
  await click(p, '[data-act="save"]');
  await sleep(900);
  const seen = await p2.evaluate(() => (JSON.parse(localStorage.getItem("wardlog.v1") || "[]")).length);
  check("L1 the other tab reads the case from storage", seen === 1, "seen=" + seen);
  const listTxt = await txt(p2, "#ncount");
  check("L2 the other tab updates its header", /open case/.test(listTxt), listTxt);

  /* ---------- M. a case links a logbook from My part ---------- */
  await p.evaluate(() => {
    localStorage.setItem("wardlog.lb", JSON.stringify({
      logbooks: [{ id: "lb1", name: "Cardiology rotation", place: "Cardiac ward", start: "", end: "", archived: false, created: 1, updated: 1 }],
      reqs: [{ id: "rq1", lb: "lb1", title: "Chest pain", target: 5, order: 1 }],
    }));
  });
  await p.reload({ waitUntil: "networkidle2" });
  await sleep(800);
  await click(p, 'nav [data-tab="cases"]');
  await sleep(500);
  await click(p, '[data-xact="opencase"]');
  await click(p, '[data-xact="cvedit"]');
  await sleep(700);
  await p.evaluate(() => { const c = document.querySelector('#v-add details[data-sec="lga"]'); if (c) c.open = true; });
  await sleep(250);
  const mpBefore = await txt(p, '#v-add details[data-sec="lga"]');
  check("M1 My part offers the logbook", /Count this case in Cardiology rotation/.test(mpBefore), mpBefore.replace(/\n/g, " | ").slice(0, 140));
  await click(p, '[data-lb="ctog"][data-l="lb1"]');
  await click(p, '[data-lb="creq"][data-r="rq1"]');
  const mpAfter = await txt(p, '#v-add details[data-sec="lga"]');
  check("M2 the tick reads back as counted", /Counts in Cardiology rotation/.test(mpAfter) && /Chest pain/.test(mpAfter), mpAfter.replace(/\n/g, " | ").slice(0, 140));
  await shot(p, "M-my-part-logbook");
  await click(p, '[data-act="save"]');
  await sleep(900);
  const savedM = JSON.parse((await store(p, "wardlog.v1")) || "[]");
  const linkedM = ((savedM.find((c) => c.tag === "T9") || {}).lbk) || [];
  check("M3 the link survives the save", linkedM.some((k) => k.l === "lb1" && k.r === "rq1"), JSON.stringify(linkedM));
  const cvTxt = await p.evaluate(() => document.body.innerText);
  check("M4 the case page says where it counts", /My part:/.test(cvTxt) && /counts in Cardiology rotation/.test(cvTxt), cvTxt.replace(/\n/g, " | ").slice(0, 160));

  /* prove the error detector itself works, so a real error cannot hide behind a broken collector */
  await p2.evaluate(() => { setTimeout(() => { throw new Error("harness probe: page errors are captured"); }, 0); });
  await sleep(400);
  const caught = (p2.__errors || []).filter((x) => /harness probe/.test(x)).length;
  check("Z0 the error detector catches a real page error", caught === 1, "caught=" + caught);
  p2.__errors = (p2.__errors || []).filter((x) => !/harness probe/.test(x));

  const errs = [].concat(p.__errors || [], p2.__errors || []);
  check("Z no page errors", errs.length === 0, errs.slice(0, 3).join(" | "));

  await browser.close();
  server.close();
  const bad = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - bad.length) + "/" + results.length + " checks passed");
  if (bad.length) { console.log("FAILED: " + bad.map((b) => b.name).join(", ")); process.exit(1); }
})().catch((e) => { console.error("HARNESS ERROR", e); process.exit(2); });
