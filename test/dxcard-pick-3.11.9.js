#!/usr/bin/env node
/* 3.13.27: tapping a Most likely / DO NOT MISS card toggles that diagnosis
 * in the chosen list.
 *
 * Before, a card was a plain div: the only delegated click handler
 * required a <button> ancestor, so only Read / Rx / Calculator did
 * anything and a tap on the card body was ignored. Nasser reported exactly
 * that: tapping a card added nothing to the chosen list.
 *
 * After, the card itself is the toggle: tap once to add (picked card shows
 * the same ✓N badge as the pick chips, violet ring + tint), tap again to
 * remove, the rest renumber. Read / Rx / Calculator buttons and the +N
 * more summary keep their own job and never toggle. The toggle goes
 * through the same cpDdxPick as the pick chips and "Use these as my
 * list", so plan additions, badges and summary update identically, the
 * 3-pick limit and renumbering apply, and a shown card is never
 * sex-filtered (cpScoreAll hides those). A mixed name with no single
 * exact variant behaves like "Use these as my list" and asks for the
 * exact one below. A pick made from a card that later stops fitting the
 * entered sex stays visible as a warned removable chip (3.11.4 rule),
 * never silently deleted. Age is soft evidence in ranking, exactly as
 * for "Use these as my list": a card shown is a card that can be picked.
 *
 * Drives shipped cpTap/cpRank/cpDdxRender/cpDxCardPick/cpDxCardClick/
 * cpDxCardKey/plDxPlan on real data, plus the shipped click/keydown
 * listeners against a tiny fake DOM.
 * Run: node test/dxcard-pick-3.11.9.js */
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
const toasts = [];
const ctx = {
  console, window: Object.assign({}, w, w2, w3, w4), IDTEXT: {}, LIB: [], toast: m => { toasts.push(m); },
  draft: null, tab: 'add', $: q => el(q),
  document: { querySelectorAll: () => [], querySelector: () => null, getElementById: id => el('#' + id) },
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
code += main.slice(main.indexOf('if(window.CPX2)for(var _k in window.CPX2)'), main.indexOf('function cpSet(')) + '\n';
code += main.slice(main.indexOf('var DXK={}'), main.indexOf('var GPT=')) + '\n';
code += 'var CPCOM={common:"common",occasional:"less common",rare:"rare"};\n';
const prior = main.indexOf('var CP_PRIOR'); code += main.slice(prior, main.indexOf('\n', prior)) + '\n';
const unl = main.indexOf('var UNL='); code += main.slice(unl, main.indexOf('\n', unl)) + '\n';
for (const f of ['vitRange', 'vitAbn', 'cpSet', 'cpq', 'cpNum', 'cpPair', 'cpCond', 'cpAuto', 'cpAuto1',
  'sexOfName', 'dxSex', 'dxVar', 'dxVariants', 'dxDisplay', 'dxByPick', 'dxPickSex', 'dxSexOut', 'dxSexOutName', 'cpSexApply', 'cpArmAbsent', 'cpAgeGate', 'cpGateX', 'cpGateHid', 'cpAgeHid', 'cpPres', 'cpAbs', 'cpIs', 'cpEval',
  'cpRfIds', 'cpFlags', 'cpSection', 'cpPeers', 'cpNormalOf', 'cpTap', 'cpLibByName', 'dxKey', 'cpReadBtn',
  'calcById', 'cpCalcList', 'cpCalcBtn', 'rxWarnFor', 'rxJustFor', 'cpRxKey', 'rxRelFor', 'rxRelatedTitles', 'cpRxBtn', 'cpCeil', 'cpPrep',
  'cpEffW', 'cpScoreAll', 'cpRank', 'cpNextQ', 'cpDissUnlikely', 'cpStern', 'cpDxAgeEx', 'cpDxRow',
  'cpDdxRender', 'cpDdxPick', 'cpDxCardPick', 'cpDxCardClick', 'cpDxCardKey', 'cpRefresh', 'gstats', 'updG', 'draftParked'])
  code += extractFn(f) + '\n';
code += 'var cpSig={};'
  + 'function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}'
  + 'function lsq(s){return String(s||"").toLowerCase().trim()}\n';
for (const f of ['plSexCC', 'plInfo', 'plMode', 'plDxPlan', 'plStripSrc', 'plCondNote', 'altNoteHTML', 'plRowHTML'])
  code += extractFn(f) + '\n';
code += 'var GUIDE={},FLOW={},RXNITP=/nitrate/i;function RXPDE(){return false}function resBtnHTML(){return ""}'
  + 'function flowHTML(){return ""}function altGroupsFor(){return []}function libMatches(){return []}'
  + 'function libBtns(){}function plSmartOn(){return true}function renderPlan(){}function cpStripOne(){}function cpStrips(){}'
  + 'var _plDxSig=null;\n';
vm.runInContext(code, ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8'), ctx);
const CPX = vm.runInContext('CPX', ctx);

let n = 0, f = 0;
function ok(c, msg) { n++; if (!c) { f++; console.error('FAIL', msg); } }
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
ok(html.includes('?v=3.13.27') && html.includes('APPV="3.13.27"'), 'version 3.13.27');
ok(sw.includes('yourlog-3.13.27'), 'sw cache 3.13.27');
ok(html.indexOf('{v:"3.11.9"') > -1 && html.indexOf('{v:"3.11.9"') < html.indexOf('{v:"3.11.8"'), "what's-new 3.11.9 above 3.11.8");

/* ---- static: card carries the toggle, listeners registered, CSS state ---- */
ok(html.includes('data-cpdxcard="'), 'cpDxRow emits data-cpdxcard');
ok(html.includes('role="button" tabindex="0" aria-pressed="'), 'card is a toggle button with aria-pressed');
ok(html.includes('class="dxcardpick"'), 'picked card shows a ✓N badge span');
ok(html.includes('document.addEventListener("click",cpDxCardClick)'), 'card click listener registered');
ok(html.includes('document.addEventListener("keydown",cpDxCardKey)'), 'card keydown listener registered');
ok(html.includes('.dxr.picked') && html.includes('.dxcardpick{'), 'picked-card CSS present');
ok(html.includes('.dxr.cant{border-color:var(--bad)'), 'cant-miss card keeps red border');
ok(html.includes('انقر بطاقة التشخيص لإضافتها إلى قائمتك أو إزالتها'), 'short tour teaches card tap (AR)');
ok(html.includes('Tap a diagnosis card to add it to your list, or remove it'), 'short tour teaches card tap (EN)');
ok(html.includes('انقر البطاقة نفسها لإضافة التشخيص إلى قائمتك'), 'detailed tour teaches card tap (AR)');
ok(html.includes('Tap the card itself to add its diagnosis to your list'), 'detailed tour teaches card tap (EN)');

function scenario(cc, sex, ids, age) {
  ctx.draft = { cc, age: age || '35', sex: sex || '', qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], nz: {}, plan: [], pcs: {} };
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
const cardIds = h => [...h.matchAll(/data-cpdxcard="([^"]+)"/g)].map(m => m[1]);
const threeNames0 = () => r.rank.top.slice(0, 3).map(x => vm.runInContext('dxVariants(draft,CP2,CP2.DX.filter(function(y){return y.id===' + JSON.stringify(x.d.id) + '})[0])[0]', ctx));
const disp = id => vm.runInContext('dxDisplay(draft,CP2,CP2.DX.filter(function(y){return y.id===' + JSON.stringify(id) + '})[0])', ctx);
function badge() { return vm.runInContext('plDxPlan(plInfo()).badge', ctx); }
function render() { vm.runInContext('cpSig={};cpDdxRender()', ctx); return els['#cpddx'].innerHTML; }

/* ---- main case: Abdominal pain, blank sex (ovarian cyst top, ectopic cant) ---- */
let r = scenario('Abdominal pain', '', ['on_sudden', 'si_epi', 'sv_sev', 'as_syncope', 'vi_hypot', 'in_pale']);
ok(names(r.rank.top).includes('Ruptured / haemorrhagic ovarian cyst'), 'blank sex: ovarian cyst Most likely');
ok(names(r.rank.cant).includes('Ectopic pregnancy'), 'blank sex: ectopic DO NOT MISS');
ok(r.rank.top.length >= 3 && r.rank.cant.length >= 1, 'enough cards for toggle tests: top ' + r.rank.top.length + ' cant ' + r.rank.cant.length);
const topIds = r.rank.top.map(x => x.d.id), cantIds = r.rank.cant.map(x => x.d.id);
ok(cardIds(r.html).length === topIds.length + cantIds.length, 'every top/cant dx renders one tappable card');
ok(r.html.indexOf('data-cpdxcard="' + topIds[0] + '"') > -1, 'top card carries its dx id');
ok(!/dxr picked/.test(r.html) && !r.html.includes('dxcardpick'), 'nothing picked before any tap');

/* Tap the top card: adds the pick, card shows picked + ✓1, chip appears. */
vm.runInContext('cpDxCardPick(' + JSON.stringify(topIds[0]) + ')', ctx);
const topName = names(r.rank.top)[0];
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([topName, '', '']), 'card tap adds pick: ' + ctx.draft.ddx);
let h = render();
ok(h.includes(' picked"') && h.includes('dxcardpick'), 'card renders picked after tap');
ok(h.includes('✓ 1'), 'picked card shows ✓1 badge');
ok(h.includes('aria-pressed="true"'), 'picked card exposes aria-pressed true');
ok(h.includes('data-cpdxrm="' + topName + '"'), 'pick chip appears for card pick');
ok(Object.values(badge()).some(a => a.includes(topName)), 'plan additions badge the card pick');

/* Chip equivalence: same dx via the chip path gives the same state. */
const chipBadge = JSON.stringify(badge());
vm.runInContext('draft.ddx=["","",""];cpSig={};cpDdxRender()', ctx);
vm.runInContext('cpDdxPick(' + JSON.stringify(topName) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([topName, '', '']), 'chip pick gives same draft.ddx');
ok(JSON.stringify(badge()) === chipBadge, 'chip pick gives same plan badges as card pick');
h = render();
ok(h.includes(' picked"') && h.includes('dxcardpick'), 'chip pick also lights up the card');
vm.runInContext('draft.ddx=["","",""];cpSig={};cpDdxRender()', ctx);

/* "Use these as my list" lights up the same cards. */
vm.runInContext('draft.ddx=["","",""];cpSig={};cpDdxRender()', ctx);
vm.runInContext('cpDdxPick("",' + JSON.stringify(threeNames0()) + ')', ctx);
h = render();
ok((h.match(/ picked"/g) || []).length === 3, '"Use these as my list" marks three cards picked');
ok(h.includes('✓ 1') && h.includes('✓ 2') && h.includes('✓ 3'), '"Use these as my list" numbers the cards 1/2/3');
vm.runInContext('draft.ddx=["","",""];cpSig={};cpDdxRender()', ctx);

/* Tap again: removes, card unpicked, chip gone, badge drops. */
vm.runInContext('cpDxCardPick(' + JSON.stringify(topIds[0]) + ')', ctx);
vm.runInContext('cpDxCardPick(' + JSON.stringify(topIds[0]) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'second card tap removes the pick');
h = render();
ok(!h.includes(' picked"') && !h.includes('data-cpdxrm="' + topName + '"'), 'card unpicked and chip gone after removal');
ok(!Object.values(badge()).some(a => a.includes(topName)), 'plan badge drops after card removal');

/* Three cards, then remove the middle: renumber 1/2, plan kept. */
const three = [topIds[0], topIds[1], topIds[2]];
three.forEach(id => vm.runInContext('cpDxCardPick(' + JSON.stringify(id) + ')', ctx));
const threeNames = three.map(disp);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(threeNames), 'three card taps fill the list in order');
h = render();
ok(h.includes('✓ 1') && h.includes('✓ 2') && h.includes('✓ 3'), 'three picked cards show ✓1/✓2/✓3');
ok(h.includes('✓ 1 · ' + threeNames[0]) && h.includes('✓ 2 · ' + threeNames[1]) && h.includes('✓ 3 · ' + threeNames[2]), 'pick chips numbered 1/2/3');
ctx.draft.plan = ['Sit up'];
vm.runInContext('cpDxCardPick(' + JSON.stringify(three[1]) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([threeNames[0], threeNames[2], '']), 'removing middle card compacts + renumbers');
ok(JSON.stringify(ctx.draft.plan) === JSON.stringify(['Sit up']), 'picked plan item survives card removal');
h = render();
ok(h.includes('✓ 1 · ' + threeNames[0]) && h.includes('✓ 2 · ' + threeNames[2]) && !h.includes('✓ 3 ·'), 'chips renumbered 1/2');
ok(h.includes('✓ 1') && h.includes('✓ 2') && !/✓ 3/.test(h), 'cards renumbered 1/2');

/* Full list: a fourth card tap toasts and changes nothing. */
vm.runInContext('cpDxCardPick(' + JSON.stringify(three[1]) + ')', ctx); // re-add the removed middle: full again, at the end
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([threeNames[0], threeNames[2], threeNames[1]]), 'list full again after re-adding the middle card (re-added pick goes last)');
const before = JSON.stringify(ctx.draft.ddx);
toasts.length = 0;
vm.runInContext('cpDxCardPick(' + JSON.stringify(cantIds[0]) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === before, 'fourth card tap does not add: ' + ctx.draft.ddx);
ok(toasts.some(t => /Three already/.test(t)), 'fourth card tap toasts "Three already": ' + toasts.join('|'));
ok(!ctx.draft.ddx.includes(names(r.rank.cant)[0]), 'cant dx not added when list full');

/* ---- fake-DOM: the shipped listeners, button/summary/body/keyboard ---- */
function fakeNode(tag, cls, attrs, parent) {
  const nd = { tag: tag || 'div', cls: cls || '', attrs: attrs || {}, parent: parent || null,
    getAttribute: function (k) { return this.attrs[k] == null ? null : this.attrs[k]; },
    closest: function (sel) {
      let cur = this;
      while (cur) { if (matchSel(cur, sel)) return cur; cur = cur.parent; }
      return null;
    } };
  return nd;
}
function matchSel(nd, sel) {
  return sel.split(',').some(function (part) {
    part = part.trim();
    const m = /^([a-z0-9]*)?(\.[a-z0-9_-]+)?(\[[^\]]+\])?$/.exec(part);
    if (!m) return false;
    if (m[1] && m[1] !== nd.tag) return false;
    if (m[2] && (' ' + nd.cls + ' ').indexOf(' ' + m[2].slice(1) + ' ') < 0) return false;
    if (m[3]) {
      const am = /^\[([a-z0-9_-]+)(="([^"]*)")?\]$/.exec(m[3]);
      if (!am) return false;
      const v = nd.attrs[am[1]];
      if (v === undefined || v === null) return false;
      if (am[3] !== undefined && v !== am[3]) return false;
    }
    return true;
  });
}
function clickEv(target) { return { target: target }; }
function keyEv(key, target) { return { key: key, target: target, preventDefault: function () { this._pd = true; } }; }
r = scenario('Abdominal pain', '', ['on_sudden', 'si_epi', 'sv_sev', 'as_syncope', 'vi_hypot', 'in_pale']);
const cardId = r.rank.top[0].d.id, cardName = names(r.rank.top)[0];
const card = fakeNode('div', 'dxr', { 'data-cpdxcard': cardId }, null);
const dxn = fakeNode('div', 'dxn', {}, card);
const readBtn = fakeNode('button', 'btn s mini cpread', { 'data-cpread': '1,2' }, dxn);
const calcBtn = fakeNode('button', 'btn s mini cpread', { 'data-cpcalc': cardId }, dxn);
const rxBtn = fakeNode('button', 'btn s mini cpread', { 'data-rx': cardId }, dxn);
const det = fakeNode('details', 'dxwhy', {}, card);
const summ = fakeNode('summary', '', {}, det);
const body = fakeNode('div', 'dxmeter', {}, card);
ctx.__ev = null;
function fireClick(target) { ctx.__ev = clickEv(target); vm.runInContext('cpDxCardClick(__ev)', ctx); }
function fireKey(key, target) { ctx.__ev = keyEv(key, target); vm.runInContext('cpDxCardKey(__ev)', ctx); return ctx.__ev._pd; }
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'fake-DOM case starts unpicked');
fireClick(readBtn);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'Read button tap does not toggle the pick');
fireClick(calcBtn);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'Calculator button tap does not toggle the pick');
fireClick(rxBtn);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'Rx button tap does not toggle the pick');
fireClick(summ);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), '+N more summary tap does not toggle the pick');
fireClick(body);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([cardName, '', '']), 'card body tap adds the pick');
fireClick(body);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'card body tap again removes the pick');
fireKey('Enter', card);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([cardName, '', '']), 'Enter on focused card adds the pick');
const pdSpace = fireKey(' ', card);
ok(pdSpace === true, 'Space on focused card prevents page scroll');
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'Space on focused card removes the pick');
const pdBtn = fireKey('Enter', readBtn);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'Enter on inner button does not toggle');
ok(pdBtn !== true, 'Enter on inner button is not swallowed by the card handler');
fireKey('x', card);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'other keys do nothing on the card');

