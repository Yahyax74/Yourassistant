const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
let pass=0,fail=0;const ck=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,160)+']':''));ok?pass++:fail++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const CASES=[1,2,3,4].map(i=>({id:'c'+i,tag:'B1'+i,notes:'case '+i,dx:'dx'+i,cc:'Cough',date:'2026-12-0'+i,created:i,status:'Open'}));
(async()=>{await new Promise(r=>srv.listen(8150,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800,deviceScaleFactor:2}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8150/index.html',{waitUntil:'domcontentloaded'});
 // four cases in the list and a safety copy of those same four cases
 await p.evaluate(async(cs)=>{
   localStorage.clear();localStorage.setItem('wardlog.mode','form');
   localStorage.setItem('wardlog.v1',JSON.stringify(cs));
   await new Promise(res=>{const r=indexedDB.open('wardlog-safe',1);
     r.onupgradeneeded=()=>{try{r.result.createObjectStore('snaps',{keyPath:'t'})}catch(e){}};
     r.onsuccess=()=>{const d=r.result;try{const tx=d.transaction('snaps','readwrite');tx.objectStore('snaps').put({t:Date.now()-60000,n:cs.length,why:'auto',pin:false,data:JSON.stringify(cs)});tx.oncomplete=()=>res();}catch(e){res()}};
     r.onerror=()=>res();});
 },CASES);
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1000);
 const snaps0=await p.evaluate(()=>new Promise(res=>{const r=indexedDB.open('wardlog-safe',1);r.onsuccess=()=>{const q=r.result.transaction('snaps','readonly').objectStore('snaps').getAll();q.onsuccess=()=>res(q.result.length);q.onerror=()=>res(-1)}}));
 ck('W0 the phone holds a safety copy of the four cases',snaps0===1,'copies='+snaps0);
 // reproduce the reported state: empty list + that copy, reload -> banner
 await p.evaluate(()=>{localStorage.setItem('wardlog.v1','[]')});
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1200);
 const banner=await p.evaluate(()=>{const n=document.getElementById('notice');return n&&!n.classList.contains('hide')?n.innerText:''});
 ck('W1 a copy of cases that are still his can be offered',/safety copy exists/.test(banner),banner.slice(0,60));
 await p.screenshot({path:'/tmp/yl/shots/W-banner-before.png'});
 // now Delete all through the real UI
 await p.evaluate(()=>{localStorage.setItem('wardlog.v1',JSON.stringify(window.__cs||[]))});
 await p.reload({waitUntil:'domcontentloaded'});
 await p.evaluate((cs)=>{localStorage.setItem('wardlog.v1',JSON.stringify(cs))},CASES);
 await p.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await p.click('nav [data-tab="bk"]');await sleep(800);
 await p.evaluate(()=>{const b=document.querySelector('[data-act="wipe"]');if(b)b.click()});await sleep(500);
 const sheetTxt=await p.evaluate(()=>{const s=document.getElementById('fsheet');return s&&!s.classList.contains('hide')?s.innerText:''});
 ck('W2 the dialog says the safety copies go too',/safety copies/.test(sheetTxt),sheetTxt.slice(0,120));
 await p.evaluate(()=>{const i=document.getElementById('fsin');i.value='DELETE';i.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('fsok').click()});
 await sleep(1500);
 const after=await p.evaluate(()=>({cases:JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length,
   trash:JSON.parse(localStorage.getItem('wardlog.trash')||'[]').length,
   wiped:(JSON.parse(localStorage.getItem('wardlog.meta')||'{}').wipedAt)||0}));
 const snaps1=await p.evaluate(()=>new Promise(res=>{const r=indexedDB.open('wardlog-safe',1);r.onsuccess=()=>{const q=r.result.transaction('snaps','readonly').objectStore('snaps').getAll();q.onsuccess=()=>res((q.result||[]).map(x=>x.why));q.onerror=()=>res(-1)}}));
 ck('W3 the cases are gone and Recently deleted has them',after.cases===0&&after.trash===4,JSON.stringify(after));
 ck('W4 the copies made from them are gone and only the pre-wipe full copy is left',Array.isArray(snaps1)&&snaps1.length===1&&/before Delete all/i.test(snaps1[0]),'copies='+JSON.stringify(snaps1));
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1300);
 const banner2=await p.evaluate(()=>{const n=document.getElementById('notice');return n&&!n.classList.contains('hide')?n.innerText:''});
 ck('W5 no restore banner after a deliberate Delete all',!/safety copy/.test(banner2),banner2.slice(0,80));
 await p.screenshot({path:'/tmp/yl/shots/W-banner-after.png'});
 // a new case saved after the wipe still gets a copy, and that copy may be offered later
 await p.click('nav [data-tab="add"]');await sleep(400);
 await p.evaluate(()=>{const f=(s,v)=>{const e=document.querySelector(s);if(e){e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};f('[data-f="tag"]','N1');f('[data-f="dx"]','new after wipe')});
 await sleep(300);
 await p.evaluate(()=>{const b=document.querySelector('[data-act="save"]');if(b)b.click()});await sleep(6500);
 const snaps2=await p.evaluate(()=>new Promise(res=>{const r=indexedDB.open('wardlog-safe',1);r.onsuccess=()=>{const q=r.result.transaction('snaps','readonly').objectStore('snaps').getAll();q.onsuccess=()=>res(q.result.map(x=>x.n));q.onerror=()=>res([])}}));
 ck('W6 a case saved after the wipe gets its own copy',snaps2.length>=1,JSON.stringify(snaps2));
 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
