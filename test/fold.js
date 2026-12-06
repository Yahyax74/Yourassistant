const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
let pass=0,fail=0;const ck=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,160)+']':''));ok?pass++:fail++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const CASES=[1,2,3].map(i=>({id:'c'+i,tag:'B1'+i,notes:'case '+i,dx:'dx'+i,cc:'Cough',date:'2026-12-0'+i,created:i,status:'Open'}));
(async()=>{await new Promise(r=>srv.listen(8151,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800,deviceScaleFactor:2}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8151/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(async(cs)=>{
   localStorage.clear();localStorage.setItem('wardlog.mode','form');
   localStorage.setItem('wardlog.v1',JSON.stringify(cs));
   localStorage.setItem('wardlog.trash',JSON.stringify([{t:Date.now()-3600e3,c:cs[0]},{t:Date.now()-7200e3,c:cs[1]}]));
   localStorage.setItem('wardlog.draft',JSON.stringify({t:Date.now(),draft:{id:'',tasks:[],date:'2026-12-05',tag:'',tags:'',age:'',sex:'',setting:'Ward',cc:'',ccOther:'',chk:[],qa:{},hs:{},cu:{},pcs:{},dn:'',du:'Days',pm:{},ps:{},meds:'',fh:'',fht:'',pl:'',pi:'',v:{},vn:false,ru:'mg/dL',plan:[],pdone:[],fu:[],outcome:'',dx:'',role:'',status:'Open',notes:'unsaved draft text',sc:[],ddx:['','',''],fdx:'',lp:'',rd:[],alt:{}}}));
   await new Promise(res=>{const r=indexedDB.open('wardlog-safe',1);
     r.onupgradeneeded=()=>{try{r.result.createObjectStore('snaps',{keyPath:'t'})}catch(e){}};
     r.onsuccess=()=>{const d=r.result;try{const tx=d.transaction('snaps','readwrite');tx.objectStore('snaps').put({t:Date.now()-60000,n:3,why:'auto',pin:false,data:JSON.stringify(cs)});tx.oncomplete=()=>res();}catch(e){res()}};
     r.onerror=()=>res();});
 },CASES);
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1000);
 await p.click('nav [data-tab="bk"]');await sleep(1200);
 const folded=await p.evaluate(()=>["snaps","trash","drafts"].map(k=>{const d=document.querySelector('details[data-fold="'+k+'"]');return k+':'+(d?(d.open?'open':'folded'):'missing')+':'+(document.getElementById('cnt-'+k)||{}).textContent}).join(' | '));
 ck('C1 all three cards are folded with a count on the summary',/snaps:folded:1/.test(folded)&&/trash:folded:2/.test(folded)&&/drafts:folded:1/.test(folded),folded);
 await p.screenshot({path:'/tmp/yl/shots/settings-folded.png'});
 // open one and check it remembers
 await p.evaluate(()=>{const d=document.querySelector('details[data-fold="drafts"]');d.open=true;d.dispatchEvent(new Event('toggle'))});
 await sleep(400);
 await p.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await p.click('nav [data-tab="bk"]');await sleep(900);
 const again=await p.evaluate(()=>{const d=document.querySelector('details[data-fold="drafts"]');return d?d.open:null});
 ck('C2 the open card stays open after a reload',again===true,String(again));
 await p.evaluate(()=>{const d=document.querySelector('details[data-fold="drafts"]');if(d)d.scrollIntoView({block:'center'})});await sleep(300);
 await p.screenshot({path:'/tmp/yl/shots/settings-one-open.png'});
 // two-step clear on drafts
 await p.evaluate(()=>{const b=document.querySelector('[data-clear="drafts"]');if(b)b.click()});await sleep(300);
 const armed=await p.evaluate(()=>{const b=document.querySelector('[data-clear="drafts"]');return {t:b.textContent,arm:b.dataset.armed}});
 ck('C3 the clear button asks for a second tap in place',armed.arm==="1"&&/again/.test(armed.t),JSON.stringify(armed));
 const stillThere=await p.evaluate(()=>!!localStorage.getItem('wardlog.draft'));
 ck('C4 one tap deletes nothing',stillThere===true,String(stillThere));
 await p.evaluate(()=>{const b=document.querySelector('[data-clear="drafts"]');if(b)b.click()});await sleep(700);
 const gone=await p.evaluate(()=>({d:localStorage.getItem('wardlog.draft'),h:localStorage.getItem('wardlog.draftHist'),cnt:(document.getElementById('cnt-drafts')||{}).textContent}));
 ck('C5 the second tap deletes every draft',!gone.d&&!gone.h&&gone.cnt==='0',JSON.stringify(gone));
 // clear recently deleted
 await p.evaluate(()=>{const d=document.querySelector('details[data-fold="trash"]');if(d)d.open=true;const b=document.querySelector('[data-clear="trash"]');if(b)b.click()});await sleep(300);
 await p.evaluate(()=>{const b=document.querySelector('[data-clear="trash"]');if(b)b.click()});await sleep(700);
 const tr=await p.evaluate(()=>({t:localStorage.getItem('wardlog.trash'),cnt:(document.getElementById('cnt-trash')||{}).textContent}));
 ck('C6 emptying Recently deleted works the same way',!tr.t&&tr.cnt==='0',JSON.stringify(tr));
 // clear safety copies
 await p.evaluate(()=>{const d=document.querySelector('details[data-fold="snaps"]');if(d)d.open=true;const b=document.querySelector('[data-clear="snaps"]');if(b)b.click()});await sleep(300);
 await p.evaluate(()=>{const b=document.querySelector('[data-clear="snaps"]');if(b)b.click()});await sleep(1200);
 const sn=await p.evaluate(()=>new Promise(res=>{const r=indexedDB.open('wardlog-safe',1);r.onsuccess=()=>{const q=r.result.transaction('snaps','readonly').objectStore('snaps').getAll();q.onsuccess=()=>res(q.result.length);q.onerror=()=>res(-1)}}));
 ck('C7 deleting safety copies empties them',sn===0,'copies='+sn);
 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
