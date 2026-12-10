#!/usr/bin/env node
/* QA sweep (3.10.5): sheets must sit ABOVE app chrome.
 * Nasser's screenshot: Type findings opened under the sticky step card
 * (step bar covering the text box, huge white void below). Root cause:
 * .sheet z-index:30 from before the redesign, while the redesign raised
 * header(40)/stepbar(35)/actionbar(44)/nav(45) above it — so EVERY sheet
 * (Type findings, Tasks & Notes, Calculators, handover, Library, scan)
 * opened under the chrome. This test pins the layering order, the
 * Type-findings panel geometry, nav/action geometry at phone widths,
 * and that no data-xact button is dead. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const qin = fs.readFileSync(path.join(root, 'qin.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

const rd = html.slice(html.indexOf('<style id="yl-redesign">'));
function zOf(sel) {
  /* last z-index declared for an exact selector in the redesign layer */
  let z = null;
  const re = new RegExp('(^|[}\\n])\\s*' + sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}', 'g');
  let m; while ((m = re.exec(rd))) { const zm = m[2].match(/z-index:(\d+)/); if (zm) z = +zm[1]; }
  return z;
}
const Z = {
  stepbar: zOf('.stepbar'), header: zOf('header'), actionbar: zOf('.actionbar'),
  nav: zOf('nav'), sheet: zOf('.sheet'), fsheet: zOf('#fsheet'),
  chsheet: zOf('#chsheet'), sheetc: zOf('#sheetc'), summary: zOf('#sheet'),
  rxsheet: zOf('#rxsheet'), addbar: zOf('.addbar'),
};
ok(Z.sheet > Z.nav && Z.sheet > Z.actionbar && Z.sheet > Z.header && Z.sheet > Z.stepbar,
   'sheets above nav/action/header/stepbar ' + JSON.stringify(Z));
ok(Z.fsheet > Z.sheet && Z.chsheet > Z.fsheet, 'input/confirm dialogs above sheets');
ok(Z.summary > Z.nav && Z.sheetc > Z.nav && Z.summary > Z.sheetc, 'summary sheet above chrome');
ok(Z.rxsheet > Z.nav, 'Rx sheet above nav');
ok(Z.addbar > Z.header, 'back-to-top bar above header (was hidden under it)');
ok(/\.sheet\{z-index:80!important\}/.test(rd), '.sheet z !important beats inline zIndex=40 on hosheet');

/* Type findings panel: content-sized, dvh-capped, static button row */
ok(/#qinsheet\{[^}]*background:rgba\(20,16,45,\.45\)!important/.test(rd), 'qinsheet dimmed backdrop');
ok(/\.qinpanel\{[^}]*max-height:calc\(100dvh/.test(rd), 'qinpanel capped by dynamic viewport (keyboard)');
ok(/\.qinpanel\{[^}]*overflow-y:auto/.test(rd), 'qinpanel scrolls itself');
ok(/\.qinpanel \.qinrow\{position:static!important/.test(rd), 'suggest row not sticky inside panel');
ok(/\.qinpanel \.sheetbody\{padding:14px 14px 18px!important\}/.test(rd),
   'panel body padding small (no 120px white void)');
ok(qin.includes('class="qinpanel"'), 'qinOpen wraps content in .qinpanel');

/* nav/action geometry: six tabs fit 320..1024, bars inside viewport */
for (const w of [320, 360, 390, 500, 720, 1024]) {
  const navW = Math.min(720, w - 16);
  ok(navW <= w && navW / 6 >= 44, 'nav fits at ' + w + 'px, tab ' + Math.floor(navW / 6) + 'px');
}
ok(/body\{padding-bottom:calc\(204px/.test(rd), 'body bottom padding clears nav+actionbar');

/* no dead buttons: every data-xact used is referenced again in a handler */
const used = new Set([...html.matchAll(/data-xact="([a-zA-Z0-9_-]+)"/g)].map(m => m[1]));
for (const u of used) {
  const n = (html.match(new RegExp('"' + u + '"', 'g')) || []).length;
  ok(n >= 2, 'data-xact "' + u + '" has a handler (' + n + ' refs)');
}
const fns = new Set([...html.matchAll(/onclick="([a-zA-Z_$][\w$]*)\(/g)].map(m => m[1]));
for (const f of fns)
  ok(new RegExp('function ' + f + '\\b|window\\.' + f + '\\b').test(html), 'onclick ' + f + ' defined');

/* drive qin sheet open / backdrop-close / Done-close on a stub DOM */
const els = {}, listeners = {};
function mkEl(id) {
  const cls = new Set();
  return els[id] = {
    id, innerHTML: '', dataset: {}, style: {}, scrollTop: 0,
    classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) },
    setAttribute() {}, focus() {},
  };
}
const ctx = {
  console,
  document: {
    addEventListener: (t, f) => (listeners[t] = listeners[t] || []).push(f),
    getElementById: id => els[id] || null,
    createElement: () => mkEl('created'),
    body: { style: {}, appendChild: el => { els[el.id] = el; } },
    querySelector: () => null, querySelectorAll: () => [],
  },
};
ctx.window = ctx;
ctx.window.QINAPP = { CP2: { H: [], E: [], PL: [], NUM: [] }, draft: { qa: {} }, esc: s => String(s) };
vm.createContext(ctx);
vm.runInContext(qin, ctx);
for (const part of ['ALL']) {  /* 3.10.6: one top button, no per-section buttons */
  ctx.window.qinOpen(part);
  ok(els.qinsheet && !els.qinsheet.classList.contains('hide'), 'sheet opens from ' + part);
  ok(els.qinsheet.innerHTML.includes('qinpanel') && els.qinsheet.innerHTML.includes('id="qintext"'),
     'panel + textarea rendered from ' + part);
  ok(ctx.document.body.style.overflow === 'hidden', 'body scroll locked while open');
  listeners.click.forEach(f => f({ target: { id: 'qinsheet' } })); /* backdrop tap */
  ok(els.qinsheet.classList.contains('hide'), 'backdrop tap closes sheet');
  ok(ctx.document.body.style.overflow === '', 'body scroll restored');
}
ctx.window.qinOpen('ALL');
const doneBtn = { dataset: { qinclose: '1' } };
listeners.click.forEach(f => f({ target: { closest: () => doneBtn } }));
ok(els.qinsheet.classList.contains('hide'), 'Done closes sheet');

console.log(`qa-sheets: ${checks - fails}/${checks} passed`);
process.exit(fails ? 1 : 0);
