p='/tmp/yl/test/press.js'
s=open(p).read()
old=s[s.index(' // pick a calculator and answer its inputs'):s.index(" ck('P1 the four buttons are on screen'")]
new=''' // pick a calculator and give it numbers so a result exists
 await p.evaluate(()=>{const b=document.querySelector('#ccsheet [data-calc="open"]');if(b)b.click()});await sleep(800);
 const fill=async(v)=>{await p.evaluate((val)=>{
   const sels=[].slice.call(document.querySelectorAll('#ccsheet [data-calc="sel"]'));const seen={};
   sels.forEach(b=>{const k=b.dataset.k;if(!seen[k]){seen[k]=1;b.click()}});
   const ins=[].slice.call(document.querySelectorAll('#ccsheet input'));
   ins.forEach(i=>{if(i.type==="checkbox")return;i.value=val;i.dispatchEvent(new Event("input",{bubbles:true}));i.dispatchEvent(new Event("change",{bubbles:true}))});
 },v);await sleep(900)};
 await fill("70");
 let btns=await p.evaluate(()=>[].slice.call(document.querySelectorAll('#ccsheet [data-calc]')).map(b=>b.dataset.calc));
 if(btns.indexOf('addplan')<0){
   await p.evaluate(()=>{const b=document.querySelector('#ccsheet [data-calc="open"]');if(b)b.click()});await sleep(600);
   await fill("1.7");
   btns=await p.evaluate(()=>[].slice.call(document.querySelectorAll('#ccsheet [data-calc]')).map(b=>b.dataset.calc));
 }
'''
s=s.replace(old,new)
open(p,'w').write(s)
print('ok')
