/* Applies the navigation + draft + persistence coherence patch to index.html.
   Line-based edits anchored on unique markers; fails loudly if a marker is missing. */
const fs = require("fs");
const P = process.argv[2] || "index.html";
let lines = fs.readFileSync(P, "utf8").split("\n");
const applied = [];

function findIdx(marker, from) {
  const hits = [];
  for (let i = from || 0; i < lines.length; i++) if (lines[i].includes(marker)) hits.push(i);
  return hits;
}
function one(marker) {
  const h = findIdx(marker);
  if (h.length !== 1) throw new Error("marker must appear once (" + h.length + "): " + marker.slice(0, 70));
  return h[0];
}
function replaceBlock(marker, count, newLines, name) {
  const i = one(marker);
  lines.splice(i, count, ...newLines);
  applied.push(name || marker.slice(0, 50));
}
function subInLine(marker, oldSub, newSub, name) {
  const i = one(marker);
  if (!lines[i].includes(oldSub)) throw new Error("substring missing in line for " + marker.slice(0, 50));
  lines[i] = lines[i].split(oldSub).join(newSub);
  applied.push(name || marker.slice(0, 50));
}

/* ---------- 1. SAFE.saveDraft reports whether the draft was written ---------- */
replaceBlock('  function saveDraft(){', 9, [
'  function saveDraft(){',
'    try{',
'      if(tab!=="add")return true;',
'      var prev=getDraft(),nowOk=meaningful(draft);',
'      if(prev&&prev.draft&&meaningful(prev.draft)&&(!nowOk||(prev.draft.id||null)!==(draft.id||null)))histPush(prev);',
'      if(!nowOk){try{localStorage.removeItem(DK)}catch(e){};draftWrote=true;return true}',
'      localStorage.setItem(DK,JSON.stringify({t:(window._draftT||Date.now()),draft:draft}));',
'      draftWrote=true;return true;',
'    }catch(e){draftWrote=false;return false}',
'  }'
], "saveDraft returns ok");

/* declare draftWrote inside the SAFE closure */
subInLine('  var dbp=null,timer=null,lastStr="",DK="wardlog.draft",TK="wardlog.trash";',
  'var dbp=null,timer=null,lastStr="",DK="wardlog.draft",TK="wardlog.trash";',
  'var dbp=null,timer=null,lastStr="",DK="wardlog.draft",TK="wardlog.trash",draftWrote=true;',
  "SAFE draftWrote flag");

/* ---------- 2. boot: restore the draft into the form, show the one notice ---------- */
replaceBlock('function bootSafety(){', 16, [
'function bootSafety(){',
'  var sd=SAFE.getDraft();',
'  if(sd&&sd.draft&&!draftEmpty(sd.draft)&&!SAFE.meaningful(draft)){',
'    draft=Object.assign(blank(),sd.draft);try{plAlias(draft)}catch(x){}',
'    window._draftT=sd.t||Date.now();',
'  }',
'  draftNotice();',
'  var haveDraft=false;try{haveDraft=SAFE.meaningful(draft)||SAFE.hist().filter(function(x){return x&&x.draft&&!draftEmpty(x.draft)}).length>0}catch(x){}',
'  if(!haveDraft&&cases.length===0){',
'    SAFE.list().then(function(a){',
'      var s=a.filter(function(x){return x.n>0})[0];',
'      if(s)showNotice(\'<b>Your cases list is empty, but a safety copy exists</b><div class="small muted">\'+s.n+\' case\'+(s.n===1?"":"s")+\' saved on \'+esc(fmtWhen(s.t))+\'. Restore it?</div><div class="row" style="margin-top:8px"><button class="btn mini" data-sact="snaprestore" data-t="\'+s.t+\'">Restore safety copy</button><button class="btn s mini" data-sact="hide">Not now</button></div>\');',
'    });',
'  }',
'}'
], "bootSafety");

