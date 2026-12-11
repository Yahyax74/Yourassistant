#!/usr/bin/env node
/* Quick-entry DOM-event test (3.6.1).
 *
 * Why this exists: 3.6.0 shipped dead in the real browser. The search box
 * and free-text area rendered and ordering applied, but typing "sweat"
 * filtered nothing, Clear did nothing, and Suggest findings showed
 * nothing. Root cause: the whole app lives inside an IIFE in index.html,
 * so CP2/draft/cpTap/... are closure-private, while qin.js referenced
 * them as bare globals. qinBar()/QIN.order() never touch them (hence the
 * visible bar + ordering), but every input/click handler threw
 * ReferenceError on first use. The old test called QIN.search/parseFree
 * directly and never fired a DOM event, so it stayed green.
 *
 * This test therefore:
 *  1. asserts index.html carries the QINAPP bridge inside the app IIFE
 *     and an inlined copy of qin.js identical to the qin.js file
 *     (no preview/service-worker version skew);
 *  2. runs that script against a stub document and drives the REAL
 *     captured input/click listeners with element objects parsed from
 *     the rendered HTML;
 *  3. fails if the display does not change. Since 3.10.6 there is ONE
 *     «الإدخال الذكي» (Smart entry) button at the top beside Calculators / Tasks &
 *     Notes / Summary / Full form and no button or search box inside
 *     any section; typing in its sheet must suggest live from every
 *     section together (history + past history + examination + red
 *     flags + plan), the Arabic sentence must propose positive and
 *     negative findings, and Confirm must apply them through cpTap so
 *     the DDx evidence puts ACS first.
 */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const qinFile = fs.readFileSync(path.join(root, 'qin.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

/* ---- 1. bridge + version-stamped external qin.js (3.9.1: inlining
   pushed index.html over the push size limit, HTTP 413; the ?v= stamp
   + network-first SW prevent version skew, as with i18n/cpx2/r3rx) ---- */
ok(html.includes('window.QINAPP={get CP2(){return CP2},get draft(){return draft}'),
   'QINAPP bridge published from inside the app IIFE');
const _V=(html.match(/var APPV="([^"]+)"/)||[])[1];
ok(html.includes('<script src="qin.js?v='+_V+'"></script>'), 'qin.js loaded version-stamped '+_V);
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const inline = qinFile;

/* ---- real Chest pain data ---- */
const main = scripts.reduce((a, b) => b.length > a.length ? b : a, '');
function braceEnd(src, i) { let d = 0, s = null, e = false; for (let k = i; k < src.length; k++) { const c = src[k]; if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; } if (c === '"' || c === "'" || c === '`') { s = c; continue; } if (c === '{' || c === '[' || c === '(') d++; else if (c === '}' || c === ']' || c === ')') { d--; if (!d) return k + 1; } } throw new Error('unbalanced'); }
/* 3.13.17: CPX moved from index.html to cpx.js (size split). */
const CPX = (() => { const s = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8'), s); return s.CPX; })();
const CP2 = CPX['Chest pain'];
CP2.H.forEach(x => { if (x.gi !== undefined) x.group = CP2.HG[x.gi]; });
CP2.E.forEach(x => { if (x.gi !== undefined) x.group = CP2.ES[x.gi]; });
CP2.PL = CP2.PL || []; CP2.NUM = CP2.NUM || [];
const draft = { cc: 'Chest pain', qa: {}, dn: '', du: 'Days', age: '58', sex: 'M', plan: [], v: {} };
const cpq = id => CP2.P + '_' + id;

/* ---- stub DOM: element registry + captured listeners ---- */
const els = {};
function mkEl(id) {
  if (!els[id]) els[id] = {
    id, innerHTML: '', textContent: '', value: '', checked: false, disabled: false,
    dataset: {}, style: {}, scrollTop: 0, _cls: new Set(),
    classList: { add(c) { this._o._cls.add(c) }, remove(c) { this._o._cls.delete(c) },
      contains(c) { return this._o._cls.has(c) }, toggle(c, f) { f ? this._o._cls.add(c) : this._o._cls.delete(c) } },
    setAttribute() {}, focus() {},
    closest() { return null; }, querySelector() { return null; }, appendChild() {},
  };
  els[id].classList._o = els[id];
  return els[id];
}
const listeners = {};
const documentStub = {
  addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); },
  getElementById(id) { return els[id] || null; },
  createElement() { return mkEl('created' + Math.random()); },
  body: { style: {}, appendChild(el) { els[el.id] = el; } },
  querySelector(sel) {
    const m = sel.match(/data-qinpick="(\d+)"/);
    if (m) return pickEls[+m[1]] || null;
    if (sel === '[data-qindur]') return durEl;
    const mp = sel.match(/data-qinplan="(\d+)"/);
    if (mp) return planEls[+mp[1]] || null;
    const mn = sel.match(/data-qinnum="(\d+)"/);
    if (mn) return numEls[+mn[1]] || null;
    return null;
  },
  querySelectorAll(sel) {
    if (sel === '[data-qinpick]') { const l = pickEls.filter(Boolean); l.forEach = Array.prototype.forEach; return l; }
    return [];
  },
};
let pickEls = [], durEl = null, planEls = [], numEls = [];
function fire(type, target) {
  let threw = null;
  (listeners[type] || []).forEach(f => { try { f({ target }); } catch (e) { threw = e; } });
  return threw;
}
function btn(dataset) {
  const el = { dataset, tagName: 'BUTTON', textContent: '' };
  el.closest = sel => (sel === 'button' ? el : null);
  return el;
}

/* fake app side, mirroring the real bridge contract */
let histRenders = 0;
const QINAPP = {
  CP2, draft, cpq,
  esc: s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  cpAgeHid: () => false,
  cpAuto: () => false,
  cpChip: x => '<button type="button" class="chip sm" data-cp="' + x.id + '">' + x.label + '</button>',
  cpTap(id) { const k = cpq(id), cur = draft.qa[k] || 0; draft.qa[k] = cur === 0 ? 1 : cur === 1 ? 2 : 0; if (!draft.qa[k]) delete draft.qa[k]; },
  cpHist() { histRenders++; },
  cpExam() {}, cpRefresh() {}, toast() {}, cfm() {}, syncDur() {}, renderPlan() {},
  cpPlanTap(l) { if (!draft.plan.includes(l)) draft.plan.push(l); },
};
const windowStub = { QINAPP };
vm.runInNewContext(inline, { window: windowStub, document: documentStub, console });
ok(typeof windowStub.qinOpen === 'function', 'qinOpen defined by qin.js');
ok(listeners.input && listeners.input.length === 1, 'input listener registered');
ok(listeners.click && listeners.click.length === 1, 'click listener registered');

/* ---- 2. ONE top button beside the four; nothing inside the boxes ---- */
ok(typeof windowStub.qinBar === 'undefined' && typeof windowStub.qinBtn === 'undefined',
   'no per-section qinBar/qinBtn any more');
ok(!html.includes('qinBar(') && !html.includes('qinBtn(') && !html.includes('data-qinsearch'),
   'no Type-findings button or search box inside History/Exam/Red flags/Plan/Past history');
const calcAt = html.indexOf('data-calc="opencase"');
const tb = html.slice(html.lastIndexOf('<span class="tb">', calcAt), html.indexOf('</span></div>', calcAt));
ok((tb.match(/data-qinopen="ALL"/g) || []).length === 1, 'exactly one Smart entry button in the top bar');
ok(tb.includes('✎ Smart entry'), 'top button labelled Smart entry');
ok(!tb.includes('اكتب النتائج') && !tb.includes('Type findings'), 'old name gone from top bar');
for (const b of ['Calculators', 'Notes', 'Summary', 'Full form'])
  ok(tb.includes(b), 'top bar still has ' + b + ' beside it');
ok(tb.indexOf('data-qinopen="ALL"') < tb.indexOf('data-calc="opencase"'),
   'Smart entry sits beside the four top buttons');
ok((html.match(/data-qinopen="ALL"/g) || []).length === 2,
   'coach + full-form step bars each carry the one top button (only one bar renders at a time)');
ok(html.includes('querySelectorAll(".stepbar,.coachnote")'),
   'coachApply removes the old step bar before inserting the new one (never two top buttons)');
/* swipe strips: 2-3 rows, sideways scroll, fade cue, no wrap override */
ok(html.includes('.blk.swipe{display:grid;grid-auto-flow:column;grid-template-rows:repeat(var(--r,3),auto)'),
   'option strips are swipeable grids capped at 2-3 rows');
ok(html.includes('overflow-x:auto;overflow-y:hidden'), 'strips scroll sideways, not lengthening the page');
ok(!html.includes('/* chipWrap */'), 'chipWrap wrap override removed');
ok(html.includes('.blk.fr{-webkit-mask-image:linear-gradient'), 'fade-at-edge design cue present (no button/text)');
ok(html.includes('var swipe=n>6, rows=n>9?3:2;'), 'many options swipe in 2-3 rows, few wrap');

/* live typing in the sheet: one short search suggests from several
   sections together, before any Suggest click */
let threw = fire('click', btn({ qinopen: 'ALL' }));
ok(!threw, 'top button click does not throw' + (threw ? ': ' + threw.message : ''));
ok(els.qinsheet && els.qinsheet.innerHTML.includes('id="qintext"'), 'sheet opens with textarea');
mkEl('qintext'); mkEl('qinsug');
els.qintext.value = 'sweat';
threw = fire('input', els.qintext);
ok(!threw, 'typing does not throw' + (threw ? ': ' + threw.message : ''));
ok(els.qinsug.innerHTML.includes('Sweating'), 'live search finds Sweating as you type');
ok(els.qinsug.innerHTML.includes('>History<') && els.qinsug.innerHTML.includes('>Examination<'),
   'one search returns History + Examination together: ' +
   [...els.qinsug.innerHTML.matchAll(/lbl xl[^>]*>([^<]+)</g)].map(m => m[1]).join(' | '));
els.qintext.value = '';
fire('input', els.qintext);
ok(els.qinsug.innerHTML === '', 'clearing the text clears live suggestions');

/* ---- 3. one sentence -> H + past + E + flags + plan -> confirm ---- */
threw = fire('click', btn({ qinopen: 'ALL' }));
ok(!threw, 'Smart entry click does not throw' + (threw ? ': ' + threw.message : ''));
ok(els.qinsheet && els.qinsheet.innerHTML.includes('id="qintext"'), 'sheet opens with textarea');
ok(els.qinsheet.innerHTML.includes('data-qinsuggest'), 'sheet has Suggest findings');
ok(!els.qinsheet.innerHTML.includes('data-qinmic') && !els.qinsheet.innerHTML.includes('Dictate'),
   'no microphone button in the sheet (removed 3.10.7, poor quality)');
ok(!els.qinsheet._cls.has('hide'), 'sheet visible after open');
mkEl('qintext'); mkEl('qinsug');
els.qintext.value = 'ألم صدري ضاغط من ساعتين يمتد لليد اليسرى مع تعرق، لا ضيق نفس، عنده ربو، بالفحص خرخرة، عملنا تخطيط قلب';
threw = fire('click', btn({ qinsuggest: '1' }));
ok(!threw, 'Suggest click does not throw' + (threw ? ': ' + threw.message : ''));
const sugHTML = els.qinsug.innerHTML;
ok(sugHTML.length > 0, 'suggestions rendered (display changed)');
ok(sugHTML.includes('data-qinpick='), 'suggestion checkboxes rendered');
ok(/pill neg">No/.test(sugHTML), 'negated finding proposed as No (لا ضيق نفس)');
ok(sugHTML.includes('data-qinapply'), 'Confirm selected rendered');
ok(sugHTML.includes('>History<') && sugHTML.includes('>Examination<'), 'suggestions grouped History + Examination');
ok(sugHTML.includes('>Past history<'), 'past-history items grouped under Past history (ربو)');
ok(sugHTML.includes('Red flags — follow confirmed findings'), 'red flags shown as derived from confirmed findings');
ok(!/data-qinpick[^>]*>\s*<span class="pill neg">⚠/.test(sugHTML), 'red flags have no checkbox (never ticked from text)');
ok(sugHTML.includes('Plan mentioned'), 'plan orders mentioned are suggested separately');
planEls = [...sugHTML.matchAll(/<input type="checkbox" data-qinplan="(\d+)"( checked)?( disabled)?>/g)]
  .map(m => ({ dataset: { qinplan: m[1] }, checked: !!m[2], disabled: !!m[3] }));
ok(planEls.length > 0 && planEls.every(c => !c.checked), 'plan suggestions unchecked by default');
if (planEls[0]) planEls[0].checked = true; /* user confirms the ECG order */
numEls = [...sugHTML.matchAll(/<input type="checkbox" data-qinnum="(\d+)"( checked)?>/g)]
  .map(m => ({ dataset: { qinnum: m[1] }, checked: !!m[2] }));
/* parse the rendered checkboxes the way the browser would hold them */
pickEls = [...sugHTML.matchAll(/<input type="checkbox" data-qinpick="(\d+)"( checked)?( disabled)?>/g)]
  .map(m => ({ dataset: { qinpick: m[1] }, checked: !!m[2], disabled: !!m[3] }));
durEl = /data-qindur="1" checked/.test(sugHTML) ? { checked: true } : { checked: false };
ok(pickEls.some(c => c.checked && !c.disabled), 'some suggestions pre-checked for review');

threw = fire('click', btn({ qinapply: '1' }));
ok(!threw, 'Confirm click does not throw' + (threw ? ': ' + threw.message : ''));
ok(draft.qa[cpq('as_sweat')] === 1, 'sweating applied Yes, qa=' + JSON.stringify(draft.qa));
ok(draft.qa[cpq('as_sob')] === 2, 'shortness of breath applied No');
ok(draft.dn === '2' && draft.du === 'Hours', 'duration applied: ' + draft.dn + ' ' + draft.du);
ok(draft.plan.some(l => /ECG/i.test(l)), 'confirmed plan order applied: ' + draft.plan.join(','));
ok(els.qinsheet._cls.has('hide'), 'sheet closes after confirm');
/* reopening from the top button works too */
threw = fire('click', btn({ qinopen: 'ALL' }));
ok(!threw && !els.qinsheet._cls.has('hide'), 'sheet reopens from the top button');
threw = fire('click', btn({ qinclose: '1' }));
ok(!threw && els.qinsheet._cls.has('hide'), 'Done closes the sheet');

/* DDx evidence from the applied findings puts ACS first */
const scored = CP2.DX.map(d => {
  let s = 0;
  (d.for || []).forEach(f => { if (draft.qa[cpq(f.id)] === 1) s += f.w; });
  (d.against || []).forEach(f => { if (draft.qa[cpq(f.id)] === 1) s -= f.w; });
  return { id: d.id, name: d.name, s };
}).sort((x, y) => y.s - x.s);
console.log('DDx from applied findings:', scored.slice(0, 3).map(x => x.name + '=' + x.s).join(' · '));
ok(scored[0].id === 'dx_acs', 'ACS suggested first, got ' + scored[0].name);

/* 3.9.1: «اطلب تخطيط وتروبونين» suggests ECG + troponin plan items and
   neither word is also listed as not matched */
threw = fire('click', btn({ qinopen: 'ALL' }));
els.qintext.value = 'اطلب تخطيط وتروبونين';
threw = fire('click', btn({ qinsuggest: '1' }));
ok(!threw, 'plan-order Suggest does not throw' + (threw ? ': ' + threw.message : ''));
const planHTML = els.qinsug.innerHTML;
ok(/ECG within 10 minutes/.test(planHTML), 'تخطيط suggests the ECG plan item');
ok(/Troponin/.test(planHTML), 'تروبونين suggests a troponin plan item');
ok(!/Not matched[^<]*(تخطيط|تروبونين)/.test(planHTML),
   'matched plan words are not listed as not matched: ' + planHTML.slice(-300));

console.log(checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
