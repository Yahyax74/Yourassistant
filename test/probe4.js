const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>srv.listen(8161,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:360,height:800}});
 const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',String(e).slice(0,120)));
 await p.goto('http://localhost:8161/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wardlog.mode','form')});
 await p.reload({waitUntil:'domcontentloaded'});await sleep(800);
 await p.click('nav [data-tab="add"]');await sleep(400);
 await p.evaluate(()=>{const b=document.querySelector('[data-calc="opencase"]');if(b)b.click()});await sleep(900);
 console.log('list text:', (await p.evaluate(()=>document.getElementById('ccsheet').innerText)).slice(0,300).replace(/\n/g,' | '));
 await p.evaluate(()=>{const b=document.querySelector('#ccsheet [data-calc="open"]');if(b)b.click()});await sleep(900);
 const info=await p.evaluate(()=>({text:document.getElementById('ccsheet').innerText.slice(0,400).replace(/\n/g,' | '),
   inputs:[].slice.call(document.querySelectorAll('#ccsheet input')).map(i=>i.type+':'+(i.dataset.k||'')+':'+i.value).slice(0,10),
   big:!!document.querySelector('#ccsheet .big2')}));
 console.log(JSON.stringify(info,null,1));
 await b.close();srv.close();process.exit(0)})();
