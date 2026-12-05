p='/tmp/yl/test/run.js'
s=open(p).read()
s=s.replace("""  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await p.reload({ waitUntil: "networkidle2" });
  await sleep(800);
  const p2 = await p.browserContext().newPage();""",
"""  await p.evaluate(() => { try { localStorage.clear(); localStorage.setItem("wardlog.mode","form"); } catch (e) {} });
  await p.reload({ waitUntil: "networkidle2" });
  await sleep(800);
  const p2 = await p.browserContext().newPage();""")
open(p,'w').write(s)
print("ok")
