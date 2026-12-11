/* Stage-1 static audit scan (scratch; results to /tmp/audit-scan1.json). */
'use strict';
const fs = require('fs'), vm = require('vm');
const L = require('/home/hatch/workspace/yourassistant-review/audit-3.12/data/test/audit-load.js');
const out = { meta: {}, complaints: {}, dx: {}, plan: {}, coverage: {}, rx: {}, sex: {}, calc: {}, bundles: {} };
const CPX = L.CPX, DXM = L.DXM;

// ---------- complaints / selectable ----------
const sides = vm.runInNewContext('(' + L.lit(L.main, 'CCSPLIT') + ')');
const CCRET = vm.runInNewContext('(' + L.lit(L.main, 'CCRET') + ')');
let selectable = [];
const sideParent = {};
for (const n of Object.keys(CPX)) {
  if (sides[n]) { for (const s of sides[n]) { selectable.push(s[0]); sideParent[s[0]] = n; } }
  else selectable.push(n);
}
out.meta.structures = Object.keys(CPX).length;
out.meta.selectable = selectable.length;
out.meta.selectableUnique = new Set(selectable).size;
out.complaints.dupSelectable = selectable.filter((n, i) => selectable.indexOf(n) !== i);
out.complaints.orNames = Object.keys(CPX).filter(n => /\bor\b/i.test(n));
out.complaints.andNames = Object.keys(CPX).filter(n => /\band\b/i.test(n));
out.complaints.slashNames = Object.keys(CPX).filter(n => n.includes('/'));
out.complaints.selectableWithOr = selectable.filter(n => /\bor\b/i.test(n));
// CCRET aliases: do they resolve to a CPX key or side?
out.complaints.ccret = Object.entries(CCRET).map(([k, v]) => ({ k, v, resolves: !!CPX[v] || !!sideParent[v] || selectable.includes(v) }));
out.complaints.ccretUnresolved = out.complaints.ccret.filter(x => !x.resolves);
// GROUPS entries not in CPX and not CCRET/side
const listed = L.GROUPS.flatMap(g => g.i);
out.complaints.groupsNotInCpx = listed.filter(n => !CPX[n] && !CCRET[n] && !selectable.includes(n));
out.complaints.cpxNotInGroups = Object.keys(CPX).filter(n => !listed.includes(n) && !Object.values(CCRET).includes(n));
// duplicate P ids
const pCount = {};
for (const c of Object.values(CPX)) pCount[c.P] = (pCount[c.P] || 0) + 1;
out.complaints.dupP = Object.entries(pCount).filter(([, n]) => n > 1);
// structures with no DX / no PL
out.complaints.noDx = Object.keys(CPX).filter(n => !(CPX[n].DX || []).length);
out.complaints.noPl = Object.keys(CPX).filter(n => !(CPX[n].PL || []).length);

// ---------- diagnoses ----------
const pos = []; // {cc,P,dxid,name,critical}
const nameToIds = {}, idToNames = {};
for (const [cc, c] of Object.entries(CPX)) {
  for (const d of (c.DX || [])) {
    pos.push({ cc, P: c.P, dxid: d.id, name: d.name, critical: !!d.critical });
    (nameToIds[d.name] = nameToIds[d.name] || new Set()).add(d.id);
    (idToNames[d.id] = idToNames[d.id] || new Set()).add(d.name);
  }
}
out.meta.dxPositions = pos.length;
out.meta.dxCritical = pos.filter(p => p.critical).length;
out.dx.sameNameDiffId = Object.entries(nameToIds).filter(([, s]) => s.size > 1).map(([n, s]) => ({ name: n, ids: [...s] }));
out.dx.sameIdDiffName = Object.entries(idToNames).filter(([, s]) => s.size > 1).map(([id, s]) => ({ id, names: [...s] }));
out.dx.orNames = [...new Set(pos.filter(p => /\bor\b/i.test(p.name)).map(p => p.name))];
out.dx.andNames = [...new Set(pos.filter(p => /\band\b/i.test(p.name)).map(p => p.name))];
out.dx.slashNames = [...new Set(pos.filter(p => p.name.includes('/')).map(p => p.name))];
out.dx.emptyName = pos.filter(p => !p.name || !p.name.trim());
out.dx.weirdWhitespace = pos.filter(p => p.name !== p.name.trim() || /\n/.test(p.name)).map(p => ({ cc: p.cc, name: JSON.stringify(p.name) }));
out.dx.noEvidence = pos.filter(p => {
  const c = CPX[p.cc]; const d = (c.DX || []).find(x => x.id === p.dxid);
  return !d.for || !d.for.length;
}).map(p => ({ cc: p.cc, dxid: p.dxid, name: p.name }));
out.dx.dupWithinComplaint = [];
for (const [cc, c] of Object.entries(CPX)) {
  const seen = {};
  for (const d of (c.DX || [])) { seen[d.name] = (seen[d.name] || 0) + 1; }
  for (const [n, k] of Object.entries(seen)) if (k > 1) out.dx.dupWithinComplaint.push({ cc, name: n, count: k });
}
// unique dx names total
out.meta.dxUniqueNames = Object.keys(nameToIds).length;

