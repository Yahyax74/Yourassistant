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
const w2 = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'r3rx.js'), 'utf8'), { window: w2 }); vm.runInNewContext(fs.readFileSync(path.join(root, 'rxcards.js'), 'utf8'), { window: w2 }); /* 3.13.21 guideline Rx cards */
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

let code = fs.readFileSync(path.join(root, 'cpx.js'), 'utf8') + '\n'; /* 3.13.21: CPX split out of index.html into cpx.js */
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

/* ---- static: empty-button machinery and robotic intros are gone ---- */
ok(!html.includes('nopresc'), 'no nopresc empty-button path');
ok(!html.includes('No prescription for this condition'), 'no empty-sheet text');
ok(!html.includes('From the prescription book, as printed'), 'robotic Rx intro gone');
ok(!html.includes('honest note when there is none'), 'tour no longer promises an honest-note button');
ok(html.includes('For learning only') && html.includes('للتعلّم فقط، فتحقق من الجرعة والإرشادات الحالية قبل الوصف'),
  'one natural learning sentence, both languages');
ok(html.includes('v3.13.21') && html.includes('APPV="3.13.21"') && html.includes('{v:"3.13.21"'), 'version 3.13.21');
ok(html.includes('{v:"3.11.7"'), 'WN history keeps the 3.11.7 entry');

/* ---- inventory over every position, age/sex unknown ---- */
function sweep(age, sex) {
  const seen = {}, out = { pos: 0, rxBtn: 0, warnOnly: 0, nothing: 0, readBtn: 0, calcBtn: 0,
    emptyRx: 0, warnLost: 0, related: 0, readEmpty: 0, calcEmpty: 0, byName: {} };
  for (const cc in CPX) {
    const C = CPX[cc]; if (seen[C.P]) continue; seen[C.P] = cc;
    ctx.draft = { cc, age, sex, qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], plan: [], pcs: {} };
    R('CPC="";cpSet(' + JSON.stringify(cc) + ')');
    for (const d of C.DX) {
      out.pos++;
      const h = R('cpRxBtn(' + JSON.stringify(d.id) + ',' + JSON.stringify(d.name) + ',' + (d.critical ? 1 : 0) + ')');
      const hasBtn = h.includes('data-rx='), hasWarn = h.includes('rxwarn');
      const warn = R('rxWarnFor(' + JSON.stringify(C.P + '_' + d.id) + ')');
      /* independent expectation: curated card that renders, or Rxology content */
      const curated = R('(function(){var dl=rxdOwn(' + JSON.stringify(d.id) + ',' + JSON.stringify(d.name) + ');'
        + 'var age=parseFloat(draft.age),sx=draft.sex;'
        + 'dl=dl.filter(function(id){var a=(rxEntry(id)||{}).a||[];if((rxEntry(id)||{}).dep)return false;'
        + 'if(a.indexOf("child")>-1&&!(age>=0&&age<12))return false;'
        + 'if(a.indexOf("adult")>-1&&a.indexOf("child")<0&&age>=0&&age<12)return false;'
        + 'if(a.indexOf("women")>-1&&sx&&sx!=="F")return false;return true});'
        + 'return dl.some(function(id){return !!rxCardHTML(id)})})()');
      const rxl = R('rxlDxPosts(rxlDxKey(' + JSON.stringify(d.id) + '),' + JSON.stringify(d.name)
        + ').filter(rxlAgeOK).filter(rxlHasContent).length>0');
      if (hasBtn !== (curated || rxl)) out.emptyRx++;
      if (hasBtn) { out.rxBtn++; if (R('rxRelatedTitles(' + JSON.stringify(C.P + '_' + d.id) + ').length')) out.related++; }
      else if (hasWarn) out.warnOnly++;
      else out.nothing++;
      if (warn && warn.length && !hasBtn && !hasWarn) out.warnLost++;
      const cat = hasBtn ? 'real' : hasWarn ? 'warn' : 'none';
      const bn = out.byName[d.name] = out.byName[d.name] || { real: 0, warn: 0, none: 0 };
      bn[cat]++; if (hasBtn && R('rxRelatedTitles(' + JSON.stringify(C.P + '_' + d.id) + ').length')) bn.related = (bn.related || 0) + 1;
      const rb = R('cpReadBtn((CP2.LIB||{})[' + JSON.stringify(d.id) + '],' + JSON.stringify(d.name)
        + ',' + JSON.stringify(d.id) + ')');
      if (rb) { out.readBtn++; if (!/data-(dxread|cpread)=/.test(rb)) out.readEmpty++; }
      const cb = R('cpCalcBtn(' + JSON.stringify(d.id) + ',' + JSON.stringify(d.name) + ')');
      if (cb) {
        out.calcBtn++;
        const list = R('cpCalcList(' + JSON.stringify(d.id) + ')');
        if (!list.length || list.some(e => { const c = R('calcById(' + JSON.stringify(e.id) + ')'); return !c || c.hold; }))
          out.calcEmpty++;
      }
    }
  }
  return out;
}
let s = sweep('', '');
console.log('unknown age/sex:', JSON.stringify({ pos: s.pos, rxBtn: s.rxBtn, related: s.related, warnOnly: s.warnOnly,
  nothing: s.nothing, readBtn: s.readBtn, calcBtn: s.calcBtn }));
