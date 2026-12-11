#!/usr/bin/env node
/* Saved-case compatibility gate (audit 3.12, merge 3.13.17).
   Two baselines:
   - test/compat-baseline.json        = content identifiers as shipped to
     live users on main (122 complaints). Nothing there may disappear.
   - test/compat-baseline-3.11.7.json = the full v3.11.7 snapshot, INCLUDING
     the 73 split sides built at runtime from CCSPLIT (247 CPX entries).
     Nothing there may disappear either.
   Also checks every migration/alias still resolves (RM, MERGED, BURN63,
   PLALIAS, PL_SYN_CANON, CCSPLIT, CCDISP), that red-flag order is a
   prefix (append-only), and that the shipped load path really migrates
   (global migAll; no IIFE-scoped RM; saved-case views use the snapshot).
   PLALIAS liveness (merge 3.12): a key fires if its old string is a
   current label, an exact part of one (3.11.2 saves parts), or a
   label/part of the baseline content (a rename alias maps an old saved
   pick forward). Removed diagnosis ids are declared in
   test/compat-allow.json with their merge target.
   Usage: node test/compat-gate.js [--write-baseline|--write-baseline-v3] [index.html] */
const fs = require('fs'), vm = require('vm'), path = require('path');
const args = process.argv.slice(2).filter(a => !a.startsWith('--write-baseline'));
const writeBaseline = process.argv.includes('--write-baseline');
const writeBaselineV3 = process.argv.includes('--write-baseline-v3');
const htmlPath = args[0] || path.join(__dirname, '..', 'index.html');
const basePath = path.join(__dirname, 'compat-baseline.json');
const baseV3Path = path.join(__dirname, 'compat-baseline-3.11.7.json');
const allowPath = path.join(__dirname, 'compat-allow.json');