/* ---- mixed name: torsion (cq2|dx_gyn) ---- */
const gynId = 'dx_gyn';
r = scenario('Abdominal pain', 'M', []);
toasts.length = 0;
vm.runInContext('cpDxCardPick(' + JSON.stringify(gynId) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['Testicular torsion', '', '']), 'male card tap picks the exact male variant');
vm.runInContext('cpDxCardPick(' + JSON.stringify(gynId) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'male card tap again removes it');
r = scenario('Abdominal pain', '', []);
toasts.length = 0;
vm.runInContext('cpDxCardPick(' + JSON.stringify(gynId) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'blank sex: mixed card tap adds nothing');
ok(toasts.some(t => /^Pick the exact one below:/.test(t)), 'blank sex: mixed card tap asks for the exact one: ' + toasts.join('|'));
r = scenario('Abdominal pain', 'F', []);
toasts.length = 0;
vm.runInContext('cpDxCardPick(' + JSON.stringify(gynId) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'female: two variants, card tap adds nothing');
ok(toasts.some(t => /^Pick the exact one below:/.test(t)), 'female: mixed card tap asks for the exact one');
vm.runInContext('cpDdxPick("Ovarian torsion")', ctx);
vm.runInContext('cpDxCardPick(' + JSON.stringify(gynId) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'female: card tap removes the already-picked variant');
const gynDx = CPX['Abdominal pain'].DX.filter(d => d.id === gynId)[0];
r = scenario('Abdominal pain', '', []);
vm.runInContext('CPC="";cpIs(draft);cpSig={}', ctx);
const gynRow = vm.runInContext('cpDxRow({d:CP2.DX.filter(function(y){return y.id==="dx_gyn"})[0],m:[],a:[],mw:{},aw:{},rank:1},false,100)', ctx);
ok(gynRow.includes('data-cpdxcard="dx_gyn"'), 'mixed dx renders a card with its id');
ok(gynRow.includes('Testicular torsion') && gynRow.includes('Ovarian torsion'), 'mixed card shows the joined name, blank sex');

