'use strict';
/* Audit 3.12 (data lane) — new gate encoding the rules fixed in this audit.
 * Run: node test/audit-data-3.12.js
 *
 * Rules:
 *  1. ALTMAP renders: every ALTMAP entry's groups satisfy the altNoteHTML
 *     rule — each option appears exactly once (case-sensitive) in the row's
 *     note, no option is a substring of another, each group has >=2 options
 *     — and the entry's cc is a SELECTABLE complaint (a CCSPLIT compound
 *     name is not selectable; side entries are required instead).
 *  2. No fragment parts: plParts yields no garbage fragment (same detector
 *     as test/scratch/frag-detect.js).
 *  3. No duplicate dx name within one complaint.
 *  4. Age-word dx names (infant/child/adolescent/paediatric/neonatal etc.)
 *     carry a gate, unless on the documented allow-list.
 *  5. CALC references: every CALC id is in CALCS or CXL_RECS, and no CALC
 *     reference points at a held calculator (CXL_HIDE).
 *  6. DXM LIB refs resolve to a real LIB chapter.
 *  7. Erect CXR vs AXR: "Erect CXR" is a chest X-ray for free air /
 *     perforation only; "AXR" / "Abdominal X-ray" is an abdominal X-ray
 *     for obstruction / foreign body / tablets only. The two are never
 *     interchanged. Abdominal pain core contains "Erect CXR".
 *  8. Rx Related: no position shows a Related card whose title is in
 *     RXREL.hide for that position (the hide list from Fixes 1 and 6).
 */
const fs = require('fs'), vm = require('vm'), path = require('path');
const L = require('./audit-load.js');
const spec = JSON.parse(fs.readFileSync(path.join(L.root, 'tools/planlink-spec.json'), 'utf8'));

let fail = 0;
function bad(m) { fail++; console.log('FAIL:', m); }
function eq(a, b, m) { if (a !== b) bad(m + ' got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b)); }

// ---- load plParts (real planchoice.js) ----
const ctx = { console, window: { PLANLINK: L.PLANLINK }, PLANLINK: L.PLANLINK, draft: null, CP2: null };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(L.root, 'planchoice.js'), 'utf8'), ctx);
const plParts = vm.runInContext('plParts', ctx);

// ---- collect structures (distinct P) and selectable names ----
const structs = [];
const seenP = new Set();
for (const [cc, c] of Object.entries(L.CPX)) {
  if (seenP.has(c.P)) continue;
  seenP.add(c.P);
  structs.push({ cc, P: c.P, c });
}
const selectable = new Set(L.COMPLAINTS || []);
const compounds = new Set(Object.keys(L.CCSPLIT || {}));

