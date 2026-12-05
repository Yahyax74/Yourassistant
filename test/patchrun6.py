p='/tmp/yl/test/run.js'
s=open(p).read()
s=s.replace("""  try { await p.evaluate(() => { const b = document.querySelector('#chsheet [data-ch="0"]'); if (b) b.click(); }); } catch (e) {}""",
"""  try { await p.evaluate(() => { setTimeout(() => { const b = document.querySelector('#chsheet [data-ch="0"]'); if (b) b.click(); }, 50); }); } catch (e) {}""")
open(p,'w').write(s)
print("ok")
