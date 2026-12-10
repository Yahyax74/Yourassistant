/* Structural Arabic i18n completeness: every known UI heading/button/
   settings explanation must translate; medical content must not.
   Includes a real applyI18n run over a fake DOM tree. */
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
let checks = 0, fails = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

/* ---- load the i18n layer exactly as shipped ---- */
const i18nSrc = fs.readFileSync(__dirname + '/../i18n.js', 'utf8');
ok(/i18n\.js\?v=/.test(html), 'index loads version-stamped i18n.js');
ok(i18nSrc.includes('var UIAR={') && i18nSrc.includes('function uiTr'), 'i18n module present');
const store = { 'wardlog.lang': 'ar' };

/* ---- minimal DOM ---- */
class El {
  constructor(tag, cls, text) {
    this.tagName = tag.toUpperCase(); this.className = cls || '';
    this.children = []; this.parentElement = null; this.attrs = {};
    this.placeholder = '';
    if (text != null) this.appendText(text);
  }
  appendText(t) { const n = { nodeType: 3, nodeValue: t, parentElement: this }; this.children.push(n); return n; }
  append(el) { el.parentElement = this; this.children.push(el); return el; }
  getAttribute(a) { return a in this.attrs ? this.attrs[a] : null; }
  setAttribute(a, v) { this.attrs[a] = v; }
  closest(sel) {
    let e = this;
    const parts = sel.split(',').map(s => s.trim());
    while (e) {
      for (const p of parts) {
        if (p[0] === '.' && (e.className || '').split(/\s+/).includes(p.slice(1))) return e;
        if (p[0] === '#' && e.id === p.slice(1)) return e;
      }
      e = e.parentElement;
    }
    return null;
  }
  text() { return this.children.map(c => c.nodeType === 3 ? c.nodeValue : c.text()).join(''); }
}
function walkEls(root, out) {
  out = out || [];
  for (const c of root.children) if (c.nodeType !== 3) { out.push(c); walkEls(c, out); }
  return out;
}
const body = new El('body');
const settings = body.append(new El('section', '', null));
['Logbook framework', 'Case form', 'App lock', 'Theme and text', 'Backup',
 'Automatic safety copies', 'Recently deleted', 'Drafts', 'Delete all cases',
 'Version', 'Interface language', 'Only the structure of your logbooks: their names and requirements. No cases, dates or places. This is not a backup.',
 'Coach: six steps. Full form: everything on one page.',
 'Hides the screen when you leave the app. It does not encrypt your notes.',
 'Theme', 'Light', 'Dark', 'Match phone', 'Text size', 'Normal', 'Large',
 'Export framework', 'Import framework', 'Turn on lock', 'Forgot PIN?']
  .forEach(t => settings.append(new El('h2', '', t)));
const stepbar = body.append(new El('div', 'stepbar'));
stepbar.append(new El('b', '', 'Step 3 of 6: History'));
stepbar.append(new El('button', 'btn', 'Next: Exam'));
stepbar.append(new El('button', 'btn s mini', 'Save now'));
stepbar.append(new El('button', 'btn', 'Open'));           // verb -> فتح
const stat = body.append(new El('div', 'stat'));
stat.append(new El('span', '', 'Open'));                    // status -> مفتوحة
stat.append(new El('span', '', 'Closed'));
['Today', 'New', 'Cases', 'Log', 'Library', 'Settings', 'Due now', 'Open cases',
 'Reading list', 'By chief complaint', 'My role', 'By setting', 'Supervision',
 'Starred', 'Specialties', 'Recent topics', 'Whole library', 'Suggested from your entries (3)',
 'Do not miss', 'More questions (14)', 'Use these 3 as my list', 'Ask next: Sweating',
 'Supports: Sweating, To left arm', '3 copies', '2 deleted', '1 draft',
 'Backed up 5 days ago', "What's new in 3.8.1"]
  .forEach(t => body.append(new El('div', '', t)));
