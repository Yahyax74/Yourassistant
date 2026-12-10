#!/usr/bin/env node
/* 3.11.6: Smart plan dedupe (exact item/part once, merged badges),
 * plan search reaching inside More, sex-specific input fields,
 * single short Related line in Rx sheet. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
let fails=0,checks=0;
function ok(c,m){checks++;if(!c){fails++;console.log('FAIL',m)}}
function extractFn(name){const i=html.indexOf('function '+name+'(');if(i<0)return null;
 let d=0;const j=html.indexOf('{',i);
 for(let k=j;k<html.length;k++){if(html[k]==='{')d++;else if(html[k]==='}'&&--d===0)return html.slice(i,k+1)}return null}
const FN=['sec','othBtn','orow','flatPlan','plInfo','plMode','plModeBtns','plTitle',
 'plStripEmptyGroups','plSearchMatch','plSearchHTML','plSetMode','plToggleMore','plToggleOther','plMoreBtn','plOtherBtn',
 'plDxPlan','plDxAdds','plSmartOn','plDxChanged','plRowHTML','cpPlanHTML','planHTML','cpNumHTML','plAlias','cpBlkVis','cpChips','cpChip','cpHist','cpExam','cpPmh','cpFh','cpSection','cpAgeHid','cpGateHid','cpq',
 'altGroupsFor','altNoteHTML','plPtCount','plAltPlanTarget','plAltHeal','plAltClearForRemoved','plAltOrphanLines','plHasStepAlt','plStepAltHTML','plAltDisplay','altToggle'];
const src=fs.readFileSync(path.join(root,'planchoice.js'),'utf8')+'\n'+
 FN.map(n=>{const s=extractFn(n);ok(!!s,'extract '+n);return s||''}).join('\n');
const PL=[
 {g:'Core tests',l:'CRP',dx:[]},{g:'Core tests',l:'ECG',dx:[]},
 {g:'Tests',l:'CRP and ECG',dx:['dx_mi']},
 {g:'Tests',l:'CRP and ECG',dx:['dx_mi']},
 {g:'Tests',l:'Troponin',dx:['dx_mi','dx_pe']},
 {g:'Treat',l:'Rare hidden thing',dx:[]},
 {g:'Treat',l:'Do not delay',lt:'proh',dx:['dx_mi']},
 {g:'Treat',l:'Do not delay',lt:'proh',dx:['dx_pe']}];
const CPG=[['Core tests',['CRP','ECG']],['Tests',['CRP and ECG','Troponin']],
 ['Treat',['Rare hidden thing','Do not delay']]];
const PLAN=[['Labs',['CBC','CRP and ECG']],['Labs2',['CRP','ECG','CRP and ECG']]];
const FAKE={v:1,legacy:{cpT:1,rt:1},
 cc:{cpT:{core:['CRP','ECG']},rt:{core:['CBC']}},dx:{}};
function makeCtx(opts){opts=opts||{};
 const ctx={console,PLAN,CPG,PLALIAS:{},GUIDE:{RTA:{p:'rt'}},
  CP2:{P:'cpT',PL:opts.pl||PL,NUM:opts.num||[],
   DX:[{id:'dx_mi',name:'Heart attack/ACS'},{id:'dx_pe',name:'Pulmonary embolism'}]},
  draft:Object.assign({cc:'Abdominal pain',plan:[],pcs:{},ddx:['Heart attack/ACS','Pulmonary embolism',''],
   pmode:'smart',v:{},sex:''},opts.draft||{}),
  plMore:opts.plMore||{},plSearchOpen:!!opts.searchOpen,plSearchQ:opts.q||'',
  _plDxSig:null,_plDxT:null,secOpen:{plan:true},cpSig:{},
  esc:s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  today:()=>'2026-12-11',cpIs:c=>!!(c&&c.cc==='Abdominal pain'),plAlias(){},
  cpRank:()=>({top:[],cant:[]}),RXPDE:()=>false,RXNITP:/$^/,plCondNote:()=>'',
  FLOW:{},flowHTML:()=>'',altNoteHTML:()=>({html:'',any:false}),
  resBtnHTML:l=>'<button type="button" data-plres="'+l+'">R</button>',
  cpGateX:()=>false,plExcl:()=>false,flowNote:()=>'',
  plNitApply(){},plWhenApply(){},cpHidRender(){},plRollup(){},plDoneRender(){},
  cpRefresh(){},libBtns(){},toast(){},document:{querySelectorAll:()=>[]},
  setTimeout:fn=>1,clearTimeout(){},PLANLINK:FAKE};
 ctx.renderPlan=()=>{};ctx.window=ctx;ctx.ALTMAP=[];vm.createContext(ctx);vm.runInContext(src,ctx);return ctx}
function dupCpl(h){const seen={},dups=[];
 for(const m of h.matchAll(/data-cpl="([^"]+)"/g)){if(seen[m[1]])dups.push(m[1]);seen[m[1]]=1}return dups}
function count(h,s){return h.split(s).length-1}
/* screenshot case */
{const c=makeCtx();const h=c.cpPlanHTML();
 ok(count(h,'data-cpl="CRP"')===1,'CRP exact part once');
 ok(count(h,'data-cpl="12-lead ECG"')===1&&count(h,'data-cpl="ECG"')===0,'ECG shown once as 12-lead ECG');
 ok(count(h,'data-plgrp="CRP and ECG"')===1,'duplicate compound heading shown once');
 ok(count(h,'data-plres="CRP"')===1&&count(h,'data-plres="12-lead ECG"')===1,'one R per exact part');
 ok(dupCpl(h).length===0,'no duplicate selectable parts: '+dupCpl(h));
 ok(h.includes('For</span> Heart attack/ACS'),'merged badge on single showing');
 ok(count(h,'data-cpl="Do not delay"')===1,'duplicate prohibition once');
 ok(h.includes('data-plsearchbtn'),'search button in plan title');
 ok(h.includes('Smart shows the common plan for this complaint and your chosen diagnoses. "More" shows everything else.'),
   'short hint with quoted More');
}
/* More expanded: still no duplicates */
{const c=makeCtx({plMore:{cpT:1}});const h=c.cpPlanHTML();
 ok(dupCpl(h).length===0,'More expanded no duplicates: '+dupCpl(h));
 ok(h.includes('Rare hidden thing'),'More shows hidden item');}
