#!/usr/bin/env node
/* 3.11.8: alt choices inside plan notes must reach the summary, and every
 * tree package (pt parent) renders as numbered selectable steps.
 * The screenshot case: Abdominal pain, "IV antibiotics for sepsis" (1 of 6
 * then; 9 steps now), piperacillin-tazobactam tapped inside the note, but
 * the Summary did not count the antibiotic as given. Root cause: the tap
 * lived only in draft.alt under the sequence parent's label, and no
 * summary path ever rendered an alt stored under a parent whose label
 * never enters draft.plan. The fix: choosing an option also chooses its
 * precise step, the step displays the drug (with IV), a legacy draft is
 * healed on render, and an orphan net prints any still-unrepresented
 * choice as its own summary line. The sepsis package is now a tree of
 * 9 numbered steps, not a paragraph.
 * Run: node test/plan-alt-summary-3.11.8.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m, d) { checks++; if (!c) { fails++; console.log('FAIL', m, d ? '[' + String(d).slice(0, 220) + ']' : ''); } }

/* ---- version stamps agree ---- */
const appv = (html.match(/var APPV="([^"]+)"/) || [])[1];
const swv = (fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/yourlog-([0-9.]+)/) || [])[1];
ok(appv === '3.13.10' && swv === appv, 'APPV/sw version 3.13.10', appv + '/' + swv);

/* ---- extractors (same pattern as test/case-render-3.11.3.js) ---- */
function extractFn(name) {
  const i = html.indexOf('function ' + name + '(');
  if (i < 0) return null;
  let depth = 0; const j = html.indexOf('{', i);
  for (let k = j; k < html.length; k++) {
    if (html[k] === '{') depth++;
    else if (html[k] === '}' && --depth === 0) return html.slice(i, k + 1);
  } return null;
}
function extractBalanced(marker, open) {
  const i = html.indexOf(marker);
  if (i < 0) return null;
  const j = html.indexOf(open, i);
  if (j < 0) return null;
  let d = 0, s = null, e = false;
  for (let k = j; k < html.length; k++) {
    const c = html[k];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '{' || c === '[') d++;
    else if (c === '}' || c === ']') { if (--d === 0) return html.slice(j, k + 1); }
  } return null;
}

/* ---- vm context: real data + real shipped helpers + real app fns ---- */
const ctx = { console };
ctx.window = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext("var __lang='en'; function uiLang(){return __lang} function cpSexApply(){}"
  + " var CP2=null,CPC='',CPI={},CPH={},CPE={},CPG=[],CPALL={};"
  + " var draft={cc:'Abdominal pain',plan:[],pcs:{},alt:{},pdone:[],tasks:[],ddx:['','',''],pmode:'smart',v:{},sex:''};"
  + " var plMore={},plSearchOpen=false,plSearchQ='',_plDxSig=null,_plDxT=null,secOpen={plan:true},cpSig={};"
  + " var document={querySelectorAll:function(){return []},createElement:function(){return {className:'',textContent:''}}};"
  + " function renderPlan(){} function updSum(){} function queueDraft(){} window.ALTMAP=[];",
  ctx);
