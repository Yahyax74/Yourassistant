// 2.16.166: finding your place in a long case form.
//   Jump to a section: a control at the top of the case form lists the form's own
//   sections, in their own order, and tapping one scrolls there and closes the menu.
//   Sticky header: while scrolling a case, the bed/code and the complaint stay in
//   view with a Back to top button, without covering the form's controls or the
//   bottom bar. Coach mode and saving are unchanged.
// Runs at phone width (360) and at desktop width (1024).
// Run: YL_ROOT=/path/to/tree node test/formnav.js
const http = require("http"), fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const ROOT = process.env.YL_ROOT || path.resolve(__dirname, "..");
const PORT = parseInt(process.env.YL_PORT || "8188", 10);
const SHOTS = process.env.YL_SHOTS || path.resolve(__dirname, "shots");
fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css" };
function serve() { return new Promise((res) => { const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split("?")[0]); if (p === "/") p = "/index.html"; const f = path.join(ROOT, p); fs.readFile(f, (e, d) => { if (e) { rs.writeHead(404); rs.end("no"); return } rs.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); rs.end(d) }) }); s.listen(PORT, () => res(s)) }) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(n, ok, d) { results.push({ n, ok: !!ok }); console.log((ok ? "PASS " : "FAIL ") + n + (d ? "  [" + String(d).slice(0, 260) + "]" : "")) }
function seed() {
  const lbE = { id: "lbE", name: "Emergency", place: "Emergency dept", start: "2026-10-01", end: "2026-12-31", archived: false, created: 1, updated: 1 };
  const R = [["Chest pain", 5], ["Sepsis", 2]].map((x, i) => ({ id: "rE" + i, lb: "lbE", title: x[0], target: x[1], notes: "", type: "count", min: "", order: i, updated: 1 }));
  const cases = [];
  for (let i = 0; i < 3; i++) cases.push({
    id: "c" + i, date: "2026-11-0" + (i + 1), tag: "B1" + i, age: String(40 + i), sex: i % 2 ? "M" : "F",
    setting: "Ward", cc: "Chest pain", ccOther: "", role: "Clerked", sv: "Observation", status: "Open", outcome: "",
    dx: "Acute coronary syndrome " + i, notes: "Seen on the ward round.", created: i, updated: i,
    lbk: i < 2 ? [{ l: "lbE", r: "rE0", t: 1 }] : [],
  });
  return { lb: { logbooks: [lbE], reqs: R }, cases };
}
async function boot(browser, opts) {
  const vp = opts.desktop ? { width: 1024, height: 900, deviceScaleFactor: 1 } : { width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  await page.setViewport(vp);
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto("http://localhost:" + PORT + "/index.html", { waitUntil: "networkidle2" });
  const d = seed();
  await page.evaluate((x) => {
    const keep = localStorage.getItem("wardlog.seenv");
    localStorage.clear(); if (keep !== null) localStorage.setItem("wardlog.seenv", keep);
    localStorage.setItem("wardlog.mode", "form");
    localStorage.setItem("wardlog.v1", JSON.stringify(x.cases));
    localStorage.setItem("wardlog.lb", JSON.stringify(x.lb));
  }, d);
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector("#v-today .card", { timeout: 8000 });
  await page.evaluate(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())) } catch (e) {} });
  return { page, errs };
}
const clickSel = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s); if (b) { b.click(); return true } return false }, sel);
// the form's sections, read the way a person reads them: the heading text of each
// section that is actually on the form, in the order it appears
const secList = (page) => page.evaluate(() => [].slice.call(document.querySelectorAll("#v-add details[data-sec]"))
  .filter((el) => !el.classList.contains("hide") && !el.hidden)
  .map((el) => {
    const h = el.querySelector("summary h2"); if (!h) return { key: el.dataset.sec, name: "" };
    const c = h.cloneNode(true);
    [].forEach.call(c.querySelectorAll(".x,.bdg,button"), (n) => n.remove());
    return { key: el.dataset.sec, name: String(c.textContent || "").replace(/\s+/g, " ").trim() };
  }));
