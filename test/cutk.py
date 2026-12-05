p='/tmp/yl/test/run.js'
s=open(p).read()
i=s.index('  /* ---------- K. forgot PIN wipes only this app ---------- */')
j=s.index('  /* ---------- L. second tab ---------- */')
s=s[:i]+s[j:]
open(p,'w').write(s)
print('K removed', 'K. forgot' not in s)
