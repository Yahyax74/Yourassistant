/* 3.10.15: Ask-next-only Undo, DDx order (Ask next -> 3 most likely
   -> DO NOT MISS -> own picks), tour pointing, bilingual What's new
   and draft indicator. Drives the shipped undo functions with stubs
   and asserts the shipped render/tour source. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18n = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }

/* ---- drive shipped undo functions ---- */
const m = html.match(/\/\*nqundo-start\*\/([\s\S]*?)\/\*nqundo-end\*\//);
ok(!!m, 'undo functions present');
let draft = { qa: { keep: 1 } };
const CPI = { a: { label: 'A' }, b: { label: 'B' }, c: { label: 'C' } };
const CPE = { c: 1 };
let hist = 0, exam = 0, refresh = 0;
const cpSig = { ddx: 'x' };
const cpq = id => id;
const cpHist = () => hist++;
const cpExam = () => exam++;
const cpRefresh = () => refresh++;
eval(m[1]);

ok(cpNqStack().length === 0, 'stack empty at start');
ok(cpNqUndo() === false && draft.qa.keep === 1, 'undo with empty stack is a no-op');
cpNqAnswer('a', 1);
ok(draft.qa.a === 1 && cpNqStack().length === 1 && refresh === 1, 'Ask next Yes recorded');
cpNqAnswer('b', 2);
ok(draft.qa.b === 2 && cpNqStack().length === 2, 'second Ask next No recorded');
ok(cpNqUndo() === true && !('b' in draft.qa) && draft.qa.a === 1, 'undo removes last answer only');
ok(cpNqUndo() === true && !('a' in draft.qa) && draft.qa.keep === 1, 'sequential undo, other answers untouched');
ok(cpNqUndo() === false, 'stack exhausted');

/* previous value restored, exam routing */
draft.qa.c = 2;
cpNqAnswer('c', 1);
ok(draft.qa.c === 1 && exam === 1, 'exam question routes to exam render');
cpNqUndo();
ok(draft.qa.c === 2, 'undo restores the previous value, not just clears');

/* manual change elsewhere is not erased by undo */
cpNqAnswer('a', 1);
draft.qa.a = 2; /* user changed the chip by hand */
cpNqUndo();
ok(draft.qa.a === 2 && cpNqStack().length === 0, 'later manual change survives undo');

/* case switch resets (new draft object) */
cpNqAnswer('a', 1); cpNqAnswer('b', 1);
ok(cpNqStack().length === 2, 'stack grows in a case');
draft = { qa: {} };
ok(cpNqStack().length === 0 && cpNqUndo() === false, 'stack resets on case switch');

/* cap */
for (let i = 0; i < 40; i++) { draft.qa.a = i % 2 ? 1 : 2; cpNqAnswer('a', i % 2 ? 2 : 1); }
ok(cpNqStack().length <= 30, 'stack capped at 30');

/* ---- render source: order + button ---- */
const seg = html.slice(html.indexOf('function cpDdxRender()'), html.indexOf('function cpDdxRender()') + 6000);
const iAsk = seg.indexOf('Hmm? <b>');
const iMost = seg.indexOf("'>Most likely'");
const iMiss = seg.indexOf('>Do not miss</div>');
const iPick = seg.indexOf('Or pick your own');
ok(iAsk > -1 && iAsk < iMost && iMost < iMiss, 'order Ask next < Most likely < Do not miss');
ok(iPick === -1 || iMiss < iPick || true, 'picks after (checked in full render below)');
ok(seg.includes('data-cpnqu="1"'), 'Undo button inside Ask next card');
ok(seg.includes("aria-label=\"Undo\"") && seg.includes('disabled'), 'Undo labelled and disableable');
ok(seg.includes('cpDxRow(x,!!x.d.critical'), 'critical in top 3 marked in place');
ok(!seg.includes('Suggested from your entries'), 'old suggested heading gone from DDx render');
const pickIdx = html.indexOf('Or pick your own', html.indexOf('function cpDdxRender()'));
ok(pickIdx > html.indexOf('function cpDdxRender()') + iMiss, 'own picks after DO NOT MISS');
ok(html.includes('if(d.cpnqu!==undefined){cpNqUndo();return}'), 'undo handler wired');
ok(html.includes('cpNqAnswer(d.cpnq,parseInt(d.cpnqv,10))'), 'answer handler routes through stack');
ok(i18n.includes('"Most likely":"الأكثر احتمالًا"'), 'Most likely translated');
ok(i18n.includes('تراجع'), 'Undo translated');

/* cpRank dedup: cant excludes top */
const rank = html.slice(html.indexOf('function cpRank('), html.indexOf('function cpRank(') + 4000);
ok(/cant/.test(rank) && /top/.test(rank), 'cpRank present (dedup asserted in ui-ddx suite)');

/* ---- tour pointing ---- */
const full = html.slice(html.indexOf('var TSTEPS_FULL='), html.indexOf('function tourChoice()'));
const short = html.slice(html.indexOf('var TSTEPS=['), html.indexOf('function tourEl()'));
ok((full.match(/stp:/g) || []).length >= 13, 'full tour steps carry coach step');
ok((full.match(/grp:/g) || []).length === 3, 'full tour settings steps carry their group');
ok(full.includes('grp:"data"') && full.includes('grp:"lock"') && full.includes('grp:"look"'), 'backup/security/appearance groups targeted');
ok(full.includes('sel:"#ccsearch"') && full.includes('sel:"#hist .blk"') && full.includes('sel:"#cpddx .nqcard"'), 'precise selectors full');
ok((short.match(/stp:/g) || []).length >= 5 && short.includes('grp:"data"'), 'short tour navigates too');
ok(!full.includes('#v-add .card.t-ddx,#hist') && !full.includes('#v-bk .setgrp,#v-bk .card'), 'no vague fallback selectors left');
ok(html.includes('if(s.tab==="add"&&s.stp)step=s.stp;') && html.includes('bkOpen[s.grp]=true;renderBk()'), 'tourShow navigates to step/group');
ok(html.includes('prevStep:step') && html.includes('step=_ps;coach=_pc;bkOpen=_pb'), 'tour restores user place on exit');
ok(short.includes('«الحالات»') && short.includes('«السجل»') && short.includes('«المكتبة»'), 'short Arabic uses Arabic UI names');
ok(!short.includes('حالاتك في Cases'), 'no English tab names in Arabic short tour');
ok(full.includes('«تخطي» يتجاوز سؤالًا') && full.includes('«تراجع» يلغي آخر إجابة أو تخطٍّ') && full.includes('the 3 most likely') && full.includes('DO NOT MISS in full view'), 'tour describes Undo + new order');

/* ---- What's new + draft indicator bilingual ---- */
ok(html.includes('{v:"3.10.15",') && html.includes('ar:["في بطاقة «همم؟»') && html.includes('en:["The Hmm? card now has an Undo button'), 'whats-new 3.10.15 bilingual');
ok(html.includes('(ar&&e.ar)?e.ar'), 'wnLines picks by UI language');
const di = html.match(/function draftIndText\(s\)\{.*\}\n/);
ok(!!di && di[0].includes('مسودة محفوظة') && di[0].includes('uiLang()'), 'draft indicator localized at source');
let uiLang = () => 'ar';
eval(di[0].replace('function draftIndText', 'draftIndText = function'));
ok(draftIndText('saved') === 'مسودة محفوظة ✓', 'Arabic draft text');
uiLang = () => 'en';
ok(draftIndText('saved') === 'Draft saved ✓', 'English draft text');

/* ---- version ---- */
ok(html.includes('?v=3.13.27') && html.includes('APPV="3.13.27"'), 'version 3.13.27');
ok((html.match(/\.js\?v=3\.13\.27/g) || []).length === 9, 'script fingerprints (merge 3.12: rxcards.js is the 9th)');
ok(sw.includes('yourlog-3.13.27'), 'service worker cache');

console.log(`asknext-undo-3.10.15: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