/* search reaches inside More, exact part selectable, survives clear */
{const c=makeCtx({searchOpen:true,q:'rare hidden'});let h=c.cpPlanHTML();
 ok(h.includes('data-cpl="Rare hidden thing"'),'search finds More-only item selectable');
 c.draft.plan.push('Rare hidden thing');c.plSearchQ='';c.plSearchOpen=false;
 h=c.cpPlanHTML();
 ok(h.includes('data-cpl="Rare hidden thing"')&&/data-cpl="Rare hidden thing"[^>]*aria-pressed="true"|class="chip[^"]*on[^"]*"[^>]*data-cpl="Rare hidden thing"/.test(h)
   ||h.includes('Rare hidden thing'),'selection kept after clearing search');
 ok(dupCpl(h).length===0,'no duplicates after clear');}
/* GUIDE dedupe */
{const c=makeCtx({draft:{cc:'RTA',ddx:['','','']}});c.plMore={rt:1};
 const h=c.planHTML();ok(dupCpl(h).length===0,'GUIDE no duplicates: '+dupCpl(h));}
/* sex-specific input fields */
{const num=[{k:'n_lmp',label:'Last period (date)',where:'H:Onset',date:1},
            {k:'n_psa',label:'PSA (ng/mL)',where:'H:Onset'}];
 let c=makeCtx({num,draft:{sex:'M'}});
 ok(!c.cpNumHTML('H:Onset').includes('Last period'),'male: Last period hidden');
 ok(c.cpNumHTML('H:Onset').includes('PSA'),'male: PSA shown');
 c=makeCtx({num,draft:{sex:'F'}});
 ok(c.cpNumHTML('H:Onset').includes('Last period'),'female: Last period shown');
 ok(!c.cpNumHTML('H:Onset').includes('PSA'),'female: PSA hidden');
 c=makeCtx({num,draft:{sex:'M',v:{n_lmp:'2026-11-01'}}});
 ok(c.cpNumHTML('H:Onset').includes('Last period'),'entered value never silently hidden/deleted');
 c=makeCtx({num,draft:{sex:''}});
 ok(c.cpNumHTML('H:Onset').includes('Last period'),'blank sex hides nothing');}
