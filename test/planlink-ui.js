#!/usr/bin/env node
/* Smart plan UI (3.11.4): Smart/Old/More/Other display over the existing
 * PL/PLAN rows, driven by PLANLINK data (planlink.js, built separately).
 * Extracts the real plan functions from index.html and runs them on a
 * light DOM-free harness with fake PLANLINK data; if the real
 * planlink.js exists it is shape-checked too. No PLANLINK must mean the
 * exact old plan with no buttons. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const i18nSrc = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }
function has(h, s, m) { ok(h.includes(s), m + ' (missing: ' + s + ')'); }
function hasnt(h, s, m) { ok(!h.includes(s), m + ' (unexpected: ' + s + ')'); }

/* ---- static wiring ---- */
has(html, '<script src="planlink.js?v=3.13.27"></script>', 'index loads planlink.js version-stamped');
has(html, 'var APPV="3.13.27"', 'APPV 3.11.4');
has(html, 'Version <b>', 'version in About, not beside logo (3.13.27)');
for (const f of ['cpx2', 'r3rx', 'planlink', 'planchoice', 'i18n', 'qin'])
  has(html, f + '.js?v=3.13.27', f + ' fingerprint 3.13.27');
has(sw, 'yourlog-3.13.27', 'sw cache 3.13.27');
has(sw, '"planlink.js?v=3.13.27"', 'sw FILES includes planlink.js');
has(html, '{v:"3.11.4",', "what's-new entry 3.11.4");
has(i18nSrc, '"Smart":"ذكي"', 'i18n Smart');
has(i18nSrc, '"Old":"قديم"', 'i18n Old');
has(i18nSrc, '"For":"لـ"', 'i18n For');
has(i18nSrc, 'Smart shows the common plan for this complaint and your chosen diagnoses. "More" shows everything else.',
  'i18n short smart hint');
hasnt(html, 'most usual orders appear first', 'whats-new does not overclaim core');
hasnt(html, 'Smart shows the usual orders', 'no overclaiming smart hint');

/* i18n engine behaviour for the new strings */
{
  const ctx = { console, localStorage: { getItem: () => 'ar', setItem() {}, removeItem() {} },
    document: { addEventListener() {}, body: null, documentElement: { setAttribute() {} }, querySelectorAll: () => [] },
    window: {}, MutationObserver: undefined };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(i18nSrc + ';this.__uiTr=uiTr;', ctx);
  ok(ctx.__uiTr('Smart') === 'ذكي', 'uiTr Smart -> ذكي');
  ok(ctx.__uiTr('Old') === 'قديم', 'uiTr Old -> قديم');
  ok(ctx.__uiTr('For') === 'لـ', 'uiTr For -> لـ');
  ok(ctx.__uiTr('More (7)') === 'المزيد (7)', 'uiTr More (7) -> المزيد (7)');
  ok(ctx.__uiTr('Other') === 'أخرى', 'uiTr Other -> أخرى');
  ok(ctx.__uiTr('Tap exactly what you did:') === 'حدّد ما فعلته بالضبط:', 'uiTr exact-choice prompt');
  ok(ctx.__uiTr('Show less') === 'عرض أقل', 'uiTr Show less');
}

/* ---- extract the real functions ---- */
function extractFn(name) {
  const i = html.indexOf('function ' + name + '(');
  if (i < 0) return null;
  let depth = 0; const j = html.indexOf('{', i);
  for (let k = j; k < html.length; k++) {
    if (html[k] === '{') depth++;
    else if (html[k] === '}' && --depth === 0) return html.slice(i, k + 1);
  }
  return null;
}
const FN = ['blank', 'sec', 'othBtn', 'orow', 'flatPlan', 'plInfo', 'plMode',
  'plModeBtns', 'plTitle','plStripEmptyGroups','plSearchMatch','plSearchHTML', 'plSetMode', 'plToggleMore', 'plToggleOther', 'plMoreBtn', 'plOtherBtn',
  'plDxPlan', 'plDxAdds', 'plSmartOn', 'plDxChanged',
  'plRowHTML', 'cpPlanHTML', 'planHTML', 'cpDdxPick',
  'altGroupsFor', 'altNoteHTML', 'plPtCount', 'plAltPlanTarget', 'plAltHeal',
  'plAltClearForRemoved', 'plAltOrphanLines', 'plHasStepAlt', 'plStepAltHTML',
  'plAltDisplay', 'altToggle'];
