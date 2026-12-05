p='/tmp/yl/index.html'
s=open(p).read()

# 1. export the open case with its notes
old = """function exportOpenCase(){
  var t="";try{t=noteText(draft)}catch(e){}
  if(!t){toast("Nothing to export");return}
  download("yourlog-case-"+stamp()+".txt",t,"text/plain;charset=utf-8");
  toast("Case text downloaded");
}"""
new = """function exportOpenCase(){
  var d=draft,parts=[],t="";
  try{t=noteText(d)}catch(e){}
  if(t)parts.push(t);
  function add(label,v){if(v&&String(v).trim())parts.push(label+"\\n"+String(v).trim())}
  add("Notes",d.notes);
  add("Learning point",d.lp);
  add("Past medical history",Object.keys(d.pm||{}).filter(function(k){return d.pm[k]===1}).join("; "));
  add("Past surgical history",Object.keys(d.ps||{}).filter(function(k){return d.ps[k]===1}).join("; "));
  add("Drugs and allergies",d.meds);
  add("Previous labs",d.pl);
  add("Previous imaging",d.pi);
  add("Tasks",(d.tasks||[]).map(function(x){return x.t}).join("; "));
  var out=parts.join("\\n\\n").trim();
  if(!out){toast("Nothing to export");return}
  download("yourlog-case-"+stamp()+".txt",out,"text/plain;charset=utf-8");
  toast("Case text downloaded");
}"""
assert s.count(old)==1
s=s.replace(old,new)

# 2. close the safety-copy database before wiping it
old2 = """  return {meaningful:meaningful,touch:touch,snap:snap,list:list,saveDraft:saveDraft,getDraft:getDraft,clearDraft:clearDraft,trash:trash,toTrash:toTrash,untrash:untrash,hist:hist,histPush:histPush,histDrop:histDrop};"""
new2 = """  function closeDb(){return open().then(function(d){try{if(d)d.close()}catch(e){}dbp=null}).catch(function(){})}
  return {meaningful:meaningful,touch:touch,snap:snap,list:list,saveDraft:saveDraft,getDraft:getDraft,clearDraft:clearDraft,trash:trash,toTrash:toTrash,untrash:untrash,hist:hist,histPush:histPush,histDrop:histDrop,closeDb:closeDb};"""
assert s.count(old2)==1
s=s.replace(old2,new2)

old3 = """  var go=function(){location.reload()};
  try{var r=indexedDB.deleteDatabase("wardlog-safe");r.onsuccess=go;r.onerror=go;r.onblocked=go;setTimeout(go,1500)}catch(e){go()}"""
new3 = """  var go=function(){location.reload()};
  var del=function(){try{var r=indexedDB.deleteDatabase("wardlog-safe");r.onsuccess=go;r.onerror=go;r.onblocked=go;setTimeout(go,1500)}catch(e){go()}};
  try{SAFE.closeDb().then(del,del)}catch(e){del()}"""
assert s.count(old3)==1
s=s.replace(old3,new3)
open(p,'w').write(s)
print("ok")
