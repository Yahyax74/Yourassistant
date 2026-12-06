import re
p='/tmp/yl/index.html'
s=open(p).read()
new_line='<script>(function(){var b=document.getElementById("boot");if(b)b.parentNode.removeChild(b)})();var APPV="2.16.143";(function(){\n'
s=re.sub(r'<<<<<<< HEAD\n.*?>>>>>>> c3c4555[^\n]*\n',new_line,s,flags=re.S)
open(p,'w').write(s)
print('conflicts left:',s.count('<<<<<<<'), s.count('>>>>>>>'))
print('APPV:', re.search(r'APPV="([0-9.]+)"',s).group(1))
print('pill css:', '#v-bk .pill' in s, '| notice guard:', 'if(tab==="bk"){if(el)el.remove();return}' in s, '| tt wrap:', 'white-space:normal;overflow-wrap:anywhere' in s)

p2='/tmp/yl/sw.js'
t=open(p2).read()
t=re.sub(r'<<<<<<< HEAD\n.*?>>>>>>> c3c4555[^\n]*\n','var V="yourlog-2.16.143";\n',t,flags=re.S)
t=t.replace('yourlog-2.16.141','yourlog-2.16.143').replace('yourlog-2.16.142','yourlog-2.16.143')
open(p2,'w').write(t)
print('sw conflicts:',t.count('<<<<<<<'), 'V:', re.search(r'V="([^"]+)"',t).group(1) if re.search(r'V="([^"]+)"',t) else '?')