// ---------- plan rows ----------
let plRows = 0, plNoId = [], plDupIds = {}, plEmptyLabel = [], plNoDx = 0, plDxUnknown = [];
const plIdSeen = {};
for (const [cc, c] of Object.entries(CPX)) {
  for (const r of (c.PL || [])) {
    plRows++;
    if (!r.l || !String(r.l).trim()) plEmptyLabel.push({ cc, row: JSON.stringify(r).slice(0, 160) });
    if (!r.id) plNoId.push({ cc, l: r.l });
    else { if (plIdSeen[r.id]) plDupIds[r.id] = (plDupIds[r.id] || 1) + 1; plIdSeen[r.id] = true; }
    const dxs = r.dx || [];
    if (!dxs.length) plNoDx++;
    for (const dx of dxs) {
      if (!(c.DX || []).some(d => d.id === dx)) plDxUnknown.push({ cc, label: r.l, dx });
    }
  }
}
out.plan.rows = plRows;
out.plan.noId = plNoId;
out.plan.noIdCount = plNoId.length;
out.plan.dupIds = Object.entries(plDupIds).map(([id, n]) => ({ id, count: n }));
out.plan.emptyLabel = plEmptyLabel;
out.plan.rowsNoDx = plNoDx;
out.plan.dxUnknown = plDxUnknown;
// compound-ish labels
const compound = (l) => /\bor\b/i.test(l) || /\band\b/i.test(l) || l.includes('/') || /\(.*(,| or ).*\)/.test(l);
let compRows = [];
for (const [cc, c] of Object.entries(CPX)) {
  for (const r of (c.PL || [])) if (compound(r.l || '')) compRows.push({ cc, P: c.P, l: r.l, n: (r.n || '').slice(0, 120), dx: r.dx || [] });
}
out.plan.compoundLabelRows = compRows.length;
out.plan.compoundSample = compRows.slice(0, 40);
// note text with embedded choices (n field)
let noteChoice = [];
for (const [cc, c] of Object.entries(CPX)) {
  for (const r of (c.PL || [])) {
    const n = r.n || '';
    if (/\bor\b/i.test(n) && /(mg|g\b|ml|mcg|unit|tablet|capsule|IV|IM|oral|dose)/i.test(n)) noteChoice.push({ cc, l: r.l, n: n.slice(0, 200) });
  }
}
out.plan.noteWithDrugOr = noteChoice.length;
out.plan.noteWithDrugOrSample = noteChoice.slice(0, 30);

// ---------- coverage: plan + reading per dx position ----------
// plan coverage: any PL row with dx containing dxid, or PLANLINK core tagged? (PL[].dx link into core handled separately)
const noPlan = [], noRead = [], noPlanCrit = [], noReadCrit = [];
const dxmOrphans = [];
const dxmKeys = new Set(Object.keys(DXM));
for (const p of pos) {
  const c = CPX[p.cc];
  const hasPlan = (c.PL || []).some(r => (r.dx || []).includes(p.dxid));
  if (!hasPlan) { noPlan.push(p); if (p.critical) noPlanCrit.push(p); }
  const key = p.P + '_' + p.dxid;
  const refs = DXM[key];
  const hasRead = refs && JSON.stringify(refs) !== '[[],[]]' && JSON.stringify(refs) !== '[[],[]]' && refs.flat(2).length > 0;
  if (!hasRead) { noRead.push(p); if (p.critical) noReadCrit.push(p); }
  dxmKeys.delete(key);
}
out.coverage.noPlan = noPlan.length; out.coverage.noPlanCrit = noPlanCrit.length;
out.coverage.noPlanSample = noPlan.slice(0, 25);
out.coverage.noRead = noRead.length; out.coverage.noReadCrit = noReadCrit.length;
out.coverage.noReadSample = noRead.slice(0, 25);
out.coverage.dxmOrphanKeys = [...dxmKeys].slice(0, 40);
out.coverage.dxmOrphanCount = dxmKeys.size;
// DXM entries with empty refs
let dxmEmpty = 0, dxmNonEmpty = 0;
for (const [k, v] of Object.entries(DXM)) {
  const flat = JSON.stringify(v);
  if (!v || (Array.isArray(v) && v.flat(3).length === 0)) dxmEmpty++; else dxmNonEmpty++;
}
out.coverage.dxmEmpty = dxmEmpty; out.coverage.dxmNonEmpty = dxmNonEmpty;