ctx.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
ctx.today = () => '2026-12-11';
ctx.cpRank = () => ({ top: [], cant: [] });
ctx.RXPDE = () => false; ctx.RXNITP = /$^/; ctx.plCondNote = () => '';
ctx.FLOW = {}; ctx.flowHTML = () => '';
ctx.resBtnHTML = l => '<button type="button" data-plres="' + l + '">R</button>';
ctx.cpGateX = () => false; ctx.plExcl = () => false;
ctx.plNitApply = function () {}; ctx.plWhenApply = function () {};
ctx.cpHidRender = function () {}; ctx.plRollup = function () {}; ctx.plDoneRender = function () {};
ctx.cpRefresh = function () {}; ctx.libBtns = function () {}; ctx.toast = function () {};
ctx.setTimeout = fn => 1; ctx.clearTimeout = function () {};
ctx.PLAN = [['Labs', ['CBC']]]; ctx.GUIDE = {};
/* 3.13.10: CPX moved from index.html to cpx.js (size split). */
vm.runInContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8'), ctx, { filename: 'cpx.js' });
ok(!!ctx.CPX, 'loaded real CPX data from cpx.js');
vm.runInContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), ctx, { filename: 'cpx2.js' });
vm.runInContext('if(window.CPX2)for(var _k in window.CPX2)CPX[_k]=window.CPX2[_k];', ctx);
const plaliasSrc = extractBalanced('var PLALIAS=', '{');
ok(!!plaliasSrc, 'extracted real PLALIAS');
vm.runInContext('var PLALIAS=' + plaliasSrc + ';', ctx);
const altSrc = extractBalanced('window.ALTMAP=window.ALTMAP.concat([', '[');
ok(!!altSrc, 'extracted real ALTMAP');
vm.runInContext('window.ALTMAP=window.ALTMAP.concat(' + altSrc + ');', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'planlink.js'), 'utf8'), ctx, { filename: 'planlink.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8'), ctx, { filename: 'planchoice.js' });
const FN = ['sec', 'othBtn', 'orow', 'flatPlan', 'plInfo', 'plMode', 'plModeBtns', 'plTitle',
  'plStripEmptyGroups', 'plSearchMatch', 'plSearchHTML', 'plSetMode', 'plToggleMore', 'plToggleOther', 'plMoreBtn', 'plOtherBtn',
  'plDxPlan', 'plDxAdds', 'plSmartOn', 'plDxChanged', 'plRowHTML', 'cpPlanHTML', 'planHTML', 'cpNumHTML', 'plAlias', 'cpBlkVis',
  'cpSet', 'cpIs', 'altGroupsFor', 'altNoteHTML', 'plPtCount', 'plAltPlanTarget', 'plAltHeal', 'plAltClearForRemoved',
  'plAltOrphanLines', 'plHasStepAlt', 'plStepAltHTML', 'plAltDisplay', 'altToggle', 'flowNote'];
for (const n of FN) {
  const f = extractFn(n);
  ok(!!f, 'extracted real ' + n);
  if (f) vm.runInContext(f, ctx);
}
const ALL = ctx.CPX;
const ALTMAP = ctx.window.ALTMAP;
/* Merge 3.12: ALTMAP 11 (3.11.8) + 22 data-lane entries - 1 dropped
   duplicate = 32. */
ok(Array.isArray(ALTMAP) && ALTMAP.length === 32, 'ALTMAP has 32 entries', ALTMAP && ALTMAP.length);
/* Merge 3.12: build the 73 CCSPLIT sides exactly as the app does, so
   ALTMAP entries naming a side (e.g. 'Breast lump') resolve. */
const baseCCs = new Set(Object.keys(ALL)); /* base complaints only; captured before the sides are built */
const ccSplitSrc = extractBalanced('var CCSPLIT=', '{');
ok(!!ccSplitSrc, 'extracted real CCSPLIT');
const CCSPLIT = JSON.parse(ccSplitSrc);
for (const [old, sides] of Object.entries(CCSPLIT)) {
  const src = ALL[old];
  if (!src) continue;
  for (const sp of sides) if (!ALL[sp[0]]) ALL[sp[0]] = Object.assign({}, src);
}
ok(Object.keys(ALL).length === 247, '247 complaints in data (174 + 73 split sides)', Object.keys(ALL).length);

function setCase(cc, plan, alt, ddx, pmode) {
  ctx.draft = { cc, plan: (plan || []).slice(), pcs: {}, alt: Object.assign({}, alt || {}), pdone: [], tasks: [], ddx: (ddx || ['', '', '']).slice(), pmode: pmode || 'smart', v: {}, sex: '' };
  ctx.CP2 = ALL[cc];
  ctx.plMore = {}; ctx.plSearchOpen = false; ctx.plSearchQ = '';
}
function dupCpl(h) {
  const seen = {}, dups = [];
  for (const m of h.matchAll(/data-cpl="([^"]+)"/g)) { if (seen[m[1]]) dups.push(m[1]); seen[m[1]] = 1; }
  return dups;
}
function count(h, s) { return h.split(s).length - 1; }

/* ---- 1. the screenshot case, function level ---- */
setCase('Abdominal pain', ['Chest X-ray', 'Urinalysis'], { 'IV antibiotics for sepsis||0': 'piperacillin-tazobactam' });
ok(ctx.plAltOrphanLines(ctx.draft).join('') === 'IV antibiotics for sepsis (piperacillin-tazobactam)',
   'orphan net catches the screenshot case before heal', ctx.plAltOrphanLines(ctx.draft));
