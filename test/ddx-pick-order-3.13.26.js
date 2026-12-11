#!/usr/bin/env node
/* 3.13.27: DDx pick list uses the same ranking order as Most likely /
 * Do not miss (best match first) and explains the intentional difference:
 * pick list = every diagnosis for the complaint; suggestions = only
 * those the entered findings support. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }
ok(html.includes('APPV="3.13.27"') && !html.includes('id="appver"'), 'version 3.13.27, none beside logo');
ok(html.includes('var _rk={};(rk.all||[]).forEach'), 'chips ranked from same rk.all as suggestions');
ok(html.includes('Every diagnosis for this complaint, best matches first'), 'difference explained in UI');
ok(html.includes('Most likely and Do not miss show only those your findings support'), 'suggestions scope explained');
/* sorting logic: rank desc, unranked last, authored order breaks ties */
function sortChips(chips, rk) {
  var _rk = {}; rk.forEach(function (x) { _rk[x.d.id] = x.rank });
  return chips.map(function (c, i) { return { c: c, i: i } })
    .sort(function (a, b) { var ra = _rk[a.c.id], rb = _rk[b.c.id];
      if (ra == null && rb == null) return a.i - b.i;
      if (ra == null) return 1; if (rb == null) return -1;
      return rb - ra || a.i - b.i })
    .map(function (x) { return x.c });
}
const out = sortChips(
  [{ id: 'acs' }, { id: 'diss' }, { id: 'angina' }, { id: 'zzz' }],
  [{ d: { id: 'acs' }, rank: 5 }, { d: { id: 'diss' }, rank: 1 }, { d: { id: 'angina' }, rank: 4 }])
  .map(c => c.id).join(',');
ok(out === 'acs,angina,diss,zzz', 'best match first, unranked last: ' + out);
console.log('ddx-pick-order-3.13.27: ' + (checks - fails) + '/' + checks + ' passed');
process.exit(fails ? 1 : 0);
