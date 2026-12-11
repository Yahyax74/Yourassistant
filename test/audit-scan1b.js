/* Stage-1b: corrected sex coverage scan. */
'use strict';
const fs = require('fs'), vm = require('vm');
const L = require('/home/hatch/workspace/yourassistant-review/audit-3.12/data/test/audit-load.js');
const SEXF = L.SEXF;
const CPX = L.CPX;

// sex-word regexes, excluding known false positives
const femaleWords = /pregnan|ovarian|ovary|uterine|uterus|vaginal|vagina|cervi[xc]|breast|menstr|period|labia|vulv|endometr|placenta|fetus|fetal|ectopic pregnancy|miscarriage|postpartum|breastfeed|oestrogen|estrogen|gynec|mammary|menopaus/i;
const maleWords = /prostate|testicular|testicle|testis|penile|penis|scrotal|scrotum|erectile|epididym|seminal|balanitis|phimosis|priapism|hydrocele|varicocele|sperm|testicular torsion/i;
const FALSE_POS = /cervical (spine|rib|radiculopathy|artery|myelopathy|lymphadenitis)|periodontitis|window-period|ectopic ACTH|Pancoast|cervical rib/i;

const posKey = (P, dxid) => P + '|' + dxid;
const mixedSet = new Set(SEXF.MIXED || []);
const leaks = [];
let covered = 0, sexWordPos = 0;
for (const [cc, c] of Object.entries(CPX)) {
  for (const d of (c.DX || [])) {
    const name = d.name;
    if (FALSE_POS.test(name)) continue;
    const isF = femaleWords.test(name), isM = maleWords.test(name);
    if (!isF && !isM) continue;
    sexWordPos++;
    const pk = posKey(c.P, d.id);
    const inF = SEXF.F && SEXF.F[name], inM = SEXF.M && SEXF.M[name];
    const posOverride = SEXF.POS && SEXF.POS[pk];
    const varEntry = SEXF.VAR && SEXF.VAR[pk];
    const mixedCovered = mixedSet.has(name) && !!varEntry;
    // a name is covered if: in F/M set (and the word matches that sex), or POS override, or MIXED+VAR
    let ok = false, how = '';
    if (isF && !isM && (inF || posOverride === 'f' || mixedCovered)) { ok = true; how = inF ? 'F-name' : posOverride ? 'POS' : 'MIXED+VAR'; }
    if (isM && !isF && (inM || posOverride === 'm' || mixedCovered)) { ok = true; how = inM ? 'M-name' : posOverride ? 'POS' : 'MIXED+VAR'; }
    if (isF && isM && (mixedCovered || posOverride)) { ok = true; how = 'mixed-covered'; }
    if (ok) covered++;
    else leaks.push({ cc, P: c.P, dxid: d.id, name, isF, isM, inF: !!inF, inM: !!inM, posOverride: posOverride || null, mixed: mixedSet.has(name), var: !!varEntry });
  }
}
console.log('sex-word positions:', sexWordPos, 'covered:', covered, 'LEAKS:', leaks.length);
for (const l of leaks) console.log(' LEAK', JSON.stringify(l));

// VAR / POS / MIXED referential integrity
const allPos = new Set();
for (const c of Object.values(CPX)) for (const d of (c.DX || [])) allPos.add(c.P + '|' + d.id);
const varOrphans = Object.keys(SEXF.VAR || {}).filter(k => !allPos.has(k));
const posOrphans = Object.keys(SEXF.POS || {}).filter(k => !allPos.has(k));
console.log('VAR orphans:', varOrphans, 'POS orphans:', posOrphans);
// MIXED names with a position that has no VAR entry
const mixedNoVar = [];
for (const [cc, c] of Object.entries(CPX)) for (const d of (c.DX || [])) {
  if (mixedSet.has(d.name) && !SEXF.VAR[posKey(c.P, d.id)]) mixedNoVar.push({ cc, P: c.P, dxid: d.id, name: d.name });
}
console.log('MIXED positions without VAR:', mixedNoVar.length, JSON.stringify(mixedNoVar.slice(0, 20)));
// MIXED names never used as a dx name
const allNames = new Set();
for (const c of Object.values(CPX)) for (const d of (c.DX || [])) allNames.add(d.name);
console.log('MIXED names unused:', [...mixedSet].filter(n => !allNames.has(n)));
// CCF/CCM existence as selectable
const vm2 = vm;
const sides = vm2.runInNewContext('(' + L.lit(L.main, 'CCSPLIT') + ')');
let selectable = [];
for (const n of Object.keys(CPX)) { if (sides[n]) for (const s of sides[n]) selectable.push(s[0]); else selectable.push(n); }
console.log('CCF not selectable:', (SEXF.CCF || []).filter(n => !selectable.includes(n)));
console.log('CCM not selectable:', (SEXF.CCM || []).filter(n => !selectable.includes(n)));
// F/M names unused
console.log('F names unused:', Object.keys(SEXF.F || {}).filter(n => !allNames.has(n)).length);
console.log('M names unused:', Object.keys(SEXF.M || {}).filter(n => !allNames.has(n)).length);
// IPOS/PPOS/RPOS integrity: check item ids exist
let iposOrphan = 0, iposTotal = 0;
for (const k of Object.keys(SEXF.IPOS || {})) {
  iposTotal++;
  const [P, id] = k.split('|');
  const c = Object.values(CPX).find(x => x.P === P);
  if (!c || ![...(c.H || []), ...(c.E || [])].some(x => x.id === id)) iposOrphan++;
}
console.log('IPOS total:', iposTotal, 'orphans:', iposOrphan);
let pposOrphan = 0;
for (const k of Object.keys(SEXF.PPOS || {})) {
  const [P, label] = k.split('|');
  const c = Object.values(CPX).find(x => x.P === P);
  if (!c || !(c.PL || []).some(x => x.l === label)) pposOrphan++;
}
console.log('PPOS total:', Object.keys(SEXF.PPOS || {}).length, 'orphans:', pposOrphan);
let rposOrphan = 0;
for (const k of Object.keys(SEXF.RPOS || {})) {
  const [P, idx] = k.split('|');
  const c = Object.values(CPX).find(x => x.P === P);
  if (!c || !(c.RF || [])[+idx]) rposOrphan++;
}
console.log('RPOS total:', Object.keys(SEXF.RPOS || {}).length, 'orphans:', rposOrphan);
fs.writeFileSync('/tmp/sex-leaks.json', JSON.stringify(leaks, null, 1));