const VARS = fs.readFileSync(path.join(root, 'planchoice.js'), 'utf8');
const src = VARS + '\n' + FN.map(n => { const s = extractFn(n); ok(!!s, 'extract ' + n); return s || ''; }).join('\n');

const PLAN = [['Labs', ['CBC', 'LFT', 'Troponin']],
  ['Treatment', ['IV fluids', 'Antibiotics']],
  ['Disposition', ['Admit', 'Discharge']]];
const PL = [
  { g: 'Now', p: 1, l: 'ABCDE, monitor, IV access', dx: ['dx_pna', 'dx_pe'] },
  { g: 'Tests', p: 2, l: 'CXR', dx: ['dx_pna'] },
  { g: 'Tests', p: 3, l: 'CTPA', dx: ['dx_pe'] },
  { g: 'Tests', p: 4, l: 'D-dimer', dx: ['dx_pe'] },
  { g: 'Treat', p: 5, l: 'Antibiotic', dx: ['dx_pna'] },
  { g: 'Treat', p: 6, l: 'Anticoagulant', dx: ['dx_pe'] },
  { g: 'Treat', p: 7, l: 'Rare thing', dx: [] },
  { g: 'Now', p: 8, l: 'Do not delay', lt: 'proh', dx: ['dx_pna'] },
  { g: 'Disposition', p: 9, l: 'Admit', dx: ['dx_pna', 'dx_pe'] },
  { g: 'Treat', p: 10, l: 'Choice parent', pt: 'choice', id: 'par1', dx: [] },
  { g: 'Treat', p: 11, l: 'Child A', par: 'par1', dx: ['dx_pna'] },
  { g: 'Treat', p: 12, l: 'Child B', par: 'par1', dx: [] }];
const CPG = [['Now', ['ABCDE, monitor, IV access', 'Do not delay']],
  ['Tests', ['CXR', 'CTPA', 'D-dimer']],
  ['Treat', ['Antibiotic', 'Anticoagulant', 'Rare thing', 'Choice parent', 'Child A', 'Child B']],
  ['Disposition', ['Admit']]];
const FAKE = { v: 1, legacy: { cpT: 1, rt: 1 },
  cc: { cpT: { f: 'resp', core: ['ABCDE, monitor, IV access', 'CXR', 'Admit'] },
        rt: { core: ['CBC', 'IV fluids', 'Admit'] },
        cpFuture: { core: ['CXR'] } },
  dx: { cpT_dx_pe: { add: ['Rare thing'], hide: ['D-dimer'] } } };

