#!/usr/bin/env node
/* Smart plan linking clinical gate (pure node).
 *
 * Structural checks: frozen legacy list, authored core/ccSide labels exist
 * verbatim, no proh/hid/template/dose-child in core, core size 3..12.
 *
 * Clinical checks (adversarial review 03, section 7):
 * - no antibiotic / CT / antiplatelet-anticoagulant item in any core or
 *   side core unless that complaint is in the re-justified exception list
 *   in tools/planlink-spec.json, and no stale (unused) exceptions;
 * - core must not be (nearly) all of PL for a complaint with a large PL
 *   (>=80% of PL when PL has >=10 rows) — Smart must actually shorten;
 * - visible diagnosis additions (PL[].dx + PLANLINK.dx add, minus core,
 *   minus hide, minus proh/hid/parent headers) must contain NO template
 *   row, NO sepsis-bundle row for a non-sepsis diagnosis, NO dose-list
 *   child, and never more than 10 actionable additions;
 * - named wrong links from the review must not be visible additions;
 * - a proh/hid row never counts as diagnosis coverage: positions whose
 *   visible additions are empty are counted and reported honestly
 *   (empty / empty-common / empty-critical), not hidden behind a
 *   coverage claim.
 * - SILENT positions (review 04): no visible addition AND no core label
 *   tagged for the diagnosis (PL[].dx link into the complaint core), so
 *   choosing the diagnosis changes nothing on screen. Gate: zero silent
 *   CRITICAL positions, and every remaining silent position must be a
 *   documented dxException with a reason, one by one; a stale exception
 *   (position no longer silent) also fails. Silent total is printed.
 * - sepsis-bundle rows belong only to sepsis-like diagnoses
 *   (isSepsisDx): a compound name with a non-infective alternative
 *   (Cholecystitis / biliary colic / cholangitis), chronic biliary
 *   cholangitis (PSC/PBC), TB/PD peritonitis, septic arthritis and
 *   parenthetical mentions do not take the bundle.
 * Usage: node test/planlink.js */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const problems = [];
const fail = m => problems.push(m);

const LEGACY_FROZEN = ["as","cp2","cq1","cq10","cq100","cq101","cq102","cq103","cq104","cq105","cq106","cq107","cq108","cq109","cq11","cq110","cq111","cq112","cq113","cq114","cq115","cq116","cq117","cq118","cq119","cq12","cq120","cq121","cq122","cq123","cq124","cq125","cq126","cq127","cq128","cq129","cq13","cq130","cq131","cq132","cq133","cq134","cq135","cq136","cq137","cq138","cq139","cq14","cq140","cq141","cq142","cq143","cq144","cq145","cq146","cq147","cq148","cq149","cq15","cq150","cq151","cq152","cq153","cq154","cq155","cq156","cq157","cq158","cq159","cq16","cq160","cq161","cq162","cq163","cq164","cq165","cq166","cq167","cq168","cq169","cq17","cq170","cq171","cq172","cq173","cq18","cq19","cq2","cq20","cq21","cq22","cq23","cq24","cq25","cq26","cq27","cq28","cq29","cq3","cq30","cq31","cq32","cq33","cq34","cq35","cq36","cq37","cq38","cq39","cq4","cq40","cq41","cq42","cq43","cq44","cq45","cq46","cq47","cq48","cq49","cq5","cq50","cq51","cq52","cq53","cq54","cq55","cq56","cq57","cq58","cq59","cq6","cq60","cq61","cq62","cq64","cq65","cq66","cq67","cq68","cq69","cq7","cq70","cq71","cq72","cq73","cq74","cq75","cq76","cq77","cq78","cq79","cq8","cq80","cq81","cq82","cq83","cq84","cq85","cq86","cq87","cq88","cq89","cq9","cq90","cq91","cq92","cq93","cq94","cq95","cq96","cq97","cq98","cq99","dt","fg","fh","rt"];

