import re
p='/tmp/yl/test/run.js'
s=open(p).read()

s=s.replace('check("G2 Save changes returns to the case page", (await txt(p, "#hosheet")).includes("second version"));',
            'check("G2 Save changes returns to the case page", (await txt(p, "#hosheet")).includes("B12"), (await txt(p, "#hosheet")).split("\\n")[0]);')

i=s.index('  /* ---------- H. monograph round trip ---------- */')
j=s.index('  /* ---------- I. storage full ---------- */')
new_h = """  /* ---------- H. library round trip from the form ---------- */
  await click(p, '[data-xact="cvedit"]');
  await sleep(400);
  await setField(p, '[data-f="notes"]', "mid-edit notes");
  await p.evaluate(() => window.scrollTo(0, 400));
  await sleep(200);
  await click(p, 'nav [data-tab="lib"]');
  await sleep(2500);
  await shot(p, "H-library");
  const opened = await p.evaluate(() => {
    const b = document.querySelector('#v-lib [data-rxl="drug"],#v-lib [data-un="topic"],#v-lib [data-lib]');
    if (!b) return false; b.click(); return true;
  });
  await sleep(1500);
  const backBtn = await p.evaluate(() => {
    const b = document.querySelector('[data-rxl="back"],[data-un="back"],[data-libback="add"]');
    if (!b) return false; b.click(); return true;
  });
  await sleep(1500);
  const onForm = await p.evaluate(() => { const el = document.querySelector('[data-f="notes"]'); return el ? el.value : "(no form)"; });
  check("H1 a library round trip returns to the form with the text", onForm === "mid-edit notes", "opened=" + opened + " back=" + backBtn + " notes=" + JSON.stringify(onForm));
  const dlg = await p.$("#chsheet:not(.hide)");
  check("H2 the round trip never raises a dialog", !dlg);
  await shot(p, "H-back-from-library");

"""
s = s[:i] + new_h + s[j:]

s=s.replace("""    let s = 4500000;
    for (; s <= 8000000; s += 100000) { try { localStorage.setItem("zz.fill", "x".repeat(s)); } catch (e) { break; } }""",
"""    let n = 1000000;
    for (; n <= 20000000; n += 250000) { try { localStorage.setItem("zz.fill", "x".repeat(n)); } catch (e) { break; } }""")
open(p,'w').write(s)
print("patched", 'H1 a library' in s, 'let n = 1000000' in s, 'includes("B12")' in s)
