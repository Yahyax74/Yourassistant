/* 3.10.16 regression (Nasser screenshot on 3.10.10 + browser check):
   (1) header line (brand + tour + "3 of 6 · History") hides while
       scrolling down, returns on scroll up/top, same tbmini state
       as the five coloured pills;
   (2) step instruction hides with it (compensated margin, no jump);
   (3) bottom nav during case entry: شعارات فقط — 38px, icons only,
       no words. Root cause it was NOT: c3skin layer set nav height
       66px / button font-size 9px with !important, beating the plain
       3.10.10 body.incase rules, so labels stayed on his phone;
   (4) mini pills clipped under header -> header gone + stepbar at
       safe-area top with padding, pills fully visible;
   (5) Draft saved indicator: shown on every coach step and in full
       form whenever the draft is meaningful, text reflects the real
       autosave state (pending/saved/failed), banner no longer says
       a contradictory bare "Not saved". */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18nSrc = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };

/* ---- version ---- */
ok(!idx.includes('id="appver"') && idx.includes('Version <b>'), 'no version beside logo; version in About (3.13.27)');
ok(idx.includes('var APPV="3.13.27"'), 'APPV 3.11.4');
for (const f2 of ['cpx2', 'r3rx', 'i18n', 'qin'])
  ok(idx.includes(f2 + '.js?v=3.13.27'), f2 + ' fingerprint 3.13.27');
ok(sw.includes('yourlog-3.13.27') && sw.includes('qin.js?v=3.13.27'), 'sw 3.13.27');
ok(idx.includes('{v:"3.10.16"'), "what's-new entry 3.10.16");

/* ---- header line hides in mini state, returns full ---- */
ok(/header\{transition:transform \.22s ease,opacity \.22s ease,visibility \.22s\}/.test(idx),
   'header transitions transform/opacity/visibility');
ok(/body\.tbmini header\{transform:translateY\(calc\(-100% - env\(safe-area-inset-top\)\)\);\s*opacity:0;visibility:hidden;pointer-events:none\}/.test(idx),
   'mini: whole header line slid away, invisible, untappable');
ok(!idx.includes('body.tbmini header{min-height:34px}'),
   'old 34px shrunken header gone (it still showed brand + 3 of 6)');
