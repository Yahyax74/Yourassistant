#!/usr/bin/env node
/* 3.11.4: sex-specific diagnosis filter, removable DDx picks,
 * plan-note separation, segmented selected state. Drives shipped
 * cpTap/cpRank/cpDdxRender/cpDdxPick/plDxPlan/plRowHTML. */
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
const w3 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'sexfilter.js'), 'utf8'), { window: w3 });
const w4 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'planlink.js'), 'utf8'), { window: w4 });
const w5 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8'), { window: w5 });

const els = {};
function el(id) { return els[id] || (els[id] = { innerHTML: '', textContent: '', firstChild: null }); }
let tray = [];
const ctx = {
  console, window: Object.assign({}, w, w2, w3, w4), IDTEXT: {}, LIB: [], toast: () => {},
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
ctx.window.window = ctx.window; ctx.SEXF = w3.SEXF; ctx.PLANLINK = w4.PLANLINK; ctx.plParts = w5.plParts; ctx.plPartParent = w5.plPartParent;
vm.createContext(ctx);

let code = fs.readFileSync(path.join(root, 'cpx.js'), 'utf8') + '\n'; /* 3.13.27: CPX split out of index.html into cpx.js */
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
  'sexOfName','dxSex','dxVar','dxVariants','dxDisplay','dxByPick','dxPickSex','dxSexOut','dxSexOutName','cpSexApply','cpArmAbsent', 'cpAgeGate', 'cpGateX', 'cpGateHid', 'cpAgeHid', 'cpPres', 'cpAbs', 'cpIs', 'cpEval',
  'cpRfIds', 'cpFlags', 'cpSection', 'cpPeers', 'cpNormalOf', 'cpTap', 'cpLibByName', 'dxKey', 'cpReadBtn',
  'calcById', 'cpCalcList', 'cpCalcBtn', 'rxWarnFor', 'rxJustFor', 'cpRxKey','rxRelFor','rxRelatedTitles','rxRelFor','rxRelatedTitles', 'cpRxBtn', 'cpCeil', 'cpPrep',
  'cpEffW', 'cpScoreAll', 'cpRank', 'cpNextQ', 'cpDissUnlikely', 'cpStern', 'cpDxAgeEx', 'cpDxRow',
  'cpDdxRender', 'cpRefresh', 'gstats', 'updG', 'draftParked'])
  code += extractFn(f) + '\n';
code += 'var cpSig={};'
  + 'function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}'
  + 'function lsq(s){return String(s||"").toLowerCase().trim()}\n';
for (const f of ['plSexCC','cpDdxPick','plInfo','plMode','plDxPlan','plStripSrc','plCondNote','altNoteHTML','plRowHTML'])
  code += extractFn(f) + '\n';
code += 'var GUIDE={},FLOW={},RXNITP=/nitrate/i;function RXPDE(){return false}function resBtnHTML(){return ""}'
  + 'function flowHTML(){return ""}function altGroupsFor(){return []}function libMatches(){return []}'
  + 'function libBtns(){}function plSmartOn(){return true}function renderPlan(){}function cpStripOne(){}function cpStrips(){}'
  + 'var _plDxSig=null;\n';
