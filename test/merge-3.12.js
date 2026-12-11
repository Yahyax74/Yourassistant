#!/usr/bin/env node
/* Merge 3.12: the four audit lanes together on the merged copy, plus the
 * 3.11.8 sepsis summary, the 3.11.9 tappable DDx cards, and the CPX split.
 * Each section proves one lane's headline fix still holds after merging
 * with the other three lanes and with remote 3.11.9.
 * Run: node test/merge-3.12.js */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
let checks = 0, fails = 0;
function ok(c, m, d) { checks++; if (!c) { fails++; console.log('FAIL', m, d === undefined ? '' : String(d).slice(0, 200)); } }
function braceEnd(src, i) { let d = 0, s = null, e = false; for (let k = i; k < src.length; k++) { const c = src[k]; if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; } if (c === '"' || c === "'" || c === '`') { s = c; continue; } if (c === '{' || c === '[' || c === '(') d++; else if (c === '}' || c === ']' || c === ')') { d--; if (!d) return k + 1; } } throw new Error('unbalanced'); }
function literal(src, name) { const marker = 'var ' + name + '='; const a = src.indexOf(marker); if (a < 0) return null; let i = a + marker.length; while (/\s/.test(src[i])) i++; return src.slice(i, braceEnd(src, i)); }
function extractFn(name) { const i = html.indexOf('function ' + name + '('); if (i < 0) return null; return html.slice(i, braceEnd(html, html.indexOf('{', i))); }

/* ---- load merged data as shipped: cpx.js first, then cpx2.js ---- */
const ctx = { window: {}, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8'), ctx, { filename: 'cpx.js' });
const w2 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w2 });
ctx.window.CPX2 = w2.CPX2;
vm.runInContext('if(window.CPX2)for(var _k in window.CPX2)CPX[_k]=window.CPX2[_k];', ctx);
const CPX = ctx.CPX;
const get = k => vm.runInContext('(' + literal(html, k) + ')', vm.createContext({}));
const PLALIAS = get('PLALIAS'), CCSPLIT = get('CCSPLIT');
const ALTMAP = (() => { const c2 = { window: {}, console }; c2.window = c2; c2.ALTMAP = []; vm.createContext(c2); const i = html.indexOf('window.ALTMAP=window.ALTMAP.concat(['); vm.runInContext(html.slice(i, html.indexOf(']);', i) + 2), c2); return c2.ALTMAP; })();
const PLINK = (() => { const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'planlink.js'), 'utf8'), { window: w }); return w.PLANLINK || {}; })();
const RX = (() => { const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'r3rx.js'), 'utf8'), { window: w }); return w; })();
const QIN = (() => { const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'qin.js'), 'utf8'), { window: w, console }); return w.QIN; })();

/* ---- 0. version, size, split ---- */
const appv = (html.match(/var APPV="([^"]+)"/) || [])[1];
ok(appv === '3.13.19', 'APPV 3.13.19', appv);
ok(sw.includes('yourlog-3.13.19'), 'service worker cache 3.13.19');
ok(html.indexOf('<script src="cpx.js?v=') > -1 && html.indexOf('<script src="cpx.js?v=') < html.indexOf('<script src="cpx2.js?v='), 'cpx.js loads before cpx2.js');
ok(sw.includes('"cpx.js?v=3.13.19"'), 'service worker caches cpx.js');
ok(Object.keys(CPX).length === 174, '174 complaints in CPX+CPX2', Object.keys(CPX).length);
ok(Object.values(CPX).reduce((a, c) => a + (c.PL || []).length, 0) === 5287, '5287 plan rows');
const transfer = Buffer.byteLength(JSON.stringify(html));
ok(transfer <= 5000000, 'index.html transfer under 5,000,000', transfer);
for (const [old, sides] of Object.entries(CCSPLIT)) { const src = CPX[old]; if (!src) continue; for (const sp of sides) if (!CPX[sp[0]]) CPX[sp[0]] = Object.assign({}, src); }
ok(Object.keys(CPX).length === 247, '247 complaints with split sides built', Object.keys(CPX).length);

