p='/tmp/yl/index.html'
s=open(p).read()

# 1. SAFE gets a way to drop every safety copy
a="  return {meaningful:meaningful,touch:touch,snap:snap,list:list,saveDraft:saveDraft,getDraft:getDraft,clearDraft:clearDraft,trash:trash,toTrash:toTrash,untrash:untrash,hist:hist,histPush:histPush,histDrop:histDrop};"
b='''  function clearSnaps(){
    return open().then(function(d){
      if(!d)return true;
      return new Promise(function(res){
        try{
          var tx=d.transaction("snaps","readwrite");tx.objectStore("snaps").clear();
          tx.oncomplete=function(){lastStr="";res(true)};tx.onerror=function(){res(false)};tx.onabort=function(){res(false)};
        }catch(e){res(false)}
      });
    });
  }
  return {meaningful:meaningful,touch:touch,snap:snap,list:list,saveDraft:saveDraft,getDraft:getDraft,clearDraft:clearDraft,trash:trash,toTrash:toTrash,untrash:untrash,hist:hist,histPush:histPush,histDrop:histDrop,clearSnaps:clearSnaps};'''
assert s.count(a)==1, "export"
s=s.replace(a,b)

# 2. no snapshot is taken on the way into Delete all: a copy of what he is deleting is exactly what
#    must not be offered back afterwards
a2='  if(!b){var w=e.target.closest&&e.target.closest("[data-act=wipe]");if(w)SAFE.snap("before delete-all",true,true);return}'
b2='  if(!b)return;'
assert s.count(a2)==1, "wipe snap"
s=s.replace(a2,b2)

# 3. Delete all clears the copies it was made from, and says so
a3='''    appField({title:"Delete all cases?",body:"This deletes every case on this phone. You can bring cases back from Recently deleted for 30 days.",label:"Type DELETE to confirm",ok:"Delete all",need:"DELETE"},function(){cases.slice().forEach(function(c){try{SAFE.toTrash(c)}catch(e){}});cases=[];persist();updateCount();renderBk();toast("All cases deleted. See Settings > Recently deleted")})'''
b3='''    appField({title:"Delete all cases?",body:"This deletes every case on this phone, and the automatic safety copies made from them. Recently deleted keeps the cases for 30 days, so you can still bring them back from there.",label:"Type DELETE to confirm",ok:"Delete all",need:"DELETE"},function(){
      cases.slice().forEach(function(c){try{SAFE.toTrash(c)}catch(e){}});
      cases=[];
      try{meta.wipedAt=Date.now();writeJSON(META,meta)}catch(e){}
      try{SAFE.clearSnaps().then(function(){try{renderBk();fillSafety()}catch(e){}})}catch(e){}
      persist();updateCount();renderBk();
      try{hideNotice()}catch(e){}
      toast("All cases deleted. See Settings > Recently deleted");
    })'''
assert s.count(a3)==1, "wipe handler"
s=s.replace(a3,b3)

# 4. the banner can only offer a copy made after the last deliberate Delete all
a4='''      var s=a.filter(function(x){return x.n>0})[0];'''
b4='''      var _w=(meta&&meta.wipedAt)||0;
      var s=a.filter(function(x){return x.n>0&&(!_w||x.t>_w)})[0];'''
assert s.count(a4)==1, "banner filter"
s=s.replace(a4,b4)

s=s.replace('2.16.143','2.16.144')
open(p,'w').write(s)
print("patched 2.16.144")