/* ---- sex changed after a card pick: pick stays, warned, removable; card gone ---- */
r = scenario('Abdominal pain', '', ['on_sudden', 'si_epi', 'sv_sev', 'as_syncope', 'vi_hypot', 'in_pale']);
const ovId = r.rank.top.filter(x => /ovarian/i.test(x.d.name))[0].d.id;
const ovName = 'Ruptured / haemorrhagic ovarian cyst';
vm.runInContext('cpDxCardPick(' + JSON.stringify(ovId) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([ovName, '', '']), 'card pick before sex change: ' + ctx.draft.ddx);
ctx.draft.sex = 'M';
h = render();
ok(!h.includes('data-cpdxcard="' + ovId + '"'), 'sex changed to male: the card is gone from Most likely / DO NOT MISS');
ok(h.includes('data-cpdxrm="' + ovName + '"'), 'sex changed: the pick stays as a removable chip');
ok(h.includes('dxbad') && /does not fit the sex entered \(male\)/.test(h), 'sex changed: the pick stays warned, never silently deleted');
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify([ovName, '', '']), 'sex changed: draft.ddx keeps the pick');
ok(!Object.values(badge()).some(a => a.includes(ovName)), 'sex changed: no new plan additions from the incompatible pick (3.11.4 rule)');
vm.runInContext('cpDdxPick(' + JSON.stringify(ovName) + ')', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['', '', '']), 'sex changed: the kept pick removes via its chip');