ok(ctx.plAltPlanTarget(ctx.draft, 'IV antibiotics for sepsis', 'piperacillin-tazobactam') === 'Antibiotics within 60 minutes',
   'alt maps to its precise step, not the parent label');
ctx.plAltHeal(ctx.draft);
ok(ctx.draft.plan.indexOf('Antibiotics within 60 minutes') > -1, 'heal adds the antibiotic step to the plan', ctx.draft.plan);
ok(ctx.plAltOrphanLines(ctx.draft).length === 0, 'no orphan line once the step is in the plan');
ok(ctx.plAltDisplay(ctx.draft, 'Antibiotics within 60 minutes') === 'Antibiotics within 60 minutes (piperacillin-tazobactam IV)',
   'summary names the exact drug and its route', ctx.plAltDisplay(ctx.draft, 'Antibiotics within 60 minutes'));
ok(ctx.plAltDisplay(ctx.draft, 'Lactate') === 'Lactate', 'sibling step shows no drug');

/* ---- 2. tapping a chip (altToggle) chooses the step; clearing keeps it ---- */
setCase('Abdominal pain', ['Chest X-ray', 'Urinalysis'], {});
function fakeAltEl(key, ai, av) {
  return { getAttribute: function (k) { if (k === 'data-alt') return key; if (k === 'data-ai') return String(ai); if (k === 'data-av') return av; return null; } };
}
ctx.altToggle(fakeAltEl('IV antibiotics for sepsis||0', 1, 'piperacillin-tazobactam'));
ok(ctx.draft.alt['IV antibiotics for sepsis||0'] === 'piperacillin-tazobactam', 'tap stores the alt choice');
ok(ctx.draft.plan.indexOf('Antibiotics within 60 minutes') > -1, 'tap also selects the antibiotic step', ctx.draft.plan);
ok(ctx.draft.pcs['Antibiotics within 60 minutes'] === 'Treat', 'step filed under its group');
ok(ctx.plAltDisplay(ctx.draft, 'Antibiotics within 60 minutes').indexOf('piperacillin-tazobactam IV') > -1, 'summary after tap names the drug IV');
ctx.altToggle(fakeAltEl('IV antibiotics for sepsis||0', 1, 'piperacillin-tazobactam'));
ok(!ctx.draft.alt['IV antibiotics for sepsis||0'], 'second tap clears the alt choice');
ok(ctx.draft.plan.indexOf('Antibiotics within 60 minutes') > -1, 'clearing the alt never deletes the step');

/* ---- 3. removing the step clears its drug spec; removing another step does not ---- */
setCase('Abdominal pain', ['Antibiotics within 60 minutes', 'Lactate'], { 'IV antibiotics for sepsis||0': 'piperacillin-tazobactam' });
ctx.plAltClearForRemoved(ctx.draft, 'Lactate');
ok(ctx.draft.alt['IV antibiotics for sepsis||0'] === 'piperacillin-tazobactam', 'removing Lactate keeps the drug spec');
ctx.plAltClearForRemoved(ctx.draft, 'Antibiotics within 60 minutes');
ok(!ctx.draft.alt['IV antibiotics for sepsis||0'], 'removing the antibiotic step clears its drug spec');

/* ---- 4. every ALTMAP entry resolves to a real row/part, in every class ---- */
for (const e of ALTMAP) {
  const rows = ALL[e.cc].PL;
  const row = rows.find(p => p.l === e.label);
  ok(!!row, 'ALTMAP label is a plan row: ' + e.cc + ' / ' + e.label);
  for (const g of (e.groups || [])) for (const choice of g) {
    const t = ctx.plAltPlanTarget({ cc: e.cc, plan: [] }, e.label, choice);
    ok(!!t, 'target for ' + e.cc + ' / ' + e.label + ' / ' + choice, t);
    const isRow = rows.some(p => p.l === t);
    let isPart = false;
    if (!isRow) rows.forEach(p => { const ps = ctx.plParts(p.l) || []; if (ps.indexOf(t) > -1) isPart = true; });
    ok(isRow || isPart, 'target is a real row or part: ' + t);
    /* the option text really appears in the label note (or its step note) */
    const note = ((row && row.n) || '').toLowerCase();
    let found = note.indexOf(choice.toLowerCase()) > -1;
    if (!found && e.step) {
      const kid = rows.find(p => p.par === row.id && p.l === e.step);
      if (kid && ((kid.n || '').toLowerCase().indexOf(choice.toLowerCase()) > -1)) found = true;
    }
    ok(found, 'option appears in the note: ' + e.label + ' / ' + choice);
  }
}
/* standalone alt with no selection reaches the orphan net, then clears on selection */
setCase('Chest pain', [], { 'Second antiplatelet + LMWH (NSTEMI)||0': 'enoxaparin' });
ok(ctx.plAltOrphanLines(ctx.draft).indexOf('Second antiplatelet + LMWH (NSTEMI) (enoxaparin)') > -1,
   'standalone alt without selection is orphaned to the summary');