/* Audit 3.12 (data lane): positions 3,352 -> 3,344, no-button 3,015 -> 3,007,
 * read buttons 3,188 -> 3,180 after merging 8 duplicate dx names (each removed
 * position had no Rx button and a reading). calcBtn 156 -> 154 is a harness
 * artefact (the gate does not apply CXL_HIDE hold, so the two removed held
 * ldl references counted there; in the app they never rendered a button). */
ok(s.pos === 3344, '3,344 diagnosis positions, got ' + s.pos);
/* Audit 3.12 (data lane): 8 materially-wrong Related cards hidden via RXREL.hide
 * (r3rx.js). 3 positions lost their only (wrong) card and became warning-only;
 * 5 kept a button via a correct main card and lost only the wrong Related link.
 * Related positions 88 -> 80, buttons 304 -> 301, warning-only 33 -> 36. */
/* Audit 3.12 (data lane) Fix 6: 5 more Related cards hidden (r3rx.js).
 * cq27/cq28_dx_pyelo "UTI" (cystitis regimen for pyelonephritis), cq90_dx_inflam
 * "Gout and Acute Gouty Arthritis" (gout only, not PMR; + a dangerous unverified
 * prednisone line), cq77_dx_foll "Pseudofolliculitis" (ingrown-hair treatment),
 * cq100_dx_warts "Warts and Verruca" (salicylic acid, not for anogenital warts).
 * Only cq90_dx_inflam lost its button (it had no Rxology content): buttons
 * 301 -> 300, warning-only 36 -> 37. The two pyelo positions keep a button via
 * the correct "Acute Pyelonephritis" GP card (ciprofloxacin 500 mg q12h x7d);
 * the foll/warts positions keep their exact cards. Related positions 80 -> 75,
 * related unique names 74 -> 70, real names 265 -> 264, warn names 33 -> 34. */
ok(s.rxBtn === 2097, '2,097 positions keep a real Rx button, got ' + s.rxBtn);
ok(s.warnOnly === 7, '7 warning-only positions show warning text, got ' + s.warnOnly);
ok(s.nothing === 1240, '1,240 positions show no Rx button at all, got ' + s.nothing);
ok(s.emptyRx === 0, 'zero empty Rx buttons (button iff real content)');
ok(s.related === 86, '86 positions open a Related-labelled card inside the sheet, got ' + s.related);
ok(s.warnLost === 0, 'no real warning lost');
ok(s.readBtn === 3180 && s.readEmpty === 0, 'Read button only with content: ' + s.readBtn);
ok(s.calcEmpty === 0, 'every Calculator button resolves to a real calculator: ' + s.calcBtn);
const names = Object.keys(s.byName);
const nameCat = { real: 0, warn: 0, none: 0 };
names.forEach(nm => { const b = s.byName[nm]; nameCat[b.real ? 'real' : b.warn ? 'warn' : 'none']++; });
console.log('unique names:', names.length, JSON.stringify(nameCat), 'relatedNames', names.filter(nm => s.byName[nm].related).length);
ok(names.length === 2669 && nameCat.real === 1615 && nameCat.warn === 7 && nameCat.none === 1047,
  'unique-name counts 2669 = 1319 real + 12 warning-only + 1338 none (3.13.21 guideline cards)');

