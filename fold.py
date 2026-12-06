p='/tmp/yl/index.html'
s=open(p).read()

# --- CSS: count chip in a folded summary, and the two-step clear button
a="'#v-bk .btnrow{display:flex;flex-direction:column;gap:8px;margin-top:10px}'+"
b=("'#v-bk .btnrow{display:flex;flex-direction:column;gap:8px;margin-top:10px}'+"
   "'#v-bk details.card>summary{display:flex;align-items:center;gap:8px;min-height:44px}'+"
   "'#v-bk details.card>summary h2{margin:0;flex:1;min-width:0}'+"
   "'#v-bk .cnt{font-size:12px;font-weight:700;color:var(--muted,#6B7280);background:var(--chip,#F1F3F4);border-radius:999px;padding:2px 8px;margin-right:6px}'+"
   "'#v-bk .clearwrap{margin-top:10px}'+")
assert s.count(a)==1, "css anchor"
s=s.replace(a,b)

# --- helper that builds a folding Settings card, remembering its state
a2='function bkHelp(sum,body){'
b2='''function foldState(){try{var o=JSON.parse(localStorage.getItem("wardlog.setFold")||"{}");return (o&&typeof o==="object")?o:{}}catch(e){return {}}}
function setFoldState(k,v){try{var o=foldState();o[k]=v;localStorage.setItem("wardlog.setFold",JSON.stringify(o))}catch(e){}}
function setFold(k,title,count,body){
  var o=foldState(),open=!!o[k];
  return '<details class="card" data-fold="'+k+'"'+(open?" open":"")+'><summary><h2>'+esc(title)+'</h2>'+
    '<span class="cnt" id="cnt-'+k+'">'+esc(count==null?"":count)+'</span></summary>'+body+'</details>';
}
function bkHelp(sum,body){'''
assert s.count(a2)==1, "helper"
s=s.replace(a2,b2)

# --- the three cards become folding cards with a clear button each
a3='''     '<div class="card"><h2>Automatic safety copies</h2>'+
       '<p class="small muted">Made as you work. Not a backup file.</p>'+
       bkHelp("How many are kept","Up to 12 automatic copies, plus 10 you pin. Older ones drop off. Clearing browser data removes them too, and Delete all clears every copy on this phone.")+
       '<div id="snaplist" class="small muted" style="margin-top:8px">Loading...</div>'+
       '<p class="small muted" id="persistline" style="margin-top:6px"></p>'+
       '<button class="btn s mini hide" id="persistask" data-sact="askpersist" style="margin-top:8px">Ask the browser to keep my data</button></div>'+
     '<div class="card"><h2>Recently deleted</h2>'+
       '<p class="small muted">Kept 30 days, most recent 50.</p>'+
       '<div id="triplist" class="small muted" style="margin-top:6px"></div></div>'+
     '<div class="card"><h2>Drafts</h2>'+
       '<p class="small muted">Cases you started and did not save.</p>'+
       '<div id="draftlist" class="small muted" style="margin-top:6px"></div></div>')+'''
b3='''     setFold("snaps","Automatic safety copies","", 
       '<p class="small muted">Made as you work. Not a backup file.</p>'+
       bkHelp("How many are kept","Up to 12 automatic copies, plus 10 you pin. Older ones drop off. Clearing browser data removes them too, and Delete all clears every copy on this phone.")+
       '<div id="snaplist" class="small muted" style="margin-top:8px">Loading...</div>'+
       '<p class="small muted" id="persistline" style="margin-top:6px"></p>'+
       '<button class="btn s mini hide" id="persistask" data-sact="askpersist" style="margin-top:8px">Ask the browser to keep my data</button>'+
       '<div class="clearwrap"><button class="btn d mini" data-clear="snaps">Delete all safety copies</button></div>')+
     setFold("trash","Recently deleted",String(SAFE.trash().filter(function(x){return Date.now()-x.t<30*86400000}).length),
       '<p class="small muted">Kept 30 days, most recent 50.</p>'+
       '<div id="triplist" class="small muted" style="margin-top:6px"></div>'+
       '<div class="clearwrap"><button class="btn d mini" data-clear="trash">Empty Recently deleted</button></div>')+
     setFold("drafts","Drafts",String(draftRows().length),
       '<p class="small muted">Cases you started and did not save.</p>'+
       '<div id="draftlist" class="small muted" style="margin-top:6px"></div>'+
       '<div class="clearwrap"><button class="btn d mini" data-clear="drafts">Delete all drafts</button></div>'))+'''
assert s.count(a3)==1, "cards"
s=s.replace(a3,b3)

# --- remember fold state, and the two-step clear
a4='''document.addEventListener("click",function(e){
  var ib=e.target.closest&&e.target.closest("#impbtn");'''
b4='''document.addEventListener("toggle",function(e){
  var d=e.target;
  if(d&&d.tagName==="DETAILS"&&d.dataset&&d.dataset.fold)setFoldState(d.dataset.fold,d.open);
},true);
document.addEventListener("click",function(e){
  var cb=e.target.closest&&e.target.closest("[data-clear]");
  if(cb){
    var kind=cb.dataset.clear;
    if(cb.dataset.armed!=="1"){
      cb.dataset.armed="1";cb.dataset.label=cb.textContent;
      cb.textContent="Tap again to delete";
      clearTimeout(cb._t);
      cb._t=setTimeout(function(){if(cb&&cb.isConnected){cb.dataset.armed="0";cb.textContent=cb.dataset.label}},5000);
      return;
    }
    cb.dataset.armed="0";cb.textContent=cb.dataset.label||"Delete";
    if(kind==="drafts"){
      try{SAFE.clearDraft()}catch(x){}
      try{localStorage.removeItem("wardlog.draftHist")}catch(x){}
      try{draft=blank();ccq="";openGroup="";step=1;window._draftT=null}catch(x){}
      try{if(tab==="add")renderAdd()}catch(x){}
      toast("Drafts deleted");
    }else if(kind==="snaps"){
      try{meta.wipedAt=Date.now();writeJSON(META,meta)}catch(x){}
      try{SAFE.clearSnaps().then(function(){try{renderBk()}catch(x){}})}catch(x){}
      toast("Safety copies deleted");
    }else if(kind==="trash"){
      try{localStorage.removeItem("wardlog.trash")}catch(x){}
      toast("Recently deleted emptied");
    }
    try{renderBk();draftNotice()}catch(x){}
    return;
  }
  var ib=e.target.closest&&e.target.closest("#impbtn");'''
assert s.count(a4)==1, "handlers"
s=s.replace(a4,b4)

# --- counts on the folded summaries
a5='''    el.innerHTML=a.length?a.map(function(s){return '<div class="rowline">'''
b5='''    var _c=document.getElementById("cnt-snaps");if(_c)_c.textContent=String(a.length);
    el.innerHTML=a.length?a.map(function(s){return '<div class="rowline">'''
assert s.count(a5)==1, "snaps count"
s=s.replace(a5,b5)

s=s.replace('2.16.144','2.16.145')
open(p,'w').write(s)
print("patched 2.16.145")
