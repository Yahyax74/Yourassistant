const fs=require('fs'),vm=require('vm');
const L=require("./audit-load.js");
const ctx={console,window:{PLANLINK:L.PLANLINK},PLANLINK:L.PLANLINK,draft:null,CP2:null};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('planchoice.js','utf8'),ctx);
const plParts=vm.runInContext('plParts',ctx);
const rows=[];
const seen=new Set();
for(const [cc,c] of Object.entries(L.CPX)){ if(seen.has(c.P)) continue; seen.add(c.P);
  for(const r of (c.PL||[])) rows.push({cc,P:c.P,g:r.g,l:r.l,n:r.n||'',dx:r.dx||[],parts:plParts(r.l||'')});
}
fs.writeFileSync('/tmp/plparts-all.json',JSON.stringify(rows));
console.log('rows:',rows.length,'split:',rows.filter(r=>r.parts&&r.parts.length>1).length);
