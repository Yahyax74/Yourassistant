/* Update delivery + Settings-never-blank regression (3.9.1).
   Root causes guarded: (1) i18n.js external could fail to load in
   preview/some hosts leaving Settings dependent on a missing file;
   (2) SW stale-while-revalidate kept serving the previous index. */
const fs=require('fs');
const idx=fs.readFileSync('index.html','utf8');
const i18n=fs.readFileSync('i18n.js','utf8');
const sw=fs.readFileSync('sw.js','utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
ok(/<script src="i18n\.js\?v=3\.10\.0"/.test(idx),'i18n version-stamped');
ok(i18n.length>10000,'i18n source present');
ok(/cpx2\.js\?v=3\.10\.0/.test(idx)&&/r3rx\.js\?v=3\.10\.0/.test(idx),'external scripts version-stamped');
ok(idx.includes('id="appver"')&&idx.includes('v3.10.0'),'version visible beside logo');
ok(idx.includes('var APPV="3.10.0"'),'APPV 3.9.1');
ok(sw.includes('yourlog-3.10.0'),'SW cache versioned 3.9.1');
ok(/network first/i.test(sw)&&sw.includes('e.request.mode==="navigate"'),'SW network-first shell');
ok(sw.includes('skipWaiting')&&sw.includes('clients.claim'),'SW activates immediately');
ok(idx.includes('Interface language / لغة الواجهة'),'fallback language card if i18n absent');
ok(idx.includes('Settings could not be shown'),'settings error guard present');
/* DOM-ish: fallback card renders standalone */
const fb=idx.match(/if\(!_lc\)_lc='([^']*(?:\\'[^']*)*)';/);
ok(!!fb&&fb[1].includes('wardlog.lang'),'fallback card sets language and reloads');
console.log(`update-settings: ${n-f}/${n} passed`);
process.exit(f?1:0);
