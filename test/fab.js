const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('/tmp/yl/test/node_modules/puppeteer-core');
const ROOT=process.env.YL_ROOT||'/tmp/yl',PORT=parseInt(process.env.YL_PORT||'8192',10),TAG=process.env.TAG||'before';
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const ck=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(i!==undefined?'  ['+String(i).slice(0,200)+']':''));ok?pass++:fail++};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(ROOT,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(PORT,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const ctx=await b.createBrowserContext();const p=await ctx.newPage();
 await p.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:'+PORT+'/index.html',{waitUntil:'networkidle2'});
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');
  localStorage.setItem('wardlog.lb',JSON.stringify({logbooks:[{id:'lbE',name:'Emergency',place:'ED',start:'2026-10-01',end:'2026-12-31',archived:false,created:1,updated:1}],reqs:[{id:'rE0',lb:'lbE',title:'Trauma',target:2,notes:'',type:'count',min:'',order:0,updated:1}]}));
  localStorage.setItem('wardlog.v1',JSON.stringify([{id:'c0',date:'2026-11-02',tag:'E100',cc:'Trauma',role:'Clerked',sv:'Independent',status:'Open',dx:'fracture',notes:'',created:1,updated:1,lbk:[]}]))});
 await p.reload({waitUntil:'networkidle2'});await sleep(900);
 await p.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
 const click=async s=>{const ok=await p.evaluate(x=>{const e=document.querySelector(x);if(!e)return false;e.click();return true},s);await sleep(400);return ok};
 const fab=()=>p.evaluate(()=>{const f=document.getElementById('fab');if(!f)return {visible:false};
   const cs=getComputedStyle(f);const r=f.getBoundingClientRect();return {visible:cs.display!=='none'&&cs.opacity!=='0',rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},z:cs.zIndex};});
 const over=sel=>p.evaluate(s=>{const f=document.getElementById('fab'),e=document.querySelector(s);
   if(!f||!e)return null;const cs=getComputedStyle(f);if(cs.display==='none')return {covered:false,hidden:true};
   const a=f.getBoundingClientRect(),b=e.getBoundingClientRect();
   const hit=!(a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom);
   const at=document.elementFromPoint(Math.min(a.left+a.width/2,innerWidth-2),Math.min(a.top+a.height/2,innerHeight-2));
   return {covered:hit,text:(e.innerText||'').slice(0,40),topEl:at?(at.id||at.className||at.tagName):''};},sel);
 const shot=n=>p.screenshot({path:'/tmp/yl/shots/fab-'+TAG+'-'+n+'.png'});

 // make the summary bubble mount (it appears once the form has content)
 await click('nav [data-tab="add"]');await sleep(500);
 await p.evaluate(()=>{const i=document.querySelector('#v-add input[type="text"],#v-add textarea,#v-add input:not([type])');if(i){i.focus();i.value='cough';i.dispatchEvent(new Event('input',{bubbles:true}))}});
 await sleep(600);
 console.log('fab on form',JSON.stringify(await fab()));
 await shot('caseform');
 ck('F0 no bubble over the case form',(await fab()).visible===false,JSON.stringify(await fab()));

 // Settings
 await click('nav [data-tab="bk"]');await sleep(500);
 const sFab=await fab();const sOver=await over('#v-bk .card');
 await p.evaluate(()=>{const e=[].slice.call(document.querySelectorAll('#v-bk .small.muted')).filter(x=>/Last backup/.test(x.textContent))[0];if(e)e.scrollIntoView({block:'center'})});
 await sleep(400);await shot('settings');
 const sOver2=await over('#v-bk');
 console.log('settings fab',JSON.stringify(sFab),'card',JSON.stringify(sOver));
 ck('S-fab no bubble is drawn on Settings',(await fab()).visible===false,JSON.stringify(await fab()));

 // logbook sheet
 await click('nav [data-tab="log"]');await sleep(400);
 await click('[data-lb="open"][data-l="lbE"]');await sleep(500);
 await p.evaluate(()=>{const e=document.querySelector('[data-lb="more"]');if(e)e.scrollIntoView({block:'center'})});
 await sleep(400);await shot('logbook');
 const lOver=await over('[data-lb="more"]');
 console.log('logbook fab',JSON.stringify(await fab()),'manage',JSON.stringify(lOver));
 ck('L-fab no bubble is drawn over the logbook sheet',(await fab()).visible===false,JSON.stringify(await fab()));
 // close the logbook sheet the way the user does
 await p.evaluate(()=>{const b=[].slice.call(document.querySelectorAll('#lbsheet button')).filter(x=>/^Done$/i.test((x.innerText||'').trim()))[0];if(b)b.click();});
 await sleep(400);
 const sheetUp=await p.evaluate(()=>!!document.querySelector('.sheet:not(.hide)'));
 ck('L2 the sheet closed',sheetUp===false,'sheetUp='+sheetUp);

 // case form
 await click('nav [data-tab="cases"]');await sleep(400);
 await click('[data-xact="opencase"]');await sleep(500);
 await click('[data-xact="cvedit"]');await sleep(700);
 await p.evaluate(()=>{const e=document.querySelector('#v-add details[data-sec="lga"]');if(e)e.open=true});
 await sleep(300);
 await p.evaluate(()=>{const e=document.querySelector('#v-add details[data-sec="lga"]');if(e)e.scrollIntoView({block:'end'})});
 await sleep(400);
 const cOver=await over('#v-add details[data-sec="lga"]');
 console.log('form fab',JSON.stringify(await fab()),'lga',JSON.stringify(cOver));
 ck('C-fab the Counted-in-a-logbook card is not covered',(await fab()).visible===false,JSON.stringify(await fab()));

 // the bubble still shows, and still keeps clear of content, where it does have a job
 await click('nav [data-tab="cases"]');await sleep(600);
 const cFab=await fab();
 ck('K-fab the bubble still shows on the case list',cFab.visible===true,JSON.stringify(cFab));
 const cOver2=await over('#v-cases');
 ck('K-fab2 and it reserves room under the list',await p.evaluate(()=>parseInt(getComputedStyle(document.body).paddingBottom,10)>=72),await p.evaluate(()=>getComputedStyle(document.body).paddingBottom));

 ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
 console.log(pass+'/'+(pass+fail)+' checks passed');
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
