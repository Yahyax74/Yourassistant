const puppeteer=require('puppeteer-core');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
let pass=0,fail=0;
function ck(n,ok,i){console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,170)+']':''));ok?pass++:fail++}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(8126,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const base='http://localhost:8126/index.html';
 await p.goto(base,{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form')});
 await p.reload({waitUntil:'domcontentloaded'});await sleep(800);
 const txt=async s=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText:''},s);
 // empty: no draft row
 await p.click('nav [data-tab="bk"]');await sleep(500);await p.evaluate(()=>{const d=document.querySelector('details[data-fold="drafts"]');if(d){d.open=true;d.dispatchEvent(new Event('toggle'))}});await sleep(300);
 let d=await txt('#draftlist');
 ck('S1 Settings lists no draft when nothing was written',/No drafts/.test(d),d);
 // write one draft, park it
 await p.click('nav [data-tab="add"]');await sleep(300);
 await p.evaluate(()=>{const el=document.querySelector('[data-f="notes"]');el.focus();el.value='chest pain, rule out ACS';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))});
 await sleep(200);
 await p.click('nav [data-tab="lib"]');await sleep(600);
 await p.click('nav [data-tab="bk"]');await sleep(600);await p.evaluate(()=>{const d=document.querySelector('details[data-fold="drafts"]');if(d){d.open=true;d.dispatchEvent(new Event('toggle'))}});await sleep(300);
 d=await txt('#draftlist');
 ck('S2 Settings lists the parked draft with its text',/chest pain/.test(d),d);
 ck('S3 the entry carries a time',/6 Dec|Dec/.test(d),d);
 await p.screenshot({path:'/tmp/yl/shots/S1-settings-drafts.png',fullPage:false});
 // open it from Settings
 const opened=await p.evaluate(()=>{const b=document.querySelector('[data-dr="open"]');if(!b)return false;b.click();return true});
 await sleep(700);
 const formTxt=await p.evaluate(()=>{const el=document.querySelector('[data-f="notes"]');return el?el.value:'(no form)'});
 ck('S4 Open from Settings puts the text back in the form',opened&&formTxt==='chest pain, rule out ACS',formTxt);
 // discard from Settings
 await p.click('nav [data-tab="lib"]');await sleep(500);
 await p.click('nav [data-tab="bk"]');await sleep(600);await p.evaluate(()=>{const d=document.querySelector('details[data-fold="drafts"]');if(d){d.open=true;d.dispatchEvent(new Event('toggle'))}});await sleep(300);
 await p.evaluate(()=>{const b=document.querySelector('[data-dr="drop"]');if(b)b.click()});await sleep(400);
 const asked=await p.evaluate(()=>{const sh=document.getElementById('chsheet');return sh&&!sh.classList.contains('hide')?sh.innerText:''});
 ck('S5 Discard asks first',/Discard this draft/.test(asked),asked);
 await p.evaluate(()=>{const sh=document.getElementById('chsheet');const b=sh.querySelector('[data-ch="0"]');if(b)b.click()});await sleep(700);
 d=await txt('#draftlist');
 ck('S6 Discard removes it from Settings',/No drafts/.test(d),d);
 const stored=await p.evaluate(()=>({live:localStorage.getItem('wardlog.draft'),hist:localStorage.getItem('wardlog.draftHist')}));
 ck('S7 Discard removes it from storage too',!stored.live&&(!stored.hist||stored.hist==='[]'),JSON.stringify(stored));
 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
