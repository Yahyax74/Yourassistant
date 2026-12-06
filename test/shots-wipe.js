const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>srv.listen(8174,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800,deviceScaleFactor:2}});
 const p=await b.newPage();
 await p.goto('http://localhost:8174/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');
   localStorage.setItem('wardlog.v1',JSON.stringify(Array.from({length:212},(_,i)=>({id:'c'+i,tag:'C'+i,cc:'Cough',dx:'pneumonia',date:'2026-11-01',created:i,status:'Open'}))))});
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1000);
 await p.evaluate(()=>document.querySelector('nav [data-tab="bk"]').click());await sleep(900);
 const card=await p.evaluateHandle(()=>{const hs=[].slice.call(document.querySelectorAll('#v-bk h2'));const h=hs.filter(x=>/Delete all cases/i.test(x.textContent))[0];return h?h.closest('.card'):null});
 if(card.asElement())await card.asElement().screenshot({path:'/tmp/yl/shots/wipe-card-360.png'});
 // the armed state
 await p.evaluate(()=>document.querySelector('[data-clear="cases"]').click());await sleep(300);
 const card2=await p.evaluateHandle(()=>{const hs=[].slice.call(document.querySelectorAll('#v-bk h2'));const h=hs.filter(x=>/Delete all cases/i.test(x.textContent))[0];return h?h.closest('.card'):null});
 if(card2.asElement())await card2.asElement().screenshot({path:'/tmp/yl/shots/wipe-armed-360.png'});
 // the note under Recently deleted, folded: wrapped so one shot holds both
 await p.evaluate(()=>{const d=document.querySelector('details[data-fold="trash"]');const n=d.nextElementSibling;
   const w=document.createElement('div');w.id='shotwrap';w.style.cssText='background:var(--bg);padding:8px 0';
   d.parentNode.insertBefore(w,d);w.appendChild(d);w.appendChild(n);w.scrollIntoView({block:'center'})});
 await sleep(500);
 const wrap=await p.$('#shotwrap');if(wrap)await wrap.screenshot({path:'/tmp/yl/shots/trash-note-360.png'});
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
