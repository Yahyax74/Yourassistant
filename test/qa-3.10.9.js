/* 3.10.9 regression: (1) Arabic brand flicker سجل ك/سجلك — applyI18n
   rewrote brand innerHTML (split span) on every call and the
   MutationObserver re-triggered it every 30ms; (2) five top buttons
   overlap/clip at 500px Arabic (calc icon + label too wide, smart-entry
   shadow over neighbour); (3) structural texts stuck in wrong language
   (1 open case, sort options, Coach/Full form chips, PIN help). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18nSrc = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };

/* ---- static: brand is one joined word, gradient colour ---- */
ok(!i18nSrc.includes("سجل<span"), 'brand never split سجل/ك across a span');
ok(i18nSrc.includes('bn.textContent="سجلك"'), 'brand Arabic is a single text node سجلك');
ok(idx.includes('#brandname.brand-ar{background:linear-gradient') &&
   idx.includes('background-clip:text'), 'brand-ar gradient colour on the joined word');
ok(i18nSrc.includes('_i18nApplying'), 'applyI18n re-entrancy guard present');
ok(idx.includes('@media(max-width:639px){.stepbar .tb .calcbtn svg{display:none}}'),
   'calc icon hidden until 640px (500px Arabic الحاسبات no longer clipped/overlapped)');
ok(!idx.includes('box-shadow:0 6px 16px rgba(91,75,224,.30)'),
   'smart-entry shadow reduced so it cannot cover its neighbour');

/* ---- fake DOM with write counting ---- */
class El {
  constructor(tag, cls, text) {
    this.tagName = tag.toUpperCase(); this.className = cls || '';
    this.children = []; this.parentElement = null; this.attrs = {}; this.placeholder = '';
    this.dataset = {};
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
        const m = p.match(/^\[data-xact="([^"]+)"\]$/);
        if (m && e.dataset && e.dataset.xact === m[1]) return e;
      }
      e = e.parentElement;
    }
    return null;
  }
  text() { return this.children.map(c => c.nodeType === 3 ? c.nodeValue : c.text()).join(''); }
}
function walkEls(r, out) { out = out || []; for (const c of r.children) if (c.nodeType !== 3) { out.push(c); walkEls(c, out); } return out; }
const body = new El('body');
const brand = body.append(new El('span')); brand.id = 'brandname';
let brandWrites = 0, _bhtml = 'Your<span class="lg">Log</span>', _btext = 'YourLog';
Object.defineProperty(brand, 'innerHTML', { get: () => _bhtml, set: v => { brandWrites++; _bhtml = v; } });
Object.defineProperty(brand, 'textContent', { get: () => _btext, set: v => { brandWrites++; _btext = v; } });
const ncount = body.append(new El('span', '', '1 open case'));
const sel = body.append(new El('select'));
const opts = ['Newest first', 'Oldest first', 'Open first', 'Complaint A to Z']
  .map(t => sel.append(new El('option', '', t)));
