#!/usr/bin/env node
/* Smart plan linking (PLANLINK) builder — pure node, no dependencies.
 *
 * v2 (after the independent adversarial review, smartplan/03): there is NO
 * algorithmic core selection any more. The old scoring chose a
 * do-not-miss bundle (position in PL + keywords), not the very common
 * items, so cores are now AUTHORED in tools/planlink-spec.json:
 *
 *   complaints[P] = {cc, family, core:[labels...],
 *                    sides?:{<selectable name>:{core:[labels...]}}}
 *   guide[p]      = {cc, family, core:[generic PLAN labels...]}
 *   dxAdd[key]    = [labels]  authored diagnosis additions
 *   dxHide[key]   = [labels]  authored diagnosis hides (wrong PL[].dx links)
 *   dxExceptions  = [{key, reason}] positions with no addition
 *   choice        = {split:{label:[exact parts]}, single:[labels]}
 *                   curated exact-choice parts for every core label
 *                   (3.11.2); a compound parent is a heading/context
 *                   and for old cases, never newly selectable whole.
 *
 * Core means "very common for this complaint" (analgesia, antiemetic,
 * safety-net, follow-up, basic tests), NOT "do not miss the dangerous".
 * Dangerous/rare specific items stay diagnosis additions or behind More.
 * Where the two sides of a split 'or' complaint genuinely differ, sides
 * carries an authored core per selectable name; the UI must prefer
 * PLANLINK.ccSide[name] over PLANLINK.cc[P].
 *
 * Diagnosis additions derive at runtime from PL[].dx plus PLANLINK.dx
 * add/hide. The builder generates hide for every position where a visible
 * addition would be:
 *   - a generic template row ("Assess severity and stability; targeted
 *     tests for X" and siblings) — always;
 *   - a sepsis-bundle row (the six bundle children / bundle parents)
 *     when the diagnosis is not a sepsis-like diagnosis;
 *   - a dose-list child (child row carrying a dose, or any child of a
 *     drug-choice parent) — the parent/category label remains;
 *   - an authored dxHide label (explicit wrong links);
 *   - excess beyond the cap of 10 visible actionable additions
 *     (lowest-ranked hidden; ranking keeps diagnosis-specific
 *     treatment/referral first, generic tests last).
 *
 * UI contract (index.html, separate agent): core/ccSide labels are exact
 * visible labels — a parent label in core/additions must NOT auto-expand
 * to its children, and dx hide must win over any parent expansion.
 * Otherwise dose/bundle children reappear on screen despite hide.
 *
 * The build fails loudly (exit 1, nothing written) on any spec label that
 * does not exist verbatim, proh/hid/template in core, core size outside
 * 3..12, duplicate labels, unknown side names, or invalid dxAdd/dxHide.
 *
 * Usage: node tools/planlink-build.js [--check]   (--check: validate, no write)
 */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const checkOnly = process.argv.includes('--check');

/* ---------- extraction (same literal method as test/compat-gate.js) ---------- */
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
function loadData() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const main = scripts.reduce((a, b) => (b.length > a.length ? b : a), '');
  const ctx = {}; vm.createContext(ctx);
  const get = k => vm.runInContext('(' + literal(main, k) + ')', ctx);
  const GROUPS = get('GROUPS'), GUIDE = get('GUIDE'),
        PLAN = get('PLAN'), CCSPLIT = get('CCSPLIT'), CCRET = get('CCRET');
  /* 3.12.0: CPX moved from index.html to cpx.js (size split). */
  const CPX = (() => { const s = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8'), s); return s.CPX; })();
  const w = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w });
  Object.assign(CPX, w.CPX2 || {});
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
    else throw new Error('selectable complaint with no structure or GUIDE prefix: ' + cc);
  }
  return { CPX, PLAN, structures, guideOnly, sidesOf, selectable: items.length };
}

