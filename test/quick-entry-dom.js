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
 *  2. runs that inlined script against a stub document, renders the bar
 *     the way cpHist does, and drives the REAL captured input/click
 *     listeners with element objects parsed from the rendered HTML;
 *  3. fails if the display does not change: search "sweat" must filter
 *     and highlight Sweating, Clear must clear, the Arabic sentence must
 *     propose positive and negative findings, and Confirm must apply
 *     them through cpTap so the DDx evidence puts ACS first.
 */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const qinFile = fs.readFileSync(path.join(root, 'qin.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

/* ---- 1. bridge + inlined copy ---- */
ok(html.includes('window.QINAPP={get CP2(){return CP2},get draft(){return draft}'),
   'QINAPP bridge published from inside the app IIFE');
ok(!html.includes('<script src="qin.js">'), 'qin.js no longer loaded as external file');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const inline = scripts.find(s => s.includes('Quick finding entry'));
ok(!!inline, 'inlined quick-entry script present');
ok(inline && inline.includes(qinFile.trim()), 'inlined copy identical to qin.js');

/* ---- real Chest pain data ---- */
const main = scripts.reduce((a, b) => b.length > a.length ? b : a, '');
function braceEnd(src, i) { let d = 0, s = null, e = false; for (let k = i; k < src.length; k++) { const c = src[k]; if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; } if (c === '"' || c === "'" || c === '`') { s = c; continue; } if (c === '{' || c === '[' || c === '(') d++; else if (c === '}' || c === ']' || c === ')') { d--; if (!d) return k + 1; } } throw new Error('unbalanced'); }
const a = main.indexOf('var CPX=') + 8;
const CPX = eval('(' + main.slice(a, braceEnd(main, a)) + ')');
const CP2 = CPX['Chest pain'];
CP2.H.forEach(x => { if (x.gi !== undefined) x.group = CP2.HG[x.gi]; });
CP2.E.forEach(x => { if (x.gi !== undefined) x.group = CP2.ES[x.gi]; });
const draft = { cc: 'Chest pain', qa: {}, dn: '', du: 'Days', age: '58', sex: 'M' };
const cpq = id => CP2.P + '_' + id;

/* ---- stub DOM: element registry + captured listeners ---- */
const els = {};
function mkEl(id) {
  return els[id] || (els[id] = {
    id, innerHTML: '', textContent: '', value: '', checked: false, disabled: false,
    dataset: {}, classList: { add() {}, remove() {} },
    closest() { return null; }, querySelector() { return null; }, appendChild() {},
  });
}
const listeners = {};
const documentStub = {
  addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); },
  getElementById(id) { return els[id] || null; },
  createElement() { return mkEl('created' + Math.random()); },
  querySelector(sel) {
    const m = sel.match(/data-qinpick="(\d+)"/);
    if (m) return pickEls[+m[1]] || null;
    if (sel === '[data-qindur]') return durEl;
    return null;
  },
  querySelectorAll(sel) {
    if (sel === '[data-qinpick]') { const l = pickEls.filter(Boolean); l.forEach = Array.prototype.forEach; return l; }
    return [];
  },
};
let pickEls = [], durEl = null;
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
  cpHist() { histRenders++; renderBar(); },
  cpExam() {}, cpRefresh() {}, toast() {}, cfm() {}, syncDur() {},
};
const windowStub = { QINAPP };
vm.runInNewContext(inline, { window: windowStub, document: documentStub, console });
ok(typeof windowStub.qinBar === 'function', 'qinBar defined by inlined script');
ok(listeners.input && listeners.input.length === 1, 'input listener registered');
ok(listeners.click && listeners.click.length === 1, 'click listener registered');

function renderBar() {
  const h = windowStub.qinBar('H');
  mkEl('hist').innerHTML = h;
  /* cpHist re-renders the whole section: fresh empty result/suggestion
     boxes, then qinAfterRender repaints any active search */
  mkEl('qinresH').innerHTML = ''; mkEl('qinsug').innerHTML = '';
  if (typeof windowStub.qinAfterRender === 'function') windowStub.qinAfterRender('H');
  const ta = mkEl('qintext');
  const m = h.match(/<textarea id="qintext"[^>]*>([\s\S]*?)<\/textarea>/);
  ta.value = m ? m[1] : '';
  return h;
}
let barHTML = renderBar();
ok(barHTML.includes('data-qinsearch="H"'), 'search input rendered');
ok(barHTML.includes('data-qinsuggest'), 'Suggest findings button rendered');

/* ---- 2. search "sweat" filters + highlights, even though Sweating
        lives in a folded "More questions" section in the real form ---- */
const searchEl = {
  dataset: { qinsearch: 'H' }, value: 'sweat', id: '',
  closest(sel) { return sel === '.qinbar' ? barEl : null; },
};
const barEl = { querySelector: () => null, appendChild(b) { barEl.clearBtn = b; } };
let threw = fire('input', searchEl);
ok(!threw, 'input event does not throw' + (threw ? ': ' + threw.message : ''));
const resHTML = els.qinresH.innerHTML;
ok(resHTML.includes('matching'), 'search shows matching count: ' + resHTML.slice(0, 80));
ok(resHTML.includes('Sweating'), 'search finds Sweating');
ok(resHTML.includes('qinhit'), 'Sweating highlighted (qinhit)');
ok(resHTML.includes('data-cp="as_sweat"'), 'result is the real tappable chip');

/* ---- Clear clears ---- */
threw = fire('click', btn({ qinclear: 'H' }));
ok(!threw, 'Clear click does not throw' + (threw ? ': ' + threw.message : ''));
ok(els.qinresH.innerHTML === '', 'Clear empties results');
ok(!renderBar().includes('value="sweat"'), 'Clear empties the search box');

/* ---- 3. Arabic free text -> suggestions -> confirm -> ACS ---- */
renderBar();
els.qintext.value = 'ألم صدري ضاغط من ساعتين يمتد لليد اليسرى مع تعرق، لا ضيق نفس';
threw = fire('click', btn({ qinsuggest: '1' }));
ok(!threw, 'Suggest click does not throw' + (threw ? ': ' + threw.message : ''));
const sugHTML = els.qinsug.innerHTML;
ok(sugHTML.length > 0, 'suggestions rendered (display changed)');
ok(sugHTML.includes('data-qinpick='), 'suggestion checkboxes rendered');
ok(/pill neg">No/.test(sugHTML), 'negated finding proposed as No (لا ضيق نفس)');
ok(sugHTML.includes('data-qinapply'), 'Confirm selected rendered');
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

/* DDx evidence from the applied findings puts ACS first */
const scored = CP2.DX.map(d => {
  let s = 0;
  (d.for || []).forEach(f => { if (draft.qa[cpq(f.id)] === 1) s += f.w; });
  (d.against || []).forEach(f => { if (draft.qa[cpq(f.id)] === 1) s -= f.w; });
  return { id: d.id, name: d.name, s };
}).sort((x, y) => y.s - x.s);
console.log('DDx from applied findings:', scored.slice(0, 3).map(x => x.name + '=' + x.s).join(' · '));
ok(scored[0].id === 'dx_acs', 'ACS suggested first, got ' + scored[0].name);

console.log(checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
