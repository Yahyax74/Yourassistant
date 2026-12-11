#!/usr/bin/env node
/* 3.11.5: no empty Rx button anywhere; real warnings stay as text;
 * Read/Calculator only with real content; mixed diagnosis names split
 * into exact sex-specific variants. Drives shipped cpRxBtn (curated +
 * Rxology wrapper), cpReadBtn, cpCalcBtn, cpDdxRender/cpDdxPick and
 * plDxPlan over every diagnosis position. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts.reduce((a, b) => b.length > a.length ? b : a, '');

function extractFn(name) {
  const i = main.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('missing function ' + name);
  let j = main.indexOf('{', i), d = 0, s = null, e = false;
  for (let k = j; k < main.length; k++) {
    const c = main[k];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '{') d++;
    else if (c === '}') { d--; if (!d) return main.slice(i, k + 1); }
  }
  throw new Error('unbalanced ' + name);
}
function lit(name) {
  const marker = 'var ' + name + '=';
  const a = main.indexOf(marker); let i = a + marker.length;
  while (/\s/.test(main[i])) i++;
  const st = i; let d = 0, s = null, e = false;
  for (; i < main.length; i++) {
    const c = main[i];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '{' || c === '[') d++;
    else if (c === '}' || c === ']') { d--; if (!d) { i++; break; } }
  }
  return main.slice(st, i);
}

const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w });
const w2 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'r3rx.js'), 'utf8'), { window: w2 }); vm.runInNewContext(fs.readFileSync(path.join(root, 'rxcards.js'), 'utf8'), { window: w2 }); /* 3.13.13 guideline Rx cards */
const w3 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'sexfilter.js'), 'utf8'), { window: w3 });
const w4 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'planlink.js'), 'utf8'), { window: w4 });

/* Rxology conditions rebuilt from the shipped rx/ data exactly as the
   app maps them (app_diagnoses + protocol_dx + GPdrugs dx), so the
   shipped wrapper decides button-or-not over real content. */
const rxj = JSON.parse(fs.readFileSync(path.join(root, 'rx/rx.json'), 'utf8'));
const proto = JSON.parse(fs.readFileSync(path.join(root, 'rx/protocol_dx.json'), 'utf8'));
const gp = JSON.parse(fs.readFileSync(path.join(root, 'rx/GPdrugs1.json'), 'utf8'));
const conds = [];
for (const c of rxj.conditions) {
  const ped = /^\s*ped\b/i.test(c.title || '') || ['96', '86'].includes(String(c.post_id));
  conds.push({ id: String(c.post_id), name: c.title || '', ped,
    dx: (c.app_diagnoses || []).map(a => ({ k: a.key, n: a.app_name || '' })),
    lines: (c.prescriptions || []).map(() => ({ src: 'x' })), blocks: [] });
}
const byPost = {}; conds.forEach(c => { byPost[c.id] = c; });
for (const x of [...(proto.protocol_posts || []), ...(proto.part_a_unmatched_review || [])]) {
  const c = byPost[String(x.post_id)]; if (!c) continue;
  (x.app_keys || []).forEach((k, i) => c.dx.push({ k, n: (x.app_names || [])[i] || '' }));
}
for (const c of gp.conditions)
  conds.push({ id: 'gp_' + c.id, name: (c.title && c.title.en) || '', ped: !!c.ped,
    dx: (c.dx || []).filter(d => d.k && d.n).map(d => ({ k: d.k, n: d.n })),
    lines: c.lines || [], blocks: [] });

const els = {};
const el = id => els[id] || (els[id] = { innerHTML: '', textContent: '', querySelector: () => null });
const ctx = {
  console, window: Object.assign({}, w, w2, w3, w4), IDTEXT: {},
  draft: null, tab: 'add', $: q => el(q), toast: () => {},
  document: { querySelectorAll: () => [], querySelector: () => null, getElementById: id => el('#' + id) },
  cpSyncChips: () => {}, cpRedRender: () => {}, cpPlanHot: () => {},
  plWhenApply: () => {}, cpHidRender: () => {}, updBadges: () => {}, updSum: () => {}, updG: () => {},
  RXJUST: w2.RXJUST, RXWARN: w2.RXWARN, RXWIRE: w2.RXWIRE, RXREL: w2.RXREL,
  rxl: { data: { conditions: conds } }, rxlLoad: cb => { if (cb) cb(); },
  uiLang: () => 'en',
};
ctx.window.window = ctx.window;
ctx.SEXF = w3.SEXF; ctx.PLANLINK = w4.PLANLINK; ctx.DXM = w.DXM2 || {};
vm.createContext(ctx);

