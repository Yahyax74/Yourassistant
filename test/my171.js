// My own checks for 2.16.171: the three new complaints are in the picker under
// their categories, an aphthous-ulcer case surfaces Recurrent aphthous ulcer and
// its Rx opens that post, and a case with only the contradicting finding does not.
const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('/tmp/yl/test/node_modules/puppeteer-core');
const ROOT=process.env.YL_ROOT||'/tmp/yl',PORT=parseInt(process.env.YL_PORT||'8399',10);
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const results=[];function check(n,ok,d){results.push(ok);console.log((ok?'PASS ':'FAIL ')+n+(d?'  ['+String(d).slice(0,400)+']':''))}
const lb={logbooks:[{id:'lbE',name:'Emergency',place:'ED',start:'2026-10-01',end:'2026-12-31',archived:false,created:1,updated:1}],reqs:[{id:'rE0',lb:'lbE',title:'Chest pain',target:5,notes:'',type:'count',min:'',order:0,updated:1}]};
const blank={id:'',tag:'B12',date:'2026-12-06',age:'34',sex:'M',setting:'Ward',cc:'Other',ccOther:'Fever',role:'Clerked',sv:'Independent',status:'Open',dx:'',notes:'',tasks:[],fu:[],chk:[],qa:{},hs:{},cu:{},pcs:{},pm:{},ps:{},plan:[],rd:[],ddx:['','',''],v:{},sc:[]};
async function boot(b,draft){
 const ctx=await b.createBrowserContext();const p=await ctx.newPage();
 await p.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:'+PORT+'/index.html',{waitUntil:'networkidle2'});
 await p.evaluate(x=>{localStorage.clear();localStorage.setItem('wardlog.mode','form');
  localStorage.setItem('wardlog.v1','[]');localStorage.setItem('wardlog.lb',JSON.stringify(x.lb));
  localStorage.setItem('wardlog.draft',JSON.stringify({t:Date.now(),draft:x.draft}));},{draft,lb});
 await p.reload({waitUntil:'networkidle2'});
 await p.waitForSelector('#v-today .card',{timeout:9000});
 await p.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
 return {p,errs,ctx}}