/* --- extraction, same literal method as test/compat-gate.js --- */
function literal(main, name) {
  const marker = 'var ' + name + '=';
  const a = main.indexOf(marker);
  if (a < 0) throw new Error('missing var ' + name);
  let i = a + marker.length;
  while (/\s/.test(main[i])) i++;
  const start = i;
  let depth = 0, inStr = null, esc = false, inLine = false, inBlock = false;
  for (; i < main.length; i++) {
    const c = main[i], n = main[i + 1];
    if (inLine) { if (c === '\n') inLine = false; continue; }
    if (inBlock) { if (c === '*' && n === '/') { inBlock = false; i++; } continue; }
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === inStr) inStr = null; continue; }
    if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
    if (c === '/' && n === '/') { inLine = true; i++; continue; }
    if (c === '/' && n === '*') { inBlock = true; i++; continue; }
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) { i++; break; } }
  }
  return main.slice(start, i);
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts.reduce((a, b) => (b.length > a.length ? b : a), '');
const ctx = {}; vm.createContext(ctx);
const get = k => vm.runInContext('(' + literal(main, k) + ')', ctx);
const GROUPS = get('GROUPS'), GUIDE = get('GUIDE'),
      PLAN = get('PLAN'), CCSPLIT = get('CCSPLIT'), CCRET = get('CCRET');
/* 3.13.10: CPX moved from index.html to cpx.js (size split). */
const CPX = (() => { const s = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8'), s); return s.CPX; })();
const w2 = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w2 });
Object.assign(CPX, w2.CPX2 || {});
const guideP = {};
for (const [cc, g] of Object.entries(GUIDE)) guideP[cc] = g.p;
for (const m of main.matchAll(/GUIDE\["([^"]+)"\]=\{"p":\s*"([^"]+)"/g)) guideP[m[1]] = m[2];
let items = [];
for (const g of GROUPS) for (let x of g.i) {
  x = CCRET[x] || x;
  if (CCSPLIT[x]) items.push(...CCSPLIT[x].map(s => s[0])); else items.push(x);
}
items = [...new Set(items)];
const sideParent = {};
for (const [p, sides] of Object.entries(CCSPLIT)) for (const s of sides) sideParent[s[0]] = p;
const structures = new Map(), guideOnly = [], sidesOf = new Map();
for (const cc of items) {
  const src = CPX[cc] || CPX[sideParent[cc]];
  if (src) {
    if (!structures.has(src.P)) structures.set(src.P, { cc, src });
    if (!sidesOf.has(src.P)) sidesOf.set(src.P, []);
    sidesOf.get(src.P).push(cc);
  } else if (guideP[cc]) guideOnly.push({ cc, p: guideP[cc] });
  else fail('selectable complaint with no structure or GUIDE prefix: ' + cc);
}
if (items.length !== 215) fail('selectable complaints ' + items.length + ' != 215');
if (structures.size !== 173) fail('unique selectable P ' + structures.size + ' != 173');
if (guideOnly.length !== 5) fail('GUIDE-only complaints ' + guideOnly.length + ' != 5');

const planlinkPath = path.join(root, 'planlink.js');
const planlinkBytes = fs.statSync(planlinkPath).size;
const w = {};
vm.runInNewContext(fs.readFileSync(planlinkPath, 'utf8'), { window: w });
const PL = w.PLANLINK;
const spec = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'planlink-spec.json'), 'utf8'));
if (!PL || PL.v !== 1) fail('PLANLINK missing or v != 1');
if (spec.v !== 2) fail('spec v != 2 (authored cores)');

const legacyKeys = Object.keys(PL.legacy || {}).sort();
if (JSON.stringify(legacyKeys) !== JSON.stringify([...LEGACY_FROZEN].sort()))
  fail('legacy differs from frozen list: got ' + legacyKeys.length + ' keys');
for (const k of legacyKeys) if (PL.legacy[k] !== 1) fail('legacy[' + k + '] != 1');

