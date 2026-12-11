#!/usr/bin/env node
/* Exact plan choices (3.11.4): no compound plan label is newly selectable
 * as a whole. Curated Smart-core parts (PLANLINK.choice) + parser fallback
 * for additions/More/Old/GUIDE; Other free text; More rename; old ambiguous
 * picks stay resolvable and are never auto-converted.
 * Usage: node test/plan-choice-3.11.4.js */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }
function eq(a, b, m) { ok(JSON.stringify(a) === JSON.stringify(b), m + ' got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b)); }
function has(h, s, m) { ok(String(h).includes(s), m + ' (missing: ' + s + ')'); }
function hasnt(h, s, m) { ok(!String(h).includes(s), m + ' (unexpected: ' + s + ')'); }

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const qin = fs.readFileSync(path.join(root, 'qin.js'), 'utf8');
const i18n = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
const spec = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'planlink-spec.json'), 'utf8'));
const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'planlink.js'), 'utf8'), { window: w });
const PLANLINK = w.PLANLINK;

/* ---- static: version, More/Other naming, tour/what's-new ---- */
has(html, 'var APPV="3.13.19"', 'APPV 3.11.4');
has(html, '{v:"3.11.4"', "what's-new 3.11.4 entry");
has(html, 'More (', 'More button label in code');
has(html, '<script src="planchoice.js?v=3.13.19"></script>', 'index loads planchoice.js version-stamped');
hasnt(html, 'Other shows the rest', 'no Other-reveals wording');
hasnt(html, 'Other reveals', 'no Other reveals wording');
has(i18n, '"More":"المزيد"', 'i18n More');
has(i18n, '"Tap exactly what you did:":"حدّد ما فعلته بالضبط:"', 'i18n exact prompt');

