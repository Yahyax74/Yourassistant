// My own checks for 2.16.172: the Settings redesign keeps every control working.
const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('/tmp/yl/test/node_modules/puppeteer-core');
const ROOT='/tmp/yl',PORT=8395,DL='/tmp/dl172';
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const res=[];const ck=(n,ok,d)=>{res.push(ok);console.log((ok?'PASS ':'FAIL ')+n+(d!==undefined?'  ['+String(d).slice(0,300)+']':''))};
const CASE={id:'c1',date:'2026-12-01',tag:'B1',cc:'Other',ccOther:'Fever',status:'Open',tasks:[],fu:[],created:1,updated:1};
async function boot(b){
 const ctx=await b.createBrowserContext();const p=await ctx.newPage();
 await p.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:'+PORT+'/index.html',{waitUntil:'networkidle2'});
 await p.evaluate(c=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');
  localStorage.setItem('wardlog.v1',JSON.stringify([c]));
  localStorage.setItem('wardlog.lb',JSON.stringify({logbooks:[],reqs:[]}));},CASE);
 await p.reload({waitUntil:'networkidle2'});await p.waitForSelector('#v-today .card',{timeout:9000});
 await p.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
 return {p,errs,ctx}}
async function openSettings(p){
 const tabs=await p.evaluate(()=>[].slice.call(document.querySelectorAll('nav [data-tab]')).map(b=>b.dataset.tab));
 const t=tabs.filter(x=>/bk|set/i.test(x))[0];
 if(t)await p.evaluate(x=>document.querySelector('nav [data-tab="'+x+'"]').click(),t);
 await sleep(900);return tabs}