/* ---- age parity: an age-excluded dx that still ranks top is pickable from
   its card exactly as from "Use these as my list" (age is soft evidence
   in ranking; the chip list's harder cpDxAgeEx exclusion is unchanged). ---- */
ctx.draft = { cc: 'Nausea', age: '65', sex: '', qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], nz: {}, plan: [], pcs: {} };
els['#cpddx'] = { innerHTML: '', textContent: '' };
vm.runInContext('CPC="";cpIs(draft);cpSig={}', ctx);
const pregDx = CPX['Nausea'].DX.filter(d => d.id === 'dx_preg')[0];
const pregIds = (pregDx.for || []).map(f => f.id).filter(id => { try { return !!vm.runInContext('CPI[' + JSON.stringify(id) + ']', ctx); } catch (e) { return false; } });
for (const id of pregIds) { try { vm.runInContext('cpTap(' + JSON.stringify(id) + ')', ctx); } catch (e) {} }
const pregTop = vm.runInContext('cpRank(draft).top.some(function(x){return x.d.id==="dx_preg"})', ctx);
const pregAgeEx = vm.runInContext('cpDxAgeEx(draft,CP2.DX.filter(function(y){return y.id==="dx_preg"})[0])', ctx);
ok(pregTop === true && pregAgeEx === true, 'age 65: Pregnancy still ranks top and is age-excluded (probe case)');
vm.runInContext('cpDxCardPick("dx_preg")', ctx);
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(['Pregnancy', '', '']), 'age-excluded top card still picks, like "Use these as my list"');
vm.runInContext('draft.ddx=["","",""]', ctx);
const topNames65 = vm.runInContext('cpRank(draft).top.map(function(x){return dxVariants(draft,CP2,x.d)[0]})', ctx);
vm.runInContext('cpDdxPick("",' + JSON.stringify(topNames65) + ')', ctx);
const top65padded = topNames65.slice(0, 3); while (top65padded.length < 3) top65padded.push('');
ok(JSON.stringify(ctx.draft.ddx) === JSON.stringify(top65padded), '"Use these as my list" adds the same age-excluded dx');

/* ---- second complaint cross-check: Chest pain top card toggles ---- */
r = scenario('Chest pain', 'M', ['ch_press', 'ra_larm', 'as_sweat', 'si_retro'], '58');
ok(names(r.rank.top).length >= 1, 'chest pain: suggestions present');
const acsId = r.rank.top[0].d.id, acsName = names(r.rank.top)[0];
vm.runInContext('cpDxCardPick(' + JSON.stringify(acsId) + ')', ctx);
ok(ctx.draft.ddx[0] === acsName, 'chest pain: top card tap adds ' + acsName);
h = render();
ok(h.includes(' picked"') && h.includes('✓ 1'), 'chest pain: picked card shows ✓1');

console.log('\ndxcard-pick-3.13.27: ' + (n - f) + '/' + n + ' checks passed');
process.exit(f ? 1 : 0);