/* Screenshot example: justification-only diagnosis gets nothing. */
ctx.draft = { cc: 'Abdominal pain', age: '35', sex: 'F', qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], plan: [], pcs: {} };
R('CPC="";cpSet("Abdominal pain")');
ok(R('cpRxBtn("dx_cyst","Ruptured / haemorrhagic ovarian cyst",1)') === '',
  'ovarian cyst: empty Rx button removed entirely');

/* Related: button plain Rx, Related named inside via rxRelatedTitles. */
R('CPC="";cpSet("Hematemesis")');
let _b = R('cpRxBtn("dx_gastritis","Erosions / gastritis",0)');
ok(_b.includes('> Rx</button>') && !_b.includes('Related'), 'gastritis: button is plain Rx, no Related outside');
ok(R('rxRelatedTitles("cq5_dx_gastritis")').includes('Acute Gastritis'), 'gastritis: Acute Gastritis named Related inside');
R('CPC="";cpSet("Allergic reaction")');
ok(R('cpRxBtn("dx_chron","Chronic spontaneous urticaria",0)').includes('data-rx='), 'synonym card opens: chronic spontaneous = chronic idiopathic urticaria');
ok(R('rxRelatedTitles("cq49_dx_chron")').includes('Urticaria'), 'synonym card labelled Related inside');
/* Rejected related links: no button, warning text stays. */
for (const [cc, id, nm2] of [['Seizure','dx_cyst','Neurocysticercosis (brain cyst)']]) {
  ctx.draft = { cc, age: '35', sex: '', qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], plan: [], pcs: {} };
  R('CPC="";cpSet(' + JSON.stringify(cc) + ')');
  const hh = R('cpRxBtn(' + JSON.stringify(id) + ',' + JSON.stringify(nm2) + ',0)');
  ok(!hh.includes('data-rx=') && hh.includes('rxwarn'), 'rejected related card, warning kept: ' + nm2);
}
ctx.draft = { cc: 'Dyspepsia', age: '35', sex: '', qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], plan: [], pcs: {} };
R('CPC="";cpSet("Dyspepsia")');
ok(R('cpRxBtn("dx_fd","Functional dyspepsia",0)').includes('data-rx=') && !R('rxRelatedTitles(CP2.P+"_dx_fd")').some(function(x){return /gastritis/i.test(x)}), 'functional dyspepsia: own guideline card, rejected related still hidden');
R('CPC="";cpSet("Red eye")');
ok(R('cpRxBtn("dx_gono","Hyperacute (gonococcal) conjunctivitis",0)').includes('data-rx='), 'gonococcal conjunctivitis: own guideline card now');
ok(html.includes('Related:') && html.includes('قريب / Related:'), 'Related banner inside sheet, both languages');

/* Adult male/female sweeps: still zero empty buttons, no warning lost. */
for (const sex of ['M', 'F']) {
  const t = sweep('35', sex);
  ok(t.emptyRx === 0 && t.warnLost === 0 && t.calcEmpty === 0,
    'adult ' + sex + ': zero empty Rx/Calculator buttons, warnings kept (' + t.rxBtn + ' Rx buttons)');
}