ctx.draft.plan.push('Second antiplatelet + LMWH (NSTEMI)');
ok(ctx.plAltOrphanLines(ctx.draft).length === 0, 'orphan clears once the row is selected');
ok(ctx.plAltDisplay(ctx.draft, 'Second antiplatelet + LMWH (NSTEMI)').indexOf('enoxaparin') > -1, 'row summary carries the chosen drug');
/* Cough: the newly covered "choose one" note. Merge 3.12: the data lane
   renamed the row 'Antibiotics for pneumonia' to the exact regimen below;
   the alt key, the healed plan entry and the display all use the new label. */
setCase('Cough', [], { 'Amoxicillin + macrolide or doxycycline for pneumonia||0': 'doxycycline' });
ok(ctx.plAltOrphanLines(ctx.draft).indexOf('Amoxicillin + macrolide or doxycycline for pneumonia (doxycycline)') > -1, 'Cough alt orphaned before heal');
ctx.plAltHeal(ctx.draft);
/* Merge 3.12: the renamed row parses into parts, so the heal target is
   the exact doxycycline part, not the whole row label (the old label
   parsed as one piece, so the old test expected the whole label). */
ok(ctx.draft.plan.indexOf('Doxycycline for pneumonia') > -1, 'heal selects the Cough antibiotic row (exact doxycycline part)', ctx.draft.plan);
ok(ctx.plAltDisplay(ctx.draft, 'Amoxicillin + macrolide or doxycycline for pneumonia').indexOf('doxycycline') > -1, 'Cough summary names doxycycline');
/* Merge 3.12: a pre-3.12 Cough draft stored its alt under the old row
   label. The alias must migrate the alt key too, or the drug silently
   vanishes from the summary (heal/orphan/display all look the entry up
   by its new label). */
setCase('Cough', [], { 'Antibiotics for pneumonia||0': 'doxycycline' });
ok(ctx.plAlias(ctx.draft) === true, 'legacy Cough alt key migrates through the alias');
ok(ctx.draft.alt['Amoxicillin + macrolide or doxycycline for pneumonia||0'] === 'doxycycline', 'migrated key keeps the drug', JSON.stringify(ctx.draft.alt));
ok(!('Antibiotics for pneumonia||0' in ctx.draft.alt), 'old alt key gone after migration');
ctx.plAltHeal(ctx.draft);
ok(ctx.draft.plan.indexOf('Doxycycline for pneumonia') > -1, 'migrated alt heals into the renamed row (exact doxycycline part)', ctx.draft.plan);
ok(ctx.plAltDisplay(ctx.draft, 'Amoxicillin + macrolide or doxycycline for pneumonia').indexOf('doxycycline') > -1, 'migrated alt still names doxycycline');
/* Merge 3.12: a pre-3.12 Chest pain draft stored its alt under the combined
   'Second antiplatelet + LMWH (NSTEMI)' note, split into two rows in 3.12
   with no 1:1 alias possible. The orphan net must still print the drug. */
setCase('Chest pain', [], { 'Second antiplatelet + LMWH (NSTEMI)||0': 'enoxaparin' });
ok(ctx.plAltOrphanLines(ctx.draft).indexOf('Second antiplatelet + LMWH (NSTEMI) (enoxaparin)') > -1, 'split-note legacy alt still prints its drug', ctx.plAltOrphanLines(ctx.draft));

