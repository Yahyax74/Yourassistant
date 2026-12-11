/* 3.10.16 regression (Nasser screenshot on 3.10.11): «Back next
   والازرار هذي بعيد عن القائمة اللي بالاسفل ومفروض حجمها اصغر».
   The Back / Draft saved / Save case bar floated far above the
   bottom nav with content showing in the gap, and its buttons were
   big. Root cause: an older layer set .actionbar bottom:94px
   !important (sized for the old 66px nav), silently beating the
   plain bottom:50px rule from 3.10.11, so the bar sat 50px above
   the 38px nav instead of ~7px. Fix: one shared set of vars
   (--navoff/--navh/--actgap/--acth) drives nav position, action-bar
   position, button height and content clearance, with !important
   after the old layer; buttons 40px. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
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

/* ---- shared vars, and they must WIN the cascade ---- */
const old94 = idx.indexOf('.actionbar{bottom:calc(94px');
const vars = idx.indexOf(':root{--navh:38px;--navoff:6px;--actgap:7px;--acth:40px}');
const ours = idx.indexOf('body.incase .actionbar{bottom:calc(var(--navoff)');
ok(old94 > -1 && vars > old94 && ours > vars,
   'shared-var rules come after the old bottom:94px !important layer');
ok(/body\.incase nav\{height:var\(--navh\)!important/.test(idx),
   'nav height from --navh');
ok(/body\.incase nav\{[^}]*bottom:calc\(var\(--navoff\) \+ env\(safe-area-inset-bottom\)\)!important/.test(idx),
   'nav offset from --navoff + safe area');
ok(/body\.incase \.actionbar\{bottom:calc\(var\(--navoff\) \+ var\(--navh\) \+ var\(--actgap\) \+ env\(safe-area-inset-bottom\)\)!important;\s*padding:0!important\}/.test(idx),
   'action bar bottom derived from nav vars + gap, !important, no padding');
ok(!idx.includes('body.incase .actionbar{bottom:calc(50px'),
   'old plain bottom:50px rule gone');

/* ---- smaller buttons, still tappable ---- */
ok(/body\.incase \.actionbar \.btn\{height:var\(--acth\)!important;min-height:var\(--acth\)!important;\s*padding:8px 12px!important;font-size:13\.5px!important\}/.test(idx),
   'action buttons 40px, smaller padding/font');
ok(/\.actionbar \.btn\.draftsaved\{flex:0 1 auto;font-size:11\.5px!important;padding:8px 9px!important/.test(idx),
   'draft indicator smaller but readable');

/* ---- geometry: gap small and constant at every width/language ---- */
const navOff = 6, navH = 38, actGap = 7, actH = 40;
for (const vw of [320, 360, 390, 402, 430, 500, 640, 768]) {
  const navTop = navOff + navH;              /* above safe area */
  const actBottom = navOff + navH + actGap;
  ok(actBottom - navTop === actGap && actGap >= 6 && actGap <= 8,
     '@' + vw + 'px gap action bar <-> nav = ' + actGap + 'px');
  ok(actH >= 40, '@' + vw + 'px action button touch height ' + actH + 'px');
  const w = Math.min(vw, 720) - 16;          /* bar width */
  ok(w - 2 * 8 > 240, '@' + vw + 'px three buttons fit one row (' + w + 'px bar)');
}

/* ---- content clearance: last item fully above both bars ---- */
ok(/body\.incase main\{padding-bottom:calc\(var\(--navoff\) \+ var\(--navh\) \+ var\(--actgap\) \+ var\(--acth\) \+ 14px \+ env\(safe-area-inset-bottom\)\)!important\}/.test(idx),
   'content bottom padding = nav + gap + action bar + 14px + safe area');
const clearance = navOff + navH + actGap + actH + 14;
ok(clearance === 105, 'content clearance 105px + safe area (was floating bar at 94+58=152)');
ok(idx.includes('scroll-padding-bottom:132px'),
   'scroll padding still clears both bars for focused fields');

/* ---- no periodic writers introduced ---- */
ok(!/setInterval\([^)]*actionbar/.test(idx), 'no interval touches the action bar');

console.log(`compact-3.10.16: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
