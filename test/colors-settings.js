/* 3.10.7: colour as wayfinding + organised Settings + Smart entry rename.
   Nasser: keep the calm redesign, bring back the colours that
   distinguished sections and gave the app life; organise Settings;
   rename اكتب النتائج to الإدخال الذكي / Smart entry with the five
   top buttons in one row always. Presentation only. */
const fs = require('fs');
const idx = fs.readFileSync('index.html', 'utf8');
const qin = fs.readFileSync('qin.js', 'utf8');
const i18n = fs.readFileSync('i18n.js', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
let n = 0, f = 0; const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };

const css = idx.slice(idx.indexOf('3.10.7: colour returns'));
ok(css.length > 3000, '3.10.7 colour layer present at end of yl-redesign');

/* ---- one token set, light + dark + auto ---- */
const TOKENS = ['pat','cc','hist','pmh','psh','fh','lab','img','vit','exam',
  'ddx','dx','plan','fu','nt','lp','lib','calc','task'];
for (const t of TOKENS) {
  const hits = (css.match(new RegExp('--c-' + t + ':', 'g')) || []).length;
  ok(hits === 3, `--c-${t} defined light+dark+auto (${hits})`);
}
function lum(hex) {
  const c = hex.match(/\w\w/g).map(h => parseInt(h, 16) / 255)
    .map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
}
function ratio(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
function mix(hex, pct, bg) { /* pct% of hex over bg, like color-mix */
  const a = hex.match(/\w\w/g).map(h => parseInt(h, 16));
  const b = bg.match(/\w\w/g).map(h => parseInt(h, 16));
  return a.map((v, i) => Math.round(v * pct / 100 + b[i] * (1 - pct / 100))
    .toString(16).padStart(2, '0')).join('').toUpperCase();
}
const lightBlock = css.slice(0, css.indexOf('html[data-theme=dark]'));
const darkBlock = css.slice(css.indexOf('html[data-theme=dark]'), css.indexOf('@media(prefers-color-scheme:dark)'));
for (const t of TOKENS) {
  const L = (lightBlock.match(new RegExp('--c-' + t + ':#([0-9A-F]{6})')) || [])[1];
  const D = (darkBlock.match(new RegExp('--c-' + t + ':#([0-9A-F]{6})')) || [])[1];
  ok(!!L && ratio(L, 'FFFFFF') >= 4.5, `light --c-${t} #${L} on card contrast ${L && ratio(L, 'FFFFFF').toFixed(2)}`);
  ok(!!L && ratio(L, mix(L, 6, 'FFFFFF')) >= 4.5, `light --c-${t} on its 6% tint contrast ${L && ratio(L, mix(L, 6, 'FFFFFF')).toFixed(2)}`);
  ok(!!D && ratio(D, '1D1A2E') >= 4.5, `dark --c-${t} #${D} on dark card contrast ${D && ratio(D, '1D1A2E').toFixed(2)}`);
}

/* ---- sections read their colour from --sec ---- */
for (const [cls, tok] of [['t-pat','c-pat'],['t-cc','c-cc'],['t-hist','c-hist'],
  ['t-pmh','c-pmh'],['t-psh','c-psh'],['t-fh','c-fh'],['t-lab','c-lab'],
  ['t-img','c-img'],['t-vit','c-vit'],['t-exam','c-exam'],['t-ddx','c-ddx'],
  ['t-dx','c-dx'],['t-plan','c-plan'],['t-fu','c-fu'],['t-nt','c-nt'],['t-lp','c-lp']])
  ok(css.includes(`.card.${cls}{--sec:var(--${tok})}`), `${cls} -> --${tok}`);
ok(css.includes('.card.t-red{--sec:var(--bad)}'), 'red flags stay danger red');
ok(/\.card\[class\*="t-"\]\{border-inline-start:5px solid var\(--sec/.test(css), 'section side border in section colour');
ok(css.includes('color-mix(in srgb,var(--sec,var(--acc)) 6%,var(--card))'), 'section tint is only 6%, not a coloured background');
ok(/>summary h2[^{]*\{color:var\(--sec/.test(css), 'section heading in section colour');
ok(css.includes('.card[class*="t-"] .bdg{'), 'count badge in section colour');
ok(css.includes('#qinsug .qinsec[data-part="History"]{color:var(--c-hist)}') &&
   css.includes('#qinsug .qinsec[data-part="Examination"]{color:var(--c-exam)}') &&
   css.includes('#qinsug .qinsec[data-part="Plan"]{color:var(--c-plan)}') &&
   css.includes('#qinsug .qinsec[data-part="Red flags"]{color:var(--bad)}'),
   'Smart entry group headings carry section colours');
ok(qin.includes('class="lbl xl qinsec" data-part="'), 'qin group headings tagged with their section');
ok(css.includes('.pills button.on{background:var(--st') &&
   css.includes('.pillnames button:nth-child(3){--st:var(--c-hist)}'),
   'steps coloured per section');
ok(css.includes('nav button[data-tab="lib"]{--tab:var(--c-lib)}') &&
   /nav button\.on\{color:var\(--tab/.test(css), 'nav icons/active tab coloured');
ok(css.includes('.untile{border-inline-start:5px solid var(--ec'), 'library tile colour edge restored');
ok(css.includes('.dxmeter i{background:linear-gradient(90deg,var(--c-ddx),var(--acc))}'),
   'DDx meter indigo');

/* ---- chip semantics unchanged ---- */
ok(/\.chip\.on\{background:#5B4BE0!important;color:#fff!important/.test(idx), 'positive chip still filled violet');
ok(idx.includes('.chip.on::before{content:"✓ "}'), 'positive chip still ✓');
ok(/\.chip\.neg\{[^}]*--neg-soft/.test(idx) && idx.includes('.chip.neg::before{content:"✕ "'),
   'negative chip still grey-blue ✕');
ok(css.includes('.pill.neg{background:var(--neg-soft)!important;color:var(--neg)!important}'),
   'No pill grey-blue, not violet');
ok(css.includes('.pill.red{background:var(--bad-soft)!important;color:var(--bad)!important}') &&
   qin.includes('<span class="pill red">⚠ Flag</span>'), 'flag pill danger red');

/* ---- Settings: organised groups, danger last, nothing lost ---- */
const bk = idx.slice(idx.indexOf('function renderBk0()'), idx.indexOf('function renderBk()'));
const order = ['Appearance and language', 'Case form', 'Your data', 'Security', 'About', 'Danger zone'];
let last = -1;
for (const g of order) {
  const at = bk.indexOf('bkSec("' + g + '"');
  ok(at > last, `settings group "${g}" in order`);
  last = at;
}
for (const k of ['look', 'form', 'data', 'lock', 'about', 'danger'])
  ok(bk.includes('"' + k + '"') && css.includes(`#v-bk .g-${k}{--gc:`), `settings group ${k} has its colour`);
ok(idx.includes('class="setic"') && idx.includes('class="secn"') && idx.includes('class="secs"'),
   'group icon + title + description markup');
ok((idx.match(/<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1\.8"/g) || []).length >= 6,
   'six group icons');
for (const ctl of ['data-lang', 'g("theme"', 'g("fs"', 'data-xact="setmode"',
  'data-xact="exportpick"', 'data-act="share-json"', 'id="impbtn"', 'data-xact="hoopen"',
  'data-clear="snaps"', 'data-clear="trash"', 'data-clear="drafts"', 'data-clear="cases"',
  'data-xact="wnopen"', 'id="updnow"', 'fwCardHTML()', 'lockHTML()', 'appearanceHTML()'])
  ok(idx.includes(ctl) || i18n.includes(ctl), 'settings control kept: ' + ctl);
ok(idx.includes('data-xact="lkset"') && idx.includes('data-xact="lkchg"'), 'lock controls kept');
ok(!bk.includes('bkSec("Writing"') && !bk.includes('bkSec("Your cases"') &&
   !bk.includes('bkSec("Appearance"'), 'old settings groups gone');
ok(!i18n.includes('<div class="sec">Language</div>'), 'language card inside its group, no stray heading');

/* ---- rename: Smart entry / الإدخال الذكي, old name only in history ---- */
const wnStart = idx.indexOf('var WN=['), wnEnd = idx.indexOf('];', wnStart);
const idxNow = idx.slice(0, wnStart) + idx.slice(wnEnd);
ok(!idxNow.includes('اكتب النتائج') && !idxNow.includes('Type findings'),
   'old name absent from current UI (historical What\'s new kept)');
ok(!qin.includes('اكتب النتائج') && !qin.includes('Type findings'), 'old name absent from qin.js');
ok(!i18n.includes('اكتب النتائج') && !i18n.includes('Type findings'), 'old name absent from i18n.js');
ok(idx.includes('✎ Smart entry') && qin.includes('<b>Smart entry</b>') &&
   qin.includes('aria-label","Smart entry"'), 'Smart entry on button, sheet title, aria');
ok(i18n.includes('"Smart entry":"الإدخال الذكي"') &&
   i18n.includes('"✎ Smart entry":"✎ الإدخال الذكي"'), 'Arabic name الإدخال الذكي in i18n');
ok(idx.includes('الإدخال الذكي'), 'Arabic name in tour / What\'s new');

/* ---- five top buttons, one row ---- */
const calcAt = idx.indexOf('data-calc="opencase"');
const tb = idx.slice(idx.lastIndexOf('<span class="tb">', calcAt), idx.indexOf('</span></div>', calcAt));
ok((tb.match(/<button/g) || []).length === 5, 'exactly five top buttons in coach bar');
for (const b of ['✎ Smart entry', '>Calcs</button>', '>Notes</button>', '>Summary</button>', '>Full</button>'])
  ok(tb.includes(b), 'top row short label ' + b);
ok(tb.includes('aria-label="Notes"') && tb.includes('aria-label="Full form"') &&
   tb.includes('aria-label="Calculators"') && tb.includes('aria-label="Smart entry"'),
   'full names kept in aria-label where they add meaning');
ok(!tb.includes('lbl-short') && !tb.includes('lbl-long') && !tb.includes('Tasks &amp; Notes'),
   'one short label each, no short/long pair, no Tasks & Notes');
ok(/\.stepbar \.tb\{display:flex!important;flex-wrap:nowrap!important/.test(css),
   'top row flex nowrap — never wraps');
ok(/\.stepbar \.tb button\{flex:1 1 0;min-width:0;min-height:44px/.test(css),
   'buttons share width, min-width:0, 44px touch height');
ok(css.includes('.stepbar .tb .qinopen{flex:1.5 1 0;'), 'Smart entry wider and distinct');
ok(!css.includes('.lbl-long{') && !css.includes('.lbl-short{'),
   'no lbl-short/lbl-long display rules anywhere (names cannot blank/clip)');
for (const vw of [320, 360, 390, 402, 430, 500, 640, 768]) { /* main padding 12px each side */
  const inner = vw - 24, gap = vw <= 380 ? 4 : 5;
  const unit = (inner - 4 * gap) / 5.5, smart = unit * 1.5;
  ok(unit >= 48 && smart >= 72, `one row fits @${vw}px (button ${unit.toFixed(0)}px, Smart entry ${smart.toFixed(0)}px)`);
}
ok(idx.includes('Switch to Coach') && (idx.match(/data-qinopen="ALL"/g) || []).length === 2,
   'Smart entry present in full-form bar beside Switch to Coach');

/* ---- microphone removed, restorable ---- */
ok(qin.includes('var QIN_MIC=false;'), 'dictation disabled behind QIN_MIC flag');
ok(qin.includes('QIN_MIC&&(window.SpeechRecognition'), 'mic button only rendered when flag on');
ok(qin.includes('if(!QIN_MIC)return;'), 'mic handler inert while disabled');
ok(qin.includes('new SR()') && qin.includes('rec.start()'), 'speech logic kept intact for future return');
ok(!idxNow.includes('تملي') && !idxNow.includes('typed/dictated'), 'tour no longer mentions dictation');

/* ---- version stamps ---- */
const V = (idx.match(/var APPV="([^"]+)"/) || [])[1];
ok(V === '3.13.27', 'version 3.13.27, got ' + V);
ok(!idx.includes('id="appver"') && idx.includes('Version <b>') && sw.includes('yourlog-' + V), 'version in About only + SW cache');
for (const f of ['cpx2.js', 'r3rx.js', 'i18n.js', 'qin.js'])
  ok(idx.includes(f + '?v=' + V) && sw.includes(f + '?v=' + V), f + ' stamped ' + V);

console.log(`colors-settings: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