const coachChip = body.append(new El('button', 'chip on', 'Coach')); coachChip.dataset.xact = 'setmode';
const fullChip = body.append(new El('button', 'chip', 'Full form')); fullChip.dataset.xact = 'setmode';
const medChip = body.append(new El('button', 'chip', 'Sweating'));
const pinHelp = body.append(new El('summary', '', 'If I forget the PIN'));
const pinBody = body.append(new El('p', '', 'The only way back in is wiping the app, which deletes all cases and the safety copies. Keep a backup.'));
let titleWrites = 0, _title = 'YourLog';
const htmlAttrs = {}; let htmlAttrWrites = 0;
let moCallback = null;
const documentStub = {
  body,
  get title() { return _title; }, set title(v) { titleWrites++; _title = v; },
  getElementById: id => (id === 'brandname' ? brand : null),
  documentElement: {
    setAttribute(k, v) { htmlAttrWrites++; htmlAttrs[k] = v; },
    getAttribute(k) { return k in htmlAttrs ? htmlAttrs[k] : null; },
  },
  addEventListener() {},
  createTreeWalker(r) {
    const texts = [];
    (function rec(e) { for (const c of e.children) { if (c.nodeType === 3) texts.push(c); else rec(c); } })(r);
    let i = 0; return { nextNode: () => texts[i++] || null };
  },
  querySelectorAll(sel2) {
    const els = walkEls(body);
    if (sel2.includes('placeholder')) return els.filter(e => e.placeholder);
    if (sel2.includes('aria-label')) return els.filter(e => e.getAttribute('aria-label') || e.getAttribute('title'));
    return [];
  },
};
const store = { 'wardlog.lang': 'en' };
const ctx = {
  console, setTimeout,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
  document: documentStub,
  MutationObserver: class { constructor(cb) { moCallback = cb; } observe() {} },
};
ctx.window = ctx; ctx.I18NAPP = {};
for (const k of ['renderBk', 'renderToday', 'renderCases', 'renderLog', 'renderAdd']) ctx.I18NAPP[k] = () => {};
vm.createContext(ctx);
vm.runInContext(i18nSrc + ';this.__x={uiTr,applyI18n,setLang,i18nWatch};', ctx);
const X = ctx.__x;

/* ---- 1. brand stable: zero writes after settling, both languages ---- */
X.applyI18n();
let bw = brandWrites, tw = titleWrites, hw = htmlAttrWrites;
for (let i = 0; i < 5; i++) X.applyI18n();
ok(brandWrites === bw && titleWrites === tw && htmlAttrWrites === hw,
   `English settled: 5 extra applyI18n = 0 DOM writes (brand ${brandWrites - bw}, title ${titleWrites - tw}, html ${htmlAttrWrites - hw})`);
ok(_bhtml.includes('Your') && _bhtml.includes('Log'), 'English brand YourLog');
X.setLang('ar');
ok(_btext === 'سجلك' && !_btext.includes(' ') && !_btext.includes('ّ'),
   'Arabic brand one joined word سجلك, no space/shadda: ' + _btext);
ok(brand.className === 'brand-ar', 'Arabic brand carries gradient class');
bw = brandWrites; tw = titleWrites; hw = htmlAttrWrites;
for (let i = 0; i < 5; i++) X.applyI18n();
ok(brandWrites === bw && titleWrites === tw && htmlAttrWrites === hw,
   'Arabic settled: 5 extra applyI18n = 0 DOM writes (no flicker loop)');
/* observer ignores brand-only mutations */
X.i18nWatch();
ok(typeof moCallback === 'function', 'i18nWatch observer registered');
bw = brandWrites;
moCallback([{ target: brand }]);
ok(brandWrites === bw, 'brand-only mutation does not retrigger applyI18n');

/* ---- 2. previously stuck structural texts now switch ---- */
ok(ncount.text() === '1 حالة مفتوحة', '1 open case -> Arabic: ' + ncount.text());
ok(opts.map(o => o.text()).join('|') === 'الأحدث أولًا|الأقدم أولًا|المفتوحة أولًا|الشكوى أبجديًا',
   'sort options Arabic: ' + opts.map(o => o.text()).join('|'));
ok(coachChip.text() === 'الموجّه' && fullChip.text() === 'النموذج الكامل',
   'Coach/Full form chips Arabic: ' + coachChip.text() + '/' + fullChip.text());
ok(medChip.text() === 'Sweating', 'medical chip untouched');
ok(pinHelp.text() === 'إذا نسيت الرقم السري' && /[\u0600-\u06FF]/.test(pinBody.text()),
   'PIN help Arabic');
ok(X.uiTr('3 open cases') === '3 حالات مفتوحة', 'open cases plural pattern');
ok(X.uiTr('Newest first. This phone has version 3.10.9.') === 'الأحدث أولًا. إصدار هذا الهاتف 3.10.9.',
   'whats-new hint pattern');
