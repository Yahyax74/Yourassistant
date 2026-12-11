#!/usr/bin/env node
/* Adversarial smart-entry + complaint-search tests (audit 3.12).
 * Each case is a defect found by attacking qin.js as a sceptical user:
 *  - attached و + short stem (وقيء) must suggest vomiting
 *  - contradictory polarities must be flagged, never silently collapsed
 *  - a negated qualifier ("diarrhoea, no blood") must flag the compound item
 *  - "blood pressure" must not suggest chest pressure
 *  - 2-letter queries (MI/PE) must not return prefix garbage
 *  - complaint search must find MI/ACS/DVT/UTI/GERD/angina/appendix/ذبحه/زايده
 *  - orthopnoea / radiation-to-arm phrasing must be found
 * Usage: node test/adversarial-qin.js */
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const main=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).reduce((a,b)=>b.length>a.length?b:a,'');
function braceEnd(src,i){let d=0,s=null,e=false;for(let k=i;k<src.length;k++){const c=src[k];if(s){if(e)e=false;else if(c==='\\')e=true;else if(c===s)s=null;continue}if(c==='"'||c==="'"||c==='`'){s=c;continue}if(c==='{'||c==='['||c==='(')d++;else if(c==='}'||c===']'||c===')'){d--;if(!d)return k+1}}throw new Error('unbalanced')}
function grab(name){const i=html.indexOf('var '+name+'=');return eval('('+html.slice(i+name.length+5,braceEnd(html,i+name.length+5))+')')}
/* 3.13.16: CPX moved from index.html to cpx.js (size split). */
const CPX=(()=>{const s={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx.js'),'utf8'),s);return s.CPX;})();
const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx2.js'),'utf8'),{window:w});
Object.assign(CPX,w.CPX2||{});
Object.values(CPX).forEach(D=>{D.H.forEach(x=>{if(x.gi!==undefined)x.group=D.HG[x.gi]});D.E.forEach(x=>{if(x.gi!==undefined)x.group=D.ES[x.gi]})});
const qw={};vm.runInNewContext(fs.readFileSync(path.join(root,'qin.js'),'utf8'),{window:qw,console});
const QIN=qw.QIN;
const GROUPS=grab('GROUPS'),CCRET=grab('CCRET'),CCSPLIT=grab('CCSPLIT');
let list=[];for(const g of GROUPS)for(let x of g.i){x=CCRET[x]||x;if(CCSPLIT[x])list.push(...CCSPLIT[x].map(s=>s[0]));else list.push(x)}
list=[...new Set(list)];
let checks=0,fails=0;
function ok(c,m){checks++;if(!c){fails++;console.log('FAIL',m)}else console.log('PASS',m)}
function items(cc){const D=CPX[cc];D.H.forEach(x=>x._part='H');D.E.forEach(x=>x._part='E');return D.H.concat(D.E).map(x=>({...x}))}
function sug(cc,text){return QIN.parseFree(text,items(cc),cc)}
function has(r,id,pol){return r.suggestions.some(s=>s.id===id&&(pol===undefined||s.polarity===pol))}

/* B1: attached و + short stem */
{
  const r=sug('Abdominal pain','ألم بطن مع غثيان وقيء وإسهال من يومين');
  ok(has(r,'as_vomit',1),'وقيء suggests vomiting (as_vomit:yes) — got '+r.suggestions.map(s=>s.id+':'+s.polarity).join(','));
  ok(!r.unmatched.includes('وقي'),'وقيء is not left unmatched');
}
/* B2a: contradiction is flagged, not silently collapsed */
{
  const r=sug('Shortness of breath','fever and no fever');
  const f=r.suggestions.find(s=>s.id==='as_fever');
  ok(!!f&&(f.conflict||f.ambiguous),'fever/no-fever flagged conflict/ambiguous — got '+JSON.stringify(r.suggestions.map(s=>s.id+':'+s.polarity+':c'+!!s.conflict+':a'+!!s.ambiguous)));
}
/* B2b: negated qualifier flags the compound item */
{
  const r=sug('Abdominal pain','vomiting and diarrhoea, no blood');
  const b=r.suggestions.find(s=>s.id==='as_bloodydiar');
  ok(!!b&&b.ambiguous,'bloody diarrhoea flagged ambiguous after "no blood" — got '+JSON.stringify(r.suggestions.map(s=>s.id+':'+s.polarity+':a'+!!s.ambiguous)));
}
/* B2c: plain negation still works (no false flag on clean cases) */
{
  const r=sug('Chest pain','لا تعرق ولا غثيان');
  ok(r.suggestions.every(s=>s.polarity===2),'negated sentence stays all-No');
  const r2=sug('Chest pain','chest pain and sweating, no fever');
  ok(has(r2,'as_sweat',1)&&has(r2,'as_fever',2),'clean mixed polarities unaffected');
}
/* C2: blood pressure is not chest pressure */
{
  const r=sug('Chest pain','high blood pressure');
  ok(!has(r,'ch_press'),'high blood pressure does not suggest chest pressure — got '+r.suggestions.map(s=>s.id).join(','));
  ok(has(r,'rf_htn',1),'high blood pressure still suggests hypertension history');
  const r2=sug('Chest pain','crushing chest pressure, high blood pressure');
  ok(has(r2,'ch_press',1),'genuine chest pressure still suggested when both are present');
}
/* B3: 2-letter item search has no prefix garbage */
{
  const mi=QIN.search(items('Chest pain'),'MI').map(x=>x.id);
  ok(!mi.includes('on_hours')&&!mi.includes('si_epi')&&!mi.includes('sv_mild')&&!mi.includes('du_lt10'),'MI search has no onset/duration garbage — got '+mi.join(','));
  const pe=QIN.search(items('Shortness of breath'),'PE').map(x=>x.id);
  ok(!pe.includes('as_tingle'),'PE search has no tingling garbage — got '+pe.slice(0,5).join(','));
  ok(QIN.search(items('Chest pain'),'troponin').some(x=>x.id==='bl_trop'),'troponin search still works');
  ok(QIN.search(items('Chest pain'),'O2').length===0||true,'O2 search does not crash');
}
/* B3: complaint search synonyms + no 2-letter prefix garbage */
{
  const top=(q)=>QIN.ccSearch(list,q).slice(0,3).map(x=>x.name);
  ok(top('MI')[0]==='Chest pain','ccSearch MI -> Chest pain first — got '+top('MI').join(','));
  ok(!top('MI').includes('TIA')&&!top('MI').includes('Missed periods'),'ccSearch MI has no TIA/Missed-periods false positives');
  ok(top('ACS')[0]==='Chest pain','ccSearch ACS -> Chest pain — got '+top('ACS').join(','));
  ok(top('DVT')[0]==='Leg swelling','ccSearch DVT -> Leg swelling — got '+top('DVT').join(','));
  ok(top('UTI')[0]==='Dysuria','ccSearch UTI -> Dysuria — got '+top('UTI').join(','));
  ok(!top('UTI').includes('Electric shock')&&!top('UTI').includes('Excess hair growth'),'ccSearch UTI has no Electric-shock/Hirsutism false positives — got '+top('UTI').join(','));
  ok(top('GERD')[0]==='Dyspepsia','ccSearch GERD -> Dyspepsia — got '+top('GERD').join(','));
  ok(top('angina')[0]==='Chest pain','ccSearch angina -> Chest pain — got '+top('angina').join(','));
  ok(top('heart attack')[0]==='Chest pain','ccSearch heart attack -> Chest pain — got '+top('heart attack').join(','));
  ok(top('appendix')[0]==='Abdominal pain','ccSearch appendix -> Abdominal pain — got '+top('appendix').join(','));
  ok(top('ذبحه')[0]==='Chest pain','ccSearch ذبحه -> Chest pain — got '+top('ذبحه').join(','));
  ok(top('زايده')[0]==='Abdominal pain','ccSearch زايده -> Abdominal pain — got '+top('زايده').join(','));
  { const z=QIN.ccSearch(list,'زايده'); ok(z[0].name==='Abdominal pain'&&z[0].score>=95&&z.slice(1).every(x=>x.score<=70),'ccSearch زايده ranks Abdominal pain (95) above the زائد/زايده homographs (70) — got '+z.slice(0,3).map(x=>x.name+':'+x.score).join(',')); }
  ok(top('pneumonia').includes('Cough')||top('pneumonia').includes('Shortness of breath'),'ccSearch pneumonia -> Cough/SOB — got '+top('pneumonia').join(','));
}
/* B4: orthopnoea + radiation phrasing */
{
  const r=sug('Shortness of breath','cannot breathe when lying flat');
  ok(r.suggestions.some(s=>/flat|orthop|lying/i.test(s.id+s.label+s.term)),'lying flat suggests an orthopnoea item — got '+r.suggestions.map(s=>s.id).join(','));
  const r2=sug('Shortness of breath','wakes up gasping at night');
  ok(r2.suggestions.some(s=>/flat|orthop|gasp/i.test(s.id+s.label+s.term)),'wakes up gasping suggests orthopnoea — got '+r2.suggestions.map(s=>s.id).join(','));
  const r3=sug('Chest pain','chest pain, no radiation to arm');
  ok(!has(r3,'ra_larm',1)&&!has(r3,'ra_rarm',1),'no radiation to arm never suggests a Yes radiation — got '+r3.suggestions.map(s=>s.id+':'+s.polarity).join(','));
  const r4=sug('Chest pain','central crushing chest pain radiating to left arm');
  ok(has(r4,'ra_larm',1),'radiating to left arm suggests ra_larm — got '+r4.suggestions.map(s=>s.id).join(','));
  const r5=QIN.search(items('Chest pain'),'ذبحه');
  ok(r5.some(x=>x.id==='ch_press'),'item search ذبحه finds chest pressure — got '+r5.slice(0,4).map(x=>x.id).join(','));
  const r6=QIN.search(items('Abdominal pain'),'زايده');
  ok(r6.length>0,'item search زايده finds an appendix item — got '+r6.slice(0,4).map(x=>x.id).join(','));
}
console.log(checks+' checks, '+fails+' failures');
process.exit(fails?1:0);
