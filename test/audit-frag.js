const rows=require("/tmp/plparts-all.json");
function isFrag(p){
  const q=p.trim();
  return q.startsWith("- ")||/^Then\b/i.test(q)||/^Two sites/i.test(q)||/^Any lines/i.test(q)||/^BP allows/i.test(q)
    ||/^Repeat at\b/i.test(q)||/^\(bleeding\)$/i.test(q)||/^\(anatomy\)$/i.test(q)
    ||(/^\(.*\)$/.test(q)&&q.split(" ").length<=2)
    ||/^(Also|Plus|Finally|Next|After)\b/i.test(q)||q.length<=3
    ||/^(and|or|with|without|if|per|via|at|in|on|for|to|from)\b/i.test(q);
}
let fragRows=[];
for(const r of rows){
  if(!r.parts||r.parts.length<2) continue;
  const bad=r.parts.filter(isFrag);
  if(bad.length) fragRows.push({cc:r.cc,P:r.P,l:r.l,parts:r.parts,bad});
}
console.log("rows:",rows.length,"split rows:",rows.filter(r=>r.parts&&r.parts.length>1).length,"frag rows:",fragRows.length);
for(const f of fragRows) console.log("##",f.cc,"|",f.l,"\n   parts:",JSON.stringify(f.parts),"\n   BAD:",JSON.stringify(f.bad));
require("fs").writeFileSync("/tmp/frag-rows.json",JSON.stringify(fragRows,null,1));
