p='/tmp/yl/test/run.js'
s=open(p).read()
old = """    let n = 1000000;
    for (; n <= 20000000; n += 250000) { try { localStorage.setItem("zz.fill", "x".repeat(n)); } catch (e) { break; } }"""
new = """    let n = 1000000;
    for (; n <= 20000000; n += 250000) { try { localStorage.setItem("zz.fill", "x".repeat(n)); } catch (e) { break; } }
    for (let k = 0; k < 400; k++) { try { localStorage.setItem("zz.fill2", "y".repeat(2048 * (k + 1))); } catch (e) { break; } }"""
assert old in s
s=s.replace(old,new)
open(p,'w').write(s)
print("ok")