/* ---------- diagnosis-addition purification rules ---------- */
const TEMPLATE = /^treat the cause|^assess severity and stability; targeted tests for|^urgent senior \/ specialist referral for .*do not miss|^start guideline treatment for|^urgent senior \/ specialist assessment for|^treat the underlying/i;
const BUNDLE_KIDS = new Set([
  'Chest X-ray and urinalysis',
  'CBC, electrolytes, BUN, creatinine, liver panel', 'Lactate',
  'Antibiotics within 60 minutes', 'Crystalloid 30 mL/kg']);
const BUNDLE_PARENTS = new Set([
  'IV antibiotics for sepsis', 'Cultures, lactate, antibiotics', 'Early antibiotics']);
/* Sepsis-like = the diagnosis itself is an acute bacterial infection the
 * bundle belongs to. A sepsis word inside a compound name does NOT count
 * when a non-infective alternative shares the position (biliary colic in
 * cq2_dx_chole must not take the bundle), and neither do chronic biliary
 * "cholangitis" (PSC/PBC), TB or peritoneal-dialysis peritonitis (own
 * pathways), septic arthritis/bursitis/discitis (aspiration pathway), or
 * a parenthetical mention (cause/pattern, not the condition). Keep in
 * sync with isSepsisDx in test/planlink.js; the gate re-measures visible
 * bundle rows with its own copy, so drift fails the gate. */
const SEPSIS_COMPOUND_EXCLUDE = new Set(['cq2_dx_chole']);
function isSepsisDx(name, key) {
  if (SEPSIS_COMPOUND_EXCLUDE.has(key)) return false;
  const bare = name.replace(/\([^)]*\)/g, ' ');
  if (/primary biliary cholangitis|sclerosing cholangitis|tubercul|tb peritonitis|peritoneal dialysis peritonitis|septic (arthritis|bursitis|discitis)|predisposing to|after meningitis/i.test(bare)) return false;
  return /sepsis|septic|meningitis|endocarditis|cholangitis|pyelonephritis|necrotising (fasciitis|soft)|neutropenic|peritonitis/i.test(bare);
}
const DOSE = /\d+(\.\d+)?\s*(mg|mcg|g\b|ml|units|iu|vials?)\b|\d+\s*(mg|mcg|ml)\s*\/\s*(kg|h|hour|min)/i;
const ADD_CAP = 10; // visible actionable additions per diagnosis position