/* medical content that must stay English */
const chip = body.append(new El('button', 'chip', 'Sweating'));
const sum = body.append(new El('div', 'sumtext', 'History'));
const ddx = body.append(new El('div', 'ddxrow', 'Heart attack / ACS'));
const lib = body.append(new El('div', 'libbody', 'Chest pain'));
const inp = body.append(new El('input')); inp.placeholder = 'Search code or complaint';
const aria = body.append(new El('button', 'btn', '!')); aria.setAttribute('aria-label', 'Replay the tour');
aria.setAttribute('title', 'Replay the tour');

const brandEl = { innerHTML: 'Your<span class="lg">Log</span>', textContent: 'YourLog', className: '', attrs: {},
  getAttribute(a) { return a in this.attrs ? this.attrs[a] : null; },
  setAttribute(a, v) { this.attrs[a] = v; } };
const documentStub = {
  body, title: 'YourLog',
  getElementById: id => (id === 'brandname' ? brandEl : null),
  documentElement: { attrs:{}, setAttribute(k,v){this.attrs[k]=v}, getAttribute(k){return k in this.attrs?this.attrs[k]:null} },
  addEventListener() {},
  createTreeWalker(root) {
    const texts = [];
    (function rec(e) { for (const c of e.children) { if (c.nodeType === 3) texts.push(c); else rec(c); } })(root);
    let i = 0;
    return { nextNode: () => texts[i++] || null };
  },
  querySelectorAll(sel) {
    const els = walkEls(body);
    if (sel.includes('placeholder')) return els.filter(e => e.placeholder);
    if (sel.includes('aria-label')) return els.filter(e => e.getAttribute('aria-label') || e.getAttribute('title'));
    return [];
  },
};
const ctx = {
  console, localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = v; },
  },
  document: documentStub, MutationObserver: undefined,
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(i18nSrc + ';this.__x={UIAR,uiTr,applyI18n,setLang,uiLang};', ctx);
const X = ctx.__x;

