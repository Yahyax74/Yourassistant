p='/tmp/yl/index.html'
s=open(p).read()

# 1. detect an unreadable case list before anything can overwrite it
a='var cases=readJSON(KEY,[]); if(!Array.isArray(cases))cases=[];'
b='''var DAMAGED=false,RAWKEY=null;
(function(){try{var raw=localStorage.getItem(KEY);if(raw!==null&&raw!==""){var v=null,bad=false;try{v=JSON.parse(raw)}catch(e){bad=true}if(!bad&&!Array.isArray(v))bad=true;if(bad){DAMAGED=true;RAWKEY=raw}}}catch(e){}})();
var cases=DAMAGED?[]:readJSON(KEY,[]); if(!Array.isArray(cases))cases=[];'''
assert s.count(a)==1,"cases"
s=s.replace(a,b)

# 2. never write over it until he restores or confirms
a2='''function writeJSON(k,v){
  try{localStorage.setItem(k,JSON.stringify(v));return true}'''
b2='''function writeJSON(k,v){
  try{
    if(k===KEY&&DAMAGED&&!window._dmgClear){showDamaged();return false}
  }catch(e){}
  try{localStorage.setItem(k,JSON.stringify(v));return true}'''
assert s.count(a2)==1,"writeJSON"
s=s.replace(a2,b2)

# 3. the hard warning, plus the typed confirmation
a3='function hoAdd(){'
b3='''function showDamaged(){
  if(!DAMAGED||window._dmgClear)return;
  var el=document.getElementById("dmgcard");
  if(!el){el=document.createElement("div");el.id="dmgcard";el.className="card";
    el.style.cssText="margin:8px 12px;border:2px solid #B91C1C;background:#FEF2F2";
    document.body.insertBefore(el,document.body.firstChild)}
  el.innerHTML='<div style="font-weight:700;color:#B91C1C">Your saved cases could not be read</div>'+
    '<div class="small" style="margin-top:6px">The list stored on this phone is damaged, so the app is showing an empty list. Nothing will be saved over it: new saves are refused until you restore a safety copy or start a new list.</div>'+
    '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn mini" data-dmg="restore">Restore a safety copy</button><button class="btn s mini" data-dmg="start">Start a new empty list</button></div>';
}
function dmgStart(){
  var sh=document.getElementById("chsheet");
  if(!sh){sh=document.createElement("div");sh.id="chsheet";sh.className="sheet hide";sh.style.zIndex=200;document.body.appendChild(sh)}
  sh.innerHTML='<div class="sheethead"><b>Start a new empty list?</b></div><div class="sheetbody"><div class="card">'+
    '<p class="small" style="margin-top:0">This deletes the damaged list on this phone and starts empty. The damaged text is kept in a copy first, so it can still be recovered later. Type DELETE to confirm.</p>'+
    '<input id="dmgtype" class="in" autocomplete="off" autocapitalize="characters" placeholder="DELETE" style="width:100%;margin:8px 0">'+
    '<div class="stack"><button class="btn danger" id="dmgok" disabled>Delete the damaged list</button><button class="btn s" id="dmgno">Cancel</button></div></div></div>';
  sh.classList.remove("hide");document.body.style.overflow="hidden";
  var inp=document.getElementById("dmgtype"),ok=document.getElementById("dmgok");
  inp.addEventListener("input",function(){ok.disabled=inp.value.trim().toUpperCase()!=="DELETE"});
  document.getElementById("dmgno").onclick=function(){sh.classList.add("hide");document.body.style.overflow=""};
  ok.onclick=function(){
    if(inp.value.trim().toUpperCase()!=="DELETE")return;
    try{localStorage.setItem("wardlog.damaged."+Date.now(),RAWKEY||"")}catch(e){}
    window._dmgClear=true;DAMAGED=false;cases=[];writeJSON(KEY,cases);
    sh.classList.add("hide");document.body.style.overflow="";
    var c=document.getElementById("dmgcard");if(c)c.remove();
    try{renderList();updateCount()}catch(e){}
    toast("Started a new empty list");
  };
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-dmg]");if(!b)return;
  var a=b.dataset.dmg;
  if(a==="start")dmgStart();
  else if(a==="restore"){
    SAFE.list().then(function(l){
      var sn=l.filter(function(x){return x.n>0})[0];
      if(!sn){toast("No safety copy to restore");return}
      window._dmgClear=true;DAMAGED=false;
      try{cases=JSON.parse(sn.data)}catch(x){window._dmgClear=false;DAMAGED=true;toast("That safety copy is damaged too");return}
      writeJSON(KEY,cases);
      var c=document.getElementById("dmgcard");if(c)c.remove();
      try{renderList();updateCount()}catch(e){}
      toast("Restored "+cases.length+" case"+(cases.length===1?"":"s"));
    });
  }
});
function hoAdd(){'''
assert s.count(a3)==1,"hoAdd"
s=s.replace(a3,b3)

# 4. show it at boot
a4='  draftNotice();\n  var haveDraft=false;'
b4='  draftNotice();\n  if(typeof showDamaged==="function")showDamaged();\n  var haveDraft=false;'
assert s.count(a4)==1,"boot"
s=s.replace(a4,b4)

s=s.replace('2.16.136','2.16.137')
open(p,'w').write(s)
print("patched 2.16.137")