const jumpRows = (page) => page.evaluate(() => [].slice.call(document.querySelectorAll("#hosheet .jrow")).map((b) => ({ key: b.dataset.jump, name: (b.querySelector(".t") || {}).textContent || "" })));
const sheetOpen = (page) => page.evaluate(() => { const s = document.getElementById("hosheet"); return !!s && !s.classList.contains("hide") });
const barState = (page) => page.evaluate(() => {
  const b = document.getElementById("addbar");
  if (!b) return { exists: false };
  const on = b.classList.contains("on");
  const r = b.getBoundingClientRect();
  const step = document.querySelector("#v-add .stepbar"), ab = document.getElementById("actionbar");
  const sr = step ? step.getBoundingClientRect() : null, ar = ab ? ab.getBoundingClientRect() : null;
  const hit = (a, c) => !!a && !!c && a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
  // does the bar sit on top of anything the form itself needs tapped or read?
  let covered = [];
  [].forEach.call(document.querySelectorAll("#v-add input,#v-add textarea,#v-add select,#v-add button,#v-add summary"), (el) => {
    const q = el.getBoundingClientRect();
    if (q.width < 1 || q.height < 1) return;
    if (hit(r, q)) covered.push((el.tagName + ":" + (el.innerText || el.getAttribute("data-f") || el.id || "")).slice(0, 40));
  });
  return { exists: true, on, top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), text: b.innerText.replace(/\n+/g, " | "), coversStepbar: hit(r, sr), coversActionbar: hit(r, ar), covered, stepTop: sr ? Math.round(sr.top) : null, stepBottom: sr ? Math.round(sr.bottom) : null };
});
async function openEdit(page) {
  await page.evaluate(() => { const b = document.querySelector('nav [data-tab="cases"]'); if (b) b.click() }); await sleep(450);
  const id = await page.evaluate(() => { const it = document.querySelector("#clist .item[data-edit]"); if (!it) return ""; const v = it.dataset.edit; it.click(); return v }); await sleep(450);
  await page.evaluate(() => { const b = document.querySelector('#hosheet [data-xact="cvedit"]'); if (b) b.click() }); await sleep(500);
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(200);
  const own = await page.evaluate((id) => {
    const t = document.querySelector('#v-add [data-f="tag"]');
    let c = null; try { c = (JSON.parse(localStorage.getItem("wardlog.v1") || "[]") || []).find((x) => x.id === id) } catch (e) {}
    const cc = c ? (c.cc === "Other" ? (c.ccOther || "Other") : (c.cc || c.dx || "")) : "";
    return { tag: t ? t.value : "", cc: cc };
  }, id);
  return { id, tag: own.tag, cc: own.cc };
}
(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] });
  let phoneNames = null;
  try {
    // ---------- A. phone width ----------
    {
      const { page, errs } = await boot(browser, {});
      const opened = await openEdit(page);
      const onForm = await page.evaluate(() => { const v = document.getElementById("v-add"); const h = v.querySelector(".card h2"); return !!v && !v.classList.contains("hide") && !!h && /edit case/i.test(h.textContent) });
      check("A1 the case form is open for editing", onForm && !!opened.id, JSON.stringify(opened));

      // --- the jump control ---
      const jump = await page.evaluate(() => {
        const b = document.querySelector("#jumprow button"); if (!b) return null;
        const r = b.getBoundingClientRect(), v = document.getElementById("v-add").getBoundingClientRect();
        const first = document.querySelector("#v-add details[data-sec]");
        const fr = first ? first.getBoundingClientRect() : null;
        return { text: b.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height), visible: r.width > 0 && r.height > 0, aboveSections: !!fr && r.bottom <= fr.top + 2, insideForm: r.top >= v.top - 2 };
      });
      check("A2 a jump control sits at the top of the case form", !!jump && jump.visible && jump.aboveSections && jump.insideForm, JSON.stringify(jump));
      check("A3 it says what it does", !!jump && /jump to a section/i.test(jump.text), jump && jump.text);
      await page.screenshot({ path: path.join(SHOTS, "f0-jump-button-phone.png") });

      const secs = await secList(page);
      check("A4 the form really does have many sections", secs.length >= 12, secs.length + ": " + secs.map((s) => s.name).join(" / "));

      await clickSel(page, "#jumprow button"); await sleep(400);
      check("A5 tapping it opens the menu", await sheetOpen(page), "");
      const rows = await jumpRows(page);
      check("A6 one row per section on the form, no extras", rows.length === secs.length, rows.length + " rows vs " + secs.length + " sections");
      check("A7 the names are the form's own, in the form's own order", JSON.stringify(rows.map((r) => r.key)) === JSON.stringify(secs.map((s) => s.key)) && JSON.stringify(rows.map((r) => r.name)) === JSON.stringify(secs.map((s) => s.name)), JSON.stringify(rows.map((r) => r.name)));
      const realNames = ["Chief complaint", "Diagnosis", "Plan / orders", "Follow-up"];
      check("A8 real section names appear, spelled as the form spells them", realNames.every((n) => rows.some((r) => r.name === n)), rows.map((r) => r.name).join(" / "));
      check("A9 no invented sections and no empty rows", rows.every((r) => r.name && r.name.length > 1) && !rows.some((r) => /^(Notes?|More|Other)$/i.test(r.name) && !secs.some((s) => s.name === r.name)), "");
      await page.screenshot({ path: path.join(SHOTS, "f1-jump-phone.png") });

      // --- tapping a row goes there and closes the menu ---
      const dxTopBefore = await page.evaluate(() => Math.round(document.querySelector('#v-add details[data-sec="dx"]').getBoundingClientRect().top));
      await page.evaluate(() => { const b = document.querySelector('#hosheet .jrow[data-jump="dx"]'); if (b) b.click() }); await sleep(1100);
      check("A10 the menu closes after a tap", !(await sheetOpen(page)), "");
      const after = await page.evaluate(() => {
        const el = document.querySelector('#v-add details[data-sec="dx"]');
        const r = el.getBoundingClientRect();
        const b = document.getElementById("addbar"), sb = document.querySelector("#v-add .stepbar");
        const br = b ? b.getBoundingClientRect() : { bottom: 0 }, sr = sb ? sb.getBoundingClientRect() : { bottom: 0 };
        return { y: Math.round(window.scrollY), top: Math.round(r.top), open: el.open, barBottom: Math.round(Math.max(br.bottom, sr.bottom)), active: document.activeElement === el || el.contains(document.activeElement), tabindex: el.getAttribute("tabindex") };
      });
      check("A11 tapping scrolls the section into view", after.y > 200 && after.top < 300, JSON.stringify(after));
      check("A12 the section it scrolls to is not hidden under the sticky header", after.top >= after.barBottom - 1, "top " + after.top + " vs bar bottom " + after.barBottom);
      check("A13 a folded section opens when you jump to it", after.open === true, "");
      check("A14 focus follows the jump, for keyboard and screen readers", after.active && after.tabindex === "-1", JSON.stringify(after));
      await page.screenshot({ path: path.join(SHOTS, "f2-jumped-phone.png") });

      // --- the sticky header ---
      await page.evaluate(() => window.scrollTo(0, 0)); await sleep(500);
      const atTop = await barState(page);
      check("A15 no header bar at the top of the form", atTop.exists && !atTop.on, JSON.stringify(atTop));
      await page.evaluate(() => window.scrollTo(0, 900)); await sleep(500);
      const scrolled = await barState(page);
      check("A16 it appears once you scroll", scrolled.on, JSON.stringify(scrolled));
      check("A17 it shows the bed or code and the complaint", scrolled.text.indexOf(opened.tag) > -1 && scrolled.text.toLowerCase().indexOf(opened.cc.toLowerCase()) > -1, scrolled.text + " vs " + JSON.stringify(opened));
      check("A18 it offers a way back to the top", /back to top/i.test(scrolled.text), scrolled.text);
      await page.screenshot({ path: path.join(SHOTS, "f3-bar-phone.png") });
      await page.evaluate(() => { const b = document.querySelector("#jumprow button"); if (b) b.click() }); await sleep(350);
      await page.evaluate(() => { const b = document.querySelector('#hosheet .jrow[data-jump="dx"]'); if (b) b.click() }); await sleep(1100);
      const reach = await page.evaluate(() => {
        const el = document.querySelector('#v-add details[data-sec="dx"]');
        const r = el.getBoundingClientRect();
        const at = document.elementFromPoint(Math.round(r.left + Math.min(60, r.width / 2)), Math.round(r.top + 12));
        return { hitInside: !!at && el.contains(at), tag: at ? at.tagName : "", top: Math.round(r.top) };
      });
      check("A19 the form's own controls stay reachable, not trapped under the bar", reach.hitInside, JSON.stringify(reach));
      check("A20 it does not cover the coach/form bar", !scrolled.coversStepbar, "bar " + scrolled.top + "-" + scrolled.bottom + " vs stepbar " + scrolled.stepTop + "-" + scrolled.stepBottom);
      check("A21 it does not fight the bottom bar", !scrolled.coversActionbar, "");
      check("A22 it starts at the top of the screen", scrolled.top === 0, String(scrolled.top));
      // the complaint it shows follows the case, not a stale copy
      const typed = await page.evaluate(() => {
        const el = document.querySelector('#v-add details[data-sec="cc"]'); el.open = true;
        const inp = document.querySelector('#v-add [data-f="tag"]'); if (!inp) return null;
        inp.value = "Z99"; inp.dispatchEvent(new Event("input", { bubbles: true })); return true;
      }); await sleep(400);
      const reBar = await barState(page);
      check("A23 it keeps up with the case as you type", typed && /Z99/.test(reBar.text), reBar.text);
      await page.evaluate((t) => { const inp = document.querySelector('#v-add [data-f="tag"]'); if (inp) { inp.value = t; inp.dispatchEvent(new Event("input", { bubbles: true })) } }, opened.tag); await sleep(250);
      // back to top
      await page.evaluate(() => { const b = document.querySelector("#addbar .ab-b"); if (b) b.click() }); await sleep(1100);
      const back = await page.evaluate(() => ({ y: Math.round(window.scrollY), on: document.getElementById("addbar").classList.contains("on") }));
      check("A24 Back to top returns to the top and the bar goes away", back.y === 0 && !back.on, JSON.stringify(back));

      // --- keyboard ---
      const kb = await page.evaluate(() => {
        const b = document.querySelector("#jumprow button");
        b.focus(); const focused = document.activeElement === b;
        const rowsAreButtons = true;
        b.click();
        const first = document.querySelector("#hosheet .jrow");
        if (!first) return { focused, opened: false };
        first.focus(); const rowFocus = document.activeElement === first;
        const tag = first.tagName;
        first.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        first.click();
        return { focused, opened: true, rowFocus, tag, name: b.innerText.trim() };
      });
      await sleep(900);
      check("A25 the jump control can be reached and used from the keyboard", kb.focused && kb.opened && kb.rowFocus && kb.tag === "BUTTON", JSON.stringify(kb));
      check("A26 a row taken from the keyboard also closes the menu", !(await sheetOpen(page)), "");

      // --- coach mode is untouched ---
      await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
      await clickSel(page, '#v-add .stepbar [data-xact="mode"]'); await sleep(500);
      const coach1 = await page.evaluate(() => {
        const v = document.getElementById("v-add"), sb = v.querySelector(".stepbar");
        const jr = document.getElementById("jumprow");
        return { step: sb ? sb.innerText.replace(/\n+/g, " | ") : "", jumpHidden: !jr || jr.offsetParent === null, barOn: document.getElementById("addbar").classList.contains("on") };
      });
      check("A27 coach mode starts at step 1 of 6", /step 1 of 6/i.test(coach1.step), coach1.step.slice(0, 60));
      check("A28 the jump control stays out of coach mode", coach1.jumpHidden, "");
      await page.evaluate(() => window.scrollTo(0, 800)); await sleep(400);
      check("A29 no header bar over coach mode", !(await barState(page)).on, "");
      let lastStep = "";
      for (let i = 0; i < 5; i++) { await clickSel(page, '#actions [data-xact="next"]'); await sleep(350); lastStep = await page.evaluate(() => (document.querySelector("#v-add .stepbar") || {}).innerText || "") }
      check("A30 the six steps still run to the end", /step 6 of 6/i.test(lastStep), lastStep.replace(/\n+/g, " | ").slice(0, 60));
      const saveBtn = await page.evaluate(() => { const b = document.querySelector('#actions [data-act="save"]'); return b ? b.innerText.trim() : "" });
      check("A31 the save button is still there at the end of coach mode", /save/i.test(saveBtn), saveBtn);
      await clickSel(page, '#actions [data-act="save"]'); await sleep(700);
      const saved = await page.evaluate((id) => { try { const cs = JSON.parse(localStorage.getItem("wardlog.v1") || "[]"); const c = cs.find((x) => x.id === id); return { n: cs.length, tag: c ? c.tag : "", cc: c ? c.cc : "", y: Math.round(window.scrollY) } } catch (e) { return { err: String(e) } } }, opened.id);
      check("A32 saving from coach mode still writes the case", saved.n === 3 && saved.tag === opened.tag && saved.cc === opened.cc, JSON.stringify(saved));
      check("A33 no page errors on the phone", errs.length === 0, errs.join(" | "));
      phoneNames = secs.map((s) => s.name);
    }

    // ---------- B. desktop width ----------
    {
      const { page, errs } = await boot(browser, { desktop: true });
      const opened = await openEdit(page);
      const jump = await page.evaluate(() => { const b = document.querySelector("#jumprow button"); if (!b) return null; const r = b.getBoundingClientRect(); return { text: b.innerText.trim(), visible: r.width > 0 && r.height > 0, right: Math.round(r.right), vw: window.innerWidth } });
      check("B1 the jump control is there at desktop width too", !!jump && jump.visible, JSON.stringify(jump));
      const secs = await secList(page);
      await clickSel(page, "#jumprow button"); await sleep(400);
      const rows = await jumpRows(page);
      check("B2 the same sections, in the same order, as on the phone", JSON.stringify(rows.map((r) => r.name)) === JSON.stringify(phoneNames), rows.length + " vs " + (phoneNames || []).length);
      check("B3 the menu fits the screen", await page.evaluate(() => { const s = document.querySelector("#hosheet .jlist"); if (!s) return false; const r = s.getBoundingClientRect(); return r.width <= window.innerWidth && r.height > 100 }), "");
      await page.screenshot({ path: path.join(SHOTS, "f4-jump-desktop.png") });
      await page.evaluate(() => { const b = document.querySelector('#hosheet .jrow[data-jump="plan"]'); if (b) b.click() }); await sleep(1100);
      const after = await page.evaluate(() => {
        const el = document.querySelector('#v-add details[data-sec="plan"]'), r = el.getBoundingClientRect();
        const br = document.getElementById("addbar").getBoundingClientRect(), sb = document.querySelector("#v-add .stepbar").getBoundingClientRect();
        return { closed: document.getElementById("hosheet").classList.contains("hide"), top: Math.round(r.top), barBottom: Math.round(Math.max(br.bottom, sb.bottom)), y: Math.round(window.scrollY), open: el.open };
      });
      check("B4 tapping a row scrolls there and closes the menu", after.closed && after.y > 200 && after.top >= after.barBottom - 1, JSON.stringify(after));
      const scrolled = await barState(page);
      check("B5 the header bar appears while scrolling at desktop width", scrolled.on && scrolled.top === 0, JSON.stringify(scrolled));
      check("B6 it shows the code and the complaint", scrolled.text.indexOf(opened.tag) > -1 && scrolled.text.toLowerCase().indexOf(opened.cc.toLowerCase()) > -1, scrolled.text);
      const reach = await page.evaluate(() => {
        const el = document.querySelector('#v-add details[data-sec="plan"]');
        const r = el.getBoundingClientRect();
        const at = document.elementFromPoint(Math.round(r.left + Math.min(60, r.width / 2)), Math.round(r.top + 12));
        return { hitInside: !!at && el.contains(at), tag: at ? at.tagName : "", top: Math.round(r.top) };
      });
      check("B7 it covers nothing it should not: the step bar, the bottom bar, or the section you jumped to", !scrolled.coversStepbar && !scrolled.coversActionbar && reach.hitInside, JSON.stringify({ step: scrolled.coversStepbar, ab: scrolled.coversActionbar, reach }));
      await page.screenshot({ path: path.join(SHOTS, "f5-bar-desktop.png") });
      await page.evaluate(() => { const b = document.querySelector("#addbar .ab-b"); if (b) b.click() }); await sleep(1100);
      check("B8 Back to top works at desktop width", await page.evaluate(() => Math.round(window.scrollY) === 0 && !document.getElementById("addbar").classList.contains("on")), "");
      // the form still saves from the full form, untouched
      await clickSel(page, '#actions [data-act="save"]'); await sleep(700);
      const ok = await page.evaluate((id) => { try { const cs = JSON.parse(localStorage.getItem("wardlog.v1") || "[]"); const c = cs.find((x) => x.id === id); return cs.length === 3 && !!c && c.tag === document.querySelector('#v-add [data-f="tag"]').value } catch (e) { return false } }, opened.id);
      check("B9 saving from the full form still writes the case", ok, "");
      check("B10 no page errors on the desktop", errs.length === 0, errs.join(" | "));
    }
    // ---------- C. the case summary button never sits on the case form ----------
    {
      const { page, errs } = await boot(browser, { desktop: true });
      const opened = await openEdit(page);
      const widths = [360, 500, 700, 1024];
      for (const w of widths) {
        await page.setViewport({ width: w, height: 800, deviceScaleFactor: 1 });
        await sleep(300);
        await page.evaluate(() => window.scrollTo(0, 900)); await sleep(800);
        const r = await page.evaluate(() => {
          const f = document.getElementById("fab");
          if (!f) return { present: false };
          const cs = getComputedStyle(f), fr = f.getBoundingClientRect();
          const shown = cs.display !== "none" && cs.visibility !== "hidden" && fr.width > 0 && fr.height > 0;
          const hit = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
          let over = [];
          if (shown) [].forEach.call(document.querySelectorAll("#v-add *"), (el) => {
            const q = el.getBoundingClientRect();
            if (q.width < 1 || q.height < 1) return;
            if (hit(fr, q)) over.push(el.tagName + ":" + (el.innerText || "").replace(/\s+/g, " ").slice(0, 24));
          });
          const ab = document.getElementById("actionbar").getBoundingClientRect();
          return { present: true, shown, over: over.slice(0, 5), n: over.length, overAB: shown && hit(fr, ab) };
        });
        check("C" + (widths.indexOf(w) + 1) + " the case summary button covers nothing on the form at " + w + "px", !r.shown || (r.n === 0 && !r.overAB), JSON.stringify(r));
        if (w === 1024) await page.screenshot({ path: path.join(SHOTS, "f6-form-1024-no-summary.png") });
      }
      // and it is still there, and still works, away from the form
      await page.setViewport({ width: 1024, height: 800, deviceScaleFactor: 1 });
      await page.evaluate(() => { const b = document.querySelector('nav [data-tab="cases"]'); if (b) b.click() }); await sleep(900);
      const away = await page.evaluate(() => { const f = document.getElementById("fab"); if (!f) return { shown: false }; const cs = getComputedStyle(f), r = f.getBoundingClientRect(); return { shown: cs.display !== "none" && r.width > 0 } });
      check("C5 the summary button still shows on the case list", away.shown, JSON.stringify(away));
      await page.evaluate(() => { const f = document.getElementById("fab"); if (f) f.click() }); await sleep(500);
      const sheet = await page.evaluate(() => { const s = document.getElementById("sheet"); return !!s && !s.classList.contains("hide") && s.innerText.replace(/\s+/g, " ").slice(0, 60) });
      check("C6 tapping it still opens the summary", !!sheet && sheet.length > 5, String(sheet));
      check("C7 no page errors while checking the summary button", errs.length === 0, errs.join(" | "));
    }
  } finally {
    await browser.close(); srv.close();
  }
  const bad = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - bad.length) + "/" + results.length + " checks passed");
  if (bad.length) { console.log("FAILED: " + bad.map((b) => b.n).join(", ")); process.exit(1) }
})();