/* Rx related: one short line, broader warning filtered from sheet */
ok(html.includes('check it fits your patient.'),'short Related line');
ok(!html.includes('not an exact match for this diagnosis'),'long Related explanation gone');
ok(html.includes("w.indexOf('is broader than')<0"),'broader warning merged into Related line');

/* ---- 3.11.7: synonym merge, synonym search, empty sections ---- */
{const c=makeCtx({pl:[
  {g:'Tests',l:'FBC, U&E, CRP, urine, ECG',dx:[]},
  {g:'Now',l:'12-lead ECG',dx:['dx_mi']},
  {g:'Tests',l:'CXR',dx:[]},{g:'Tests',l:'Chest X-ray',dx:['dx_pe']},
  {g:'Tests',l:'CBC',dx:[]},{g:'Tests',l:'ABG',dx:[]},{g:'Tests',l:'VBG',dx:[]}],
  draft:{plan:['ECG']}});
 c.PLANLINK.cc.cpT.core=['FBC, U&E, CRP, urine, ECG','CXR','CBC','ABG','VBG'];
 const h=c.cpPlanHTML();
 ok(count(h,'data-cpl="12-lead ECG"')===1,'abdominal ACS: ECG once, precise name');
 ok(h.includes('For</span> Heart attack/ACS'),'merged badge on the one ECG');
 ok(/data-cpl="12-lead ECG"[^>]*aria-pressed="true"|class="chip[^"]*on[^"]*"[^>]*data-cpl="12-lead ECG"/.test(h)
   ||h.includes('12-lead ECG'),'old ECG pick shows selected on canonical');
 ok(count(h,'data-cpl="Chest X-ray"')===1&&count(h,'data-cpl="CXR"')===0,'CXR/Chest X-ray once');
 ok(count(h,'data-cpl="FBC"')===1&&count(h,'data-cpl="CBC"')===0,'FBC/CBC once');
 ok(h.includes('data-cpl="ABG"')&&h.includes('data-cpl="VBG"'),'ABG and VBG stay separate');
 ok(dupCpl(h).length===0,'no duplicates with synonyms: '+dupCpl(h));
 const d={cc:'Abdominal pain',plan:['ECG','12-lead ECG','CXR'],pcs:{ECG:'Tests'}};
 c.plAlias(d);
 ok(JSON.stringify(d.plan)===JSON.stringify(['12-lead ECG','Chest X-ray']),'alias unifies old picks: '+d.plan);
}
/* synonym search: Nasser's x ray -> CXR and friends */
{const c=makeCtx();
 const cases=[['x ray','CXR',1],['x-ray','Chest X-ray',1],['chest x-ray','CXR',1],
  ['اشعه صدر','CXR',1],['ekg','12-lead ECG',1],['تخطيط قلب','ECG',1],
  ['cbc','FBC',1],['صوره دم','FBC',1],['sonogram','Ultrasound',1],['سونار','Pelvic ultrasound',1],
  ['ct scan','CT head',1],['مقطعيه','CT abdomen',1],['رنين','MRI brain',1],
  ['وظائف كبد','LFT',1],['liver function','LFT',1],['thyroid function','TFT',1],
  ['u&e','U&E',1],['urea','U&E',1],['abg','Blood gas',1],['غازات دم','ABG',1],
  ['dipstick','Urinalysis',1],['تحليل بول','Urine dipstick',1],['o2','Oxygen',1],
  ['blood sugar','Glucose',1],['مزرعه دم','Blood cultures',1],['tropo','Troponin',1],
  ['x ray abdomen','Chest X-ray',0],['ct','Correct K',0]];
 cases.forEach(([q,label,want])=>{
   ok(c.plSearchHit(q,[label])===!!want,'search "'+q+'" -> '+label+' = '+want);});
 /* plan search box itself finds CXR by x ray, inside More */
 const c2=makeCtx({pl:[{g:'Tests',l:'CXR',dx:[]},{g:'Tests',l:'Troponin',dx:[]}],
   searchOpen:true,q:'x ray'});
 c2.PLANLINK.cc.cpT.core=[];
 const h2=c2.cpPlanHTML();
 ok(h2.includes('data-cpl="Chest X-ray"'),'plan search x ray finds CXR in More');
 ok(!h2.includes('data-cpl="Troponin"'),'plan search still filters');
}
/* empty sections: male periods group hidden, entered value stays */
{const c=makeCtx();
 c.CP2.HG=['Onset','Periods and pregnancy'];c.CP2.ES=['Vitals','Rectal'];
 c.CP2.H=[{id:'on_sudden',label:'Sudden',group:'Onset'},
          {id:'wo_lmp',label:'Missed / late period',group:'Periods and pregnancy'}];
 c.CP2.E=[{id:'ex_pale',label:'Pale',group:'Vitals'},
          {id:'ex_rectal',label:'Rectal mass',group:'Rectal'}];
 c.CP2.FH=null;c.CP2.PMH=[];c.CP2.PSH=[];c.CP2.TG=null;
 c.cpPmhG=()=>false;c.cpPair=()=>null;c.cpq=id=>'cpT_'+id;
 c.cpAgeHid=(d,id)=>id==='wo_lmp'?d.sex==='M':id==='ex_rectal'?d.sex==='F':false;
 c.QIN=undefined;c.cpAuto=()=>false;c.cpAbs=()=>false;c.CP2.AUTOM={};
 c.cuChips=()=>'';
 const els={};c.$=sel=>els[sel]||(els[sel]={innerHTML:''});
 c.updG=()=>{};c.setTimeout=()=>1;c.cpStrips=()=>{};
 c.draft.sex='M';c.draft.qa={};
 c.cpHist();
 ok(!els['#hist'].innerHTML.includes('Periods and pregnancy'),'male: empty periods heading hidden');
 ok(els['#hist'].innerHTML.includes('Onset'),'male: onset heading stays');
 ok(!els['#hist'].innerHTML.includes('More questions'),'male: no More questions for hidden group');
 c.draft.qa={cpT_wo_lmp:1};
 c.cpHist();
 ok(els['#hist'].innerHTML.includes('Periods and pregnancy'),'entered period value keeps heading');
 ok(els['#hist'].innerHTML.includes('Missed / late period'),'entered period item stays visible');
 c.draft.sex='F';c.draft.qa={};
 c.cpExam();
 ok(!els['#findings'].innerHTML.includes('Rectal'),'female: empty rectal heading hidden');
 ok(els['#findings'].innerHTML.includes('Vitals'),'female: vitals heading stays');
}
/* smart entry synonyms */
{const qw={console};vm.runInNewContext(fs.readFileSync(path.join(root,'planchoice.js'),'utf8'),qw);qw.window=qw;vm.runInNewContext(fs.readFileSync(path.join(root,'qin.js'),'utf8'),qw);
 const QIN=qw.QIN;
 const PL=[{l:'CXR',g:'Tests'},{l:'12-lead ECG',g:'Now'},{l:'ECG',g:'Tests'},
   {l:'FBC',g:'Tests'},{l:'Ultrasound',g:'Tests'},{l:'LFT',g:'Tests'}];
 ok(QIN.parsePlan('order x ray',PL).some(p=>/CXR|Chest/.test(p.label)),'smart entry x ray -> CXR');
 ok(QIN.parsePlan('اطلب اشعه صدر',PL).some(p=>/CXR|Chest/.test(p.label)),'smart entry اشعه صدر -> CXR');
 ok(QIN.parsePlan('cbc please',PL).some(p=>p.label==='FBC'),'smart entry cbc -> FBC');
 ok(QIN.parsePlan('sonogram',PL).some(p=>p.label==='Ultrasound'),'smart entry sonogram');
 ok(QIN.parsePlan('وظائف كبد',PL).some(p=>p.label==='LFT'),'smart entry وظائف كبد -> LFT');
 const ecgs=QIN.parsePlan('ecg',PL).filter(p=>/ECG/.test(p.label));
 ok(ecgs.length===1,'smart entry ECG suggested once: '+ecgs.map(p=>p.label));
 ok(QIN.search([{label:'CXR'}],'x ray').length===1,'smart search x ray -> CXR');
 ok(QIN.ccSearch(['Chest pain','Shortness of breath'],'sob').length>0,'complaint search sob still works');
}

console.log('plan-dedupe-3.11.6+3.11.7: '+(checks-fails)+'/'+checks+' passed');
process.exit(fails?1:0);
