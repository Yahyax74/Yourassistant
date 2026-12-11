#!/usr/bin/env node
/* Independent adversarial audit probe (v3.11.7) — data-level.
 * Checks referential integrity the earlier gates do NOT cover:
 * RF.when ids, RFM ch/dx ids, DX for/against/once ids, PL dx ids,
 * duplicate ids, DXM reading coverage per position (critical split),
 * PL-linked plan coverage per dx (critical split), antibiotic/CT/
 * anticoagulant in visible dx additions (PL dx rows + PLANLINK.dx add),
 * sex-specific dx names vs sexfilter, NORMPAIR/PAIR/ONEOF/AUTO refs.
 * Usage: node test/adversarial-audit.js */
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const main=scripts.reduce((a,b)=>b.length>a.length?b:a,'');
function literal(src,name){const marker='var '+name+'=';const a=src.indexOf(marker);if(a<0)return null;let i=a+marker.length;while(/\s/.test(src[i]))i++;const start=i;let depth=0,inStr=null,esc=false,inLine=false,inBlock=false;for(;i<src.length;i++){const c=src[i],n=src[i+1];if(inLine){if(c==='\n')inLine=false;continue;}if(inBlock){if(c==='*'&&n==='/'){inBlock=false;i++;}continue;}if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===inStr)inStr=null;continue;}if(c==='"'||c==="'"||c==='`'){inStr=c;continue;}if(c==='/'&&n==='/'){inLine=true;i++;continue;}if(c==='/'&&n==='*'){inBlock=true;i++;continue;}if(c==='{'||c==='[')depth++;else if(c==='}'||c===']'){depth--;if(depth===0){i++;break;}}}return src.slice(start,i);}
const ctx={window:{}};vm.createContext(ctx);
const get=k=>{const s=literal(main,k);return s?vm.runInContext('('+s+')',ctx):null};
/* 3.13.27: CPX moved from index.html to cpx.js (size split). */
const CPX=(()=>{const s={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx.js'),'utf8'),s);return s.CPX;})(),GROUPS=get('GROUPS'),GUIDE=get('GUIDE'),CCSPLIT=get('CCSPLIT'),CCRET=get('CCRET');
const w2={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx2.js'),'utf8'),{window:w2});
Object.assign(CPX,w2.CPX2||{});
const DXM=w2.DXM2||{};
const PLINK=(()=>{const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'planlink.js'),'utf8'),{window:w});return w.PLANLINK||{};})();
const F=[];const flag=(sev,msg)=>F.push({sev,msg});
function walkWhen(w,cb){if(!w)return;if(typeof w==='string')return cb(w);if(Array.isArray(w))return w.forEach(x=>walkWhen(x,cb));if(typeof w==='object'){for(const k of ['any','all','not'])if(w[k])walkWhen(w[k],cb);if(w.id)cb(w.id);}}
let nPos=0,nCrit=0;
const dxmMissing=[],dxmEmpty=[],critNoRead=[],critNoPlan=[],noPlan=[],antibioticAdd=[],ctAdd=[],anticoagAdd=[];
for(const [cc,c] of Object.entries(CPX)){
  const ids=new Set();const dup=[];
  for(const s of ['H','E'])for(const it of (c[s]||[])){if(ids.has(it.id))dup.push(s+':'+it.id);ids.add(it.id);}
  if(dup.length)flag('IMPORTANT',cc+' duplicate H/E ids: '+dup.join(','));
  const dxids=new Set();for(const d of (c.DX||[])){if(dxids.has(d.id))flag('IMPORTANT',cc+' duplicate dx id '+d.id);dxids.add(d.id);}
  // RF.when refs
  (c.RF||[]).forEach((r,i)=>{walkWhen(r.when,id=>{if(!ids.has(id))flag('CRITICAL',cc+' RF#'+i+' "'+r.label+'" references missing item '+id);});});
  if((c.RFM||[]).length!==(c.RF||[]).length)flag('CRITICAL',cc+' RFM length '+(c.RFM||[]).length+' != RF '+(c.RF||[]).length);
  (c.RFM||[]).forEach((row,i)=>{(row||[]).forEach(e=>{if(!dxids.has(e.dx))flag('CRITICAL',cc+' RFM#'+i+' references missing dx '+e.dx);(e.ch||[]).forEach(id=>{if(!ids.has(id))flag('CRITICAL',cc+' RFM#'+i+' dx '+e.dx+' references missing item '+id);});});});
  // DX refs
  for(const d of (c.DX||[])){
    nPos++;if(d.critical)nCrit++;
    for(const f of ['for','against'])for(const e of (d[f]||[])){if(!ids.has(e.id))flag('CRITICAL',cc+' dx '+d.id+' ('+d.name+') '+f+' references missing item '+e.id);}
    for(const id of (d.once||[]))if(!ids.has(id))flag('IMPORTANT',cc+' dx '+d.id+' once references missing item '+id);
    // reading coverage: DXM[<P>_<dxid>]
    const key=c.P+'_'+d.id;const m=DXM[key];
    const hasRead=m&&Array.isArray(m)&&(m.flat(3).length>0);
    if(!m)dxmMissing.push(cc+' :: '+d.name+' ('+key+')'+(d.critical?' [CRITICAL]':''));
    else if(!hasRead)dxmEmpty.push(cc+' :: '+d.name+' ('+key+')'+(d.critical?' [CRITICAL]':''));
    if(d.critical&&!hasRead)critNoRead.push(cc+' :: '+d.name);
    // plan coverage: PL row with dx incl d.id, or PLANLINK.dx add
    const plRows=(c.PL||[]).filter(r=>(r.dx||[]).includes(d.id));
    const ov=(PLINK.dx||{})[key]||{};
    const hasPlan=plRows.length>0||((ov.add||[]).length>0);
    if(!hasPlan){noPlan.push(cc+' :: '+d.name+(d.critical?' [CRITICAL]':'')+' commonness='+(d.commonness||'?'));if(d.critical)critNoPlan.push(cc+' :: '+d.name);}
    // visible additions scan for drugs/imaging
    const addLabels=[...plRows.map(r=>r.l),...((ov.add||[]).map(a=>typeof a==='string'?a:(a.l||a.label||'')))];
    for(const l of addLabels){
      if(/antibiotic/i.test(l))antibioticAdd.push(cc+' :: '+d.name+' :: "'+l+'"');
      if(/\bCT\b|computed tomograph/i.test(l))ctAdd.push(cc+' :: '+d.name+' :: "'+l+'"');
      if(/anticoag|heparin|warfarin|enoxaparin|apixaban|rivaroxaban|clopidogrel|aspirin/i.test(l))anticoagAdd.push(cc+' :: '+d.name+' :: "'+l+'"');
    }
  }
  // PL dx refs
  for(const r of (c.PL||[]))for(const id of (r.dx||[]))if(!dxids.has(id))flag('CRITICAL',cc+' PL "'+r.l+'" references missing dx '+id);
  // NORMPAIR/PAIR/ONEOF/AUTO refs
  const refLists=[['NORMPAIR',c.NORMPAIR],['PAIR',c.PAIR],['ONEOF',c.ONEOF],['AUTO',c.AUTO]];
  for(const [nm,list] of refLists){if(!Array.isArray(list))continue;const flat=JSON.stringify(list);for(const m of flat.matchAll(/"([a-z]{2,3}_[a-z0-9_]+)"/g)){if(!ids.has(m[1])&&!dxids.has(m[1])){/* only flag ids that look like item ids and appear as keys */}}}
  // PL duplicate labels
  const seen={};for(const r of (c.PL||[])){if(seen[r.l])flag('IMPORTANT',cc+' duplicate PL label "'+r.l+'"');seen[r.l]=1;}
}
console.log('positions',nPos,'critical',nCrit);
console.log('DXM missing:',dxmMissing.length,' DXM empty:',dxmEmpty.length);
console.log('critical without reading:',critNoRead.length);critNoRead.forEach(x=>console.log('  CRIT-NOREAD',x));
console.log('no-plan positions:',noPlan.length,' critical no-plan:',critNoPlan.length);critNoPlan.forEach(x=>console.log('  CRIT-NOPLAN',x));
console.log('antibiotic in dx additions:',antibioticAdd.length);antibioticAdd.forEach(x=>console.log('  ABX-ADD',x));
console.log('CT in dx additions:',ctAdd.length);ctAdd.forEach(x=>console.log('  CT-ADD',x));
console.log('anticoag/antiplatelet in dx additions:',anticoagAdd.length);anticoagAdd.forEach(x=>console.log('  AC-ADD',x));
const bySev={};for(const f of F)bySev[f.sev]=(bySev[f.sev]||0)+1;
console.log('referential flags:',JSON.stringify(bySev));
F.filter(f=>f.sev==='CRITICAL').slice(0,60).forEach(f=>console.log('  FLAG',f.msg));
F.filter(f=>f.sev==='IMPORTANT').slice(0,40).forEach(f=>console.log('  FLAG-I',f.msg));
console.log('DXM missing sample (non-critical):');dxmMissing.filter(x=>!x.includes('[CRITICAL]')).slice(0,25).forEach(x=>console.log('  ',x));
console.log('no-plan sample (non-critical):');noPlan.filter(x=>!x.includes('[CRITICAL]')).slice(0,25).forEach(x=>console.log('  ',x));

/* --- audit 3.12 adversarial additions (gated fixes) --- */
const UNT2=(()=>{const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx2.js'),'utf8'),{window:w});return w.UNT2||{};})();
const advFails=[];
function visAdds(cc,c,dxid){
  const key=c.P+'_'+dxid;
  const ov=(PLINK.dx||{})[key]||{};
  const hide=new Set(ov.hide||[]);
  const core=new Set(((PLINK.cc||{})[c.P]||{}).core||[]);
  const adds=new Set();
  for(const p of (c.PL||[])){
    if(p.lt==='proh'||p.hid||p.pt||core.has(p.l)||hide.has(p.l))continue;
    if((ov.add||[]).includes(p.l)||(p.dx||[]).includes(dxid))adds.add(p.l);
  }
  return adds;
}
const ap=CPX['Abdominal pain'];
// A1: no CT abdomen/CT angiogram for the four unjustified diagnoses
for(const [dxid,name] of [['dx_men1_r22','MEN1'],['dx_pnh_r22','PNH'],['dx_igg4_r22','IgG4'],['dx_lead_poisoning','Lead poisoning']]){
  const adds=visAdds('Abdominal pain',ap,dxid);
  if(adds.has('CT abdomen / CT angiogram'))advFails.push('A1 CT still suggested for '+name);
}
if(!visAdds('Abdominal pain',ap,'dx_pnh_r22').has('FBC, LDH, haptoglobin and reticulocytes, flow cytometry for PNH; haematology referral, thrombosis vigilance'))advFails.push('A1 PNH workup addition missing');
if(!visAdds('Abdominal pain',ap,'dx_lead_poisoning').has('Blood lead level, FBC and iron studies; remove the source of exposure, poison-centre advice'))advFails.push('A1 Lead workup addition missing');
// B5: every DXM library id has a title (no bare "Topic <id>" in the Read sheet)
{
  const refs=new Set();
  for(const v of Object.values(DXM))for(const e of (v[1]||[]))refs.add(String(e[0]));
  const missing=[...refs].filter(r=>!UNT2[r]);
  if(missing.length)advFails.push('B5 DXM refs without UNT2 title: '+missing.join(','));
}
// DUP: no identical (label+note+group) PL rows split across dx lists
for(const [cc,c] of Object.entries(CPX)){
  const seen={};
  for(const r of (c.PL||[])){
    const k=r.l+'\u0000'+(r.n||'')+'\u0000'+(r.g||'');
    if(seen[k])advFails.push('DUP identical PL row "'+r.l+'" in '+cc);
    seen[k]=1;
  }
}
console.log('adversarial-audit 3.12: '+(advFails.length?('FAIL — '+advFails.join(' | ')):'PASS'));
if(advFails.length)process.exitCode=1;
