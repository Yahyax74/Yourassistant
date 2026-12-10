#!/usr/bin/env node
/* Saved-case compatibility gate.
   Baseline = content identifiers as shipped to live users (main).
   Fails if any complaint, item id, dx id disappears, a complaint prefix
   changes, or red-flag order changes (appending at the tail is allowed),
   unless the change is declared in test/compat-allow.json with a migration.
   Usage: node test/compat-gate.js [--write-baseline] [index.html] */
const fs = require('fs'), vm = require('vm'), path = require('path');
const args = process.argv.slice(2).filter(a => a !== '--write-baseline');
const writeBaseline = process.argv.includes('--write-baseline');
const htmlPath = args[0] || path.join(__dirname, '..', 'index.html');
const basePath = path.join(__dirname, 'compat-baseline.json');
const allowPath = path.join(__dirname, 'compat-allow.json');

function literal(main, name) {
  const marker = 'var ' + name + '=';
  const a = main.indexOf(marker);
  if (a < 0) throw new Error('missing var ' + name);
  let i = a + marker.length;
  while (/\s/.test(main[i])) i++;
  const start = i, open = main[i];
  let depth = 0, inStr = null, esc = false, inLine = false, inBlock = false;
  for (; i < main.length; i++) {
    const c = main[i], n = main[i + 1];
    if (inLine) { if (c === '\n') inLine = false; continue; }
    if (inBlock) { if (c === '*' && n === '/') { inBlock = false; i++; } continue; }
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === inStr) inStr = null; continue; }
    if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
    if (c === '/' && n === '/') { inLine = true; i++; continue; }
    if (c === '/' && n === '*') { inBlock = true; i++; continue; }
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) { i++; break; } }
  }
  return main.slice(start, i);
}
function extract(html) {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const main = scripts.reduce((a, b) => (b.length > a.length ? b : a), '');
  const ctx = {}; vm.createContext(ctx);
  const out = {};
  for (const k of ['GROUPS', 'GUIDE', 'CPX']) out[k] = vm.runInContext('(' + literal(main, k) + ')', ctx);
  const extra = path.join(path.dirname(htmlPath), 'cpx2.js');
  if (fs.existsSync(extra)) {
    const w = {}; vm.runInNewContext(fs.readFileSync(extra, 'utf8'), { window: w });
    Object.assign(out.CPX, w.CPX2 || {});
  }
  return out;
}
function snapshot(d) {
  const complaints = {};
  for (const [cc, c] of Object.entries(d.CPX)) {
    complaints[cc] = {
      P: c.P,
      H: c.H.map(x => x.id), E: c.E.map(x => x.id),
      DX: c.DX.map(x => x.id), RF: c.RF.map(r => r.label),
    };
  }
  const guide = {};
  for (const [cc, g] of Object.entries(d.GUIDE)) {
    guide[cc] = { p: g.p, Q: (g.Q || []).length, R: (g.R || []).length };
  }
  return { groups: d.GROUPS.map(g => [g.n, g.i]), complaints, guide };
}
const cur = snapshot(extract(fs.readFileSync(htmlPath, 'utf8')));
if (writeBaseline) {
  fs.writeFileSync(basePath, JSON.stringify(cur));
  console.log('baseline written:', Object.keys(cur.complaints).length, 'complaints');
  process.exit(0);
}
const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
const allow = fs.existsSync(allowPath) ? JSON.parse(fs.readFileSync(allowPath, 'utf8')) : {};
const removedOk = new Set(allow.removed || []);       // "Complaint|id" with migration
const renamedOk = allow.renamedComplaints || {};      // old -> new (RM entry required)
const problems = [];
for (const [cc, b] of Object.entries(base.complaints)) {
  const name = renamedOk[cc] || cc;
  const c = cur.complaints[name];
  if (!c) { problems.push(`complaint gone: ${cc}`); continue; }
  if (c.P !== b.P) problems.push(`${cc}: prefix ${b.P} -> ${c.P}`);
  for (const kind of ['H', 'E', 'DX']) {
    const have = new Set(c[kind]);
    for (const id of b[kind]) {
      if (!have.has(id) && !removedOk.has(cc + '|' + id))
        problems.push(`${cc}: ${kind} id gone: ${id}`);
    }
    const seen = new Set();
    for (const id of c[kind]) { if (seen.has(id)) problems.push(`${cc}: duplicate ${kind} id ${id}`); seen.add(id); }
  }
  // RF: saved cases store position, so existing labels must stay a prefix.
  for (let i = 0; i < b.RF.length; i++) {
    if (c.RF[i] !== b.RF[i]) { problems.push(`${cc}: RF[${i}] moved/changed: "${b.RF[i]}" -> "${c.RF[i]}"`); break; }
  }
}
for (const [cc, b] of Object.entries(base.guide)) {
  const name = renamedOk[cc] || cc;
  const g = cur.guide[name];
  if (!g) { if (!cur.complaints[name]) problems.push(`guide gone: ${cc}`); continue; }
  if (g.p !== b.p) problems.push(`${cc}: guide prefix ${b.p} -> ${g.p}`);
  if (g.Q < b.Q) problems.push(`${cc}: guide questions shrank ${b.Q} -> ${g.Q}`);
  if (g.R < b.R) problems.push(`${cc}: guide red flags shrank ${b.R} -> ${g.R}`);
}
// Referential integrity of current content
const d = extract(fs.readFileSync(htmlPath, 'utf8'));
for (const [cc, c] of Object.entries(d.CPX)) {
  const ids = new Set([...c.H, ...c.E].map(x => x.id));
  const dxids = new Set(c.DX.map(x => x.id));
  const chk = (where, id) => { if (!ids.has(id)) problems.push(`${cc}: ${where} references missing item ${id}`); };
  for (const dx of c.DX) {
    for (const e of [...(dx.for || []), ...(dx.against || [])]) chk('DX ' + dx.id, e.id);
    for (const e of dx.once || []) chk('DX once ' + dx.id, e.id || e);
  }
  const walk = w => {
    if (typeof w === 'string') { chk('RF', w); return; }
    if (!w || typeof w !== 'object') return;
    if (w.cmp) { chk('RF cmp', w.cmp[0]); return; }
    for (const k of ['any', 'all']) (w[k] || []).forEach(walk);
    if (w.abs) chk('RF abs', w.abs);
    if (w.not) walk(w.not);
  };
  c.RF.forEach(r => walk(r.when));
  if ((c.RFM || []).length !== c.RF.length)
    problems.push(`${cc}: RF ${c.RF.length} != RFM ${(c.RFM || []).length}`);
  (c.RFM || []).flat().forEach(m => {
    if (m && m.dx && !dxids.has(m.dx)) problems.push(`${cc}: RFM dx missing ${m.dx}`);
    if (m) (m.ch || []).forEach(id => chk('RFM ch', id));
  });
  for (const p of c.PL) for (const id of p.dx || []) if (!dxids.has(id)) problems.push(`${cc}: PL references missing dx ${id}`);
}
if (problems.length) {
  console.error('COMPAT GATE FAILED (' + problems.length + '):');
  problems.slice(0, 80).forEach(p => console.error(' -', p));
  process.exit(1);
}
console.log('compat gate OK:', Object.keys(cur.complaints).length, 'complaints,',
  Object.values(cur.complaints).reduce((a, c) => a + c.H.length + c.E.length, 0), 'items');