vm.runInContext(code, ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8'), ctx);
const CPX = vm.runInContext('CPX', ctx);

/* ---- 3.11.4: sex filter + removable picks + plan note + segmented state ---- */
let n = 0, f = 0;
function ok(c, msg) { n++; if (!c) { f++; console.error('FAIL', msg); } }
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
ok(html.includes('?v=3.13.27') && html.includes('APPV="3.13.27"'), 'version 3.13.27');
ok(html.includes('sexfilter.js?v=3.13.27') && sw.includes('yourlog-3.13.27') && sw.includes('sexfilter.js?v=3.13.27'), 'sexfilter fingerprinted + in sw');
ok(html.includes('{v:"3.11.4"') && html.includes('{v:"3.11.3"'), "what's-new 3.11.4 above 3.11.3");

function scenario(cc, sex, ids, ddx) {
  ctx.draft = { cc, age: '35', sex, qa: {}, chk: [], cu: {}, v: {}, ddx: ddx || ['', '', ''], nz: {}, plan: [], pcs: {} };
  els['#cpddx'] = { innerHTML: '', textContent: '' };
  els['#hcount'] = { innerHTML: '', textContent: '' };
  els['#rcount'] = { innerHTML: '', textContent: '' };
  vm.runInContext('CPC="";cpIs(draft);cpSig={}', ctx);
  for (const id of ids || []) vm.runInContext('cpTap(' + JSON.stringify(id) + ')', ctx);
  vm.runInContext('cpSig={};cpDdxRender()', ctx);
  return { draft: ctx.draft, html: els['#cpddx'].innerHTML,
    rank: vm.runInContext('cpRank(draft)', ctx),
    all: vm.runInContext('cpScoreAll(draft)', ctx) };
}
const names = list => list.map(x => x.d.name);

/* Screenshot reproduction, explicit male, sudden upper abdominal pain.
   Before 3.11.4: ovarian cyst was #1 Most likely, ectopic in DO NOT MISS. */
let r = scenario('Abdominal pain', 'M', ['on_sudden', 'si_epi', 'sv_sev', 'as_syncope', 'vi_hypot', 'in_pale']);
ok(!names(r.rank.top).some(x => /ovarian|ectopic/i.test(x)), 'male: no ovarian/ectopic in Most likely: ' + names(r.rank.top));
ok(!names(r.rank.cant).some(x => /ovarian|ectopic/i.test(x)), 'male: no ovarian/ectopic in DO NOT MISS: ' + names(r.rank.cant));
ok(!names(r.all).some(x => /ovarian cyst|ectopic pregnancy|fibroids/i.test(x)), 'male: none scored at all');
ok(!/Ectopic pregnancy|ovarian cyst/i.test(r.html), 'male: absent from rendered DDx incl. own picks');
ok(r.html.includes('Testicular torsion') && !r.html.includes('Torsion (ovary, testis) / PID'), 'male: torsion shown as Testicular torsion only');
let nq = vm.runInContext('cpNextQ(draft, cpRank(draft), {})', ctx);
ok(!nq || !/pregnan|period|vagina|ovary/i.test(nq.label), 'male: Hmm? does not ask female finding: ' + (nq && nq.label));

/* Blank sex hides nothing critical. */
r = scenario('Abdominal pain', '', ['on_sudden', 'si_epi', 'sv_sev', 'as_syncope', 'vi_hypot', 'in_pale']);
ok(names(r.rank.top).includes('Ruptured / haemorrhagic ovarian cyst'), 'blank sex: ovarian cyst still Most likely');
ok(names(r.rank.cant).includes('Ectopic pregnancy'), 'blank sex: ectopic still DO NOT MISS');

/* Female opposite: no male-only diagnoses. */
r = scenario('Dysuria', 'F', []);
ok(!names(r.all).some(x => /prostatitis|epididym|testic/i.test(x)), 'female dysuria: no prostatitis/epididymal dx scored');
ok(r.html.includes('Bladder cancer') && !r.html.includes('Bladder or prostate cancer') && !r.html.includes('Prostate cancer'), 'female dysuria: bladder cancer only, no mixed name');
ok(!/Acute prostatitis|Epididymo-orchitis/.test(r.html), 'female dysuria: absent from rendered DDx/picks');
r = scenario('Waterworks problems', 'F', []);
ok(!names(r.all).some(x => /prostate|prostatic/i.test(x)), 'female waterworks: no prostate dx');
ok(names(r.all).includes('Womb prolapse'), 'female waterworks: womb prolapse kept');
r = scenario('Waterworks problems', 'M', []);
ok(!names(r.all).includes('Womb prolapse') && names(r.all).some(x => /prostate/i.test(x)), 'male waterworks: no womb prolapse, prostate kept');

/* Classification inventory counts (174 structures, counted once). */
let seen = {}, tot = 0, cF = 0, cM = 0;
for (const cc in CPX) { const C = CPX[cc]; if (seen[C.P]) continue; seen[C.P] = 1;
  vm.runInContext('cpIs({cc:' + JSON.stringify(cc) + '})', ctx);
  for (const d of C.DX) { tot++; const sx = vm.runInContext('dxSex(CP2,' + JSON.stringify({ id: d.id, name: d.name, gate: d.gate || null }) + ')', ctx);
    if (sx === 'f') cF++; else if (sx === 'm') cM++; } }
/* Audit 3.12 (data lane): positions 3,352 -> 3,344, female-classified 229 -> 228
 * after merging 8 duplicate dx names; the one female-classified removal is
 * Eclampsia (dx_eclampsia_r23, Seizure) merged into dx_eclamp. */
ok(tot === 3344 && cF === 228 && cM === 53, `classified positions F=${cF} M=${cM} of ${tot} (want 228/53/3344)`);
ok(Object.keys(w3.SEXF.F).length === 163 && Object.keys(w3.SEXF.M).length === 40, 'unique names 163F/40M');
ok(w3.SEXF.MIXED.includes('Torsion (ovary, testis) / PID') && w3.SEXF.MIXED.includes('Bladder or prostate cancer'), 'mixed names documented keep-shared');
/* Shared critical inside sex-specific complaint stays shared. */
r = scenario('Postpartum fever', 'M', []);
ok(names(r.all).includes('Pulmonary embolism'), 'shared PE not hidden by postpartum context');
ok(!names(r.all).includes('Endometritis'), 'female-only endometritis hidden for male');

/* Items / red flags / plan rows gated; partner+family items kept. */
r = scenario('Pelvic pain', 'M', []);
ok(vm.runInContext('cpAgeHid(draft,"pr_missed")', ctx) === true, 'male pelvic pain: missed-period item hidden');
r = scenario('Dysuria', 'F', []);
const prostItem = CPX['Dysuria'].E.concat(CPX['Dysuria'].H).find(x => /prostate/i.test(x.label) && !/bladder or prostate/i.test(x.label));
ok(!prostItem || vm.runInContext('cpAgeHid(draft,' + JSON.stringify(prostItem.id) + ')', ctx) === true, 'female dysuria: prostate item hidden');
ok(html.includes('data-cpdxrm') && html.includes('cpDdxPick(d.cpdxrm)'), 'picked-chip remove handler wired');

/* Complaint choice guard. */
ok(vm.runInContext('plSexCC("M","Pregnancy emergency")', ctx) !== '', 'male cannot choose Pregnancy emergency');
ok(vm.runInContext('plSexCC("M","Missed periods")', ctx) !== '', 'male cannot choose Missed periods');
ok(vm.runInContext('plSexCC("F","Scrotal pain")', ctx) !== '', 'female cannot choose Scrotal pain');
ok(vm.runInContext('plSexCC("F","High PSA result")', ctx) !== '', 'female cannot choose High PSA result');
ok(vm.runInContext('plSexCC("M","Pelvic pain")', ctx) === '' && vm.runInContext('plSexCC("","Pregnancy emergency")', ctx) === '', 'shared complaint + blank sex allowed');

/* Sex changed after choosing: kept, warned, removable; no plan additions. */
r = scenario('Abdominal pain', 'M', ['on_sudden'], ['Ectopic pregnancy', 'Appendicitis', '']);
ok(r.html.includes('data-cpdxrm="Ectopic pregnancy"'), 'incompatible pick stays as removable chip');
ok(/does not fit the sex entered \(male\)/.test(r.html), 'incompatible pick warned clearly');
ok(r.html.includes('dxbad'), 'incompatible pick marked');
let badge = vm.runInContext('plDxPlan(plInfo()).badge', ctx);
ok(!Object.values(badge).includes('Ectopic pregnancy'), 'no plan additions from incompatible pick');

/* Use these 3 -> remove middle from summary -> renumber, plan kept. */
r = scenario('Abdominal pain', 'M', ['on_sudden', 'si_epi', 'sv_sev', 'as_syncope', 'vi_hypot', 'in_pale']);
const top3 = names(r.rank.top);
vm.runInContext('cpDdxPick("",' + JSON.stringify(top3) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(top3), 'Use these 3 sets picks: ' + ctx.draft.ddx);
ctx.draft.plan = ['Sit up'];
vm.runInContext('cpSig={};cpDdxRender()', ctx);
let h = els['#cpddx'].innerHTML;
ok(h.includes('data-cpdxrm="' + top3[1] + '"') && h.includes('✓ 2 · ' + top3[1]), 'summary chip 2 is a remove button');
vm.runInContext('cpDdxPick(' + JSON.stringify(top3[1]) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([top3[0], top3[2], '']), 'removal compacts + renumbers: ' + ctx.draft.ddx);
ok(JSON.stringify(ctx.draft.plan) === JSON.stringify(['Sit up']), 'picked plan item survives dx removal');
vm.runInContext('cpSig={};cpDdxRender()', ctx);
h = els['#cpddx'].innerHTML;
ok(h.includes('✓ 1 · ' + top3[0]) && h.includes('✓ 2 · ' + top3[2]) && !h.includes('✓ 3 ·'), 'summary renumbered 1/2');
ok(h.includes('data-cpdx=') && h.includes('2 · ' + top3[2]), 'original pick chip visible selected with new number');
badge = vm.runInContext('plDxPlan(plInfo()).badge', ctx);
ok(!Object.values(badge).includes(top3[1]), 'plan additions drop removed dx badge');

/* Plan note separation: ABCDE heading. */
r = scenario('Shortness of breath', 'M', []);
const abcde = CPX['Shortness of breath'].PL.find(p => p.l === 'ABCDE, sit up, monitor');
ok(!!abcde, 'ABCDE plan row exists');
const rowHtml = vm.runInContext('plRowHTML(' + JSON.stringify(abcde) + ',{},false,/x/,null)', ctx);
ok(rowHtml.includes('ABCDE, sit up, monitor <small class="pn">Treat and assess together'),
  'label and note separated by space + note element: ' + rowHtml.slice(0, 220));
ok(!rowHtml.includes('monitorTreat'), 'no monitorTreat concatenation');
ok(/\.plgrp \.plgh \.pn[^{]*\{display:block/.test(html), 'compound heading note is its own block line');
ok(/\.ppar \.pn/.test(html), 'parent-row note separated too');
/* Every compound heading construction separates label/note in markup. */
ok(!/\+_note\+'<\/div>'/.test(html) && !/\+note\+'<\/span>/.test(html), 'no label+note concatenation left in plan rows');

/* Segmented selected state: filled deep violet, white, check; contrast. */
function lum(hex) { const c = [0, 2, 4].map(i => parseInt(hex.slice(1 + i, 3 + i), 16) / 255)
  .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function cr(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
ok(cr('#FFFFFF', '#5B4BE0') >= 4.5, 'white on selected violet contrast ' + cr('#FFFFFF', '#5B4BE0').toFixed(2));
ok(cr('#FFFFFF', '#0E6E8C') >= 4.5, 'white on Smart teal contrast ' + cr('#FFFFFF', '#0E6E8C').toFixed(2));
ok(cr('#5C5870', '#ECE9FA') >= 4.5, 'muted unselected light contrast ' + cr('#5C5870', '#ECE9FA').toFixed(2));
const cssTail = html.slice(html.lastIndexOf('3.11.4: plan note separation'));
ok(/\.seg button\.on\{background:#5B4BE0!important;color:#fff!important/.test(cssTail), 'seg selected filled violet white (both themes)');
ok(/\.seg button\.on::before\{content:"\\2713 "\}/.test(cssTail), 'seg selected check mark');
ok(/\.seg button\{color:var\(--muted\)!important\}/.test(cssTail), 'seg unselected muted');
ok(/\.plmb\.on\{background:#0E6E8C!important;color:#fff!important/.test(cssTail) && /\.plmb\.on::before/.test(cssTail), 'Smart/Old selected filled + check');
ok(/button\[data-lang\]\[aria-pressed="true"\]\{background:#5B4BE0!important/.test(cssTail), 'language selected filled');
ok(/\.chip\.on\{background:#5B4BE0!important;color:#fff!important/.test(html) && /\.chip\.neg\{border-color:var\(--neg\)!important\}/.test(cssTail), 'finding chips: positive filled, negated bordered');
ok(html.includes('seg("sex",["M","F"]') && html.includes('seg("au"') && html.includes('seg("setting"') &&
   html.includes('aria-pressed=') , 'sex/age-unit/setting use seg with aria-pressed');

console.log(`sexfilter-3.11.4: ${n - f}/${n} passed`);
if (f) process.exit(1);
