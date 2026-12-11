/* 3.10.16: Ask-next Skip + clean text buttons (Nasser: add Skip,
   and the undo symbol looked bad — no emoji/symbols on the card).
   Drives the shipped skip/undo/next-question functions with stubs
   and asserts the shipped render/CSS/i18n source. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18n = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }

/* ---- drive shipped skip/undo functions ---- */
const m = html.match(/\/\*nqundo-start\*\/([\s\S]*?)\/\*nqundo-end\*\//);
ok(!!m, 'ask-next functions present');
let draft = { qa: { keep: 1 } };
const CPI = { a: { label: 'A' }, b: { label: 'B' }, c: { label: 'C' } };
const CPE = {};
let refresh = 0;
const cpSig = { ddx: 'x' };
const cpq = id => id;
const cpHist = () => {};
const cpExam = () => {};
const cpRefresh = () => refresh++;
eval(m[1]);

ok(cpNqSkip('a') === true, 'skip recorded');
ok(!('a' in draft.qa) && draft.qa.keep === 1, 'skip records no answer');
ok(cpNqSkipped().a === 1 && cpNqStack().length === 1, 'skipped set + stack');
ok(cpNqSkip('a') === false && cpNqStack().length === 1, 'double skip is a no-op');
cpNqAnswer('b', 1);
ok(draft.qa.b === 1 && cpNqStack().length === 2, 'answer after skip recorded');
ok(cpNqUndo() === true && !('b' in draft.qa) && cpNqSkipped().a === 1, 'undo answer, skip still held');
ok(cpNqUndo() === true && !cpNqSkipped().a && cpNqStack().length === 0, 'undo skip brings the question back');
ok(cpNqUndo() === false, 'stack exhausted');

/* skip then answer the same item by hand: undoing the skip must not
   erase the manual answer */
cpNqSkip('c');
draft.qa.c = 2;
cpNqUndo();
ok(draft.qa.c === 2 && !cpNqSkipped().c, 'manual answer survives skip undo');
delete draft.qa.c;

/* case switch resets skip + stack */
cpNqSkip('a'); cpNqAnswer('b', 2);
draft = { qa: {} };
ok(cpNqStack().length === 0 && !cpNqSkipped().a, 'skip and stack reset on case switch');

/* ---- cpNextQ actually offers a different question after skip ---- */
const nqSrc = html.slice(html.indexOf('function cpNextQ('), html.indexOf('function cpDissUnlikely('));
const CP2 = { _items: { a: { label: 'A' }, b: { label: 'B' } } };
const cpPres = () => false, cpAbs = () => false;
eval(nqSrc);
const rk = { pool: [
  { rank: 3, d: { for: [{ id: 'a', w: 3 }], against: [{ id: 'b', w: 2 }] } },
  { rank: 3, d: { for: [{ id: 'b', w: 3 }], against: [{ id: 'a', w: 2 }] } },
] };
const first = cpNextQ(draft, rk, {});
ok(!!first, 'a next question is offered');
const other = first.id === 'a' ? 'b' : 'a';
const second = cpNextQ(draft, rk, { [first.id]: 1 });
ok(!!second && second.id === other, 'after skip, the other question is offered');
ok(cpNextQ(draft, rk, { a: 1, b: 1 }) === null, 'all skipped: no question left');

/* ---- render source: buttons, no symbols, disabled states ---- */
const seg = html.slice(html.indexOf('function cpDdxRender()'), html.indexOf('function cpDdxRender()') + 6000);
ok(seg.includes('data-cpnqs="') && seg.includes('>Skip</button>'), 'Skip button in card');
ok(seg.includes('>Undo</button>') && seg.includes('>Yes</button>') && seg.includes('>No</button>'), 'text-only Yes/No/Undo');
ok(!seg.includes('\\u21a9') && !seg.includes('↩'), 'no undo symbol in card render');
ok(!html.includes('\\u21a9') && !i18n.includes('\\u21a9') && !html.includes('↩'), 'no undo symbol anywhere shipped');
ok(seg.includes('nqbtn nqyes') && seg.includes('nqbtn nqno') && seg.includes('nqbtn nqghost'), 'button classes: clear Yes/No, lighter Skip/Undo');
ok(seg.includes('aria-label="Skip"') && seg.includes('aria-label="Undo"'), 'Skip/Undo labelled');
ok(seg.includes('disabled>Skip</button>'), 'Skip disabled when no question remains');
ok(seg.includes("_last.kind===\"s\"?'Skipped'"), 'last skipped question shown with Undo available');
ok(html.includes('if(d.cpnqs!==undefined){cpNqSkip(d.cpnqs);return}'), 'skip handler wired');
ok(seg.includes('cpNextQ(draft,rk,_usk)'), 'render excludes skipped questions');
ok(i18n.includes('"Skip":"تخطي"') && i18n.includes('"Undo":"تراجع"') && i18n.includes('"Skipped":"تم التخطي"'), 'Skip/Undo/Skipped translated');

/* ---- CSS: clean shapes, touch size, narrow widths, dark ---- */
ok(html.includes('.nqbtn{font:inherit') && html.includes('min-height:40px'), 'buttons 40px touch height');
ok(html.includes('.nqbtn.nqyes{background:var(--acc)') && html.includes('.nqbtn.nqghost{background:transparent'), 'Yes filled, ghost light');
ok(html.includes('@media(max-width:380px){.nqbtn{'), 'narrow-width button sizing');
ok(html.includes('html[data-theme=dark] .nqbtn.nqyes'), 'dark theme Yes contrast');

/* ---- tour + what's new + version ---- */
const full = html.slice(html.indexOf('var TSTEPS_FULL='), html.indexOf('function tourChoice()'));
ok(full.includes('«تخطي» يتجاوز سؤالًا') && full.includes('Skip passes it'), 'tour describes Skip both languages');
ok(html.includes('{v:"3.10.16",') && html.includes('زر «تخطي» يتجاوز') && html.includes('now has a Skip button'), 'whats-new 3.10.16 bilingual');
ok(html.includes('{v:"3.10.15",'), 'whats-new 3.10.15 entry preserved');
ok(html.includes('?v=3.13.27') && html.includes('APPV="3.13.27"'), 'version 3.13.27');
ok((html.match(/\.js\?v=3\.13\.27/g) || []).length === 9, 'script fingerprints (merge 3.12: rxcards.js is the 9th)');
ok(sw.includes('yourlog-3.13.27'), 'service worker cache');


/* ---- Not asked or examined yet: folded by default, count in title ---- */
ok(html.includes('sec("gaps","t-tips",\'Not asked or examined yet\''), 'gaps section rendered once in case form');
ok((html.match(/gapsHTML\(\)/g) || []).length === 2, 'gapsHTML defined once, used once (step 5 / full form)');
ok(html.includes('gaps stays folded by default'), 'coach does not force-open gaps');
ok(html.includes('case "gaps":{try{var g=gapsOf(d);return g.has?((g.q.length+g.x.length)'), 'badge count = history + exam gaps');
ok(i18n.includes('"Not asked or examined yet":"ما لم يُسأل أو يُفحص بعد"'), 'gaps title translated');
ok(full.includes('«ما لم يُسأل أو يُفحص بعد» مطوي') && full.includes('Not asked or examined yet stays folded'), 'tour mentions folded gaps');
ok(html.includes('قسم «ما لم يُسأل أو يُفحص بعد» صار مطويًا افتراضيًا'), 'whats-new mentions folded gaps');


/* ---- Diagnosis last in Final; browser-check fixes ---- */
const add0 = html.slice(html.indexOf('function renderAdd0()'), html.indexOf('function renderAdd0()') + 7000);
ok(add0.indexOf('plancard') < add0.indexOf('fuHTML()') && add0.indexOf('fuHTML()') < add0.indexOf('sec("dx"'),
   'Final order: Plan, Follow-up, Diagnosis last');
ok(i18n.includes('Most likely \\((\\d+)\\)') && i18n.includes('الأكثر احتمالًا ("+m[1]+")'),
   'Most likely (n) translated with count');
ok(html.includes('var cant = cantAll;') && !html.includes('weaker critical matches'),
   'every DO NOT MISS shown in full, none folded behind a count');
const rkTopOnly = { top: rk.pool, pool: [] };
ok(!!cpNextQ(draft, rkTopOnly, {}), 'Ask next considers displayed leaders even when pool is empty');
ok(full.includes('sel:"#cpddx .nqcard"') && !full.includes('sel:"#cpddx .dxnote"'),
   'tour DDx step spotlights the Ask next card, not Pain pattern');
ok(full.includes("sel:'[data-setgrp=\"data\"]'") && full.includes("sel:'[data-setgrp=\"lock\"]'"),
   'tour settings steps spotlight the whole group');
ok(html.includes('r.height>vh*0.5') && html.includes('scrollIntoView({block:"start"})'),
   'tall tour element: bubble at bottom, scrolled to start');
ok(full.includes('عند وجود سؤال يفرّق') && full.includes('When a question can separate'),
   'tour Ask-next wording is conditional');


ok(html.includes('"Review","Management"],STEPT=["Patient","Complaint","History","Exam","Review","Management"]'),
   'step 6 renamed Management in steps and title');
ok(i18n.includes('"Management":"الخطة"') && !i18n.includes('"Final summary":"الملخص النهائي"'),
   'Management translates to الخطة, old Final summary title gone');
ok(html.includes('Final summary copied') && i18n.includes('"Summary":"الملخص"'),
   'case Summary name untouched');


const qin = fs.readFileSync(path.join(root, 'qin.js'), 'utf8');
ok(!html.includes('qinrest') && !qin.includes('qinRestNegative') && !qin.includes('qinrest'),
   'Rest negative button, handler and function removed everywhere');
ok(!html.includes('Rest negative sets') && !html.includes('«الباقي سلبي» يضع'),
   'tour no longer describes Rest negative');
ok(html.includes('أُزيل زر «الباقي سلبي»') && html.includes('The Rest negative button is gone'),
   'whats-new records the removal');


ok(html.includes('aria-label="Hmm?"') && html.includes('>Hmm? <b>') && !html.includes('Ask next: <b>'),
   'card title is Hmm? with aria-label');
ok(i18n.includes('"Hmm?":"همم؟"') && !i18n.includes('اسأل التالي'),
   'Hmm? translates to همم؟, old card name gone from i18n');
ok(full.includes('«همم؟»') && full.includes('Hmm? appears at the top'),
   'tour uses the Hmm? name both languages');

console.log(`asknext-skip-3.10.16: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
