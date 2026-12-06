p='/tmp/yl/index.html'
s=open(p).read()
a='bkHelp("How many are kept","Up to 12 automatic copies, plus 10 you pin. Older ones drop off. Clearing browser data removes them too.")'
b='bkHelp("How many are kept","Up to 12 automatic copies, plus 10 you pin. Older ones drop off. Clearing browser data removes them too, and Delete all clears every copy on this phone.")'
assert s.count(a)==1, "help"
s=s.replace(a,b)
open(p,'w').write(s)
print("ok")
