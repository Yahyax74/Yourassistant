const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const js=async(pg,sel)=>{const ok=await pg.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.click();return true},sel);if(!ok)throw new Error('missing '+sel)};
let pass=0,fail=0;const ck=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,220)+']':''));ok?pass++:fail++};
const mk=n=>Array.from({length:n},(_,i)=>({id:'c'+i,tag:'C'+i,cc:'Cough',dx:'pneumonia',date:'2026-11-0'+(1+i%9),created:i,status:'Open'}));
const snaps=pg=>pg.evaluate(()=>new Promise(res=>{const r=indexedDB.open('wardlog-safe',1);
  r.onsuccess=()=>{const q=r.result.transaction('snaps','readonly').objectStore('snaps').getAll();
    q.onsuccess=()=>res((q.result||[]).map(s=>({t:s.t,n:s.n,why:s.why})));q.onerror=()=>res([])};
  r.onerror=()=>res([])}));
const openSettings=async p=>{await js(p,'nav [data-tab="bk"]');await sleep(800)};
const tap=async p=>{await js(p,'[data-clear="cases"]');await sleep(300)};
const counts=p=>p.evaluate(()=>({cases:JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length,
  trash:JSON.parse(localStorage.getItem('wardlog.trash')||'[]').length,
  label:(document.querySelector('[data-clear="cases"]')||{}).textContent,
  toast:document.getElementById('toast').textContent}));
(async()=>{await new Promise(r=>srv.listen(8172,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800,deviceScaleFactor:2}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8172/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(n=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');localStorage.setItem('wardlog.v1',JSON.stringify(n))},mk(60));
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1000);
 await openSettings(p);

 /* the card tells the truth, including the drop past 50 */
 const card=await p.evaluate(()=>{const hs=[].slice.call(document.querySelectorAll('#v-bk h2'));const h=hs.filter(x=>/Delete all cases/i.test(x.textContent))[0];return h?h.closest('.card').innerText:''});
 ck('S1 the card says the cases go to Recently deleted and the safety copies do not',/moves to Recently deleted/i.test(card)&&/until you empty it/i.test(card)&&/safety copies are deleted now/i.test(card),card.replace(/\n/g,' | ').slice(0,220));
 ck('S2 the Delete all card says in one line which cases will not fit',/You have 60 cases, and Recently deleted shows the last 50: the oldest 10 will not be kept/i.test(card),card.replace(/\n/g,' | ').slice(0,260));
 const note=await p.evaluate(()=>{const d=document.querySelector('details[data-fold="trash"]');
   if(!d)return null;const n=d.nextElementSibling;const r=n?n.getBoundingClientRect():null;
   return {closed:!d.open,text:n?n.innerText:'',h:r?Math.round(r.height):0}});
 ck('S3 the 50 note is visible under Recently deleted while the card is folded',!!note&&note.closed&&note.h>0&&/last 50 deleted cases/i.test(note.text),JSON.stringify(note));
 ck('S4 the button is a two-tap button, not a dialog',await p.evaluate(()=>!!document.querySelector('[data-clear="cases"]')&&!document.querySelector('[data-act="wipe"]')));

 /* first tap only arms it */
 await tap(p);
 const a1=await counts(p);
 ck('W1 the first tap deletes nothing and asks for a second',a1.cases===60&&/Tap again to delete all/.test(a1.label||''),JSON.stringify(a1));
 ck('W2 arming says nothing about a cap',!/will not be kept|holds 50/i.test(a1.toast||''),a1.toast);

 /* second tap does it */
 await tap(p);
 const a2=await counts(p);
 ck('W3 the second tap sends every case to Recently deleted, capped at 50',a2.cases===0&&a2.trash===50,JSON.stringify(a2));
 ck('W4 nothing extra was written as a safety copy',(await snaps(p)).length===0,JSON.stringify(await snaps(p)));
 ck('W5 the toast says where they are',/newest 50 are in Settings > Recently deleted/i.test(a2.toast||''),a2.toast);

 /* no nag after a deliberate delete */
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1300);
 const banner=await p.evaluate(()=>{const n=document.getElementById('notice');return n&&!n.classList.contains('hide')?n.innerText:''});
 ck('W6 no restore banner after a deliberate Delete all',!/safety copy/i.test(banner),banner.slice(0,80));

 /* emptying Recently deleted is what makes it permanent */
 await openSettings(p);
 await p.evaluate(()=>{const d=document.querySelector('details[data-fold="trash"]');if(d)d.open=true});await sleep(500);
 const listed=await p.evaluate(()=>{const e=document.getElementById('triplist');return e?e.querySelectorAll('[data-sact="untrash"]').length:0});
 ck('W7 Recently deleted lists the 50 it kept',listed===50,'rows='+listed);
 await js(p,'[data-clear="trash"]');await sleep(200);await js(p,'[data-clear="trash"]');await sleep(600);
 const t2=await p.evaluate(()=>JSON.parse(localStorage.getItem('wardlog.trash')||'[]').length);
 ck('W8 emptying Recently deleted makes them gone for good',t2===0,'trash='+t2);

 /* under the cap: no warning line, everything is kept */
 const p2=await b.newPage();p2.on('pageerror',e=>errs.push(String(e)));
 await p2.goto('http://localhost:8172/index.html',{waitUntil:'domcontentloaded'});
 await p2.evaluate(n=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');localStorage.setItem('wardlog.v1',JSON.stringify(n))},mk(3));
 await p2.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await openSettings(p2);
 const card2=await p2.evaluate(()=>{const hs=[].slice.call(document.querySelectorAll('#v-bk h2'));const h=hs.filter(x=>/Delete all cases/i.test(x.textContent))[0];return h?h.closest('.card').innerText:''});
 ck('W9 no drop line when the cases fit',/moves to Recently deleted/i.test(card2)&&!/will not be kept/i.test(card2),card2.replace(/\n/g,' | ').slice(0,160));
 await tap(p2);await tap(p2);
 const b2=await counts(p2);
 ck('W10 all three land in Recently deleted, and the toast does not mention a cap',b2.cases===0&&b2.trash===3&&/They are in Settings > Recently deleted/.test(b2.toast||''),JSON.stringify(b2));

 /* the arm times out, so a tap five seconds later cannot finish the job */
 const p3=await b.newPage();p3.on('pageerror',e=>errs.push(String(e)));
 await p3.goto('http://localhost:8172/index.html',{waitUntil:'domcontentloaded'});
 await p3.evaluate(n=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');localStorage.setItem('wardlog.v1',JSON.stringify(n))},mk(2));
 await p3.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await openSettings(p3);
 await tap(p3);await sleep(5600);
 const c3=await counts(p3);
 ck('W11 the arm expires after five seconds and the label comes back',c3.cases===2&&/Delete all cases/.test(c3.label||''),JSON.stringify(c3));
 await tap(p3);
 const c4=await counts(p3);
 ck('W12 a tap after the arm expired only arms it again',c4.cases===2&&/Tap again/.test(c4.label||''),JSON.stringify(c4));

 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