const click=async(p,s)=>{const ok=await p.evaluate(x=>{const e=document.querySelector(x);if(!e)return false;e.click();return true},s);await sleep(500);return ok};
const txtOf=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText:''},sel);
(async()=>{await new Promise(r=>srv.listen(PORT,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  // A. the three new complaints in the picker, under their categories
  {
   const {p,errs}=await boot(b,Object.assign({},blank));
   await click(p,'nav [data-tab="add"]');await sleep(700);
   const pick=async grp=>{await click(p,'[data-grp="'+grp+'"]');return p.evaluate(()=>[].slice.call(document.querySelectorAll('[data-cc]')).map(x=>x.dataset.cc))};
   const skin=await pick('Skin & limb circulation');
   console.log('   Skin & limb circulation:',JSON.stringify(skin));
   check('A1 hair, nail and pigmentation is under Skin & limb circulation',skin.indexOf('Hair, nail and pigmentation problems')>-1,skin.join(' | '));
   const wom=await pick("Women's health");
   console.log("   Women's health:",JSON.stringify(wom));
   check('A2 breastfeeding problems is under Women\'s health',wom.indexOf('Breastfeeding problems')>-1,wom.join(' | '));
   check('A3 pregnancy care and supplements is under Women\'s health',wom.indexOf('Pregnancy care and supplements')>-1,wom.join(' | '));
   await click(p,'[data-cc="Breastfeeding problems"]');await sleep(900);
   const formTxt=await p.evaluate(()=>{const e=document.querySelector('#v-add');return e?e.innerText:''});
   const sel=(await p.evaluate(()=>{try{const d=JSON.parse(localStorage.getItem('wardlog.draft')||'null');return (d&&d.draft&&d.draft.cc)||''}catch(e){return ''}}));
   const domTxt=await p.evaluate(()=>{const e=document.querySelector('#v-add');return e?e.textContent:''});
   check('A4 tapping it selects it and its own findings are there',sel==='Breastfeeding problems'&&/The breasts/i.test(domTxt)&&/The baby/i.test(domTxt),'cc stored: '+sel+' | form text has The breasts/The baby: '+/The breasts/i.test(domTxt)+'/'+/The baby/i.test(domTxt));
   const sections=await p.evaluate(()=>[].slice.call(document.querySelectorAll('#v-add details[data-sec]')).map(d=>d.dataset.sec));
   console.log('   form sections:',JSON.stringify(sections));
   check('A5 its form has sections to fill',sections.length>0,JSON.stringify(sections));
   check('A6 no page errors',errs.length===0,errs.join(' | '));
   await p.close();
  }
  // B. aphthous ulcer findings -> Suggested -> Rx opens that post
  {
   const {p,errs}=await boot(b,Object.assign({},blank,{cc:'Sore throat'}));
   await click(p,'nav [data-tab="add"]');await sleep(800);
   await p.evaluate(()=>{const d=document.querySelector('#v-add details[data-sec="hist"]');if(d)d.open=true});await sleep(300);
   const chips=await p.evaluate(()=>[].slice.call(document.querySelectorAll('[data-cp]')).map(x=>x.dataset.cp));
   console.log('   findings available:',chips.length,'has ul_recur:',chips.indexOf('ul_recur')>-1);
   for(const id of ['ul_recur','ul_small','ul_grey']){await click(p,'[data-cp="'+id+'"]');}
   await p.evaluate(()=>{const d=document.querySelector('#v-add details[data-sec="ddx"]');if(d)d.open=true});await sleep(600);
   const ddx=await txtOf(p,'#cpddx');
   console.log('   suggested:',ddx.replace(/\n+/g,' | ').slice(0,400));
   check('B1 the aphthous findings surface Recurrent aphthous ulcer',/Recurrent aphthous ulcer/i.test(ddx),ddx.replace(/\n+/g,' | ').slice(0,200));
   const hasRx=await p.evaluate(()=>!!document.querySelector('#cpddx [data-rx="dx_aphth"]'));
   check('B2 that row carries an Rx button',hasRx,'');
   await click(p,'#cpddx [data-rx="dx_aphth"]');await sleep(900);
   const sheet=await txtOf(p,'#rxsheet');
   console.log('   rx sheet:',sheet.replace(/\n+/g,' | ').slice(0,600));
   check('B3 the Rx sheet opens',sheet.length>0,'len '+sheet.length);
   check('B4 it opens the aphthous ulcer post (p. 52)',/Aphthous Ulcer/i.test(sheet)&&/\b52\b/.test(sheet),sheet.replace(/\n+/g,' | ').slice(0,300));
   const dxblock=(sheet.split(/WIDER LIST FOR THIS COMPLAINT/i)[0]||'');
   check('B5 the post it opens is this diagnosis\'s own, not another diagnosis\'s',/Recurrent Aphthous Ulcer/.test(dxblock)&&!/Herpetic|Gingivostomatitis|Oral herpes/i.test(dxblock),dxblock.replace(/\n+/g,' | ').slice(0,220));
   check('B5b a 34 year old is not shown the paediatric aphthous entry',!/Ped Aphthous/i.test(sheet),sheet.replace(/\n+/g,' | ').slice(0,200));
   check('B6 no page errors',errs.length===0,errs.join(' | '));
   await p.screenshot({path:'/tmp/yl/shots/my171-rx.png'});
   await p.close();
  }
  // C. only the contradicting finding -> not suggested
  {
   const {p,errs}=await boot(b,Object.assign({},blank,{cc:'Sore throat'}));
   await click(p,'nav [data-tab="add"]');await sleep(800);
   await p.evaluate(()=>{const d=document.querySelector('#v-add details[data-sec="hist"]');if(d)d.open=true});await sleep(300);
   await click(p,'[data-cp="ul_herp"]');
   await p.evaluate(()=>{const d=document.querySelector('#v-add details[data-sec="ddx"]');if(d)d.open=true});await sleep(600);
   const ddx=await txtOf(p,'#cpddx');
   const sug=(ddx.split(/OR PICK YOUR OWN THREE/i)[0]||'');
   console.log('   suggested block with the contradicting finding only:',sug.replace(/\n+/g,' | ').slice(0,300));
   check('C1 the contradicting finding alone does not surface it',!/Recurrent aphthous ulcer/i.test(sug),sug.replace(/\n+/g,' | ').slice(0,220));
   check('C2 no page errors',errs.length===0,errs.join(' | '));
   await p.close();
  }
 }finally{await b.close();srv.close()}
 const bad=results.filter(x=>!x).length;
 console.log('\n'+(results.length-bad)+'/'+results.length+' checks passed');
 process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
