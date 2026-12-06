p='/tmp/yl/index.html'
s=open(p).read()

# 1. a backup carries the draft, Recently deleted and reading state
a='function payload(){return JSON.stringify({app:"ward-log",version:2,exported:new Date().toISOString(),cases:cases,logbooks:LB.logbooks,lbreqs:LB.reqs},null,1)}'
b='''function bkState(){
  var o={},keys=["wardlog.lib.active","wardlog.savedf","wardlog.un.recent","wardlog.un.fav","wardlog.un.read","wardlog.un.pos","wardlog.un.lpos","wardlog.un.sort","wardlog.un.mine","wardlog.un.fs","wardlog.un.offnote","wardlog.un.kseen","wardlog.rx.star","wardlog.lb.recent","wardlog.mode","wardlog.glcard"];
  keys.forEach(function(k){try{var v=localStorage.getItem(k);if(v!==null)o[k]=v}catch(e){}});
  return o;
}
function payload(){
  var d=null;try{if(SAFE.meaningful(draft))d={t:window._draftT||Date.now(),draft:draft}}catch(e){}
  var tr=[];try{tr=SAFE.trash()}catch(e){}
  return JSON.stringify({app:"ward-log",version:3,exported:new Date().toISOString(),cases:cases,logbooks:LB.logbooks,lbreqs:LB.reqs,draft:d,trash:tr,state:bkState()},null,1);
}'''
assert s.count(a)==1,"payload"
s=s.replace(a,b)

# 2. importing that file brings those back too
a2='''    if(!nNew&&!nUpd){if(lbn){toast("Logbooks merged");renderBk();renderLog();return}toast(nBad&&!nSame?"No usable cases in that file":"Nothing new to add");return}'''
b2='''    var hasExtra=!Array.isArray(data)&&(data&&(data.draft||data.trash||data.state));
    if(!nNew&&!nUpd){if(lbn){toast("Logbooks merged");renderBk();renderLog();return}
      if(hasExtra){impExtra(data);return}
      toast(nBad&&!nSame?"No usable cases in that file":"Nothing new to add");return}'''
assert s.count(a2)==1,"impgate"
s=s.replace(a2,b2)

a3='function importFile(file){'
b3='''function impExtra(data){
  var added=0;
  try{
    if(data.state&&typeof data.state==="object"){
      Object.keys(data.state).forEach(function(k){
        if(k.indexOf("wardlog.")!==0)return;
        try{if(localStorage.getItem(k)===null)localStorage.setItem(k,data.state[k])}catch(e){}
      });
    }
  }catch(e){}
  try{
    if(Array.isArray(data.trash)){
      var have={};SAFE.trash().forEach(function(x){if(x&&x.c)have[x.c.id]=1});
      data.trash.forEach(function(x){if(x&&x.c&&!have[x.c.id]){SAFE.toTrash(x.c);added++}});
    }
  }catch(e){}
  var draftBack=false;
  try{
    if(data.draft&&data.draft.draft&&!SAFE.meaningful(draft)&&!draftEmpty(data.draft.draft)){
      draft=Object.assign(blank(),data.draft.draft);try{plAlias(draft)}catch(x){}
      window._draftT=data.draft.t||Date.now();SAFE.saveDraft();draftBack=true;
    }
  }catch(e){}
  try{renderBk()}catch(e){}
  try{draftNotice()}catch(e){}
  toast(draftBack?"Backup restored, including your unsaved draft":(added?"Backup restored, including "+added+" deleted case"+(added===1?"":"s"):"Nothing new in that file"));
}
function importFile(file){'''
assert s.count(a3)==1,"importFile"
s=s.replace(a3,b3)

# 3. honest copy about what a backup holds and what the recovery net keeps
a4='<div class="card"><h2>Recently deleted</h2><p class="hint" style="margin-top:0">Deleted cases stay here for 30 days and can be restored.</p>'
b4='<div class="card"><h2>Recently deleted</h2><p class="hint" style="margin-top:0">Deleted cases stay here for 30 days and can be restored. The list keeps the most recent 50; older ones drop off.</p>'
assert s.count(a4)==1,"trash copy"
s=s.replace(a4,b4)

a5='<p class="small muted" style="margin-top:0">Safety copies are kept in the browser as you work. They are not a backup file: clearing browser data removes them too.</p>'
b5='<p class="small muted" style="margin-top:0">Safety copies are kept in the browser as you work. They are not a backup file: clearing browser data removes them too. Up to 12 automatic copies are kept, plus 10 you pin; older ones drop off.</p>'
assert s.count(a5)==1,"snap copy"
s=s.replace(a5,b5)

s=s.replace('2.16.138','2.16.139')
open(p,'w').write(s)
print("patched 2.16.139")
