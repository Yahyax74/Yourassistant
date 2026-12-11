#!/usr/bin/env node
/* UI-path DDx test for the 14 complaints added in 3.4.0 (cq160-cq173).
 *
 * Why this exists: the 3.4.0 simulation scored diagnoses from data directly
 * and never rendered a suggestion row. In the browser, Knee pain DDx was
 * empty for a textbook OA scenario because rendering the row threw
 * (CALC[dx] was a single object, cpCalcList expected an array), which also
 * froze the History counter (updG runs after cpDdxRender in cpRefresh).
 *
 * This test therefore drives the exact click path: cpIs(draft) + cpTap(id)
 * for each finding (producing the same qa keys a tap produces), then reads
 * the HTML cpDdxRender actually wrote. It fails if any tap throws, if the
 * suggested list is empty, or if a critical diagnosis tapped with its own
 * typical findings does not appear under Suggested / Do not miss.
 *
 * Scenarios: one typical (commonest diagnosis) per complaint, the two
 * browser-reported Knee scenarios, and every critical diagnosis in the 14.
 */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts.reduce((a, b) => b.length > a.length ? b : a, '');

function extractFn(name) {
  const i = main.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('missing function ' + name);
  let j = main.indexOf('{', i), d = 0, s = null, e = false;
  for (let k = j; k < main.length; k++) {
    const c = main[k];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '{') d++;
    else if (c === '}') { d--; if (!d) return main.slice(i, k + 1); }
  }
  throw new Error('unbalanced ' + name);
}
function lit(name) {
  const marker = 'var ' + name + '=';
  const a = main.indexOf(marker); let i = a + marker.length;
  while (/\s/.test(main[i])) i++;
  const st = i; let d = 0, s = null, e = false;
  for (; i < main.length; i++) {
    const c = main[i];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '{' || c === '[') d++;
    else if (c === '}' || c === ']') { d--; if (!d) { i++; break; } }
  }
  return main.slice(st, i);
}

const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w });
const w2 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'r3rx.js'), 'utf8'), { window: w2 });

const els = {};
function el(id) { return els[id] || (els[id] = { innerHTML: '', textContent: '', firstChild: null }); }
let tray = [];
const ctx = {
  console, window: Object.assign({}, w, w2), IDTEXT: {}, LIB: [], toast: () => {},
  draft: null, tab: 'add', $: q => el(q),
  document: { querySelectorAll: () => [], querySelector: () => null, getElementById: id => el('#' + id) },
  /* Render helpers outside the DDx path: stubbed so the test exercises
     cpTap -> cpRefresh -> cpDdxRender/updG exactly as shipped. */
  cpSyncChips: () => {}, cpRedRender: () => {}, cpPlanHot: () => {},
  plWhenApply: () => {}, cpHidRender: () => {}, updBadges: () => {}, updSum: () => {},
  rxdOwn: () => [], RXD: { e: {} },
  SAFE: { hist: () => tray, meaningful: () => false },
  draftEmpty: d => !d || !d.cc, fmtWhen: () => '', draftT: () => 0,
  RXJUST: w2.RXJUST, RXWARN: w2.RXWARN, RXWIRE: w2.RXWIRE,
};
ctx.window.window = ctx.window;
vm.createContext(ctx);

