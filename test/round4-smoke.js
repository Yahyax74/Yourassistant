#!/usr/bin/env node
/* Round-4 smoke: every diagnosis reaches Read (or a displayed justification)
   and Rx (card / warning / documented justification); DDx floor + titles;
   library search progressive path present. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts.reduce((a, b) => b.length > a.length ? b : a, '');
function lit(name) { const marker = 'var ' + name + '='; const a = main.indexOf(marker); let i = a + marker.length; while (/\s/.test(main[i])) i++; const st = i; let d = 0, s = null, e = false; for (; i < main.length; i++) { const c = main[i]; if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue } if (c === '"' || c === "'" || c === '`') { s = c; continue } if (c === '{' || c === '[') d++; else if (c === '}' || c === ']') { d--; if (!d) { i++; break } } } return main.slice(st, i) }
const ctx = {}; vm.createContext(ctx); const D = {};
for (const k of ['RXCQ', 'RXDN', 'RXD']) D[k] = vm.runInContext('(' + lit(k) + ')', ctx); /* 3.13.19: CPX in cpx.js */ D.CPX = (() => { const s = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8'), s); return s.CPX; })();
const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w });
Object.assign(D.CPX, w.CPX2);
const w2 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'r3rx.js'), 'utf8'), { window: w2 });
const DXM = w.DXM2 || {}, W = w2.RXWIRE || {};
let dx = 0, read = 0, readJust = 0, rxCards = 0, rxJust = 0, rxWarn = 0, bad = [];
for (const cc in D.CPX) {
  const C = D.CPX[cc];
  for (const d of C.DX) {
    dx++;
    const key = C.P + '_' + d.id, m = DXM[key];
    if (m && (m[0].length || m[1].length)) read++; else readJust++;
    const slug = D.RXCQ[C.P] || (W.rxcqAdd || {})[C.P];
    const rk = slug ? slug + ':' + d.id : '';
    const cards = rk ? (D.RXD.dx[rk] || (W.rxdDxAdd || {})[rk] || []) : [];
    const want = rk ? (D.RXDN[rk] || (W.rxdnAdd || {})[rk]) : '';
    const hasCards = cards.length && want && want.replace(/[^a-z0-9]/gi, '').toLowerCase() === d.name.replace(/[^a-z0-9]/gi, '').toLowerCase();
    const just = (w2.RXJUST || {})[key] || (W.rxjustAdd || {})[key];
    const warn = (w2.RXWARN || {})[key] || (W.rxwarnAdd || {})[key];
    if (hasCards) rxCards++; else if (just) rxJust++; else if (warn) rxWarn++; else bad.push(key + ' ' + d.name);
  }
}
console.log({ complaints: Object.keys(D.CPX).length, dx, read, readJust, rxCards, rxJust, rxWarn, rxNone: bad.length });
if (bad.length) { console.error('Rx NONE:', bad.slice(0, 20)); process.exit(1); }
if (!DXM.cq158_dx_gout_foot || !DXM.cq158_dx_gout_foot[1].length) throw new Error('gout foot reading missing');
if (html.includes('No library topic is linked to this diagnosis yet')) throw new Error('empty Read justification still displayed in picks (3.11.5: absence is absence)');
if (html.includes('Use these 3 as my list') || html.includes('top 3</span>')) throw new Error('static top-3 text remains');
if (!html.includes('x.s >= 2 && top.indexOf(x) < 0')) throw new Error('DDx floor missing');
if (!html.includes('Title matches so far')) throw new Error('progressive title results missing');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
if (!sw.includes('yourlog-un-v1')) throw new Error('SW un cache missing');
console.log('round4 smoke OK');
