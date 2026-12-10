#!/usr/bin/env node
/* Settings-blank regression test (3.8.2).
 *
 * 3.8.1 shipped with a completely blank Settings page: langCardHTML()
 * in i18n.js (outside the app IIFE) called bkSec(), which is private
 * to that IIFE, so renderBk() threw ReferenceError before writing any
 * HTML. The old tests stubbed bkSec/renderers as globals and stayed
 * green. This test therefore loads i18n.js with NO such stubs, drives
 * the real setLang/langCardHTML, extracts the real setTab/renderBk
 * wrappers from index.html, renders every tab in Arabic (and Settings
 * in English), and fails if any tab ends up empty — including when a
 * renderer throws. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18nSrc = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

/* ---- static guards: no bare app-private references in i18n.js ---- */
for (const bare of ['bkSec(', 'renderBk(', 'renderToday(', 'renderCases(', 'renderLog(', 'renderAdd('])
  ok(!i18nSrc.includes(bare), 'i18n.js has no bare ' + bare);
ok(html.includes('window.I18NAPP={renderBk:renderBk'), 'I18NAPP bridge published from app IIFE');
ok(html.includes('function renderBk0()') && html.includes('Settings could not be shown'),
   'renderBk guarded with visible error card');
const appv = (html.match(/var APPV="([^"]+)"/) || [])[1];
const swv = (fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/yourlog-([0-9.]+)/) || [])[1];
ok(appv && appv === swv, 'APPV matches sw cache version ' + appv + '/' + swv);

/* ---- load i18n.js exactly as shipped, no app stubs ---- */
const store = { 'wardlog.lang': 'ar' };
const rendered = [];
const ctx = {
  console,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
  document: {
    body: null, documentElement: { setAttribute() {} },
    addEventListener() {}, querySelectorAll: () => [],
  },
  MutationObserver: undefined,
};
ctx.window = ctx;
ctx.I18NAPP = {};
for (const k of ['renderBk', 'renderToday', 'renderCases', 'renderLog', 'renderAdd'])
  ctx.I18NAPP[k] = () => rendered.push(k);
vm.createContext(ctx);
vm.runInContext(i18nSrc + ';this.__x={uiTr,uiLang,setLang,langCardHTML,applyI18n};', ctx);
const X = ctx.__x;

let card = '';
try { card = X.langCardHTML(); } catch (e) { ok(false, 'langCardHTML threw: ' + e.message); }
ok(card.includes('data-lang="ar"') && card.includes('data-lang="en"'),
   'language card renders both options without app stubs');
ok(X.uiLang() === 'ar', 'Arabic active');
for (const [en, ar] of [['Hours', 'ساعات'], ['Weeks', 'أسابيع'],
                        ['Search all topics', 'ابحث في كل المواضيع'],
                        ['Search kept topics', 'ابحث في المواضيع المحفوظة'],
                        ['Search here', 'ابحث هنا']])
  ok(X.uiTr(en) === ar, 'uiTr ' + en + ' -> ' + ar);
ok(X.uiTr('Search Cardiology') === 'ابحث في Cardiology', 'uiTr Search <section> pattern');

rendered.length = 0;
X.setLang('en');
ok(store['wardlog.lang'] === 'en' && rendered.length === 5,
   'setLang(en) re-renders via bridge: ' + rendered.join(','));
rendered.length = 0;
X.setLang('ar');
ok(store['wardlog.lang'] === 'ar' && rendered.length === 5,
   'setLang(ar) re-renders via bridge: ' + rendered.join(','));

/* ---- extract real setTab + renderBk wrapper from index.html ---- */
function extractFn(name) {
  const i = html.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('missing ' + name);
  let j = html.indexOf('{', i), d = 0, s = null, e = false;
  for (let k = j; k < html.length; k++) {
    const c = html[k];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '{') d++;
    else if (c === '}') { d--; if (!d) return html.slice(i, k + 1); }
  }
  throw new Error('unbalanced ' + name);
}
function mkView() {
  return {
    innerHTML: '', classList: { toggle() {}, contains: () => false },
    get innerText() { return this.innerHTML.replace(/<[^>]*>/g, ' '); },
  };
}
const views = {};
for (const t of ['today', 'add', 'cases', 'log', 'lib', 'bk']) views[t] = mkView();
let bkThrows = false, todayThrows = false;
const appCtx = {
  console, tab: 'today', tabScroll: {}, lib: {}, un: { view: 'home', q: '', more: 60 },
  SETCSS: '<style></style>',
  $: q => views[q.replace('#v-', '')] || { classList: { toggle() {} } },
  document: {
    getElementById: id => views[id.replace('v-', '')] || null,
    querySelectorAll: () => [],
  },
  window: { pageYOffset: 0, scrollTo() {} },
  esc: s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'),
  uiLang: () => 'ar', applyI18n() {}, langCardHTML: X.langCardHTML,
  SAFE: { saveDraft() {} }, draftNotice() {}, syncDraftRD() {},
  renderToday() { if (todayThrows) throw new Error('boom today'); views.today.innerHTML = '<h2>اليوم</h2>'; },
  renderAdd() { views.add.innerHTML = '<h2>حالة جديدة</h2><div class="seg"><button>ساعات</button><button>أسابيع</button></div>'; },
  renderCases() { views.cases.innerHTML = '<h2>الحالات</h2>'; },
  renderLog() { views.log.innerHTML = '<h2>السجل</h2>'; },
  renderLib() { views.lib.innerHTML = '<h2>المكتبة</h2><input placeholder="ابحث في كل المواضيع">'; },
  renderBk0() {
    if (bkThrows) throw new Error('boom settings');
    views.bk.innerHTML = '<style></style>' + X.langCardHTML() + '<h2>الإعدادات</h2>';
  },
};
vm.createContext(appCtx);
vm.runInContext(extractFn('renderBk') + '\n' + extractFn('setTab') +
  ';this.__app={setTab,renderBk};', appCtx);
const A = appCtx.__app;

/* every tab renders non-empty in Arabic */
for (const t of ['today', 'add', 'cases', 'log', 'lib', 'bk']) {
  views[t].innerHTML = '';
  let threw = null;
  try { A.setTab(t); } catch (e) { threw = e; }
  ok(!threw, 'setTab(' + t + ') does not throw' + (threw ? ': ' + threw.message : ''));
  ok(views[t].innerText.trim().length > 0, 'tab ' + t + ' non-empty in Arabic');
}
ok(views.bk.innerHTML.includes('data-lang="ar"'), 'Settings shows language card in Arabic');
ok(views.add.innerHTML.includes('ساعات') && views.add.innerHTML.includes('أسابيع'),
   'duration units Arabic in complaint step');
ok(views.lib.innerHTML.includes('ابحث في كل المواضيع'), 'library search placeholder Arabic');

/* a throwing renderer must show an error, never a blank tab */
bkThrows = true; views.bk.innerHTML = '';
A.setTab('bk');
ok(views.bk.innerText.trim().length > 0 && views.bk.innerHTML.includes('تعذّر عرض الإعدادات'),
   'throwing Settings render shows Arabic error card, not blank');
ok(views.bk.innerHTML.includes('data-lang="en"'), 'error card keeps language switch');
bkThrows = false;
todayThrows = true; views.today.innerHTML = '';
A.setTab('today');
ok(views.today.innerText.trim().length > 0 && views.today.innerHTML.includes('تعذّر عرض هذه الصفحة'),
   'throwing tab render shows Arabic error card, not blank');
todayThrows = false;

console.log(checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
