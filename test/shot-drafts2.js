const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const C2={id:'c2',tag:'B13',notes:'case that stays',dx:'asthma',cc:'Shortness of breath',date:'2026-12-02',created:2,status:'Open'};
const C1={id:'c1',tag:'B12',notes:'deleted one',dx:'pneumonia',cc:'Cough',date:'2026-12-01',created:1,status:'Open'};
(async()=>{await new Promise(r=>srv.listen(8141,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800,deviceScaleFactor:2}});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8141/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate((c1,c2)=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');
   localStorage.setItem('wardlog.v1',JSON.stringify([c2]));
   localStorage.setItem('wardlog.trash',JSON.stringify([{t:Date.now()-3600e3,c:c1},{t:Date.now()-86400e3,c:{id:'c3',tag:'A7',dx:'migraine',cc:'Headache',date:'2026-11-30',created:3,status:'Open'}}]));
   localStorage.setItem('wardlog.draft',JSON.stringify({t:Date.now(),draft:{id:'',tasks:[],date:'2026-12-05',tag:'',tags:'',age:'',sex:'',setting:'Ward',cc:'',ccOther:'',chk:[],qa:{},hs:{},cu:{},pcs:{},dn:'',du:'Days',pm:{},ps:{},meds:'',fh:'',fht:'',pl:'',pi:'',v:{},vn:false,ru:'mg/dL',plan:[],pdone:[],fu:[],outcome:'',dx:'',role:'',status:'Open',notes:'unsaved draft text',sc:[],ddx:['','',''],fdx:'',lp:'',rd:[],alt:{}}}));
 },C1,C2);
 await p.reload({waitUntil:'domcontentloaded'});await sleep(900);
 await p.click('nav [data-tab="bk"]');await sleep(1000);
 await p.evaluate(()=>{const el=document.getElementById('draftlist');if(el)el.scrollIntoView({block:'center'})});await sleep(400);
 await p.screenshot({path:'/tmp/yl/shots/settings-after-drafts.png'});
 // expand a help line
 await p.evaluate(()=>{const d=document.querySelector('#v-bk details.help');if(d){d.open=true;d.scrollIntoView({block:'center'})}});await sleep(400);
 await p.screenshot({path:'/tmp/yl/shots/settings-after-help.png'});
 // overflow check at 360
 const ov=await p.evaluate(()=>({docW:document.documentElement.scrollWidth,winW:window.innerWidth,wide:[].slice.call(document.querySelectorAll('#v-bk *')).filter(e=>e.getBoundingClientRect().right>window.innerWidth+1).map(e=>e.tagName+'.'+(e.className||'')).slice(0,5)}));
 console.log(JSON.stringify(ov),'errs',errs.slice(0,2));
 await b.close();srv.close();process.exit(0)})();