// ---------- Rx (static classification) ----------
// RXWIRE: dxKey -> card id? RXREL: dxKey -> related card; RXJUST: dxKey -> justification text; RXWARN: dxKey -> warning
const rxClass = { exact: 0, related: 0, warn: 0, just: 0, none: 0 };
const rxNone = [], rxRelated = [];
for (const p of pos) {
  const key = p.P + '_' + p.dxid;
  if (L.RXWIRE && L.RXWIRE[key]) rxClass.exact++;
  else if (L.RXREL && L.RXREL[key]) { rxClass.related++; rxRelated.push({ key, name: p.name, cc: p.cc, rel: L.RXREL[key] }); }
  else if (L.RXWARN && L.RXWARN[key]) rxClass.warn++;
  else if (L.RXJUST && L.RXJUST[key]) rxClass.just++;
  else { rxClass.none++; rxNone.push({ key, name: p.name, cc: p.cc, critical: p.critical }); }
}
out.rx.classes = rxClass;
out.rx.noneSample = rxNone.filter(p => p.critical).slice(0, 20);
out.rx.related = rxRelated;
out.rx.relTargets = [...new Set(rxRelated.map(r => JSON.stringify(r.rel)))];
// RXJUST keys that are not positions
const posKeys = new Set(pos.map(p => p.P + '_' + p.dxid));
out.rx.justOrphans = Object.keys(L.RXJUST).filter(k => !posKeys.has(k)).length;
out.rx.warnOrphans = Object.keys(L.RXWARN).filter(k => !posKeys.has(k)).length;
out.rx.wireOrphans = Object.keys(L.RXWIRE).filter(k => !posKeys.has(k)).length;
out.rx.relOrphans = Object.keys(L.RXREL).filter(k => !posKeys.has(k)).length;

// ---------- sex ----------
// SEXF: {F:{dxName:1}, M:{dxName:1}} presumably
out.sex.sexfF = L.SEXF && L.SEXF.F ? Object.keys(L.SEXF.F).length : 0;
out.sex.sexfM = L.SEXF && L.SEXF.M ? Object.keys(L.SEXF.M).length : 0;
const allDxNames = new Set(pos.map(p => p.name));
const femaleWords = /pregnan|ovarian|ovary|uterine|uterus|vaginal|vagina|cervi|breast|menstr|period|labia|vulv|endometr|placenta|fetus|fetal|ectopic|miscarriage|postpartum|breastfeed|oestrogen|estrogen|gynec|mammary/i;
const maleWords = /prostate|testicular|testicle|testis|penile|penis|scrotal|scrotum|erectile|epididym|seminal|balanitis|phimosis|priapism|hydrocele|varicocele|sperm/i;
const sexWordDx = pos.filter(p => femaleWords.test(p.name) || maleWords.test(p.name));
out.sex.dxWithSexWords = sexWordDx.length;
out.sex.dxWithSexWordsNotInSexf = sexWordDx.filter(p => {
  const f = L.SEXF.F && L.SEXF.F[p.name], m = L.SEXF.M && L.SEXF.M[p.name];
  return !f && !m;
}).map(p => ({ cc: p.cc, name: p.name }));
out.sex.sexfNamesNotDx = [...Object.keys(L.SEXF.F || {}), ...Object.keys(L.SEXF.M || {})].filter(n => !allDxNames.has(n));
// sex-specific item labels (H/E) in opposite-sex complaints? flag labels with sex words inside complaints whose name is sex-specific opposite
// simpler: count H/E labels containing sex words across all complaints
let sexItemLabels = [];
for (const [cc, c] of Object.entries(CPX)) {
  for (const sec of ['H', 'E']) for (const it of (c[sec] || [])) {
    const lab = it.label || '';
    if (femaleWords.test(lab) || maleWords.test(lab)) sexItemLabels.push({ cc, sec, label: lab });
  }
}
out.sex.itemLabelsWithSexWords = sexItemLabels.length;
out.sex.itemLabelsSample = sexItemLabels.slice(0, 30);

