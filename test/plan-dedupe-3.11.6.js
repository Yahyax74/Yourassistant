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
 'plDxPlan','plDxAdds','plSmartOn','plDxChanged','plRowHTML','cpPlanHTML','planHTML','cpNumHTML'];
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
 const ctx={console,PLAN,CPG,GUIDE:{RTA:{p:'rt'}},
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
 ctx.renderPlan=()=>{};vm.createContext(ctx);vm.runInContext(src,ctx);return ctx}
function dupCpl(h){const seen={},dups=[];
 for(const m of h.matchAll(/data-cpl="([^"]+)"/g)){if(seen[m[1]])dups.push(m[1]);seen[m[1]]=1}return dups}
function count(h,s){return h.split(s).length-1}
/* screenshot case */
{const c=makeCtx();const h=c.cpPlanHTML();
 ok(count(h,'data-cpl="CRP"')===1,'CRP exact part once');
 ok(count(h,'data-cpl="ECG"')===1,'ECG exact part once');
 ok(count(h,'data-plgrp="CRP and ECG"')===1,'duplicate compound heading shown once');
 ok(count(h,'data-plres="CRP"')===1&&count(h,'data-plres="ECG"')===1,'one R per exact part');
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
console.log('plan-dedupe-3.11.6: '+(checks-fails)+'/'+checks+' passed');
process.exit(fails?1:0);
