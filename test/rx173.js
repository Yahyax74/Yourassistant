// 2.16.173: a diagnosis only receives the prescription built from the same diagnosis, in the same pathway, under the same name; paediatric entries need an age under 12; the Pulmonary Embolism post is linked to PE in the pathways whose diagnosis is named exactly that.
const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('./node_modules/puppeteer-core');
const ROOT=process.env.YL_ROOT||path.join(__dirname,'..'),PORT=8413;
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return}if(p==='/index.html'){d=d.toString().replace('applyDir(document);\n})();\n</script>','applyDir(document);window.__T=function(c){return eval(c)};\n})();\n</script>')}r.writeHead(200,{'Content-Type':p.endsWith('.json')?'application/json':p.endsWith('.html')?'text/html':'application/octet-stream'});r.end(d)})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const results=[];const check=(n,ok,d)=>{results.push(ok);console.log((ok?'PASS ':'FAIL ')+n+(d?'  ['+String(d).slice(0,300)+']':''))};
(async()=>{await new Promise(r=>srv.listen(PORT,r));
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await b.newPage();p.setViewport({width:380,height:800});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:'+PORT+'/index.html',{waitUntil:'networkidle2'});
 await p.evaluate(()=>{localStorage.clear()});await p.reload({waitUntil:'networkidle2'});await sleep(800);
 await p.evaluate(()=>new Promise(r=>__T("rxlLoad")(r)));
 const open=(P,dx,name,age)=>p.evaluate((P,dx,name,age)=>{const T=__T;const cc=Object.keys(T("CPX")).filter(k=>T("CPX")[k].P===P)[0];T("cpSet")(cc);
   T("(function(a,cc){if(!draft)draft={};draft.age=a;draft.sex='M';draft.cc=cc;draft.v=draft.v||{}})")(age,cc);
   const btn=T("cpRxBtn")(dx,name,false);T("rxOpen")(dx,name,false);const sh=document.getElementById('rxsheet');
   return {btn:/nopresc/.test(btn)?'NOPRESC':(/data-rx=/.test(btn)?'RX':'none'),text:sh.innerText.replace(/\n+/g,' | '),ents:[...sh.querySelectorAll('.rxent b')].map(e=>e.innerText),
    postlinks:[...sh.querySelectorAll('[data-rxl]')].map(e=>e.dataset.rxl+':'+(e.dataset.v||'')).slice(0,12)}},P,dx,name,age);
 let r=await open('cq37','dx_acute','Acute blood loss','34');
 check('1 Acute blood loss shows no prescription (button + sheet)',r.btn==='NOPRESC'&&/No prescription for this condition/.test(r.text)&&!/rxent/.test('')&&r.ents.length===0,r.btn+' | '+r.text);
 check('1b no urticaria/antihistamine/steroid text on it',!/urticaria|antihistamine|Fenistil|Dermatop|Corticosteroid|anemia|B12/i.test(r.text));
 r=await open('cp2','dx_pe','Pulmonary embolism','34');console.log('   ',r.text.slice(0,260),r.postlinks);
 check('2 cp2 Pulmonary embolism gets the embolism post (372), not oedema',r.ents.indexOf('Pulmonary Embolism')>-1&&!/Edema|oedema/i.test(r.text),r.ents.join(' ; '));
 r=await open('cq21','dx_pe','Pulmonary oedema','34');console.log('   ',r.text.slice(0,200));
 check('3 cq21 Pulmonary oedema gets the oedema post (371) and not the embolism post',r.ents.indexOf('Acute Pulmonary Edema')>-1&&r.ents.indexOf('Pulmonary Embolism')<0,r.ents.join(' ; '));
 r=await open('cq1','dx_pe','Pulmonary embolism','34');
 check('4 cq1 Pulmonary embolism opens the Pulmonary Embolism post (372)',r.btn==='RX'&&r.ents.indexOf('Pulmonary Embolism')>-1,r.btn+' | '+r.ents.join(' ; '));
 for(const pw of ['cq4','cq7','cq8','cq9','cq115']){
  r=await open(pw,'dx_pe','Pulmonary embolism','34');
  check('4b '+pw+' Pulmonary embolism opens the same post',r.btn==='RX'&&r.ents.indexOf('Pulmonary Embolism')>-1,r.btn+' | '+r.ents.join(' ; '));
 }
 r=await open('cq22','dx_pe','Massive PE','34');
 check('4c cq22 "Massive PE" is not the same name: still refused',r.btn==='NOPRESC'&&r.ents.length===0,r.btn+' | '+r.ents.join(' ; '));
 r=await open('cq21','dx_pe','Pulmonary oedema','34');
 check('4d cq21 oedema keeps the oedema post and does not get the embolism one',r.ents.indexOf('Acute Pulmonary Edema')>-1&&r.ents.indexOf('Pulmonary Embolism')<0,r.ents.join(' ; '));
 r=await open('cq64','dx_pneu','Pneumothorax','34');
 check('5 Pneumothorax (dx_pneu in cq64) refuses',r.btn==='NOPRESC'&&r.ents.length===0);
 r=await open('cq49','dx_acute','Acute urticaria','34');
 check('6 cq49 Acute urticaria opens Urticaria',r.ents.indexOf('Urticaria')>-1||r.ents.indexOf('urticaria')>-1,r.ents.join(' ; '));
 r=await open('cq37','dx_acute','Acute hives (allergy)','34');
 check('7 the right id but another pathway name (cq37 asked as "Acute hives (allergy)") is refused',r.btn==='NOPRESC'&&r.ents.length===0,r.btn);
 r=await open('cq9','dx_pneu','Pneumonia','34');
 check('8 cq9 Pneumonia keeps its own prescription',r.ents.length>0&&r.ents.some(x=>/^Respiratory infection/.test(x)),r.ents.slice(0,4).join(' ; '));
 r=await open('cq60','dx_aphth','Recurrent aphthous ulcer','34');
 check('9 adult 34: aphthous shows the adult entry, no paediatric one',r.ents.some(x=>/Recurrent Aphthous/.test(x))&&!r.ents.some(x=>/Ped /.test(x)),r.ents.join(' ; '));
 r=await open('cq60','dx_aphth','Recurrent aphthous ulcer','5');
 check('10 child 5: aphthous shows the paediatric entry too',r.ents.some(x=>/Ped Aphthous/.test(x)),r.ents.join(' ; '));
 r=await open('cq60','dx_aphth','Recurrent aphthous ulcer','');
 check('11 no age: paediatric entry hidden',!r.ents.some(x=>/Ped /.test(x)),r.ents.join(' ; '));
 // click path: Rx button via DOM click opens sheet with post link
 check('12 no page errors',errs.length===0,errs.join(' | '));
 await b.close();srv.close();
 console.log(results.filter(x=>!x).length?'FAILURES':'ALL PASS',results.length);
})();