// ---------- calculators ----------
// CALC per complaint: c.CALC is object map? check shape
let calcRefs = 0, calcMissing = [], calcOrphans = new Set(Object.keys(L.CXL_LINKS || {}));
const calcUsed = new Set();
for (const [cc, c] of Object.entries(CPX)) {
  const cl = c.CALC || {};
  for (const k of Object.keys(cl)) {
    calcRefs++;
    calcUsed.add(k);
    if (!L.CXL_LINKS || !L.CXL_LINKS[k]) calcMissing.push({ cc, calc: k });
  }
}
out.calc.refs = calcRefs;
out.calc.missingFromLinks = calcMissing;
out.calc.unreferencedLinks = [...Object.keys(L.CXL_LINKS || {})].filter(k => !calcUsed.has(k));
out.calc.linksEmpty = Object.entries(L.CXL_LINKS || {}).filter(([, v]) => !v || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length)).map(([k]) => k);
out.calc.calcsKeys = L.CALCS ? Object.keys(L.CALCS).length : 0;
out.calc.cxlMetaKeys = L.CXL_META ? Object.keys(L.CXL_META).length : 0;

fs.writeFileSync('/tmp/audit-scan1.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({
  structures: out.meta.structures, selectable: out.meta.selectable, unique: out.meta.selectableUnique,
  dxPositions: out.meta.dxPositions, critical: out.meta.dxCritical, uniqueDxNames: out.meta.dxUniqueNames,
  dupSelectable: out.complaints.dupSelectable,
  ccretUnresolved: out.complaints.ccretUnresolved.length,
  groupsNotInCpx: out.complaints.groupsNotInCpx,
  cpxNotInGroups: out.complaints.cpxNotInGroups,
  dupP: out.complaints.dupP,
  noDx: out.complaints.noDx, noPl: out.complaints.noPl,
  sameNameDiffId: out.dx.sameNameDiffId.length, sameIdDiffName: out.dx.sameIdDiffName.length,
  dxOr: out.dx.orNames.length, dxAnd: out.dx.andNames.length, dxSlash: out.dx.slashNames.length,
  dxWeirdWs: out.dx.weirdWhitespace.length, dxNoEvidence: out.dx.noEvidence.length,
  dxDupWithin: out.dx.dupWithinComplaint.length,
  planRows: out.plan.rows, planNoId: out.plan.noIdCount, planDupIds: out.plan.dupIds.length,
  planEmptyLabel: out.plan.emptyLabel.length, planRowsNoDx: out.plan.rowsNoDx, planDxUnknown: out.plan.dxUnknown.length,
  planCompound: out.plan.compoundLabelRows, planNoteDrugOr: out.plan.noteWithDrugOr,
  noPlan: out.coverage.noPlan, noPlanCrit: out.coverage.noPlanCrit,
  noRead: out.coverage.noRead, noReadCrit: out.coverage.noReadCrit,
  dxmOrphans: out.coverage.dxmOrphanCount, dxmEmpty: out.coverage.dxmEmpty,
  rx: out.rx.classes, rxJustOrphans: out.rx.justOrphans, rxWarnOrphans: out.rx.warnOrphans, rxWireOrphans: out.rx.wireOrphans, rxRelOrphans: out.rx.relOrphans,
  sexfF: out.sex.sexfF, sexfM: out.sex.sexfM, sexWordDx: out.sex.dxWithSexWords, sexWordDxNotInSexf: out.sex.dxWithSexWordsNotInSexf.length,
  sexfNamesNotDx: out.sex.sexfNamesNotDx.length, sexItemLabels: out.sex.itemLabelsWithSexWords,
  calcRefs: out.calc.refs, calcMissing: out.calc.missingFromLinks.length, calcUnref: out.calc.unreferencedLinks.length, calcEmpty: out.calc.linksEmpty.length,
}, null, 1));
