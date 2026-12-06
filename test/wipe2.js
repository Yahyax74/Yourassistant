const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const js=async(pg,sel)=>{const ok=await pg.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.click();return true},sel);if(!ok)throw new Error('missing '+sel)};
let pass=0,fail=0;const ck=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,200)+']':''));ok?pass++:fail++};
const mk=n=>Array.from({length:n},(_,i)=>({id:'c'+i,tag:'C'+i,cc:'Cough',dx:'pneumonia',date:'2026-11-0'+(1+i%9),created:i,status:'Open'}));
const snaps=pg=>pg.evaluate(()=>new Promise(res=>{const r=indexedDB.open('wardlog-safe',1);
  r.onsuccess=()=>{const q=r.result.transaction('snaps','readonly').objectStore('snaps').getAll();
    q.onsuccess=()=>res((q.result||[]).map(s=>({t:s.t,n:s.n,why:s.why,pin:!!s.pin,keep:!!s.keep,len:(s.data||'').length})));q.onerror=()=>res([])};
  r.onerror=()=>res([])}));
const wipe=async p=>{await js(p,'nav [data-tab="bk"]');await sleep(700);await js(p,'[data-act="wipe"]');await sleep(400);
  await p.evaluate(()=>{const i=document.getElementById('fsin');i.value='DELETE';i.dispatchEvent(new Event('input',{bubbles:true}))});
  await sleep(150);await js(p,'#fsok');await sleep(1500)};
(async()=>{await new Promise(r=>srv.listen(8172,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800,deviceScaleFactor:2}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8172/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(n=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');localStorage.setItem('wardlog.v1',JSON.stringify(n))},mk(60));
 await p.reload({waitUntil:'domcontentloaded'});await sleep(900);

 /* the two promises, before anything is pressed */
 const card=await p.evaluate(()=>{document.querySelector('nav [data-tab="bk"]').click();return 1});
 await sleep(800);
 const settings=await p.evaluate(()=>document.getElementById('v-bk').innerText);
 ck('S1 the Delete all card says the safety copies go too',/Delete all cases/i.test(settings)&&/automatic safety copies/i.test(settings),settings.split('\n').filter(l=>/safety copies/i.test(l)).join(' | ').slice(0,200));
 const help=await p.evaluate(()=>document.getElementById('v-bk').textContent);
 const hi=help.indexOf('How many are kept');
 ck('S2 the safety-copy help says one full copy survives Delete all',/Delete all keeps one full copy/i.test(help),help.slice(hi,hi+200));

 /* the confirm names the copy before it happens */
 await js(p,'[data-act="wipe"]');await sleep(400);
 const body=await p.evaluate(()=>document.getElementById('fsheet').innerText);
 ck('W1 the confirm names both copies and says the safety copies go too',/saves one full copy of every case in Settings > Automatic safety copies/i.test(body)&&/downloads a backup file/i.test(body)&&/automatic safety copies made from them/i.test(body),body.replace(/\n/g,' | ').slice(0,260));
 await js(p,'#fscn');await sleep(300);

 /* 60 cases, more than Recently deleted can hold */
 await wipe(p);
 const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length);
 const tr=await p.evaluate(()=>JSON.parse(localStorage.getItem('wardlog.trash')||'[]').length);
 const sn=await snaps(p);
 ck('W2 the cases are gone',st===0,'left='+st);
 ck('W3 Recently deleted took only its 50',tr===50,'trash='+tr);
 const pre=sn.filter(s=>/before Delete all/i.test(s.why||''));
 ck('W4 one full copy of all 60 was kept, pinned',pre.length===1&&pre[0].n===60&&pre[0].pin,'snaps='+JSON.stringify(sn));
 ck('W5 the older safety copies are gone',sn.length===1,'snaps='+sn.length);
 const tst=await p.evaluate(()=>document.getElementById('toast').textContent);
 ck('W6 the toast says where the copy is',/Full copy of 60 in Settings > Automatic safety copies/.test(tst),tst);

 /* the recovery path exists after a reload, and it works */
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1000);
 await js(p,'nav [data-tab="bk"]');await sleep(900);
 const listTxt=await p.evaluate(()=>{const d=document.querySelector('details[data-fold="snaps"]');if(d)d.open=true;return new Promise(r=>setTimeout(()=>r(document.getElementById('snaplist')?document.getElementById('snaplist').innerText:''),400))});
 ck('W7 the copy is listed in Automatic safety copies after a reload',/60 cases/.test(listTxt)&&/before Delete all/.test(listTxt),listTxt.replace(/\n/g,' | ').slice(0,180));
 await js(p,'#snaplist [data-sact="snaprestore"]');await sleep(1200);
 const back=await p.evaluate(()=>JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length);
 ck('W8 Restore brings all 60 back',back===60,'cases='+back);

 /* if the copy cannot be written, nothing is deleted */
 const p2=await b.newPage();p2.on('pageerror',e=>errs.push(String(e)));
 await p2.evaluateOnNewDocument(()=>{try{indexedDB.open=function(){throw new Error('storage blocked')}}catch(e){}});
 await p2.goto('http://localhost:8172/index.html',{waitUntil:'domcontentloaded'});
 await p2.evaluate(n=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');localStorage.setItem('wardlog.v1',JSON.stringify(n))},mk(5));
 await p2.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await wipe(p2);
 const kept=await p2.evaluate(()=>JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length);
 const t2=await p2.evaluate(()=>document.getElementById('toast').textContent);
 ck('W9 a failed full copy refuses the delete',kept===5&&/nothing was deleted/i.test(t2),'cases='+kept+' toast='+t2);

 /* the file download is additive: if the browser blocks it, the wipe still runs on the verified store copy */
 const p4=await b.newPage();p4.on('pageerror',e=>errs.push(String(e)));
 await p4.goto('http://localhost:8172/index.html',{waitUntil:'domcontentloaded'});
 await p4.evaluate(n=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');localStorage.setItem('wardlog.v1',JSON.stringify(n))},mk(3));
 await p4.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await p4.evaluate(()=>{URL.createObjectURL=function(){throw new Error('downloads blocked')}});
 await wipe(p4);
 const gone=await p4.evaluate(()=>JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length);
 const sn4=await snaps(p4);
 ck('W10 a blocked file download does not stop the wipe',gone===0&&sn4.filter(x=>/before Delete all/i.test(x.why||'')).length===1,'cases='+gone+' snaps='+JSON.stringify(sn4));

 /* the file copy really lands, with every case in it */
 const p5=await b.newPage();p5.on('pageerror',e=>errs.push(String(e)));
 const cl=await p5.target().createCDPSession();
 try{await cl.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:'/tmp/yl/dl'})}catch(e){await cl.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:'/tmp/yl/dl'})}
 fs.mkdirSync('/tmp/yl/dl',{recursive:true});fs.readdirSync('/tmp/yl/dl').forEach(f=>fs.unlinkSync('/tmp/yl/dl/'+f));
 await p5.goto('http://localhost:8172/index.html',{waitUntil:'domcontentloaded'});
 await p5.evaluate(n=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');localStorage.setItem('wardlog.v1',JSON.stringify(n))},mk(3));
 await p5.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await wipe(p5);await sleep(1200);
 const files=fs.readdirSync('/tmp/yl/dl');
 let inFile=null;try{inFile=JSON.parse(fs.readFileSync('/tmp/yl/dl/'+files[0],'utf8')).cases.length}catch(e){}
 ck('W11 the backup file lands with every case in it',files.length===1&&/^yourlog-before-delete-all-.*\.json$/.test(files[0])&&inFile===3,files.join(',')+' cases='+inFile);

 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
