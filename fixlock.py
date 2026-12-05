p='/tmp/yl/index.html'
s=open(p).read()
a='.lkon>*:not(#lkshade){visibility:hidden}'
b='.lkon>*:not(#lkshade):not(#chsheet):not(#fsheet){visibility:hidden}'
assert s.count(a)==1
s=s.replace(a,b)
a2='if(c.id==="lkshade"||c.tagName==="SCRIPT")return;'
b2='if(c.id==="lkshade"||c.id==="chsheet"||c.id==="fsheet"||c.tagName==="SCRIPT")return;'
assert s.count(a2)==1
s=s.replace(a2,b2)
open(p,'w').write(s)
print("ok")
