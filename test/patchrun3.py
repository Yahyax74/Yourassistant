p='/tmp/yl/test/run.js'
s=open(p).read()
s=s.replace("""  await setField(p, '[data-f="notes"]', "case that cannot be stored");""",
"""  await setField(p, '[data-f="notes"]', "case that cannot be stored " + "x".repeat(6000));""")
s=s.replace("""check("I4 the text stays in the form", (await p.evaluate(() => document.querySelector('[data-f="notes"]').value)) === "case that cannot be stored");""",
"""check("I4 the text stays in the form", (await p.evaluate(() => document.querySelector('[data-f="notes"]').value)).indexOf("case that cannot be stored") === 0);""")
s=s.replace("""check("I5 the notice can export the open case", blob.includes("case that cannot be stored"), "len=" + blob.length);""",
"""check("I5 the notice can export the open case", blob.indexOf("case that cannot be stored") > -1, "len=" + blob.length);""")
open(p,'w').write(s)
print("ok")