/* ---------- 3. setTab: park before leaving, remember scroll, one notice ---------- */
replaceBlock('function setTab(t){var _prevTab=tab;', 15, [
'var tabScroll={};',
'function setTab(t,opt){',
'  opt=opt||{};',
'  var prev=tab;',
'  if(prev==="add"&&t!=="add"){try{SAFE.saveDraft()}catch(x){}}',
'  if(prev!==t)tabScroll[prev]=(window.pageYOffset||0);',
'  tab=t;',
'  if(t!=="lib"){try{var _lv=document.getElementById("unlive");if(_lv)_lv.textContent=""}catch(x){}}',
'  ["today","add","cases","log","lib","bk"].forEach(function(n){$("#v-"+n).classList.toggle("hide",n!==t)});',
'  document.querySelectorAll("nav button").forEach(function(b){var on=b.dataset.tab===t;b.classList.toggle("on",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});',
'  $("#actionbar").classList.toggle("hide",t!=="add");',
'  if(t==="today")renderToday();',
'  if(t==="add"){syncDraftRD();renderAdd()}',
'  if(t==="cases")renderCases();',
'  if(t==="log")renderLog();',
'  if(t==="lib"){if(true){lib.id=null;if(un.view==="topic"||un.view==="mine"||un.view==="mineEdit"){un.view="home";un.id=null}un.q="";un.more=60}renderLib();}',
'  if(t==="bk")renderBk();',
'  var y=(opt.y!==undefined)?opt.y:((opt.keepY&&tabScroll[t]!==undefined)?tabScroll[t]:0);',
'  try{window.scrollTo(0,y)}catch(x){}',
'  if(opt.keepY&&y)setTimeout(function(){try{window.scrollTo(0,y)}catch(x){}},60);',
'  draftNotice();',
'}'
], "setTab");

/* ---------- 4. New in the tab bar: no dialog, park first ---------- */
replaceBlock('  if(el.dataset.tab){ if(el.dataset.tab==="add"){', 7, [
'  if(el.dataset.tab){',
'    if(el.dataset.tab==="add"&&tab==="add"){',
'      if(SAFE.meaningful(draft)){SAFE.histPush({t:draftT(),draft:draft});draft=blank();ccq="";openGroup="";step=1;window._draftT=Date.now();setTab("add")}',
'      else setTab("add");',
'      return}',
'    setTab(el.dataset.tab);return }'
], "New tab button");

/* ---------- 5. Cancel leaves everything unchanged and returns to the case ---------- */
replaceBlock('  else if(act==="cancel"){SAFE.clearDraft();draft=blank();ccq="";openGroup="";setTab("cases")}',
  1,
  ['  else if(act==="cancel")cancelEdit()'],
  "Cancel action");

/* ---------- 6. Save: honest failure with an export, return to the case ---------- */
replaceBlock('  var _ok=persist(); updateCount();', 13, [
'  var _ok=persist(); updateCount();',
'  if(!_ok){',
'    try{if(wasEdit){var _j=cases.findIndex(function(c){return c.id===d.id});if(_j>-1)cases[_j]=Object.assign({},draft,{id:d.id,created:(cases[_j]||{}).created,updated:(cases[_j]||{}).updated});}else{var _k=cases.findIndex(function(c){return c.id===_newId});if(_k>-1)cases.splice(_k,1)}}catch(x){}',
'    var _dk=false;try{_dk=SAFE.saveDraft()}catch(x){}',
'    toast("Could not save");',
'    showNotice(\'<b>Not saved</b><div class="small muted">This device could not store the case because its storage is full. Your case is still in the form and your saved list is unchanged.\'+(_dk?\' The text is kept as a draft.\':\' The draft could not be stored either, so keep this page open.\')+\' Free some space and press Save again, or export the case now.</div><div class="row" style="margin-top:8px"><button class="btn mini" data-notebtn="export">Export this case</button><button class="btn s mini" data-notebtn="hide">Hide</button></div>\');',
'    return;',
'  }',
'  SAFE.clearDraft(); window._draftT=null;',
'  draft=blank(); ccq=""; openGroup=""; step=1;',
'  toast(wasEdit?"Changes saved":"Saved");',
'  setTab("cases");',
'  if(wasEdit){var _sv=cases.find(function(c){return c.id===d.id});if(_sv)caseView(_sv.id)}else savedCard(_newId);',
'  draftNotice();',
'}'
], "saveCase");