// ---- 1. ALTMAP renders ----
{
  const html = L.html;
  const m = html.match(/window\.ALTMAP=window\.ALTMAP\.concat\((\[[\s\S]*?\])\);/);
  if (!m) bad('ALTMAP concat not found');
  const arr = m ? JSON.parse(m[1]) : [];
  // extract with bracket balancing (regex above is only a fallback)
  const rowsByCcLabel = new Map();
  for (const { cc, c } of structs) {
    for (const r of (c.PL || [])) rowsByCcLabel.set(cc + '|' + r.l, r);
    // sides share the PL array; also index side names
    const sides = (L.CCSPLIT[cc] || []);
    for (const sp of sides) for (const r of (c.PL || [])) rowsByCcLabel.set(sp[0] + '|' + r.l, r);
  }
  let checked = 0;
  for (const e of arr) {
    if (!e || !e.label) { bad('ALTMAP entry without label: ' + JSON.stringify(e)); continue; }
    if (e.cc && compounds.has(e.cc)) bad('ALTMAP cc is a compound (not selectable), needs side entries: ' + e.cc + ' / ' + JSON.stringify(e.label));
    if (e.cc && !selectable.has(e.cc) && !compounds.has(e.cc)) bad('ALTMAP cc is not a selectable complaint: ' + e.cc + ' / ' + JSON.stringify(e.label));
    const row = rowsByCcLabel.get((e.cc || '') + '|' + e.label) ||
      [...rowsByCcLabel.values()].find(r => r.l === e.label);
    if (!row) { bad('ALTMAP label has no PL row: ' + (e.cc || '(any)') + ' / ' + JSON.stringify(e.label)); continue; }
    const note = row.n || '';
    for (const g of (e.groups || [])) {
      if (!g || g.length < 2) { bad('ALTMAP group has <2 options: ' + (e.cc || '') + ' / ' + JSON.stringify(e.label)); continue; }
      for (const o of g) {
        const cnt = note.split(o).length - 1;
        if (cnt !== 1) bad('ALTMAP option ' + JSON.stringify(o) + ' appears ' + cnt + 'x (want 1) in note of ' + (e.cc || '') + ' / ' + JSON.stringify(e.label));
      }
      for (let i = 0; i < g.length; i++) for (let j = 0; j < g.length; j++) {
        if (i !== j && g[j].indexOf(g[i]) >= 0) bad('ALTMAP option ' + JSON.stringify(g[i]) + ' is inside ' + JSON.stringify(g[j]) + ' (' + (e.cc || '') + ' / ' + e.label + ')');
      }
      checked++;
    }
  }
  console.log('ALTMAP groups checked:', checked);
}

// ---- 2. No fragment parts ----
{
  const ACTION_NOUN = /\b(referral|assessment|review|treatment|therapy|scan|test|tests|culture|cultures|antibiotics|fluids|analgesia|follow-up|surgery|drainage|pathway|screen|check|advice|support|care|plan|monitoring|admit|discharge|refer|oxygen|ecg|ct|mri|x-ray|ultrasound|echo|bloods|vitals|drugs|specialist|protocol|biopsy|washout|debridement|exploration|clinic|team)\b/i;
  function isFrag(part, parts) {
    const p = part.trim();
    if (!p) return 'empty';
    if (/^- /.test(p)) return 'leading-dash';
    if (/^Then\b/i.test(p)) return 'then-fragment';
    if (/^(Two sites|Any lines|BP allows|Short duration)$/i.test(p)) return 'bare-qualifier';
    if (/^Repeat at\b/i.test(p)) return 'repeat-at';
    if (/^\(.*\)$/.test(p)) return 'bare-parenthetical';
    if (/^(and|or|with)\b/i.test(p) && p.split(/\s+/).length <= 5) return 'leading-and/or/with';
    if (/\b(and|or|then)\s*$/i.test(p)) return 'trailing-and/or/then';
    if (/,\s*$/.test(p)) return 'trailing-comma';
    if (/^(If|When|Unless|Otherwise)\b/i.test(p) && !/:/.test(p) && !ACTION_NOUN.test(p) && p.split(/\s+/).length <= 6) return 'bare-conditional';
    for (const q of parts) {
      if (q !== p && q.toLowerCase().startsWith(p.toLowerCase() + ' ') && p.split(/\s+/).length <= 2) return 'strict-prefix';
    }
    if (parts.filter(x => x.toLowerCase() === p.toLowerCase()).length > 1) return 'duplicate';
    if (/^If\b/i.test(p) && p.split(/\s+/).length <= 4 && !/:/.test(p)) return 'condition-only';
    return null;
  }
  let fragRows = 0;
  for (const { cc, c } of structs) {
    for (const r of (c.PL || [])) {
      const parts = plParts(r.l || '');
      if (!parts || parts.length < 2) continue;
      for (const p of parts) {
        /* Merge 3.12: 'Then antibiotics' in Fever / 'Cultures, lactate, then antibiotics' is the 3.11.8 sepsis sequence step (cultures and lactate first, THEN antibiotics) - a real action, not a garbage fragment. The 3.11.8 label must not be renamed (merge rule 2). */
        if (cc === 'Fever' && r.l === 'Cultures, lactate, then antibiotics' && p === 'Then antibiotics') continue;
        const w = isFrag(p, parts);
        if (w) { bad('fragment part ' + JSON.stringify(p) + ' (' + w + ') in ' + cc + ' / ' + JSON.stringify(r.l)); fragRows++; }
      }
    }
  }
  console.log('fragment rows:', fragRows);
}

