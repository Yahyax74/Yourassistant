const rows=require("/tmp/plparts-all.json");
const EXPL=/^(- |Then\b|Two sites|Any lines|BP allows|Repeat at\b|Repeat in\b)/i;
const ACT=/\b(do|give|start|stop|arrange|refer|check|monitor|repeat|assess|consider|admit|discharge|send|order|perform|obtain|measure|review|discuss|document|escalate|call|contact|request|book|take|use|add|hold|continue|avoid|treat|manage|investigate|screen|test|examine|image|scan|biopsy|culture|drain|remove|insert|place|apply|administer|prescribe|titrate|wean|intubate|ventilate|resuscitate|decompress|operate|transfer|look|protect|feel|listen|palpate|auscultate|inspect|weigh|record|note|educate|advise|counsel|reassure|follow|chase|notify|alert|warn|plan|prepare|provide|offer|encourage|support|replace|correct|restore|maintain|prevent|control|reduce|increase|decrease|adjust|change|switch|try|ensure|confirm|exclude|rule|suspect|think|worry|watch|observe|wait|repeat|recheck|reassess|re-evaluate|re-evaluate|recheck)\b/i;
function isFrag(p,rowParts){
  const q=p.trim();
  if(EXPL.test(q)) return true;
  if(/^\(.*\)$/.test(q)&&q.split(" ").length<=2) return true;
  if(/^(and|or|with|without|if|per|via|at|in|on|for|to|from)\b/i.test(q)) return true;
  if(/\b(and|or|then)$/i.test(q)) return true;
  if(rowParts.filter(x=>x.trim().toLowerCase()===q.toLowerCase()).length>1) return true;
  if(/^(If|When|Unless|Otherwise)\b/i.test(q)&&!/:/.test(q)&&!ACT.test(q)&&!/\b(assessment|pathway|referral|review|monitoring|test|investigation|procedure|treatment|therapy|management|care|support|advice|education|workup|screen|check|exam|imaging|scan|echo|ecg|cxr|ct|mri|us|bloods|urine|culture|biopsy|drainage|surgery|admission|discharge|follow-up|followup|observation|escalation|resuscitation|stabilisation|stabilization)\b/i.test(q)) return true;
  return false;
}
let fragRows=[];
for(const r of rows){ if(!r.parts||r.parts.length<2) continue;
  const bad=r.parts.filter(p=>isFrag(p,r.parts));
  if(bad.length) fragRows.push({cc:r.cc,P:r.P,l:r.l,parts:r.parts,bad});
}
console.log("split rows:",rows.filter(r=>r.parts&&r.parts.length>1).length,"frag rows:",fragRows.length);
for(const f of fragRows) console.log("##",f.cc,"|",f.l,"\n   parts:",JSON.stringify(f.parts),"\n   BAD:",JSON.stringify(f.bad));
require("fs").writeFileSync("test/scratch/frag-rows.json",JSON.stringify(fragRows,null,1));
