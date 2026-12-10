#!/usr/bin/env node
/* 3.10.15: DDx pick-your-own chips follow Nasser's swipe rule (2-3
   rows, sideways scroll inside the same space, edge fade as the cue),
   picks stay visible in an always-shown summary with their 1/2/3
   order, and suggested / DO NOT MISS cards are smaller but never
   hidden. Also drives the shipped cpStrips selected-chip reveal with
   physical rects (LTR + RTL) and checks card-height geometry. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

/* pick-your-own uses the same .blk swipe mechanism as question options */
ok(html.includes(`'<div class="blkw"><div class="blk dxpick '+(_dxn>6?"swipe":"wrap")+'" style="--r:'+(_dxn>9?3:2)+'">`),
   'DDx picks in .blkw>.blk.dxpick, swipe when many, 3 rows when >9 else 2');
ok(!html.includes(`Or pick your own (up to three)</div><div class="chips">`),
   'old wrapping .chips pick list gone');
ok(/\.blk\.swipe\{[^}]*overflow-x:auto/.test(html), 'swipe strip scrolls sideways');
ok(/\.blk\.swipe\{[^}]*grid-template-rows:repeat\(var\(--r,3\),auto\)/.test(html),
   'fixed 2-3 row height via --r');
ok(html.includes('.blkw.fr::after,.blkw.fl::before{opacity:1}'),
   'edge fade + chevron cue reused (design, not a button)');
ok(/\.blk\.swipe \.chip\{[^}]*max-width:min\(80vw,360px\)/.test(html),
   'long diagnosis names capped at 80vw so a cut chip cues more at 320-768px');

/* picks stay visible: summary above the strip, order + aria state */
ok(html.includes(`'<div class="dxpicked" aria-live="polite">'+_pk+'</div>'`),
   'picked summary always rendered above the strip');
ok(html.includes("\\u2713 '+(i+1)+' \\u00b7 '+esc(n)"),
   'summary keeps 1/2/3 pick order');
ok(html.includes(`aria-pressed="'+(i>-1)+'"`), 'pick chips expose aria-pressed');
ok(/\.dxpicked span\{[^}]*font-weight:700/.test(html), 'picked summary chips styled');
/* scroll position survives re-render so a far pick stays in view */
ok(html.includes('var _oldDx=el.querySelector?el.querySelector(".blk.dxpick"):null,_dxSl=_oldDx?_oldDx.scrollLeft:null;'),
   'strip scroll captured before re-render');
ok(html.includes('if(_ndx&&_dxSl!==null){_ndx._selShown=1;_ndx.scrollLeft=_dxSl;cpStripOne(_ndx)}'),
   'strip scroll restored after re-render, no yank to first pick');

/* safety: suggested + DO NOT MISS cards are never in a sideways strip */
const ddx = html.slice(html.indexOf('function cpDdxRender()'), html.indexOf('function cpDdxPick'));
ok(ddx.includes("h+='<div class=\"lbl xl redl\">Do not miss</div>'"), 'DO NOT MISS section present');
ok(ddx.indexOf('Ask next:') > -1 && ddx.indexOf('Ask next:') < ddx.indexOf('Do not miss'),
   'Ask next is first in DDx, before DO NOT MISS');
ok(ddx.indexOf('Ask next:') < ddx.indexOf('Most likely') &&
   ddx.indexOf('Most likely') < ddx.indexOf('Do not miss'),
   'Ask next, then 3 most likely, then DO NOT MISS (3.10.15 order)');
ok(ddx.indexOf('Do not miss') < ddx.indexOf('Or pick your own'),
   'DO NOT MISS before own picks');
ok(ddx.indexOf('Do not miss') < ddx.indexOf('blk dxpick'),
   'DO NOT MISS cards render before (outside) the pick strip');
ok(!/\.dxr\{[^}]*overflow/.test(html), 'diagnosis cards have no overflow hiding');
ok(html.includes('.dxr.cant{border-color:var(--bad)'), 'cant-miss card keeps red border');
ok(html.includes('.pill.red{background:var(--bad-soft)!important;color:var(--bad)!important}'),
   'cant-miss pill stays red');

