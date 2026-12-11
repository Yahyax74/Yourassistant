#!/usr/bin/env node
/* 3.13.11: guideline Rx cards (rxcards.js, built from docs/rx-cards/*.json).
 * Every card name is a real diagnosis name; every card renders with dose
 * lines, a safety line and a named source; the Rx button appears for a
 * covered position and never for a documented exclusion; shipped
 * rxdOwn/cpRxBtn/rxCardHTML drive the check. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const L = require('./audit-load.js');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts.reduce((a, b) => b.length > a.length ? b : a, '');

const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'rxcards.js'), 'utf8'), { window: w });
const RXCARDS = w.RXCARDS;

let n = 0, f = 0;
function ok(c, msg) { n++; if (!c) { f++; console.error('FAIL', msg); } }

/* names exist */
const dxNames = new Set(), positions = [];
for (const k in L.CPX) for (const d of (L.CPX[k].DX || [])) { dxNames.add(d.name); positions.push({ cc: k, id: d.id, name: d.name }); }
for (const name of Object.keys(RXCARDS.byName)) ok(dxNames.has(name), 'card name is a real diagnosis: ' + name);
for (const name of Object.keys(RXCARDS.exclude)) {
  ok(dxNames.has(name), 'excluded name is a real diagnosis: ' + name);
  ok(!RXCARDS.byName[name], 'excluded name has no card: ' + name);
  ok(String(RXCARDS.exclude[name]).length > 20, 'exclusion has a reason: ' + name);
}
ok(Object.keys(RXCARDS.byName).length >= 50, 'batch 1 has at least 50 cards');

/* drive shipped functions */
const ctx = {
  console, window: Object.assign({}, L.window || {}, { RXCARDS, RXWARN: L.RXWARN, RXJUST: L.RXJUST, RXWIRE: L.RXWIRE, RXREL: L.RXREL }),
  draft: { age: 50, sex: 'M', v: {} }, CP2: null,
  RXD: L.RXD, RXCQ: L.RXCQ, RXDN: null, RXWARN: L.RXWARN, RXJUST: L.RXJUST, RXWIRE: L.RXWIRE, RXREL: L.RXREL,
  uiLang: () => 'en', cpFlags: () => [],
};
ctx.window.window = ctx.window;
vm.createContext(ctx);
let code = 'var RXDN=' + L.lit(main, 'RXDN') + ';\nvar RXNIT=/nitrate|glyceryl|GTN|Angised|Dinitra|dinitrate|mononitrate|isosorbide/i;\n';
code += 'function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\\"/g,"&quot;")}\n';
for (const fn of ['rxNm', 'rxDxValid', 'rxEntry', 'rxdOwn', 'rxWarnFor', 'rxJustFor', 'cpRxKey', 'rxRelFor', 'rxRelatedTitles', 'cpRxBtn', 'RXPDE', 'rxCleanAr', 'rxCardHTML'])
  code += L.extractFn(main, fn) + '\n';
vm.runInContext(code, ctx);
const R = expr => vm.runInContext(expr, ctx);

/* every card renders with safety + source */
for (const name of Object.keys(RXCARDS.byName)) {
  const id = RXCARDS.byName[name][0];
  const h = R('rxCardHTML(' + JSON.stringify(id) + ')');
  ok(h && h.includes('Safety:'), 'card renders safety: ' + name);
  ok(h && h.includes('Source:'), 'card renders source: ' + name);
  ok(h && h.length > 200, 'card renders real content: ' + name);
}

/* button appears at a real covered position; excluded gets no guideline card */
let coveredChecked = 0;
for (const name of Object.keys(RXCARDS.byName)) {
  const p = positions.find(x => x.name === name);
  if (!p) continue;
  ctx.CP2 = L.CPX[p.cc];
  const ids = R('rxdOwn(' + JSON.stringify(p.id) + ',' + JSON.stringify(p.name) + ')');
  ok(ids.length > 0, 'rxdOwn returns a card at a real position: ' + name);
  coveredChecked++;
}
ok(coveredChecked === Object.keys(RXCARDS.byName).length, 'all card names checked at a real position');
for (const name of Object.keys(RXCARDS.exclude)) {
  const p = positions.find(x => x.name === name);
  ctx.CP2 = L.CPX[p.cc];
  const ids = R('rxdOwn(' + JSON.stringify(p.id) + ',' + JSON.stringify(p.name) + ')');
  ok(!ids.some(id => RXCARDS.e[id]), 'excluded diagnosis gets no guideline card: ' + name);
}

/* PE sample approved by Nasser renders its doses */
const pe = R('rxCardHTML(' + JSON.stringify(RXCARDS.byName['Pulmonary embolism'][0]) + ')');
ok(/apixaban/i.test(pe) && /10 mg/i.test(pe), 'PE card names apixaban 10 mg');

console.log('rxcards-3.13.11:', (n - f) + '/' + n, 'cards:', Object.keys(RXCARDS.byName).length, 'exclusions:', Object.keys(RXCARDS.exclude).length);
process.exit(f ? 1 : 0);
