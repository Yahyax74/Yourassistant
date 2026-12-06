p='/tmp/yl/test/backup.js';s=open(p).read()
s=s.replace("""const save=async()=>{await p.evaluate(()=>{const b=[].slice.call(document.querySelectorAll('#v-add button')).filter(x=>/^save/i.test(x.innerText.trim()))[0];if(b)b.click()});await sleep(1000)};""",
"""const save=async()=>{await p.click('[data-act="save"]');await sleep(1000)};""")
start=s.index(" // delete case 1 from the cases list")
end=s.index(" // draft in the form + a reading position")
s=s[:start]+""" // one case moved to Recently deleted
 await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('wardlog.v1')||'[]');if(a.length){localStorage.setItem('wardlog.trash',JSON.stringify([{t:Date.now(),c:a[0]}]));a.shift();localStorage.setItem('wardlog.v1',JSON.stringify(a))}});
 await sleep(300);
"""+s[end:]
open(p,'w').write(s)
print('ok')