/* ---------- 7. Back from a monograph: return to the origin, never through the tab bar ---------- */
replaceBlock('            if(_bt==="add"){', 6, [
'            var _bt2=_bt;',
'            try{if(typeof setTab==="function")setTab(_bt2,{y:bk.y||0,keepY:true})}catch(x){}'
], "monograph back routing");

/* ---------- 8. Back to case from the library keeps the form position ---------- */
subInLine('if(t.dataset.libback!==undefined){', 'if(f==="add")setTab("add");',
  'if(f==="add")setTab("add",{keepY:true});', "library back to case");

/* ---------- 9. Start a new case from Today / the list parks the open draft ---------- */
replaceBlock('  else if(a==="newcase"){draft=blank();ccq="";openGroup="";step=1;setTab("add")}',
  1,
  ['  else if(a==="newcase"){newCaseStart()}'],
  "newcase action");

/* ---------- 10. app lock: hash the PIN, wipe only this app ---------- */
subInLine('function lkOn(){return !!(LK&&LK.on&&LK.pin)}',
  'function lkOn(){return !!(LK&&LK.on&&LK.pin)}',
  'function lkOn(){return !!(LK&&LK.on&&(LK.h||LK.pin))}', "lkOn");

replaceBlock('function lkSave(){try{localStorage.setItem("wardlog.lock",JSON.stringify(LK))}catch(e){}}', 1, [
'function lkSave(){try{localStorage.setItem("wardlog.lock",JSON.stringify(LK))}catch(e){}}',
'function lkHash(v){',
'  var s="yl-lock:"+String(v||"");',
'  try{',
'    if(window.crypto&&crypto.subtle&&crypto.subtle.digest&&window.TextEncoder){',
'      return crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)).then(function(h){',
'        var a=new Uint8Array(h),o="";for(var i=0;i<a.length;i++)o+=(a[i]<16?"0":"")+a[i].toString(16);',
'        return "s"+o;',
'      });',
'    }',
'  }catch(e){}',
'  var h1=5381,h2=52711,i;',
'  for(i=0;i<s.length;i++){h1=((h1*33)^s.charCodeAt(i))>>>0;h2=((h2*31)+s.charCodeAt(i)*7)>>>0}',
'  return Promise.resolve("w"+h1.toString(16)+"-"+h2.toString(16)+"-"+s.length.toString(16));',
'}',
'function lkSame(a,b){',
'  if(!a||!b||a.length!==b.length)return false;',
'  var d=0;for(var i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);',
'  return d===0;',
'}',
'function lkSetPin(v){return lkHash(v).then(function(h){LK={on:true,h:h,v:1};lkSave();return h})}',
'function lkMigrate(){if(LK&&LK.on&&LK.pin&&!LK.h)lkSetPin(String(LK.pin)).catch(function(){})}',
'function lkWipe(){',
'  var ks=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&(k.indexOf("wardlog.")===0||k==="yl.inst"))ks.push(k)}}catch(e){}',
'  ks.forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});',
'  var go=function(){location.reload()};',
'  try{var r=indexedDB.deleteDatabase("wardlog-safe");r.onsuccess=go;r.onerror=go;r.onblocked=go;setTimeout(go,1500)}catch(e){go()}',
'}'
], "lock helpers");

replaceBlock('function lkTry(){', 6, [
'function lkTry(){',
'  var i=document.getElementById("lkin"),e=document.getElementById("lkerr");',
'  if(!i)return;',
'  function good(){var d=document.getElementById("lkshade");if(d)d.classList.add("hide");lkInert(false);document.body.classList.remove("lkon");document.body.style.overflow="";if(e)e.textContent="";lkResetIdle()}',
'  function bad(){if(e)e.textContent="That PIN is not right.";i.value="";i.focus()}',
'  var v=i.value;',
'  if(LK&&LK.h){lkHash(v).then(function(h){if(lkSame(h,LK.h))good();else bad()});return}',
'  if(LK&&LK.pin){if(String(v)===String(LK.pin)){good();lkSetPin(v)}else bad();return}',
'  bad();',
'}'
], "lkTry");

