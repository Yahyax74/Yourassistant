const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/tmp/yl';const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('x');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(8129,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await b.newPage();await p.goto('http://localhost:8129/index.html',{waitUntil:'domcontentloaded'});
 await new Promise(r=>setTimeout(r,1500));
 console.log('frames',p.frames().length);
 for(const f of p.frames()){try{console.log(f.url(),await f.evaluate(()=>[typeof payload,typeof cases,typeof blank,document.querySelectorAll('script').length].join(',')))}catch(e){console.log(f.url(),'ERR',String(e).slice(0,80))}}
 await b.close();srv.close();process.exit(0)})();
