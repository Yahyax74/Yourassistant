p='/tmp/yl/index.html'
s=open(p).read()

# 1. the Settings card, between Recently deleted and Danger zone
a="""   '<div class="card"><h2>Danger zone</h2><button class="btn d mini" data-act="wipe">Delete all cases</button></div>';"""
b="""   '<div class="card"><h2>Drafts</h2><p class="hint" style="margin-top:0">A draft is a case you started and have not saved. Opening one puts it back in the form. Discarding deletes its text.</p><div id="draftlist" class="small muted"></div></div>'+
   '<div class="card"><h2>Danger zone</h2><button class="btn d mini" data-act="wipe">Delete all cases</button></div>';"""
assert s.count(a)==1,"card"
s=s.replace(a,b)

# 2. the list itself, refreshed with the rest of Settings
a2='function fillSafety(){'
b2='''function draftLine(d){
  if(!d)return "Draft";
  var t="";
  try{t=ccLabel(d)}catch(e){}
  if(!t)t=(d.tag||"").trim();
  if(!t)t=String(d.notes||"").trim().split("\\n")[0];
  if(!t)t=String(d.lp||"").trim();
  if(!t)t=String(d.dx||"").trim();
  if(!t)t="Started, nothing written yet";
  return t.length>70?t.slice(0,68)+"…":t;
}
function draftRows(){
  var rows=[];
  try{if(typeof draft!=="undefined"&&SAFE.meaningful(draft))rows.push({src:"live",i:-1,t:window._draftT||Date.now(),d:draft})}catch(e){}
  try{SAFE.hist().forEach(function(x,i){if(x&&x.draft&&!draftEmpty(x.draft))rows.push({src:"hist",i:i,t:x.t||Date.now(),d:x.draft)})}catch(e){}
  return rows;
}
function fillDrafts(){
  var el=document.getElementById("draftlist");if(!el)return;
  var rows=draftRows();
  if(!rows.length){el.innerHTML="No drafts. A case you start but do not save is kept here.";return}
  el.innerHTML=rows.map(function(r){
    return '<div class="row" style="justify-content:space-between;align-items:center;gap:8px;margin:8px 0">'+
      '<span style="min-width:0">'+esc(draftLine(r.d))+' <span class="muted">'+esc(fmtWhen(r.t))+'</span></span>'+
      '<span class="row" style="gap:6px;flex:none"><button class="btn mini" data-dr="open" data-src="'+r.src+'" data-i="'+r.i+'">Open</button>'+
      '<button class="btn s mini" data-dr="drop" data-src="'+r.src+'" data-i="'+r.i+'">Discard</button></span></div>'+
      (r.src==="live"?'<div class="hint" style="margin:-4px 0 8px">In the form now</div>':"");
  }).join("");
}
function fillSafety(){'''
assert s.count(a2)==1,"fillSafety"
s=s.replace(a2,b2)

# refresh drafts with Settings
a3='''  var pl=$("#persistline");'''
b3='''  try{fillDrafts()}catch(e){}
  var pl=$("#persistline");'''
assert s.count(a3)==1,"persistline"
s=s.replace(a3,b3)

# 3. the two actions
a4='''document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-dmg]");if(!b)return;'''
b4='''document.addEventListener("click",function(e){
  var dr=e.target.closest&&e.target.closest("[data-dr]");
  if(dr){
    var src=dr.dataset.src,idx=parseInt(dr.dataset.i,10);
    if(dr.dataset.dr==="open"){
      if(src==="hist"){
        var h=SAFE.hist()[idx];
        if(h&&h.draft){draft=Object.assign(blank(),h.draft);try{plAlias(draft)}catch(x){}window._draftT=h.t||Date.now();SAFE.histDrop(idx);SAFE.saveDraft()}
      }
      setTab("add");draftNotice();return;
    }
    appChoice("Discard this draft?","The text in it is deleted. Cases you already saved are not affected.",["Discard","Cancel"],function(i){
      if(i!==0)return;
      if(src==="live"){SAFE.clearDraft();draft=blank();ccq="";openGroup="";step=1;window._draftT=null}
      else SAFE.histDrop(idx);
      try{fillDrafts()}catch(x){}
      draftNotice();toast("Draft discarded");
    });
    return;
  }
  var b=e.target.closest&&e.target.closest("[data-dmg]");if(!b)return;'''
assert s.count(a4)==1,"click"
s=s.replace(a4,b4)

s=s.replace('2.16.137','2.16.138')
open(p,'w').write(s)
print("patched 2.16.138")
