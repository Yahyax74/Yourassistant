#!/usr/bin/env node
/* Case-page render regression (3.11.4).
 * 3.11.2 shipped with every case page broken: planchoice.js runs outside
 * the app IIFE and called othBtn()/orow() (and read draft/CP2/PLAN, esc,
 * cpIs, flatPlan, resBtnHTML, renderPlan, updSum), all private to that
 * IIFE, so renderPlan() threw "othBtn is not defined" and the error card
 * replaced the case page on starting/opening a case. The 3.11.2 tests
 * extracted the functions into ONE scope, stubbing the very bridge that
 * did not exist, so they stayed green — same bug class as i18n/bkSec
 * (3.8.1) and qin bare globals (3.6.0).
 * This test therefore loads planlink.js + planchoice.js exactly as
 * shipped into a bare vm context with NO app globals, proves the plan
 * box renderer throws without the bridge, then runs the bridge block
 * extracted verbatim from index.html inside a fake IIFE scope (real
 * extracted esc/othBtn/orow/flatPlan/PLAN, recording render stubs) and
 * renders the real plan Other box + custom chip + rename/delete paths,
 * failing on any ReferenceError. A static guard keeps every bare
 * app-private name planchoice.js uses inside the bridge list.
 * (No local Chrome in this env: live-browser check remains with parent.)
 * Run: node test/case-render-3.11.4.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const pcSrc = fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m, d) { checks++; if (!c) { fails++; console.log('FAIL', m, d ? '[' + String(d).slice(0, 160) + ']' : ''); } }

/* ---- version stamps agree (cache must not stick on broken 3.11.2) ---- */
const appv = (html.match(/var APPV="([^"]+)"/) || [])[1];
const swv = (fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/yourlog-([0-9.]+)/) || [])[1];
ok(appv === '3.13.12' && swv === appv, 'APPV/sw version 3.13.12', appv + '/' + swv);
ok(html.includes('<script src="planchoice.js?v=' + appv + '"></script>'),
   'planchoice.js loaded version-stamped ' + appv);

/* ---- static guard: bridge covers every bare app name planchoice uses ---- */
const BRIDGE = ['draft', 'CP2', 'PLAN', 'esc', 'cpIs', 'flatPlan',
                'othBtn', 'orow', 'resBtnHTML', 'renderPlan', 'updSum'];
const bi = html.indexOf('Object.defineProperties(window,{draft');
ok(bi > -1, 'plan-choice bridge published from inside the app IIFE');
const bridge = bi > -1 ? html.slice(bi, html.indexOf('window.updSum=updSum;', bi) + 21) : '';
for (const n of BRIDGE)
  ok(bridge.includes(n), 'bridge publishes ' + n);
for (const n of BRIDGE)
  if (new RegExp('(^|[^.\\w])' + n + '\\b').test(pcSrc))
    ok(bridge.includes(n), 'planchoice bare ' + n + ' is bridged');

/* ---- extract real IIFE locals ---- */
function extractFn(name) {
  const i = html.indexOf('function ' + name + '(');
  if (i < 0) return null;
  let depth = 0; const j = html.indexOf('{', i);
  for (let k = j; k < html.length; k++) {
    if (html[k] === '{') depth++;
    else if (html[k] === '}' && --depth === 0) return html.slice(i, k + 1);
  } return null;
}
function extractVar(name) {
  const i = html.indexOf('var ' + name + '=');
  if (i < 0) return null;
  let depth = 0, s = null, e = false;
  for (let k = i; k < html.length; k++) {
    const c = html[k];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '{' || c === '[' || c === '(') depth++;
    else if (c === '}' || c === ']' || c === ')') depth--;
    else if (c === ';' && depth === 0) return html.slice(i, k + 1);
  } return null;
}
for (const n of ['esc', 'othBtn', 'orow', 'flatPlan'])
  ok(!!extractFn(n), 'extracted real ' + n);
ok(!!extractVar('PLAN'), 'extracted real PLAN');

