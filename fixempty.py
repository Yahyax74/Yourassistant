p='/tmp/yl/index.html'
s=open(p).read()

# 1. one canonical content test: meaningful() is no longer a string compare
a='''  function meaningful(d){
    var b=blank();b.date=d.date;
    var x=JSON.stringify(d),y=JSON.stringify(b);
    return x!==y;
  }'''
b='''  function meaningful(d){
    /* one test for the whole form: content only if a field carries something he put there.
       Extra or reordered keys never make an untouched form look like a draft. */
    try{return !draftEmpty(d)}catch(e){return false}
  }'''
assert s.count(a)==1, "meaningful"
s=s.replace(a,b)

# 2. draftEmpty covers the rest of the form
a2='var keys=["tag","tags","age","sex","cc","ccOther","dn","du","meds","fh","fht","pl","pi","outcome","dx","role","notes","lp","setting"];'
b2='var keys=["tag","tags","age","sex","cc","ccOther","dn","du","meds","fh","fht","pl","pi","outcome","dx","role","notes","lp","setting","fdx"];'
assert s.count(a2)==1, "keys"
s=s.replace(a2,b2)
a3='var objs=["qa","hs","cu","pcs","pm","ps","v"];'
b3='var objs=["qa","hs","cu","pcs","pm","ps","v","alt"];'
assert s.count(a3)==1, "objs"
s=s.replace(a3,b3)

# 3. purge empty drafts already in storage or in the kept-draft list, on boot
a4='''  var sd=SAFE.getDraft();
  if(sd&&sd.draft&&!draftEmpty(sd.draft)&&!SAFE.meaningful(draft)){'''
b4='''  var sd=SAFE.getDraft();
  if(sd&&(!sd.draft||draftEmpty(sd.draft))){try{SAFE.clearDraft()}catch(e){};sd=null}
  try{
    var _h=SAFE.hist(),_keep=_h.filter(function(x){return x&&x.draft&&!draftEmpty(x.draft)});
    if(_keep.length!==_h.length){var _st=[];_keep.forEach(function(x){_st.push(x)});
      try{localStorage.setItem("wardlog.draftHist",JSON.stringify(_st.slice(0,4)))}catch(e){}}
  }catch(e){}
  if(sd&&sd.draft&&!draftEmpty(sd.draft)&&!SAFE.meaningful(draft)){'''
assert s.count(a4)==1, "boot"
s=s.replace(a4,b4)

open(p,'w').write(s)
print("patched")
