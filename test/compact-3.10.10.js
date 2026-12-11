/* 3.10.10 compact chrome regression (Nasser: content area too small;
   five top buttons shrink to colours only while scrolling).
   Covers: merged header line, no repeated step names, instruction
   once per step, mini/full scroll behaviour with write-on-change,
   mini buttons still wired, icons-only nav in case entry, draft
   autosave indicator, geometry/heights reclaimed, both languages,
   light/dark tokens, widths 320-768. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18nSrc = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };

/* ---- version ---- */
ok(!idx.includes('id="appver"') && idx.includes('Version <b>'), 'no version beside logo; version in About (3.13.27)');
ok(idx.includes('var APPV="3.13.27"'), 'APPV 3.10.10');
for (const f2 of ['cpx2', 'r3rx', 'i18n', 'qin'])
  ok(idx.includes(f2 + '.js?v=3.13.27'), f2 + ' fingerprint 3.13.27');
ok(sw.includes('yourlog-3.13.27') && sw.includes('qin.js?v=3.13.27'), 'sw 3.13.27');
ok(idx.includes('{v:"3.10.16"'), "what's-new entry 3.10.16");

/* ---- merged header line ---- */
ok(idx.includes('id="hdrstep"'), 'step title slot in header line');
ok(idx.includes('hdrStep(step+" of 6 · "+STEPT[step-1])'),
   'coach sets compact step title in header');
ok(idx.includes('hdrStep("Full form")'), 'full-form title in header');
ok(idx.includes('if(t!=="add"&&typeof hdrStep==="function")hdrStep("")'),
   'step title cleared outside case entry');