/* ---- 1. journey: no-match plan search + hoDecode rejection ---- */
ok((html.match(/No plan items match/g) || []).length === 2, 'journey: no-match message in both plan render paths', (html.match(/No plan items match/g) || []).length);
const hd = html.indexOf('function hoDecode(t){');
ok(hd > -1 && html.slice(hd, html.indexOf('function hoClean(o){', hd)).includes('return Promise.reject(new Error("format"))'), 'journey: hoDecode rejects bad handover format');
ok(html.includes('Mark all normal'), 'journey: vitals button reads "Mark all normal"');

/* ---- 2. compat: saved Burns case migrates, late-load migration exists ---- */
ok(html.includes('function migAll(') && html.includes('function migBurns('), 'compat: migAll + migBurns present');
ok(CPX.Burns && CPX.Burn, 'compat: both Burns and Burn structures exist');
{
  const c2 = { window: {}, console }; vm.createContext(c2);
  c2.BURN63 = get('BURN63'); c2.BURN63RF = get('BURN63RF');
  vm.runInContext(extractFn('migBurns'), c2);
  const d = { cc: 'Burns', qa: { cq63R0: 1 }, chk: ['cq63R3'], plan: [] };
  ok(c2.migBurns(d) === true && d.cc === 'Burn' && d.chk[0] === 'cq52R' + c2.BURN63RF[3], 'compat: saved Burns case migrates to Burn with remapped RF', JSON.stringify(d));
}
ok(PLALIAS['Fever'] && !('Then antibiotics' in PLALIAS['Fever']), 'compat: Fever keeps no wrong alias for its restored parent part');

/* ---- 3. adversarial: no unjustified CT, واو search, two-letter search ---- */
function visAdds(c, dxid) {
  const key = c.P + '_' + dxid;
  const ov = (PLINK.dx || {})[key] || {};
  const hide = new Set(ov.hide || []);
  const core = new Set(((PLINK.cc || {})[c.P] || {}).core || []);
  const adds = new Set();
  for (const p of (c.PL || [])) {
    if (p.lt === 'proh' || p.hid || p.pt || core.has(p.l) || hide.has(p.l)) continue;
    if ((ov.add || []).includes(p.l) || (p.dx || []).includes(dxid)) adds.add(p.l);
  }
  return adds;
}
{
  const ap = CPX['Abdominal pain'];
  for (const [dxid, name] of [['dx_men1_r22', 'MEN1'], ['dx_pnh_r22', 'PNH'], ['dx_igg4_r22', 'IgG4'], ['dx_lead_poisoning', 'Lead poisoning']]) {
    ok(!visAdds(ap, dxid).has('CT abdomen / CT angiogram'), 'adversarial A1: no unjustified CT for ' + name);
  }
  ok(visAdds(ap, 'dx_pnh_r22').has('FBC, LDH, haptoglobin and reticulocytes, flow cytometry for PNH; haematology referral, thrombosis vigilance'), 'adversarial A1: PNH workup addition kept');
}
{
  const D = CPX['Abdominal pain'];
  const items = D.H.concat(D.E).map(x => ({ ...x }));
  const r = QIN.parseFree('ألم بطن مع غثيان وقيء وإسهال من يومين', items, 'Abdominal pain');
  ok(r.suggestions.some(s => s.id === 'as_vomit' && s.polarity === 1), 'adversarial B1: attached واو still suggests vomiting');
  ok(!r.unmatched.includes('وقي'), 'adversarial B1: وقيء not left unmatched');
  const GROUPS = get('GROUPS'), CCRET = get('CCRET');
  let list = []; for (const g of GROUPS) for (let x of g.i) { x = CCRET[x] || x; if (CCSPLIT[x]) list.push(...CCSPLIT[x].map(s => s[0])); else list.push(x); }
  list = [...new Set(list)];
  ok(QIN.ccSearch(list, 'MI').slice(0, 1).map(x => x.name)[0] === 'Chest pain', 'adversarial B3: two-letter MI finds Chest pain first');
  ok(QIN.ccSearch(list, 'MI').length > 0, 'adversarial B3: two-letter search returns results');
}

