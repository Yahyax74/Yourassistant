p='/tmp/yl/index.html'
s=open(p).read()

# drafts rows: two-line text block, buttons right, one consistent row style
start=s.index('function fillDrafts(){')
end=s.index('function fillSafety(){')
new='''function fillDrafts(){
  var el=document.getElementById("draftlist");if(!el)return;
  var rows=draftRows();
  if(!rows.length){el.innerHTML="No drafts. A case you start but do not save is kept here.";return}
  el.innerHTML=rows.map(function(r){
    return '<div class="rowline"><span class="t">'+esc(draftLine(r.d))+
      '<span class="m">'+esc(fmtWhen(r.t))+(r.src==="live"?" · in the form now":"")+'</span></span>'+
      '<span class="row" style="gap:6px;flex:none"><button class="btn mini" data-dr="open" data-src="'+r.src+'" data-i="'+r.i+'">Open</button>'+
      '<button class="btn s mini" data-dr="drop" data-src="'+r.src+'" data-i="'+r.i+'">Discard</button></span></div>';
  }).join("");
}
'''
s=s[:start]+new+s[end:]

# recently deleted rows
a='''    tl.innerHTML=tr.length?tr.map(function(x){return '<div class="row" style="justify-content:space-between;align-items:center;margin:6px 0"><span>'+esc(ccLabel(x.c)||x.c.dx||"Case")+' '+esc(x.c.tag||"")+' <span class="muted">deleted '+esc(fmtWhen(x.t))+'</span></span><button class="btn s mini" data-sact="untrash" data-id="'+esc(x.c.id)+'">Restore</button></div>'}).join(""):"Nothing deleted in the last 30 days."}'''
b='''    tl.innerHTML=tr.length?tr.map(function(x){return '<div class="rowline"><span class="t">'+esc(ccLabel(x.c)||x.c.dx||"Case")+(x.c.tag?' <span class="muted">'+esc(x.c.tag)+'</span>':'')+'<span class="m">deleted '+esc(fmtWhen(x.t))+'</span></span><button class="btn s mini" data-sact="untrash" data-id="'+esc(x.c.id)+'">Restore</button></div>'}).join(""):"Nothing deleted in the last 30 days."}'''
assert s.count(a)==1,"trash rows"
s=s.replace(a,b)

# safety copy rows
a2='''    el.innerHTML=a.length?a.map(function(s){return '<div class="row" style="justify-content:space-between;align-items:center;margin:6px 0"><span>'+esc(fmtWhen(s.t))+' · '+s.n+' case'+(s.n===1?"":"s")+' <span class="muted">'+esc(s.why)+'</span></span><button class="btn s mini" data-sact="snaprestore" data-t="'+s.t+'">Restore</button></div>'}).join(""):"No copies yet. One is made a few seconds after you save a case.";'''
b2='''    el.innerHTML=a.length?a.map(function(s){return '<div class="rowline"><span class="t">'+s.n+' case'+(s.n===1?"":"s")+'<span class="m">'+esc(fmtWhen(s.t))+' · '+esc(s.why)+'</span></span><button class="btn s mini" data-sact="snaprestore" data-t="'+s.t+'">Restore</button></div>'}).join(""):"No copies yet. One is made a few seconds after you save a case.";'''
assert s.count(a2)==1,"snap rows"
s=s.replace(a2,b2)
open(p,'w').write(s)
print("rows restyled")