function literal(main, name) {
  const marker = 'var ' + name + '=';
  const a = main.indexOf(marker);
  if (a < 0) throw new Error('missing var ' + name);
  let i = a + marker.length;
  while (/\s/.test(main[i])) i++;
  const start = i, open = main[i];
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
function braceEnd(src, i) {
  let d = 0, s = null, e = false;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '/' && src[k + 1] === '/') { const n = src.indexOf('\n', k); k = n < 0 ? src.length : n; continue; }
    if (c === '/' && src[k + 1] === '*') { const n = src.indexOf('*/', k); k = n < 0 ? src.length : n + 1; continue; }
    if (c === '{' || c === '[' || c === '(') d++;
    else if (c === '}' || c === ']' || c === ')') { d--; if (!d) return k + 1; }
  }
  throw new Error('unbalanced');
}
function extract(html) {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const main = scripts.reduce((a, b) => (b.length > a.length ? b : a), '');
  const ctx = {}; vm.createContext(ctx);
  const out = { main };
  for (const k of ['GROUPS', 'GUIDE', 'PLAN']) out[k] = vm.runInContext('(' + literal(main, k) + ')', ctx);
  for (const k of ['RM', 'MERGED', 'PLALIAS', 'CCDISP', 'CCSPLIT', 'BURN63', 'BURN63RF']) {
    try { out[k] = vm.runInContext('(' + literal(main, k) + ')', ctx); }
    catch (e) { out[k] = {}; }
  }
  // 3.13.17: CPX was split out of index.html into cpx.js; older copies
  // (e.g. the v3.11.7 baseline) still carry it inline - fall back to main.
  // This must run BEFORE the cpx2 merge below (out.CPX must exist first).
  const cpxFile = path.join(path.dirname(htmlPath), 'cpx.js');
  if (fs.existsSync(cpxFile)) {
    const wc = {}; vm.runInNewContext(fs.readFileSync(cpxFile, 'utf8'), wc);
    out.CPX = wc.CPX || {};
  } else {
    out.CPX = vm.runInContext('(' + literal(main, 'CPX') + ')', ctx);
  }
  const extra = path.join(path.dirname(htmlPath), 'cpx2.js');
  if (fs.existsSync(extra)) {
    const w = {}; vm.runInNewContext(fs.readFileSync(extra, 'utf8'), { window: w });
    Object.assign(out.CPX, w.CPX2 || {});
  }
  // Split sides are built at runtime from CCSPLIT; a gate that only sees
  // the literal CPX would miss all 73 of them. Build them exactly as the
  // app does: a shallow copy of the compound source (same ids by
  // reference), unless the side already has its own structure.
  out.sidesBuilt = 0;
  for (const [old, sides] of Object.entries(out.CCSPLIT || {})) {
    const src = out.CPX[old];
    if (!src) continue;
    for (const sp of sides) {
      if (!out.CPX[sp[0]]) { out.CPX[sp[0]] = Object.assign({}, src); out.sidesBuilt++; }
    }
  }
  // GUIDE keys: literal keys plus every GUIDE["X"] assignment target
  // (Q/X sections are assigned after the literal; evaluating them needs
  // unrelated globals, so the key set is collected by pattern).
  const keys = new Set(Object.keys(out.GUIDE));
  for (const m of main.matchAll(/GUIDE\["([^"]+)"\](?=\s*=|\.X=|\.Q=)/g)) keys.add(m[1]);
  out.guideKeys = [...keys].sort();
  return out;
}
function snapshot(d) {
  const complaints = {};
  for (const [cc, c] of Object.entries(d.CPX)) {
    complaints[cc] = {
      P: c.P,
      H: c.H.map(x => x.id), E: c.E.map(x => x.id),
      DX: c.DX.map(x => x.id), RF: c.RF.map(r => r.label),
    };
  }
  const guide = {};
  for (const [cc, g] of Object.entries(d.GUIDE)) {
    guide[cc] = { p: g.p, Q: (g.Q || []).length, R: (g.R || []).length };
  }
  // Inert PLALIAS keys (old label/id, never fires): baseline them so a NEW
  // dead key -- a mapping someone added that can never run, e.g. a typo'd
  // complaint or label -- fails. Removals are allowed (label retired).
  // Merge 3.12: "fires" means the key matches a string a saved case can
  // carry: a current plan label OR one of its exact parts (3.11.2 saves
  // parts, not whole compound labels), or a label/part that was current
  // in the baseline content (a rename alias maps an old saved pick
  // forward -- it is live precisely because the old string is gone now).
  // snapshot() therefore also records the expanded label set per
  // complaint (plLabels); checkBaseline() consults it.
  const generic = new Set(d.PLAN.flatMap(g => g[1]));
  for (const l of [...generic]) for (const p of partsOfLabel(l)) generic.add(p);
  const plLabels = {};
  for (const [cc, c] of Object.entries(d.CPX)) {
    const labels = new Set(generic);
    (c.PL || []).forEach(p => { labels.add(p.l); for (const x of partsOfLabel(p.l)) labels.add(x); });
    plLabels[cc] = [...labels].sort();
  }
  const plAliasDead = [];
  for (const [cc, m] of Object.entries(d.PLALIAS || {})) {
    const labels = new Set(plLabels[cc] || generic);
    for (const k of Object.keys(m)) if (!labels.has(k)) plAliasDead.push(cc + '|' + k);
  }
  plAliasDead.sort();
  return { groups: d.GROUPS.map(g => [g.n, g.i]), complaints, guide, guideKeys: d.guideKeys, plAliasDead, plLabels };
}
/* Parts parser for PLALIAS liveness (merge 3.12): saved plan picks are
   exact parts of compound labels (3.11.2), so a PLALIAS key naming a part
   (e.g. "Two sites" of "Blood cultures, two sites and any lines") can
   fire. Loaded from the planlink/planchoice files next to the page under
   test, the same way test/plan-choice-3.11.2.js loads them. */
function loadPartsParser() {
  try {
    const dir = path.dirname(htmlPath);
    const w = {}; vm.runInNewContext(fs.readFileSync(path.join(dir, 'planlink.js'), 'utf8'), { window: w });
    const ctx = { window: {}, console }; ctx.window = ctx; ctx.PLANLINK = w.PLANLINK;
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(dir, 'planchoice.js'), 'utf8'), ctx);
    if (typeof ctx.plPartsParse !== 'function') return null;
    return l => { try { return ctx.plPartsParse(l) || []; } catch (e) { return []; } };
  } catch (e) { return null; }
}
const partsParser = loadPartsParser();
function partsOfLabel(l) {
  if (!partsParser) return [];
  const p = partsParser(l);
  return Array.isArray(p) ? p : [];
}
const html = fs.readFileSync(htmlPath, 'utf8');
const cur = snapshot(extract(html));
if (writeBaseline) {
  fs.writeFileSync(basePath, JSON.stringify(cur));
  console.log('baseline written:', Object.keys(cur.complaints).length, 'complaints');
  process.exit(0);
}
if (writeBaselineV3) {
  fs.writeFileSync(baseV3Path, JSON.stringify(cur));
  console.log('v3.11.7 baseline written:', Object.keys(cur.complaints).length, 'complaints,',
    cur.guideKeys.length, 'guide keys');
  process.exit(0);
}
const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
if (!fs.existsSync(baseV3Path)) {
  console.error('COMPAT GATE FAILED: missing ' + baseV3Path +
    ' -- regenerate with: node test/compat-gate.js --write-baseline-v3');
  process.exit(1);
}
const baseV3 = JSON.parse(fs.readFileSync(baseV3Path, 'utf8'));
const allow = fs.existsSync(allowPath) ? JSON.parse(fs.readFileSync(allowPath, 'utf8')) : {};
const removedOk = new Set(allow.removed || []);       // "Complaint|id" with migration
const renamedOk = allow.renamedComplaints || {};      // old -> new (RM entry required)
const problems = [];
function checkBaseline(b, label) {
  for (const [cc, bb] of Object.entries(b.complaints)) {
    const name = renamedOk[cc] || cc;
    const c = cur.complaints[name];
    if (!c) { problems.push(`[${label}] complaint gone: ${cc}`); continue; }
    if (c.P !== bb.P) problems.push(`[${label}] ${cc}: prefix ${bb.P} -> ${c.P}`);
    for (const kind of ['H', 'E', 'DX']) {
      const have = new Set(c[kind]);
      for (const id of bb[kind]) {
        if (!have.has(id) && !removedOk.has(cc + '|' + id))
          problems.push(`[${label}] ${cc}: ${kind} id gone: ${id}`);
      }
      const seen = new Set();
      for (const id of c[kind]) { if (seen.has(id)) problems.push(`[${label}] ${cc}: duplicate ${kind} id ${id}`); seen.add(id); }
    }
    // RF: saved cases store position, so existing labels must stay a prefix.
    for (let i = 0; i < bb.RF.length; i++) {
      if (c.RF[i] !== bb.RF[i]) { problems.push(`[${label}] ${cc}: RF[${i}] moved/changed: "${bb.RF[i]}" -> "${c.RF[i]}"`); break; }
    }
  }
  for (const [cc, bb] of Object.entries(b.guide)) {
    const name = renamedOk[cc] || cc;
    const g = cur.guide[name];
    if (!g) { if (!cur.complaints[name]) problems.push(`[${label}] guide gone: ${cc}`); continue; }
    if (g.p !== bb.p) problems.push(`[${label}] ${cc}: guide prefix ${bb.p} -> ${g.p}`);
    if (g.Q < bb.Q) problems.push(`[${label}] ${cc}: guide questions shrank ${bb.Q} -> ${g.Q}`);
    if (g.R < bb.R) problems.push(`[${label}] ${cc}: guide red flags shrank ${bb.R} -> ${g.R}`);
  }
  for (const k of (b.guideKeys || [])) {
    if (!cur.guideKeys.includes(k)) problems.push(`[${label}] guide key gone: ${k}`);
  }
  if (b.plAliasDead) {
    const have = new Set(cur.plAliasDead || []);
    // Labels that ever existed: this baseline's own set, else the v3.11.7
    // set (the main baseline predates plLabels). A key whose old string
    // was a label/part in the baseline content maps a real saved pick.
    const everLabels = baseV3.plLabels || {};
    const legacyOk = new Set((allow.plAliasLegacy || []));
    for (const k of have) {
      if (!b.plAliasDead.includes(k)) {
        const bar = k.indexOf('|');
        const cc = k.slice(0, bar), oldLabel = k.slice(bar + 1);
        const baseLabels = (b.plLabels && b.plLabels[cc]) || everLabels[cc] || [];
        // Documented legacy mappings (compat-allow.json plAliasLegacy):
        // picks saved under retired complaint keys before 3.11.7, re-keyed
        // under the live complaint name by the compat lane (see
        // COMPAT-AUDIT-3.12.md "three PLALIAS entries under stale keys").
        if (!baseLabels.includes(oldLabel) && !legacyOk.has(k))
          problems.push(`[${label}] new inert PLALIAS key (mapping can never fire): ${k}`);
      }
    }
  }
}
checkBaseline(base, 'main');
checkBaseline(baseV3, 'v3.11.7');

