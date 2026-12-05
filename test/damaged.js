const puppeteer=require('puppeteer-core');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
let pass=0,fail=0;
function ck(n,ok,i){console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,150)+']':''));ok?pass++:fail++}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(8125,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const base='http://localhost:8125/index.html';
 // seed a damaged list and a safety copy with one case
 await p.goto(base,{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.v1','{"cases":[{"id":"x1"');});
 await p.reload({waitUntil:'domcontentloaded'});await sleep(900);
 const card=await p.evaluate(()=>{const c=document.getElementById('dmgcard');return c?c.innerText:''});
 ck('D1 a damaged list is called out at boot',/could not be read/.test(card),card.slice(0,80));
 await p.screenshot({path:'/tmp/yl/shots/D1-damaged.png'});
 // try to save through the UI: must be refused and the damaged text must survive
 await p.evaluate(()=>{localStorage.setItem('wardlog.mode','form')});
 await p.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await p.click('nav [data-tab="add"]');await sleep(300);
 await p.evaluate(()=>{const el=document.querySelector('[data-f="notes"]');el.focus();el.value='new case';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))});
 await sleep(200);
 await p.evaluate(()=>{const b=[].slice.call(document.querySelectorAll('#v-add button')).filter(x=>/^save/i.test(x.innerText.trim()))[0];if(b)b.click()});
 await sleep(900);
 const raw=await p.evaluate(()=>localStorage.getItem('wardlog.v1'));
 const still=await p.evaluate(()=>{const c=document.getElementById('dmgcard');return !!c});
 ck('D2 saving over a damaged list does not touch it',raw==='{"cases":[{"id":"x1"',raw);
 ck('D2b the warning is still on screen',still,String(still));
 await p.screenshot({path:'/tmp/yl/shots/D1b-damaged-save-blocked.png'});
 // typed confirmation gates the button
 await p.evaluate(()=>{const b=document.querySelector('[data-dmg="start"]');if(b)b.click()});
 await sleep(300);
 const gate=await p.evaluate(()=>{const i=document.getElementById('dmgtype'),o=document.getElementById('dmgok');
   const before=o?o.disabled:null;i.value='DELET';i.dispatchEvent(new Event('input',{bubbles:true}));const mid=o.disabled;
   i.value='DELETE';i.dispatchEvent(new Event('input',{bubbles:true}));return {before,mid,after:o.disabled}});
 ck('D4 the button stays disabled until DELETE is typed',gate.before===true&&gate.mid===true&&gate.after===false,JSON.stringify(gate));
 await p.screenshot({path:'/tmp/yl/shots/D2-typed-delete.png'});
 await p.evaluate(()=>document.getElementById('dmgok').click());await sleep(400);
 const after=await p.evaluate(()=>({raw:localStorage.getItem('wardlog.v1'),kept:Object.keys(localStorage).filter(k=>k.indexOf('wardlog.damaged.')===0).length,card:!!document.getElementById('dmgcard')}));
 ck('D5 confirming starts an empty list and keeps the damaged copy',after.raw==='[]'&&after.kept===1&&!after.card,JSON.stringify(after));
 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