subInLine('document.getElementById("lkforgot").addEventListener',
  'appChoice("Forgot PIN?","The only way back in is wiping the app, which deletes all cases.",["Wipe and start over","Cancel"],function(i){if(i===0){try{localStorage.clear()}catch(e){}location.reload()}})',
  'appChoice("Forgot PIN?","The only way back in is wiping the app: every case on this phone is deleted, including the safety copies. Nothing else on this site is touched. This cannot be undone.",["Wipe and start over","Cancel"],function(i){if(i===0)lkWipe()})',
  "forgot PIN wording");

subInLine('If you forget the PIN, the only way back in is wiping the app, which deletes all cases. Keep a backup.',
  'which deletes all cases. Keep a backup.', 'which deletes all cases and the safety copies. Keep a backup.',
  "lock card wording");

replaceBlock('  if(a==="lkset"){var p=document.getElementById("lkpin")', 3, [
'  if(a==="lkset"){var p=document.getElementById("lkpin"),v=p?String(p.value).replace(/\\D/g,""):"";',
'    if(v.length<4){var pe=document.getElementById("lkperr");if(pe)pe.textContent="Use 4 to 8 digits";else toast("Use 4 to 8 digits");return}',
'    lkSetPin(v).then(function(){toast("Lock is on");renderBk();lkResetIdle()})}'
], "set PIN");

replaceBlock('  else if(a==="lkchg"){var o=document.getElementById("lkold")', 6, [
'  else if(a==="lkchg"){var o=document.getElementById("lkold"),n=document.getElementById("lknew");',
'    function lkChk(match){',
'      if(!match){toast("Wrong PIN");return}',
'      var nv=n?String(n.value).replace(/\\D/g,""):"";',
'      if(!nv){LK=null;try{localStorage.removeItem("wardlog.lock")}catch(e){}toast("Lock is off");renderBk();clearTimeout(lkT);return}',
'      if(nv.length<4){toast("Use 4 to 8 digits");return}',
'      lkSetPin(nv).then(function(){toast("PIN changed");renderBk()});',
'    }',
'    var ov=o?String(o.value):"";',
'    if(LK&&LK.h)lkHash(ov).then(function(h){lkChk(lkSame(h,LK.h))});',
'    else lkChk(!!(LK&&LK.pin&&ov===String(LK.pin)))}'
], "change PIN");

subInLine('if(lkOn())lkShade();else lkResetIdle();', 'if(lkOn())lkShade();else lkResetIdle();',
  'lkMigrate();if(lkOn())lkShade();else lkResetIdle();', "lock boot");