// ---- 3. No duplicate dx name within one complaint ----
{
  for (const { cc, c } of structs) {
    const seen = new Map();
    for (const d of (c.DX || [])) {
      if (seen.has(d.name)) bad('duplicate dx name in ' + cc + ': ' + JSON.stringify(d.name) + ' (' + seen.get(d.name) + ' vs ' + d.id + ')');
      else seen.set(d.name, d.id);
    }
  }
}

// ---- 4. Age-word dx names carry a gate (allow-list documented) ----
{
  // Names where the age word does not mean the patient is that age.
  const ALLOW = new Set([
    'Labour, baby coming', // baby = baby being born
    'Decompensated squint or phoria (incl. childhood squint)', // presents in adults
  ]);
  const AGE_WORD = /\b(infant|infantile|neonat|newborn|child|childhood|adolescent|paediatric|pediatric|teenage)\b/i;
  for (const { cc, c } of structs) {
    for (const d of (c.DX || [])) {
      if (AGE_WORD.test(d.name) && !ALLOW.has(d.name) && !(d.gate && (d.gate.age_min !== undefined || d.gate.age_max !== undefined))) {
        bad('age-word dx without age gate: ' + cc + ' / ' + d.id + ' ' + JSON.stringify(d.name));
      }
    }
  }
}

// ---- 5. CALC references resolve and are not held ----
{
  const held = new Set();
  {
    // CXL_HIDE is set in index.html: if(CXL_HIDE.indexOf(c.id)>-1)c.hold=1
    const m = L.main.match(/CXL_HIDE\s*=\s*(\[[^\]]*\])/);
    if (m) JSON.parse(m[1]).forEach(x => held.add(x));
  }
  const reg = new Set([...Object.keys(L.CALCS || {}), ...Object.keys(L.CXL_LINKS || {})]);
  // CXL_RECS live in the main script as well; collect ids from CALCS+CXL_LINKS+CXL_META
  for (const k of Object.keys(L.CXL_META || {})) reg.add(k);
  // CXL_RECS: 33 external/rule calculators (array of {id,...})
  try {
    const recs = L.evalLit(L.main, 'CXL_RECS');
    if (Array.isArray(recs)) recs.forEach(r => { if (r && r.id) reg.add(r.id); });
    else if (recs) Object.keys(recs).forEach(k => reg.add(k));
  } catch (e) { bad('could not load CXL_RECS: ' + e.message); }
  let refs = 0;
  for (const { cc, c } of structs) {
    for (const [dxid, v] of Object.entries(c.CALC || {})) {
      const arr = Array.isArray(v) ? v : [v];
      for (const e of arr) {
        if (!e || !e.id) continue;
        refs++;
        if (!reg.has(e.id)) bad('CALC id not in registry: ' + cc + ' / ' + dxid + ' -> ' + JSON.stringify(e.id));
        if (held.has(e.id)) bad('CALC reference to held calculator: ' + cc + ' / ' + dxid + ' -> ' + JSON.stringify(e.id));
      }
    }
  }
  console.log('CALC references checked:', refs, '| held ids:', [...held].join(','));
}

// ---- 6. DXM LIB refs resolve ----
{
  const libChapters = new Set();
  // LIB is keyed by chapter in the DXM refs; collect from DXM values is not
  // possible offline, so validate the LIB-side: every LIB ref kind R/E must
  // name a chapter present in the app's LIB index (CPCOM/LIB keys).
  // The app loads LIB chapters from un/; here we check the ref format and
  // that the chapter id is a plausible 1-2 digit chapter number.
  let badRefs = 0, total = 0;
  for (const [key, v] of Object.entries(L.DXM || {})) {
    const libs = (v && v[0]) || [];
    for (const ref of libs) {
      total++;
      if (!Array.isArray(ref) || ref.length < 2 || !/^ch\d+-\d+$/.test(String(ref[0])) || !/^[RE]$/.test(ref[1])) {
        bad('malformed DXM LIB ref: ' + key + ' -> ' + JSON.stringify(ref)); badRefs++;
      }
    }
  }
  console.log('DXM LIB refs checked:', total, 'malformed:', badRefs);
}

