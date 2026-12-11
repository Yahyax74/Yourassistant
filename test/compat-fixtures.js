#!/usr/bin/env node
/* Old saved-case fixtures must still open exactly as saved.
   Two phases per fixture:
   (a) PRE-migration: every qa key resolves against the complaint it was
       saved under (or via an RM rename, a MERGED id, or a legacy flat-list
       key), and every chk red-flag position keeps its label.
   (b) POST-migration (fixtures with "after"): running the shipped migAll
       over a deep copy must produce exactly the expected complaint / qa /
       chk / plan, keep RF labels at the new positions, and never touch
       snap, dx, ddx or sex.
   Also regression-guards the two load bugs found in audit 3.12: RM must be
   a top-level var (not IIFE-scoped) and every load/restore/import/edit
   path must call migAll, and saved-case views must use the snapshot
   (noteText), not a regenerated summary. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const main = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1])
  .reduce((a, b) => (b.length > a.length ? b : a), '');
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
  throw new Error('unbalanced');
}
function lit(name) {
  const marker = 'var ' + name + '=';
  const a = main.indexOf(marker);
  if (a < 0) throw new Error('missing var ' + name);
  let i = a + marker.length;
  while (/\s/.test(main[i])) i++;
  return main.slice(i, braceEnd(main, i));
}
function fn(src, name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('missing function ' + name);
  return src.slice(i, braceEnd(src, src.indexOf('{', i)));
}
// ---- build a vm context with the shipped migration code, as loaded ----
const ctx = { console };
vm.createContext(ctx);
let code = '';
code += fs.readFileSync(path.join(root, 'cpx.js'), 'utf8') + '\n'; /* 3.13.19: CPX split out of index.html into cpx.js */
const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w });
code += 'var CPX2=' + JSON.stringify(w.CPX2 || {}) + ';\nfor(var _k in CPX2)CPX[_k]=CPX2[_k];\n';
code += 'var GUIDE=' + lit('GUIDE') + ';\n';
for (const m of main.matchAll(/GUIDE\["([^"]+)"\]\.X=/g)) {
  const i = m.index + m[0].length;
  code += main.slice(m.index, braceEnd(main, i)) + ';\n';
}
code += 'var LEGX=' + lit('LEGX') + ';\n';
for (const m of main.matchAll(/LEGX\["([^"]+)"\]=/g)) {
  const i = m.index + m[0].length;
  code += main.slice(m.index, braceEnd(main, i)) + ';\n';
}
for (const v of ['RM', 'MERGED', 'PLALIAS', 'BURN63', 'BURN63RF', 'XSECS']) code += 'var ' + v + '=' + lit(v) + ';\n';
const pc = fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8');
code += fn(pc, 'plNormQ') + '\n';
const di = pc.indexOf('var PL_SYN_CANON={');
code += 'var PL_SYN_CANON=' + pc.slice(di + 'var PL_SYN_CANON='.length, braceEnd(pc, pc.indexOf('{', di))) + ';\n';
code += fn(pc, 'plSynCanon') + '\n';
for (const f of ['plAlias', 'migrateCase', 'mergeIds', 'migBurns', 'migAll']) {
  try { code += fn(main, f) + '\n'; }
  catch (e) { console.error('fixtures FAILED: shipped migration entry point missing: ' + f); process.exit(1); }
}
code += fn(main, 'noteText') + '\n';
code += 'function finalText(c){ throw new Error("finalText must not be called for a snapshotted case"); }\n';
vm.runInContext(code, ctx);
const R = s => vm.runInContext(s, ctx);
const CPX = R('CPX'), GUIDE = R('GUIDE'), RM = R('RM'), MERGED = R('MERGED');
const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'compat-fixtures.json'), 'utf8'));
let bad = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { bad++; console.log('FAIL', msg); } }
function eq(a, b) {
  const s = x => (x && typeof x === 'object' && !Array.isArray(x))
    ? '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + s(x[k])).join(',') + '}'
    : JSON.stringify(x);
  return s(a) === s(b);
}
// ---- structural regression guards (load bugs, snapshot display) ----
ok(main.includes('\nvar RM={'), 'RM is a top-level var');
ok(!main.includes('(function(){var RM='), 'RM is not IIFE-scoped');
ok(main.includes('function migAll(c)'), 'global migAll exists');
for (const site of ['migAll(c)', 'migAll(n)', 'migAll(draft)', 'migAll(r.c||r)', 'migAll(_dr.draft)', 'migAll(r.draft)'])
  ok(main.includes(site), 'migAll called from: ' + site);
