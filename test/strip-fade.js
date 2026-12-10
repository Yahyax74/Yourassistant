#!/usr/bin/env node
/* Scroll-cue geometry (3.9.1): the fade/chevron overlay must sit on
   the physical edge that still has options beyond it, update with
   scroll position, and be correct in RTL (negative scrollLeft in
   Chrome) as well as LTR. Extracts the shipped cpStripOne from
   index.html and drives it with measured layout values
   (scrollWidth/clientWidth/scrollLeft as a browser reports them for
   e.g. RADIATION at 390px: content 720px in a 342px strip). */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const qin = fs.readFileSync(path.join(root, 'qin.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

/* design cue present in CSS: tinted gradient + chevron, both edges */
ok(/\.blkw::after\{[^}]*linear-gradient\(to right,transparent/.test(html), 'right fade gradient');
ok(/\.blkw::before\{[^}]*linear-gradient\(to left,transparent/.test(html), 'left fade gradient');
ok(html.includes('.blkw.fr::after,.blkw.fl::before{opacity:1}'), 'overlay shown by fl/fr');
ok(html.includes('content:"\\203A"') && html.includes('content:"\\2039"'), 'chevrons are design, not buttons');
ok(/\.blk\.fr\{-webkit-mask-image:linear-gradient\(to right,#000 calc\(100% - 46px\),transparent\)/.test(html),
   'chip mask fade widened to 46px');
/* strips are wrapped so the overlay can sit over the scroll area */
ok(html.includes("'<div class=\"blkw\"><div class=\"blk '"), 'cpChips wraps strip in .blkw');
ok(html.includes("'<div class=\"lbl\">Groups</div><div class=\"blkw\"><div class=\"strip\">'"), 'Groups strip wrapped');
ok(html.includes('class="blk dxpick '), 'DDx pick-your-own chips use the same swipe strip (3.10.14)');
ok(!qin.includes('qinresH') && !qin.includes('qinresE'), 'no per-section quick-entry results strip (3.10.6: one top button, sheet search across all sections)');

/* shipped updater, driven with browser-measured geometry */
const a = html.indexOf('function cpStripOne(s){');
const b = html.indexOf('\nfunction cpStrips()', a);
ok(a > -1 && b > a, 'cpStripOne found in index.html');
let dir = 'ltr';
const cpStripOne = eval('(' + html.slice(a, b).replace('function cpStripOne', 'function') + ')');
global.getComputedStyle = () => ({ direction: dir });
function strip(sw, cw, sl) {
  const mk = () => { const s = new Set(); return { _s: s,
    classList: { toggle(c, f) { f ? s.add(c) : s.delete(c); }, contains(c) { return s.has(c); } } }; };
  const el = mk(), wrap = mk();
  wrap.classList.contains = c => c === 'blkw' || wrap._s.has(c);
  el.scrollWidth = sw; el.clientWidth = cw; el.scrollLeft = sl; el.parentNode = wrap;
  cpStripOne(el);
  return { el: [...el._s].sort().join(','), wrap: [...wrap._s].sort().join(',') };
}
/* LTR, RADIATION-like: 720px of chips in 342px */
dir = 'ltr';
let r = strip(720, 342, 0);
ok(r.wrap === 'fr', 'LTR start: fade+chevron on right only, got ' + r.wrap);
r = strip(720, 342, 190);
ok(r.wrap === 'fl,fr', 'LTR middle: both edges, got ' + r.wrap);
r = strip(720, 342, 378);
ok(r.wrap === 'fl', 'LTR end: left only, got ' + r.wrap);
r = strip(300, 342, 0);
ok(r.wrap === '', 'no overflow: no cue, got ' + r.wrap);
/* RTL (Arabic interface): scrollLeft 0 at right start, negative leftwards */
dir = 'rtl';
r = strip(720, 342, 0);
ok(r.wrap === 'fl', 'RTL start: more options to the left, got ' + r.wrap);
r = strip(720, 342, -190);
ok(r.wrap === 'fl,fr', 'RTL middle: both edges, got ' + r.wrap);
r = strip(720, 342, -378);
ok(r.wrap === 'fr', 'RTL end: right only, got ' + r.wrap);
r = strip(300, 342, 0);
ok(r.wrap === '', 'RTL no overflow: no cue, got ' + r.wrap);

console.log(checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