/* ---- mixed names: every VAR position, both sexes ---- */
const VAR = w3.SEXF.VAR;
ok(Object.keys(VAR).length === 26, '26 mixed positions split');
const byP = {}; for (const cc in CPX) if (!byP[CPX[cc].P]) byP[CPX[cc].P] = CPX[cc];
for (const key in VAR) {
  const [P, id] = key.split('|'), C = byP[P], d = C.DX.filter(x => x.id === id)[0];
  ok(!!d, key + ' exists');
  for (const [sex, k] of [['M', 'm'], ['F', 'f']]) {
    ctx.draft = { cc: '', age: '35', sex, qa: {}, chk: [], cu: {}, v: {}, ddx: ['', '', ''], plan: [], pcs: {} };
    R('CPC="";cpSet(' + JSON.stringify(Object.keys(CPX).filter(c => CPX[c].P === P)[0]) + ')');
    const vars = R('dxVariants(draft,CP2,CP2.DX.filter(function(x){return x.id===' + JSON.stringify(id) + '})[0])');
    ok(JSON.stringify(vars) === JSON.stringify(VAR[key][k]), key + ' ' + sex + ' variants exact');
    ok(!vars.some(v => /\bor\b|\band\b|\//i.test(v)), key + ' ' + sex + ' no or/and/slash in variant: ' + vars);
    ok(R('dxSexOut(draft,CP2.DX.filter(function(x){return x.id===' + JSON.stringify(id) + '})[0])') === (vars.length === 0),
      key + ' ' + sex + ' hidden iff no limb fits');
    vars.forEach(v => ok(R('dxByPick(' + JSON.stringify(v) + ')') && R('dxByPick(' + JSON.stringify(v) + ').id') === id,
      key + ' variant resolves to original id: ' + v));
  }
}

/* Rendered DDx: male torsion exact, female split, legacy kept. */
function render(cc, sex, ddx) {
  ctx.draft = { cc, age: '35', sex, qa: {}, chk: [], cu: {}, v: {}, ddx: ddx || ['', '', ''], plan: [], pcs: {} };
  els['#cpddx'] = { innerHTML: '', textContent: '', querySelector: () => null };
  R('CPC="";cpIs(draft);cpSig={};cpDdxRender()');
  return els['#cpddx'].innerHTML;
}
let h = render('Abdominal pain', 'M');
ok(h.includes('data-cpdxname="Testicular torsion"'), 'male pick chip: Testicular torsion');
ok(!h.includes('Ovarian torsion') && !h.includes('Pelvic inflammatory disease'), 'male: no ovarian/PID chip');
ok(!h.includes('Torsion (ovary, testis) / PID'), 'male: mixed name nowhere in DDx');
h = render('Abdominal pain', 'F');
ok(h.includes('data-cpdxname="Ovarian torsion"') && h.includes('data-cpdxname="Pelvic inflammatory disease (PID)"'),
  'female pick chips split: ovarian torsion + PID separately');
ok(!h.includes('Testicular torsion') && !h.includes('Torsion (ovary, testis) / PID'), 'female: no testicular/mixed name');
h = render('Abdominal pain', '');
ok(h.includes('data-cpdxname="Testicular torsion"') && h.includes('data-cpdxname="Ovarian torsion"'),
  'blank sex: every variant an exact pick, nothing hidden');

/* Picking a variant stores the exact name; plan badge uses it. */
render('Abdominal pain', 'M');
R('cpDdxPick("Testicular torsion")');
ok(ctx.draft.ddx[0] === 'Testicular torsion', 'summary name is exact variant');
const badge = R('plDxPlan(plInfo()).badge');
ok(Object.values(badge).every(v => (Array.isArray(v)?v:[v]).every(x=>x==='Testicular torsion')), 'plan additions badged with exact variant');
ok(R('dxSexOutName(draft,"Testicular torsion")') === false, 'variant fits male');
ctx.draft.sex = 'F';
ok(R('dxSexOutName(draft,"Testicular torsion")') === true, 'variant flagged after sex change, kept removable');

/* Legacy saved mixed name: kept exactly, noted, removable, not converted. */
h = render('Abdominal pain', 'M', ['Torsion (ovary, testis) / PID', '', '']);
ok(h.includes('kept exactly as saved'), 'legacy mixed pick noted as kept as saved');
ok(h.includes('data-cpdxrm="Torsion (ovary, testis) / PID"'), 'legacy mixed pick removable');
ok(ctx.draft.ddx[0] === 'Torsion (ovary, testis) / PID', 'legacy pick not silently converted');
ok(R('dxSexOutName(draft,"Torsion (ovary, testis) / PID")') === false, 'legacy mixed pick not sex-flagged');
ok(!h.includes('No library topic is linked'), 'no empty Read justification in picks');

/* Use-these handler never stores a mixed/ambiguous name. */
ok(html.includes('Pick the exact one below'), 'Use-these asks for exact variant when ambiguous');
ok(!html.includes('rk.top.map(function(x){return x.d.name})'), 'Use-these no longer stores original mixed names');

console.log(`rx-mixed-3.11.5: ${n - f}/${n} passed`);
process.exit(f ? 1 : 0);