// Referential integrity of current content + migration/alias validity
// (labels below are the parts-expanded sets from snapshot(): a PLALIAS
// value may name an exact part of a current label, e.g. "Stop the
// culprit drug" of the reworded High BP row -- merge 3.12.)
const d = extract(html);
const allQaKeys = new Set();
for (const [cc, c] of Object.entries(d.CPX))
  for (const x of [...c.H, ...c.E]) allQaKeys.add(c.P + '_' + x.id);
const allLabels = new Set();
for (const arr of Object.values(cur.plLabels || {})) arr.forEach(l => allLabels.add(l));
const labelsOf = cc => new Set((cur.plLabels && cur.plLabels[cc]) || []);
const partsOf = s => String(s).split(/,\s*|\s+or\s+|\s+and\s+|\s*\/\s*/i).map(x => x.trim()).filter(Boolean);
for (const [cc, c] of Object.entries(d.CPX)) {
  const ids = new Set([...c.H, ...c.E].map(x => x.id));
  const dxids = new Set(c.DX.map(x => x.id));
  const chk = (where, id) => { if (!ids.has(id)) problems.push(`${cc}: ${where} references missing item ${id}`); };
  for (const dx of c.DX) {
    for (const e of [...(dx.for || []), ...(dx.against || [])]) chk('DX ' + dx.id, e.id);
    for (const e of dx.once || []) chk('DX once ' + dx.id, e.id || e);
  }
  const walk = w => {
    if (typeof w === 'string') { chk('RF', w); return; }
    if (!w || typeof w !== 'object') return;
    if (w.cmp) { chk('RF cmp', w.cmp[0]); return; }
    for (const k of ['any', 'all']) (w[k] || []).forEach(walk);
    if (w.abs) chk('RF abs', w.abs);
    if (w.not) walk(w.not);
  };
  c.RF.forEach(r => walk(r.when));
  if ((c.RFM || []).length !== c.RF.length)
    problems.push(`${cc}: RF ${c.RF.length} != RFM ${(c.RFM || []).length}`);
  (c.RFM || []).flat().forEach(m => {
    if (m && m.dx && !dxids.has(m.dx)) problems.push(`${cc}: RFM dx missing ${m.dx}`);
    if (m) (m.ch || []).forEach(id => chk('RFM ch', id));
  });
  for (const p of c.PL) for (const id of p.dx || []) if (!dxids.has(id)) problems.push(`${cc}: PL references missing dx ${id}`);
}
// --- migrations / aliases must resolve (a dangling alias silently drops
// a saved choice instead of mapping it forward) ---
for (const [old, nw] of Object.entries(d.RM)) {
  if (!d.CPX[nw]) problems.push(`RM target gone: ${old} -> ${nw}`);
  if (d.CPX[old]) problems.push(`RM key is still a live complaint (rename would corrupt live cases): ${old}`);
}
for (const [old, nw] of Object.entries(d.MERGED)) {
  if (allQaKeys.has(old)) problems.push(`MERGED key is still a live item (would rename a current selection): ${old}`);
  if (!allQaKeys.has(nw)) problems.push(`MERGED target gone: ${old} -> ${nw}`);
}
if (d.CPX.Burns && d.CPX.Burn) {
  const burnsKeys = new Set([...d.CPX.Burns.H, ...d.CPX.Burns.E].map(x => d.CPX.Burns.P + '_' + x.id));
  const burnKeys = new Set([...d.CPX.Burn.H, ...d.CPX.Burn.E].map(x => d.CPX.Burn.P + '_' + x.id));
  for (const k of burnsKeys) if (!d.BURN63[k]) problems.push(`BURN63 missing mapping for Burns item ${k} (finding would go invisible on migration)`);
  for (const [old, nw] of Object.entries(d.BURN63)) {
    if (!burnsKeys.has(old)) problems.push(`BURN63 key not a Burns item: ${old}`);
    if (!burnKeys.has(nw)) problems.push(`BURN63 target gone: ${old} -> ${nw}`);
  }
  for (const [pos, np] of Object.entries(d.BURN63RF)) {
    if (!(np < d.CPX.Burn.RF.length)) problems.push(`BURN63RF target out of range: ${pos} -> ${np}`);
    else if (d.CPX.Burns.RF[pos] && d.CPX.Burn.RF[np].label !== d.CPX.Burns.RF[pos].label)
      problems.push(`BURN63RF label mismatch: Burns RF[${pos}] "${d.CPX.Burns.RF[pos].label}" -> Burn RF[${np}] "${d.CPX.Burn.RF[np].label}"`);
  }
}
let deadPlAlias = 0;
for (const [cc, m] of Object.entries(d.PLALIAS || {})) {
  if (!d.CPX[cc]) { problems.push(`PLALIAS key is not a complaint (mapping never fires): ${cc}`); continue; }
  const labels = labelsOf(cc);
  for (const [old, nw] of Object.entries(m)) {
    if (!labels.has(old)) { deadPlAlias++; continue; } // old label/id, inert
    if (!labels.has(nw) && !partsOf(old).includes(nw))
      problems.push(`PLALIAS value is not a current plan label or part of the old label: ${cc} "${old}" -> "${nw}"`);
  }
}
for (const [old, nw] of Object.entries(d.CCDISP || {})) {
  if (!d.CPX[nw]) problems.push(`CCDISP target gone: ${old} -> ${nw}`);
}
for (const [old, sides] of Object.entries(d.CCSPLIT || {})) {
  const src = d.CPX[old];
  if (!src) { problems.push(`CCSPLIT source gone: ${old}`); continue; }
  for (const [name] of sides) {
    const s = d.CPX[name];
    if (!s) { problems.push(`CCSPLIT side gone: ${name}`); continue; }
    if (name !== 'Shoulder pain') {
      if (s.RF.map(r => r.label).join() !== src.RF.map(r => r.label).join())
        problems.push(`CCSPLIT side RF diverged from source: ${name}`);
      const ids = c => [...c.H, ...c.E].map(x => x.id).join();
      if (ids(s) !== ids(src) || s.DX.map(x => x.id).join() !== src.DX.map(x => x.id).join())
        problems.push(`CCSPLIT side ids diverged from source: ${name}`);
    }
  }
}
// Synonym canonicalisation (planchoice.js): a canon value must be a label
// a user can still pick, or the form some current label canonicalises to.
// "U&E" is the documented exception: canonical short form of the retired
// "Urea and electrolytes" label; saved text is kept verbatim as "U&E".
try {
  const pcPath = path.join(path.dirname(htmlPath), 'planchoice.js');
  const pcSrc = fs.readFileSync(pcPath, 'utf8');
  const pcCtx = {}; vm.createContext(pcCtx);
  vm.runInContext(pcSrc, pcCtx);
  const canon = pcCtx.PL_SYN_CANON || {};
  const targets = new Set();
  for (const L of allLabels) { try { targets.add(pcCtx.plSynCanon(L)); } catch (e) {} }
  for (const [k, v] of Object.entries(canon)) {
    if (!allLabels.has(v) && !targets.has(v) && v !== 'U&E')
      problems.push(`PL_SYN_CANON value is not a current plan label or canonical form: "${k}" -> "${v}"`);
  }
} catch (e) { problems.push('planchoice.js could not be evaluated for PL_SYN_CANON check: ' + e.message); }
// --- the shipped load path must really migrate (regression guards for the
// two load bugs found in this audit) ---
if (!html.includes('function migAll(c)')) problems.push('missing global migAll(c): load migration has no single entry point');
if (html.includes('(function(){var RM=')) problems.push('RM is still scoped inside an IIFE: the late load migration would throw ReferenceError');
if (html.includes('function mig(c){var ch=false')) problems.push('dead load-time mig() still present');
if ((html.match(/migAll\(/g) || []).length < 12) problems.push('migAll is not called from the load/restore/import/edit paths');
if (!html.includes("esc(noteText(c))")) problems.push('case view does not show the saved snapshot (sumText instead of noteText)');
if (!html.includes('try{t=noteText(c)}catch(e){}')) problems.push('logbook note does not use the saved snapshot');
if (!html.includes('try{sm=noteText(c)}catch(e){}')) problems.push('CSV export does not use the saved snapshot');
if (problems.length) {
  console.error('COMPAT GATE FAILED (' + problems.length + '):');
  problems.slice(0, 80).forEach(p => console.error(' -', p));
  if (deadPlAlias) console.error(` (info: ${deadPlAlias} inert PLALIAS keys for retired labels/ids)`);
  process.exit(1);
}
console.log('compat gate OK:', Object.keys(cur.complaints).length, 'complaints (incl. ' +
  d.sidesBuilt + ' split sides built),',
  Object.values(cur.complaints).reduce((a, c) => a + c.H.length + c.E.length, 0), 'items,',
  cur.guideKeys.length, 'guide keys' +
  (deadPlAlias ? `; info: ${deadPlAlias} inert PLALIAS keys` : ''));
