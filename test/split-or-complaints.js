#!/usr/bin/env node
/* Split "X or Y" complaints (3.5.0).
 *
 * Acceptance criterion (Nasser): the generated summary and every case
 * output must show only the one chosen side, never "X or Y", because he
 * meant one of them. This test drives the shipped code paths: complaint
 * search (renderCC), finding taps (cpTap -> cpDdxRender), Read/Rx buttons,
 * summary generation (sumText/finalText), case labels (ccLabel/caseLabel,
 * the source for handover/print/QR/logbook headings), and old compound
 * cases (snapshot preserved; correcting to one side keeps every answer).
 */
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const main=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).reduce((a,b)=>b.length>a.length?b:a,'');
function braceEnd(src,i){let d=0,s=null,e=false;for(let k=i;k<src.length;k++){const c=src[k];if(s){if(e)e=false;else if(c==='\\')e=true;else if(c===s)s=null;continue}if(c==='"'||c==="'"||c==='`'){s=c;continue}if(c==='/'&&src[k+1]==='/'){const n=src.indexOf('\n',k);k=n<0?src.length:n;continue}if(c==='/'&&src[k+1]==='*'){const n=src.indexOf('*/',k);k=n<0?src.length:n+1;continue}if(c==='{'||c==='['||c==='(')d++;else if(c==='}'||c===']'||c===')'){d--;if(!d)return k+1}}throw new Error('unbalanced')}
function extractFn(name){const i=main.indexOf('function '+name+'(');if(i<0)throw new Error('missing '+name);return main.slice(i,braceEnd(main,main.indexOf('{',i)))}
function lit(name){const marker='var '+name+'=';const a=main.indexOf(marker);if(a<0)throw new Error('missing var '+name);let i=a+marker.length;while(/\s/.test(main[i]))i++;return main.slice(i,braceEnd(main,i))}
const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx2.js'),'utf8'),{window:w});
const w2={};vm.runInNewContext(fs.readFileSync(path.join(root,'r3rx.js'),'utf8'),{window:w2});
const els={};const el=id=>els[id]||(els[id]={innerHTML:'',textContent:'',classList:{toggle(){},add(){},remove(){}},style:{}});
const ctx={console,window:Object.assign({},w,w2),IDTEXT:{},LIB:[],toast:()=>{},draft:null,tab:'add',cases:[],ccq:'',openGroup:'',
 $:q=>el(q),document:{querySelectorAll:()=>[],querySelector:()=>null,getElementById:id=>el('#'+id)},
 localStorage:{getItem:()=>null,setItem(){},removeItem(){}},
 cpSyncChips:()=>{},cpRedRender:()=>{},cpPlanHot:()=>{},plWhenApply:()=>{},cpHidRender:()=>{},updBadges:()=>{},updSum:()=>{},cpStrips:()=>{},coachApply:()=>{},renderGuide:()=>{},renderFindings:()=>{},
 SAFE:{hist:()=>[],meaningful:()=>false,saveDraft:()=>true,clearDraft(){}},draftEmpty:d=>!d||!d.cc,fmtWhen:()=>'',draftT:()=>0,
 RXJUST:w2.RXJUST,RXWARN:w2.RXWARN,RXWIRE:w2.RXWIRE,setTimeout:(f)=>0};
