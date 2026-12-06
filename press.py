p='/tmp/yl/index.html'
s=open(p).read()

# 1. the acknowledgement toast sits above every sheet, and carries a tick
a='.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(140px + env(safe-area-inset-bottom));background:var(--ink);color:var(--bg);padding:9px 14px;border-radius:10px;font-size:14px;z-index:20;'
b='.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(140px + env(safe-area-inset-bottom));background:var(--ink);color:var(--bg);padding:9px 14px;border-radius:10px;font-size:14px;z-index:600;'
assert s.count(a)==1, "toast z"
s=s.replace(a,b)

a2='.toast.on{opacity:1}'
b2=('.toast.on{opacity:1}'
    '.toast.ok::before{content:"\\2713 ";font-weight:700}'
    'button,.btn,.chip,.seg button,nav button{-webkit-tap-highlight-color:transparent;transition:transform .08s ease,filter .08s ease}'
    'button:active,.btn:active,.chip:active,.seg button:active,nav button:active{transform:scale(.96);filter:brightness(.9)}'
    '.btn[disabled]:active,button[disabled]:active{transform:none;filter:none}')
assert s.count(a2)==1, "toast on"
s=s.replace(a2,b2)

# 2. ack(): a toast that says the thing happened, with a tick, held a little longer
a3='function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},1800)}'
b3='''function toast(m){var t=$("#toast");t.classList.remove("ok");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},1800)}
/* ack: the answer for a button whose effect is not visible on this screen (copy, add elsewhere, clear) */
function ack(m){var t=$("#toast");t.classList.add("ok");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on");t.classList.remove("ok")},2200)}'''
assert s.count(a3)==1, "toast fn"
s=s.replace(a3,b3)

# 3. the four calculator buttons answer with a tick
a4='''  else if(a==="copy"&&c){copyText(calcText(c)).then(function(ok){toast(ok?"Result copied":"Copy failed")})}'''
b4='''  else if(a==="copy"&&c){copyText(calcText(c)).then(function(ok){ok?ack("Result copied"):toast("Copy failed. Select the result and copy it by hand")})}'''
assert s.count(a4)==1, "copy"
s=s.replace(a4,b4)
for old,new in [('    toast("Added to Plan");','    ack("Added to Plan");'),
                ('toast("Added to summary")','ack("Added to summary")'),
                ('    toast("Added to case notes");','    ack("Added to case notes");')]:
    assert s.count(old)==1, old
    s=s.replace(old,new)

# 4. other buttons whose effect is off-screen get the same answer
a5='''  else if(a==="copy-json"){copyText(payload()).then(function(ok){if(ok){markBackup();renderBk();toast("Copied")}else toast("Copy failed. Use the download button")})}'''
b5='''  else if(a==="copy-json"){copyText(payload()).then(function(ok){if(ok){markBackup();renderBk();ack("Backup copied")}else toast("Copy failed. Use the download button")})}'''
if s.count(a5)==1: s=s.replace(a5,b5)
a6='''  else if(a==="copyport"){copyText(portfolioText()).then(function(ok){toast(ok?"Portfolio copied":"Copy failed")})}'''
b6='''  else if(a==="copyport"){copyText(portfolioText()).then(function(ok){ok?ack("Portfolio copied"):toast("Copy failed")})}'''
if s.count(a6)==1: s=s.replace(a6,b6)
a7='''  else if(a==="hocopyraw"){copyText(window._hoRaw||"").then(function(ok){toast(ok?"Link copied. Open the app and paste it in Settings > Receive a handover":"Copy failed")})}'''
b7='''  else if(a==="hocopyraw"){copyText(window._hoRaw||"").then(function(ok){ok?ack("Link copied. Paste it in Settings > Receive a handover"):toast("Copy failed")})}'''
if s.count(a7)==1: s=s.replace(a7,b7)

s=s.replace('2.16.145','2.16.146')
open(p,'w').write(s)
print("patched 2.16.146", "| copy-json:", a5 in open(p).read() if False else "done")
