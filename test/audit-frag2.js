const rows=require("/tmp/plparts-all.json");
const freq={};
for(const r of rows){ if(!r.parts||r.parts.length<2) continue;
  for(const p of r.parts){ const k=p.trim().toLowerCase(); freq[k]=(freq[k]||0)+1; } }
const EXPL=/^(- |Then\b|Two sites|Any lines|BP allows|Repeat at\b|Repeat in\b)/i;
function isFrag(p,rowParts){
  const q=p.trim();
  if(EXPL.test(q)) return true;
  if(/^\(.*\)$/.test(q)&&q.split(" ").length<=2) return true;
  if(/^(and|or|with|without|if|per|via|at|in|on|for|to|from)\b/i.test(q)) return true;
  if(/\b(and|or|then)$/i.test(q)) return true;
  if(rowParts.filter(x=>x.trim().toLowerCase()===q.toLowerCase()).length>1) return true;
  // condition-only: starts with If/When/Unless and has no action verb
  if(/^(If|When|Unless)\b/i.test(q)&&!/ (do|give|start|stop|arrange|refer|check|monitor|repeat|assess|consider|admit|discharge|send|order|perform|obtain|measure|review|discuss|document|escalate|call|contact|request|book|take|use|add|hold|continue|avoid|treat|manage|investigate|screen|test|examine|image|scan|biopsy|culture|drain|remove|insert|place|apply|administer|prescribe|titrate|wean|intubate|ventilate|resuscitate|decompress|operate|transfer)\b/i.test(q)) return true;
  // rare + short + not a known test/drug abbreviation
  if(freq[q.toLowerCase()]<=3&&q.length<=28&&!/^(FBC|U&E|ECG|CXR|CT|MRI|US|CRP|BNP|ABG|VBG|LFT|TFT|Hb|WCC|ESR|INR|PT|APTT|D-dimer|LDH|CK|AST|ALT|GGT|ALP|BUN|PCR|BAL|V\/Q|EEG|EMG|NCS|LP|CSF|ECG|PCI|CABG|ICU|HDU|ED|GP|OT|PT|ABCDE|FAST|GCS|PEF|FEV1|SpO2|BP|HR|RR|Temp|BMI|HbA1c|TSH|T4|T3|ACTH|LH|FSH|PRL|GH|IGF|DHEA|Cortisol|Aldosterone|Renin|PTH|Vit D|B12|Folate|Iron|Ferritin|Transferrin|HFE|JAK2|CALR|MPL|HLA|ANA|ANCA|RF|CCP|ASOT|CRP|ESR|HIV|HBV|HCV|TB|AFB|RPR|VDRL|TPHA|EBV|CMV|HSV|VZV|RSV|Legionella|Mycoplasma|Chlamydia|Gonorrhoea|Syphilis|Malaria|Dengue|Leptospirosis|Q fever|Brucella|Lyme|Histoplasma|Coccidioides|Blastomyces|Aspergillus|Candida|Cryptococcus|Pneumocystis|Toxoplasma|Strongyloides|Schistosoma|Entamoeba|Giardia|Cryptosporidium|Cyclospora|Isospora|Microsporidia|Blastocystis|Dientamoeba|Trichomonas|Gardnerella|Candida|Trichophyton|Microsporum|Epidermophyton|Malassezia|Pityrosporum|Sporothrix|Nocardia|Actinomyces|Mycobacterium|Nontuberculous|MAC|MAB|MKS|MCL|MDR| XDR|MSSA|MRSA|VRE|ESBL|CRE|CPE|KPC|NDM|OXA|VIM|IMP|AmpC|TEM|SHV|CTX-M)$/i.test(q)) return true;
  return false;
}
let fragRows=[];
for(const r of rows){ if(!r.parts||r.parts.length<2) continue;
  const bad=r.parts.filter(p=>isFrag(p,r.parts));
  if(bad.length) fragRows.push({cc:r.cc,P:r.P,l:r.l,parts:r.parts,bad});
}
console.log("split rows:",rows.filter(r=>r.parts&&r.parts.length>1).length,"frag rows:",fragRows.length);
// frequency of each bad part
const badFreq={};
for(const f of fragRows) for(const b of f.bad) badFreq[b]=(badFreq[b]||0)+1;
console.log("--- distinct bad parts:",Object.keys(badFreq).length);
for(const [p,n] of Object.entries(badFreq).sort((a,b)=>b[1]-a[1]).slice(0,60)) console.log("  ",n,"x",JSON.stringify(p));
require("fs").writeFileSync("/tmp/frag-rows.json",JSON.stringify(fragRows,null,1));