let code = fs.readFileSync(path.join(root, 'cpx.js'), 'utf8') + '\n'; /* 3.13.13: CPX split out of index.html into cpx.js */
code += main.slice(main.indexOf('if(window.CPX2)for(var _k in window.CPX2)'), main.indexOf('function cpSet(')) + '\n';
code += main.slice(main.indexOf('var DXK={}'), main.indexOf('var GPT=')) + '\n';
code += 'var LIB=' + lit('LIB') + ';\n';
const unl = main.indexOf('var UNL=');
code += main.slice(unl, main.indexOf('\n', unl)) + '\n';
const calcIds = [...(lit('CALCS') + lit('CXL_RECS')).matchAll(/\{id:"([^"]+)"(,hold:1)?/g)]
  .map(m => ({ id: m[1], hold: m[2] ? 1 : 0 }));
code += 'var CALCS=' + JSON.stringify(calcIds) + ';\nvar CXL_RECS=[];\n';
code += 'var RXD=' + lit('RXD') + ';\nvar RXCQ=' + lit('RXCQ') + ';\nvar RXDN=' + lit('RXDN') + ';\nvar CCPREF=' + lit('CCPREF') + ';\n';
code += 'for(var _p in CCPREF){var _b=CCPREF[_p];if(RXCQ[_p]===undefined&&RXCQ[_b]!==undefined)RXCQ[_p]=RXCQ[_b]}\n';
code += 'var RXNIT=/nitrate|glyceryl|GTN|Angised|Dinitra|dinitrate|mononitrate|isosorbide/i;\n';
code += 'var cpSig={};function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\\"/g,"&quot;")}'
  + 'function lsq(s){return String(s||"").toLowerCase().replace(/\\s*\\([^)]*\\)\\s*/g," ").replace(/[^a-z0-9\\u0600-\\u06ff]/g,"")}'
  + 'function libMatches(){return[]}function libBtns(){}function cpStripOne(){}function cpStrips(){}'
  + 'function plSmartOn(){return true}function renderPlan(){}var _plDxSig=null;\n';
const prior = main.indexOf('var CP_PRIOR');
code += main.slice(prior, main.indexOf('\n', prior)) + '\n';
code += 'var CPCOM={common:"common",occasional:"less common",rare:"rare"};\n';
for (const f of ['vitRange', 'vitAbn', 'sexOfName', 'dxSex', 'dxVar', 'dxVariants', 'dxDisplay',
  'dxByPick', 'dxPickSex', 'dxSexOut', 'dxSexOutName', 'cpSexApply', 'cpSet', 'cpq', 'cpNum',
  'cpCond', 'cpAuto', 'cpAuto1', 'cpArmAbsent', 'cpAgeGate', 'cpGateX', 'cpGateHid', 'cpAgeHid',
  'cpPres', 'cpAbs', 'cpIs', 'cpEval', 'cpRfIds', 'cpFlags', 'cpTap', 'cpLibByName', 'dxKey',
  'cpReadBtn', 'calcById', 'cpCalcList', 'cpCalcBtn', 'rxNm', 'rxDxValid', 'rxEntry', 'rxdOwn', 'rxWarnFor',
  'rxJustFor', 'cpRxKey', 'rxRelFor', 'rxRelatedTitles', 'cpRxBtn', 'RXPDE', 'rxCleanAr', 'rxCardHTML', 'rxlDxKey', 'rxlDxPosts',
  'rxlAgeOK', 'rxlHasContent', 'rxlWrapRxBtn', 'cpCeil', 'cpPrep', 'cpEffW', 'cpScoreAll',
  'cpRank', 'cpNextQ', 'cpDissUnlikely', 'cpStern', 'cpDxAgeEx', 'cpDxRow', 'cpDdxRender',
  'cpRefresh', 'cpDdxPick', 'plInfo', 'plMode', 'plDxPlan'])
  code += extractFn(f) + '\n';
code += 'rxlWrapRxBtn();\n';
vm.runInContext(code, ctx);
const CPX = vm.runInContext('CPX', ctx);
const R = expr => vm.runInContext(expr, ctx);

let n = 0, f = 0;
function ok(c, msg) { n++; if (!c) { f++; console.error('FAIL', msg); } }


/* ---- dump: every position with a Related card ---- */
const seen = {};
const rows = [];
for (const cc in CPX) {
  const C = CPX[cc]; if (seen[C.P]) continue; seen[C.P] = cc;
  ctx.draft = { cc, age: undefined, sex: undefined, qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], plan: [], pcs: {} };
  R('CPC="";cpSet(' + JSON.stringify(cc) + ')');
  for (const d of C.DX) {
    const h = R('cpRxBtn(' + JSON.stringify(d.id) + ',' + JSON.stringify(d.name) + ',' + (d.critical ? 1 : 0) + ')');
    const hasBtn = h.includes('data-rx=');
    const rel = R('rxRelatedTitles(' + JSON.stringify(C.P + '_' + d.id) + ')');
    const exact = R('(function(){var dl=rxdOwn(' + JSON.stringify(d.id) + ',' + JSON.stringify(d.name) + ');return dl.filter(function(id){return !!rxCardHTML(id)})})()');
    if (hasBtn && rel && rel.length) rows.push({ cc, P: C.P, dxid: d.id, name: d.name, crit: !!d.critical, rel, exact });
  }
}
console.log('related positions:', rows.length);
const byRel = {};
for (const r of rows) { const k = r.name + ' => ' + r.rel.join(' | '); byRel[k] = (byRel[k] || 0) + 1; }
for (const [k, n] of Object.entries(byRel).sort()) console.log(n + 'x  ' + k);
fs.writeFileSync('/tmp/rx-related.json', JSON.stringify(rows, null, 1));
