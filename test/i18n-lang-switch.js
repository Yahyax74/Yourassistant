/* 3.10.8 regression: (1) top-button names blanked at 400-639px by two
   conflicting lbl-short/lbl-long rules, long labels clipped at wide
   widths; (2) language switch was one-way (static chrome stuck in
   Arabic); (3) Smart-entry duration saved to draft but not reflected
   in the duration field/unit; (4) Settings groups collapsed by
   default (Nasser). */
const fs = require('fs');
const vm = require('vm');
const idx = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const i18nSrc = fs.readFileSync(__dirname + '/../i18n.js', 'utf8');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };

/* ---- 1. label cascade at every width ---- */
const styles = [...idx.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
ok(!/(^|[}\n])\.lbl-(short|long)\{/.test(styles), 'no global lbl-short/lbl-long rules left');
const rules = [];
let order = 0;
(function parse(css, media) {
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i); if (open < 0) break;
    const head = css.slice(i, open).trim();
    let depth = 1, j = open + 1;
    while (j < css.length && depth) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
    const body = css.slice(open + 1, j - 1);
    if (head.startsWith('@media')) parse(body, head);
    else if (/\.lbl-(short|long)/.test(head)) {
      const disp = (body.match(/display\s*:\s*([a-z-]+)/) || [])[1];
      if (disp) for (const sel of head.split(','))
        rules.push({ sel: sel.trim(), disp, media, order: order++,
                     spec: (sel.match(/\./g) || []).length });
    }
    i = j;
  }
})(styles.replace(/\/\*[\s\S]*?\*\//g, ''), null);
function displayAt(cls, vw) {
  let best = null;
  for (const r of rules) {
    if (!r.sel.endsWith('.' + cls)) continue;
    if (r.media) {
      const mn = r.media.match(/min-width:\s*(\d+)px/), mx = r.media.match(/max-width:\s*(\d+)px/);
      if (mn && vw < +mn[1]) continue;
      if (mx && vw > +mx[1]) continue;
    }
    if (!best || r.spec > best.spec || (r.spec === best.spec && r.order > best.order)) best = r;
  }
  return best ? best.disp : 'inline';
}
for (const vw of [320, 360, 390, 402, 430, 500, 640, 768, 960, 1200]) {
  const sh = displayAt('lbl-short', vw), lo = displayAt('lbl-long', vw);
  ok(sh === 'inline' && lo === 'inline',
     `@${vw}px no lbl display rule can hide a name (short=${sh}, long=${lo})`);
}
ok(!idx.includes('class="lbl-short"') && !idx.includes('class="lbl-long"'),
   'buttons carry a single short label, no short/long spans');
for (const b of ['✎ Smart entry', '>Calcs</button>', '>Notes</button>', '>Summary</button>', '>Full</button>'])
  ok(idx.includes(b), 'visible short label ' + b);
ok(idx.includes('<div class="sheethead"><b>Notes</b>'), 'sheet title is Notes');
ok(/@media\(max-width:639px\)\{\.stepbar \.tb \.calcbtn svg\{display:none\}\}/.test(idx),
   'calc icon hidden on narrow widths so الحاسبات/Calcs fits unclipped');
ok(/\.stepbar \.tb\{display:flex!important;flex-wrap:nowrap!important/.test(idx),
   'five buttons still one row (nowrap)');

/* ---- fake DOM (same pattern as i18n-structural) ---- */
class El {
  constructor(tag, cls, text) {
    this.tagName = tag.toUpperCase(); this.className = cls || '';
    this.children = []; this.parentElement = null; this.attrs = {}; this.placeholder = '';
    if (text != null) this.appendText(text);
  }
  appendText(t) { const x = { nodeType: 3, nodeValue: t, parentElement: this }; this.children.push(x); return x; }
  append(el) { el.parentElement = this; this.children.push(el); return el; }
  getAttribute(a) { return a in this.attrs ? this.attrs[a] : null; }
  setAttribute(a, v) { this.attrs[a] = v; }
  closest(sel) {
    let e = this; const parts = sel.split(',').map(s => s.trim());
    while (e) {
      for (const p of parts) {
        if (p[0] === '.' && (e.className || '').split(/\s+/).includes(p.slice(1))) return e;
        if (p[0] === '#' && e.id === p.slice(1)) return e;
      }
      e = e.parentElement;
    }
    return null;
  }
  text() { return this.children.map(c => c.nodeType === 3 ? c.nodeValue : c.text()).join(''); }
}
function walkEls(root, out) {
  out = out || [];
  for (const c of root.children) if (c.nodeType !== 3) { out.push(c); walkEls(c, out); }
  return out;
}
const body = new El('body');
const nav = body.append(new El('nav'));
const navBtns = ['Today', 'New', 'Cases', 'Log', 'Library', 'Settings']
  .map(t => nav.append(new El('button', '', t)));
const bar = body.append(new El('div', 'stepbar'));
const topBtns = ['✎ Smart entry', 'Calcs', 'Notes', 'Summary', 'Full']
  .map(t => bar.append(new El('button', '', t)));
topBtns[0].setAttribute('aria-label', 'Smart entry');
topBtns[0].setAttribute('title', 'Smart entry');
const heads = ['Step 1 of 6: Patient', 'Appearance and language', 'Case form',
               'Your data', 'Security', 'About', 'Danger zone', 'Interface language',
               'Next: Complaint', 'Save now']
  .map(t => body.append(new El('h2', '', t)));
const chip = body.append(new El('button', 'chip', 'Sweating'));
const sum = body.append(new El('div', 'sumtext', 'History'));
const inp = body.append(new El('input')); inp.placeholder = 'Search code or complaint';
const brandEl = { innerHTML: 'Your<span class="lg">Log</span>', textContent: 'YourLog', className: '', attrs: {},
  getAttribute(a) { return a in this.attrs ? this.attrs[a] : null; },
  setAttribute(a, v) { this.attrs[a] = v; } };
const htmlAttrs = {};
const documentStub = {
  body, title: 'YourLog',
  getElementById: id => (id === 'brandname' ? brandEl : null),
  documentElement: { setAttribute(k, v) { htmlAttrs[k] = v; }, getAttribute(k) { return k in htmlAttrs ? htmlAttrs[k] : null; } },
  addEventListener() {},
  createTreeWalker(root) {
    const texts = [];
    (function rec(e) { for (const c of e.children) { if (c.nodeType === 3) texts.push(c); else rec(c); } })(root);
    let i = 0; return { nextNode: () => texts[i++] || null };
  },
  querySelectorAll(sel) {
    const els = walkEls(body);
    if (sel.includes('placeholder')) return els.filter(e => e.placeholder);
    if (sel.includes('aria-label')) return els.filter(e => e.getAttribute('aria-label') || e.getAttribute('title'));
    return [];
  },
};
const store = { 'wardlog.lang': 'en' };
const rendered = [];
const ctx = {
  console,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
  document: documentStub, MutationObserver: undefined,
};
ctx.window = ctx;
ctx.I18NAPP = {};
for (const k of ['renderBk', 'renderToday', 'renderCases', 'renderLog', 'renderAdd'])
  ctx.I18NAPP[k] = () => rendered.push(k);
vm.createContext(ctx);
vm.runInContext(i18nSrc + ';this.__x={uiTr,applyI18n,setLang,uiLang};', ctx);
const X = ctx.__x;
const AR = /[\u0600-\u06FF]/;

/* short + long names exist in both languages */
for (const [en, ar] of [['✎ Smart entry', '✎ الإدخال الذكي'], ['Calcs', 'الحاسبات'],
  ['Calculators', 'الحاسبات'], ['Notes', 'ملاحظات'], ['Tasks & Notes', 'ملاحظات'],
  ['Summary', 'الملخص'], ['Full', 'الكامل'], ['Full form', 'النموذج الكامل']])
  ok(X.uiTr(en) === ar, `label ${en} -> ${ar}`);

/* ---- 2. language switch there and back, twice ---- */
function expectArabic(tag) {
  ok(navBtns.map(b => b.text()).join() === 'اليوم,جديد,الحالات,السجل,المكتبة,الإعدادات',
     tag + ' nav Arabic: ' + navBtns.map(b => b.text()).join());
  ok(topBtns.map(b => b.text()).join('|') ===
     '✎ الإدخال الذكي|الحاسبات|ملاحظات|الملخص|الكامل',
     tag + ' top buttons Arabic short names: ' + topBtns.map(b => b.text()).join('|'));
  ok(topBtns[0].getAttribute('aria-label') === 'الإدخال الذكي' &&
     topBtns[0].getAttribute('title') === 'الإدخال الذكي', tag + ' aria/title Arabic');
  ok(heads[0].text() === 'الخطوة 1 من 6: المريض' && AR.test(heads[1].text()) &&
     heads[6].text() === 'منطقة الخطر', tag + ' headings Arabic');
  ok(AR.test(inp.placeholder), tag + ' placeholder Arabic');
  ok(brandEl.textContent === 'سجلك' && documentStub.title === 'سجلك',
     tag + ' brand سجلك');
  ok(htmlAttrs.dir === 'rtl' && htmlAttrs.lang === 'ar', tag + ' dir/lang rtl/ar');
  ok(chip.text() === 'Sweating' && sum.text() === 'History', tag + ' medical/summary untouched');
}
function expectEnglish(tag) {
  ok(navBtns.map(b => b.text()).join() === 'Today,New,Cases,Log,Library,Settings',
     tag + ' nav back to English: ' + navBtns.map(b => b.text()).join());
  ok(topBtns.map(b => b.text()).join('|') ===
     '✎ Smart entry|Calcs|Notes|Summary|Full',
     tag + ' top buttons back to English');
  ok(topBtns[0].getAttribute('aria-label') === 'Smart entry' &&
     topBtns[0].getAttribute('title') === 'Smart entry', tag + ' aria/title back to English');
  ok(heads[0].text() === 'Step 1 of 6: Patient' && heads[1].text() === 'Appearance and language' &&
     heads[6].text() === 'Danger zone' && heads[8].text() === 'Next: Complaint',
     tag + ' headings back to English');
  ok(inp.placeholder === 'Search code or complaint', tag + ' placeholder back to English');
  ok(brandEl.innerHTML.includes('Your') && documentStub.title === 'YourLog', tag + ' brand YourLog');
  ok(htmlAttrs.dir === 'ltr' && htmlAttrs.lang === 'en', tag + ' dir/lang ltr/en');
  ok(chip.text() === 'Sweating' && sum.text() === 'History', tag + ' medical/summary untouched');
}
X.applyI18n(); expectEnglish('initial en:');
X.setLang('ar'); expectArabic('en->ar:');
X.setLang('en'); expectEnglish('ar->en:');
X.setLang('ar'); expectArabic('en->ar again:');
X.setLang('en'); expectEnglish('ar->en again:');
ok(rendered.length >= 20, 'setLang re-renders via bridge each switch (' + rendered.length + ')');

/* ---- 3. duration reflects into field + unit ---- */
const syncSrc = idx.slice(idx.indexOf('function syncDur(){'));
const syncFn = syncSrc.slice(0, syncSrc.indexOf('\n }') + 3);
const dnnum = { value: '' };
const duBtns = ['Hours', 'Days', 'Weeks', 'Months', 'Years'].map(u => ({
  dataset: { v: u }, attrs: {}, on: u === 'Days',
  classList: { toggle(c, on) { if (c === 'on') this._o = on; } },
  setAttribute(k, v) { this.attrs[k] = v; },
}));
duBtns.forEach(b => { b.classList._o = b.on; });
const dctx = {
  console, DURU: ['Hours', 'Days', 'Weeks', 'Months', 'Years'],
  DURMAX: { Hours: 72, Days: 60, Weeks: 52, Months: 60, Years: 40 },
  draft: { dn: '2', du: 'Hours' },
  $: sel => (sel === '#dnnum' ? dnnum : null),
  document: { querySelectorAll: sel => (sel.includes('data-seg="du"') ? duBtns : []) },
};
vm.createContext(dctx);
vm.runInContext(syncFn + ';syncDur();', dctx);
ok(dnnum.value === '2', 'duration number field shows 2 (was stuck at 0): ' + dnnum.value);
ok(duBtns[0].classList._o === true && duBtns[1].classList._o === false &&
   String(duBtns[0].attrs['aria-pressed']) === 'true',
   'duration unit seg switches Days -> Hours');
ok(idx.includes('A().draft.dn=String(FREE.res.duration.value)') ||
   fs.readFileSync(__dirname + '/../qin.js', 'utf8').includes('A().syncDur'),
   'Smart entry confirm calls syncDur after setting draft duration');

/* ---- 4. Settings groups collapsed by default ---- */
const bkFn = idx.slice(idx.indexOf('var bkOpen={}'), idx.indexOf('function foldState()'));
const bctx = { console, esc: s => String(s) };
vm.createContext(bctx);
vm.runInContext(bkFn + ';this.__bk={bkSec,get open(){return bkOpen},set open(v){bkOpen=v}};', bctx);
for (const [t, k, sub] of [['Appearance and language', 'look', 'Theme, text size and interface language'],
  ['Case form', 'form', 'How a case is entered'], ['Your data', 'data', 'Backup'],
  ['Security', 'lock', 'App lock'], ['About', 'about', 'Version'],
  ['Danger zone', 'danger', 'Delete']]) {
  const h = bctx.__bk.bkSec(t, '<div class="card">CTL-' + k + '</div>', k, sub);
  ok(h.startsWith('<details class="setgrp g-' + k + '"') && !h.includes(' open>') &&
     !/<details[^>]*\bopen\b/.test(h), `settings group ${k} collapsed by default`);
  ok(h.includes('<summary class="sec">') && h.includes('class="setic"') &&
     h.includes(t) && h.includes(sub) && h.includes('class="setchev"'),
     `settings group ${k} summary shows icon+name+description+chevron while folded`);
  ok(h.includes('CTL-' + k), `settings group ${k} controls present in DOM`);
}
bctx.__bk.open = { look: true };
ok(/<details class="setgrp g-look"[^>]* open>/.test(
     bctx.__bk.bkSec('Appearance and language', 'x', 'look', 's')),
   'opened group survives internal re-render (language switch)');
ok(idx.includes('if(t==="bk"){if(prev!=="bk")bkOpen={};renderBk()}'),
   'entering Settings resets groups to collapsed');
ok(idx.includes('d.dataset.setgrp)bkOpen[d.dataset.setgrp]=d.open'),
   'toggle records group open state');
ok(idx.includes('details.setgrp[open]>summary .setchev{transform:rotate(180deg)}') &&
   idx.includes('summary.sec::-webkit-details-marker{display:none}'),
   'chevron rotates on open, native marker hidden');
ok(i18nSrc.includes('data-lang') && idx.includes('bkSec("Appearance and language"') && idx.includes('appearanceHTML()'),
   'language controls live inside the (folded) Appearance group');

console.log(`i18n-lang-switch: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
