p='/tmp/yl/index.html'
s=open(p).read()

# 1. appearance card split out of appearHTML so sections can order it
a='''function appearHTML(){
  var t=document.documentElement.getAttribute("data-theme")||"light",f=document.documentElement.getAttribute("data-fs")||"";
  function g(a,o,cur){return '<div class="seg">'+o.map(function(x){return '<button type="button" data-xact="'+a+'" data-v="'+x[0]+'" class="'+(cur===x[0]?"on":"")+'">'+x[1]+'</button>'}).join("")+'</div>'}
  return lockHTML()+'<div class="card"><h2>Appearance</h2><div class="lbl" style="margin-top:0">Theme</div>'+g("theme",[["light","Light"],["dark","Dark"],["auto","Match phone"]],t)+'<div class="lbl">Text size</div>'+g("fs",[["","Normal"],["large","Large"]],f)+'</div>';
}'''
b='''function appearanceHTML(){
  var t=document.documentElement.getAttribute("data-theme")||"light",f=document.documentElement.getAttribute("data-fs")||"";
  function g(a,o,cur){return '<div class="seg">'+o.map(function(x){return '<button type="button" data-xact="'+a+'" data-v="'+x[0]+'" class="'+(cur===x[0]?"on":"")+'">'+x[1]+'</button>'}).join("")+'</div>'}
  return '<div class="card"><h2>Theme and text</h2><div class="lbl" style="margin-top:0">Theme</div>'+g("theme",[["light","Light"],["dark","Dark"],["auto","Match phone"]],t)+'<div class="lbl">Text size</div>'+g("fs",[["","Normal"],["large","Large"]],f)+'</div>';
}
function appearHTML(){return lockHTML()+appearanceHTML()}'''
assert s.count(a)==1,"appear"
s=s.replace(a,b)

