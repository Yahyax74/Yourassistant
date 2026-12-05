p='/tmp/yl/test/wipe.js'
s=open(p).read()
s=s.replace("""const dlg=await pg.evaluate(()=>document.body.innerText);
check("W2 the dialog says what it deletes", /safety copies/i.test(dlg), dlg.replace(/\\n/g," | ").slice(0,120));""",
"""const dlg=await pg.evaluate(()=>{const c=document.getElementById("chsheet");return (c&&!c.classList.contains("hide")?c.innerText:"(no sheet)")});
check("W2 the dialog says what it deletes", /safety copies/i.test(dlg), dlg.replace(/\\n/g," | ").slice(0,140));""")
s=s.replace("""await sleep(4000);
pg=await ctx.newPage();
await pg.goto("http://localhost:"+PORT+"/index.html",{waitUntil:"networkidle2"});
await sleep(1200);""",
"""await sleep(4000);
try{await pg.waitForFunction(()=>!!document.querySelector("nav"),{timeout:10000})}catch(e){console.log("no nav after wipe:",e.message)}
await sleep(800);""")
open(p,'w').write(s)
print("ok")
