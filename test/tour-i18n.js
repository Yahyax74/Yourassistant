#!/usr/bin/env node
/* Detailed tour + UI language (3.8.0): choice dialog, full-tour steps
   in both languages, demo-case isolation, structural-only i18n. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
let fails=0,checks=0;
function ok(c,m){checks++;if(!c){fails++;console.log('FAIL',m)}}
ok(html.includes('tourChoice()'),'! button opens tour choice');
ok(html.includes('جولة مختصرة')&&html.includes('جولة مفصّلة'),'both tour options labelled');
const i18nSrc=fs.readFileSync(path.join(root,'i18n.js'),'utf8');
ok(i18nSrc.includes('wardlog.lang'),'language persisted');
ok(/i18n\.js\?v=/.test(html),'index loads version-stamped i18n.js');
ok(html.includes('langCardHTML()'),'language card in Settings');

/* extract and run the i18n/tour module with stubs */
const start=html.indexOf('/* ===== UI language');
const end=html.indexOf('/* ===== first-run tour');
ok(start>-1&&end>start,'module present');
const store={};
let draft={cc:'Fever',qa:{x:1},tag:'REAL'};
const ctx={
  console,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},
  document:{body:null,documentElement:{setAttribute(){}},addEventListener(){},querySelectorAll:()=>[]},
  window:{},MutationObserver:undefined,
  blank:()=>({cc:'',qa:{},tag:''}),cpTap(){},cpq:id=>'cp2_'+id,
  esc:s=>s,ccq:'',openGroup:'',tab:'today',draft,
};
ctx.window=ctx;
vm.createContext(ctx);
vm.runInContext(i18nSrc+html.slice(start,end)+';this.__x={TSTEPS_FULL,UIAR,setLang,uiLang,tourLang,tourDemoStart,tourDemoEnd,getDraft:()=>draft};',ctx);
const X=ctx.__x;
ok(X.TSTEPS_FULL.length>=18,'detailed tour steps '+X.TSTEPS_FULL.length);
ok(X.TSTEPS_FULL.every(s=>s.ar&&s.en&&s.tab&&s.sel),'every step bilingual with tab+selector');
const joined=X.TSTEPS_FULL.map(s=>s.ar+s.en).join(' ');
for(const kw of ['SOB','كتمة','Rest negative','DDx','Read','Rx','Calculators','QR','handover','Log','Library','PIN','DEMO','offline','أوفلاين'])
  ok(joined.includes(kw),'tour covers '+kw);
/* demo isolation */
store['wardlog.draft']='REALDRAFT';
X.tourDemoStart();
ok(X.getDraft().tag==='DEMO'&&X.getDraft().cc==='Chest pain','demo case filled');
X.tourDemoEnd();
ok(X.getDraft().tag==='REAL'&&X.getDraft().cc==='Fever','user draft restored');
ok(store['wardlog.draft']==='REALDRAFT','draft storage restored');
/* language */
ok(X.uiLang()==='en','default UI language preserves current (en)');
ok(X.tourLang()==='ar','default tour language preserves current (ar)');
X.setLang('ar');ok(store['wardlog.lang']==='ar'&&X.uiLang()==='ar'&&X.tourLang()==='ar','Arabic persists');
X.setLang('en');ok(X.uiLang()==='en'&&X.tourLang()==='en','English persists');
/* structural only: medical strings must not be translated */
for(const med of ['Chest pain','Heart attack / ACS','Sweating','Short of breath','Fever','Gout'])
  ok(!(med in X.UIAR),'medical not translated: '+med);
for(const ui of ['History','Notes','Calculator','Settings','Library'])
  ok(!!X.UIAR[ui],'structural translated: '+ui);
ok(i18nSrc.includes('.sumtext') && i18nSrc.includes('closest(".chip")') &&
   i18nSrc.includes('[data-xact="setmode"]'),
   'i18n skips summary and medical chips (structural setmode chips switch)');
console.log(checks+' checks, '+fails+' failures');
process.exit(fails?1:0);
