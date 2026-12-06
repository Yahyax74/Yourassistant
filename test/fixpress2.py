p='/tmp/yl/test/press.js'
s=open(p).read()
start=s.index(' // pick a calculator and give it numbers so a result exists')
end=s.index(" ck('P1 the four buttons are on screen'")
new=''' // pick a calculator and answer every field so a result exists
 await p.evaluate(()=>{const b=document.querySelector('#ccsheet [data-calc="open"]');if(b)b.click()});await sleep(900);
 async function answerAll(){
   for(let i=0;i<14;i++){
     const clicked=await p.evaluate(()=>{
       const groups=[].slice.call(document.querySelectorAll('#ccsheet .ql, #ccsheet .lbl'));
       const chips=[].slice.call(document.querySelectorAll('#ccsheet [data-calc="sel"]'));
       const on={};chips.forEach(c=>{if(c.classList.contains('on'))on[c.dataset.k]=1});
       const next=chips.filter(c=>!on[c.dataset.k])[0];
       if(next){next.click();return next.dataset.k||'?'}
       const num=[].slice.call(document.querySelectorAll('#ccsheet input')).filter(x=>x.type!=="checkbox"&&!x.value)[0];
       if(num){num.focus();num.value="70";num.dispatchEvent(new Event("input",{bubbles:true}));num.dispatchEvent(new Event("change",{bubbles:true}));return "num"}
       return "";
     });
     if(!clicked)break;
     await sleep(250);
   }
   await sleep(500);
 }
 await answerAll();
 let btns=await p.evaluate(()=>[].slice.call(document.querySelectorAll('#ccsheet [data-calc]')).map(b=>b.dataset.calc));
 if(btns.indexOf('addplan')<0){
   await p.evaluate(()=>{const b=document.querySelector('#ccsheet [data-calc="open"]');if(b)b.click()});await sleep(700);
   await answerAll();
   btns=await p.evaluate(()=>[].slice.call(document.querySelectorAll('#ccsheet [data-calc]')).map(b=>b.dataset.calc));
 }
'''
s=s[:start]+new+s[end:]
open(p,'w').write(s)
print('ok')