/* --- core / ccSide checks --- */
const planLabels = new Set(PLAN.flatMap(([, labels]) => labels));
const ANTIBIOTIC = /antibiotic|antibacterial|flucloxacillin|ceftriaxone|doxycycline|amoxicillin|amoxiclav|co-amoxiclav|metronidazole|penicillin v\b|eradicate h\. pylori|treat pid without waiting|cystitis: drug/i;
const MENTION_ONLY = /before antibiotics|do not delay antibiotics|no antibiotic|no routine antibiotic|do not use antibacterial|avoid antibiotics|rather than repeated antibiotics|post-antibiotic|swab before antibiotics|sputum before antibiotics|pus culture before antibiotics|aspirate hot joint before antibiotics|cultures before antibiotics|drug timeline review/i;
const CTRE = /\bct\b|ctpa/i;
const ANTITHROMBOTIC = /antiplatelet|anticoagulant|anticoagulation|aspirin|heparin|lmwh|clopidogrel|dapt\b/i;
const ANTITHROMBOTIC_MENTION = /review anticoagulant|anticoagulant and antiplatelet use|anticoagulant timing|review anticoagulant only|coagulation/i;
const TEMPLATE = /^treat the cause|^assess severity and stability; targeted tests for|^urgent senior \/ specialist referral for .*do not miss|^start guideline treatment for|^urgent senior \/ specialist assessment for|^treat the underlying/i;
const DOSE = /\d+(\.\d+)?\s*(mg|mcg|g\b|ml|units|iu|vials?)\b|\d+\s*(mg|mcg|ml)\s*\/\s*(kg|h|hour|min)/i;
const sizes = [];
const usedExceptions = { antibioticExceptions: new Set(), ctExceptions: new Set(), dangerousExceptions: new Set() };
function checkCore(key, cc, rows, core) {
  if (!Array.isArray(core)) { fail(key + ' (' + cc + '): no core array'); return; }
  sizes.push(core.length);
  if (core.length < 3 || core.length > 12) fail(key + ' (' + cc + '): core size ' + core.length + ' outside 3..12');
  if (new Set(core).size !== core.length) fail(key + ' (' + cc + '): duplicate core labels');
  const byLabel = {};
  rows.forEach(r => { (byLabel[r.l] = byLabel[r.l] || []).push(r); });
  for (const l of core) {
    const rowsFor = byLabel[l];
    if (!rowsFor) { fail(key + ' (' + cc + '): core label not in PL/PLAN: ' + JSON.stringify(l)); continue; }
    if (rowsFor.every(r => r.lt === 'proh')) fail(key + ': proh in core: ' + JSON.stringify(l));
    if (rowsFor.every(r => r.hid)) fail(key + ': hid in core: ' + JSON.stringify(l));
    if (TEMPLATE.test(l)) fail(key + ': template row in core: ' + JSON.stringify(l));
    if (rowsFor[0].par && DOSE.test(l)) fail(key + ': dose child in core: ' + JSON.stringify(l));
    if (ANTIBIOTIC.test(l) && !MENTION_ONLY.test(l)) {
      if (spec.antibioticExceptions[key]) usedExceptions.antibioticExceptions.add(key);
      else fail(key + ' (' + cc + '): antibiotic in core without documented exception: ' + JSON.stringify(l));
    }
    if (CTRE.test(l)) {
      if (spec.ctExceptions[key]) usedExceptions.ctExceptions.add(key);
      else fail(key + ' (' + cc + '): CT in core without documented exception: ' + JSON.stringify(l));
    }
    if ((ANTITHROMBOTIC.test(l) && !ANTITHROMBOTIC_MENTION.test(l)) || /benzodiazepine/i.test(l)) {
      if (spec.dangerousExceptions[key]) usedExceptions.dangerousExceptions.add(key);
      else if (ANTITHROMBOTIC.test(l) && !ANTITHROMBOTIC_MENTION.test(l))
        fail(key + ' (' + cc + '): antiplatelet/anticoagulant in core without documented exception: ' + JSON.stringify(l));
    }
  }
  // Smart must shorten: core (nearly) all of a large PL is not a core.
  if (rows.length >= 10 && core.length >= 0.8 * rows.length && !(spec.coreFullExceptions || {})[key])
    fail(key + ' (' + cc + '): core is ' + core.length + '/' + rows.length +
         ' of PL (>=80%) without documented coreFullExceptions entry');
}
for (const [P, o] of structures) {
  const entry = PL.cc[P];
  if (!entry) { fail(P + ' (' + o.cc + '): no PLANLINK.cc entry'); continue; }
  if (!entry.f || !spec.families[entry.f]) fail(P + ': missing/unknown family ' + entry.f);
  checkCore(P, o.cc, o.src.PL, entry.core);
}
for (const g of guideOnly) {
  const entry = PL.cc[g.p];
  if (!entry) { fail(g.p + ' (' + g.cc + '): no PLANLINK.cc entry'); continue; }
  checkCore(g.p, g.cc, [...planLabels].map(l => ({ l, dx: [] })), entry.core);
}
for (const key of Object.keys(PL.cc))
  if (!structures.has(key) && !guideOnly.some(g => g.p === key)) fail('PLANLINK.cc key not selectable: ' + key);
