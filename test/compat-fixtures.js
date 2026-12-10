#!/usr/bin/env node
/* Old saved-case fixtures must still resolve: every qa key maps to a live
   item (or a MERGED target) and every chk RF position keeps its label. */
const fs = require('fs'), path = require('path');
const gate = fs.readFileSync(path.join(__dirname, 'compat-gate.js'), 'utf8');
// reuse extraction by requiring the gate is overkill; re-extract minimally
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const main = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1])
  .reduce((a, b) => (b.length > a.length ? b : a), '');
function literal(name) {
  const a = main.indexOf('var ' + name + '='); let i = a + name.length + 5;
  while (/\s/.test(main[i])) i++;
  const start = i; let depth = 0, inStr = null, esc = false;
  for (; i < main.length; i++) {
    const c = main[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === inStr) inStr = null; continue; }
    if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (!depth) { i++; break; } }
  }
  return main.slice(start, i);
}
const ctx = {}; vm.createContext(ctx);
const CPX = vm.runInContext('(' + literal('CPX') + ')', ctx);
const MERGED = vm.runInContext('(' + literal('MERGED') + ')', ctx);
const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'compat-fixtures.json'), 'utf8'));
let bad = 0;
for (const f of fx) {
  const c = CPX[f.cc];
  if (!c) { console.error('fixture complaint gone:', f.cc); bad++; continue; }
  const ids = new Set([...c.H, ...c.E].map(x => c.P + '_' + x.id));
  for (const k of Object.keys(f.qa)) {
    if (!ids.has(k) && !(MERGED[k] && ids.has(MERGED[k]))) { console.error(f.cc, 'qa unresolved:', k); bad++; }
  }
  f.chk.forEach((k, i) => {
    const m = /R(\d+)$/.exec(k);
    const label = m && c.RF[+m[1]] && c.RF[+m[1]].label;
    if (label !== f.expect_rf[i]) { console.error(f.cc, 'RF position changed:', k, label, '!=', f.expect_rf[i]); bad++; }
  });
}
if (bad) { console.error('fixtures FAILED', bad); process.exit(1); }
console.log('old-case fixtures OK:', fx.length);