/* ---- 4. data: ALTMAP, sepsis tree, dx merges, cores, Rx Related ---- */
ok(ALTMAP.length === 32, 'data: ALTMAP has 32 entries', ALTMAP.length);
for (const cc of ['Abdominal pain', 'Fever', 'Low BP']) {
  const par = CPX[cc].PL.find(p => p.pt === 'sequence' && (p.l === 'IV antibiotics for sepsis' || p.l === 'Cultures, lactate, then antibiotics' || p.l === 'Early antibiotics'));
  const kids = CPX[cc].PL.filter(q => q.par === (par && par.id) && q.lt !== 'proh');
  ok(kids.length === 9, 'data: sepsis tree has 9 steps in ' + cc, kids.length);
  ok(kids.filter(k => k.l === 'Add IV vancomycin if shocked or MRSA risk').length === 1, 'data: single vancomycin step in ' + cc);
}
{
  /* Merged-away ids are gone from their own complaint only; the same id
     can legitimately live on in another complaint (e.g. dx_et_r22 still
     names Essential thrombocythaemia in Headache). Check per pair, as the
     compat gate does. */
  const gone = [['Bleeding and bruising', 'dx_et_r22'], ['Facial weakness', 'dx_ramsay_hunt_syndrome_r23'],
    ['Fatigue', 'dx_haemochrom_r22'], ['Psychosis or strange beliefs', 'dx_catatonia_r23'],
    ['Psychosis', 'dx_catatonia_r23'], ['Strange beliefs', 'dx_catatonia_r23'],
    ['Rising creatinine', 'dx_diabetic'], ['Rising creatinine', 'dx_tls_r22'],
    ['Scrotal swelling or pain', 'dx_fournier_gangrene_r23'],
    ['Scrotal swelling', 'dx_fournier_gangrene_r23'], ['Scrotal pain', 'dx_fournier_gangrene_r23'],
    ['Seizure', 'dx_eclampsia_r23']];
  for (const [cc, id] of gone) {
    const dxs = (CPX[cc] && CPX[cc].DX) || [];
    ok(!dxs.some(d => d.id === id), 'data: merged-away diagnosis gone: ' + cc + ' / ' + id);
  }
}
ok(((PLINK.cc || {})['cq2'] || {}).core.includes('Erect CXR'), 'data: Erect CXR in the abdominal-pain core');
ok((((PLINK.cc || {})['cq4'] || {}).core || []).length >= 5, 'data: Syncope has a plan core', ((PLINK.cc || {})['cq4'] || {}).core);
ok((((PLINK.cc || {})['cq27'] || {}).core || []).length >= 5, 'data: Dysuria has a plan core', ((PLINK.cc || {})['cq27'] || {}).core);
{
  const hide = (RX.RXREL && RX.RXREL.hide) || {};
  const titles = Object.values(hide).reduce((a, v) => a + (Array.isArray(v) ? v.length : 1), 0);
  ok(titles === 31, 'data: 31 wrong Rx Related titles hidden', titles);
}
ok(PLALIAS['Cough'] && PLALIAS['Cough']['Antibiotics for pneumonia'] === 'Amoxicillin + macrolide or doxycycline for pneumonia', 'data: Cough rename has its alias');
ok(ALTMAP.some(e => e.cc === 'Cough' && e.label === 'Amoxicillin + macrolide or doxycycline for pneumonia'), 'data: Cough ALTMAP entry re-pointed at the renamed row');

/* ---- 5. 3.11.9 cards + 3.11.8 sepsis summary still hold ---- */
ok(html.includes('function cpDxCardPick(') && html.includes('data-cpdxcard="'), '3.11.9: tappable DDx card pick present');
ok(html.includes('{v:"3.13.15",') && html.indexOf('{v:"3.13.15",') < html.indexOf('{v:"3.11.9",'), "3.13.15: what's-new entry first");
ok(ALTMAP.some(e => e.label === 'IV antibiotics for sepsis' && e.step === 'Antibiotics within 60 minutes'), '3.11.8: sepsis parent entry still carries its step');

console.log('merge-3.12: ' + (checks - fails) + '/' + checks + ' checks passed');
process.exit(fails ? 1 : 0);
