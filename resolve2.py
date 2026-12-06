import re
p='/tmp/yl/index.html'
s=open(p).read()
s=re.sub(r'<<<<<<< HEAD\n<script>[^\n]*\n=======\n<script>[^\n]*\n>>>>>>> [^\n]*\n',
         '<script>(function(){var b=document.getElementById("boot");if(b)b.parentNode.removeChild(b)})();var APPV="2.16.143";(function(){\n', s)
open(p,'w').write(s)
print('index conflicts:', s.count('<<<<<<<'), re.search(r'APPV="([0-9.]+)"',s).group(1))

p2='/tmp/yl/sw.js'
t=open(p2).read()
t=re.sub(r'<<<<<<< HEAD\n(.*?)\n=======\n.*?\n>>>>>>> [^\n]*\n', lambda m: m.group(1)+'\n', t, flags=re.S)
t=t.replace('yourlog-2.16.142','yourlog-2.16.143')
open(p2,'w').write(t)
print('sw conflicts:', t.count('<<<<<<<'), re.findall(r'yourlog-2\.16\.[0-9]+',t)[:2])
print('FILES kept:', 'const FILES=' in t or 'var FILES=' in t)