ctx.window.window=ctx.window;vm.createContext(ctx);
let code=fs.readFileSync(path.join(root,'cpx.js'),'utf8')+'\n'; /* 3.13.20: CPX split out of index.html into cpx.js */
for(const v of ['GROUPS','GUIDE','PLALIAS','CCPH','FOLLOW','PLAN','RXCQ','RXDN','RXD','CCREN']) code+='var '+v+'='+lit(v)+';\n';
// GUIDE extra assignments
for(const m of main.matchAll(/GUIDE\["([^"]+)"\]=/g)){const i=m.index+m[0].length;code+=main.slice(m.index,braceEnd(main,i))+';\n';}
// CCRET/COMPLAINTS block
code+=main.slice(main.indexOf('var CCRET='),main.indexOf('var ROLES='))+'\n';
code+='var CALCS='+JSON.stringify([...(lit('CALCS')+lit('CXL_RECS')).matchAll(/\{id:"([^"]+)"/g)].map(m=>({id:m[1]})))+';\n';
code+=main.slice(main.indexOf('if(window.CPX2)for(var _k in window.CPX2)'),main.indexOf('function cpSet('))+'\n';
code+=main.slice(main.indexOf('var DXK={}'),main.indexOf('var GPT='))+'\n';
for(const v of ['CPCOM','CP_PRIOR','UNL','CCDISP','DURU','DURMAX','VITS','APPV','HPI_STOP','HPI_KEEP','SEV','EXAMDEF','LEGX','XSECS','CCRET','ROLES','SETTINGS','LEVELS','OUTCOMES','HPI_CL','HPI_ADJ','HPI_ASSOC','HPI_RISK','HPI_KNOWN','HPI_FAM','HPI_SOC','HPI_DRUG','HPI_ALLERG','_d9n','_D9NOUN','_D9ADJ','_D9ADJW','_D9STOP','_D9CL']) {try{const m=main.match(new RegExp('var '+v+'\\s*='));if(m&&!code.includes('var '+v))code+=main.slice(m.index,main.indexOf('\n',m.index))+'\n';}catch(e){}}
const FNS=['vitRange','vitAbn','cpSet','cpq','cpNum','cpPair','cpCond','cpAuto','cpAuto1','cpArmAbsent','cpAgeGate','cpGateX','cpGateHid','cpAgeHid','cpPres','cpAbs','cpIs','cpEval','cpRfIds','cpFlags','cpSection','cpPeers','cpNormalOf','cpTap','dxVar','dxVariants','dxDisplay','dxByPick','dxPickSex','dxVar','dxVariants','dxDisplay','dxByPick','dxPickSex','cpLibByName','dxKey','cpReadBtn','calcById','cpCalcList','cpCalcBtn','rxWarnFor','rxJustFor','cpRxKey','rxRelFor','rxRelatedTitles','rxRelFor','rxRelatedTitles','cpRxBtn','cpCeil','cpPrep','cpEffW','cpScoreAll','cpRank','cpNextQ','cpDissUnlikely','cpStern','cpDxAgeEx','cpDxRow','cpDdxRender','cpRefresh','gstats','updG','draftParked',
'ccLabel','caseLabel','lc','andList','oneLine','endDot','ageWords','durText','hpiSentence','hpiBuild','cpTiers','cpSumLines','cpJoinNeg','vitSum','splitMap','gnOn','pronoun','yn','sumText','finalText','noteText','ccBase','ccRetHit','ccRenHit','ccChip','byUse','usage','renderCC','plSexCC','selectCC','fids','mids','gids','cleanHS','cleanCU','cleanMap','hoRisk','blank','uid','persist','updateCount','setTab','savedCard','caseView','draftNotice','showNotice','cfm','qaText','ageShow','fmtDate','mechSites','mechSuggest','mechRouteHTML','cxlCat','cxlMatch','cxlRel','rxNm','rxDxValid','rxEntry', 'rxdOwn','plAlias','plNitBlocked','today','cpSumText','hpiWords','hpiSlot','cpPhr','flagText','vitPills','ageSum','cpGaps','gapsOf','flatPlan','planState','dxLine','libReadBtn','ageLabel','cpPmhG','hpiForm','cpChip','cpChips','hgBlock','sec','cpHist','cpExam','cpPlanHTML','cpPlanTap','cpRedTap','cpDdxPick','dxPick','cpSyncChips','_d9n','xg','cpPhr','hpiWords','hoClean'];
for(const f of FNS){try{const src=extractFn(f);try{new Function(src)}catch(e){}code+=src+'\n'}catch(e){}}
code+='var cpSig={};function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function lsq(s){return String(s||"").toLowerCase().trim()}\n';
// MECH + expansion, CXL_LINKS + expansion
code+='var MECH='+lit('MECH')+';\n';
code+=main.slice(main.indexOf('(function(){for(var _k in MECH)'),main.indexOf('function mechSuggest('))+'\n';
code+='var CXL_LINKS='+lit('CXL_LINKS')+';\n';
code+=main.slice(main.indexOf('(function(){for(var _id in CXL_LINKS)'),main.indexOf('function cxlMatch('))+'\n';
vm.runInContext(code,ctx);


const R=s=>vm.runInContext(s,ctx);
const CPX=R('CPX'), CCSPLIT=R('CCSPLIT'), GROUPS=R('GROUPS'), COMPLAINTS=R('COMPLAINTS');
let fails=0, checks=0;
function ok(cond,msg){checks++;if(!cond){fails++;console.log('FAIL',msg)}}
function typicalIds(C,dx,cap=6){
  const against=new Set((dx.against||[]).map(e=>e.id)), oneof=C.ONEOF||[], picked=[];
  for(const e of [...dx.for].sort((a,b)=>b.w-a.w)){
    if(picked.length>=cap)break;
    if(against.has(e.id)||picked.includes(e.id))continue;
    if(oneof.some(g=>g.includes(e.id)&&g.some(o=>o!==e.id&&picked.includes(o))))continue;
    picked.push(e.id);
  }
  return picked;
}
function makeCase(cc){
  const female=/Vaginal|Breast|Missed|Absent|Postpartum|Hot flushes|Menopausal|Something coming/.test(cc);
  ctx.draft=Object.assign(R('blank()'),{cc,age:'50',sex:female?'F':'M',setting:'ER',dn:'2',du:'Days',
    qa:{},chk:[],cu:{},v:{},ddx:['','',''],nz:{},plan:[],pdone:[],tag:'T1'});
  R('CPC="";cpIs(draft);cpSig={}');
  return ctx.draft;
}
function tapTypical(C){
  const dx=[...C.DX].sort((a,b)=>(b.commonness==='common')-(a.commonness==='common'))[0];
  for(const id of typicalIds(C,dx)) R('cpTap('+JSON.stringify(id)+')');
  return dx;
}

ok(Object.keys(CCSPLIT).length===36,'36 compound complaints split, got '+Object.keys(CCSPLIT).length);
ok(!COMPLAINTS.some(x=>/\bor\b/i.test(x)),'no "or" complaint selectable: '+COMPLAINTS.filter(x=>/\bor\b/i.test(x)));
ok(!GROUPS.flatMap(g=>g.i).some(x=>/\bor\b/i.test(x)),'no "or" complaint in groups');
let sides=0;
for(const [old,list] of Object.entries(CCSPLIT)){
  ok(!!CPX[old],'compound source retained for old cases: '+old);
  ok(!COMPLAINTS.includes(old),'compound not selectable: '+old);
  for(const [name] of list){
    sides++;
    const C=CPX[name], src=CPX[old];
    ok(!!C,'split exists: '+name);
    if(!C)continue;
    ok(COMPLAINTS.includes(name),'split selectable: '+name);
    ok(GROUPS.some(g=>g.i.includes(name)),'split in a group: '+name);
    if(name==='Shoulder pain'){
      ok(C.P!==src.P,'Shoulder pain keeps its dedicated structure');
    }else{
      ok(C.P===src.P,name+' shares prefix '+src.P);
      ok(C.DX===src.DX&&C.PL===src.PL&&C.RFM===src.RFM&&C.CALC===src.CALC&&C.LIB===src.LIB,
         name+' shares DDx/plan/RFM/Read/Rx/calculator structure by reference');
      ok(C.H.map(x=>x.id).join()===src.H.map(x=>x.id).join()&&C.E.map(x=>x.id).join()===src.E.map(x=>x.id).join(),
         name+' same item ids in same order');
      ok(C.RF.length===src.RF.length,name+' same red-flag count/order');
    }
    /* search finds this side */
    ctx.draft=Object.assign(R('blank()'),{cc:''}); ctx.ccq=name.toLowerCase(); ctx.openGroup='';
    R('renderCC()');
    ok(els['#ccarea'].innerHTML.includes('data-cc="'+name+'"'),'search finds '+name);
    ctx.ccq='';
    /* new case: DDx + Read/Rx + summary */
    makeCase(name);
    const dx=tapTypical(C);
    const ddxHtml=els['#cpddx'].innerHTML||'';
    ok(ddxHtml.includes('<b>'),'DDx suggests for '+name);
    const readBtn=R('cpReadBtn([],'+JSON.stringify(dx.name)+','+JSON.stringify(dx.id)+')');
    const rxBtn=R('cpRxBtn('+JSON.stringify(dx.id)+','+JSON.stringify(dx.name)+','+(dx.critical?1:0)+')');
    ok(typeof readBtn==='string'&&typeof rxBtn==='string','Read/Rx buttons render for '+name);
    const sum=R('sumText(draft)'), fin=R('finalText(draft)');
    ok(!sum.toLowerCase().includes(old.toLowerCase()),'summary has no compound for '+name+': '+sum.split('\n')[0]);
    ok(!fin.toLowerCase().includes(old.toLowerCase()),'final text has no compound for '+name);
    ok(R('ccLabel(draft)')===name&&R('caseLabel(draft)').includes(name),'case label single side: '+name);
    ok(!R('caseLabel(draft)').toLowerCase().includes(old.toLowerCase()),'case label no compound: '+name);
  }
  /* old compound case: opens, snapshot preserved, correction keeps answers */
  const first=list[0][0];
  makeCase(old);
  tapTypical(CPX[old]);
  const qaBefore=JSON.stringify(ctx.draft.qa), chkBefore=JSON.stringify(ctx.draft.chk);
  const oldSum=R('sumText(draft)');
  ok(oldSum.length>20,'old compound case summary generates: '+old);
  const saved=Object.assign({},ctx.draft,{id:'old1',snap:'SAVED SNAPSHOT '+old});
  ctx.cases=[saved];
  ok(R('noteText(cases[0])')==='SAVED SNAPSHOT '+old,'old snapshot shown as saved: '+old);
  ctx.cases=[];
  if(first!=='Shoulder pain'){
    R('selectCC('+JSON.stringify(first)+')');
    ok(ctx.draft.cc===first,'old case corrected to '+first);
    ok(JSON.stringify(ctx.draft.qa)===qaBefore&&JSON.stringify(ctx.draft.chk)===chkBefore,
       'correction keeps every answer: '+old+' -> '+first);
    const newSum=R('sumText(draft)');
    ok(!newSum.toLowerCase().includes(old.toLowerCase()),'corrected summary single side: '+first);
  }
}
ok(sides===74,'74 split sides, got '+sides);
ok(!R('MECH')["FTG (fall to ground)"].targets.some(t=>/\bor\b/i.test(t)),'mechanism targets split');
ok(R('CXL_LINKS')["abcd2"].some(l=>l.cc==='TIA')&&R('CXL_LINKS')["abcd2"].some(l=>l.cc==='Stroke'),
   'calculator links reach both Stroke and TIA');
ok(R('plSexCC("F","Scrotal pain")').includes('Scrotal pain'),'sex guard for Scrotal pain');
ok(R('hoClean({app:"wardlog-handover",cc:"Stroke or TIA"}).cc')==='Stroke or TIA','handover import keeps old compound case structured');
ok(R('hoClean({app:"wardlog-handover",cc:"TIA"}).cc')==='TIA','handover import keeps split case');
ok(R('hoClean({app:"wardlog-handover",cc:"Bogus complaint"}).cc')==='Other','handover import still rejects unknown complaint');
console.log((fails?'FAIL':'OK')+' split-or-complaints: '+checks+' checks, '+fails+' failures, '+
  COMPLAINTS.length+' selectable complaints, '+Object.keys(CPX).length+' CPX entries (incl. 36 compound sources)');
process.exit(fails?1:0);