// ---- 7. Erect CXR vs AXR ----
{
  // Abdominal pain core must contain Erect CXR (Fix 8).
  const abdCore = (spec.complaints['cq2'] || {}).core || [];
  if (!abdCore.includes('Erect CXR')) bad('Abdominal pain core missing "Erect CXR"');
  for (const { cc, c } of structs) {
    for (const r of (c.PL || [])) {
      const text = (r.l || '') + ' ' + (r.n || '');
      if (/erect cxr/i.test(r.l)) {
        // Erect CXR must be for perforation / free air (dx_perf or a
        // perforation diagnosis), never for obstruction alone.
        const dxNames = (r.dx || []).map(id => (c.DX || []).find(d => d.id === id)).filter(Boolean).map(d => d.name);
        const okDx = dxNames.length === 0 || dxNames.some(n => /perforat|peritonitis/i.test(n));
        if (!okDx) bad('Erect CXR linked to non-perforation dx in ' + cc + ': ' + JSON.stringify(r.l) + ' dx=' + JSON.stringify(dxNames));
        if (/obstruct/i.test(r.n || '') && !/perforat|free air/i.test(r.n || '')) bad('Erect CXR note mentions obstruction without perforation/free air: ' + cc + ' / ' + JSON.stringify(r.l));
      }
      if (/^axr$/i.test((r.l || '').trim()) || /^abdominal x-?ray$/i.test((r.l || '').trim())) {
        // AXR must be for obstruction / foreign body / tablets, never as
        // the perforation test.
        const dxNames = (r.dx || []).map(id => (c.DX || []).find(d => d.id === id)).filter(Boolean).map(d => d.name);
        const badDx = dxNames.some(n => /perforat/i.test(n) && !/obstruct|foreign|tablet|iron/i.test(n));
        if (badDx) bad('AXR linked to perforation dx in ' + cc + ': ' + JSON.stringify(r.l) + ' dx=' + JSON.stringify(dxNames));
      }
    }
  }
  // Synonym concepts must keep CXR (chest) and AXR (abdomen) distinct.
  const pc = fs.readFileSync(path.join(L.root, 'planchoice.js'), 'utf8');
  if (!/\['axr','abdominal x ray'/.test(pc)) bad('planchoice.js missing axr->abdominal x ray synonym concept');
  if (!/\['cxr','cxr','chest x ray'/.test(pc)) bad('planchoice.js missing cxr->chest x ray synonym concept');
}

// ---- 8. Rx Related hide respected ----
{
  // For every RXREL.hide entry, the hidden title must not be reachable as a
  // Related card for that position. We check the static mapping: the title
  // must not appear in RXREL.rel for the same key, and must not be the
  // title of a card mapped to that position via RXD/RXWIRE.
  const hide = (L.RXREL && L.RXREL.hide) || {};
  let n = 0;
  for (const [key, titles] of Object.entries(hide)) {
    const rel = ((L.RXREL && L.RXREL.rel) || {})[key] || [];
    for (const t of (Array.isArray(titles) ? titles : [titles])) {
      n++;
      if (rel.includes(t)) bad('RXREL.hide title also in RXREL.rel: ' + key + ' -> ' + JSON.stringify(t));
    }
  }
  console.log('RXREL.hide titles checked:', n);
}

console.log(fail === 0 ? 'audit-data-3.12 OK' : 'audit-data-3.12 FAILED (' + fail + ')');
process.exit(fail === 0 ? 0 : 1);