/* ---- bare context: shipped files, NO app globals ---- */
const ctx = { console };
ctx.window = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'planlink.js'), 'utf8'), ctx, { filename: 'planlink.js' });
vm.runInContext(pcSrc, ctx, { filename: 'planchoice.js' });
ok(typeof ctx.plOtherBoxHTML === 'function', 'planchoice loaded as shipped');

/* the 3.11.2 bug, reproduced: no bridge -> ReferenceError */
let preErr = null;
try { ctx.plOtherBoxHTML([]); } catch (e) { preErr = e; }
ok(preErr && /othBtn is not defined/.test(preErr.message),
   'without bridge plan box throws othBtn (the 3.11.2 bug)', preErr && preErr.message);

/* ---- run the shipped bridge inside a fake IIFE scope, then render ---- */
const fakeIIFE = `(function(){
  var draft = { cc: 'Shortness of breath', plan: ['My custom order'], pcs: {}, pdone: [], tasks: [] };
  var CP2 = null;
  ${extractVar('PLAN')}
  ${extractFn('esc')}
  ${extractFn('othBtn')}
  ${extractFn('orow')}
  ${extractFn('flatPlan')}
  function cpIs(c){ return false; }
  function resBtnHTML(label){ return '<button type="button" class="plres" data-plres="' + esc(label) + '">R</button>'; }
  window.__renders = 0;
  function renderPlan(){ window.__renders++; }
  function updSum(){ window.__renders++; }
  window.__setDraft = function(d){ draft = d; };
  ${bridge}
})();`;
vm.runInContext(fakeIIFE, ctx, { filename: 'bridge' });

let box = null, err = null;
try { box = ctx.plOtherBoxHTML(['My custom order']); } catch (e) { err = e; }
ok(!err, 'plan Other box renders after bridge (no ReferenceError)', err && err.message);
ok(box && box.includes('Other') && box.includes('data-oth="plan:Other"'),
   'plan box shows Other free-text button', box && box.slice(0, 160));
ok(box && box.includes('My custom order'), 'custom plan item chip rendered');

let chip = null; err = null;
try { chip = ctx.plCustomChip('A & B <test>'); } catch (e) { err = e; }
ok(!err && chip && chip.includes('A &amp; B'), 'custom chip renders escaped', err && err.message);

err = null;
try {
  ok(ctx.plRenamePlan('My custom order', 'Renamed order') === true, 'rename custom plan item');
  ok(ctx.draft.plan.includes('Renamed order'), 'draft getter sees renamed item');
  ctx.plDeletePlan('Renamed order');
  ok(!ctx.draft.plan.includes('Renamed order'), 'delete custom plan item');
  ok(ctx.__renders >= 2, 'delete re-renders plan + summary', ctx.__renders);
  ok(ctx.plIsCustom('Something unlisted xyz') === true, 'plIsCustom works via bridge');
} catch (e) { err = e; }
ok(!err, 'rename/delete/isCustom paths throw nothing', err && err.message);

/* draft reassignment (new case / reopen draft) is seen through the getter */
ctx.__setDraft({ cc: 'Chest pain', plan: ['ECG'], pcs: {}, pdone: [], tasks: [] });
ok(ctx.draft.cc === 'Chest pain' && ctx.draft.plan[0] === 'ECG',
   'draft getter tracks reassignment (new/open case)');

/* 3.11.4: sexfilter.js loads bare, before the main script, no app globals */
ok(html.includes('<script src="sexfilter.js?v=' + appv + '"></script>'), 'sexfilter.js loaded version-stamped');
ok(html.indexOf('sexfilter.js') < html.indexOf('var GROUPS='), 'sexfilter loads before main data/script (3.13.12: CPX moved to cpx.js)');
try {
  const sx = { window: {} }; sx.window.window = sx.window;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'sexfilter.js'), 'utf8'), sx);
  ok(sx.window.SEXF && Object.keys(sx.window.SEXF.F).length === 163 &&
     Object.keys(sx.window.SEXF.M).length === 40, 'sexfilter bare load: 163F/40M names');
} catch (e) { ok(false, 'sexfilter bare load throws nothing', e.message); }

console.log('\n' + (checks - fails) + '/' + checks + ' checks passed');
process.exit(fails ? 1 : 0);