function main() {
  const data = loadData();
  const spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'planlink-spec.json'), 'utf8'));
  const errors = [];
  const fail = m => errors.push(m);
  if (spec.v !== 2) fail('spec v must be 2, got ' + spec.v);
  if (data.structures.size !== 173) fail('expected 173 unique selectable P, got ' + data.structures.size);
  if (data.guideOnly.length !== 5) fail('expected 5 GUIDE-only complaints, got ' + data.guideOnly.length);

  const planRows = data.PLAN.flatMap(([g, labels]) => labels.map(l => ({ g, l, dx: [] })));

  function checkCore(key, cc, rows, core) {
    if (!Array.isArray(core)) { fail(key + ' (' + cc + '): core is not an array'); return null; }
    if (core.length < 3 || core.length > 12)
      fail(key + ' (' + cc + '): core size ' + core.length + ' outside 3..12');
    if (new Set(core).size !== core.length) fail(key + ' (' + cc + '): duplicate core labels');
    const byLabel = {};
    rows.forEach(r => { (byLabel[r.l] = byLabel[r.l] || []).push(r); });
    for (const l of core) {
      const rowsFor = byLabel[l];
      if (!rowsFor) { fail(key + ' (' + cc + '): core label does not exist: ' + JSON.stringify(l)); continue; }
      if (rowsFor.every(r => r.lt === 'proh')) fail(key + ': proh row in core: ' + JSON.stringify(l));
      if (rowsFor.every(r => r.hid)) fail(key + ': hid row in core: ' + JSON.stringify(l));
      if (TEMPLATE.test(l)) fail(key + ': template row in core: ' + JSON.stringify(l));
      if (rowsFor[0].par && DOSE.test(l)) fail(key + ': dose child in core: ' + JSON.stringify(l));
    }
    return core;
  }

  const cc = {}, ccSide = {}, legacy = {};
  for (const [P, o] of data.structures) {
    legacy[P] = 1;
    const entry = spec.complaints[P];
    if (!entry) { fail(P + ' (' + o.cc + '): missing from spec'); continue; }
    if (!spec.families[entry.family]) fail(P + ': unknown family ' + entry.family);
    const core = checkCore(P, o.cc, o.src.PL, entry.core);
    if (core) cc[P] = { f: entry.family, core };
    for (const [name, side] of Object.entries(entry.sides || {})) {
      if (!(data.sidesOf.get(P) || []).includes(name)) {
        fail(P + ': side name is not a selectable side of this structure: ' + JSON.stringify(name));
        continue;
      }
      const sideCore = checkCore(P + '/' + name, name, o.src.PL, side.core);
      if (sideCore) ccSide[name] = { core: sideCore };
    }
  }
  for (const g of data.guideOnly) {
    legacy[g.p] = 1;
    const entry = spec.guide[g.p];
    if (!entry) { fail(g.p + ' (' + g.cc + '): missing from spec.guide'); continue; }
    if (!spec.families[entry.family]) fail(g.p + ': unknown family ' + entry.family);
    const core = checkCore(g.p, g.cc, planRows, entry.core);
    if (core) cc[g.p] = { f: entry.family, core };
  }
  for (const key of Object.keys(spec.complaints))
    if (!data.structures.has(key)) fail('spec complaint not a selectable P: ' + key);
  for (const key of Object.keys(spec.guide))
    if (!data.guideOnly.some(g => g.p === key)) fail('spec guide key not GUIDE-only: ' + key);

  /* ---- exact-choice specification for core labels (3.11.2) ---- */
  const choiceSplit = (spec.choice && spec.choice.split) || {};
  const choiceSingle = (spec.choice && spec.choice.single) || [];
  const coreLabels = new Set();
  Object.values(cc).forEach(e => e.core.forEach(l => coreLabels.add(l)));
  Object.values(ccSide).forEach(e => e.core.forEach(l => coreLabels.add(l)));
  const singleSet = new Set(choiceSingle);
  if (singleSet.size !== choiceSingle.length) fail('choice.single has duplicates');
  for (const l of coreLabels) {
    const inSplit = Object.prototype.hasOwnProperty.call(choiceSplit, l);
    const inSingle = singleSet.has(l);
    if (inSplit === inSingle)
      fail('choice must cover core label exactly once (split xor single): ' + JSON.stringify(l));
  }
  for (const [label, parts] of Object.entries(choiceSplit)) {
    if (!coreLabels.has(label)) fail('choice.split label is not a core label: ' + JSON.stringify(label));
    if (!Array.isArray(parts) || parts.length < 2)
      fail('choice.split needs >=2 parts: ' + JSON.stringify(label));
    else {
      if (new Set(parts).size !== parts.length)
        fail('choice.split duplicate parts: ' + JSON.stringify(label));
      for (const part of parts) {
        if (!part || typeof part !== 'string' || !part.trim())
          fail('choice.split empty part: ' + JSON.stringify(label));
        if (part === label)
          fail('choice.split part equals parent: ' + JSON.stringify(label));
      }
    }
  }
  for (const l of choiceSingle)
    if (!coreLabels.has(l)) fail('choice.single label is not a core label: ' + JSON.stringify(l));
  const choice = { split: choiceSplit, single: choiceSingle };

  /* ---- diagnosis positions: authored add/hide + generated hide ---- */
  const allDx = new Map();
  for (const [P, o] of data.structures)
    for (const d of o.src.DX) allDx.set(P + '_' + d.id, { P, cc: o.cc, name: d.name, d });

  for (const [kind, map] of [['dxAdd', spec.dxAdd || {}], ['dxHide', spec.dxHide || {}]]) {
    for (const [key, labels] of Object.entries(map)) {
      const pos = allDx.get(key);
      if (!pos) { fail(kind + ' for unknown position: ' + key); continue; }
      const pl = data.structures.get(pos.P).src.PL;
      if (!Array.isArray(labels) || !labels.length) fail(kind + ' with no labels: ' + key);
      for (const l of labels || []) {
        const rowsFor = pl.filter(r => r.l === l);
        if (!rowsFor.length) fail(key + ': ' + kind + ' label does not exist in ' + pos.P + ' PL: ' + JSON.stringify(l));
        else if (kind === 'dxAdd' && rowsFor.every(r => r.lt === 'proh' || r.hid))
          fail(key + ': dxAdd label is proh/hid: ' + JSON.stringify(l));
        else if (kind === 'dxAdd' && cc[pos.P] && cc[pos.P].core.includes(l))
          fail(key + ': dxAdd label already in complaint core: ' + JSON.stringify(l));
        else if (kind === 'dxAdd' && TEMPLATE.test(l))
          fail(key + ': dxAdd label is a template row: ' + JSON.stringify(l));
      }
    }
  }
  const exceptionKeys = new Set();
  for (const e of spec.dxExceptions || []) {
    if (!allDx.has(e.key)) fail('dx exception for unknown position: ' + e.key);
    if (!e.reason) fail('dx exception without reason: ' + e.key);
    if ((spec.dxAdd || {})[e.key]) fail('dx position has both dxAdd and exception: ' + e.key);
    exceptionKeys.add(e.key);
  }

  const dx = {};
  const hideReasons = { template: 0, sepsisBundle: 0, doseChild: 0, authored: 0, cap: 0 };
  let emptyAdds = 0, emptyCommon = 0, emptyCritical = 0, maxAdds = 0;
  for (const [P, o] of data.structures) {
    const core = new Set((cc[P] || {}).core || []);
    const byId = {};
    o.src.PL.forEach(p => { byId[p.id] = p; });
    // drug-choice parents: choice parent whose children are drug alternatives
    const choiceDrugParents = new Set();
    for (const p of o.src.PL) {
      if (!p.pt) continue;
      const kids = o.src.PL.filter(q => q.par === p.id);
      if (p.pt === 'choice' && kids.length && kids.filter(k => DOSE.test(k.l)).length >= Math.ceil(kids.length / 2))
        choiceDrugParents.add(p.id);
    }
    for (const d of o.src.DX) {
      const key = P + '_' + d.id;
      const authoredAdd = (spec.dxAdd || {})[key] || [];
      const authoredHide = new Set((spec.dxHide || {})[key] || []);
      const hide = new Set();
      const visible = []; // {label, row} actionable additions before cap
      const seen = new Set();
      for (const p of o.src.PL) {
        const linked = (p.dx || []).includes(d.id) || authoredAdd.includes(p.l);
        if (!linked || p.lt === 'proh' || p.hid || core.has(p.l)) continue;
        let reason = null;
        if (authoredHide.has(p.l)) reason = 'authored';
        else if (TEMPLATE.test(p.l)) reason = 'template';
        else if ((BUNDLE_KIDS.has(p.l) || BUNDLE_PARENTS.has(p.l)) && !isSepsisDx(d.name, key))
          reason = 'sepsisBundle';
        else if (p.par && (DOSE.test(p.l) || choiceDrugParents.has(p.par))) reason = 'doseChild';
        if (reason) {
          if (!hide.has(p.l)) { hide.add(p.l); hideReasons[reason]++; }
          continue;
        }
        if (p.pt || seen.has(p.l)) continue; // parent header: category, not actionable
        seen.add(p.l);
        visible.push({ label: p.l, row: p, authored: authoredAdd.includes(p.l) });
      }
      // cap: hide lowest-ranked excess
      if (visible.length > ADD_CAP) {
        const rank = v => {
          const dxn = (v.row.dx || []).length;
          let s = v.authored ? 60 : dxn === 1 ? 30 : dxn === 2 ? 18 : dxn <= 4 ? 8 : dxn === 0 ? -10 : 0;
          s += { Now: 12, Treat: 10, Disposition: 10, Next: 8, Refer: 6, Referral: 6, Tests: 4 }[v.row.g] || 0;
          if (/antibiotic|adrenaline|steroid|insulin|anticoag|antiplatelet|thromboly|refer|admit|urgent/i.test(v.label)) s += 6;
          s -= Math.max(0, v.label.length - 90) * 0.1;
          return s;
        };
        const sorted = [...visible].sort((a, b) => rank(b) - rank(a));
        for (const v of sorted.slice(ADD_CAP)) { hide.add(v.label); hideReasons.cap++; }
        visible.length = 0;
        visible.push(...sorted.slice(0, ADD_CAP));
      }
      maxAdds = Math.max(maxAdds, visible.length);
      if (!visible.length) {
        emptyAdds++;
        if (d.commonness === 'common' || d.commonness === 'very common') emptyCommon++;
        if (d.critical) emptyCritical++;
      }
      const entry = {};
      if (authoredAdd.length) entry.add = authoredAdd;
      if (hide.size) entry.hide = [...hide];
      if (entry.add || entry.hide) dx[key] = entry;
    }
  }

  if (errors.length) {
    console.error('PLANLINK BUILD FAILED (' + errors.length + '):');
    errors.slice(0, 60).forEach(e => console.error(' -', e));
    process.exit(1);
  }

  const sizes = Object.values(cc).map(c => c.core.length).sort((a, b) => a - b);
  const stats = {
    selectable: data.selectable, structures: data.structures.size, guideOnly: data.guideOnly.length,
    coreLabels: sizes.reduce((a, b) => a + b, 0),
    coreMin: sizes[0], coreMedian: sizes[Math.floor(sizes.length / 2)], coreMax: sizes[sizes.length - 1],
    ccSide: Object.keys(ccSide).length,
    dxPositions: allDx.size, dxEntries: Object.keys(dx).length,
    dxAddAuthored: Object.keys(spec.dxAdd || {}).length,
    dxHideAuthored: Object.keys(spec.dxHide || {}).length,
    hideReasons, emptyAdds, emptyCommon, emptyCritical, maxAdds,
    dxExceptions: exceptionKeys.size,
    choiceSplit: Object.keys(choiceSplit).length,
    choiceSingle: choiceSingle.length,
    choiceParts: Object.values(choiceSplit).reduce((a, v) => a + v.length, 0),
  };
  const lines = [
    '/* GENERATED by tools/planlink-build.js from tools/planlink-spec.json — do not edit by hand.',
    '   Smart plan linking data v2: legacy keys (173 complaint structures P + 5 GUIDE-only',
    '   prefixes), AUTHORED per-complaint core labels (very common for the complaint,',
    '   existing PL / generic PLAN labels), ccSide authored cores for split-or sides',
    '   that genuinely differ (UI must prefer ccSide over cc), and per-diagnosis',
    '   add/hide overrides. Diagnosis additions otherwise derive from PL[].dx;',
    '   hide removes template rows, irrelevant sepsis-bundle rows, dose-list',
    '   children (parent/category remains), authored wrong links, and excess',
    '   beyond 10 visible additions. UI contract: core/add labels are exact —',
    '   a parent label must not auto-expand to children, hide wins.',
    '   choice: curated exact parts for compound core labels (3.11.2);',
    '   the parent is a heading/context and for old cases, never newly',
    '   selectable whole. Non-core labels use the index.html parser. */',
    'window.PLANLINK={v:1,',
    'legacy:' + JSON.stringify(legacy) + ',',
    'cc:{',
    ...Object.entries(cc).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v) + ','),
    '},',
    'ccSide:{',
    ...Object.entries(ccSide).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v) + ','),
    '},',
    'choice:' + JSON.stringify(choice) + ',',
    'dx:{',
    ...Object.entries(dx).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v) + ','),
    '}};',
    '',
  ];
  const out = lines.join('\n');
  if (!checkOnly) fs.writeFileSync(path.join(root, 'planlink.js'), out);
  console.log('planlink ' + (checkOnly ? 'check OK' : 'built') + ':', JSON.stringify(stats),
    'planlink.js bytes:', Buffer.byteLength(out));
}
main();
