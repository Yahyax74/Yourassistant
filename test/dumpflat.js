const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('/tmp/yl/test/node_modules/puppeteer-core');
const ROOT=process.env.YL_ROOT||'/tmp/yl', PORT=parseInt(process.env.YL_PORT||'8186',10), OUT=process.env.OUT||'/tmp/dump.json';
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(ROOT,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(PORT,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const ctx=await b.createBrowserContext();const p=await ctx.newPage();
 await p.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:'+PORT+'/index.html',{waitUntil:'networkidle2'});
 const seed={lb:{logbooks:[{id:'lbE',name:'Emergency',place:'ED',start:'2026-10-01',end:'2026-12-31',archived:false,created:1,updated:1}],
   reqs:[{id:'rE0',lb:'lbE',title:'Trauma',target:2,notes:'Falls',type:'count',min:'',order:0,updated:1},
         {id:'rE1',lb:'lbE',title:'Chest pain',target:5,notes:'',type:'count',min:'',order:1,updated:1},
         {id:'rE2',lb:'lbE',title:'Sepsis',target:2,notes:'',type:'count',min:'',order:2,updated:1}]},
  cases:[{id:'c0',date:'2026-11-02',tag:'E100',cc:'Trauma',role:'Clerked',sv:'Independent',status:'Open',dx:'fracture',notes:'',created:1,updated:1,lbk:[{l:'lbE',r:'rE0',t:1}]},
         {id:'c1',date:'2026-11-03',tag:'E101',cc:'Chest pain',role:'Clerked',sv:'Independent',status:'Open',dx:'acs',notes:'',created:2,updated:2,lbk:[{l:'lbE',r:'rE1',t:1}]},
         {id:'c2',date:'2026-11-04',tag:'E102',cc:'Sepsis',role:'Clerked',sv:'Independent',status:'Open',dx:'urosepsis',notes:'',created:3,updated:3,lbk:[{l:'lbE',r:'rE2',t:1}]}]};
 await p.evaluate(d=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');
   localStorage.setItem('wardlog.lb',JSON.stringify(d.lb));localStorage.setItem('wardlog.v1',JSON.stringify(d.cases))},seed);
 await p.reload({waitUntil:'networkidle2'});await sleep(900);
 await p.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
 const click=async s=>{const ok=await p.evaluate(x=>{const e=document.querySelector(x);if(!e)return false;e.click();return true},s);await sleep(300);return ok};
 await click('nav [data-tab="log"]');await sleep(300);
 await click('[data-lb="open"][data-l="lbE"]');await sleep(400);
 const snap=async()=>p.evaluate(()=>{
   const sh=document.getElementById('lbsheet');
   const rows=[].slice.call(sh.querySelectorAll('.lbr[data-lb="rqopen"]')).map(r=>({text:r.innerText.replace(/\n/g,' | '),html:r.innerHTML}));
   const head=sh.querySelector('.sheethead')?sh.querySelector('.sheethead').innerText:'';
   const ring=sh.innerText.split('\n').slice(0,6).join(' | ');
   return {rows:rows,head:head,ring:ring,sheet:sh.innerText};
 });
 const before=await snap();
 let after=null;
 if(process.env.ADDSUB==="1"){
   await click('[data-lb="rqopen"][data-r="rE0"]');await click('[data-lb="addsub"]');
   await p.evaluate(()=>{const e=document.getElementById('nrt');if(e){e.value='Falls';e.dispatchEvent(new Event('input',{bubbles:true}))}});
   await click('[data-lb="addone"]');
   await click('[data-lb="back"]');await sleep(300);
   await click('[data-lb="back"]');await sleep(500);
   after=await snap();
 }
  let setneed=null;
 if(process.env.ADDSUB==="1"){
   await click('[data-lb="rqopen"][data-r="rE0"]');
   setneed=await p.evaluate(()=>{const b=document.querySelector('[data-lb="setneed"]');return b?b.innerText.trim():null});
   await click('[data-lb="back"]');
 }
fs.writeFileSync(OUT,JSON.stringify({ver:(await p.evaluate(()=>window.APPV||'')),before:before,after:after,setneed:setneed,errs:errs},null,1));
 await p.screenshot({path:OUT.replace(/\.json$/,'')+'-'+process.env.TAG+'.png'});
 console.log('wrote',OUT,'appv',await p.evaluate(()=>window.APPV||''));
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
