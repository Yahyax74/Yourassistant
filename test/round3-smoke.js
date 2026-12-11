#!/usr/bin/env node
/* Round-3 smoke: Read/Rx/Calc/DDx linkage after integration. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const main=scripts.reduce((a,b)=>b.length>a.length?b:a,'');
function lit(name){const marker='var '+name+'=';const a=main.indexOf(marker);let i=a+marker.length;while(/\s/.test(main[i]))i++;const st=i;let d=0,s=null,e=false;for(;i<main.length;i++){const c=main[i];if(s){if(e)e=false;else if(c==='\\')e=true;else if(c===s)s=null;continue}if(c==='"'||c==="'"||c==='`'){s=c;continue}if(c==='{'||c==='[')d++;else if(c==='}'||c===']'){d--;if(!d){i++;break}}}return main.slice(st,i)}
const ctx={};vm.createContext(ctx);const D={};
for(const k of ['RXCQ','RXD'])D[k]=vm.runInContext('('+lit(k)+')',ctx); /* 3.13.19: CPX in cpx.js */ D.CPX=(()=>{const s={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','cpx.js'),'utf8'),s);return s.CPX;})(); D.DXM={}; D.UNT={}; D.DXK={};
const w={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','cpx2.js'),'utf8'),{window:w});Object.assign(D.CPX,w.CPX2); Object.assign(D.DXM,w.DXM2||{}); Object.assign(D.UNT,w.UNT2||{}); for(const cc in D.CPX)for(const d of D.CPX[cc].DX){(D.DXK[d.id]=D.DXK[d.id]||[]).push([D.CPX[cc].P+'_'+d.id,cc])}
const w2={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','r3rx.js'),'utf8'),{window:w2});
let dx=0,crit=0,critNoRead=0,critNoPlan=0,noRead=0,calcLinks=0,rxJust=0;
for(const cc in D.CPX){const C=D.CPX[cc];const plan=new Set();(C.PL||[]).forEach(p=>(p.dx||[]).forEach(id=>plan.add(id)));
  calcLinks+=Object.values(C.CALC||{}).reduce((a,v)=>a+(Array.isArray(v)?v.length:1),0);
  for(const d of C.DX){dx++;const key=C.P+'_'+d.id;const m=D.DXM[key];const has=m&&(m[0].length||m[1].length);
    if(!has)noRead++;if(w2.RXJUST[key])rxJust++;
    if(d.critical){crit++;if(!has)critNoRead++;if(!plan.has(d.id))critNoPlan++}
    if(!D.DXK[d.id])throw new Error('DXK missing '+d.id);
  }}
console.log({complaints:Object.keys(D.CPX).length,dx,crit,critNoRead,critNoPlan,noRead,calcLinks,rxJust,rxWarn:Object.keys(w2.RXWARN).length});
if(critNoRead||critNoPlan)process.exit(1);
console.log('round3 smoke OK');
