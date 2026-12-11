/* 3.10.3 visual fixes from browser verification of the redesign. */
const fs = require('fs');
const idx = fs.readFileSync('index.html', 'utf8');
const i18n = fs.readFileSync('i18n.js', 'utf8');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const fix = idx.slice(idx.indexOf('3.10.3 visual fixes'));
ok(fix.length > 500, 'fix layer present at end of yl-redesign');

/* 1) nav geometry at phone widths: left:50% + translateX(-50%) +
      width:min(720px,100vw-16px) => spans [8, vw-8]; six flex:1 1 0
      min-width:0 buttons always fit inside. */
ok(/nav\{left:50%!important;right:auto!important;transform:translateX\(-50%\)!important;\s*width:min\(720px,calc\(100vw - 16px\)\)!important/.test(fix), 'nav centered, viewport-bounded, beats c3skin');
ok(/nav button\{flex:1 1 0!important;min-width:0!important\}/.test(fix), 'nav buttons shrink to fit');
for (const vw of [320, 360, 390, 500, 720, 1024]) {
  const w = Math.min(720, vw - 16);
  const left = vw / 2 - w / 2, right = left + w;
  const btn = (w - 16) / 6; /* nav padding 0 8px from c3skin */
  ok(left >= 8 - 0.01 && right <= vw - 8 + 0.01, `nav inside viewport @${vw}px (${left.toFixed(0)}..${right.toFixed(0)})`);
  ok(btn >= 44, `each of 6 tabs tappable @${vw}px (${btn.toFixed(0)}px)`);
}

/* 2) positive chip filled violet/white, beats c3skin soft !important */
ok(/\.chip\.on\{background:#5B4BE0!important;color:#fff!important/.test(fix), 'positive chip filled #5B4BE0 white text');
ok(/\.chip\.neg\{[^}]*--neg-soft/.test(idx), 'negative chip stays grey-blue');

/* 3) header opaque blurred bar */
ok(/header\{background:color-mix\(in srgb,var\(--card\) 90%,transparent\)!important;/.test(fix) &&
   /header\{[^}]*backdrop-filter:blur\(16px\)/.test(fix) &&
   /header\{[^}]*border-bottom:1px solid var\(--line\)!important/.test(fix), 'header opaque blurred with edge');

/* 4) strip fade narrowed so readable text is not hidden */
ok(fix.includes('calc(100% - 18px)') && !/\.blk\.fr\{[^}]*46px/.test(fix), 'chip strip mask fade 18px, not 46px');
ok(/\.blkw::before,\.blkw::after\{width:26px!important/.test(fix), 'chevron overlay 26px, not 48px');
ok(fix.includes('var(--acc) 12%') && !fix.includes('var(--acc) 30%'), 'chevron gradient light');

/* 5) selected red-flag row tinted; delete-all red */
ok(/\.gi\.red\.on\{background:var\(--bad-soft\)!important/.test(fix), 'selected red-flag row danger-tinted');
ok(/#v-bk \.danger \.btn\{background:var\(--bad-soft\)!important;color:var\(--bad\)!important/.test(fix), 'delete-all button red, not violet');

/* Arabic name without shadda everywhere */
ok(!idx.includes('سجّلك') && !i18n.includes('سجّلك') && !i18n.includes('سجّل<span'), 'no shadda in app name, header included');
ok(idx.includes('سجلك') && i18n.includes('سجلك'), 'سجلك present');

const V = (idx.match(/var APPV="([^"]+)"/) || [])[1];
ok(/^3\.(10|11|12)\.\d+$/.test(V), 'version on 3.10/3.11/3.12 line, got ' + V); /* merge 3.12: version line advanced */
console.log(`redesign-fixes: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