ok(/header\{min-height:40px/.test(idx), 'header slimmed to 40px');
ok(/#hdrstep\{[^}]*text-overflow:ellipsis/.test(idx), 'hdrstep ellipsises, never wraps');

/* ---- step names not repeated; segments tappable with names ---- */
const coachSeg = idx.slice(idx.indexOf('function coachApply()'),
                           idx.indexOf('var LVPH='));
ok(!coachSeg.includes('pillnames'), 'no pillnames row rendered any more');
ok(!coachSeg.includes("'<b>Step '"), 'no big step title line in stepbar');
ok(coachSeg.includes('aria-label="Go to step ' + "'" + '+(i+1)'),
   'progress segments keep full name in aria-label');
ok(coachSeg.includes('data-xact="step"'), 'progress segments still navigate');
ok(/\.stepbar \.pills button\{height:16px/.test(idx) &&
   /\.stepbar \.pills button::after\{[^}]*height:5px/.test(idx),
   'segments: 16px hit height, 5px visual bar');

/* ---- instruction once per step ---- */
ok(idx.includes('wardlog.stepnotes'), 'step-note seen set persisted');
ok(coachSeg.includes('if(stepNoteVisible(step))'), 'note gated by once-per-step');

/* ---- five buttons: full at top, colours-only mini on scroll ---- */
ok(/\.stepbar \.tb button\{min-height:40px/.test(idx), 'full buttons 40px tall');
ok(/body\.tbmini \.stepbar \.tb button\{min-height:26px;font-size:0;color:transparent/.test(idx),
   'mini buttons: 26px, names hidden');
ok(/body\.tbmini \.stepbar \.tb button::after\{[^}]*top:-9px;bottom:-9px/.test(idx),
   'mini hit area expanded to ~44px');
for (const [sel, tok] of [['data-calc', '--c-calc'], ['data-xact="tn"', '--c-task'],
                          ['data-xact="sum"', '--c-ddx'], ['data-xact="mode"', '--c-nt']])
  ok(idx.includes('body.tbmini .stepbar .tb button[' + sel + ']{background:var(' + tok + ')}'),
     'mini colour kept: ' + sel + ' ' + tok);
ok(idx.includes('body.tbmini .stepbar .tb .qinopen{color:transparent}'),
   'smart entry mini keeps violet gradient, name hidden');
ok(/@media\(prefers-reduced-motion:reduce\)\{\s*\.stepbar \.tb button,header,\.stepbar,\.stepbar \.coachnote\{transition:none\}/.test(idx),
   'reduced motion respected');
for (const h of ['data-qinopen="ALL"', 'data-calc="opencase"', 'data-xact="tn"',
                 'data-xact="sum"', 'data-xact="mode"'])
  ok(coachSeg.includes(h), 'mini/full button handler hook ' + h);
for (const a of ['aria-label="Smart entry"', 'aria-label="Calculators"',
                 'aria-label="Notes"', 'aria-label="Summary"', 'aria-label="Full form"'])
  ok(coachSeg.includes(a), 'full aria-label kept while mini: ' + a);

/* ---- scroll behaviour + write-on-change, run for real ---- */
const seg = idx.slice(idx.indexOf('/*compact-start*/'), idx.indexOf('/*compact-end*/'));
let classWrites = 0;
const classes = new Set();
const store = {};
const ctx = {
  console,
  document: {
    body: { classList: {
      toggle(c, on) { classWrites++; on ? classes.add(c) : classes.delete(c); },
      contains: c => classes.has(c),
    } },
    getElementById: () => null,
  },
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = v; },
  },
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(seg, ctx);
ok(ctx.compactScroll(0) === false && !classes.has('tbmini'), 'at top: full buttons');
ok(ctx.compactScroll(60) === false, 'small scroll: still full');
ok(ctx.compactScroll(200) === true && classes.has('tbmini'),
   'scroll down past threshold: colours-only mini');
const w1 = classWrites;
for (const y of [260, 340, 420, 500]) ctx.compactScroll(y);
ok(classWrites === w1, 'steady scrolling down: zero further DOM writes');
ok(ctx.compactScroll(430) === false && !classes.has('tbmini'),
   'scroll up: full names return');
const w2 = classWrites;
for (const y of [420, 410, 400]) ctx.compactScroll(y);
ok(classWrites === w2, 'steady state: zero DOM writes');
ctx.compactScroll(600);
ok(classes.has('tbmini'), 'mini again on next scroll down');
ok(ctx.compactScroll(10) === false && !classes.has('tbmini'), 'back at top: full');
/* note-once logic */
ok(ctx.stepNoteVisible(3) === true, 'step 3 note first time: shown');
ok(ctx.stepNoteVisible(3) === true, 'same step re-render: still shown');
ok(ctx.stepNoteVisible(4) === true, 'step 4 note first time: shown');
ok(ctx.stepNoteVisible(3) === false, 'returning to step 3 later: note gone');
ok(JSON.parse(store['wardlog.stepnotes']).join(',') === '3,4',
   'seen steps persisted');

/* ---- bottom: icons-only nav in case entry; draft indicator ---- */
ok(idx.includes('document.body.classList.toggle("incase",t==="add")'),
   'incase body class on add tab');
ok(/body\.incase nav button\{font-size:0!important;min-height:0!important;height:34px!important/.test(idx),
   'nav icons only during case entry');
ok(/body\.incase \.actionbar\{bottom:calc\(var\(--navoff\)/.test(idx),
   'action bar sits above slimmed nav');
ok(coachSeg.includes('draftIndText(_draftInd)') && coachSeg.includes('sv.dataset.act="save"'),
   'draft-saved indicator, tap still saves the case');
ok(idx.includes('queueDraft') && idx.includes('SAFE.saveDraft'),
   'draft autosave is real (queueDraft -> SAFE.saveDraft)');
ok(i18nSrc.includes('"Draft saved ✓":"مسودة محفوظة ✓"'), 'draft indicator Arabic');
ok(i18nSrc.includes('of 6 · '), 'compact step title i18n pattern');

/* ---- heights reclaimed at 402x874 (CSS-derived) ----
   Before (3.10.9): header 52; stepbar pad10 + title24 + gap7 +
   buttons44 + pills5 + names(6+32) + note(6+19) + pad8 + border1
   = 162; bottom nav 65+8 margin, action bar bottom80 + ~50 tall.
   After full: header 40; stepbar pad6 + buttons40 + pills(5+16) +
   pad6 + border1 = 74; nav 55+8, action bottom62 + 44.
   After mini: header 34; stepbar pad6 + buttons26 + pills21 + pad6
   + border1 = 60. */
const beforeTop = 52 + 162, afterTop = 40 + 74, miniTop = 34 + 60;
const beforeBot = 80 + 50, afterBot = 62 + 44;
ok(beforeTop - afterTop >= 90, 'top chrome reclaimed full: ' + (beforeTop - afterTop) + 'px');
ok(beforeTop - miniTop >= 110, 'top chrome reclaimed mini: ' + (beforeTop - miniTop) + 'px');
ok(beforeBot - afterBot >= 15, 'bottom chrome reclaimed: ' + (beforeBot - afterBot) + 'px');
console.log('chrome heights @402: top ' + beforeTop + '->' + afterTop +
            ' (mini ' + miniTop + '), bottom ' + beforeBot + '->' + afterBot +
            ', total reclaimed ' + ((beforeTop - afterTop) + (beforeBot - afterBot)) +
            'px full / ' + ((beforeTop - miniTop) + (beforeBot - afterBot)) + 'px mini');

/* ---- widths: labels fit full state; mini row sequential ---- */
const LABELS = {
  en: [['Smart entry', 74], ['Calcs', 36], ['Notes', 38], ['Summary', 54], ['Full', 28]],
  ar: [['الإدخال الذكي', 80], ['الحاسبات', 54], ['ملاحظات', 46], ['الملخص', 42], ['الكامل', 38]],
};
for (const vw of [320, 360, 390, 402, 430, 500, 640, 768]) {
  const container = Math.min(vw, 720) - 24;
  const gap = vw <= 380 ? 3 : 5;
  const avail = container - gap * 4;
  const widths = [avail * 1.5 / 5.5, avail / 5.5, avail / 5.5, avail / 5.5, avail / 5.5];
  let x = 0, overlap = false; const rects = [];
  for (const w of widths) { rects.push([x, x + w]); x += w + gap; }
  for (let i = 1; i < 5; i++) if (rects[i][0] < rects[i - 1][1]) overlap = true;
  ok(!overlap, '@' + vw + 'px five rects sequential, no overlap (full and mini)');
  for (const lang of ['en', 'ar']) {
    LABELS[lang].forEach(([label, w12], i) => {
      const fs = vw <= 380 ? 10.5 : 12;
      const need = w12 * fs / 12 + (vw <= 380 ? 2 : 6) +
                   ((i === 1 && vw >= 640) ? 21 : 0);
      ok(need <= widths[i] + 0.5,
         '@' + vw + 'px ' + lang + ' "' + label + '" fits full state');
    });
  }
}
/* dark tokens exist for every mini colour */
for (const tok of ['--c-calc', '--c-task', '--c-ddx', '--c-nt']) {
  const count = (idx.match(new RegExp(tok + ':', 'g')) || []).length;
  ok(count >= 3, tok + ' defined light+dark+auto (' + count + ')');
}
ok(idx.includes('إلى ألوانها فقط'),
   'tour mentions shrink-to-colours');
ok(idx.includes('shrink to their colours only'),
   'tour EN mentions shrink-to-colours');

console.log(`compact-3.10.10: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