/* ---- inventory: known structural strings, all screens ---- */
const INVENTORY = [
  // tabs / steps / navigation
  'Today','New','Cases','Log','Library','Settings','Patient','Complaint','History','Exam',
  'Review','Final','Final summary','Calcs','Calculators','Tasks & Notes','Summary','Full form',
  'Switch to Coach','Coach','Save now','Save case','Save changes','Cancel','Back','Next',
  'Step 3 of 6: History','Step 1 of 6: Patient','Step 6 of 6: Final summary','Next: Exam',
  'Next: Final','Go to step 4: Exam','Jump to a section','Back to top','Loading...',
  'Who is the patient? Use a bed number or your own code only.',
  'Ask what the prompts suggest. Tap present, absent or skip.',
  // settings: every section + explanations
  'Appearance and language','Theme, text size and interface language','How a case is entered',
  'Your data','Backup, restore, handover and safety copies','Security','App lock on this phone',
  'About','Version and updates','Delete everything on this phone','Interface language','Smart entry','Full','Tasks',
  'Danger zone','Backup','Logbook framework','Case form','App lock','Theme and text','Theme',
  'Light','Dark','Match phone','Text size','Normal','Large','Version',"What's new",'Update now',
  'Your cases are kept.','Automatic safety copies','Recently deleted','Drafts','Delete all cases',
  'No backup file yet','Backed up today','Backed up yesterday','Backed up 5 days ago','Stale',
  'A backup holds your cases. To share only the logbook structure, use Logbook framework below.',
  'What a backup holds','Paste the handover link','Preview case','Scan QR',
  'Made as you work. Not a backup file.','How many are kept','Ask the browser to keep my data',
  'Delete all safety copies','Rolling copies kept on this phone','Last 50 cases, kept for 30 days',
  'Empty Recently deleted','Cases you started and did not save.','Delete all drafts',
  'Started and not saved','Coach: six steps. Full form: everything on one page.',
  'Every case on this phone moves to Recently deleted, where it stays for 30 days or until you empty it. The automatic safety copies are deleted now.',
  'Tap again to delete all','Export framework','Share framework','Share as link','Import framework',
  'Copy link','Share...','Export a backup','Share backup','Restore from a file','Receive a handover',
  'Download backup file (.json)','Copy backup as text','Download as spreadsheet (.csv)',
  'Print logbook / save as PDF','Download as text (.md)',
  'Hides the screen when you leave the app. It does not encrypt your notes.','PIN',
  '4 to 8 digits. You are asked for it when you come back to the app.','Turn on lock',
  'Lock is on. It does not encrypt your notes.','Current PIN',
  'New PIN, or leave empty to turn the lock off','Save','Unlock','Forgot PIN?','YourLog is locked',
  'Enter PIN.','3 copies','2 deleted','1 draft','Read all','Got it',
  // today / cases / log
  'Due now','Coming up (7 days)','Waiting on results','Open cases','open cases','due today','to read',
  'No open cases. Cases you mark Open appear here so nothing is forgotten.','Reading list','Read',
  'Back up your cases','Open Backup','Scan a handover QR','Not now','Nothing urgent today',
  'Welcome. Log your first case','No backup yet. Tap to save one.','Outcomes (closed cases)',
  'No cases yet.','Start a new case','Sort','All cases','Not counted anywhere','Supervision',
  'Cases with no role picked count as Not set.','No cases match this search.','Newest first',
  'Oldest first','Open first','Complaint A to Z','Your log fills up as you add cases.','Total',
  'Open','Closed','By chief complaint','My role','By setting','Final = 1st pick',
  '2nd or 3rd pick','Not on my list','Differential vs final (4 cases)','To read','To read later',
  'Nothing left to read.',
  // case form / DDx chrome / plan
  'Chief complaint','Selected','Change complaint','Frequent','Groups','No match. Use Other.',
  'Bed / code','Date','Tags','Age','Sex','Age unit','Setting (where you saw the patient)',
  'Working diagnosis (if known yet)','Final diagnosis (after closing)','My part','Edit my part',
  'Status','Family history','Previous labs','Previous imaging','Duration','Duration of the complaint',
  'Pick a complaint in step 2.','Suggested from your entries','Suggested from your entries (3)',
  'Do not miss','Diagnoses appear as you tap findings.','More questions (14)',
  'Use this as my list','Use these 3 as my list','Ask next: Sweating','Supports: Sweating',
  'Against: Fever','Read about your picks','Rest negative','Suggest findings','Confirm selected',
  'Select all','Select none','Clear','Diagnosis','Plan','Tasks','Follow-up','Notes',
  'Differential diagnosis','Red flags','What did I learn from this case?','My list','up to 3',
  'Tap R beside an order to wait for its result. It moves to Follow-up until the result is in.',
  'Add a score from a calculator','Delete this case','All calculators','General tools',
  'No calculators linked to this complaint.','Pinned','How it works','Sources','Add to Plan',
  'Copy result','For this diagnosis','No prescription for this condition.','Check dose',
  // library chrome
  'Starred','Specialties','Clear recent','Jump to letter','Show all','Sections','you are here',
  'This topic has one section.','CONTINUE READING','Resume','Favourites','Recent','Recent topics',
  'My topics','All topics','At a glance','Full text','Prescription','Try again','Searching...',
  'Download the library','Start download','The library is empty for now','No topic found',
  'Whole library','Related topics in Library','Clear search','Type a word to search.',
  'Import data file','Choose a file','Not enough free space','Checking free space...',
  // logbook / handover
  'Logbook','Logbooks','Timeline','Archived','New logbook','Create a logbook','Add requirement',
  'Edit requirement','Sub-requirements','Add a sub-requirement','No case counted here yet.',
  'Add a case','Not counted','Move up','Move down','Delete this requirement','How many',
  'Minimum supervision level','Any level','Add these lines','Add selected','Requirement','Target',
  'Hand over this logbook','Choose what to share','Create link','Check before sharing',
  'Too large for a QR code. Send the link.','Read-only view. Nothing is saved on this phone.',
  'Hand over this case','Cannot create the link yet','Case from a colleague','Preview',
  'Handover note','Add to my cases','Copy summary only','Full summary','Case saved',
  // alerts / confirms / toasts
  'Undo','Copied','Copy failed','Saved','Done','Backup downloaded','Case restored','Draft discarded',
  'Drafts deleted','Link damaged or incomplete','Lock is on','Lock is off','Logbook deleted',
  'Marked as read','No safety copy to restore','Not a valid backup file','Nothing to export',
  'PIN changed','Recently deleted emptied','Result saved','Safety copies deleted',
  'Select at least one case','Spreadsheet saved','Task deleted.','Type a title first','Wrong PIN',
  'Delete this case?','Discard this draft?','Already here','Keep both','Replace existing','Skip',
  'Close this case?','Reopen this case?','Case closed','Case reopened','Final summary copied',
  'Pick a chief complaint or enter a diagnosis','Your saved cases could not be read',
  'Delete the damaged list','Restore a safety copy',
  // placeholders / aria
  'Search code or complaint','Paste the handover link','Plan and follow-up...',
  'Search conditions and drugs','Type the complaint','Replay the tour','Case summary',
  'Find a finding','Mark done','Remove saved view','Search UptoNow','Full screen table',
];
const AR = /[\u0600-\u06FF]/;
for (const s of INVENTORY) {
  const tr = X.uiTr(s);
  ok(tr && tr !== s && AR.test(tr), 'structural translates: ' + s + ' -> ' + tr);
}
/* the exact strings the browser test caught */
for (const s of ['Logbook framework','Case form','App lock','Theme and text',
                 'Step 3 of 6: History','Next: Exam','Save now'])
  ok(AR.test(X.uiTr(s) || ''), 'browser-caught string fixed: ' + s);

