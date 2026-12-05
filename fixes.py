import sys
p = '/tmp/yl/index.html'
s = open(p).read()
ops = []

def rep(a, b, name):
    global s
    n = s.count(a)
    if n != 1:
        raise SystemExit("FAILED %s: %d matches" % (name, n))
    s = s.replace(a, b)
    ops.append(name)

# 1. only park when the form is the thing on screen
rep('      if(tab!=="add")return true;',
    '      if(tab!=="add"||(document.getElementById("v-add")&&document.getElementById("v-add").classList.contains("hide")))return true;',
    "saveDraft guard")
rep('  if(prev==="add"&&t!=="add"){try{SAFE.saveDraft()}catch(x){}}',
    '  if(prev==="add"&&t!=="add"&&!document.getElementById("v-add").classList.contains("hide")){try{SAFE.saveDraft()}catch(x){}}',
    "setTab park guard")

# 2. expose histPush
rep('hist:hist,histDrop:histDrop}',
    'hist:hist,histPush:histPush,histDrop:histDrop}',
    "SAFE.histPush")

# 3. Cancel is reachable in the coach action bar at every step
rep("""   (step<6?'<button class="btn" data-xact="next">Next: '+STEPS[step]+'</button>':(edit?'<button class="btn s" data-act="cancel">Cancel</button>':'')+'<button class="btn" data-act="save">'+(edit?"Save changes":"Save case")+'</button>');""",
    """   (edit?'<button class="btn s" data-act="cancel">Cancel</button>':'')+
   (step<6?'<button class="btn" data-xact="next">Next: '+STEPS[step]+'</button>':'<button class="btn" data-act="save">'+(edit?"Save changes":"Save case")+'</button>');""",
    "coach cancel")

# 4. export the whole open case
rep("""function exportOpenCase(){
  var t="";try{t=noteText(draft)}catch(e){}
  if(!t){toast("Nothing to export");return}
  download("yourlog-case-"+stamp()+".txt",t,"text/plain;charset=utf-8");
  toast("Case text downloaded");
}""",
"""function exportOpenCase(){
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
}""",
    "export open case")

# 5. wipe: close the safety-copy database on the next boot, then delete it
rep("""  var go=function(){location.reload()};
  try{var r=indexedDB.deleteDatabase("wardlog-safe");r.onsuccess=go;r.onerror=go;r.onblocked=go;setTimeout(go,1500)}catch(e){go()}""",
"""  try{sessionStorage.setItem("yl.wipe","1")}catch(e){}
  location.reload();""",
    "wipe reload")

rep("""function bootSafety(){
  var sd=SAFE.getDraft();""",
"""function bootSafety(){
  var _wipe=false;try{_wipe=sessionStorage.getItem("yl.wipe")==="1"}catch(e){}
  if(_wipe){
    try{sessionStorage.removeItem("yl.wipe")}catch(e){}
    try{var _r=indexedDB.deleteDatabase("wardlog-safe");_r.onsuccess=_r.onerror=_r.onblocked=function(){draftNotice()}}catch(e){}
    return;
  }
  var sd=SAFE.getDraft();""",
    "wipe on boot")

open(p, 'w').write(s)
print("applied: " + ", ".join(ops))