(async()=>{await new Promise(r=>srv.listen(PORT,r));
 fs.rmSync(DL,{recursive:true,force:true});fs.mkdirSync(DL,{recursive:true});
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const {p,errs}=await boot(b);
  const tabs=await openSettings(p);
  console.log('   nav tabs:',JSON.stringify(tabs));
  const t=await p.evaluate(()=>{const e=document.getElementById('v-bk');return e?e.innerText:''});
  console.log('   settings text:',t.replace(/\n+/g,' | ').slice(0,700));
  for(const g of ['Your cases','Writing','Security','Danger zone','Appearance','About']){
    ck('A '+g+' section is there',new RegExp(g,'i').test(t),'');
  }
  const cnt=await p.evaluate(()=>({d:(document.getElementById('cnt-drafts')||{}).textContent,tr:(document.getElementById('cnt-trash')||{}).textContent,sn:(document.getElementById('cnt-snaps')||{}).textContent}));
  console.log('   badges:',JSON.stringify(cnt));
  ck('B1 the draft badge says what it counts',/draft/i.test(cnt.d||''),cnt.d);
  ck('B2 the deleted badge says what it counts',/deleted/i.test(cnt.tr||''),cnt.tr);
  ck('B3 the copies badge says what it counts',/cop/i.test(cnt.sn||''),cnt.sn);
  ck('C1 the backup card leads with state and a tag',/No backup file yet|Backed up/i.test(t)&&/Never|today|yesterday|days ago|Stale/i.test(t),'');
  const danger=await p.evaluate(()=>{const d=document.querySelector('.danger');return d?d.innerText:''});
  const sec=await p.evaluate(()=>{const ds=[].slice.call(document.querySelectorAll('#v-bk details'));const s=ds.filter(x=>/Security/i.test(x.innerText));return s.length?s[0].innerText:''});
  ck('D1 Delete all cases sits in the Danger zone',/Delete all cases/i.test(danger),danger.replace(/\n+/g,' | ').slice(0,160));
  ck('D2 and not in the Security card',!/Delete all cases/i.test(sec),sec.replace(/\n+/g,' | ').slice(0,160));
  const pin=await p.evaluate(()=>{const ins=[].slice.call(document.querySelectorAll('#v-bk input'));const i=ins.filter(x=>/pin/i.test((x.id||'')+(x.placeholder||'')+(x.type||'')))[0];if(!i)return null;const lab=document.querySelector('label[for="'+i.id+'"]');return {id:i.id,ph:i.placeholder,label:lab?lab.textContent.trim():'',hint:(i.closest('div')||{}).innerText||''}});
  console.log('   pin field:',JSON.stringify(pin));
  ck('E1 the PIN field has a label and a placeholder',!!pin&&!!pin.label&&!!pin.ph,'');
  ck('E2 the 4 to 8 digit rule is shown as a hint',/4 to 8|4-8/.test(t),'');
  // handover receiver from Settings
  await p.evaluate(()=>{const b=document.querySelector('[data-xact="hoopen"]');if(b)b.click()});await sleep(700);
  const ho=await p.evaluate(()=>{const w=document.getElementById('howrap');const i=document.getElementById('ho-paste');return {vis:w?!w.classList.contains('hide'):false,has:!!i}});
  ck('F1 Receive a handover still opens a paste box',ho.vis&&ho.has,JSON.stringify(ho));
  await p.evaluate(()=>{const b=document.querySelector('[data-xact="hoopen"]');if(b)b.click()});await sleep(400);
  // restore-from-file control
  await p.evaluate(()=>{const b=document.getElementById('impbtn');if(b)b.click()});await sleep(500);
  const imp=await p.evaluate(()=>{const w=document.getElementById('impwrap');const f=document.getElementById('impfile');return {vis:w?!w.classList.contains('hide'):false,file:!!f}});
  ck('F2 Restore from a file still opens a file picker',imp.vis&&imp.file,JSON.stringify(imp));
  // export writes a file
  const cl=await p.target().createCDPSession();
  await cl.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:DL}).catch(()=>{});
  await cl.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:DL}).catch(()=>{});
  await p.evaluate(()=>{const b=document.querySelector('[data-xact="exportpick"]');if(b)b.click()});await sleep(700);
  const picked=await p.evaluate(()=>{const bs=[].slice.call(document.querySelectorAll('button')).filter(x=>/Backup file \(JSON\)/i.test(x.textContent));if(!bs.length)return false;bs[0].click();return true});
  console.log('   chose the JSON format:',picked);await sleep(2500);
  const files=fs.existsSync(DL)?fs.readdirSync(DL):[];
  console.log('   downloaded:',JSON.stringify(files));
  let okExport=false,detail='';
  if(files.length){const fp=path.join(DL,files[0]);try{const j=JSON.parse(fs.readFileSync(fp,'utf8'));const s=JSON.stringify(j);okExport=/B1/.test(s);detail=files[0]+' '+(fs.statSync(fp).size)+'B keys='+Object.keys(j).join(',');}catch(e){detail='parse: '+e.message}}
  if(!okExport){
   const meta=await p.evaluate(()=>{try{return localStorage.getItem('wardlog.meta')||''}catch(e){return ''}});
   const toast=await p.evaluate(()=>{const e=document.querySelector('.toast')||document.body;return (e.innerText||'').slice(0,120)});
   detail=(detail||'no file')+' | meta: '+meta.slice(0,120)+' | toast: '+toast.replace(/\n+/g,' ');
  }
  ck('G1 Export a backup writes a file holding the cases',okExport,detail);
  // fold remembers its open state across a reload
  await p.evaluate(()=>{const d=document.querySelector('details[data-fold="drafts"]');if(d)d.open=true;d&&d.querySelector('summary').click()});await sleep(400);
  const before=await p.evaluate(()=>!!(document.querySelector('details[data-fold="drafts"]')||{}).open);
  await p.reload({waitUntil:'networkidle2'});await p.waitForSelector('#v-today .card',{timeout:9000});
  await openSettings(p);
  const after=await p.evaluate(()=>!!(document.querySelector('details[data-fold="drafts"]')||{}).open);
  ck('H1 a fold remembers its open state after a reload',before===after,'before '+before+' after '+after);
  // danger zone delete all: two taps
  const casesBefore=await p.evaluate(()=>JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length);
  const btnSel=await p.evaluate(()=>{const d=document.querySelector('.danger');if(!d)return null;const b=[].slice.call(d.querySelectorAll('button')).filter(x=>/Delete all cases/i.test(x.textContent))[0];if(!b)return null;b.setAttribute('data-my172','1');return true});
  ck('I1 the Danger zone has a Delete all cases button',!!btnSel,'');
  if(btnSel){await p.evaluate(()=>document.querySelector('[data-my172="1"]').click());await sleep(700);
   const mid=await p.evaluate(()=>({n:JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length,t:localStorage.getItem('wardlog.trash')}));
   ck('I2 the first tap deletes nothing',mid.n===casesBefore&&!mid.t,JSON.stringify(mid));
   await p.evaluate(()=>document.querySelector('[data-my172="1"]').click());await sleep(1200);
   const after2=await p.evaluate(()=>({n:JSON.parse(localStorage.getItem('wardlog.v1')||'[]').length,t:(localStorage.getItem('wardlog.trash')||'').length}));
   ck('I3 the second tap moves the case to Recently deleted',after2.n===0&&after2.t>0,JSON.stringify(after2));}
  ck('Z no page errors',errs.length===0,errs.slice(0,2).join(' | '));
  await p.screenshot({path:'/tmp/yl/shots/my172-settings.png',fullPage:false});
  await p.close();
 }finally{await b.close();srv.close()}
 const bad=res.filter(x=>!x).length;console.log('\n'+(res.length-bad)+'/'+res.length+' checks passed');
 process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