# 2. the redesigned Settings screen
start=s.index('function renderBk(){')
end=s.index('function draftLine(d){')
new='''var SETCSS='<style>'+
 '#v-bk .sec{margin:20px 12px 2px;font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--acc,#0F766E)}'+
 '#v-bk .sec:first-of-type{margin-top:8px}'+
 '#v-bk .card{margin:8px 12px;padding:14px}'+
 '#v-bk .card h2{margin:0 0 2px;font-size:13px}'+
 '#v-bk .card p{margin:0}'+
 '#v-bk details.help{margin-top:6px}'+
 '#v-bk details.help summary{font-size:12px;color:var(--muted,#6B7280);cursor:pointer;list-style:none}'+
 '#v-bk details.help summary::-webkit-details-marker{display:none}'+
 '#v-bk details.help summary:before{content:"?";display:inline-block;width:15px;height:15px;line-height:15px;text-align:center;border-radius:50%;border:1px solid currentColor;font-size:10px;margin-right:6px;vertical-align:1px}'+
 '#v-bk details.help p{font-size:12px;color:var(--muted,#6B7280);margin:6px 0 0;line-height:1.5}'+
 '#v-bk .rowline{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid var(--line,#E5E7EB)}'+
 '#v-bk .rowline:first-child{border-top:0}'+
 '#v-bk .rowline .t{min-width:0;font-size:14px}'+
 '#v-bk .rowline .m{display:block;font-size:12px;color:var(--muted,#6B7280);margin-top:2px}'+
 '#v-bk .btnrow{display:flex;flex-direction:column;gap:8px;margin-top:10px}'+
 '</style>';
function bkSec(t,inner){return '<div class="sec">'+esc(t)+'</div>'+inner}
function bkHelp(sum,body){return '<details class="help"><summary>'+esc(sum)+'</summary><p>'+body+'</p></details>'}
function renderBk(){
  var lb=meta.lastBackup?new Date(meta.lastBackup).toLocaleDateString("en-GB",{day:"numeric",month:"short"}):"never";
  $("#v-bk").innerHTML=SETCSS+
   bkSec("Your cases",
     '<div class="card"><h2>Backup</h2>'+
       '<p class="small muted">Cases live only in this browser. Last backup: <b>'+esc(lb)+'</b></p>'+
       bkHelp("What a backup holds","Your cases and logbooks, the draft in the form, Recently deleted, and your reading list and positions. Clearing browser data or changing phones erases everything on this phone.")+
       '<div class="btnrow"><button class="btn" data-xact="exportpick">Export a backup</button>'+
       '<button class="btn s" id="impbtn" type="button">Restore from a file</button>'+
       '<button class="btn s" data-xact="hoopen" type="button">Receive a handover</button></div>'+
       '<div id="impwrap" class="hide" style="margin-top:10px"><input type="file" id="impfile" accept=".json,application/json"></div>'+
       '<div id="howrap" class="hide" style="margin-top:10px"><textarea id="ho-paste" placeholder="Paste the handover link" style="min-height:60px"></textarea><div class="row" style="margin-top:8px;gap:8px"><button class="btn s mini" data-xact="hopaste">Preview case</button><button class="btn s mini" data-xact="scan">Scan QR</button></div></div>'+
       '<div class="stack hide">'+
         '<button class="btn" data-act="exp-json">Download backup file (.json)</button>'+
         '<button class="btn s" data-act="copy-json">Copy backup as text</button>'+
         '<button class="btn s" data-act="exp-csv">Download as spreadsheet (.csv)</button>'+
         '<button class="btn s" data-xact="printlog">Print logbook / save as PDF</button>'+
         '<button class="btn s" data-xact="exportmd">Download as text (.md)</button>'+
       '</div></div>'+
     '<div class="card"><h2>Automatic safety copies</h2>'+
       '<p class="small muted">Made as you work. Not a backup file.</p>'+
       bkHelp("How many are kept","Up to 12 automatic copies, plus 10 you pin. Older ones drop off. Clearing browser data removes them too.")+
       '<div id="snaplist" class="small muted" style="margin-top:8px">Loading...</div>'+
       '<p class="small muted" id="persistline" style="margin-top:6px"></p>'+
       '<button class="btn s mini hide" id="persistask" data-sact="askpersist" style="margin-top:8px">Ask the browser to keep my data</button></div>'+
     '<div class="card"><h2>Recently deleted</h2>'+
       '<p class="small muted">Kept 30 days, most recent 50.</p>'+
       '<div id="triplist" class="small muted" style="margin-top:6px"></div></div>'+
     '<div class="card"><h2>Drafts</h2>'+
       '<p class="small muted">Cases you started and did not save.</p>'+
       '<div id="draftlist" class="small muted" style="margin-top:6px"></div></div>')+
   bkSec("Writing",
     '<div class="card"><h2>Case form</h2><div class="chips"><button type="button" class="chip'+(coach?" on":"")+'" data-xact="setmode" data-v="coach">Coach</button><button type="button" class="chip'+(coach?"":" on")+'" data-xact="setmode" data-v="form">Full form</button></div><p class="small muted" style="margin-top:8px">Coach: six steps. Full form: everything on one page.</p></div>')+
   bkSec("Security",
     lockHTML()+
     '<div class="card"><h2>Delete all cases</h2><p class="small muted">Every case on this phone. Recently deleted keeps them for 30 days.</p><button class="btn d mini" data-act="wipe" style="margin-top:10px">Delete all cases</button></div>')+
   bkSec("Appearance", appearanceHTML())+
   bkSec("About",
     '<div class="card"><h2>Version</h2><p class="small muted">Version <b>'+esc(window.APPV||"?")+'</b></p><button class="btn s" id="updnow" onclick="wlUpdateNow()" style="margin-top:10px">Update now</button><p class="small muted" style="margin-top:6px">Your cases are kept.</p></div>');
  fillSafety();
}
document.addEventListener("click",function(e){
  var ib=e.target.closest&&e.target.closest("#impbtn");
  if(ib){var iw=document.getElementById("impwrap");if(iw)iw.classList.toggle("hide");return}
  var hb=e.target.closest&&e.target.closest('[data-xact="hoopen"]');
  if(hb){var hw=document.getElementById("howrap");if(hw){hw.classList.toggle("hide");var ta=document.getElementById("ho-paste");if(ta&&!hw.classList.contains("hide"))ta.focus()}}
});
'''
s=s[:start]+new+s[end:]

# 4. shorter lock copy, long part behind help
a4="""    h+='<p class="small muted" style="margin-top:0">A PIN hides the screen when you leave the app.<br>It does not encrypt your notes.<br><b>If you forget the PIN, the only way back in is wiping the app, which deletes all cases and the safety copies. Keep a backup.</b></p>';"""
b4="""    h+='<p class="small muted">Hides the screen when you leave the app. It does not encrypt your notes.</p>';
    h+=bkHelp("If I forget the PIN","The only way back in is wiping the app, which deletes all cases and the safety copies. Keep a backup.");"""
assert s.count(a4)==1,"lockcopy"
s=s.replace(a4,b4)
a5="""    h+='<p class="small muted" style="margin-top:0">Lock is on. It does not encrypt your notes.</p>';"""
b5="""    h+='<p class="small muted">Lock is on. It does not encrypt your notes.</p>';"""
assert s.count(a5)==1,"lockon"
s=s.replace(a5,b5)

s=s.replace('2.16.139','2.16.140')
open(p,'w').write(s)
print("patched 2.16.140")
