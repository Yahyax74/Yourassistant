/* 3.11.4 regression (Nasser screenshot, deferred until the smart-plan
   round finished): "Next: Final" wrapped onto two lines and spilled
   out of its 40px button frame in the Back/Cancel/Draft saved/Next
   bar; the step is now called Management, longer still. Root cause:
   every action button was flex:1, so all four split the bar equally
   and the longest label wrapped. Fix: action labels never wrap;
   Back/Cancel/draft take only the width their text needs and the
   primary Next/Save gets the rest; below 640px the step suffix
   (.nxstep) hides so the button reads Next / التالي, with the full
   "Next: Management" kept in aria-label/title (the header already
   shows "5 of 6 · Review"). Narrow phones also get tighter padding
   and gaps so even Back+Cancel+draft+Next fits at 320px. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18n = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };

/* ---- version ---- */
ok(!idx.includes('id="appver"') && idx.includes('Version <b>'), 'no version beside logo; version in About (3.13.27)');
ok(idx.includes('var APPV="3.13.27"'), 'APPV 3.11.4');
for (const f2 of ['cpx2', 'r3rx', 'planlink', 'i18n', 'qin'])
  ok(idx.includes(f2 + '.js?v=3.13.27'), f2 + ' fingerprint 3.13.27');
ok(sw.includes('yourlog-3.13.27') && sw.includes('qin.js?v=3.13.27'), 'sw 3.13.27');
ok(idx.includes('{v:"3.11.4"'), "what's-new entry 3.11.4");
ok(idx.includes('{v:"3.11.0"'), "what's-new entry 3.11.0 kept");

/* ---- label structure: short word + hideable suffix, full aria ---- */
ok(idx.includes('data-xact="next" aria-label="Next: \'+STEPS[step]+\'" title="Next: \'+STEPS[step]+\'">Next<span class="nxstep">: \'+STEPS[step]+\'</span></button>'),
   'Next button: Next + .nxstep suffix, full name in aria-label/title');
ok((idx.match(/>Save<span class="nxstep">/g) || []).length === 2,
   'Save button (coach step 6 + Full form): Save + .nxstep suffix');
ok(!idx.includes('>Next: \'+STEPS[step]+\'</button>'),
   'old bare "Next: <step>" label gone');
ok(idx.includes('var STEPS=["Patient","Complaint","History","Exam","Review","Management"]'),
   'step names unchanged (Management longest)');

/* ---- CSS: never wrap, smarter flex, suffix hidden on phones ---- */
ok(/\.actionbar \.btn\{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0\}/.test(idx),
   'action labels one line, never wrap out of the frame');
ok(/body\.incase \.actionbar \.btn\{flex:1 1 auto\}/.test(idx),
   'primary Next/Save takes the remaining width');
ok(/body\.incase \.actionbar \.btn\.s\{flex:0 1 auto\}/.test(idx),
   'Back/Cancel take only the width their text needs');
ok(/@media\(max-width:639px\)\{\.actionbar \.nxstep\{display:none\}\}/.test(idx),
   'step suffix hidden below 640px (phones read Next / التالي)');
ok(/@media\(max-width:430px\)\{\s*body\.incase \.actionbar \.in\{gap:6px\}\s*body\.incase \.actionbar \.btn\{padding:8px 8px!important\}\s*\.actionbar \.btn\.draftsaved\{padding:8px 7px!important\}\s*\}/.test(idx),
   'narrow phones: tighter gaps/padding so four buttons fit');
/* compact chrome untouched */
ok(idx.includes(':root{--navh:38px;--navoff:6px;--actgap:7px;--acth:40px}'),
   'shared compact vars unchanged (38px nav, 7px gap, 40px buttons)');
ok(/body\.incase nav button\{font-size:0!important/.test(idx),
   'bottom nav still icons-only during entry');

/* ---- i18n: suffix and aria translate both ways ---- */
const ctx = vm.createContext({
  console, localStorage: { getItem: () => '', setItem: () => {} },
  document: { addEventListener: () => {}, documentElement: { setAttribute: () => {}, getAttribute: () => null } },
  window: {}, MutationObserver: undefined,
});
vm.runInContext(i18n + ';this.__x={UIAR,uiTr};', ctx);
const X = ctx.__x;
ok(X.uiTr('Next') === 'التالي', 'Next -> التالي');
ok(X.uiTr(': Management') === ': الخطة', 'suffix ": Management" -> ": الخطة"');
ok(X.uiTr('Next: Management') === 'التالي: الخطة', 'aria "Next: Management" -> التالي: الخطة');
ok(X.uiTr('Save') === 'حفظ', 'Save -> حفظ');
ok(X.uiTr('case') === 'حالة', 'suffix " case" -> حالة');
ok(X.uiTr('changes') === 'التغييرات', 'suffix " changes" -> التغييرات');
ok(X.uiTr('Save changes') === 'حفظ التغييرات', 'aria "Save changes" translates');
ok(X.uiTr('Back') === 'رجوع' && X.uiTr('Cancel') === 'إلغاء', 'Back/Cancel translate');

/* ---- geometry: no wrap, no clip, every width/language/combo ----
   Conservative text widths (px) at 13.5px/700 for buttons and
   11.5px for the draft indicator, Inter / Noto Kufi Arabic. */
const T = {
  en: { back: 36, cancel: 50, draft: 92, next: 36, nextFull: 128, save: 36, saveFull: 96 },
  ar: { back: 36, cancel: 38, draft: 104, next: 40, nextFull: 92, save: 32, saveFull: 92 },
};
for (const vw of [320, 360, 390, 402, 430, 500, 640, 768]) {
  const bar = Math.min(vw, 720) - 16;
  const narrow = vw <= 430;
  const pad = narrow ? 16 : 24;        /* button horizontal padding */
  const dpad = narrow ? 14 : 18;       /* draft horizontal padding */
  const gap = narrow ? 6 : 8;
  const suffix = vw >= 640;            /* .nxstep visible */
  for (const lang of ['en', 'ar']) {
    const t = T[lang];
    const combos = [
      ['step1 next', [], suffix ? t.nextFull : t.next],
      ['back+draft+next', [t.back + pad, t.draft + dpad], suffix ? t.nextFull : t.next],
      ['back+cancel+draft+next', [t.back + pad, t.cancel + pad, t.draft + dpad], suffix ? t.nextFull : t.next],
      ['back+cancel+draft+save', [t.back + pad, t.cancel + pad, t.draft + dpad], suffix ? t.saveFull : t.save],
      ['full cancel+draft+save', [t.cancel + pad, t.draft + dpad], suffix ? t.saveFull : t.save],
    ];
    for (const [name, secs, primText] of combos) {
      const gaps = gap * secs.length;
      const secW = secs.reduce((a, b) => a + b, 0);
      const primAvail = bar - gaps - secW;
      ok(primAvail >= primText + pad,
         '@' + vw + 'px ' + lang + ' ' + name + ': primary label fits one line (' +
         (primText + pad) + 'px needed, ' + primAvail + 'px available)');
    }
  }
}

console.log(`next-label-3.11.4: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
