const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('/tmp/yl/test/node_modules/puppeteer-core');
const ROOT=process.env.YL_ROOT||'/tmp/yl',PORT=8185,MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const ck=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,180)+']':''));ok?pass++:fail++};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(ROOT,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(PORT,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const ctx=await b.createBrowserContext();const p=await ctx.newPage();
 await p.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:'+PORT+'/index.html',{waitUntil:'networkidle2'});
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');
   localStorage.setItem('wardlog.lb',JSON.stringify({logbooks:[{id:'lbE',name:'Emergency',place:'ED',start:'2026-10-01',end:'2026-12-31',archived:false,created:1,updated:1}],
     reqs:[{id:'rE0',lb:'lbE',title:'Trauma',target:2,notes:'Falls',type:'count',min:'',order:0,updated:1}]}));
   localStorage.setItem('wardlog.v1',JSON.stringify([{id:'c0',date:'2026-11-02',tag:'E100',cc:'Trauma',role:'Clerked',sv:'Independent',status:'Open',dx:'fracture',notes:'',created:1,updated:1,lbk:[{l:'lbE',r:'rE0',t:1}]}]))});
 await p.reload({waitUntil:'networkidle2'});await sleep(900);
 await p.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
 const click=async s=>{const ok=await p.evaluate(x=>{const e=document.querySelector(x);if(!e)return false;e.click();return true},s);await sleep(250);return ok};
 await click('nav [data-tab="log"]');await sleep(300);
 await click('[data-lb="open"][data-l="lbE"]');await click('[data-lb="more"]');

 /* P1 the dialog is fired inside the tap, not from a timer */
 const p1=await p.evaluate(()=>{let sync=false,late=false;
   window.print=function(){sync=true};
   const b=document.querySelector('[data-lb="print"]');if(b)b.click();
   const during=sync;
   setTimeout(()=>{late=sync},120);
   const pv=document.getElementById('printview');
   const txt=pv?pv.innerText:'';
   return {during:during,printing:document.body.classList.contains('printing'),txt:txt.slice(0,400)};
 });
 ck('P1 window.print is called inside the tap',p1.during===true,JSON.stringify(p1));
 ck('P2 the print page is built and the printing class is on',/Trauma|Requirement/.test(p1.txt)&&p1.printing===true,JSON.stringify(p1));

 /* P3 afterprint clears the printing state */
 await p.evaluate(()=>{window.dispatchEvent(new Event('afterprint'))});
 await sleep(200);
 const p3=await p.evaluate(()=>document.body.classList.contains('printing'));
 ck('P3 afterprint clears the printing state',p3===false,'printing='+p3);

 /* P4 when printing is blocked, the page is saved as a file and he is told */
 const p4=await p.evaluate(async()=>{
   const saved=[];const orig=HTMLAnchorElement.prototype.click;
   HTMLAnchorElement.prototype.click=function(){if(this.download)saved.push(this.download);};
   window.print=function(){throw new Error('blocked')};
   const b=document.querySelector('[data-lb="print"]');if(b)b.click();
   await new Promise(r=>setTimeout(r,150));
   HTMLAnchorElement.prototype.click=orig;
   return {saved:saved,toast:document.getElementById('toast').textContent,printing:document.body.classList.contains('printing')};
 });
 ck('P4 a blocked print saves a printable file and says so',p4.saved.length===1&&/\.html$/.test(p4.saved[0])&&/Saved .*\.html/.test(p4.toast||''),JSON.stringify(p4));
 ck('P5 the blocked path clears the printing state',p4.printing===false,'printing='+p4.printing);

 /* P6 the Save a printable copy row is there and writes the same file */
 const hasRow=await p.evaluate(()=>!!document.querySelector('[data-lb="printcopy"]'));
 ck('P6 the Save a printable copy row is offered',hasRow===true);
 const p6=await p.evaluate(async()=>{
   const saved=[];const orig=HTMLAnchorElement.prototype.click;
   HTMLAnchorElement.prototype.click=function(){if(this.download)saved.push(this.download);};
   const b=document.querySelector('[data-lb="printcopy"]');if(b)b.click();
   await new Promise(r=>setTimeout(r,150));
   HTMLAnchorElement.prototype.click=orig;
   return {saved:saved,toast:document.getElementById('toast').textContent};
 });
 ck('P7 it saves a self-contained .html file',p6.saved.length===1&&/\.html$/.test(p6.saved[0]),JSON.stringify(p6));

 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