/* ccSide: authored side cores, checked against the parent structure */
const sideOwner = {};
for (const [P, names] of sidesOf) for (const n of names) sideOwner[n] = P;
for (const [name, entry] of Object.entries(PL.ccSide || {})) {
  const P = sideOwner[name];
  if (!P) { fail('ccSide name is not a selectable complaint: ' + JSON.stringify(name)); continue; }
  checkCore(P, name, structures.get(P).src.PL, entry.core);
}
for (const list of ['antibioticExceptions', 'ctExceptions', 'dangerousExceptions']) {
  for (const key of Object.keys(spec[list] || {})) {
    if (!PL.cc[key]) fail(list + ' names unknown complaint: ' + key);
    else if (!usedExceptions[list].has(key))
      fail(list + ' has stale (unused) exception: ' + key + ' — re-justify or remove');
  }
}

/* --- Dyspnea / Pneumonia acceptance example ---
   Echo is deliberately NOT in core: the only bloods label bundles echo
   ("FBC, U&E, glucose, echo") and cannot be split in this layer, so the
   combined label stays in Other rather than teaching echo for every SOB. */
const sob = structures.get('cq1');
if (!sob || sob.cc !== 'Shortness of breath') fail('cq1 is not Shortness of breath');
const sobCore = (PL.cc.cq1 || {}).core || [];
for (const need of ['ABCDE, sit up, monitor', 'Oxygen to target SpO2', 'ECG and SpO2 now',
                    'Chest X-ray', 'Blood gas'])
  if (!sobCore.includes(need)) fail('cq1 core missing acceptance item: ' + JSON.stringify(need));
if (sobCore.includes('Antibiotics by CURB-65')) fail('cq1 core must not contain Antibiotics by CURB-65');
if (sobCore.includes('FBC, U&E, glucose, echo')) fail('cq1 core must not bundle echo for every SOB');
const pneuRow = sob.src.PL.find(p => p.l === 'Antibiotics by CURB-65');
const pneuDx = sob.src.DX.find(d => d.name === 'Pneumonia');
if (!pneuRow || !pneuDx || !(pneuRow.dx || []).includes(pneuDx.id))
  fail('Antibiotics by CURB-65 is not a Pneumonia addition via PL[].dx');

/* --- diagnosis additions: purification + honest empty count --- */
const BUNDLE = new Set([
  'Chest X-ray and urinalysis',
  'CBC, electrolytes, BUN, creatinine, liver panel', 'Lactate',
  'Antibiotics within 60 minutes', 'Crystalloid 30 mL/kg',
  'IV antibiotics for sepsis', 'Cultures, lactate, antibiotics', 'Early antibiotics']);
/* Keep in sync with isSepsisDx in tools/planlink-build.js. Audit 3.12 (data lane):
 * the sepsis-bundle labels were reworded to single complete actions/fragments removed:
 * 'Blood cultures, two sites and any lines' -> 'Blood cultures from two sites including
 * any lines' (single action, no longer a bundle kid) and 'Cultures, lactate, then
 * antibiotics' -> 'Cultures, lactate, antibiotics' (still a bundle parent). */