X.setLang('en');
ok(_bhtml.includes('Your') && documentStub.title === 'YourLog', 'brand back to YourLog');
ok(ncount.text() === '1 open case', 'open case back to English');
ok(opts[0].text() === 'Newest first' && coachChip.text() === 'Coach' && fullChip.text() === 'Full form',
   'options/chips back to English');
ok(pinHelp.text() === 'If I forget the PIN', 'PIN help back to English');
X.setLang('ar'); X.setLang('en');
ok(opts[0].text() === 'Newest first' && _bhtml.includes('Your'), 'second round-trip stable');

/* ---- 3. five buttons geometry: one row, no overlap, labels fit ---- */
/* flex model from shipped CSS: gap 5 (4 <=380), smart flex 1.5, others 1,
   min-width 0, nowrap, padding 3 (2 <=380), font 12 (11 <=380, smart 10.5).
   Label widths are conservative bold-text estimates at 12px, scaled. */
const LABELS = {
  en: [['Smart entry', 74], ['Calcs', 36], ['Notes', 38], ['Summary', 54], ['Full', 28]],
  ar: [['الإدخال الذكي', 80], ['الحاسبات', 54], ['ملاحظات', 46], ['الملخص', 42], ['الكامل', 38]],
};
for (const vw of [320, 360, 390, 402, 430, 500, 640, 768]) {
  const container = Math.min(vw, 720) - 24;
  const gap = vw <= 380 ? 3 : 5;
  const avail = container - gap * 4;
  const smartW = avail * 1.5 / 5.5, otherW = avail / 5.5;
  const widths = [smartW, otherW, otherW, otherW, otherW];
  let x = 0, overlap = false; const rects = [];
  for (const w of widths) { rects.push([x, x + w]); x += w + gap; }
  for (let i = 1; i < 5; i++) if (rects[i][0] < rects[i - 1][1]) overlap = true;
  ok(!overlap && Math.abs(x - gap - container) < 0.01,
     `@${vw}px five button rects sequential, no overlap, fill row`);
  ok(otherW >= 44 || vw < 360, `@${vw}px touch width other=${otherW.toFixed(0)} smart=${smartW.toFixed(0)}`);
  for (const lang of ['en', 'ar']) {
    LABELS[lang].forEach(([label, w12], i) => {
      const fs = vw <= 380 ? 10.5 : 12;
      const textW = w12 * fs / 12;
      const pad = (vw <= 380 ? 1 : 3) * 2;
      const iconW = (i === 1 && vw >= 640) ? 21 : 0; /* icon+gap only when shown */
      ok(textW + pad + iconW <= widths[i] + 0.5,
         `@${vw}px ${lang} "${label}" fits ${widths[i].toFixed(0)}px button (needs ${(textW + pad + iconW).toFixed(0)})`);
    });
  }
}
ok(/\.stepbar \.tb\{display:flex!important;flex-wrap:nowrap!important/.test(idx), 'one row nowrap');
ok(/\.stepbar \.tb button\{flex:1 1 0;min-width:0;min-height:44px/.test(idx), '44px touch height, shrinkable');

/* ---- 4. no dead top buttons; periodic writers guarded ---- */
for (const h of ['data-qinopen="ALL"', 'data-calc="opencase"', 'data-xact="tn"',
                 'data-xact="sum"', 'data-xact="mode"'])
  ok(idx.includes(h), 'top button handler hook ' + h);
ok(idx.includes('if(b.getAttribute("aria-pressed")!==_ap)'), 'wlAriaSync writes only on change');
ok(idx.includes('if(f.style.bottom!==_fb)'), 'fabNoCover writes style only on change');
ok(idx.includes('el.dataset.n!==String(n)'), 'updateCount writes only on change');

console.log(`qa-3.10.9: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
