/* Exact plan choices (3.11.2): compound plan labels are never newly
   selectable whole. Curated Smart-core parts come from PLANLINK.choice
   (planlink.js); everything else uses this parser. Kept in its own file
   so index.html stays under the push-size limit. Loaded before the main
   script; functions use draft/CP2/PLAN/esc only at call time. */
function plClean(s){return String(s||'').replace(/\s+/g,' ').replace(/\s+([,;:.)])/g,'$1').replace(/([(])\s+/g,'$1').trim().replace(/[.;]+$/,'').trim()}
function plCap(s){s=plClean(s);return s?s.charAt(0).toUpperCase()+s.slice(1):s}
function plSplitTop(s,opts){
  opts=opts||{};var parts=[],cur='',depth=0,i=0;
  while(i<s.length){var c=s[i];
    if(c==='(')depth++;if(c===')')depth=Math.max(0,depth-1);
    if(depth===0){
      if(opts.semi&&c===';'){parts.push(cur);cur='';i++;continue}
      if(opts.comma&&c===','){parts.push(cur);cur='';i++;continue}
      if(opts.plus&&c==='+'&&/\s/.test(s[i-1]||' ')&&/\s/.test(s[i+1]||' ')){parts.push(cur);cur='';i++;continue}
      var rest=s.slice(i),m;
      if(opts.and&&(m=rest.match(/^\s+and\/or\s+/i))){parts.push(cur);cur='';i+=m[0].length;continue}
      if(opts.and&&(m=rest.match(/^\s+and\s+/i))){parts.push(cur);cur='';i+=m[0].length;continue}
      if(opts.or&&(m=rest.match(/^\s+or\s+/i))){parts.push(cur);cur='';i+=m[0].length;continue}
      if(opts.slash&&c==='/'){
        var before=s.slice(0,i),after=s.slice(i+1);
        if(!/\d\s*(mg|mcg|ml|units?|iu|g|mmol|meq)\s*$/i.test(before)&&!((/(^|\s)[A-Z]\s*$/.test(before))&&(/^\s*[A-Z](\s|,|;|$)/.test(after)))&&!/^\s*(kg|h|hour|min|day|week|month|year|m2|dl|l)\b/i.test(after)&&!/(^|\s)\d+\s*$/.test(before)&&!/^\s*\d+\s*(mg|ml|g|kg|h|min|%)/i.test(after)){parts.push(cur);cur='';i++;continue}
      }
    }
    cur+=c;i++;
  }
  parts.push(cur);parts=parts.map(plClean).filter(Boolean);
  return parts.length>1?parts:null;
}
var PL_VERB=/^(stop|start|give|check|examine|assess|review|treat|avoid|refer|admit|discharge|arrange|book|offer|discuss|explain|document|measure|monitor|repeat|correct|replace|remove|reduce|increase|decrease|continue|hold|withhold|send|order|request|do|take|ask|screen|test|look|feel|listen|watch|keep|use|try|consider|ensure|confirm|exclude|search|find|trace|prescribe|switch|change|add|teach|advise|counsel|support|protect|cover|clean|wash|irrigate|close|suture|splint|elevate|immobilise|immobilize|catheterise|catheterize|drain|aspirate|observe|reassess|resuscitate|call|alert|prepare|set|agree|plan|follow|weigh|calculate|compare|stage|classify|seek|obtain|collect|perform|complete|update|bring|involve|signpost|notify|report|store|escalate|transfer|intubate|ventilate|sedate|isolate|vaccinate|transfuse|operate|explore|dress|cool|warm|mobilise|mobilize|feed|hydrate|reassure|photograph|make|put|place|insert|pin down|rule out|look at|look for|feel for|check for|screen for|test for|ask about|review for)\b/i;
var PL_CHECKVERB=/^(check|examine|assess|review|screen|monitor|measure|look at|look for|feel|listen|watch|document|ask about|confirm|exclude|compare|repeat|test|screen for|check for)\b/i;
var PL_SUFFIXWORD=/^(referral|review|assessment|examination|exam|check|test|tests|screen|screening|advice|support|therapy|treatment|management|plan|care|training|exercise|exercises|optimisation|optimization|reduction|correction|monitoring|surveillance|work-up|workup|pathway|option|options|film|films|fluids|fluid|levels|level|function|culture|cultures|serology|swab|swabs|score|scores|history|imaging|scan|ultrasound|x-ray|advice|follow-up|replacement|supplementation|prophylaxis|vaccination|immunisation|immunization)$/i;
var PL_KNOWN=/^(ecg|spo2|bp|gcs|fbc|u&e|lft|lfts|crp|esr|ct|mri|us|x-ray|cxr|glucose|hba1c|lactate|troponin|d-dimer|lipase|coagulation|urinalysis|oxygen|analgesia|antiemetic|antibiotics|fluids|bloods|vitals|temperature|pulse|weight|height|bmi|ferritin|calcium|magnesium|phosphate|sodium|potassium|creatinine|albumin|bilirubin|platelets|inr|ck|tsh|b12|folate|iron|vitamin d|cholesterol|lipids|ketones|bicarbonate|urea|amylase|psa|hiv|hbv|hcv|syphilis|chlamydia|gonorrhoea|gonorrhea|mrsa|ana|anca|spep|fit|msu|acr|pcr|eeg|emg|echo|doppler|biopsy|culture|cultures|swab|swabs|dipstick|ketones)$/i;
function plWords(s){return s.trim().split(/\s+/).filter(Boolean)}
function plDistributeSeg(parts){
  /* within one comma segment: alternatives / paired actions */
  var out=parts.map(plCap);
  var first=parts[0],last=parts[parts.length-1];
  /* shared verb prefix */
  var vm=first.match(PL_VERB);
  if(vm){
    out=out.map(function(p,i){
      if(i===0)return p;
      var raw=parts[i];
      if(!PL_VERB.test(raw)&&!/^(no|not|do not|never)\b/i.test(raw)&&(raw.length<=70))return plCap(vm[0]+' '+raw);
      return p;
    });
  }
  /* shared modality / noun prefix: X-ray elbow/wrist, CT abdomen/pelvis, biopsy node/lesion */
  var fw=plWords(first);
  if(fw.length>=2&&/^(x-ray|ultrasound|ct|mri|mrcp|ercp|pet|echo|doppler|biopsy|examine|check|review|assess|screen|monitor|measure|treat|stop|start|give|refer|arrange|book|offer|discuss|document|repeat|correct|remove|reduce|avoid|protect|cover|clean|wash|close|trace|follow|compare|confirm|exclude|seek|prepare|call|alert)$/i.test(fw[0])){
    /* handled by verb above for verbs; modality nouns here */
    if(/^(x-ray|ultrasound|ct|mri|mrcp|ercp|pet|echo|doppler|biopsy)$/i.test(fw[0])){
      out=out.map(function(p,i){
        if(i===0)return p;
        var raw=parts[i];
        if(plWords(raw).length<=3&&raw.toLowerCase().indexOf(fw[0].toLowerCase())!==0)return plCap(fw[0]+' '+raw);
        return p;
      });
    }
  }
  /* shared suffix: last part = modifier(s)+suffix word; earlier short modifiers inherit.
     Only when earlier part is not a known complete test/order and not verb-led. */
  var lw=plWords(last);
  if(lw.length>=2&&PL_SUFFIXWORD.test(lw[lw.length-1])){
    var suffix=lw[lw.length-1];
    /* two-word suffix phrase e.g. source assessment, mimic review, light chains handled by tail */
    if(lw.length>=3&&/^(source|mimic|risk|function|blood|urine|stool|wound|skin|bone|heart|kidney|liver|thyroid|pregnancy|suicide|mental-health|sexual-health|diabetic|foot|eye|ear|nasal|oral|vaginal|rectal|pelvic|abdominal|chest|neck|back|joint|muscle|nerve|pain|sleep|mood|anxiety|alcohol|drug|medication|medicine)$/i.test(lw[lw.length-2])&&/^(assessment|review|check|exam|examination|screen|test|care|management|advice|support|therapy)$/i.test(suffix)){
      suffix=lw[lw.length-2]+' '+suffix;
    }
    out=out.map(function(p,i){
      if(i===parts.length-1)return p;
      var raw=parts[i];
      if(PL_KNOWN.test(raw)||/\b(ecg|mri|ct|fbc|u&e|lft|crp|esr|cxr|x-ray|ultrasound|echo|doppler|biopsy|troponin|lactate|glucose|hba1c)\b/i.test(raw))return p;
      if(PL_VERB.test(raw))return p;
      if(plWords(raw).length<=3&&!PL_SUFFIXWORD.test(plWords(raw).slice(-1)[0]))return plCap(raw+' '+suffix);
      return p;
    });
  }
  /* shared tail phrase on last part: for/if/when/by/per/with/after/before/until ... */
  var cm=last.match(/\s+(for|by|per|with|after|before|until|via|in|on|at|to)\s+.+$/i);
  if(cm&&parts.length>1){
    var tail=cm[0].trim();
    /* do not distribute a tail that is clearly only for last (before antibiotics) */
    if(!/^before\b/i.test(tail)){
      out=out.map(function(p,i){
        if(i===parts.length-1)return p;
        var raw=parts[i];
        if(plWords(raw).length<=5&&p.toLowerCase().indexOf(tail.toLowerCase())<0)return plCap(p+' '+tail);
        return p;
      });
    }
  }
  return out;
}
function plParseAlt(seg){
  seg=plClean(seg);if(!seg)return [seg];
  if(/^safety-?net/i.test(seg))return [plCap(seg)];
  if(/^(group and (save|crossmatch)|lying and standing bp|standing and lying bp|weber and rinne tests)$/i.test(seg))return [plCap(seg)];
  var ppm=seg.match(/^(.*?)\s*\(([^()]*(?:\/|\bor\b)[^()]*)\)\s*$/i);
  if(ppm&&ppm[1]&&!/[,;]/.test(ppm[1])&&ppm[2].length<=40&&!/^(see|e\.g\.|for example|not |as |caution)/i.test(ppm[2])&&!/\b(rarely|suitable|caution|advised|indicated)\b/i.test(ppm[2])){
    var palts=plSplitTop(ppm[2],{slash:true,or:true,comma:true});
    if(palts&&palts.every(function(a){return plWords(a).length<=3}))return palts.map(function(a){return plCap(ppm[1]+' ('+a+')')});
  }
  /* conditional tail: alternatives in head each take the condition */
  var cm=seg.match(/^(.*?)\s+(if|when|unless|where)\s+(.+)$/i);
  if(cm&&cm[1]){
    var head=plParseAlt(cm[1]);
    if(head.length>1)return head.map(function(p){return plCap(p+' '+cm[2].toLowerCase()+' '+cm[3])});
    return [plCap(seg)];
  }
  /* for/by/per/via tail with alternatives in head, or indications in tail */
  var fm=seg.match(/^(.*?)\s+(for|by|per|via)\s+(.+)$/i);
  if(fm&&fm[1]&&fm[3]){
    var headA=plParseAlt(fm[1]);
    if(headA.length>1)return headA.map(function(p){return plCap(p+' '+fm[2].toLowerCase()+' '+fm[3])});
    var tailA=plSplitTop(fm[3],{or:true,slash:true});
    if(tailA&&/\b(referral|refer|assessment|review|treatment|therapy|washout|drainage|surgery|pathway|screen|test|check)\b/i.test(fm[1])&&tailA.every(function(a){return plWords(a).length<=5}))
      return tailA.map(function(a){return plCap(fm[1]+' '+fm[2].toLowerCase()+' '+a)});
    /* head contains preposition phrase, tail alternative inherits head+prep:
       Antibiotics by severity/local protocol handled by slash split below */
  }
  var parts=plSplitTop(seg,{or:true,slash:true});
  if(!parts)return [plCap(seg)];
  var merged=[];
  parts.forEach(function(p){
    if(merged.length&&/^(urgently|same day|same hour|today|now|first|only|where possible|if possible|as needed)$/i.test(p))merged[merged.length-1]+=' '+p;
    else merged.push(p);
  });
  if(merged.length<2)return [plCap(seg)];
  /* prefix distribution: Antibiotics by severity / local protocol */
  var pm=merged[0].match(/^(.+?)\s+(by|per|via|for)\s+(.+)$/i);
  if(pm&&merged.slice(1).every(function(p){return plWords(p).length<=4})){
    return merged.map(function(p,i){return i===0?plCap(p):plCap(pm[1]+' '+pm[2].toLowerCase()+' '+p)});
  }
  return plDistributeSeg(merged);
}
function plParseSeg(seg){
  seg=plClean(seg);if(!seg)return [seg];
  if(/^safety-?net/i.test(seg))return [plCap(seg)];
  if(/^(group and (save|crossmatch)|lying and standing bp|standing and lying bp|weber and rinne tests)$/i.test(seg))return [plCap(seg)];
  if(/\bonly after\b.*\bcheck$/i.test(seg))return [plCap(seg)];
  if(/\b(per|by)\s+\w+(\s+\w+)?\s+and\s+\w+\s*(\([^)]*\))?$/i.test(seg))return [plCap(seg)];
  var conj=plSplitTop(seg,{and:true,plus:true});
  if(!conj)return plParseAlt(seg);
  var out=[];
  conj.forEach(function(c){out.push.apply(out,plParseAlt(c))});
  var modm=conj[0].match(/^(ultrasound|x-ray|ct|mri|echo|doppler)\s+\S+/i);
  if(modm){
    var fc=plParseAlt(conj[0]).length;
    out=out.map(function(p,i){
      if(i<fc)return p;
      if(plWords(p).length<=3&&p.toLowerCase().indexOf(modm[1].toLowerCase())!==0)return plCap(modm[1]+' '+(/^[A-Z][a-z]/.test(p)?p.charAt(0).toLowerCase()+p.slice(1):p));
      return p;
    });
  }
  /* shared suffix / for-tail across conjuncts (single-word modifiers only) */
  var lastC=conj[conj.length-1],lcw=plWords(lastC);
  if(lcw.length>=2&&/^(optimisation|optimization|management|check|fluids|review|advice|care|film|films)$/i.test(lcw[lcw.length-1])){
    var sfx=lcw[lcw.length-1],lastCnt=plParseAlt(lastC).length;
    out=out.map(function(p,i){
      if(i>=out.length-lastCnt)return p;
      if(plWords(p).length===1&&!/^[A-Z][A-Z0-9&]{1,5}$/.test(p))return plCap(p+' '+sfx);
      return p;
    });
  }
  var ftm=lastC.match(/\s+(for|by|per|if|when|unless)\s+.+$/i);
  if(ftm){
    var tail=ftm[0].trim(),lastCnt2=plParseAlt(lastC).length;
    out=out.map(function(p,i){
      if(i>=out.length-lastCnt2)return p;
      if(plWords(p).length<=4&&p.toLowerCase().indexOf(tail.toLowerCase())<0)return plCap(p+' '+tail);
      return p;
    });
  }
  /* shared verb across conjuncts */
  var vm=conj[0].match(PL_VERB);
  if(vm){
    var firstCount=plParseAlt(conj[0]).length;
    out=out.map(function(p,i){
      if(i<firstCount)return p;
      if(!PL_VERB.test(p)&&!/^(no|not|do not|never|safety-?net)\b/i.test(p)&&p.length<=80)return plCap(vm[0]+' '+(/^[A-Z][a-z]/.test(p)?p.charAt(0).toLowerCase()+p.slice(1):p));
      return p;
    });
  }
  return out;
}
function plSingleJustified(s){
  var t=s.trim();
  if(/^safety-?net/i.test(t)&&!/;/.test(t)&&!/\b(and|\+)\s+(follow|review|repeat|book|arrange)/i.test(t))return 'safety-net';
  if(/^(do not|no |never)\b/i.test(t)&&!/;/.test(t))return 'prohibition';
  if(/^avoid\b/i.test(t)&&!/;/.test(t)&&!/,\s+(and\s+)?(give|start|refer|admit|arrange|book|offer|treat|check|repeat|review|document|seek|call|use|try)/i.test(t))return 'prohibition/qualifier';
  if(/^(look at|listen to|inspect)\b/i.test(t)&&!/;/.test(t))return 'exam scope';
  if(/^ask:/i.test(t))return 'history prompt';
  var ci=t.indexOf(':');
  if(ci>0&&!/;/.test(t)){
    var pre=t.slice(0,ci),post=t.slice(ci+1).trim();
    if(/\b(referral|admit|discharge|pathway|criteria|threshold|indications?|prophylaxis by)\b/i.test(pre)&&!/^(clean|dressing|analgesia|fluids|antibiotics|review|follow|repeat|check|examine|give|start|offer|discuss|probe|x-ray|same-day|urgent)/i.test(post))return 'criteria';
    /* presentation: single action */
    if(!/,/.test(post)&&!/\s+(and|or)\s+/i.test(post)&&!/\//.test(post))return 'context+action';
  }
  if(/\b(if|when|unless)\b/i.test(t)&&!/;/.test(t)&&t.indexOf(':')<0&&!/,/.test(t.split(/\b(if|when|unless)\b/i)[0])){
    var before=t.split(/\b(if|when|unless)\b/i)[0];
    var afterIf=t.slice(before.length);
    if(!/\s+(and|or)\s+/i.test(before)&&!/\//.test(before)&&!/,\s*[^,]*\b(trial|referral|inhibitor|surgery|review|assessment|treatment|therapy|scan|test|antibiotics|fluids|analgesia|follow-up|discharge|admit|refer)\b/i.test(afterIf))return 'conditional';
  }
  if(/\bby\s+[^,;]+,\s*[^;]+$/i.test(t)&&!/;/.test(t)&&/^(closure|treatment|management|referral|admission|discharge|antibiotic|antibiotics|dose|dosing|choice|decision)\b/i.test(t))return 'criteria by';
  if(/\d+\s*(mg|mcg|ml|units?)\b/i.test(t)&&/(up to|then \d|every \d|or \d|bolus)/i.test(t))return 'dose titration';
  if(/^(u&e|group (&|and) (save|crossmatch)|kidney function (&|and) electrolytes|lying and standing bp|standing and lying bp|weber and rinne tests|speech and language therapy.*|triple test:.*|dipstick:.*|blood gas and anion gap|replace magnesium and potassium together)$/i.test(t))return 'named panel/procedure';
  return null;
}
function plPartsParse(label){
  var s=plClean(label);if(!s)return null;
  var pm=s.match(/^(.*?)\s*\(([^()]*(?:\/|\bor\b)[^()]*)\)\s*$/i);
  if(pm&&pm[1]&&!/[,;]/.test(pm[1])&&pm[2].length<=40&&!/^(see|e\.g\.|for example|not |as |caution)/i.test(pm[2])&&!/\b(rarely|suitable|caution|advised|indicated)\b/i.test(pm[2])){
    var alts=plSplitTop(pm[2],{slash:true,or:true,comma:true});
    if(alts&&alts.every(function(a){return plWords(a).length<=3}))return alts.map(function(a){return plCap(pm[1]+' ('+a+')')});
  }
  if(plSingleJustified(s))return null;
  var hasSep=/;|,|\s\+\s|\s+and\s+|\s+or\s+|\//i.test(s);
  if(!hasSep&&s.length<90)return null;
  var sents=s.split(/\.\s+/).map(plClean).filter(Boolean);
  if(sents.length>1){
    var out=[];sents.forEach(function(x){var p=plParts(x);if(p)out.push.apply(out,p);else out.push(plCap(x))});
    return out.length>1?out:null;
  }
  var semi=plSplitTop(s,{semi:true});
  if(semi){
    var out2=[];semi.forEach(function(x){var p=plParts(x);if(p)out2.push.apply(out2,p);else out2.push(plCap(x))});
    return out2.length>1?out2:null;
  }
  var ci=s.indexOf(':');
  if(ci>0&&ci<80){
    var pre=s.slice(0,ci).trim(),post=s.slice(ci+1).trim();
    var postParts=plParts(post);
    if(postParts)return postParts.map(function(p){var q=/^[A-Z]{2,}\b/.test(p)?p:(/^[A-Z][a-z]/.test(p)?p.charAt(0).toLowerCase()+p.slice(1):p);return plCap(pre+': '+q)});
    return null; /* context + single action, or criteria */
  }
  var refFor=s.match(/^(.*\b(?:referral|refer|admit|discharge|assessment)\b[^,]*?)\s+for\s+(.+)$/i);
  if(refFor&&/,/.test(refFor[2])&&!/\b(referral|treatment|therapy|review|assessment|antibiotics|fluids|analgesia|follow-up|drainage|washout)\b/i.test(refFor[2])){
    var rh=plParseSeg(refFor[1]);
    if(rh.length>1)return rh.map(function(p){return plCap(p+' for '+refFor[2])});
    return null;
  }
  var segs=plSplitTop(s,{comma:true});
  if(segs){
    var mergedSegs=[];
    segs.forEach(function(seg){
      var prev=mergedSegs[mergedSegs.length-1];
      var criteriaLike=prev&&/\b(if|when|unless|for|alert|advice|return)\b/i.test(prev)&&plWords(seg).length<=7&&!PL_VERB.test(seg)&&!/\b(referral|assessment|review|treatment|therapy|scan|test|tests|culture|cultures|antibiotics|fluids|analgesia|follow-up|surgery|drainage|pathway|screen|check|advice|support|care|plan|monitoring|admit|discharge|refer|oxygen|ecg|ct|mri|x-ray|ultrasound|echo|bloods|vitals|drugs|specialist|protocol|evacuate|descend|ascend)\b/i.test(seg)&&!/^[A-Z]{2,}\b/.test(seg);
      if(criteriaLike)mergedSegs[mergedSegs.length-1]=prev+', '+seg;
      else mergedSegs.push(seg);
    });
    segs=mergedSegs.length>1?mergedSegs:null;
    if(!segs)return plParseSeg(mergedSegs[0]).length>1?plParseSeg(mergedSegs[0]):null;
  }
  var out3=[];
  if(segs){
    /* shared check-verb across comma list */
    var firstSeg=segs[0],cvm=firstSeg.match(PL_CHECKVERB);
    segs.forEach(function(seg,i){
      var ps=plParseSeg(seg);
      if(i>0&&cvm){
        ps=ps.map(function(p){
          var raw=p;
          if(!PL_VERB.test(raw)&&!/^safety-?net/i.test(raw)&&!/\b(therapy|review|assessment|referral|treatment|plan|care|support|screen|test|check|follow-up|pathway)\s*$/i.test(raw)&&plWords(raw).length<=6)return plCap(cvm[0]+' '+(/^[A-Z][a-z]/.test(raw)?raw.charAt(0).toLowerCase()+raw.slice(1):raw));
          return p;
        });
      }
      out3.push.apply(out3,ps);
    });
    /* shared suffix across comma list only for single-word modifiers + optimisation/management/care/advice */
    var lastSeg=segs[segs.length-1],lw=plWords(lastSeg);
    var sufWord=(lw.length===2&&/^(optimisation|optimization|management|care|advice|review|support)$/i.test(lw[1]))?lw[1]:(/\b(optimisation|optimization|management|care|advice)\s*$/i.test(lastSeg)&&/\band\b/i.test(lastSeg)?lastSeg.match(/\b(optimisation|optimization|management|care|advice)\s*$/i)[1]:null);
    if(sufWord&&segs.slice(0,-1).every(function(x){return plWords(x).length===1&&!/^[A-Z][A-Z0-9&]{1,5}$/.test(x)})){
      var lastCount=plParseSeg(lastSeg).length;
      out3=out3.map(function(p,i){return i<out3.length-lastCount?plCap(p+' '+sufWord):p});
    }
    /* universal tail across comma list */
    var um=lastSeg.match(/\s+(at every review|in every case|for both|at each visit|every review)$/i);
    if(um)out3=out3.map(function(p,i){return i<out3.length-1?plCap(p+' '+um[1]):p});
  }else{
    out3=plParseSeg(s);
  }
  var seen={},res=[];
  out3.forEach(function(p){p=plCap(p);var k=p.toLowerCase();if(p&&k!==s.toLowerCase()&&!seen[k]){seen[k]=1;res.push(p)}});
  return res.length>1?res:null;
}

/* Exact plan choices (3.11.2): a compound plan label is never newly
   selectable as a whole. Curated core parts live in PLANLINK.choice
   (tools/planlink-spec.json); every other label goes through the parser
   above. The parent stays in the data as a heading/context and for old
   cases that already picked it; only the exact part is saved. */
var plPartsCache={};
function plParts(label){
  if(Object.prototype.hasOwnProperty.call(plPartsCache,label))return plPartsCache[label];
  var out=null,ch=null;
  try{ch=(typeof PLANLINK!=="undefined"&&PLANLINK&&PLANLINK.choice)||null}catch(e){}
  if(ch&&ch.split&&ch.split[label])out=ch.split[label].slice();
  else if(ch&&ch.single&&ch.single.indexOf(label)>-1)out=null;
  else out=plPartsParse(label);
  plPartsCache[label]=out;return out;
}
function plIsCustom(x){
  try{
    if(cpIs(draft))return !CP2.PL.some(function(p){return p.l===x})&&!plPartParent(x);
    return flatPlan().indexOf(x)<0&&!plPartParent(x);
  }catch(e){return false}
}
function plPartParent(part){
  /* exact part -> parent label, for grouping/summary; searched in current complaint */
  try{
    if(cpIs(draft)){
      for(var i=0;i<CP2.PL.length;i++){var p=CP2.PL[i];if(p.lt==="proh"||p.pt)continue;var ps=plParts(p.l);if(ps&&ps.indexOf(part)>-1)return p}
    }else{
      var secs=PLAN;for(var j=0;j<secs.length;j++)for(var k=0;k<secs[j][1].length;k++){var l=secs[j][1][k];var ps2=plParts(l);if(ps2&&ps2.indexOf(part)>-1)return {l:l,g:secs[j][0]}}
    }
  }catch(e){}
  return null;
}
function plCustomChip(x){
  return '<span class="plcustom"><button type="button" class="chip sm on" data-plcustom="'+esc(x)+'" aria-pressed="true">'+esc(x)+'</button>'
    +'<button type="button" class="pledit" data-pledit="'+esc(x)+'" aria-label="Edit">Edit</button>'
    +'<button type="button" class="pldel" data-pldel="'+esc(x)+'" aria-label="Delete">×</button>'+resBtnHTML(x)+'</span>';
}
function plOtherBoxHTML(looseCustom){
  var h='<div class="plotherbox"><div class="lbl xl">Other</div>';
  if(looseCustom&&looseCustom.length)h+='<div class="chips">'+looseCustom.map(plCustomChip).join("")+'</div>';
  h+='<div class="chips" style="margin-top:6px">'+othBtn("plan:Other")+'</div>'+orow("plan:Other")+'</div>';
  return h;
}
var plEditOld=null;
function plRenamePlan(oldLabel,newLabel){
  var i=draft.plan.indexOf(oldLabel);if(i<0)return false;
  if(newLabel!==oldLabel&&draft.plan.indexOf(newLabel)>-1){
    draft.plan.splice(i,1);
  }else draft.plan[i]=newLabel;
  draft.pcs=draft.pcs||{};
  if(draft.pcs[oldLabel]!==undefined){if(draft.pcs[newLabel]===undefined)draft.pcs[newLabel]=draft.pcs[oldLabel];delete draft.pcs[oldLabel]}
  draft.pdone=(draft.pdone||[]).map(function(x){return x===oldLabel?newLabel:x});
  draft.pdone=draft.pdone.filter(function(x,j){return draft.pdone.indexOf(x)===j});
  if(draft.pforce)draft.pforce=draft.pforce.map(function(x){return x===oldLabel?newLabel:x});
  if(draft.alt){Object.keys(draft.alt).forEach(function(k){if(k.indexOf(oldLabel+"||")===0){draft.alt[newLabel+k.slice(oldLabel.length)]=draft.alt[k];delete draft.alt[k]}})}
  (draft.tasks||[]).forEach(function(t){if(t&&t.t===oldLabel)t.t=newLabel});
  return true;
}
function plDeletePlan(label){
  var i=draft.plan.indexOf(label);if(i>-1)draft.plan.splice(i,1);
  if(draft.pcs)delete draft.pcs[label];
  draft.pdone=(draft.pdone||[]).filter(function(x){return x!==label});
  if(draft.pforce)draft.pforce=draft.pforce.filter(function(x){return x!==label});
  if(plEditOld===label)plEditOld=null;
  renderPlan();updSum();
}

/* Synonyms (3.11.7): the same action under two names shows once in
   Smart, and plan search understands abbreviations, Arabic names,
   spacing/hyphen variants and common misspellings, so typing
   "x ray" finds CXR. PL_SYN_CANON is deliberately narrow: only
   labels that are the identical action merge (ECG = 12-lead ECG,
   CXR = Chest X-ray, FBC = CBC). Clinically different things never
   merge (ABG vs VBG vs generic blood gas, urinalysis vs dipstick,
   erect CXR vs CXR, electrolytes vs U&E). PL_SYN_GROUPS is wider:
   it only widens search, never display or selection. */
var PL_SYN_CANON={
 'ecg':'12-lead ECG','12 lead ecg':'12-lead ECG','ecg now':'12-lead ECG',
 'check ecg':'12-lead ECG','ekg':'12-lead ECG',
 'cxr':'Chest X-ray','chest x ray':'Chest X-ray','chest xray':'Chest X-ray',
 'fbc':'FBC','cbc':'FBC','full blood count':'FBC','complete blood count':'FBC',
 'lft':'LFT','lfts':'LFT','liver function tests':'LFT','liver function test':'LFT',
 'tft':'TFT','tfts':'TFT','thyroid function tests':'TFT','thyroid function test':'TFT',
 'urea and electrolytes':'U&E','urea electrolytes':'U&E',
 'ultrasound':'Ultrasound','us':'Ultrasound','sonogram':'Ultrasound','ultra sound':'Ultrasound',
 'oxygen':'Oxygen','o2':'Oxygen',
 'blood cultures':'Blood cultures','blood culture':'Blood cultures'};
function plNormQ(s){
  return String(s==null?'':s).toLowerCase()
    .replace(/[ً-ٰٟ]/g,'').replace(/ـ/g,'')
    .replace(/[إأآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'')
    .replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)})
    .replace(/&/g,' and ')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').replace(/\s+/g,' ').trim();
}
function plSynCanon(label){
  var n=plNormQ(label);
  if(n==='u and e')return 'U&E';
  return PL_SYN_CANON[n]||label;
}
function plSynKey(label){return plNormQ(plSynCanon(label))}
function plSynForms(label){
  var canon=plSynCanon(label),out=[canon];
  Object.keys(PL_SYN_CANON).forEach(function(k){
    if(PL_SYN_CANON[k]===canon){
      var form=k.replace(/\b\w/g,function(c){return c.toUpperCase()});
      if(out.indexOf(form)<0)out.push(form);
    }});
  if(canon==='U&E')out.push('U&E');
  if(label&&out.indexOf(label)<0)out.push(label);
  return out;
}
/* Search-only synonym groups: [concept, terms...], matched as whole
   phrases on normalised text, both sides. A concept may imply a
   broader one (CXR is an X-ray) via PL_SYN_IMPLIES. */
