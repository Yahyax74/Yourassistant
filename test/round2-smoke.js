#!/usr/bin/env node
/* Round-2 smoke test (no browser available): merged CPX+CPX2 integrity,
   critical plan/reading coverage, orphan count, Burn migration map. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const s = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
function lit(name) {
  let i = s.indexOf('var ' + name + '='), j = s.indexOf('=', i) + 1, d = 0, inS = null, esc = false;
  for (let k = j; k < s.length; k++) {
    const c = s[k];
    if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === inS) inS = null; continue; }
    if (c === '"' || c === "'") inS = c;
    else if ('{['.includes(c)) d++;
    else if ('}]'.includes(c)) { d--; if (!d) return s.slice(j, k + 1); }
  }
}
/* 3.13.26: CPX moved from index.html to cpx.js (size split). */
const CPX = (() => { const s = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8'), s); return s.CPX; })(); let DXM = {}; try { DXM = JSON.parse(lit('DXM')); } catch (e) {}
const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w });
Object.assign(CPX, w.CPX2); Object.assign(DXM, w.DXM2);
let items = 0, dx = 0, crit = 0, critNoPlan = 0, critNoRead = 0, noCommon = 0, orphans = 0;
const problems = [];
for (const [cc, c] of Object.entries(CPX)) {
  items += c.H.length + c.E.length;
  const used = new Set();
  for (const d of c.DX) {
    dx++;
    [...(d.for || []), ...(d.against || [])].forEach(e => used.add(e.id));
    if (!d.commonness) noCommon++;
    if (d.critical) {
      crit++;
      if (!c.PL.some(p => (p.dx || []).includes(d.id) && !p.hid)) { critNoPlan++; problems.push(cc + ' ' + d.id + ' no plan'); }
      const rd = DXM[c.P + '_' + d.id];
      if (!rd || !(rd[1] || []).length) { critNoRead++; problems.push(cc + ' ' + d.id + ' no reading'); }
    }
  }
  const walk = x => { if (typeof x === 'string') used.add(x); else if (x && typeof x === 'object') { (x.any || []).forEach(walk); (x.all || []).forEach(walk); if (x.abs) used.add(x.abs); if (x.not) walk(x.not); if (x.cmp) used.add(x.cmp[0]); } };
  c.RF.forEach(r => walk(r.when));
  (c.RFM || []).flat().forEach(m => (m.ch || []).forEach(id => used.add(id)));
  (c.KN || []).forEach(id => used.add(id));
  (c.AUTO || []).forEach(a => used.add(a.id));
  (c.ONEOF || []).flat().forEach(id => used.add(id));
  for (const x of [...c.H, ...c.E]) if (!used.has(x.id) && !x.hid && !/^(al_|fs_none|dr_none|no_|nm_)/.test(x.id)) orphans++;
  if ((c.RFM || []).length !== c.RF.length) problems.push(cc + ' RF!=RFM');
}
// Burn migration map sanity: extract BURN63 and simulate
const m = /var BURN63=(\{[^}]*\})/.exec(s);
if (!m) problems.push('BURN63 missing');
else {
  const map = JSON.parse(m[1]);
  const burnIds = new Set([...CPX.Burn.H, ...CPX.Burn.E].map(x => 'cq52_' + x.id));
  for (const [o, n] of Object.entries(map)) if (!burnIds.has(n)) problems.push('BURN63 target missing ' + n);
  console.log('BURN63 entries', Object.keys(map).length);
}
console.log('complaints', Object.keys(CPX).length, 'items', items, 'dx', dx, 'critical', crit,
  'critNoPlan', critNoPlan, 'critNoRead', critNoRead, 'noCommonness', noCommon, 'orphans', orphans);
if (problems.length) { console.error('SMOKE FAILED', problems.slice(0, 40)); process.exit(1); }
console.log('round2 smoke OK');
