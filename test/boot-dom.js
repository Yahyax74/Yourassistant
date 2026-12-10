#!/usr/bin/env node
/* Boot regression (3.10.1): 3.10.0 redesign CSS was inserted with real
 * newlines inside a single-quoted JS string in printCopy(), so the whole
 * main script died with SyntaxError: header/nav rendered (static HTML)
 * but content stayed empty and tabs were dead. Static string checks in
 * redesign.js stayed green. This test (1) compiles every inline and
 * external script exactly as shipped, (2) asserts the redesign style is
 * a real <style> element, not inside a script, and (3) drives the real
 * setTab() through all six tabs on a DOM stub, failing if any tab ends
 * up hidden or empty. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

/* ---- 1) every shipped script must at least parse ---- */
const scriptRanges = [];
let m;
const re = /<script([^>]*)>([\s\S]*?)<\/script>/g;
while ((m = re.exec(html))) {
  scriptRanges.push([m.index, m.index + m[0].length]);
  const src = (m[1].match(/src="([^"?]+)/) || [])[1];
  const code = src ? fs.readFileSync(path.join(root, src), 'utf8') : m[2];
  try { new vm.Script(code, { filename: src || 'inline' }); ok(true, 'parses ' + (src || 'inline@' + m.index)); }
  catch (e) { ok(false, 'parses ' + (src || 'inline@' + m.index) + ': ' + e.message); }
}

/* ---- 2) redesign CSS is a real style element ---- */
const ri = html.indexOf('<style id="yl-redesign">');
ok(ri > -1, 'yl-redesign style present');
ok(ri > -1 && !scriptRanges.some(([a, b]) => ri > a && ri < b),
   'yl-redesign is not inside a <script> (the 3.10.0 bug)');

/* ---- 3) drive real setTab through all tabs ---- */
function extractFn(name) {
  const i = html.indexOf('function ' + name + '(');
  if (i < 0) return null;
  let depth = 0, j = html.indexOf('{', i);
  for (let k = j; k < html.length; k++) {
    if (html[k] === '{') depth++;
    else if (html[k] === '}' && --depth === 0) return html.slice(i, k + 1);
  }
  return null;
}
const setTabSrc = extractFn('setTab');
ok(!!setTabSrc, 'setTab extracted');

function el(id) {
  const cls = new Set(id.startsWith('v-') && id !== 'v-today' ? ['hide'] : []);
  return {
    id, innerHTML: '', textContent: '', dataset: {},
    get innerText() { return this.innerHTML.replace(/<[^>]*>/g, ''); },
    classList: {
      toggle(c, on) { on ? cls.add(c) : cls.delete(c); },
      contains(c) { return cls.has(c); },
    },
    setAttribute() {}, removeAttribute() {},
  };
}
const tabs = ['today', 'add', 'cases', 'log', 'lib', 'bk'];
const els = {};
for (const t of tabs) els['v-' + t] = el('v-' + t);
els['actionbar'] = el('actionbar'); els['unlive'] = el('unlive');
const navBtns = tabs.map(t => { const b = el('nav-' + t); b.dataset.tab = t; return b; });
const fill = id => () => { els[id].innerHTML = '<div class="card">content</div>'; };
const ctx = {
  console, setTimeout, tab: 'today', tabScroll: {},
  window: { pageYOffset: 0, scrollTo() {}, console },
  document: {
    getElementById: id => els[id] || null,
    querySelectorAll: s => (s === 'nav button' ? navBtns : []),
  },
  $: s => els[s.slice(1)],
  SAFE: { saveDraft() {} },
  renderToday: fill('v-today'), renderAdd: fill('v-add'),
  renderCases: fill('v-cases'), renderLog: fill('v-log'),
  renderLib: fill('v-lib'), renderBk: fill('v-bk'),
  syncDraftRD() {}, draftNotice() {}, esc: s => String(s),
  lib: {}, un: { view: 'home' },
};
ctx.window.window = ctx.window;
vm.createContext(ctx);
vm.runInContext(setTabSrc + ';this.__setTab=setTab;', ctx);
for (const t of tabs) {
  let threw = null;
  try { ctx.__setTab(t); } catch (e) { threw = e; }
  ok(!threw, 'setTab ' + t + ' does not throw' + (threw ? ': ' + threw.message : ''));
  ok(!els['v-' + t].classList.contains('hide'), 'tab ' + t + ' visible');
  ok(els['v-' + t].innerHTML.trim().length > 0, 'tab ' + t + ' not empty');
  ok(tabs.filter(x => x !== t).every(x => els['v-' + x].classList.contains('hide')),
     'only ' + t + ' visible');
}

console.log(`boot-dom: ${checks - fails}/${checks} passed`);
process.exit(fails ? 1 : 0);
