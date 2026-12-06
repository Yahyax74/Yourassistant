const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const js=async(pg,sel)=>{const ok=await pg.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.click();return true},sel);if(!ok)throw new Error('missing '+sel)};
let pass=0,fail=0;const ck=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,200)+']':''));ok?pass++:fail++};
const scan=(pg,pin)=>pg.evaluate(pin=>{const hits=[];
  const walk=(st,label)=>{try{for(let i=0;i<st.length;i++){const k=st.key(i),v=st.getItem(k);
    if((k+' '+v).indexOf(pin)>-1)hits.push(label+':'+k+'='+String(v).slice(0,80))}}catch(e){}};
  walk(localStorage,'local');walk(sessionStorage,'session');
  return {hits:hits,lock:localStorage.getItem('wardlog.lock')};
},pin);
(async()=>{await new Promise(r=>srv.listen(8173,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800,deviceScaleFactor:2}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8173/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form')});
 await p.reload({waitUntil:'domcontentloaded'});await sleep(900);

 /* 1. a PIN set through the app */
 await js(p,'nav [data-tab="bk"]');await sleep(700);
 await p.evaluate(()=>{const i=document.getElementById('lkpin');i.value='4821';i.dispatchEvent(new Event('input',{bubbles:true}))});
 await js(p,'[data-xact="lkset"]');await sleep(900);
 const a=await scan(p,'4821');
 ck('L1 the PIN is not written anywhere in plain text',a.hits.length===0,a.hits.join(' | '));
 let LK={};try{LK=JSON.parse(a.lock||'{}')}catch(e){}
 ck('L2 the stored record holds a hash, not the PIN',!!LK.h&&LK.h.charAt(0)==='s'&&!('pin' in LK),a.lock);
 ck('L3 the stored record holds a salt and no PIN',JSON.stringify(Object.keys(LK).sort())==='["h","on","s","v"]'&&LK.v===2&&String(LK.s||'').length>=16,JSON.stringify(Object.keys(LK))+' s='+LK.s);
 const firstH=LK.h;

 /* 2. a legacy record with the plain PIN is migrated on boot, and still unlocks */
 await p.evaluate(()=>localStorage.setItem('wardlog.lock',JSON.stringify({on:true,pin:'1234'})));
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1200);
 const shade=await p.evaluate(()=>{const d=document.getElementById('lkshade');return !!d&&!d.classList.contains('hide')});
 ck('L4 the legacy lock still asks for the PIN',shade===true,'shade='+shade);
 const after=await scan(p,'1234');
 ck('L5 the legacy plain PIN is gone from storage',after.hits.length===0,after.hits.join(' | '));
 let LK2={};try{LK2=JSON.parse(after.lock||'{}')}catch(e){}
 ck('L6 the migrated record is a hash with no pin field',!!LK2.h&&LK2.h.charAt(0)==='s'&&!('pin' in LK2),after.lock);
 await p.evaluate(()=>{const i=document.getElementById('lkin');i.value='1234';i.dispatchEvent(new Event('input',{bubbles:true}))});
 await js(p,'#lkgo');await sleep(900);
 const open=await p.evaluate(()=>{const d=document.getElementById('lkshade');return !d||d.classList.contains('hide')});
 ck('L7 the migrated PIN still unlocks',open===true,'open='+open);
 const after2=await scan(p,'1234');
 ck('L8 unlocking did not put the PIN back in storage',after2.hits.length===0,after2.hits.join(' | '));

 /* 3. a wrong PIN is refused */
 await p.evaluate(()=>localStorage.setItem('wardlog.lock',JSON.stringify(JSON.parse(localStorage.getItem('wardlog.lock')))));
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1200);
 await p.evaluate(()=>{const i=document.getElementById('lkin');i.value='9999';i.dispatchEvent(new Event('input',{bubbles:true}))});
 await js(p,'#lkgo');await sleep(700);
 const still=await p.evaluate(()=>{const d=document.getElementById('lkshade');return !!d&&!d.classList.contains('hide')});
 ck('L9 a wrong PIN stays locked',still===true,'locked='+still);

 /* 4. a record hashed the old way (no salt) still unlocks, and is re-hashed silently at that unlock */
 const oldH=await p.evaluate(async()=>{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('yl-lock:1234'));let o='';new Uint8Array(d).forEach(b=>o+=(b<16?'0':'')+b.toString(16));return 's'+o});
 await p.evaluate(h=>localStorage.setItem('wardlog.lock',JSON.stringify({on:true,h:h,v:1})),oldH);
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1200);
 await p.evaluate(()=>{const i=document.getElementById('lkin');i.value='1234';i.dispatchEvent(new Event('input',{bubbles:true}))});
 await js(p,'#lkgo');await sleep(1000);
 const mig=await p.evaluate(()=>JSON.parse(localStorage.getItem('wardlog.lock')||'{}'));
 ck('L10 an unsalted record still unlocks and is re-hashed with a salt at that moment',!!mig.s&&mig.v===2&&mig.h!==oldH,JSON.stringify({s:mig.s,v:mig.v,same:mig.h===oldH}));
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1200);
 await p.evaluate(()=>{const i=document.getElementById('lkin');i.value='1234';i.dispatchEvent(new Event('input',{bubbles:true}))});
 await js(p,'#lkgo');await sleep(900);
 const open2=await p.evaluate(()=>{const d=document.getElementById('lkshade');return !d||d.classList.contains('hide')});
 ck('L11 the re-hashed record still unlocks with the same PIN',open2===true,'open='+open2);

 /* 5. the same PIN on a second install hashes differently */
 const p3=await b.newPage();p3.on('pageerror',e=>errs.push(String(e)));
 await p3.goto('http://localhost:8173/index.html',{waitUntil:'domcontentloaded'});
 await p3.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form')});
 await p3.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await js(p3,'nav [data-tab="bk"]');await sleep(700);
 await p3.evaluate(()=>{const i=document.getElementById('lkpin');i.value='4821';i.dispatchEvent(new Event('input',{bubbles:true}))});
 await js(p3,'[data-xact="lkset"]');await sleep(900);
 const second=JSON.parse(await p3.evaluate(()=>localStorage.getItem('wardlog.lock')));
 ck('L12 the same PIN on a second install gives a different hash',second.h!==firstH,'first='+firstH.slice(0,14)+' second='+String(second.h).slice(0,14));
 await p3.reload({waitUntil:'domcontentloaded'});await sleep(1200);
 await p3.evaluate(()=>{const i=document.getElementById('lkin');i.value='0000';i.dispatchEvent(new Event('input',{bubbles:true}))});
 await js(p3,'#lkgo');await sleep(800);
 const wrong=await p3.evaluate(()=>{const d=document.getElementById('lkshade');return !!d&&!d.classList.contains('hide')});
 ck('L13 a wrong PIN fails against the salted record',wrong===true,'locked='+wrong);

 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
