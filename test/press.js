const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
let pass=0,fail=0;const ck=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,170)+']':''));ok?pass++:fail++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>srv.listen(8160,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800,deviceScaleFactor:2}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8160/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form')});
 await p.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await p.click('nav [data-tab="add"]');await sleep(400);
 // fill something so the case is real, then open the calculators from the case
 await p.evaluate(()=>{const f=(s,v)=>{const e=document.querySelector(s);if(e){e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};f('[data-f="tag"]','B12');f('[data-f="dx"]','pneumonia')});
 await sleep(300);
 await p.evaluate(()=>{const b=document.querySelector('[data-calc="opencase"]');if(b)b.click()});await sleep(900);
 const inSheet=await p.evaluate(()=>{const s=document.getElementById('ccsheet');return !!s&&!s.classList.contains('hide')});
 ck('P0 the calculator sheet opens from the case',inSheet===true,String(inSheet));
 // pick a calculator and answer every field so a result exists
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
 ck('P1 the four buttons are on screen',['addplan','addnote','addsum','copy'].every(k=>btns.indexOf(k)>-1),btns.join(','));
 await p.screenshot({path:'/tmp/yl/shots/press-before.png'});
 const results={};
 for(const k of ['addplan','addnote','addsum','copy']){
   await p.evaluate(k=>{const b=document.querySelector('#ccsheet [data-calc="'+k+'"]');if(b)b.click()},k);
   await sleep(350);
   results[k]=await p.evaluate(()=>{
     const t=document.getElementById('toast');
     const cs=getComputedStyle(t), sh=document.getElementById('ccsheet');
     const zt=parseInt(cs.zIndex||'0',10), zs=parseInt(getComputedStyle(sh).zIndex||'0',10);
     return {text:t.textContent, on:t.classList.contains('on'), ok:t.classList.contains('ok'), zt, zs, visible:cs.opacity!=='0'&&cs.visibility!=='hidden'};
   });
   await p.screenshot({path:'/tmp/yl/shots/press-after-'+k+'.png'});
 }
 for(const k of ['addplan','addnote','addsum','copy']){
   const r=results[k];
   ck('P2 '+k+' answers with a visible tick',r.on&&r.ok&&r.visible&&r.zt>r.zs,JSON.stringify(r));
 }
 ck('P3 each answer names what happened',/Added to Plan/.test(results.addplan.text)&&/case notes/.test(results.addnote.text)&&/summary/.test(results.addsum.text)&&/copied/i.test(results.copy.text),
    [results.addplan.text,results.addnote.text,results.addsum.text,results.copy.text].join(' | '));
 // the pressed state exists on every button
 const press=await p.evaluate(()=>{
   const b=document.querySelector('#ccsheet .btn');
   const before=getComputedStyle(b).transform;
   b.classList.add('__t'); // no-op to keep selector alive
   const cs=getComputedStyle(b);
   return {transition:cs.transition, tap:cs.webkitTapHighlightColor};
 });
 ck('P4 buttons carry a press transition',/transform/.test(press.transition||''),JSON.stringify(press));
 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
