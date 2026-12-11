/* Redesign 4.0 regression: presentation layer only. */
const fs=require('fs');
const idx=fs.readFileSync('index.html','utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
ok(idx.includes('id="yl-redesign"'),'redesign layer present');
ok(!idx.includes('--bad-soft:var(--bad-soft)'),'circular --bad-soft fixed');
ok(idx.includes('--acc:#5B4BE0')&&idx.includes('--bg:#F4F3F8'),'token palette');
ok(/\.chip\.neg\{[^}]*--neg-soft/.test(idx),'negative chip grey-blue, not red');
ok(/\.chip\.on\{[^}]*background:var\(--acc\)/.test(idx)&&idx.includes('.chip.on::before{content:"✓ "}'),'positive chip filled with check');
ok(/nav\{[^}]*border-radius:22px/.test(idx)&&/nav\{[^}]*translateX\(-50%\)/.test(idx),'floating nav pill, column width');
ok(/\.stepbar\{[^}]*backdrop-filter/.test(idx),'opaque step bar');
ok(idx.includes("querySelector('header')")&&idx.includes('<span class="fic">Summary</span>'),'summary button in header, labelled');
ok(!idx.includes('<span class="fic s-mark">S</span>'),'no mystery S button');
ok(idx.includes('class="dxmeter"')&&idx.includes('Math.exp((x.rank-rk.top[0].rank)/3)'),'DDx relative meter');
ok(/\.qinrow\{[^}]*position:sticky/.test(idx),'type-findings thumb-reach sticky');
ok(idx.includes('prefers-reduced-motion'),'reduced motion respected');
function lum(hex){const c=hex.match(/\w\w/g).map(h=>parseInt(h,16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
ok(ratio('5C5870','F4F3F8')>=4.5,'muted on bg contrast '+ratio('5C5870','F4F3F8').toFixed(2));
ok(ratio('FFFFFF','5B4BE0')>=4.5,'white on accent contrast '+ratio('FFFFFF','5B4BE0').toFixed(2));
ok(ratio('B42318','FDECEA')>=4.5,'danger contrast '+ratio('B42318','FDECEA').toFixed(2));
ok(ratio('43536E','E9EDF5')>=4.5,'negative contrast '+ratio('43536E','E9EDF5').toFixed(2));
const _V=(idx.match(/var APPV="([^"]+)"/)||[])[1];ok(!!_V&&!idx.includes('id="appver"')&&idx.includes('Version <b>'),'version in About only '+_V);
console.log(`redesign: ${n-f}/${n} passed`);
process.exit(f?1:0);