/* ---- 5. counters, worded so the meaning is plain ---- */
ok(ctx.plPtCount('sequence', 1, 9) === '1 of 9 selected', 'counter en partial', ctx.plPtCount('sequence', 1, 9));
ok(ctx.plPtCount('sequence', 9, 9) === 'All 9 selected', 'counter en complete');
ok(ctx.plPtCount('sequence', 0, 9) === '', 'counter zero empty');
ok(ctx.plPtCount('choice', 1, 5) === '', 'choice parents keep the chosen name, no counter');
vm.runInContext("__lang='ar'", ctx);
ok(ctx.plPtCount('sequence', 1, 9) === '1 من 9 مختارة', 'counter ar partial', ctx.plPtCount('sequence', 1, 9));
ok(ctx.plPtCount('sequence', 9, 9) === 'كلها مختارة (9 من 9)', 'counter ar complete');
vm.runInContext("__lang='en'", ctx);

/* ---- 6. the sepsis tree, rendered by the real cpPlanHTML ---- */
/* Merge 3.12: the first step renders under its full renamed label now
   ('Blood cultures from two sites including any lines' parses as one
   label, not three parts). */
const SEP_STEPS = ['Blood cultures from two sites including any lines', 'Chest X-ray', 'Urinalysis', 'FBC', 'Lactate',
  'Antibiotics within 60 minutes', 'Crystalloid 30 mL/kg',
  'Add IV vancomycin if shocked or MRSA risk', 'Source control', 'Reassess after treatment'];
setCase('Abdominal pain', ['IV antibiotics for sepsis'], {});
let h = ctx.cpPlanHTML();
ok(count(h, 'class="ptnum"') === 9, 'tree shows 9 numbered steps', count(h, 'class="ptnum"'));
for (const s of SEP_STEPS) ok(h.indexOf('data-cpl="' + s + '"') > -1, 'tree step selectable: ' + s);
ok(count(h, 'data-alt="IV antibiotics for sepsis||0"') === 3, 'beta-lactam chips only under the antibiotic step (3)', count(h, 'data-alt="IV antibiotics for sepsis||0"'));
ok(h.indexOf('piperacillin-tazobactam') > -1 && h.indexOf('cefepime') > -1 && h.indexOf('a carbapenem') > -1, 'all three beta-lactam alternatives shown');
ok(h.indexOf('1 of 9 selected') < 0, 'no counter before anything is chosen');
/* Tree exception (3.11.8): a step part may also appear in the core list
   (FBC is in the abdominal-pain core tests and in the sepsis step
   'CBC, electrolytes...'), but never as two standalone rows. Selection
   is shared through the same draft.plan entry, so it cannot be ordered
   twice; the summary shows it once. */
const _td = dupCpl(h);
ok(_td.length === 0 || (_td.length === 1 && _td[0] === 'FBC'),
   'no duplicate selectable parts in the tree render except the shared core FBC: ' + _td);
