#!/usr/bin/env node
/* Detailed tour + UI language (3.8.0): choice dialog, full-tour steps
   in both languages, demo-case isolation, structural-only i18n. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
let fails=0,checks=0;
function ok(c,m){checks++;if(!c){fails++;console.log('FAIL',m)}}
ok(html.includes('tourChoice()'),'! button opens tour choice');
ok(html.includes('جولة مختصرة — الأساسيات')&&html.includes('جولة مفصّلة — تعرّف على كل ما تستطيع فعله'),'both tour options labelled in user language');
const i18nSrc=fs.readFileSync(path.join(root,'i18n.js'),'utf8');
ok(i18nSrc.includes('wardlog.lang'),'language persisted');
ok(/i18n\.js\?v=/.test(html),'index loads version-stamped i18n.js');
ok(html.includes('langCardHTML()'),'language card in Settings');

/* extract and run the i18n/tour module with stubs */
const start=html.indexOf('/* ===== UI language');
const end=html.indexOf('function tourEl()');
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
vm.runInContext(i18nSrc+html.slice(start,end)+';this.__x={TSTEPS_FULL,TSTEPS,UIAR,setLang,uiLang,tourLang,tourDemoStart,tourDemoEnd,getDraft:()=>draft};',ctx);
const X=ctx.__x;
ok(X.TSTEPS_FULL.length>=18,'detailed tour steps '+X.TSTEPS_FULL.length);
ok(X.TSTEPS_FULL.every(s=>s.ar&&s.en&&s.tab&&s.sel),'every detailed step bilingual with tab+selector');
ok(X.TSTEPS.length>=6&&X.TSTEPS.length<X.TSTEPS_FULL.length,'short tour stays short: '+X.TSTEPS.length);
ok(X.TSTEPS.every(s=>s.ar&&s.en&&s.tab&&s.sel&&!s.t),'every short step bilingual with tab+selector');
const joined=X.TSTEPS_FULL.map(s=>s.ar+s.en).join(' ');
for(const kw of ['SOB','كتمة','Rest negative','الباقي سلبي','DO NOT MISS','Read','Rx','HEART','QR','hand over','تسليم','Log','Library','المكتبة','PIN','DEMO','offline','أوفلاين','Smart entry','الإدخال الذكي','Notes','ملاحظات','Summary','الملخص','Full','الكامل','Calcs','الحاسبات','Draft saved','مسودة محفوظة','Recently deleted','المحذوفة مؤخرًا','backup','نسخة احتياطية','safety copies','نسخ أمان','text size','حجم النص','home screen','الشاشة الرئيسية','colours only','ألوانها فقط','Ask next','اسأل التالي','supports','يدعمه'])
  ok(joined.includes(kw),'detailed tour covers '+kw);
const shortJoined=X.TSTEPS.map(s=>s.ar+s.en).join(' ');
for(const kw of ['SOB','Smart entry','الإدخال الذكي','Summary','الملخص','Cases','Library','backup','نسخة احتياطية','offline','أوفلاين'])
  ok(shortJoined.includes(kw),'short tour covers '+kw);
/* user language, not build orders: no internal/implementation phrasing */
const allText=joined+' '+shortJoined;
for(const bad of ['ordered rationally','مرتبة بعقلانية','information gain','snapshot','لقطة','dummy data','بيانات وهمية','never saved into your data','لن تُحفظ في بياناتك','microphone','ميكروفون','مايك','Type findings','اكتب النتائج','Tasks & Notes','المهام والملاحظات','selector','DOM','cascade','implementation','تنفيذ'])
  ok(!allText.includes(bad),'no internal phrasing: '+bad);
/* each step short enough for a phone bubble, benefit title first */
for(const [name,steps] of [['full',X.TSTEPS_FULL],['short',X.TSTEPS]])
  for(const st of steps){
    ok(st.ar.length<=420&&st.en.length<=420,name+' step readable length');
    ok(st.ar.startsWith('<b>')&&st.en.startsWith('<b>'),name+' step opens with benefit title');
  }
/* every selector token exists in the app markup/templates */
for(const st of [...X.TSTEPS_FULL,...X.TSTEPS])
  for(const part of st.sel.split(',').map(x=>x.trim())){
    const id=part.match(/#([A-Za-z0-9_-]+)/), cls=part.match(/\.([A-Za-z0-9_-]+)/), attr=part.match(/data-tab="([a-z]+)"/);
    if(id) ok(html.includes('id="'+id[1]+'"')||html.includes("id='"+id[1]+"'")||html.includes('#'+id[1]),'selector id exists '+part);
    else if(attr) ok(html.includes('data-tab="'+attr[1]+'"'),'selector tab exists '+part);
    else if(cls) ok(html.includes(cls[1]),'selector class exists '+part);
    else ok(html.includes('<'+part)||html.includes(part),'selector exists '+part);
  }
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