let code = fs.readFileSync(path.join(root, 'cpx.js'), 'utf8') + '\n'; /* 3.13.15: CPX split out of index.html into cpx.js */
code += 'var CALCS=' + JSON.stringify([...(lit('CALCS') + lit('CXL_RECS')).matchAll(/\{id:"([^"]+)"/g)].map(m => ({ id: m[1] }))) + ';\n';
/* Runtime init exactly as shipped (CPX2 merge + item normalisation). */
code += main.slice(main.indexOf('if(window.CPX2)for(var _k in window.CPX2)'), main.indexOf('function cpSet(')) + '\n';
code += main.slice(main.indexOf('var DXK={}'), main.indexOf('var GPT=')) + '\n';
code += 'var CPCOM={common:"common",occasional:"less common",rare:"rare"};\n';
const prior = main.indexOf('var CP_PRIOR');
code += main.slice(prior, main.indexOf('\n', prior)) + '\n';
const unl = main.indexOf('var UNL=');
code += main.slice(unl, main.indexOf('\n', unl)) + '\n';
for (const f of ['vitRange', 'vitAbn', 'cpSet', 'cpq', 'cpNum', 'cpPair', 'cpCond', 'cpAuto', 'cpAuto1',
  'cpArmAbsent', 'cpAgeGate', 'cpGateX', 'cpGateHid', 'cpAgeHid', 'cpPres', 'cpAbs', 'cpIs', 'cpEval',
  'cpRfIds', 'cpFlags', 'cpSection', 'cpPeers', 'cpNormalOf', 'cpTap', 'dxVar','dxVariants','dxDisplay','dxByPick','dxPickSex','dxVar','dxVariants','dxDisplay','dxByPick','dxPickSex','cpLibByName', 'dxKey', 'cpReadBtn',
  'calcById', 'cpCalcList', 'cpCalcBtn', 'rxWarnFor', 'rxJustFor', 'cpRxKey','rxRelFor','rxRelatedTitles','rxRelFor','rxRelatedTitles', 'cpRxBtn', 'cpCeil', 'cpPrep',
  'cpEffW', 'cpScoreAll', 'cpRank', 'cpNextQ', 'cpDissUnlikely', 'cpStern', 'cpDxAgeEx', 'cpDxRow',
  'cpDdxRender', 'cpRefresh', 'gstats', 'updG', 'draftParked'])
  code += extractFn(f) + '\n';
code += 'var cpSig={};'
  + 'function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}'
  + 'function lsq(s){return String(s||"").toLowerCase().trim()}\n';
vm.runInContext(code, ctx);
const CPX = vm.runInContext('CPX', ctx);

const DEMO = {
  'Knee pain': [62, 'F'], 'Abdominal lump': [58, 'M'],
  'Vaginal bulge or something coming down': [64, 'F'],
  'Abnormal thyroid blood test': [45, 'F'], 'High PSA result': [67, 'M'],
  'Hot flushes or menopausal symptoms': [52, 'F'], 'Facial pain': [48, 'F'],
  'Change in bowel habit': [63, 'M'], 'Eating problem': [24, 'F'],
  'Alcohol or drug use problem': [46, 'M'], 'Difficulty concentrating': [55, 'F'],
  'Urinary catheter problem': [74, 'M'], 'Stoma problem': [66, 'F'],
  'Assault or abuse': [31, 'F'],
};
const NEW = Object.keys(CPX).filter(cc => /^cq1(6\d|7[0-3])$/.test(CPX[cc].P))
  .sort((a, b) => CPX[a].P < CPX[b].P ? -1 : 1);

function runScenario(cc, ids, age, sex) {
  const [da, ds] = DEMO[cc] || [50, 'F'];
  ctx.draft = { cc, age: String(age == null ? da : age), sex: sex || ds, qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], nz: {} };
  els['#cpddx'] = { innerHTML: '', textContent: '' };
  els['#hcount'] = { innerHTML: '', textContent: '' };
  els['#rcount'] = { innerHTML: '', textContent: '' };
  vm.runInContext('CPC="";cpIs(draft);cpSig={}', ctx);
  let err = null;
  for (const id of ids) {
    try { vm.runInContext('cpTap(' + JSON.stringify(id) + ')', ctx); }
    catch (e) { err = err || e; /* a browser user keeps tapping; qa is already set */ }
  }
  const full = els['#cpddx'].innerHTML;
  const cut = full.indexOf('Or pick your own');
  return { err, qa: ctx.draft.qa, suggested: cut < 0 ? full : full.slice(0, cut), hcount: els['#hcount'].textContent };
}
function shown(r, name) { return r.suggested.includes('<b>' + name + '</b>'); }
function typicalIds(C, dx, cap) {
  const against = new Set((dx.against || []).map(e => e.id));
  const oneof = C.ONEOF || [];
  const picked = [];
  const sorted = [...dx.for].sort((a, b) => b.w - a.w);
  for (const e of sorted) {
    if (picked.length >= cap) break;
    if (against.has(e.id) || picked.includes(e.id)) continue;
    if (oneof.some(g => g.includes(e.id) && g.some(o => o !== e.id && picked.includes(o)))) continue;
    picked.push(e.id);
  }
  return picked;
}
function demoFor(cc, dx) {
  let [age, sex] = DEMO[cc] || [50, 'F'];
  const g = dx.gate || {};
  if (g.sex) sex = g.sex.toUpperCase();
  if (g.age_min != null && age < g.age_min) age = g.age_min + 2;
  if (g.age_max != null && age >= g.age_max) age = Math.max(18, g.age_max - 2);
  return [age, sex];
}

const failures = [], rows = [];

/* CALC wiring contract after runtime init: every value an array. */
let calcBad = 0, calcTot = 0;
for (const cc in CPX) for (const k in (CPX[cc].CALC || {})) { calcTot++; if (!Array.isArray(CPX[cc].CALC[k])) calcBad++; }
if (calcBad) failures.push(`CALC non-array values after init: ${calcBad}/${calcTot}`);

/* Browser-reported Knee scenarios. */
const kneeOA = runScenario('Knee pain',
  ['si_medial', 'on_gradual', 'ch_walking', 'ch_morning_stiff', 'ch_better_rest', 'as_overweight', 'ex_crepitus', 'ex_medial_tender', 'ex_rom_reduced']);
rows.push(['cq160 Knee pain (browser OA)', kneeOA.err ? 'THREW: ' + kneeOA.err.message : (shown(kneeOA, 'Knee osteoarthritis') ? 'OA suggested' : 'OA MISSING'), kneeOA.hcount]);
if (kneeOA.err) failures.push('Knee OA tap threw: ' + kneeOA.err.message);
if (!shown(kneeOA, 'Knee osteoarthritis')) failures.push('Knee OA scenario: Knee osteoarthritis not suggested');
if (!/^[2-9] of 6/.test(kneeOA.hcount)) failures.push('History counter frozen/wrong after OA taps: "' + kneeOA.hcount + '"');

const kneeSeptic = runScenario('Knee pain',
  ['as_hot_red', 'as_fever', 'as_swelling_fast', 'ex_hot_red', 'vi_fever', 'ex_effusion', 'on_sudden']);
rows.push(['cq160 Knee pain (browser septic)', kneeSeptic.err ? 'THREW: ' + kneeSeptic.err.message : (shown(kneeSeptic, 'Septic arthritis') ? 'Septic arthritis shown' : 'Septic MISSING'), kneeSeptic.hcount]);
if (kneeSeptic.err) failures.push('Knee septic tap threw: ' + kneeSeptic.err.message);
if (!shown(kneeSeptic, 'Septic arthritis')) failures.push('Knee hot/red/febrile scenario: Septic arthritis not shown');

/* Typical scenario + every critical diagnosis, all 14 complaints. */
let critTot = 0, critShown = 0;
for (const cc of NEW) {
  const C = CPX[cc];
  const rank = { 'very common': 0, common: 1, 'less common': 2, uncommon: 3, rare: 4 };
  const typical = [...C.DX].sort((a, b) =>
    (rank[a.commonness] ?? 9) - (rank[b.commonness] ?? 9) ||
    b.for.reduce((s, e) => s + e.w, 0) - a.for.reduce((s, e) => s + e.w, 0))[0];
  const [ta, ts] = demoFor(cc, typical);
  const r = runScenario(cc, typicalIds(C, typical, 9), ta, ts);
  const ok = !r.err && shown(r, typical.name);
  rows.push([`${C.P} ${cc} (typical: ${typical.name})`, r.err ? 'THREW: ' + r.err.message : (ok ? 'suggested' : 'MISSING'), r.hcount]);
  if (r.err) failures.push(`${cc} typical tap threw: ${r.err.message}`);
  else if (!ok) failures.push(`${cc} typical scenario: ${typical.name} not suggested`);
  if (!r.suggested.includes('dxr')) failures.push(`${cc} typical scenario: suggested list empty`);

  for (const dx of C.DX.filter(d => d.critical)) {
    critTot++;
    const [age, sex] = demoFor(cc, dx);
    const ids = typicalIds(C, dx, 10);
    const rr = runScenario(cc, ids, age, sex);
    if (!rr.err && shown(rr, dx.name)) critShown++;
    else failures.push(`${cc} critical ${dx.name}: ${rr.err ? 'tap threw: ' + rr.err.message : 'not in Suggested/Do not miss'} (tapped ${ids.join(',')})`);
  }
}

/* Draft bar: a parked draft must not banner over a new case form. */
tray = [{ t: 1, draft: { cc: 'Chest pain' } }];
ctx.draft = { cc: '', qa: {} }; ctx.tab = 'add';
const inForm = vm.runInContext('draftParked()', ctx);
ctx.tab = 'today';
const outside = vm.runInContext('draftParked()', ctx);
rows.push(['Draft bar in new-case form', inForm ? 'SHOWN (bug)' : 'hidden', '']);
rows.push(['Draft bar outside form', outside ? 'shown' : 'MISSING', '']);
if (inForm) failures.push('Draft—Kept bar shows inside the new-case form');
if (!outside) failures.push('Parked draft notice lost outside the form');

for (const r of rows) console.log(r.join(' | '));
console.log({ complaints: NEW.length, critical: critTot, criticalShown: critShown, calcEntries: calcTot, calcNonArray: calcBad });
if (failures.length) {
  console.error('UI DDx TEST FAILED (' + failures.length + '):');
  failures.forEach(f => console.error(' -', f));
  process.exit(1);
}
console.log('ui-ddx-new-complaints OK');