/* the screenshot scenario through the real renderer: 1 step chosen, drug named */
setCase('Abdominal pain', ['IV antibiotics for sepsis'], { 'IV antibiotics for sepsis||0': 'piperacillin-tazobactam' });
h = ctx.cpPlanHTML();
ok(ctx.draft.plan.indexOf('Antibiotics within 60 minutes') > -1, 'render heals the legacy alt into the step');
ok(h.indexOf('1 of 9 selected') > -1, 'counter reads "1 of 9 selected"', h.match(/1 of 9 selected|[^"]*selected/g) && 'found');
/* The parent label is itself picked here (it anchors the tree), so the
   drug is named once on the parent line, not repeated on the step line. */
ok(ctx.plAltDisplay(ctx.draft, 'IV antibiotics for sepsis').indexOf('piperacillin-tazobactam') > -1,
   'parent line names the drug when the parent is picked', ctx.plAltDisplay(ctx.draft, 'IV antibiotics for sepsis'));
ok(ctx.plAltDisplay(ctx.draft, 'Antibiotics within 60 minutes') === 'Antibiotics within 60 minutes',
   'step line does not repeat the drug', ctx.plAltDisplay(ctx.draft, 'Antibiotics within 60 minutes'));
/* Epistaxis: the step already offers the choice as selectable parts, so no duplicate chips */
setCase('Epistaxis', ['Local control and first aid'], {});
const ek = ctx.CPX['Epistaxis'].PL.find(p => p.l === 'Failed: balloon catheter or Merocel tampon');
ok(ctx.plStepAltHTML(ek) === '', 'Epistaxis step uses its selectable parts, no duplicate chips');
ok(ctx.plHasStepAlt({ l: 'IV antibiotics for sepsis' }) === true, 'plHasStepAlt true for sepsis parent');
ok(ctx.plHasStepAlt({ l: 'Local control and first aid' }) === true, 'plHasStepAlt true for Epistaxis parent');

/* ---- 7. data gates: every tree package, every "choose one" note ---- */
/* Merge 3.12: count distinct packages over the base complaints only; the
   73 split sides share their parent's PL array by reference, so counting
   all 247 would count the 'Hives or swelling' package three times. */
let ptParents = 0, ptKids = 0;
for (const cc of Object.keys(ALL).filter(c => baseCCs.has(c))) {
  const rows = ALL[cc].PL;
  for (const p of rows) {
    if (!p.pt) continue;
    ptParents++;
    const kids = rows.filter(q => q.par === p.id && q.lt !== 'proh');
    ok(kids.length >= 2, 'tree package has >=2 steps: ' + cc + ' / ' + p.l, kids.length);
    ptKids += kids.length;
    const seen = {};
    for (const k of kids) { ok(!seen[k.l], 'no duplicate step label: ' + cc + ' / ' + p.l + ' / ' + k.l); seen[k.l] = 1; }
  }
}
ok(ptParents === 24, '24 tree packages audited', ptParents);
ok(ptKids > 0, 'tree steps counted: ' + ptKids);
for (const cc of ['Abdominal pain', 'Fever', 'Low BP']) {
  const rows = ALL[cc].PL;
  const e = ALTMAP.find(a => a.cc === cc && a.step);
  const par = rows.find(p => p.l === e.label);
  const kids = rows.filter(q => q.par === par.id && q.lt !== 'proh');
  ok(kids.length === 9, cc + ' sepsis package has 9 steps', kids.length);
  ok(kids.some(k => k.l === 'Add IV vancomycin if shocked or MRSA risk'), cc + ' has the vancomycin step');
  ok(kids.some(k => k.l === 'Source control'), cc + ' has the source-control step');
  ok(kids.some(k => k.l === 'Reassess after treatment'), cc + ' has the reassessment step');
}
let uncovered = [];
for (const cc of Object.keys(ALL)) {
  for (const p of ALL[cc].PL) {
    if (p.n && /\bchoose one\b|\bone of\b/i.test(p.n)) {
      /* Merge 3.12: a step is also covered when a parent ALTMAP entry
         names it in `step` (the 3.11.8 design: the sepsis beta-lactam
         choice lives on the parent entry and renders as chips under the
         step; the data lane added "Choose one beta-lactam" to the step
         note, so the step row now trips this check). */
      const byAlt = ALTMAP.some(e => e.cc === cc && (e.label === p.l || e.step === p.l));
      if (!byAlt && p.pt !== 'choice') uncovered.push(cc + ' / ' + p.l);
    }
  }
}
ok(uncovered.length === 0, 'every "choose one / one of" note is covered by ALTMAP or choice children', uncovered.join('; '));
/* Hemoptysis: the backbone is now named in the summary via migration */
setCase('Hemoptysis', ['A macrolide'], {});
ctx.plAlias(ctx.draft);
ok(ctx.draft.plan[0] === 'Amoxicillin with a macrolide', 'old "A macrolide" pick migrates to the named backbone', ctx.draft.plan);
setCase('Hemoptysis', ['Doxycycline'], {});
ctx.plAlias(ctx.draft);
ok(ctx.draft.plan[0] === 'Amoxicillin with doxycycline', 'old "Doxycycline" pick migrates to the named backbone', ctx.draft.plan);
/* new labels must stay whole (never split into ambiguous parts) */
for (const l of ['Add IV vancomycin if shocked or MRSA risk', 'Source control', 'Reassess after treatment',
  'Amoxicillin with a macrolide', 'Amoxicillin with doxycycline', 'Antibiotics for pneumonia'])
  ok(ctx.plParts(l) === null, 'choice.single keeps "' + l + '" whole');

/* ---- 9. adversarial: a hidden package must not leak its new steps ---- */
/* The 3 new sepsis rows are in no planlink hide list. For the 4
   Abdominal-pain diagnoses that hide the sepsis package, they must not
   come back as flat additions badged for that diagnosis. */
const NEW3 = ['Add IV vancomycin if shocked or MRSA risk', 'Source control', 'Reassess after treatment'];
function dxName(cc, id) { const d = (ALL[cc].DX || []).find(q => q.id === id); return d ? d.name : id; }
for (const dxid of ['dx_appy', 'dx_chole', 'dx_renal', 'dx_divert']) {
  setCase('Abdominal pain', [], {}, [dxName('Abdominal pain', dxid), '', '']);
  const r9 = ctx.plDxPlan(ctx.plInfo());
  for (const l of NEW3) ok(!r9.badge[l], 'hidden package does not badge its new step for ' + dxid + ': ' + l, Object.keys(r9.badge).join(', '));
  const h9 = ctx.cpPlanHTML();
  for (const l of NEW3) ok(h9.indexOf('data-cpl="' + l + '"') < 0, 'hidden package does not render its new step for ' + dxid + ': ' + l);
  ok(h9.indexOf('IV antibiotics for sepsis') < 0, 'sepsis parent stays hidden for ' + dxid);
}

/* ---- 10. adversarial: Fever "Lactate" is both a parent-label part and a step ---- */
setCase('Fever', ['Lactate'], { 'Cultures, lactate, then antibiotics||0': 'piperacillin-tazobactam' });
ok(ctx.plAltDisplay(ctx.draft, 'Lactate') === 'Lactate', 'Fever: the drug does not print on the Lactate line');
ok(ctx.plAltOrphanLines(ctx.draft).join('').indexOf('piperacillin-tazobactam') > -1, 'Fever: the drug is carried by the orphan line instead');

/* ---- 11. adversarial: Old mode keeps the legacy flat layout ---- */
setCase('Abdominal pain', ['IV antibiotics for sepsis', 'Lactate'], { 'IV antibiotics for sepsis||0': 'piperacillin-tazobactam' }, [], 'old');
const h11 = ctx.cpPlanHTML();
ok(h11.indexOf('class="ptree"') < 0, 'Old mode has no tree container');
ok((h11.match(/data-alt="IV antibiotics for sepsis\|\|0"/g) || []).length === 3, 'Old mode keeps the beta-lactam chips in the parent note', (h11.match(/data-alt="IV antibiotics for sepsis\|\|0"/g) || []).length);
ok(h11.indexOf('data-cpl="Lactate"') > -1, 'Old mode shows the step as its own row');
ok(h11.indexOf('class="ptnum"') < 0, 'Old mode has no numbered steps');
ok(h11.indexOf('2 of 9 selected') > -1, 'Old mode counter still reads plainly (Lactate + the healed antibiotic step)', h11.match(/2 of 9 selected|[^"]*selected/g) && 'found');
ok(ctx.plAltDisplay(ctx.draft, 'IV antibiotics for sepsis').indexOf('piperacillin-tazobactam') > -1, 'Old-mode summary still names the drug');

/* ---- 12. the two newly covered "choose one" notes really render chips ---- */
for (const [cc, label] of [['Cough', 'Amoxicillin + macrolide or doxycycline for pneumonia'], ['Eye injury', 'Antibiotic drops, tetanus cover']]) {
  setCase(cc, [], {});
  const row12 = ALL[cc].PL.find(p => p.l === label);
  const nh12 = ctx.altNoteHTML(label, row12.n || '');
  ok(nh12.any === true && (nh12.html.match(/data-alt="/g) || []).length >= 2, 'chips render for ' + cc + ' / ' + label);
}

/* ---- 8. static guards: no ambiguous counter or lost-alt path left ---- */
ok(!html.includes("'1 of '+_kd.length"), 'no bare "1 of N" counter left in the plan renderer');
ok(!html.includes("on.length+' of '+kids.length"), 'no bare "N of M" counter left in plRollup');
ok(!html.includes("st=(on.length===kids.length?'all done'"), 'no "all done" counter left in plRollup');
ok(html.includes('class="ptree"'), 'ptree container in the renderer');
const _orphCalls = (html.match(/plAltOrphanLines\(/g) || []).length - (html.match(/function plAltOrphanLines\(/g) || []).length;
ok(_orphCalls === 3, 'orphan net wired into exactly 3 summary paths (finalText, Summary tab, export)', _orphCalls);
ok(html.indexOf('plAltOrphanLines(c)') > -1, 'finalText path carries the orphan net');
ok(html.includes('plAltHeal(draft)'), 'heal runs on plan render');
ok(html.includes('plStepAltHTML(k)'), 'step chips rendered under their step');

console.log('\nplan-alt-summary-3.11.8: ' + (checks - fails) + '/' + checks + ' checks passed');
process.exit(fails ? 1 : 0);
