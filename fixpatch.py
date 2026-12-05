p='/tmp/yl/patch.js'
lines=open(p).read().split('\n')
out=[]
for ln in lines:
    if ln.startswith('{const i=one(\'var APPV="\'') or ln.startswith("{const i=one('var APPV="):
        out.append("{const i=one('var APPV=\\\"');const ln=lines[i];const a=ln.indexOf('var APPV=\\\"');const b=ln.indexOf('\\\"',a+10);lines[i]=ln.slice(0,a)+'var APPV=\\\"2.16.135\\\"'+ln.slice(b+1);applied.push('APPV');}")
    else:
        out.append(ln)
open(p,'w').write('\n'.join(out))
print([l for l in out if 'APPV' in l])