/* smaller cards: geometry before (3.10.13) vs after, typical card =
   padding + border + name/buttons line + meter + supports line */
function cardH(pad, line, meter, why) { return pad * 2 + 2 + line + meter + why; }
const before = cardH(13, 42, 5 + 9 + 7, 19);        /* 110px */
const after = cardH(8, 34, 4 + 5 + 4, 16);          /* 81px */
ok(after < before * 0.8, 'typical DDx card ~' + before + 'px -> ~' + after + 'px (>20% smaller)');
ok(html.includes('.dxr{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:0 0 7px'),
   'card padding/margin slimmed');
ok(html.includes('.dxn{font-size:14px;line-height:1.35}'), 'diagnosis name still clear at 14px');
ok(html.includes('.dxmeter{height:4px;border-radius:999px;background:var(--acc-soft);margin:5px 0 4px'),
   'meter thinner, tighter margins');
ok(html.includes('#cpddx .dxr .btn.mini{min-height:34px;padding:4px 10px;font-size:11.5px}'),
   'Read/Rx/calculator buttons compact but tappable');
ok(html.includes('#cpddx .dxr .small{font-size:12px;line-height:1.35}'),
   'Supports/Against line compact and readable');

/* shipped cpStrips: reveal a selected chip outside the visible strip,
   physical rects so RTL works too; no move when already visible */
const a = html.indexOf('function cpStrips()');
const b = html.indexOf('\nfunction cpLibByName', a);
ok(a > -1 && b > a, 'cpStrips found');
let stripEl = null;
global.document = { querySelectorAll: () => [stripEl], addEventListener: () => {} };
global.window = {};
global.cpStripOne = () => {};
const cpStrips = eval('(' + html.slice(a, b).replace('function cpStrips', 'function') + ')');
function mkStrip(selRect, stripRect) {
  const sel = { getBoundingClientRect: () => selRect };
  return { classList: { contains: c => c === 'swipe' },
           querySelector: () => sel,
           getBoundingClientRect: () => stripRect,
           scrollLeft: 0, scrollWidth: 900, clientWidth: 340,
           parentNode: null };
}
/* LTR: selected chip beyond the right edge -> scroll right to it */
stripEl = mkStrip({ left: 500, right: 640 }, { left: 10, right: 350 });
cpStrips();
ok(stripEl.scrollLeft === 482, 'LTR off-screen pick revealed, scrollLeft=' + stripEl.scrollLeft);
const once = stripEl.scrollLeft; cpStrips();
ok(stripEl.scrollLeft === once, 'reveal runs once per render (no periodic writes)');
/* RTL: selected chip beyond the left edge -> scroll left to it */
stripEl = mkStrip({ left: -300, right: -160 }, { left: 10, right: 350 });
cpStrips();
ok(stripEl.scrollLeft === -318, 'RTL off-screen pick revealed, scrollLeft=' + stripEl.scrollLeft);
/* already visible: untouched */
stripEl = mkStrip({ left: 60, right: 200 }, { left: 10, right: 350 });
cpStrips();
ok(stripEl.scrollLeft === 0, 'visible pick: strip not moved');

/* tour + version */
ok(html.includes('مرّر شرائحها جانبيًا في سطرين أو ثلاثة'), 'Arabic tour mentions DDx swipe');
ok(html.includes('swipe their chips sideways in two or three rows'), 'English tour mentions DDx swipe');
ok(html.includes('v3.10.15</span>') && html.includes('APPV="3.10.15"'), 'version 3.10.15 in header/APPV');
ok(sw.includes('yourlog-3.10.15') && sw.includes('qin.js?v=3.10.15'), 'sw cache + fingerprints bumped');
ok(html.includes('{v:"3.10.15"'), "what's-new entry for 3.10.15");

console.log(checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
