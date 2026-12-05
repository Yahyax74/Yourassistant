p='/tmp/yl/index.html'
s=open(p).read()

old = """  var go=function(){location.reload()};
  var del=function(){try{var r=indexedDB.deleteDatabase("wardlog-safe");r.onsuccess=go;r.onerror=go;r.onblocked=go;setTimeout(go,1500)}catch(e){go()}};
  try{SAFE.closeDb().then(del,del)}catch(e){del()}"""
new = """  try{sessionStorage.setItem("yl.wipe","1")}catch(e){}
  location.reload();"""
assert s.count(old)==1
s=s.replace(old,new)

old2 = """function bootSafety(){
  var sd=SAFE.getDraft();"""
new2 = """function bootSafety(){
  var _wipe=false;try{_wipe=sessionStorage.getItem("yl.wipe")==="1"}catch(e){}
  if(_wipe){
    try{sessionStorage.removeItem("yl.wipe")}catch(e){}
    try{var _r=indexedDB.deleteDatabase("wardlog-safe");_r.onsuccess=_r.onerror=_r.onblocked=function(){draftNotice()}}catch(e){}
    return;
  }
  var sd=SAFE.getDraft();"""
assert s.count(old2)==1
s=s.replace(old2,new2)
open(p,'w').write(s)
print("ok")
