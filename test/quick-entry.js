#!/usr/bin/env node
/* Quick finding entry (3.6.0): instant search, free-text suggestions,
   rational within-section ordering. Measures suggestion precision/recall
   on realistic Arabic/English sentences against expected item ids. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const main=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).reduce((a,b)=>b.length>a.length?b:a,'');
function braceEnd(src,i){let d=0,s=null,e=false;for(let k=i;k<src.length;k++){const c=src[k];if(s){if(e)e=false;else if(c==='\\')e=true;else if(c===s)s=null;continue}if(c==='"'||c==="'"||c==='`'){s=c;continue}if(c==='{'||c==='['||c==='(')d++;else if(c==='}'||c===']'||c===')'){d--;if(!d)return k+1}}throw new Error('unbalanced')}
/* 3.13.12: CPX moved from index.html to cpx.js (size split). */
const CPX=(()=>{const s={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx.js'),'utf8'),s);return s.CPX;})();
const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx2.js'),'utf8'),{window:w});
Object.assign(CPX,w.CPX2||{});
/* normalise groups like the app does */
Object.values(CPX).forEach(D=>{
  D.H.forEach(x=>{if(x.gi!==undefined){x.group=D.HG[x.gi];}});
  D.E.forEach(x=>{if(x.gi!==undefined){x.group=D.ES[x.gi];}});
});
const qw={};vm.runInNewContext(fs.readFileSync(path.join(root,'qin.js'),'utf8'),{window:qw,console});
const QIN=qw.QIN;
let fails=0,checks=0;
function ok(c,m){checks++;if(!c){fails++;console.log('FAIL',m)}}

/* ---- search ---- */
const cp=CPX['Chest pain'];
ok(QIN.search(cp.H,'sweating').some(x=>x.id==='as_sweat'),'search sweating');
ok(QIN.search(cp.H,'تعرق').some(x=>x.id==='as_sweat'),'search تعرق');
ok(QIN.search(cp.H,'SOB').some(x=>x.id==='as_sob'),'search SOB');
ok(QIN.search(cp.H,'GTN').some(x=>x.id==='rl_gtn'),'search GTN');
ok(QIN.search(cp.H,'ضيق نفس').some(x=>x.id==='as_sob'),'search ضيق نفس');
ok(QIN.search(cp.H,'zzzz').length===0,'search nonsense empty');
const t0=Date.now();for(let i=0;i<200;i++)QIN.search(cp.H.concat(cp.E),'تعرق');
const ms=(Date.now()-t0)/200;ok(ms<16,'search fast '+ms.toFixed(2)+'ms');

/* ---- free text: expected id:polarity ---- */
const CASES=[
 ['Chest pain','ألم صدري ضاغط من ساعتين يمتد لليد اليسرى مع تعرق، لا ضيق نفس',
  {ch_press:1,ra_larm:1,as_sweat:1,as_sob:2},2],
 ['Chest pain','central crushing chest pain radiating to jaw, sweating and nausea, no fever',
  {si_retro:1,ra_jaw:1,as_sweat:1,as_nausea:1,as_fever:2},null],
 ['Chest pain','ألم حارق بعد الأكل يخف بمضاد الحموضة، بدون تعرق',
  {ch_burn:1,as_sweat:2},null],
 ['Fever','حمى من ثلاثة أيام مع قشعريرة وكحة وبلغم، لا طفح',
  {on_rigor:1,ce_cough:1,ce_sputum:1,sk_rash:2},3],
 ['Shortness of breath','ضيق نفس عند المجهود وينام على ثلاث مخدات، مع تورم بالرجلين',
  {co_exert:1,co_flat:1,as_legs:1},null],
 ['Headache','صداع شديد مفاجئ أسوأ ألم في حياته مع قيء، لا حمى',
  {on_first:1,ch_severe:1,as_nausea:1,as_fever:2},null],
 ['Abdominal pain','ألم بطن مع غثيان وقيء وإسهال من يومين',
  {as_nausea:1,as_vomit:1,as_diar:1},2],
];
let tp=0,fp=0,fn=0;
for(const [cc,text,exp,dur] of CASES){
  const D=CPX[cc];if(!D){ok(false,'missing complaint '+cc);continue}
  D.H.forEach(x=>x._part='H');D.E.forEach(x=>x._part='E');const r=QIN.parseFree(text,D.H.concat(D.E),cc);
  const got={};r.suggestions.filter(s=>!s.conflict&&!s.dup).forEach(s=>got[s.id]=s.polarity);
  console.log('\n['+cc+']',text);
  console.log('  ->',r.suggestions.map(s=>(s.conflict?'~':'')+s.id+':'+(s.polarity===1?'yes':'no')+'('+s.term+')').join(' '));
  console.log('  duration',JSON.stringify(r.duration),'unmatched',r.unmatched.join(' '));
  for(const id in exp){
    if(got[id]===exp[id])tp++;else{fn++;ok(false,cc+' expected '+id+':'+exp[id]+' got '+got[id])}
  }
  for(const id in got)if(!(id in exp))fp++;
  if(dur!==null)ok(r.duration&&r.duration.value===dur,cc+' duration '+dur+' got '+JSON.stringify(r.duration));
  ok(r.suggestions.length>0,cc+' suggestions nonempty');
}
/* negation must never flip to yes */
{
  const r=QIN.parseFree('لا تعرق ولا غثيان',cp.H);
  ok(r.suggestions.every(s=>s.polarity===2),'negated sentence all No: '+JSON.stringify(r.suggestions.map(s=>s.id+':'+s.polarity)));
}
/* unmatched words stay visible */
{
  const r=QIN.parseFree('ألم ضاغط مع زغللة غريبة',cp.H);
  ok(r.unmatched.length>0,'unmatched visible '+r.unmatched.join(' '));
}
/* duration forms */
ok(QIN.parseDuration('من ساعتين').value===2,'duration ساعتين');
ok(QIN.parseDuration('for 3 days').value===3,'duration 3 days');
ok(QIN.parseDuration('منذ أسبوع')&&QIN.parseDuration('منذ أسبوع').value===1,'duration bare week');

/* ---- ordering ---- */
{
  const assoc=cp.H.filter(x=>x.group==='Associated symptoms');
  const ordered=QIN.order(assoc.slice(),cp);
  console.log('\nAssociated order:',ordered.map(x=>x.id).join(' '));
  ok(ordered.length===assoc.length&&assoc.every(x=>ordered.includes(x)),'order is permutation');
  ok(ordered[ordered.length-1].gn,'None (gn) last');
  const onset=cp.H.filter(x=>x.group==='Onset');
  ok(QIN.order(onset.slice(),cp).map(x=>x.id).join()===onset.map(x=>x.id).join(),'single-choice scale keeps authored order');
  const sev=cp.H.filter(x=>x.group==='Severity');
  ok(QIN.order(sev.slice(),cp).map(x=>x.id).join()===sev.map(x=>x.id).join(),'severity scale keeps authored order');
  /* essential before non-essential within a multi section, across all complaints */
  let violations=0,sections=0;
  for(const cc in CPX){
    const D=CPX[cc];
    for(const part of ['H','E']){
      const groups=part==='H'?D.HG:D.ES;
      for(const g of groups){
        const items=D[part].filter(x=>x.group===g);
        if(items.length<3)continue;
        const o=QIN.order(items.slice(),D);
        if(o.length!==items.length||!items.every(x=>o.includes(x)))violations++;
        sections++;
      }
    }
  }
  ok(violations===0,'order permutation across '+sections+' sections, violations '+violations);
}
console.log('\nfree-text expected-set: TP',tp,'FP(extra suggestions)',fp,'FN',fn);
console.log(checks+' checks, '+fails+' failures');
process.exit(fails?1:0);