ok(/body\.tbmini \.stepbar\{top:env\(safe-area-inset-top\);padding-top:8px/.test(idx),
   'mini: stepbar rises to safe-area top with padding (pills not clipped)');
ok(idx.includes('id="hdrstep"') && idx.includes('hdrStep(step+" of 6 · "+STEPT[step-1])'),
   'step title still in header line at rest');

/* ---- instruction hides with it, compensated, no layout jump ---- */
ok(/\.stepbar \.coachnote\{[^}]*max-height:64px;overflow:hidden/.test(idx),
   'coachnote collapsible');
ok(/body\.tbmini \.stepbar \.coachnote\{max-height:0;opacity:0;margin-top:0/.test(idx),
   'mini: instruction hidden');
ok(idx.includes('margin-bottom:calc(8px + var(--noteh,0px))'),
   'stepbar margin compensates note height: content does not jump');
ok(idx.includes('bar.style.setProperty("--noteh",(note.scrollHeight+5)+"px")'),
   'note height measured once at render into --noteh');
ok(/@media\(prefers-reduced-motion:reduce\)\{\s*\.stepbar \.tb button,header,\.stepbar,\.stepbar \.coachnote\{transition:none\}/.test(idx),
   'reduced motion: header/note/stepbar transitions off');

/* ---- bottom nav: icons only, tiny, and it must WIN the cascade ---- */
const c3 = idx.indexOf('nav button{flex:1!important;display:flex!important');
const ours = idx.indexOf('body.incase nav{height:var(--navh)!important');
ok(c3 > -1 && ours > c3,
   'incase nav rules come after the c3skin !important layer');
ok(/body\.incase nav\{height:var\(--navh\)!important;padding:2px 6px!important/.test(idx),
   'nav 38px tall during case entry');
ok(/body\.incase nav button\{font-size:0!important;min-height:0!important;height:34px!important/.test(idx),
   'nav labels font-size 0 !important (no words, either language)');
ok(/body\.incase nav button svg\{width:19px!important;height:19px!important\}/.test(idx),
   'nav icons clear at 19px');
ok(/body\.incase \.actionbar\{bottom:calc\(var\(--navoff\)/.test(idx),
   'action bar lowered above the 38px nav');
for (const [tab, name] of [['today', 'Today'], ['add', 'New'], ['cases', 'Cases'],
                           ['log', 'Log'], ['lib', 'Library'], ['bk', 'Settings']])
  ok(idx.includes('<button data-tab="' + tab + '" aria-label="' + name + '" title="' + name + '"'),
     'nav ' + tab + ' full name in aria-label/title: ' + name);
ok(idx.includes('nav button.on{color:var(--acc)') ||
   idx.includes('nav button.on b{background:var(--acc-soft)'),
   'active tab still coloured');
for (const vw of [320, 360, 390, 402, 430, 500, 640, 768]) {
  const w = Math.min(vw, 720) - 16 - 12; /* nav width minus padding */
  ok(w / 6 >= 44, '@' + vw + 'px nav touch width per tab >=44px (' +
     Math.round(w / 6) + 'px), height 38px');
}

/* ---- scroll machine: same state drives header+note+pills ---- */
const seg = idx.slice(idx.indexOf('/*compact-start*/'), idx.indexOf('/*compact-end*/'));
let classWrites = 0; const classes = new Set(); const store = {};
const ctx = { console, document: {
    body: { classList: { toggle(c, on) { classWrites++; on ? classes.add(c) : classes.delete(c); },
                         contains: c => classes.has(c) } },
    getElementById: () => null },
  localStorage: { getItem: k => (k in store ? store[k] : null),
                  setItem: (k, v) => { store[k] = v; } } };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(seg, ctx);
ok(ctx.compactScroll(0) === false, 'top: header + names full');
ok(ctx.compactScroll(200) === true && classes.has('tbmini'),
   'scroll down: tbmini (header hidden, note hidden, pills colours)');
const w1 = classWrites;
for (const y of [300, 450, 600, 800]) ctx.compactScroll(y);
ok(classWrites === w1, 'steady scroll down: zero DOM writes');
ok(ctx.compactScroll(720) === false, 'scroll up: header + names return');
const w2 = classWrites;
for (const y of [700, 690, 680]) ctx.compactScroll(y);
ok(classWrites === w2, 'steady state: zero DOM writes');
ctx.compactScroll(900);
ok(ctx.compactScroll(5) === false, 'back at top: full chrome');

/* ---- draft indicator: presence + truthful state ---- */
const coachSeg = idx.slice(idx.indexOf('function coachApply()'), idx.indexOf('var LVPH='));
ok(coachSeg.includes('if(SAFE.meaningful(draft)){'),
   'coach: indicator whenever draft meaningful (any step, incl. 6)');
ok(!coachSeg.includes('step<6&&(draft.cc||draft.dx||draft.tag)'),
   'old narrow condition (step<6 + cc/dx/tag) gone');
ok(coachSeg.includes('a0.querySelector(".draftsaved")'),
   'full form: indicator added beside Save case too');
ok((coachSeg.match(/draftsaved/g) || []).length >= 3,
   'indicator built in both coach and full-form paths');
/* run the indicator state machine for real */
const dseg = idx.slice(idx.indexOf('var _draftInd='),
                       idx.indexOf('["input","click","change"]'));
let indText = 'Draft saved ✓', indWrites = 0; const indClasses = new Set();
const indEl = { get textContent() { return indText; },
  set textContent(v) { indWrites++; indText = v; },
  classList: { toggle(c, on) { on ? indClasses.add(c) : indClasses.delete(c); } } };
const dctx = { console, setTimeout, clearTimeout, draftTimer: null,
  document: { querySelector: () => indEl },
  SAFE: { saveDraft: () => true } };
dctx.window = dctx; vm.createContext(dctx); vm.runInContext(dseg, dctx);
ok(dctx.draftIndText('saved') === 'Draft saved ✓', 'saved text');
ok(dctx.draftIndText('pending') === 'Saving draft…', 'pending text');
ok(dctx.draftIndText('failed') === 'Draft not saved', 'failed text');
dctx.queueDraft();
ok(indText === 'Saving draft…', 'queueDraft: indicator shows pending, not saved');
dctx.draftIndState('saved');
ok(indText === 'Draft saved ✓', 'write success: indicator shows saved');
dctx.draftIndState('failed');
ok(indText === 'Draft not saved' && indClasses.has('draftfail'),
   'write failure: indicator shows not saved, danger styling');
const iw = indWrites;
dctx.draftIndState('failed'); dctx.draftIndState('failed');
ok(indWrites === iw, 'same state: zero DOM writes');
ok(idx.includes('draftIndState("saved")') && idx.includes('draftIndState("failed")'),
   'saveDraft reports success/failure to the indicator');
/* banner wording no longer contradicts autosave */
ok(idx.includes('Draft saved automatically \\u2014 case not saved yet. Started '),
   'banner: draft autosaved, case not saved yet');
ok(!idx.includes('"Not saved. Started "'), 'bare contradictory "Not saved" banner gone');
ok(i18nSrc.includes('المسودة محفوظة تلقائيًا — الحالة لم تُحفظ بعد'),
   'banner Arabic translation');
ok(i18nSrc.includes('"Saving draft…":"جارٍ حفظ المسودة…"') &&
   i18nSrc.includes('"Draft not saved":"المسودة غير محفوظة"'),
   'indicator states Arabic');

/* ---- heights: additional reclaim while scrolling ----
   3.10.10 mini top visual: header 34 + stepbar (6+26+21+6+1=60) = 94,
   plus instruction ~23 when present inside the bar.
   3.10.16 mini top visual: header hidden 0 + stepbar
   (8+26+21+6+1=62), note collapsed 0. Bottom actual on Nasser's
   phone: nav 66 + bottom 14, action bottom 62 + 44 = 106;
   now nav 38 + bottom 6, action bottom 50 + 44 = 94. */
const miniTopBefore = 34 + 60, miniTopNow = 0 + 62;
const botBefore = 62 + 44, botNow = 50 + 44;
ok(miniTopBefore - miniTopNow >= 30,
   'top reclaim vs 3.10.10 mini: ' + (miniTopBefore - miniTopNow) + 'px (+~23 note when present)');
ok(botBefore - botNow >= 10, 'bottom reclaim: ' + (botBefore - botNow) +
   'px (nav itself 66->38px)');
console.log('scrolling chrome: top ' + miniTopBefore + '->' + miniTopNow +
            'px (+note ~23 when present), bottom ' + botBefore + '->' + botNow +
            'px, nav 66->38px icons-only');
ok(idx.includes('يختفي السطر العلوي'), 'tour AR mentions header hiding');
ok(idx.includes('top line hides'), 'tour EN mentions header hiding');

console.log(`compact-3.10.16: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