const SEPSIS_COMPOUND_EXCLUDE = new Set(['cq2_dx_chole']);
function isSepsisDx(name, key) {
  if (SEPSIS_COMPOUND_EXCLUDE.has(key)) return false;
  const bare = name.replace(/\([^)]*\)/g, ' ');
  if (/primary biliary cholangitis|sclerosing cholangitis|tubercul|tb peritonitis|peritoneal dialysis peritonitis|septic (arthritis|bursitis|discitis)|predisposing to|after meningitis/i.test(bare)) return false;
  return /sepsis|septic|meningitis|endocarditis|cholangitis|pyelonephritis|necrotising (fasciitis|soft)|neutropenic|peritonitis/i.test(bare);
}
const WRONG_LINKS = [ // review C14/C15 + Hess/BPPV: [P, dx name, label]
  ['cq1', 'Anaphylaxis', 'Heimlich'],
  ['cq10', 'Lymphoedema', 'CT abdomen'],
  ['cq35', 'Rheumatoid arthritis', 'Targeted tests only (no routine HLA-B27)'],
  ['cq34', 'Rheumatoid arthritis', 'Targeted tests only (no routine HLA-B27)'],
  ['cq100', 'Cervicitis (GC/chlamydia)', 'Urgent obstetrics'],
  ['cq46', 'Paracetamol overdose', 'Opioid: naloxone 0.04 to 0.05 mg IV to start'],
  ['cq46', 'Opioid toxicity', 'Paracetamol: NAC'],
  ['cq44', 'Immune thrombocytopenia (ITP)', 'Hess test'],
  ['cq44', 'Haemophilia (coagulation defect)', 'Hess test'],
  ['cq25', 'BPPV', 'Hold at least 30 seconds'],
  // review 04 authored wrong links
  ['cq100', 'Syphilis', 'Admit severe STD illness'],
  ['cq100', 'Pelvic infection (PID)', 'Urgent obstetrics'],
  ['cq144', 'Prerenal / hypovolaemia', 'Sepsis pathway, cultures, early antibiotics, fluid resuscitation guided by status'],
  ['cq11', 'Cerebral malaria', 'Cultures, CT, LP'],
  ['cq43', 'DRESS', 'Over 90% red or detachment: admit'],
  ['cq165', 'Thyrotoxicosis', 'Same-day assessment for suicidal thoughts, severe palpitations/AF, or alcohol withdrawal with tremor and autonomic features; involve crisis, cardiology/endocrine or alcohol services as appropriate.'],
  ['cq91', 'Bleeding ulcer or GI bleed', 'Full blood count, ESR'],
  ['cq91', 'Bleeding ulcer or GI bleed', 'Stool blood and parasites'],
  ['cq25', 'Vasovagal faint', 'Ambulatory ECG, tilt test'],
  ['cq59', 'Pain referred from throat or teeth', 'Quinsy/trismus/drooling: urgent ENT, drainage and antibiotics, airway assessment; dental referral for tooth source'],
  ['cq8', 'Pulmonary embolism', 'Alteplase 100 mg IV over 2 h for massive PE'],
  ['cq38', 'Diabetic ketoacidosis', 'Ketones'],
  ['cq32', 'Sepsis or septic shock', 'Stop transfusion'],
];
let dxPositions = 0, emptyAdds = 0, emptyCommon = 0, emptyCritical = 0,
    templateVisible = 0, bundleVisible = 0, doseChildVisible = 0, maxAdds = 0,
    silentCount = 0, silentCritical = 0;
