const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('/tmp/yl/test/node_modules/puppeteer-core');
const ROOT=process.env.YL_ROOT||'/tmp/yl',PORT=parseInt(process.env.YL_PORT||'8200',10);
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(PORT,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const send=await b.newPage();await send.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errs=[];send.on('pageerror',e=>errs.push('sender: '+e));
 await send.goto('http://localhost:'+PORT+'/index.html',{waitUntil:'networkidle2'});
 await send.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');
  localStorage.setItem('wardlog.lb',JSON.stringify({logbooks:[{id:'lbE',name:'Emergency',place:'ED',start:'2026-10-01',end:'2026-12-31',archived:false,created:1,updated:1}],
   reqs:[{id:'rT',lb:'lbE',title:'Trauma',target:3,notes:'',type:'count',min:'',order:0,updated:1},
         {id:'rF',lb:'lbE',title:'Falls',target:1,notes:'',type:'count',min:'',order:1,parent:'rT',updated:1},
         {id:'rB',lb:'lbE',title:'Burns',target:2,notes:'',type:'count',min:'',order:2,parent:'rT',updated:1},
         {id:'rC',lb:'lbE',title:'Chest pain',target:5,notes:'',type:'count',min:'',order:3,updated:1}]}));
  localStorage.setItem('wardlog.v1',JSON.stringify([{id:'c0',date:'2026-11-02',tag:'E100',cc:'Falls',role:'Clerked',sv:'Independent',status:'Open',dx:'fracture',notes:'',created:1,updated:1,lbk:[{l:'lbE',r:'rF',t:1}]}]))});
 await send.reload({waitUntil:'networkidle2'});await sleep(900);
 await send.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
 const click=async(pg,s)=>{const ok=await pg.evaluate(x=>{const e=document.querySelector(x);if(!e)return false;e.click();return true},s);await sleep(350);return ok};
 await click(send,'nav [data-tab="log"]');await sleep(300);
 await click(send,'[data-lb="open"][data-l="lbE"]');await sleep(400);
 const senderHead=await send.evaluate(()=>{const sh=document.getElementById('lbsheet');return sh?sh.innerText.split('\n').slice(0,8).join(' | '):''});
 await click(send,'[data-lb="more"]');await click(send,'[data-lb="hand"]');await sleep(400);
 await click(send,'[data-xact="lbhcreate"]');await sleep(900);
 const url=await send.evaluate(()=>window._hoUrl||'');
 console.log('SENDER HEAD:',senderHead);
 console.log('URL len',url.length,url.slice(0,60));

 const rec=await b.newPage();await rec.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 rec.on('pageerror',e=>errs.push('receiver: '+e));
 await rec.goto(url,{waitUntil:'networkidle2'});await sleep(1400);
 const recTxt=await rec.evaluate(()=>document.body.innerText);
 console.log('RECEIVER TEXT:',recTxt.replace(/\n+/g,' | ').slice(0,600));
 const ho=await rec.evaluate(()=>{const d=[].slice.call(document.querySelectorAll('div,section')).filter(x=>/Logbook from a trainee/.test(x.innerText||''));const t=d.length?d[d.length-1].innerText:'';return t.replace(/\n+/g,' | ').slice(0,500)});
 console.log('HANDOVER PANEL:',ho);
 const counts=await rec.evaluate(()=>{const m=document.body.innerText.match(/\d+\s*\/\s*\d+ requirements done|\d+ of \d+ cases counted/g);return m||[]});
 console.log('COUNTS ON RECEIVER:',JSON.stringify(counts));
 await rec.screenshot({path:'/tmp/yl/shots/ho-receiver-360.png'});
 // print from the receiver
 const pr=await rec.evaluate(()=>{window.print=function(){};const btns=[].slice.call(document.querySelectorAll('button')).filter(x=>/print/i.test(x.innerText||''));
   if(btns[0])btns[0].click();const pv=document.getElementById('printview');return {btns:btns.map(x=>x.innerText.trim()),html:pv?pv.innerHTML.slice(0,1200):null,txt:pv?pv.innerText.slice(0,400):null}});
 console.log('PRINT BTNS:',JSON.stringify(pr.btns));
 console.log('PRINT TXT:',(pr.txt||'').replace(/\n+/g,' | '));
 console.log('PRINT HTML sample:',(pr.html||'').slice(0,700));
 console.log('errors',errs.slice(0,3));
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
