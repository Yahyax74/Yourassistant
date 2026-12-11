/* Stage-2: drive plParts over every plan label; classify exact-choice coverage. */
'use strict';
const fs = require('fs'), vm = require('vm');
const L = require('/home/hatch/workspace/yourassistant-review/audit-3.12/data/test/audit-load.js');
const ctx = { console, window: { PLANLINK: L.PLANLINK }, PLANLINK: L.PLANLINK, draft: null, CP2: null };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('/home/hatch/workspace/yourassistant-review/audit-3.12/data/planchoice.js', 'utf8'), ctx);
const plParts = vm.runInContext('plParts', ctx);

// ALTMAP entries from main
const altSrc = L.main.slice(L.main.indexOf('window.ALTMAP=window.ALTMAP||[];'));
const altJson = altSrc.slice(altSrc.indexOf('.concat(') + 8, altSrc.indexOf(']);', altSrc.indexOf('.concat(')) + 1);
const ALTMAP = vm.runInNewContext('(' + altJson + ')');
const altByLabel = {};
for (const e of ALTMAP) { (altByLabel[e.label] = altByLabel[e.label] || []).push(e); }

const DRUG_RE = /\b(mg|mcg|microgram|ml|units?|iu|g\b|tablet|capsule|dose|iv|im|po|oral|intravenous|intramuscular|inhal|nebul|topical|suppositor|infusion|bolus|antibiotic|antifungal|antiviral|analgesia|opioid|steroid|insulin|anticoagulant|antiplatelet|diuretic|beta-blocker|ace inhibitor|arb|statin|ppi|antihistamine|antiemetic|benzodiazepine|antipsychotic|antidepressant|antiepileptic|antimalarial|antituberculous|chemotherapy)\b/i;
const rows = [];
for (const [cc, c] of Object.entries(L.CPX)) {
  for (const r of (c.PL || [])) {
    const parts = plParts(r.l || '');
    const alts = altByLabel[r.l] || [];
    const altHere = alts.filter(e => !e.cc || e.cc === cc);
    rows.push({ cc, P: c.P, g: r.g, l: r.l, n: r.n || '', dx: r.dx || [], lt: r.lt || '', parts, alt: altHere });
  }
}
const split = rows.filter(r => r.parts);
const single = rows.filter(r => !r.parts);
const singleAlt = single.filter(r => r.alt.length);
const singleNoAlt = single.filter(r => !r.alt.length);
// among singleNoAlt, flag note/label drug-choice patterns
function noteHasChoice(r) {
  const t = (r.l + ' ' + r.n);
  return /\bor\b/i.test(t) && DRUG_RE.test(t);
}
function noteNamesDrug(r) {
  return DRUG_RE.test(r.n || '');
}
const candChoice = singleNoAlt.filter(noteHasChoice);
const candDrugNote = singleNoAlt.filter(r => noteNamesDrug(r) && !noteHasChoice(r));
console.log('total rows:', rows.length);
console.log('plParts split:', split.length, '| single:', single.length);
console.log('single + ALTMAP:', singleAlt.length, '| single no ALTMAP:', singleNoAlt.length);
console.log('single-noAlt with or+drug pattern (label or note):', candChoice.length);
console.log('single-noAlt with drug in note, no or-pattern:', candDrugNote.length);
// breakdown of singleNoAlt by whether label itself is generic drug-ish
const labelDrug = singleNoAlt.filter(r => DRUG_RE.test(r.l));
console.log('single-noAlt label mentions drug/dose:', labelDrug.length);
// how many parts do split rows produce?
const partCounts = {};
for (const r of split) partCounts[r.parts.length] = (partCounts[r.parts.length] || 0) + 1;
console.log('split part-count histogram:', JSON.stringify(partCounts));
// curated choice coverage
const choiceSplit = L.PLANLINK.choice && L.PLANLINK.choice.split ? Object.keys(L.PLANLINK.choice.split).length : 0;
const choiceSingle = L.PLANLINK.choice && L.PLANLINK.choice.single ? L.PLANLINK.choice.single.length : 0;
console.log('PLANLINK.choice.split labels:', choiceSplit, 'single:', choiceSingle);
// rows whose label is in choice.split but parser would also split? and rows in choice.single that parser splits?
let splitViaChoice = 0, singleViaChoice = 0;
for (const r of rows) {
  if (L.PLANLINK.choice && L.PLANLINK.choice.split && L.PLANLINK.choice.split[r.l]) splitViaChoice++;
  if (L.PLANLINK.choice && L.PLANLINK.choice.single && L.PLANLINK.choice.single.includes(r.l)) singleViaChoice++;
}
console.log('rows covered by choice.split:', splitViaChoice, 'rows forced single by choice.single:', singleViaChoice);
fs.writeFileSync('/tmp/plparts-rows.json', JSON.stringify({ candChoice, candDrugNote, singleAlt: singleAlt.map(r => ({ cc: r.cc, l: r.l, alt: r.alt })) }, null, 1));
console.log('--- candChoice sample (25) ---');
for (const r of candChoice.slice(0, 25)) console.log('[' + r.cc + '] ' + r.l + '  || NOTE: ' + r.n.slice(0, 160));
console.log('--- single+ALTMAP rows ---');
for (const r of singleAlt) console.log('[' + r.cc + '] ' + r.l + ' -> ' + JSON.stringify(r.alt.map(a => a.groups)));