const emptyKeys = new Set(), silentKeys = new Set(), addsByKey = new Map();
for (const [P, o] of structures) {
  const core = new Set((PL.cc[P] || {}).core || []);
  const byId = {};
  o.src.PL.forEach(p => { byId[p.id] = p; });
  const choiceDrugParents = new Set();
  for (const p of o.src.PL) {
    if (!p.pt) continue;
    const kids = o.src.PL.filter(q => q.par === p.id);
    if (p.pt === 'choice' && kids.length &&
        kids.filter(k => DOSE.test(k.l)).length >= Math.ceil(kids.length / 2))
      choiceDrugParents.add(p.id);
  }
  for (const d of o.src.DX) {
    dxPositions++;
    const key = P + '_' + d.id;
    const ov = PL.dx[key] || {};
    const hide = new Set(ov.hide || []);
    const adds = new Set();
    for (const p of o.src.PL) {
      if (p.lt === 'proh' || p.hid || p.pt || core.has(p.l) || hide.has(p.l)) continue;
      /* A step whose package is hidden for this diagnosis is hidden too
         (3.11.8, same rule as plDxPlan): hiding a package hides all its
         steps, even rows the hide list does not name. An explicitly
         added step is the exception, as in plDxPlan. */
      if (p.par) { const par = byId[p.par]; if (par && hide.has(par.l) && !(ov.add || []).includes(p.l)) continue; }
      if ((ov.add || []).includes(p.l) || (p.dx || []).includes(d.id)) adds.add(p.l);
    }
    for (const l of adds) {
      const row = o.src.PL.find(p => p.l === l);
      if (TEMPLATE.test(l)) { templateVisible++; fail(key + ' (' + d.name + '): template addition visible: ' + JSON.stringify(l)); }
      if (BUNDLE.has(l) && !isSepsisDx(d.name, key)) {
        bundleVisible++;
        fail(key + ' (' + d.name + '): sepsis-bundle addition visible for non-sepsis diagnosis: ' + JSON.stringify(l));
      }
      if (row && row.par && (DOSE.test(l) || choiceDrugParents.has(row.par))) {
        doseChildVisible++;
        fail(key + ' (' + d.name + '): dose-list child visible: ' + JSON.stringify(l));
      }
    }
    /* Tree packages (3.11.8): steps of a visible package render inside
       the package, not as flat additions — same definition as plDxPlan,
       where a pt parent never consumes a cap slot. The cap counts flat
       rows only; the template/bundle/dose checks above still run over
       every addition, steps included. */
    const flatAdds = new Set(adds);
    for (const l of adds) {
      const row = o.src.PL.find(p => p.l === l);
      if (row && row.par) {
        const par = byId[row.par];
        if (par && ((par.dx || []).includes(d.id) || (ov.add || []).includes(par.l))
            && !(ov.hide || []).includes(par.l) && !par.hid && par.lt !== 'proh')
          flatAdds.delete(l);
      }
    }
    if (flatAdds.size > 10) fail(key + ' (' + d.name + '): ' + flatAdds.size + ' visible additions exceeds cap 10');
    maxAdds = Math.max(maxAdds, flatAdds.size);
    addsByKey.set(key, adds);
    if (!adds.size) {
      emptyAdds++; emptyKeys.add(key);
      if (d.commonness === 'common' || d.commonness === 'very common') emptyCommon++;
      if (d.critical) emptyCritical++;
      /* silent: nothing added and no core label tagged for this dx */
      const coreTagged = [...core].some(l =>
        o.src.PL.some(p => p.l === l && (p.dx || []).includes(d.id)));
      if (!coreTagged) {
        silentCount++; silentKeys.add(key);
        if (d.critical) {
          silentCritical++;
          fail(key + ' (' + d.name + '): CRITICAL silent position — no addition, no core tag');
        }
      }
    }
  }
}
/* Audit 3.12 (data lane): 3,335 -> 3,327 after merging 8 duplicate dx names
 * (each duplicate was a second id for the same diagnosis in one complaint). */
if (dxPositions !== 3327) fail('diagnosis positions ' + dxPositions + ' != 3327');
for (const [P, name, label] of WRONG_LINKS) {
  const o = structures.get(P);
  const d = o.src.DX.find(x => x.name === name);
  if (!d) { fail('wrong-link check: dx not found ' + P + ' ' + name); continue; }
  const ov = PL.dx[P + '_' + d.id] || {};
  if (!(ov.hide || []).includes(label))
    fail('wrong link not hidden: ' + P + ' ' + name + ' -> ' + JSON.stringify(label));
}
/* dx entries and exceptions must be real, not stale */
for (const [key, entry] of Object.entries(PL.dx || {})) {
  const P = key.split('_')[0];
  const o = structures.get(P);
  if (!o) { fail('PLANLINK.dx key with unknown P: ' + key); continue; }
  const d = o.src.DX.find(x => P + '_' + x.id === key);
  if (!d) { fail('PLANLINK.dx key not a diagnosis position: ' + key); continue; }
  for (const l of entry.add || []) {
    const rowsFor = o.src.PL.filter(r => r.l === l);
    if (!rowsFor.length) fail(key + ': add label not in PL: ' + JSON.stringify(l));
    else if (rowsFor.every(r => r.lt === 'proh' || r.hid)) fail(key + ': add label proh/hid: ' + JSON.stringify(l));
    if ((PL.cc[P].core || []).includes(l)) fail(key + ': add label already in core: ' + JSON.stringify(l));
  }
  for (const l of entry.hide || []) {
    const rowsFor = o.src.PL.filter(r => r.l === l);
    if (!rowsFor.length) fail(key + ': hide label not in PL: ' + JSON.stringify(l));
    else if (!rowsFor.some(r => (r.dx || []).includes(d.id)) && !(entry.add || []).includes(l))
      fail(key + ': hide label is not linked to this diagnosis (stale hide): ' + JSON.stringify(l));
  }
}
const exceptionKeys = new Set();
for (const e of spec.dxExceptions || []) {
  if (!e.reason) fail('dx exception without reason: ' + e.key);
  exceptionKeys.add(e.key);
  if (!silentKeys.has(e.key))
    fail('dx exception is stale (position is not silent): ' + e.key);
}
for (const key of silentKeys)
  if (!exceptionKeys.has(key))
    fail(key + ': silent position without documented dxException reason');