var PL_SYN_GROUPS=[
 ['cxr','cxr','chest x ray','chest xray','x ray chest','chest film','اشعه صدر','اكس راي صدر','صوره صدر'],
 ['xray','x ray','xray','radiograph','cxr','chest x ray','اشعه','اكس راي','سينيه'],
 ['ecg','ecg','ekg','12 lead','electrocardiogram','تخطيط قلب','تخطيط القلب','رسم قلب','رسم القلب'],
 ['fbc','fbc','cbc','full blood count','complete blood count','صوره دم','تحليل دم شامل'],
 ['ue','u and e','urea and electrolytes','kidney function','renal function','urea','electrolytes','creatinine','وظائف كلي','وظائف كلى','يوريا وكرياتينين','املاح الدم'],
 ['lft','lft','lfts','liver function','liver tests','وظائف كبد','وظائف الكبد'],
 ['tft','tft','tfts','thyroid function','thyroid tests','وظائف غده درقيه','وظائف الغده الدرقيه','وظائف درقيه'],
 ['ct','ct','ct scan','cat scan','computed tomography','اشعه مقطعيه','مقطعيه','سي تي'],
 ['mri','mri','mri scan','magnetic resonance','رنين','رنين مغناطيسي','ام ار اي'],
 ['us','ultrasound','sonogram','ultra sound','سونار','التراساوند','موجات فوق صوتيه','اشعه تلفزيونيه'],
 ['gas','blood gas','abg','vbg','arterial blood gas','venous blood gas','غازات دم','غازات الدم'],
 ['urine','urinalysis','urine dipstick','dipstick','urine test','تحليل بول','شريط بول','فحص بول'],
 ['culture','blood culture','blood cultures','culture','مزرعه دم','مزرعه','زرع دم'],
 ['oxygen','oxygen','o2','اكسجين'],
 ['spo2','spo2','oxygen saturation','sats','تشبع اكسجين','نسبه الاكسجين'],
 ['bp','bp','blood pressure','ضغط الدم','قياس الضغط'],
 ['glucose','glucose','blood sugar','blood glucose','سكر الدم','قياس سكر','جلوكوز'],
 ['hba1c','hba1c','a1c','سكر تراكمي'],
 ['crp','crp','c reactive protein','سي ار بي'],
 ['esr','esr','سرعه ترسيب'],
 ['troponin','troponin','تروبونين'],
 ['echo','echo','echocardiogram','echocardiography','ايكو','موجات قلب','سونار قلب'],
 ['doppler','doppler','دوبلر'],
 ['biopsy','biopsy','خزعه'],
 ['endoscopy','endoscopy','gastroscopy','منظار معده','منظار علوي'],
 ['colonoscopy','colonoscopy','منظار قولون'],
 ['antibiotic','antibiotic','antibiotics','antimicrobial','مضاد حيوي','مضادات حيويه'],
 ['analgesia','analgesia','pain relief','painkiller','مسكن','مسكنات'],
 ['antiemetic','antiemetic','مضاد قيء','مضاد غثيان'],
 ['fluids','iv fluids','intravenous fluids','محاليل وريديه','سوائل وريديه','محلول وريدي'],
 ['ivaccess','iv access','cannula','كانيولا'],
 ['catheter','catheter','urinary catheter','قسطره بوليه','قسطره'],
 ['transfusion','transfusion','blood transfusion','نقل دم'],
 ['admit','admit','admission','تنويم','ادخال المستشفي','حجز'],
 ['refer','refer','referral','تحويل','احاله'],
 ['discharge','discharge','خروج'],
 ['pregnancytest','pregnancy test','bhcg','beta hcg','اختبار حمل','تحليل حمل'],
 ['lactate','lactate','لاكتات'],
 ['ketones','ketones','ketone','كيتون'],
 ['insulin','insulin','انسولين'],
 ['steroid','steroid','steroids','كورتيزون','ستيرويد'],
 ['nebuliser','nebuliser','nebulizer','جلسه بخار'],
 ['anticoagulant','anticoagulant','blood thinner','مميع','مضاد تخثر'],
 ['aspirin','aspirin','اسبرين'],
 ['senior','senior review','senior','مراجعه استشاري','استشاري'],
 ['monitor','monitor','monitoring','مونيتور','مراقبه'],
 ['surgery','surgery','operation','عمليه','جراحه'],
 ['bloods','bloods','blood tests','تحاليل دم','فحوصات دم'],
 ['ferritin','ferritin','فيريتين','مخزون حديد'],
 ['calcium','calcium','كالسيوم'],
 ['magnesium','magnesium','مغنيسيوم'],
 ['potassium','potassium','بوتاسيوم'],
 ['sodium','sodium','صوديوم'],
 ['platelets','platelets','صفائح'],
 ['coag','coagulation','clotting','inr','تجلط','سيوله'],
 ['hiv','hiv','ايدز'],
 ['spirometry','spirometry','peak flow','وظائف تنفس','قياس تنفس'],
 ['lp','lumbar puncture','بزل قطني'],
 ['eeg','eeg','تخطيط مخ','رسم مخ'],
 ['mammogram','mammogram','mammography','ماموجرام','اشعه ثدي'],
 ['dexa','dexa','bone density','هشاشه عظام','كثافه عظام'],
 ['pet','pet scan','pet ct','مسح ذري'],
 ['angiography','angiography','angiogram','قسطره قلب','تصوير شرايين'],
 ['dialysis','dialysis','غسيل كلي','غسيل كلى'],
 ['vaccination','vaccination','vaccine','immunisation','immunization','تطعيم','لقاح'],
 ['physio','physiotherapy','physio','علاج طبيعي'],
 ['dietitian','dietitian','dietician','اخصائي تغذيه'],
 ['safetynet','safety net','safety netting','تعليمات رجوع','علامات خطر'],
 ['followup','follow up','followup','متابعه'],
 ['cholesterol','cholesterol','lipids','كوليسترول','دهون دم'],
 ['uricacid','uric acid','urate','حمض يوريك'],
 ['cortisol','cortisol','كورتيزول'],
 ['psa','psa','prostate specific','مستضد بروستاتا'],
 ['bnp','bnp','nt probnp','probnp'],
 ['ddimer','d dimer','ddimer','دي دايمر'],
 ['amylase','amylase','اميليز'],
 ['lipase','lipase','ليباز'],
 ['bilirubin','bilirubin','بيليروبين'],
 ['albumin','albumin','البومين'],
 ['egfr','egfr','gfr','معدل ترشيح'],
 ['acr','acr','albumin creatinine ratio'],
 ['msu','msu','midstream urine'],
 ['stoolculture','stool culture','مزرعه براز'],
 ['fit','fit','faecal immunochemical','fecal immunochemical','دم خفي براز'],
 ['calprotectin','calprotectin','كالبروتكتين'],
 ['sputumculture','sputum culture','مزرعه بلغم'],
 ['bloodfilm','blood film','فيلم دم','مسحه دم'],
 ['b12','b12','vitamin b12','فيتامين ب12'],
 ['folate','folate','folic acid','حمض فوليك'],
 ['vitd','vitamin d','فيتامين د'],
 ['iron','iron studies','ferritin','حديد'],
 ['thyroxine','levothyroxine','thyroxine','ثيروكسين'],
 ['contraception','contraception','contraceptive','منع حمل'],
 ['ppi','ppi','proton pump','مثبط مضخه'],
 ['nsaid','nsaid','nsaids','مضاد التهاب'],
 ['opioid','opioid','morphine','مورفين'],
 ['bronchodilator','bronchodilator','salbutamol','سالبوتامول','موسع قصبات'],
 ['diuretic','diuretic','furosemide','مدر بول'],
 ['statin','statin','ستاتين'],
 ['antihistamine','antihistamine','مضاد حساسيه'],
 ['antifungal','antifungal','مضاد فطريات'],
 ['antiviral','antiviral','مضاد فيروسات'],
 ['adrenaline','adrenaline','epinephrine','ادرينالين'],
 ['nitrate','nitrate','gtn','glyceryl trinitrate','نيتروجليسرين'],
 ['thrombolysis','thrombolysis','thrombolytic','مذيب جلطه'],
 ['naloxone','naloxone','نالوكسون'],
 ['glucagon','glucagon','جلوكاجون'],
 ['dextrose','dextrose','دكستروز'],
 ['saline','saline','normal saline','محلول ملحي'],
 ['intubation','intubation','تنبيب'],
 ['ventilation','ventilation','ventilator','تنفس صناعي'],
 ['cpap','cpap','سيباب'],
 ['chestdrain','chest drain','انبوب صدري'],
 ['centralline','central line','قسطره مركزيه'],
 ['ngtube','ng tube','nasogastric','انبوب انفي معدي','رايل'],
 ['stent','stent','دعامه'],
 ['pacemaker','pacemaker','منظم ضربات'],
 ['cpr','cpr','resuscitation','انعاش'],
 ['abcde','abcde'],
 ['news','news2','news score'],
 ['curb','curb 65','curb65'],
 ['wells','wells score'],
 ['nihss','nihss'],
 ['mmse','mmse'],
 ['moca','moca'],
 ['phq','phq 9','phq9','مقياس اكتئاب'],
 ['gad','gad 7','gad7','مقياس قلق'],
 ['vte','vte','dvt prophylaxis','وقايه جلطات'],
 ['sepsis','sepsis','septic','تعفن دم','انتان'],
 ['axr','abdominal x ray','axr','اشعه بطن'],
 ['mrcp','mrcp'],
 ['ercp','ercp'],
 ['cystoscopy','cystoscopy','منظار مثانه'],
 ['bronchoscopy','bronchoscopy','منظار قصبات'],
 ['laparoscopy','laparoscopy','منظار بطن'],
 ['sigmoidoscopy','sigmoidoscopy','منظار مستقيم'],
 ['barium','barium','باريوم'],
 ['fluoroscopy','fluoroscopy','تنظير اشعاعي'],
 ['hearing','hearing test','audiometry','فحص سمع'],
 ['visiontest','vision test','visual acuity','فحص نظر'],
 ['dental','dental','dentist','اسنان','طبيب اسنان'],
 ['podiatry','podiatry','عنايه قدم'],
 ['occupational','occupational therapy','علاج وظيفي'],
 ['speechtherapy','speech therapy','speech and language','علاج نطق'],
 ['psychiatry','psychiatry','psychiatric','طب نفسي'],
 ['psychology','psychology','psychologist','اخصائي نفسي'],
 ['palliative','palliative','تلطيفي'],
 ['safeguarding','safeguarding','حمايه'],
 ['antenatal','antenatal','متابعه حمل'],
 ['postnatal','postnatal','بعد ولاده','نفاس'],
 ['breastfeeding','breastfeeding','رضاعه'],
 ['cervicalscreen','cervical screening','smear','مسحه عنق رحم'],
 ['breastscreen','breast screening','فحص ثدي'],
 ['diabeticeye','diabetic eye','فحص عين سكري'],
 ['footcheck','foot check','فحص قدم'],
 ['temperature','temperature','temp','حراره','درجه حراره'],
 ['pulse','pulse','heart rate','نبض'],
 ['gcs','gcs','glasgow coma'],
 ['weight','weight','وزن'],
 ['bmi','bmi','body mass index','مؤشر كتله'],
 ['pain','pain score','pain','الم','وجع']
];
var PL_SYN_IMPLIES={cxr:['xray'],axr:['xray'],mammogram:['xray']};
function plSynConcepts(normText){
  var padded=' '+normText+' ',out=[];
  PL_SYN_GROUPS.forEach(function(g){
    for(var i=1;i<g.length;i++){
      var t=plNormQ(g[i]);
      if(t&&padded.indexOf(' '+t+' ')>-1){out.push(g[0]);break}
    }});
  out.slice().forEach(function(c){
    (PL_SYN_IMPLIES[c]||[]).forEach(function(b){if(out.indexOf(b)<0)out.push(b)});
  });
  return out;
}
function plSearchHit(query,texts){
  var q=plNormQ(query);if(!q)return true;
  var hay=plNormQ((texts||[]).join(' '));
  if((' '+hay+' ').indexOf(' '+q+' ')>-1)return true;
  var qConcepts=plSynConcepts(q),hayConcepts=plSynConcepts(hay);
  /* A query concept counts only if a synonym phrase actually appears
     in the query (not merely implied), and every such concept must
     be present in the item. Remaining words must also match, so
     "x ray abdomen" does not match chest X-ray on xray alone. */
  var explicit=qConcepts.filter(function(c){
    return PL_SYN_GROUPS.some(function(g){
      return g[0]===c&&g.slice(1).some(function(t){
        return (' '+q+' ').indexOf(' '+plNormQ(t)+' ')>-1});
    })});
  if(explicit.length&&explicit.every(function(c){return hayConcepts.indexOf(c)>-1})){
    var synWords={};
    PL_SYN_GROUPS.forEach(function(g){
      if(explicit.indexOf(g[0])>-1)
        g.slice(1).forEach(function(t){plNormQ(t).split(' ').forEach(function(w){synWords[w]=1})});
    });
    var rest=q.split(' ').filter(function(w){return !synWords[w]});
    if(!rest.length)return true;
    return rest.every(function(w){
      return hay.split(' ').some(function(h){return h.indexOf(w)===0})});
  }
  return q.split(' ').every(function(w){
    return hay.split(' ').some(function(h){return h.indexOf(w)===0});
  });
}
