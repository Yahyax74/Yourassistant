// GP Scope integration: DOM checks + screenshots on a clean profile.
const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('/tmp/ya/test/node_modules/puppeteer-core');
const ROOT='/tmp/ya',PORT=8416,SHOTS='/tmp/shots';
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const res=[];const ck=(n,ok,d)=>{res.push({n,ok});console.log((ok?'PASS ':'FAIL ')+n+(d!==undefined?'  ['+String(d).slice(0,500)+']':''))};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d)})});
(async()=>{
 await new Promise(r=>srv.listen(PORT,r));
 fs.mkdirSync(SHOTS,{recursive:true});
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await (await b.createBrowserContext()).newPage();
 await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push('console: '+m.text())});
 await p.goto('http://localhost:'+PORT+'/index.html',{waitUntil:'networkidle2'});
 await p.evaluate(()=>localStorage.clear());
 await p.reload({waitUntil:'networkidle2'});
 await sleep(1400);

 const txt=()=>p.evaluate(()=>{var v=document.getElementById('v-lib');return v?v.innerText:''});
 const click=sel=>p.evaluate(s=>{var e=document.querySelector(s);if(!e)return false;e.click();return true},sel);
 const setQ=v=>p.evaluate(q=>{var i=document.getElementById('rxlq');if(!i)return 'no-input';i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));return 'ok'},v);
 const rows=()=>p.evaluate(()=>[].slice.call(document.querySelectorAll('#v-lib .rxlrow')).map(x=>({v:x.dataset.v,t:x.innerText.replace(/\n/g,' | ')})));
 const clickRow=src=>p.evaluate(s=>{var R=new RegExp(s,'i');var e=[].slice.call(document.querySelectorAll('#v-lib .rxlrow')).filter(x=>R.test(x.innerText))[0];if(!e)return 'no-row';e.click();return e.dataset.v},src);

 // a clean profile: dismiss the add-to-home-screen prompt, then open Library -> Rxology
 await p.evaluate(()=>{var bs=[].slice.call(document.querySelectorAll('button')).filter(x=>/not now|close|got it/i.test(x.innerText||''));bs.forEach(function(x){try{x.click()}catch(e){}})});
 await sleep(500);
 await click('nav [data-tab="lib"]');
 await sleep(1200);
 const tabs=await p.evaluate(()=>[].slice.call(document.querySelectorAll('#v-lib [data-un="lib"]')).map(x=>x.dataset.v));
 console.log('   lib tabs:',JSON.stringify(tabs));
 await click('#v-lib [data-un="lib"][data-v="rx"]');
 await sleep(3000);
 let t=await txt();
 console.log('   home text:',JSON.stringify(t.replace(/\n+/g,' | ')).slice(0,500));
 ck('Rxology home renders',/By condition/i.test(t));
 const m=/(\d+) topics . (\d+) lines . (\d+) monographs/.exec(t)||[];
 const st={conds:+m[1],drugs:+m[3]};
 console.log('   counts:',JSON.stringify(m.slice(1)));
 ck('29 GP prescriptions merged (171+29... list total 352)',st.conds>=200,'topics='+st.conds);
 ck('42 GP-only drugs merged',st.drugs===265,'monographs='+st.drugs);
 await p.screenshot({path:SHOTS+'/01-home.png'});

 const allRows=await rows();
 const gpConds=allRows.filter(r=>/other source/.test(r.t)&&/^c:/.test(r.v));
 console.log('   condition rows:',allRows.length,'labelled GP:',gpConds.length);
 ck('GP prescriptions are labelled in the condition list',gpConds.length===29,'got '+gpConds.length);
 console.log('   sample:',JSON.stringify(gpConds.slice(0,3).map(r=>r.t)));

 await setQ('amoxicillin');await sleep(900);
 const sRows=await rows();
 console.log('   search rows:',JSON.stringify(sRows.map(r=>r.t)).slice(0,600));
 ck('search finds the shared drug',sRows.some(r=>/Amoxicillin Clavulanic/i.test(r.t)));
 ck('the shared drug row is not labelled GP (it is ours)',sRows.some(r=>/Amoxicillin Clavulanic/i.test(r.t)&&!/other source/.test(r.t)));
 await p.screenshot({path:SHOTS+'/02-search.png'});
 await clickRow('Amoxicillin Clavulanic');await sleep(1400);
 let d=await txt();
 console.log('   shared drug page:',JSON.stringify(d.replace(/\n+/g,' | ')).slice(0,1100));
 ck('shared drug page keeps our own brands',/Brands by form/i.test(d));
 ck('shared drug page adds the GP block',/other source/.test(d));
 ck('shared drug page adds GP adult + pediatric dose',/Adult dose/i.test(d)&&/Pediatric dose/i.test(d));
 ck('shared drug page adds GP brands with EGP prices',/EGP/.test(d));
 await p.screenshot({path:SHOTS+'/03-drug-shared-top.png'});
 await p.evaluate(()=>window.scrollTo(0,760));await sleep(500);
 await p.screenshot({path:SHOTS+'/03b-drug-shared-gp.png'});

 await p.evaluate(()=>window.scrollTo(0,0));
 await click('[data-rxl="back"]');await sleep(700);
 await click('[data-rxl="go"][data-v="drug"]');await sleep(700);
 await setQ('metformin');await sleep(800);
 const mRows=await rows();
 console.log('   metformin rows:',JSON.stringify(mRows.map(r=>r.t)));
 ck('a GP-only drug is searchable and labelled',mRows.some(r=>/Metformin/i.test(r.t)&&/other source/.test(r.t)));
 await clickRow('Metformin');await sleep(1300);
 let md=await txt();
 console.log('   GP drug page:',JSON.stringify(md.replace(/\n+/g,' | ')).slice(0,900));
 ck('GP-only drug page shows doses, brands, prices and the label',/Adult dose/i.test(md)&&/EGP/.test(md)&&/other source/.test(md));
 await p.screenshot({path:SHOTS+'/04-drug-gp-only.png'});

 await click('[data-rxl="back"]');await sleep(700);
 await click('[data-rxl="go"][data-v="cond"]');await sleep(600);
 await setQ('asthma');await sleep(900);
 const aRows=await rows();
 console.log('   asthma rows:',JSON.stringify(aRows.map(r=>r.t)));
 await clickRow('Acute Asthma[\\s\\S]*other source');await sleep(1400);
 let cd=await txt();
 console.log('   GP condition page:',JSON.stringify(cd.replace(/\n+/g,' | ')).slice(0,1200));
 ck('GP condition page shows a full prescription',/Prescription/i.test(cd)&&/Salbutamol/i.test(cd));
 ck('GP condition page carries label and disclaimer, no source name',/other source/.test(cd)&&/educational purposes only/i.test(cd)&&!/Mohamed|GPdrugs1/i.test(cd));
 await p.screenshot({path:SHOTS+'/05-condition-gp.png'});
 await p.evaluate(()=>window.scrollTo(0,700));await sleep(400);
 await p.screenshot({path:SHOTS+'/05b-condition-gp-lines.png'});
 await p.evaluate(()=>window.scrollTo(0,99999));await sleep(400);
 await p.screenshot({path:SHOTS+'/05c-condition-gp-foot.png'});

 await p.evaluate(()=>window.scrollTo(0,0));
 await click('[data-rxl="back"]');await sleep(700);
 await setQ('peptic');await sleep(800);
 await clickRow('Peptic Ulcer');await sleep(1300);
 let od=await txt();
 ck('a native condition page is unchanged (no GP label)',!/other source/.test(od)&&od.length>60,od.slice(0,120).replace(/\n/g,' '));
 await p.screenshot({path:SHOTS+'/06-condition-native.png'});

 await p.evaluate(()=>window.scrollTo(0,0));
 await click('[data-rxl="back"]');await sleep(600);
 await click('[data-rxl="go"][data-v="drug"]');await sleep(700);
 await setQ('');await sleep(600);
 const dRows=await rows();
 const gpDrugs=dRows.filter(r=>/other source/.test(r.t));
 console.log('   drug rows:',dRows.length,'GP-only:',gpDrugs.length);
 ck('42 GP-only drugs are listed and labelled',gpDrugs.length===42,'got '+gpDrugs.length);
 await p.screenshot({path:SHOTS+'/07-drug-list.png'});

 const ls=await p.evaluate(()=>Object.keys(localStorage).sort());
 console.log('   localStorage keys:',JSON.stringify(ls));
 ck('no script errors',errs.length===0,JSON.stringify(errs.slice(0,4)));
 console.log('---');
 console.log('RESULT',res.filter(r=>r.ok).length+'/'+res.length,'failed:',JSON.stringify(res.filter(r=>!r.ok).map(r=>r.n)));
 await b.close();srv.close();
})().catch(e=>{console.error('ERR',e);process.exit(1)});
