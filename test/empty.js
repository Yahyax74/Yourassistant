const puppeteer=require('puppeteer-core');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
let pass=0,fail=0;
function ck(n,ok,info){console.log((ok?'PASS ':'FAIL ')+n+(info!==undefined?'  ['+String(info).slice(0,160)+']':''));ok?pass++:fail++}
(async()=>{
 await new Promise(r=>srv.listen(8124,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800}});
 const p=await b.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const base='http://localhost:8124/index.html';
 async function fresh(){await p.goto(base,{waitUntil:'domcontentloaded'});await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()});await p.reload({waitUntil:'domcontentloaded'});await new Promise(r=>setTimeout(r,700));}
 async function st(){return p.evaluate(()=>({d:localStorage.getItem('wardlog.draft'),h:localStorage.getItem('wardlog.draftHist'),
   note:(document.getElementById('draftnote')||{}).innerText||''}))}
 async function tab(t){await p.evaluate(t=>{try{setTab(t)}catch(e){document.querySelector('[data-tab="'+t+'"]').click()}},t);await new Promise(r=>setTimeout(r,400));}

 await fresh();
 // A: untouched form
 await tab('add');await new Promise(r=>setTimeout(r,1800));
 let s=await st();ck('E1 untouched form stores no draft',!s.d,s.d);ck('E2 untouched form lists no draft',!s.h||s.h==='[]',s.h);
 await tab('cases');await new Promise(r=>setTimeout(r,600));
 s=await st();ck('E3 leaving an untouched form shows no notice',!/Draft/.test(s.note),s.note);
 await tab('add');await new Promise(r=>setTimeout(r,600));
 s=await st();ck('E4 coming back shows no notice',!/Draft/.test(s.note),s.note);
 await p.reload({waitUntil:'domcontentloaded'});await new Promise(r=>setTimeout(r,1200));
 s=await st();ck('E5 reload after an untouched form shows no notice',!/Draft/.test(s.note),s.note);

 // B: one character
 await tab('add');await new Promise(r=>setTimeout(r,400));
 await p.evaluate(()=>{const t=document.querySelector(String.fromCharCode(91)+"data-f=\"notes\"]");t.focus();t.value="a";t.dispatchEvent(new Event("input",{bubbles:true}));t.dispatchEvent(new Event("change",{bubbles:true}))});
 await new Promise(r=>setTimeout(r,1800));
 s=await st();ck('E6 one character stores a draft',!!s.d&&/a/.test(s.d||''),s.d&&s.d.slice(0,60));
 await tab('cases');await new Promise(r=>setTimeout(r,600));
 s=await st();ck('E7 one character shows the draft notice',/Draft/.test(s.note),s.note);

 // C: a draft already in storage that is empty gets purged
 await fresh();
 await p.evaluate(()=>{const b={};localStorage.setItem('wardlog.draft',JSON.stringify({t:Date.now(),draft:b}));
   localStorage.setItem('wardlog.draftHist',JSON.stringify([{t:Date.now(),draft:b}]))});
 await p.reload({waitUntil:'domcontentloaded'});await new Promise(r=>setTimeout(r,1200));
 s=await st();ck('E8 an empty draft in storage is purged',!s.d,s.d);
 ck('E9 an empty draft in the list is purged',!s.h||s.h==='[]',s.h);
 ck('E10 no notice for a purged empty draft',!/Draft/.test(s.note),s.note);

 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');if(fail)console.log('FAILED: '+fail);
 await b.close();srv.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