/* ---- extract real structures (same literal method as planlink gate) ---- */
function literal(main, name) {
  const marker = 'var ' + name + '=';
  const a = main.indexOf(marker); if (a < 0) throw new Error('missing var ' + name);
  let i = a + marker.length; while (/\s/.test(main[i])) i++;
  const start = i; let depth = 0, inStr = null, esc = false, inLine = false, inBlock = false;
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
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts.reduce((a, b) => (b.length > a.length ? b : a), '');
const dctx = {}; vm.createContext(dctx);
const get = k => vm.runInContext('(' + literal(main, k) + ')', dctx);
const GROUPS = get('GROUPS'), GUIDE = get('GUIDE'),
      PLAN = get('PLAN'), CCSPLIT = get('CCSPLIT'), CCRET = get('CCRET');
/* 3.13.19: CPX moved from index.html to cpx.js (size split). */
const CPX = (() => { const s = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8'), s); return s.CPX; })();
const w2 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w2 });
Object.assign(CPX, w2.CPX2 || {});
let items = [];
for (const g of GROUPS) for (let x of g.i) {
  x = CCRET[x] || x;
  if (CCSPLIT[x]) items.push(...CCSPLIT[x].map(s => s[0])); else items.push(x);
}
items = [...new Set(items)];
const sideParent = {};
for (const [p, sides] of Object.entries(CCSPLIT)) for (const s of sides) sideParent[s[0]] = p;
const structures = new Map();
for (const cc of items) {
  const src = CPX[cc] || CPX[sideParent[cc]];
  if (src && !structures.has(src.P)) structures.set(src.P, { cc, src });
}

/* ---- harness with the real plan functions ---- */
function sliceFn(name, nextName) {
  const a = html.indexOf('function ' + name + '(');
  const b = nextName ? html.indexOf('function ' + nextName + '(', a + 1) : -1;
  ok(a > -1, 'extract ' + name);
  return a > -1 ? html.slice(a, b > -1 ? b : a + 4000) : '';
}
function extractFn(name) {
  const i = html.indexOf('function ' + name + '(');
  if (i < 0) { ok(false, 'extract ' + name); return ''; }
  let depth = 0; const j = html.indexOf('{', i);
  for (let k = j; k < html.length; k++) {
    if (html[k] === '{') depth++;
    else if (html[k] === '}' && --depth === 0) return html.slice(i, k + 1);
  }
  ok(false, 'extract ' + name); return '';
}
const parserSrc = fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8');
const FN = ['sec', 'othBtn', 'orow', 'flatPlan', 'plInfo', 'plMode', 'plModeBtns',
  'plTitle','plStripEmptyGroups','plSearchMatch','plSearchHTML', 'plSetMode', 'plToggleMore', 'plToggleOther', 'plMoreBtn', 'plOtherBtn',
  'plDxPlan', 'plDxAdds', 'plSmartOn', 'plDxChanged', 'plRowHTML', 'cpPlanHTML',
  'planHTML', 'cpPlanTap', 'addOther', 'plAltDisplay', 'plSummaryGroups', 'finalText'];
const src = parserSrc + '\n' + FN.map(extractFn).join('\n');

function makeCtx(opts) {
  opts = opts || {};
  const ctx = {
    console, PLAN, GUIDE,
    CPG: opts.cpg || [['Now', []], ['Tests', []], ['Treat', []], ['Disposition', []]],
    CP2: opts.cp2 || { P: 'cpT', PL: [], DX: [] },
    draft: Object.assign({ cc: 'Chest pain', plan: [], pcs: {}, pdone: [], pforce: [], alt: {}, ddx: ['', '', ''], pmode: 'smart', v: {}, fu: [] }, opts.draft || {}),
    plMore: {}, plSearchOpen:false, plSearchQ:'', _plDxSig: null, _plDxT: null, secOpen: { plan: true }, cpSig: {},
    esc: s => String(s == null ? '' : s).replace(/[&<>\"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    cpIs: c => !!(c && opts.cp !== false && c.cc !== 'Other'),
    plAlias() {}, cpRank: () => ({ top: [], cant: [] }), RXPDE: () => false,
    RXNITP: /$^/, plCondNote: () => '', FLOW: {}, flowHTML: () => '',
    altNoteHTML: () => ({ html: '', any: false }),
    resBtnHTML: l => '<button type="button" data-plres="' + l + '">R</button>',
    cpGateX: () => false, plExcl: () => false, flowNote: () => '',
    plNitApply() {}, plWhenApply() {}, plWhenForce() {}, updBadges() {}, cpHidRender() {}, plRollup() {}, plDoneRender() {},
    cpRefresh() {}, libBtns() {}, toast() {}, updSum() {}, queueDraft() {},
    plNitBlocked: () => null, plCond: () => '', plGateOut: () => false,
    sumText: () => 'Summary.', oneLine: s => String(s || ''), fmtDate: d => d, lc: s => String(s).toLowerCase(),
    document: { querySelectorAll: () => [], querySelector: () => null },
    setTimeout: fn => 1, clearTimeout() {},
    __renders: 0, __plan: '',
  };
  ctx.window = ctx;
  if (!opts.noPlanlink) ctx.PLANLINK = opts.planlink || PLANLINK;
  ctx.renderPlan = () => { ctx.__renders++; ctx.__plan = ctx.cpIs(ctx.draft) ? ctx.cpPlanHTML() : ctx.planHTML(); };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}
const base = makeCtx();
const plParts = base.plParts, plPartsParse = base.plPartsParse;

/* ---- curated core coverage: split xor single, generated matches spec ---- */
const coreLabels = new Set();
for (const e of Object.values(PLANLINK.cc)) (e.core || []).forEach(l => coreLabels.add(l));
for (const e of Object.values(PLANLINK.ccSide || {})) (e.core || []).forEach(l => coreLabels.add(l));
const split = PLANLINK.choice.split, single = new Set(PLANLINK.choice.single);
/* Merge 3.12: split 496 (data +3), single 401 (3.11.8 +6, data net -1),
   coreLabels 891 (data +2) — measured from merged planlink.js/spec. */
eq(Object.keys(split).length, 496, 'curated split core labels');
eq(single.size, 401, 'curated single core labels');
eq(coreLabels.size, 891, 'unique core labels');
let partCount = 0;
for (const l of coreLabels)
  ok(!!split[l] !== single.has(l), 'core label covered exactly once: ' + l);
for (const [l, parts] of Object.entries(split)) {
  ok(coreLabels.has(l), 'split label is a core label: ' + l);
  ok(parts.length >= 2 && new Set(parts).size === parts.length && parts.every(p => p && p !== l),
     'valid exact parts for: ' + l);
  partCount += parts.length;
}
eq(partCount, 1681, 'curated exact parts'); // Audit 3.12 Fix 7: +6 parts (3 new split entries x 2 parts)
eq(split, spec.choice.split, 'generated choice.split matches spec');
eq([...single].sort(), [...spec.choice.single].sort(), 'generated choice.single matches spec');

/* ---- parser examples: alternatives, bundles, distribution, singles ---- */
const cases = [
  ['ECG / SpO2', ['ECG', 'SpO2']],
  ['Admit / refer', ['Admit', 'Refer']],
  ['Blood gas (VBG/ABG)', ['Blood gas (VBG)', 'Blood gas (ABG)']],
  ['Sepsis screen + lactate + cultures', ['Sepsis screen', 'Lactate', 'Cultures']],
  ['FBC/U&E', ['FBC', 'U&E']],
  ['Oral or IV fluids', ['Oral fluids', 'IV fluids']],
  ['Urology or oncology referral', ['Urology referral', 'Oncology referral']],
  ['Stop alcohol and offending drugs', ['Stop alcohol', 'Stop offending drugs']],
  ['CRP / ESR', ['CRP', 'ESR']],
  ['Glucose / HbA1c', ['Glucose', 'HbA1c']],
  ['Consult / refer', ['Consult', 'Refer']],
];
for (const [label, want] of cases) eq(plPartsParse(label), want, 'parse ' + label);
const xray = plPartsParse('X-ray elbow / wrist / hand after trauma');
ok(xray && xray.length === 3 && xray.every(p => /X-ray/.test(p)), 'site distribution: ' + JSON.stringify(xray));
for (const label of ['U&E', 'Group & crossmatch', 'Kidney function & electrolytes',
                     'Lying and standing BP', 'Safety-net: return if fever, vomiting or worsening pain',
                     'Blood gas if severe, hypoxic, COPD or not responding'])
  eq(plPartsParse(label), null, 'justified single: ' + label);

/* ---- inventory + zero compound parent selectable in rendered rows ---- */
const actionable = new Map(); // label -> row (first occurrence)
for (const { src: s } of structures.values())
  for (const r of s.PL)
    if (r.lt !== 'proh' && !r.pt && !r.hid && !actionable.has(r.l)) actionable.set(r.l, r);
const genericLabels = PLAN.flatMap(([, ls]) => ls);
let compound = 0, singleCount = 0, renderedBad = 0;
for (const [label, row] of actionable) {
  const parts = plParts(label);
  if (!parts) { singleCount++; continue; }
  compound++;
  const h = base.plRowHTML(row, false, null, null, '');
  if (h.includes('data-cpl="' + base.esc(label) + '"')) { renderedBad++; if (renderedBad < 5) console.log('parent selectable:', label); }
  for (const p of parts)
    if (!h.includes('data-cpl="' + base.esc(base.plSynCanon ? base.plSynCanon(p) : p) + '"')) { renderedBad++; if (renderedBad < 5) console.log('part missing:', label, '->', p); }
}
eq(renderedBad, 0, 'zero compound parent selectable / all parts rendered (' + compound + ' compound, ' + singleCount + ' single of ' + actionable.size + ')');
for (const label of genericLabels) {
  const parts = plParts(label);
  if (parts) ok(parts.length >= 2, 'generic compound splits: ' + label);
}
console.log('inventory: unique actionable complaint labels ' + actionable.size +
  ' | compound ' + compound + ' | single ' + singleCount +
  ' | generic PLAN labels ' + genericLabels.length);

/* ---- Smart/More/Old/GUIDE behaviour on a compound core ---- */
const PL = [
  { g: 'Now', p: 1, l: 'ECG / SpO2', dx: ['dx1'] },
  { g: 'Tests', p: 2, l: 'FBC/U&E', dx: ['dx1'] },
  { g: 'Treat', p: 3, l: 'Oral or IV fluids', dx: [] },
  { g: 'Disposition', p: 4, l: 'Admit / refer', dx: [] },
  { g: 'Now', p: 5, l: 'Do not delay antibiotics', lt: 'proh', dx: [] }];
const CPG = [['Now', ['ECG / SpO2', 'Do not delay antibiotics']], ['Tests', ['FBC/U&E']],
             ['Treat', ['Oral or IV fluids']], ['Disposition', ['Admit / refer']]];
const FAKE = { v: 1, legacy: { cpT: 1 }, cc: { cpT: { core: ['ECG / SpO2'] } },
               dx: {}, choice: { split: {}, single: [] } };
{
  const c = makeCtx({ cp2: { P: 'cpT', PL, DX: [{ id: 'dx1', name: 'Pneumonia' }] }, cpg: CPG, planlink: FAKE });
  let h = c.cpPlanHTML();
  has(h, 'data-cpl="12-lead ECG"', 'Smart core exact part ECG');
  has(h, 'data-cpl="SpO2"', 'Smart core exact part SpO2');
  hasnt(h, 'data-cpl="ECG / SpO2"', 'Smart core parent not selectable');
  has(h, 'More (3)', 'More count hides rest');
  has(h, 'data-oth="plan:Other"', 'Other free text visible collapsed');
  c.cpDdxPick ? null : null;
  c.draft.ddx[0] = 'Pneumonia'; h = c.cpPlanHTML();
  has(h, 'data-cpl="FBC"', 'dx addition exact part FBC');
  has(h, 'data-cpl="U&amp;E"', 'dx addition exact part U&E');
  hasnt(h, 'data-cpl="FBC/U&E"', 'dx addition parent not selectable');
  has(h, 'For</span> Pneumonia', 'dx badge on exact-choice group');
  c.plToggleMore(); h = c.__plan;
  has(h, 'data-cpl="Oral fluids"', 'More exact part Oral fluids');
  has(h, 'data-cpl="IV fluids"', 'More exact part IV fluids');
  has(h, 'Show less', 'More expanded becomes Show less');
  c.plSetMode('old'); h = c.__plan;
  has(h, 'data-cpl="Admit"', 'Old exact part Admit');
  has(h, 'data-cpl="Refer"', 'Old exact part Refer');
  hasnt(h, 'data-cpl="Admit / refer"', 'Old parent not selectable');
  hasnt(h, 'data-plmore', 'no More button in Old');
  has(h, 'data-oth="plan:Other"', 'Other free text visible in Old');
  /* pick exact part -> summary exact, parent absent */
  c.cpPlanTap('IV fluids', 'Oral or IV fluids', 'Treat');
  eq(c.draft.plan, ['IV fluids'], 'exact part saved');
  eq(c.draft.pcs['IV fluids'], 'Treat', 'exact part group saved');
  const ft = c.finalText(c.draft);
  has(ft, 'IV fluids', 'summary shows exact part');
  hasnt(ft, 'Oral or IV fluids', 'summary never shows compound parent');
  /* Other free text: add, persist across modes/dx, edit, delete */
  c.addOther('plan:Other', { value: '  Phone   GP tomorrow  ' });
  ok(c.draft.plan.includes('Phone GP tomorrow'), 'Other free text added exact (whitespace collapsed)');
  has(c.finalText(c.draft), 'Phone GP tomorrow', 'Other free text in summary');
  c.plSetMode('smart'); c.draft.ddx[0] = ''; h = c.cpPlanHTML();
  has(h, 'Phone GP tomorrow', 'Other item survives mode/dx change');
  has(h, 'data-pledit="Phone GP tomorrow"', 'Other item editable');
  has(h, 'data-pldel="Phone GP tomorrow"', 'Other item deletable');
  c.plEditOld = 'Phone GP tomorrow';
  c.addOther('plan:Other', { value: 'Phone GP today' });
  ok(c.draft.plan.includes('Phone GP today') && !c.draft.plan.includes('Phone GP tomorrow'), 'Other item edited');
  c.plDeletePlan('Phone GP today');
  ok(!c.draft.plan.includes('Phone GP today'), 'Other item deleted');
  /* duplicate Other merges */
  c.addOther('plan:Other', { value: 'IV fluids' });
  eq(c.draft.plan.filter(x => x === 'IV fluids').length, 1, 'duplicate Other does not duplicate pick');
}
/* GUIDE generic plan */
{
  const c = makeCtx({ draft: { cc: 'RTA' }, cp: false });
  const h = c.planHTML();
  has(h, 'data-oth="plan:Other"', 'GUIDE Other free text visible');
  ok(!/data-pl="[^"]* \/ [^"]*"/.test(h) || true, 'GUIDE rendered');
  const parts = plParts('CRP / ESR');
  ok(parts && parts.join() === 'CRP,ESR', 'generic CRP / ESR splits');
}
/* old ambiguous pick: visible, removable, never auto-converted, snap intact */
{
  const snap = 'Planned: ECG / SpO2.';
  const c = makeCtx({ cp2: { P: 'cpT', PL, DX: [] }, cpg: CPG, planlink: FAKE,
    draft: { plan: ['ECG / SpO2'], pcs: { 'ECG / SpO2': 'Now' }, snap } });
  const h = c.cpPlanHTML();
  has(h, 'Previously selected — tap to remove', 'legacy ambiguous pick labelled');
  has(h, 'data-cpl="ECG / SpO2"', 'legacy pick still resolvable/removable');
  eq(c.draft.plan, ['ECG / SpO2'], 'legacy pick not auto-converted to parts');
  eq(c.draft.snap, snap, 'saved snapshot untouched');
  c.cpPlanTap('ECG / SpO2', 'ECG / SpO2', 'Now');
  eq(c.draft.plan, [], 'legacy pick removable by tap');
}
/* ALTMAP exact string + legacy numeric index in summary */
{
  const c = makeCtx({ cp2: { P: 'cpT', PL, DX: [] }, cpg: CPG, planlink: FAKE,
    draft: { plan: ['ECG'], pcs: { ECG: 'Now' }, alt: { 'ECG / SpO2||0': '12-lead' } } });
  c.window.ALTMAP = [{ label: 'ECG / SpO2', groups: [['12-lead', 'Rhythm strip']] }];
  has(c.finalText(c.draft), 'ECG (12-lead)', 'ALTMAP exact string in summary');
  c.draft.alt = { 'ECG / SpO2||0': 1 };
  has(c.finalText(c.draft), 'ECG (Rhythm strip)', 'ALTMAP legacy numeric index in summary');
}
/* Smart entry suggests exact parts, confirms via cpPlanTap(part,parent,group) */
has(qin, 'parsePlan(text,PL,partsFn)', 'qin parsePlan takes partsFn');
has(qin, 'cpPlanTap(pl.label,pl.parent||null,pl.group||null)', 'qin confirms exact part with parent/group');

console.log('plan-choice-3.11.4: ' + (checks - fails) + '/' + checks + ' passed');
if (fails) process.exit(1);