ok(!main.includes('migrateCase(c);mergeIds(c)'), 'no restore path bypasses migAll');
ok(!main.includes('migrateCase(n);mergeIds(n)'), 'no handover/import path bypasses migAll');
ok(main.includes('esc(noteText(c))'), 'case view shows the saved snapshot');
ok(main.includes('try{t=noteText(c)}catch(e){}'), 'logbook note uses the saved snapshot');
ok(main.includes('try{sm=noteText(c)}catch(e){}'), 'CSV export uses the saved snapshot');
// ---- per-fixture pre + post checks ----
for (const f of fx) {
  const cc = RM[f.cc] || f.cc;
  const c = CPX[cc];
  ok(!!c, 'fixture complaint resolves: ' + f.cc + ' -> ' + cc);
  if (!c) continue;
  const ids = new Set([...c.H, ...c.E].map(x => c.P + '_' + x.id));
  const legacyRe = GUIDE[f.cc] && GUIDE[f.cc].p ? new RegExp('^' + GUIDE[f.cc].p + 'X\\d+$') : null;
  for (const k of Object.keys(f.qa)) {
    ok(ids.has(k) || !!MERGED[k] || (legacyRe && legacyRe.test(k)),
      f.cc + ' qa resolves pre-migration: ' + k);
  }
  (f.chk || []).forEach((k, i) => {
    const m = /R(\d+)$/.exec(k);
    const label = m && c.RF[+m[1]] && c.RF[+m[1]].label;
    ok(label === f.expect_rf[i], f.cc + ' RF position keeps label: ' + k + ' "' + label + '" != "' + f.expect_rf[i] + '"');
  });
  if (!f.after) continue;
  // migrate a deep copy with the shipped code
  const copy = JSON.parse(JSON.stringify({
    cc: f.cc, qa: f.qa, chk: f.chk || [], plan: f.plan || [],
    dx: f.dx || '', ddx: f.ddx || ['', '', ''], snap: f.snap || '',
    cv: f.cv || '', sex: f.sex || '',
  }));
  const before = JSON.stringify(copy);
  ctx.caseObj = copy;
  R('migAll(caseObj)');
  const a = f.after;
  ok(copy.cc === (a.cc || f.cc), f.cc + ' migrated cc: ' + copy.cc + ' != ' + (a.cc || f.cc));
  if (a.qa) ok(eq(copy.qa, a.qa), f.cc + ' migrated qa: ' + JSON.stringify(copy.qa) + ' != ' + JSON.stringify(a.qa));
  else for (const k of Object.keys(copy.qa)) {
    const cc2 = copy.cc, c2 = CPX[cc2];
    const ids2 = new Set([...c2.H, ...c2.E].map(x => c2.P + '_' + x.id));
    ok(ids2.has(k), f.cc + ' migrated qa resolves: ' + k);
  }
  if (a.chk) ok(eq(copy.chk, a.chk), f.cc + ' migrated chk: ' + JSON.stringify(copy.chk) + ' != ' + JSON.stringify(a.chk));
  if (a.expect_rf) {
    const c2 = CPX[copy.cc];
    (a.chk || []).forEach((k, i) => {
      const m = /R(\d+)$/.exec(k);
      const label = m && c2.RF[+m[1]] && c2.RF[+m[1]].label;
      ok(label === a.expect_rf[i], f.cc + ' migrated RF label: ' + k + ' "' + label + '" != "' + a.expect_rf[i] + '"');
    });
  }
  if (a.plan) ok(eq(copy.plan, a.plan), f.cc + ' migrated plan: ' + JSON.stringify(copy.plan) + ' != ' + JSON.stringify(a.plan));
  // never silently rewrite what was saved
  if (f.snap) ok(copy.snap === f.snap, f.cc + ' snapshot preserved');
  if (f.dx) ok(copy.dx === f.dx, f.cc + ' diagnosis preserved: ' + copy.dx);
  if (f.ddx) ok(eq(copy.ddx, f.ddx), f.cc + ' ddx preserved');
  if (f.sex) ok(copy.sex === f.sex, f.cc + ' sex preserved');
  if (f.snap) {
    ctx.cases = [copy];
    ok(R('noteText(caseObj)') === f.snap, f.cc + ' noteText returns the saved snapshot');
  }
  ok(JSON.parse(before).snap === copy.snap, f.cc + ' migration is snapshot-neutral');
}
if (bad) { console.error('fixtures FAILED:', bad, 'of', checks, 'checks'); process.exit(1); }
console.log('old-case fixtures OK:', fx.length, 'fixtures,', checks, 'checks (incl. migration + snapshot + load-path guards)');
