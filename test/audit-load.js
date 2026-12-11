/* Audit 3.12 data lane: shared loader — replicates runtime state.
 * Loads index.html inline main script + cpx.js/cpx2/r3rx/planlink/sexfilter
 * the same way the existing Node gates do, INCLUDING the runtime
 * expansion blocks (CPX2 merge, CCSPLIT side expansion, GROUPS
 * expansion, COMPLAINTS build) so CPX/COMPLAINTS match the app. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');

function braceEnd(src, i) {
  let d = 0, s = null, e = false;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '/' && src[k + 1] === '/') { const n = src.indexOf('\n', k); k = n < 0 ? src.length : n; continue; }
    if (c === '/' && src[k + 1] === '*') { const n = src.indexOf('*/', k); k = n < 0 ? src.length : n + 1; continue; }
    if (c === '{' || c === '[' || c === '(') d++;
    else if (c === '}' || c === ']' || c === ')') { d--; if (!d) return k + 1; }
  }
  throw new Error('unbalanced at ' + i);
}
function lit(src, name) {
  const marker = 'var ' + name + '=';
  const a = src.indexOf(marker);
  if (a < 0) return null;
  let i = a + marker.length;
  while (/\s/.test(src[i])) i++;
  return src.slice(i, braceEnd(src, i));
}
function evalLit(src, name, sandbox) {
  const s = lit(src, name);
  if (s === null) return undefined;
  const sb = sandbox || {};
  for (let attempt = 0; attempt < 20; attempt++) {
    try { return vm.runInNewContext('(' + s + ')', sb); }
    catch (e) {
      const m = /(\w+) is not defined/.exec(e.message);
      if (!m) throw e;
      sb[m[1]] = m[1];
    }
  }
  throw new Error('evalLit retries exhausted for ' + name);
}
function extractFn(src, name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) return null;
  return src.slice(i, braceEnd(src, src.indexOf('{', i)));
}

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts.reduce((a, b) => b.length > a.length ? b : a, '');

function loadWin(file) {
  const w = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), { window: w, console });
  return w;
}
const w2 = loadWin('cpx2.js');
const wRx = loadWin('r3rx.js');
const wPl = loadWin('planlink.js');
const wSex = loadWin('sexfilter.js');

/* ---- runtime replication (mirrors test/split-or-complaints.js) ---- */
const dctx = { window: Object.assign({}, w2, wRx, wPl, wSex), console, IDTEXT: {} };
vm.createContext(dctx);
let code = '';
for (const v of ['GROUPS', 'GUIDE', 'PLALIAS', 'CCPH', 'FOLLOW', 'PLAN', 'RXCQ', 'RXDN', 'RXD', 'CCREN']) {
  const l = lit(main, v);
  if (l !== null) code += 'var ' + v + '=' + l + ';\n';
}
/* 3.13.27: CPX split out of index.html into cpx.js. */
code += fs.readFileSync(path.join(root, 'cpx.js'), 'utf8') + '\n';
for (const m of main.matchAll(/GUIDE\["([^"]+)"\]=/g)) {
  const i = m.index + m[0].length;
  code += main.slice(m.index, braceEnd(main, i)) + ';\n';
}
code += main.slice(main.indexOf('var CCRET='), main.indexOf('var ROLES=')) + '\n';
code += main.slice(main.indexOf('if(window.CPX2)for(var _k in window.CPX2)'), main.indexOf('function cpSet(')) + '\n';
// DXM + DXM2 merge
code += 'var DXM=' + lit(main, 'DXM') + ';\n';
code += main.slice(main.indexOf('var DXM=window.DXM2'), main.indexOf('function cpSet(')).replace(/^var DXM=window\.DXM2\|\|{};/m, '') + '\n';
// CCSPLIT expansion IIFE
const ccStart = main.indexOf('(function(){\n  for(var _old in CCSPLIT)');
const ccEnd = braceEnd(main, main.indexOf('{', ccStart));
code += main.slice(ccStart, ccEnd) + ')();\n';
// other literals (static, no runtime transform)
vm.runInContext(code, dctx);
const sandbox = { window: dctx.window, console };
const CPX = dctx.CPX, GROUPS = dctx.GROUPS, COMPLAINTS = dctx.COMPLAINTS, CCSPLIT = dctx.CCSPLIT;
const CCRET = dctx.CCRET, GUIDE = dctx.GUIDE, PLAN = dctx.PLAN;
const DXM = dctx.DXM;
const CPCOM = evalLit(main, 'CPCOM', sandbox);
const PLALIAS = dctx.PLALIAS;
const MERGED = evalLit(main, 'MERGED', sandbox);
const RXD = dctx.RXD;
const CALCS = evalLit(main, 'CALCS', sandbox);
const CXL_LINKS = evalLit(main, 'CXL_LINKS', sandbox);
const CXL_META = evalLit(main, 'CXL_META', sandbox);
const CXL_CHECKED = evalLit(main, 'CXL_CHECKED', sandbox);
const RXCQ = dctx.RXCQ;

module.exports = {
  root, html, main, scripts, braceEnd, lit, evalLit, extractFn,
  GROUPS, CPX, DXM, CPCOM, PLALIAS, MERGED, RXD, CALCS, CXL_LINKS, CXL_META,
  CXL_CHECKED, RXCQ, COMPLAINTS, CCSPLIT, CCRET, GUIDE, PLAN,
  CPX2: w2.CPX2, DXM2: w2.DXM2, UNT2: w2.UNT2,
  RXWARN: wRx.RXWARN, RXJUST: wRx.RXJUST, RXWIRE: wRx.RXWIRE, RXREL: wRx.RXREL,
  PLANLINK: wPl.PLANLINK, SEXF: wSex.SEXF,
  planchoiceSrc: fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8'),
  planlinkSrc: fs.readFileSync(path.join(root, 'planlink.js'), 'utf8'),
  sexfilterSrc: fs.readFileSync(path.join(root, 'sexfilter.js'), 'utf8'),
};