function makeCtx(opts) {
  opts = opts || {};
  const timers = [];
  const ctx = {
    console, PLAN, CPG: opts.cpg || CPG, GUIDE: opts.guide || { RTA: { p: 'rt' }, Other: { p: 'ot' } },
    CP2: { P: opts.P || 'cpT', PL: opts.pl || PL,
      DX: opts.dx || [{ id: 'dx_pna', name: 'Pneumonia' }, { id: 'dx_pe', name: 'Pulmonary embolism' }] },
    draft: Object.assign({ cc: 'Chest pain', plan: [], pcs: {}, ddx: ['', '', ''], pmode: 'smart', v: {} }, opts.draft || {}),
    plMore: {}, plSearchOpen:false, plSearchQ:'', _plDxSig: null, _plDxT: null, secOpen: { plan: true }, cpSig: {},
    esc: s => String(s == null ? '' : s).replace(/[&<>"]/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    today: () => '2026-12-10',
    cpIs: c => !!(c && ['Chest pain', 'Future complaint', 'Side complaint'].includes(c.cc)),
    plAlias() {}, cpRank: () => ({ top: [], cant: [] }), RXPDE: () => false,
    RXNITP: /$^/, plCondNote: () => '', FLOW: {}, flowHTML: () => '',
    altNoteHTML: () => ({ html: '', any: false }),
    resBtnHTML: l => '<button type="button" data-plres="' + l + '">R</button>',
    cpGateX: () => false, plExcl: () => false, flowNote: () => '',
    plNitApply() {}, plWhenApply() {}, cpHidRender() {}, plRollup() {}, plDoneRender() {},
    cpRefresh() {}, libBtns() {}, toast() {},
    document: { querySelectorAll: () => [] },
    setTimeout: fn => { timers.push(fn); return timers.length; },
    clearTimeout() {},
    __timers: timers, __renders: 0, __plan: '',
  };
  ctx.window = ctx; ctx.ALTMAP = [];
  if (!opts.noPlanlink) ctx.PLANLINK = opts.planlink || FAKE;
  ctx.renderPlan = () => { ctx.__renders++; ctx.__plan = ctx.planHTML(); };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}

/* blank carries pmode so new cases reopen Smart */
{
  const c = makeCtx();
  ok(c.blank().pmode === 'smart', 'blank() pmode smart');
}

/* 1) Smart is the default: core + proh + More (n), rest hidden, Other free text always visible */
{
  const c = makeCtx(); const h = c.cpPlanHTML();
  has(h, 'data-plmode="smart"', 'Smart button shown');
  has(h, 'class="plmb on" data-plmode="smart"', 'Smart button on by default');
  has(h, 'data-plmode="old"', 'Old button shown');
  for (const l of ['ABCDE, monitor, IV access', 'Chest X-ray', 'Admit', 'Do not delay'])
    has(h, l, 'smart shows ' + l);
  for (const l of ['Antibiotic', 'CTPA', 'Rare thing', 'Child A'])
    hasnt(h, 'data-cpl="' + l + '"', 'smart hides ' + l);
  has(h, 'More (7)', 'More button with remaining count');
  has(h, 'data-plmore="1"', 'More button data hook');
  hasnt(h, 'data-cpl="ABCDE, monitor, IV access"', 'compound core parent is not selectable whole');
  has(h, 'data-cpl="ABCDE"', 'exact part ABCDE selectable');
  has(h, 'data-cpl="Monitor"', 'exact part Monitor selectable');
  has(h, 'Tap exactly what you did:', 'exact-choice prompt shown');
  has(h, 'data-oth="plan:Other"', 'Other free-entry always visible while collapsed');
  has(h, 'data-plres="Chest X-ray"', 'R button kept on smart rows');
}

/* 2) More reveals the rest; Show less folds back */
{
  const c = makeCtx(); c.cpPlanHTML();
  c.plToggleOther();
  has(c.__plan, 'data-cpl="Antibiotic"', 'More reveals Antibiotic');
  has(c.__plan, 'data-cpl="Rare thing"', 'More reveals Rare thing');
  has(c.__plan, 'data-oth="plan:Other"', 'Other free entry still visible expanded');
  hasnt(c.__plan, 'data-oth="plan:Tests"', 'no per-group free entry duplicate');
  has(c.__plan, 'Show less', 'expanded More becomes Show less');
  c.plToggleOther();
  hasnt(c.__plan, 'data-cpl="Antibiotic"', 'Show less folds back');
}

/* 3) Old shows everything; switching never drops picks; selected pinned */
{
  const c = makeCtx({ draft: { plan: ['Rare thing'], pcs: { 'Rare thing': 'Treat' } } });
  let h = c.cpPlanHTML();
  has(h, 'data-cpl="Rare thing"', 'selected non-core item pinned in Smart');
  c.plSetMode('old');
  ok(c.draft.pmode === 'old', 'pmode remembered as old');
  for (const l of ['Antibiotic', 'CTPA', 'Child B', 'Rare thing'])
    has(c.__plan, 'data-cpl="' + l + '"', 'Old shows ' + l);
  hasnt(c.__plan, 'data-plmore', 'no More button in Old');
  has(c.__plan, 'data-oth="plan:Other"', 'Old keeps Other free entry');
  has(c.__plan, 'class="plmb on" data-plmode="old"', 'Old button on');
  c.plSetMode('smart');
  ok(c.draft.plan.join() === 'Rare thing', 'picks survive mode switching');
  has(c.__plan, 'data-cpl="Rare thing"', 'pick still pinned back in Smart');
}

/* 4) choosing a diagnosis adds its rows with a badge; unchoosing keeps picks */
{
  const c = makeCtx(); c.cpPlanHTML();
  c.cpDdxPick('Pneumonia');
  ok(c.__renders > 0, 'dx pick refreshes the plan');
  has(c.__plan, 'data-cpl="Antibiotic"', 'dx addition Antibiotic shown');
  has(c.__plan, 'For</span> Pneumonia', 'dx addition badge names the diagnosis');
  ok((c.__plan.match(/For<\/span> Pneumonia/g) || []).length >= 3,
    'core rows claimed by dx are badged too (ABCDE/CXR/Admit + additions)');
  has(c.__plan, 'data-cpl="Chest X-ray"', 'badged core row still shown once');
  has(c.__plan, 'data-cpl="Child A"', 'dx addition child shown');
  has(c.__plan, 'Choice parent', 'parent heading dragged in by child');
  ok(c.__plan.indexOf('Choice parent') < c.__plan.indexOf('data-cpl="Child A"'),
    'parent heading stays before its child in smart order');
  has(c.__plan, 'data-cpl="Child B"', 'sibling child shown in the tree (3.11.8: a visible package shows all its steps)');
  c.draft.plan.push('Antibiotic'); c.draft.pcs['Antibiotic'] = 'Treat';
  c.cpDdxPick('Pneumonia'); /* unpick */
  has(c.__plan, 'data-cpl="Antibiotic"', 'picked addition stays after unpicking dx');
  hasnt(c.__plan, 'For</span> Pneumonia', 'badge gone after unpicking dx');
  hasnt(c.__plan, 'data-cpl="Child A"', 'unpicked addition hidden again');
  ok(c.draft.plan.join() === 'Antibiotic', 'unpicking dx deletes no pick');
}

/* 5) PLANLINK.dx add/hide overrides */
{
  const c = makeCtx(); c.cpPlanHTML();
  c.cpDdxPick('Pulmonary embolism');
  has(c.__plan, 'data-cpl="CTPA"', 'derived addition CTPA shown');
  has(c.__plan, 'data-cpl="Rare thing"', 'override add shown');
  has(c.__plan, 'For</span> Pulmonary embolism', 'override add badged');
  hasnt(c.__plan, 'data-cpl="D-dimer"', 'override hide suppresses derived row');
}

/* 6) typed DDx name refreshes the plan (debounced) */
{
  const c = makeCtx(); c.cpPlanHTML();
  c.draft.ddx[0] = 'Pneumonia'; c.plDxChanged();
  ok(c.__timers.length > 0, 'typed dx schedules plan refresh');
  c.__timers.forEach(fn => fn());
  has(c.__plan, 'data-cpl="Antibiotic"', 'typed dx additions appear');
}

/* 7) no PLANLINK: exact old behaviour, no buttons */
{
  const c = makeCtx({ noPlanlink: true });
  ok(c.plInfo() === null, 'plInfo null without PLANLINK');
  const h = c.cpPlanHTML();
  hasnt(h, 'data-plmode', 'no Smart/Old buttons without PLANLINK');
  hasnt(h, 'data-plmore', 'no More button without PLANLINK');
  has(h, 'data-oth="plan:Other"', 'Other free entry without PLANLINK');
  for (const l of ['Antibiotic', 'CTPA', 'Rare thing', 'Child B'])
    has(h, 'data-cpl="' + l + '"', 'old plan shows ' + l);
  const g = makeCtx({ noPlanlink: true, draft: { cc: 'RTA' } });
  const gh = g.planHTML();
  hasnt(gh, 'data-plmode', 'GUIDE plan: no buttons without PLANLINK');
  has(gh, 'data-pl="LFT"', 'GUIDE old plan shows all PLAN items');
}

/* 8) future complaint (cc entry, not legacy): Smart only, no buttons */
{
  const c = makeCtx({ P: 'cpFuture', draft: { cc: 'Future complaint', pmode: 'old' } });
  const h = c.cpPlanHTML();
  hasnt(h, 'data-plmode', 'future complaint has no Smart/Old buttons');
  has(h, 'data-cpl="Chest X-ray"', 'future complaint smart core shown');
  hasnt(h, 'data-cpl="Antibiotic"', 'future complaint stays Smart despite pmode old');
  has(h, 'data-plmore', 'future complaint still gets More');
}

/* 9) case saved before pmode existed: plan -> Old, empty -> Smart */
{
  const c = makeCtx({ draft: { plan: ['Rare thing'] } });
  delete c.draft.pmode;
  ok(c.plMode(c.plInfo()) === 'old', 'old case with plan opens Old');
  has(c.cpPlanHTML(), 'class="plmb on" data-plmode="old"', 'old case Old button on');
  const e = makeCtx(); delete e.draft.pmode;
  ok(e.plMode(e.plInfo()) === 'smart', 'old case without plan opens Smart');
}

/* 10) GUIDE-only complaint: core from general PLAN, More for the rest */
{
  const c = makeCtx({ draft: { cc: 'RTA' } });
  const h = c.planHTML();
  has(h, 'data-plmode="smart"', 'GUIDE-only Smart/Old buttons');
  for (const l of ['FBC', 'IV fluids', 'Admit']) has(h, 'data-pl="' + l + '"', 'GUIDE smart core ' + l);
  for (const l of ['LFT', 'Troponin', 'Antibiotics', 'Discharge'])
    hasnt(h, 'data-pl="' + l + '"', 'GUIDE smart hides ' + l);
  has(h, 'More (4)', 'GUIDE More count');
  c.plToggleOther();
  has(c.__plan, 'data-pl="LFT"', 'GUIDE More reveals LFT');
  has(c.__plan, 'data-oth="plan:Other"', 'GUIDE Other free entry visible');
  c.plSetMode('old');
  has(c.__plan, 'data-pl="Discharge"', 'GUIDE Old shows everything');
  hasnt(c.__plan, 'data-plmore', 'GUIDE Old has no More button');
}

/* 11) Other complaint: no buttons, as today */
{
  const c = makeCtx({ draft: { cc: 'Other' } });
  const h = c.planHTML();
  hasnt(h, 'data-plmode', 'Other complaint has no buttons');
  hasnt(h, 'data-plmore', 'Other complaint has no More button');
  has(h, 'data-oth="plan:Other"', 'Other complaint still gets Other free entry');
  has(h, 'data-pl="LFT"', 'Other complaint shows full PLAN');
}

/* 12) core order respected within group in Smart; Old keeps p order */
{
  const link = { v: 1, legacy: { cpT: 1 },
    cc: { cpT: { core: ['D-dimer', 'CXR'] } }, dx: {} };
  const c = makeCtx({ planlink: link });
  const h = c.cpPlanHTML();
  ok(h.indexOf('data-cpl="D-dimer"') > -1 &&
     h.indexOf('data-cpl="D-dimer"') < h.indexOf('data-cpl="Chest X-ray"'),
    'smart display follows declared core order, not p order');
  c.plSetMode('old');
  ok(c.__plan.indexOf('data-cpl="Chest X-ray"') < c.__plan.indexOf('data-cpl="D-dimer"'),
    'Old display keeps original p order');
  const g = makeCtx({ draft: { cc: 'RTA' }, planlink: { v: 1, legacy: { rt: 1 },
    cc: { rt: { core: ['Troponin', 'CBC'] } }, dx: {} } });
  const gh = g.planHTML();
  ok(gh.indexOf('data-pl="Troponin"') < gh.indexOf('data-pl="FBC"'),
    'GUIDE smart display follows declared core order within section');
}

/* 13) additions capped at 10 by priority; picked addition never capped */
{
  const pl = [{ g: 'Now', p: 1, l: 'Core item', dx: ['dx_big'] },
    { g: 'Tests', p: 2, l: 'Generic test', dx: ['dx_big', 'a', 'b', 'c'] }];
  for (let i = 1; i <= 10; i++)
    pl.push({ g: 'Treat', p: 2 + i, l: 'Treat ' + i,
      dx: i === 1 ? ['dx_big', 'a', 'b', 'c', 'd'] : ['dx_big'] });
  pl.push({ g: 'Tests', p: 13, l: 'Specific test', dx: ['dx_big'] });
  const cpg = [['Now', ['Core item']], ['Tests', ['Generic test', 'Specific test']],
    ['Treat', pl.filter(x => x.g === 'Treat').map(x => x.l)]];
  const link = { v: 1, legacy: { cpT: 1 }, cc: { cpT: { core: ['Core item'] } }, dx: {} };
  const opts = { pl, cpg, planlink: link, dx: [{ id: 'dx_big', name: 'Big dx' }],
    draft: { ddx: ['Big dx', '', ''] } };
  const c = makeCtx(opts); const h = c.cpPlanHTML();
  has(h, 'For</span> Big dx', 'core row badged for Big dx');
  for (let i = 1; i <= 10; i++) has(h, 'data-cpl="Treat ' + i + '"', 'capped-in Treat ' + i);
  hasnt(h, 'data-cpl="Generic test"', 'generic Tests addition capped to More');
  hasnt(h, 'data-cpl="Specific test"', '11th+ addition capped to More');
  has(h, 'More (2)', 'capped additions counted in More');
  ok(h.indexOf('data-cpl="Treat 2"') < h.indexOf('data-cpl="Treat 1"'),
    'specific addition ordered before generic one in same group');
  c.plToggleOther();
  has(c.__plan, 'data-cpl="Generic test"', 'capped addition reachable via More');
  const picked = makeCtx(Object.assign({}, opts,
    { draft: { ddx: ['Big dx', '', ''], plan: ['Generic test'], pcs: { 'Generic test': 'Tests' } } }));
  const ph = picked.cpPlanHTML();
  has(ph, 'data-cpl="Generic test"', 'picked addition shown despite cap');
  ok(ph.includes('Generic test') && ph.includes('For</span> Big dx'),
    'picked capped addition keeps its badge');
  has(ph, 'More (1)', 'only the unpicked capped addition stays in More');
}

/* 14) ccSide preferred over cc[P] for the chosen side; legacy unchanged */
{
  const link = { v: 1, legacy: { cpT: 1 },
    cc: { cpT: { core: ['CXR', 'Admit'] } },
    ccSide: { 'Side complaint': { core: ['CTPA', 'D-dimer'] } }, dx: {} };
  const c = makeCtx({ planlink: link, draft: { cc: 'Side complaint' } });
  ok(c.plInfo().core.join() === 'CTPA,D-dimer', 'ccSide core preferred for side');
  const h = c.cpPlanHTML();
  has(h, 'data-cpl="CTPA"', 'side core CTPA shown');
  ok(h.indexOf('data-cpl="CTPA"') < h.indexOf('data-cpl="D-dimer"'),
    'side core order respected');
  hasnt(h, 'data-cpl="Admit"', 'shared cc core not used for side');
  has(h, 'data-plmode="smart"', 'side keeps Smart/Old buttons (legacy by P)');
  const other = makeCtx({ planlink: link });
  ok(other.plInfo().core.join() === 'CXR,Admit', 'no ccSide entry falls back to cc[P]');
  /* side-only data (no cc entry) still works */
  const sideOnly = makeCtx({ draft: { cc: 'Side complaint' },
    planlink: { v: 1, legacy: { cpT: 1 }, ccSide: { 'Side complaint': { core: ['CXR'] } } } });
  has(sideOnly.cpPlanHTML(), 'data-cpl="Chest X-ray"', 'ccSide-only core works without cc');
}

/* 15) exact labels (3.11.8): a visible pt parent shows ALL its steps in
 * place, numbered and selectable — a package is a tree, not a heading
 * with hidden children. PLANLINK.dx hide still beats expansion per
 * child; an actually picked item always stays visible despite hide
 * (and cap, see 13). Old is the untouched full list, children included. */
{
  /* parent in core: heading plus all its steps in Smart (3.11.8 tree) */
  const link = { v: 1, legacy: { cpT: 1 },
    cc: { cpT: { core: ['Choice parent', 'CXR'] } }, dx: {} };
  const c = makeCtx({ planlink: link });
  const h = c.cpPlanHTML();
  has(h, 'Choice parent', 'core parent heading shown in Smart');
  has(h, 'data-cpl="Chest X-ray"', 'core sibling row shown in Smart');
  has(h, 'data-cpl="Child A"', 'core parent expands to Child A in Smart (3.11.8 tree)');
  has(h, 'data-cpl="Child B"', 'core parent expands to Child B in Smart (3.11.8 tree)');
  has(h, 'More (7)', 'expanded children no longer counted behind More');
  c.plSetMode('old');
  has(c.__plan, 'data-cpl="Child A"', 'Old shows Child A (unchanged full list)');
  has(c.__plan, 'data-cpl="Child B"', 'Old shows Child B (unchanged full list)');
  has(c.__plan, 'Choice parent', 'Old shows parent heading');
}
{
  /* child hidden by hide, parent is a diagnosis addition: child stays out,
   * even though it is also dx-derived and even if it sits in core */
  const link = { v: 1, legacy: { cpT: 1 },
    cc: { cpT: { core: ['CXR'] } },
    dx: { cpT_dx_pna: { add: ['Choice parent'], hide: ['Child A'] } } };
  const c = makeCtx({ planlink: link, draft: { ddx: ['Pneumonia', '', ''] } });
  const h = c.cpPlanHTML();
  has(h, 'Choice parent', 'dx-addition parent heading shown');
  hasnt(h, 'data-cpl="Child A"', 'hide child not shown despite parent dx addition');
  has(h, 'data-cpl="Child B"', 'visible sibling step shown in the tree; only the hidden child stays out (3.11.8)');
  has(h, 'data-cpl="Antibiotic"', 'other dx additions still shown');
  const inCore = makeCtx({ draft: { ddx: ['Pneumonia', '', ''] },
    planlink: { v: 1, legacy: { cpT: 1 },
      cc: { cpT: { core: ['CXR', 'Child A'] } },
      dx: { cpT_dx_pna: { add: ['Choice parent'], hide: ['Child A'] } } } });
  hasnt(inCore.cpPlanHTML(), 'data-cpl="Child A"',
    'hide beats core listing plus parent expansion');
  /* hide on the parent heading beats a visible child dragging it in */
  const headHidden = makeCtx({ draft: { ddx: ['Pneumonia', '', ''] },
    planlink: { v: 1, legacy: { cpT: 1 },
      cc: { cpT: { core: ['CXR'] } },
      dx: { cpT_dx_pna: { add: ['Child A'], hide: ['Choice parent'] } } } });
  const hh = headHidden.cpPlanHTML();
  has(hh, 'data-cpl="Child A"', 'exact dx-addition child shown');
  hasnt(hh, 'Choice parent', 'hidden parent heading not dragged in by child');
}
{
  /* actually picked child stays visible despite hide + parent addition */
  const link = { v: 1, legacy: { cpT: 1 },
    cc: { cpT: { core: ['CXR'] } },
    dx: { cpT_dx_pna: { add: ['Choice parent'], hide: ['Child A'] } } };
  const c = makeCtx({ planlink: link,
    draft: { ddx: ['Pneumonia', '', ''], plan: ['Child A'], pcs: { 'Child A': 'Treat' } } });
  const h = c.cpPlanHTML();
  has(h, 'data-cpl="Child A"', 'picked child shown despite hide');
  has(h, 'Choice parent', 'picked child keeps its parent heading');
  has(h, 'data-cpl="Child B"', 'picked child expands the tree; sibling step shown (3.11.8)');
}

/* 17) cap counts actionable additions only: a hid row and a pt parent
 * heading linked to the diagnosis must not eat slots of the 10. */
{
  const pl = [], labels = [];
  for (let i = 1; i <= 12; i++) { labels.push('Item ' + i);
    pl.push({ g: 'Treat', p: i, l: 'Item ' + i, dx: ['dx_pna'] }); }
  pl.push({ g: 'Treat', p: 0, l: 'Hidden item', hid: 1, dx: ['dx_pna'] });
  pl.push({ g: 'Treat', p: 13, l: 'Choice parent', pt: 'choice', id: 'par1', dx: ['dx_pna'] });
  const c = makeCtx({ pl, cpg: [['Treat', labels.concat(['Hidden item', 'Choice parent'])]],
    planlink: { v: 1, legacy: { cpT: 1 }, cc: { cpT: { core: ['Item 1'] } }, dx: {} },
    draft: { ddx: ['Pneumonia', '', ''] } });
  const h = c.cpPlanHTML();
  let shown = 0;
  for (let i = 2; i <= 12; i++) if (h.includes('data-cpl="Item ' + i + '"')) shown++;
  ok(shown === 10, 'hid/pt do not consume cap: 10 actionable additions shown, got ' + shown);
  hasnt(h, 'data-cpl="Hidden item"', 'hid row not shown');
  has(h, 'Choice parent', 'pt parent heading badged without consuming cap');
}

/* 16) real planlink.js, if the parallel build has landed */
{
  const f = path.join(root, 'planlink.js');
  if (fs.existsSync(f)) {
    const ctx = { window: {}, console }; ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
    const P = ctx.PLANLINK;
    ok(!!P && P.v === 1 && P.cc && P.legacy, 'real PLANLINK shape {v:1,legacy,cc}');
    const keys = Object.keys(P.cc || {});
    ok(keys.length > 0, 'real PLANLINK cc entries: ' + keys.length);
    ok(keys.every(k => Array.isArray(P.cc[k].core) &&
      P.cc[k].core.every(l => typeof l === 'string' && l)), 'real core label arrays');
    if (P.ccSide) ok(Object.values(P.ccSide).every(e => Array.isArray(e.core) &&
      e.core.every(l => typeof l === 'string' && l)), 'real ccSide core label arrays');
    /* GUIDE-only core labels must exist in the general PLAN */
    const pi = html.indexOf('var PLAN=[');
    const realPlan = vm.runInNewContext(html.slice(pi + 9, html.indexOf('\n];', pi) + 2));
    const flat = [].concat(...realPlan.map(s => s[1]));
    for (const k of ['rt', 'fg', 'fh', 'dt', 'as'])
      if (P.cc[k]) ok(P.cc[k].core.every(l => flat.includes(l)),
        'real GUIDE core ' + k + ' labels in PLAN');
    console.log('planlink-ui: real planlink.js present, cc=' + keys.length +
      ' legacy=' + Object.keys(P.legacy || {}).length +
      ' dx overrides=' + Object.keys(P.dx || {}).length);
  } else {
    console.log('planlink-ui: planlink.js not present yet — fake-data checks only');
  }
}

console.log('planlink-ui: ' + (checks - fails) + '/' + checks + ' passed');
process.exit(fails ? 1 : 0);