/* ---------- 11. the draft module ---------- */
replaceBlock('function markBackup(){meta.lastBackup=Date.now();writeJSON(META,meta)}', 1, [
'function markBackup(){meta.lastBackup=Date.now();writeJSON(META,meta)}',
'',
'/* ---------- one draft, one word, one notice ---------- */',
'function draftT(){return window._draftT||Date.now()}',
'function draftParked(){',
'  var tray=SAFE.hist().filter(function(x){return x&&x.draft&&!draftEmpty(x.draft)});',
'  var live=false;try{live=SAFE.meaningful(draft)}catch(e){live=false}',
'  if(tab==="add"){',
'    if(live)return null;',
'    return tray.length?{t:tray[0].t,live:false}:null;',
'  }',
'  if(live)return {t:draftT(),live:true};',
'  return tray.length?{t:tray[0].t,live:false}:null;',
'}',
'function draftNotice(){',
'  var el=document.getElementById("draftnote"),p=draftParked();',
'  if(!p){if(el)el.remove();return}',
'  if(!el){',
'    el=document.createElement("div");el.id="draftnote";el.className="card";',
'    el.style.cssText="margin:8px 12px;border:2px solid #0F766E";',
'    var w=document.getElementById("warn");',
'    if(w&&w.parentNode)w.parentNode.insertBefore(el,w.nextSibling);else document.body.insertBefore(el,document.body.firstChild);',
'  }',
'  el.innerHTML=\'<div class="row" style="align-items:center;justify-content:space-between;gap:10px"><div><b>Draft</b><div class="small muted">\'+(p.live?"Not saved. Started ":"Kept. Last edited ")+esc(fmtWhen(p.t))+\'</div></div><div class="row" style="gap:8px"><button class="btn mini" data-notebtn="opendraft">Open</button><button class="btn s mini" data-notebtn="dropdraft">Discard</button></div></div>\';',
'}',
'function draftOpen(){',
'  var tray=SAFE.hist().filter(function(x){return x&&x.draft&&!draftEmpty(x.draft)});',
'  if(!SAFE.meaningful(draft)&&tray.length){',
'    var rec=tray[0];draft=Object.assign(blank(),rec.draft);try{plAlias(draft)}catch(x){}',
'    window._draftT=rec.t;SAFE.histDrop(0);SAFE.saveDraft();',
'  }',
'  setTab("add");',
'}',
'function draftDrop(){',
'  var p=draftParked();',
'  appChoice("Discard this draft?","The text in it is deleted. Cases you already saved are not affected.",["Discard","Cancel"],function(i){',
'    if(i!==0)return;',
'    if(p&&p.live){SAFE.clearDraft();draft=blank();ccq="";openGroup="";step=1;window._draftT=null;if(tab==="add")renderAdd()}',
'    else SAFE.histDrop(0);',
'    draftNotice();',
'  });',
'}',
'function newCaseStart(){',
'  if(SAFE.meaningful(draft)){SAFE.histPush({t:draftT(),draft:draft});draft=blank();ccq="";openGroup="";step=1}',
'  window._draftT=Date.now();',
'  setTab("add");',
'  draftNotice();',
'}',
'function cancelEdit(){',
'  var id=draft.id;',
'  SAFE.clearDraft();draft=blank();ccq="";openGroup="";step=1;window._draftT=null;',
'  hideNotice();',
'  setTab("cases");',
'  if(id){var c=cases.find(function(x){return x.id===id});if(c)caseView(id)}',
'  draftNotice();',
'}',
'function exportOpenCase(){',
'  var t="";try{t=noteText(draft)}catch(e){}',
'  if(!t){toast("Nothing to export");return}',
'  download("yourlog-case-"+stamp()+".txt",t,"text/plain;charset=utf-8");',
'  toast("Case text downloaded");',
'}',
'document.addEventListener("click",function(e){',
'  var b=e.target.closest&&e.target.closest("[data-notebtn]");if(!b)return;',
'  var a=b.dataset.notebtn;',
'  if(a==="opendraft")draftOpen();',
'  else if(a==="dropdraft")draftDrop();',
'  else if(a==="export")exportOpenCase();',
'  else if(a==="hide")hideNotice();',
'});',
'window.addEventListener("storage",function(e){',
'  if(!e.key)return;',
'  if(e.key===KEY){',
'    var nc=readJSON(KEY,[]);',
'    if(Array.isArray(nc)){cases=nc;try{updateCount()}catch(x){};try{if(tab==="cases")renderCases();if(tab==="today")renderToday()}catch(x){}}',
'  }else if(e.key===META){var m=readJSON(META,{});if(m&&typeof m==="object")meta=m}',
'  else if(e.key==="wardlog.draft"||e.key==="wardlog.draftHist"){draftNotice()}',
'});'
], "draft module");

/* ---------- 12. version ---------- */
{const i=one('var APPV=\"');const ln=lines[i];const a=ln.indexOf('var APPV=\"');const b=ln.indexOf('\"',a+10);lines[i]=ln.slice(0,a)+'var APPV=\"2.16.135\"'+ln.slice(b+1);applied.push('APPV');}

fs.writeFileSync(P, lines.join("\n"));
console.log("applied " + applied.length + " edits:\n - " + applied.join("\n - "));