/* sepsis rule, named cases (review 04 blocker 4): the compound biliary
 * name takes no bundle; true cholangitis/SBP keep their authored subset. */
for (const [name, key, want] of [
  ['Cholecystitis / biliary colic / cholangitis', 'cq2_dx_chole', false],
  ['Acute cholangitis', 'cq2_dx_cholangitis_r2', true],
  ['Spontaneous bacterial peritonitis', 'cq2_dx_sbp_r2', true],
  ['Primary sclerosing cholangitis', 'cq15_dx_primary_sclerosing_cholangit_r21', false],
  ['PBC / sclerosing cholangitis', 'cq15_dx_pbc', false],
  ['Tuberculous peritonitis', 'cq141_dx_tb', false],
  ['Peritoneal dialysis peritonitis', 'cq2_dx_peritoneal_dialysis_peritoni_r21', false],
  ['Septic arthritis', 'cq160_dx_septic', false],
  ['Valve disease (aortic stenosis, endocarditis)', 'cp2_dx_valve', false],
  ['Sepsis or septic shock', 'cq32_dx_sepsis', true],
]) if (isSepsisDx(name, key) !== want)
  fail('isSepsisDx(' + JSON.stringify(name) + ', ' + key + ') != ' + want);
for (const l of addsByKey.get('cq2_dx_chole') || [])
  if (BUNDLE.has(l)) fail('cq2_dx_chole: bundle row visible for compound biliary name: ' + JSON.stringify(l));
for (const key of ['cq2_dx_cholangitis_r2', 'cq2_dx_sbp_r2'])
  for (const need of ['Blood cultures from two sites including any lines', 'Antibiotics within 60 minutes'])
    if (!(addsByKey.get(key) || new Set()).has(need))
      fail(key + ': authored sepsis subset missing ' + JSON.stringify(need));
if (planlinkBytes > 200000) fail('planlink.js too large: ' + planlinkBytes + ' bytes');

if (problems.length) {
  console.error('PLANLINK TEST FAILED (' + problems.length + '):');
  problems.slice(0, 60).forEach(p => console.error(' -', p));
  process.exit(1);
}
sizes.sort((a, b) => a - b);
const dist = {};
sizes.forEach(s => { dist[s] = (dist[s] || 0) + 1; });
console.log('planlink OK: legacy', legacyKeys.length,
  '| cores', Object.keys(PL.cc).length, 'ccSide', Object.keys(PL.ccSide || {}).length,
  'labels', sizes.reduce((a, b) => a + b, 0),
  'size min/median/max', sizes[0] + '/' + sizes[Math.floor(sizes.length / 2)] + '/' + sizes[sizes.length - 1],
  '| dx positions', dxPositions, 'dx entries', Object.keys(PL.dx).length,
  'exceptions', exceptionKeys.size, '| planlink.js', planlinkBytes, 'bytes');
console.log('core size distribution (incl. ccSide):', JSON.stringify(dist));
console.log('visible additions: max', maxAdds, '| template visible', templateVisible,
  '| sepsis-bundle visible (non-sepsis)', bundleVisible, '| dose-child visible', doseChildVisible);
console.log('EMPTY additions (honest count, plan already in core or no PL row):',
  emptyAdds + '/' + dxPositions, '| common/very-common empty', emptyCommon,
  '| critical empty', emptyCritical);
console.log('SILENT positions (no addition, no core tag):', silentCount,
  '| silent critical', silentCritical,
  '| documented dxExceptions', exceptionKeys.size);