/* ---- medical content must NOT translate ---- */
for (const med of ['Chest pain','Sweating','Short of breath','Heart attack / ACS','Fever',
                   'Gout','Stroke','TIA','Floaters','Flashes','Knee pain','SOB','DDx',
                   'Rxology','UptoNow','English','CBC','CRP'])
  ok(X.uiTr(med) === null && !(med in X.UIAR), 'medical untouched: ' + med);

/* ---- real DOM run ---- */
X.applyI18n();
const allText = body.text();
for (const en of ['Logbook framework','Case form','App lock','Theme and text',
                  'Step 3 of 6: History','Next: Exam','Save now','Due now','Open cases'])
  ok(!allText.includes(en), 'DOM no longer shows: ' + en);
for (const ar of ['إطار السجل','نموذج الحالة','قفل التطبيق','المظهر والنص',
                  'الخطوة 3 من 6: التاريخ المرضي','التالي: الفحص','احفظ الآن','فتح','مفتوحة','مغلقة'])
  ok(allText.includes(ar), 'DOM shows Arabic: ' + ar);
ok(chip.text() === 'Sweating', 'chip (question) untouched');
ok(sum.text() === 'History', 'summary untouched');
ok(ddx.text() === 'Heart attack / ACS', 'DDx untouched');
ok(lib.text() === 'Chest pain', 'library body untouched');
ok(AR.test(inp.placeholder), 'placeholder translated: ' + inp.placeholder);
ok(AR.test(aria.getAttribute('aria-label')), 'aria-label translated');
ok(AR.test(aria.getAttribute('title')), 'title translated');
/* app name: سجلك in Arabic, YourLog in English */
ok(X.uiTr('YourLog') === 'سجلك', 'app name translates to سجلك');
ok(brandEl.textContent === 'سجلك' && !brandEl.textContent.includes('ّ') && !brandEl.textContent.includes(' '), 'header brand Arabic one joined word سجلك no shadda/space: ' + brandEl.textContent);
ok(documentStub.title === 'سجلك', 'tab title Arabic');
X.setLang('en');
ok(brandEl.innerHTML.includes('Your') && brandEl.innerHTML.includes('Log'), 'header brand back to YourLog');
ok(documentStub.title === 'YourLog', 'tab title back to YourLog');
X.setLang('ar');

/* language switch back re-renders (no stuck Arabic chrome) */
ok(i18nSrc.includes('window.I18NAPP') && !/\bbkSec\(/.test(i18nSrc),
   'setLang re-renders via I18NAPP bridge, no bare app-private calls');

console.log(checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
