#!/usr/bin/env python3
"""Compat fixes for the YourLog v3.11.7 audit copy (audit-3.12 / compat lane).

Applies surgical, assertion-checked replacements to compat/index.html only.
Run: python3 tools/fix-compat-3.12.py [--dry-run]
Every replacement asserts its exact occurrence count first; on any mismatch
nothing is written.
"""
import sys

NL = "\n"
PATH = "index.html"

# --- S1: hoist RM to top level, add global migAll, rewrite the early IIFE ---
# The early IIFE called migBurns() before BURN63 was assigned: any saved
# "Burns" case aborted the whole script at load (TypeError). The early
# IIFE now only does the RM rename (needs nothing but RM) plus a one-time
# pre-migration backup of ALL stores; the full migration runs in the late
# IIFE (S2), after every definition is assigned.
OLD1 = ('(function(){var RM={"Wound, stab or gunshot wound":"Wound: penetrating trauma",'
        '"Wound or soft-tissue injury":"Wound: soft tissue, bite, crush"};var ch=false;'
        'cases.forEach(function(c){if(migBurns(c))ch=true;if(c&&RM[c.cc]){c.cc=RM[c.cc];ch=true}});'
        'if(ch)writeJSON(KEY,cases)})();')
NEW1 = ('var RM={"Wound, stab or gunshot wound":"Wound: penetrating trauma",'
        '"Wound or soft-tissue injury":"Wound: soft tissue, bite, crush"};' + NL +
        'function migAll(c){var ch=false;try{if(migBurns(c))ch=true}catch(e){}'
        'try{if(c&&RM[c.cc]){c.cc=RM[c.cc];ch=true}}catch(e){}'
        'try{if(migrateCase(c))ch=true}catch(e){}try{if(mergeIds(c))ch=true}catch(e){}return ch}' + NL +
        '(function(){var ch=false;'
        'try{if(!localStorage.getItem("wardlog.premig")){var _pre={v:1};'
        'try{_pre.cases=JSON.parse(JSON.stringify(cases))}catch(e){_pre.cases=[]}'
        'try{_pre.trash=JSON.parse(localStorage.getItem("wardlog.trash")||"[]")}catch(e){_pre.trash=[]}'
        'try{_pre.draft=JSON.parse(localStorage.getItem("wardlog.draft")||"null")}catch(e){_pre.draft=null}'
        'try{_pre.draftHist=JSON.parse(localStorage.getItem("wardlog.draftHist")||"[]")}catch(e){_pre.draftHist=[]}'
        'try{localStorage.setItem("wardlog.premig",JSON.stringify(_pre))}catch(e){}}}catch(e){}' + NL +
        'cases.forEach(function(c){try{if(c&&RM[c.cc]){c.cc=RM[c.cc];ch=true}}catch(e){}});'
        'if(ch)writeJSON(KEY,cases)})();')

# --- S2: late load IIFE used a mig() that referenced the IIFE-scoped RM, so
# it threw ReferenceError (swallowed) and migrateCase/mergeIds NEVER ran at
# load; premig was never written. Now it uses the global migAll for cases,
# trash, live draft and draft history. ---
OLD2 = ('(function(){function mig(c){var ch=false;try{if(c&&RM[c.cc]){c.cc=RM[c.cc];ch=true}'
        'if(migrateCase(c))ch=true;if(mergeIds(c))ch=true}catch(e){}return ch}' + NL +
        'var any=false,pre=null;try{pre=JSON.stringify(cases)}catch(e){}' + NL +
        'cases.forEach(function(c){if(mig(c))any=true});' + NL +
        'if(any){try{if(pre&&!localStorage.getItem("wardlog.premig"))'
        'localStorage.setItem("wardlog.premig",pre)}catch(e){}persist()}' + NL +
        'try{var _tk="wardlog.trash",_tr=JSON.parse(localStorage.getItem(_tk)||"[]"),_tc=false;'
        'if(Array.isArray(_tr)){_tr.forEach(function(r){if(r&&mig(r.c||r))_tc=true});'
        'if(_tc)localStorage.setItem(_tk,JSON.stringify(_tr))}}catch(e){}' + NL +
        'try{var _dk="wardlog.draft",_dr=JSON.parse(localStorage.getItem(_dk)||"null");'
        'if(_dr&&_dr.draft&&mig(_dr.draft))localStorage.setItem(_dk,JSON.stringify(_dr))}catch(e){}' + NL +
        'try{var _hk="wardlog.draftHist",_hs=JSON.parse(localStorage.getItem(_hk)||"[]"),_hc=false;'
        'if(Array.isArray(_hs)){_hs.forEach(function(r){if(r&&r.draft&&mig(r.draft))_hc=true});'
        'if(_hc)localStorage.setItem(_hk,JSON.stringify(_hs))}}catch(e){}})();')
NEW2 = ('(function(){var any=false;' + NL +
        'cases.forEach(function(c){if(migAll(c))any=true});' + NL +
        'if(any)persist()' + NL +
        'try{var _tk="wardlog.trash",_tr=JSON.parse(localStorage.getItem(_tk)||"[]"),_tc=false;'
        'if(Array.isArray(_tr)){_tr.forEach(function(r){if(r&&migAll(r.c||r))_tc=true});'
        'if(_tc)localStorage.setItem(_tk,JSON.stringify(_tr))}}catch(e){}' + NL +
        'try{var _dk="wardlog.draft",_dr=JSON.parse(localStorage.getItem(_dk)||"null");'
        'if(_dr&&_dr.draft&&migAll(_dr.draft))localStorage.setItem(_dk,JSON.stringify(_dr))}catch(e){}' + NL +
        'try{var _hk="wardlog.draftHist",_hs=JSON.parse(localStorage.getItem(_hk)||"[]"),_hc=false;'
        'if(Array.isArray(_hs)){_hs.forEach(function(r){if(r&&r.draft&&migAll(r.draft))_hc=true});'
        'if(_hc)localStorage.setItem(_hk,JSON.stringify(_hs))}}catch(e){}})();')

# --- S3: migrateCase deleted a legacy flat-list key even when its text was
# unknown (LEGX had no entry for that position) -- silent loss. Keep it. ---
OLD3 = ('    var t=leg[parseInt(m[1],10)], st=qa[id]; delete c.qa[id]; ch=true;' + NL +
        '    if(t)place(t,st);')
NEW3 = ('    var t=leg[parseInt(m[1],10)]; if(!t)return;' + NL +
        '    var st=qa[id]; delete c.qa[id]; ch=true;' + NL +
        '    place(t,st);')

# --- S4/S5/S6: restore / handover / import migrated with migrateCase+mergeIds
# only -- no RM rename, no Burns merge. One entry point now. ---
OLD4 = 'cases.forEach(function(c){try{migrateCase(c);mergeIds(c)}catch(x){}});'
NEW4 = 'cases.forEach(function(c){try{migAll(c)}catch(x){}});'
OLD56 = 'try{migrateCase(n);mergeIds(n)}catch(e){}'
NEW56 = 'try{migAll(n)}catch(e){}'

# --- S7: the six draft-load/resume sites run the full migration, so a
# resumed / imported / restored draft can never carry an unmigrated cc, qa
# key or plan label into an edit. The two RENDER sites (cpPlanHTML,
# planHTML) deliberately keep plAlias(draft): the plan lane's harnesses
# extract those functions without migAll, and a draft reaching render has
# already been migrated on load/resume/edit. ---
OLD7A = 'draft=Object.assign(blank(),sd.draft);try{plAlias(draft)}catch(x){}'
NEW7A = 'draft=Object.assign(blank(),sd.draft);try{migAll(draft)}catch(x){}'
OLD7B = 'draft=Object.assign(blank(),sd.draft);plAlias(draft);ccq="";openGroup="";setTab("add")'
NEW7B = 'draft=Object.assign(blank(),sd.draft);migAll(draft);ccq="";openGroup="";setTab("add")'
OLD7C = 'draft=Object.assign(blank(),rh.draft);plAlias(draft);ccq="";openGroup="";setTab("add");SAFE.saveDraft()'
NEW7C = 'draft=Object.assign(blank(),rh.draft);migAll(draft);ccq="";openGroup="";setTab("add");SAFE.saveDraft()'
OLD7D = 'draft=Object.assign(blank(),h.draft);try{plAlias(draft)}catch(x){}window._draftT=h.t||Date.now();SAFE.histDrop(idx);SAFE.saveDraft()'
NEW7D = 'draft=Object.assign(blank(),h.draft);try{migAll(draft)}catch(x){}window._draftT=h.t||Date.now();SAFE.histDrop(idx);SAFE.saveDraft()'
OLD7E = 'var rec=tray[0];draft=Object.assign(blank(),rec.draft);try{plAlias(draft)}catch(x){}'
NEW7E = 'var rec=tray[0];draft=Object.assign(blank(),rec.draft);try{migAll(draft)}catch(x){}'
OLD7F = 'draft=Object.assign(blank(),data.draft.draft);try{plAlias(draft)}catch(x){}'
NEW7F = 'draft=Object.assign(blank(),data.draft.draft);try{migAll(draft)}catch(x){}'

# --- S8: editing a saved case migrates the working copy (idempotent). ---
OLD8A = 'draft.ru=c.ru==="mmol/L"?"mmol/L":"mg/dL"; ccq=""; openGroup=""; setTab("add");'
NEW8A = 'draft.ru=c.ru==="mmol/L"?"mmol/L":"mg/dL"; try{migAll(draft)}catch(e){} ccq=""; openGroup=""; setTab("add");'
OLD8B = 'draft.ru=c.ru==="mmol/L"?"mmol/L":"mg/dL"; ccq=""; openGroup=""; return true;'
NEW8B = 'draft.ru=c.ru==="mmol/L"?"mmol/L":"mg/dL"; try{migAll(draft)}catch(e){} ccq=""; openGroup=""; return true;'

# --- S9: case view showed a REGENERATED summary, not the saved snapshot. ---
OLD9 = ('h+=\'<pre class="small" style="white-space:pre-wrap;font-family:inherit;'
        'margin:0 0 10px">\'+esc(sumText(c))+\'</pre>\';')
NEW9 = ('if(!c.snap)h+=\'<div class="small" style="margin:0 0 10px;color:var(--warn)">'
        'Saved before note snapshots -- this summary was regenerated from current content '
        'and may differ from the original note.</div>\';' + NL +
        '  h+=\'<pre class="small" style="white-space:pre-wrap;font-family:inherit;'
        'margin:0 0 10px">\'+esc(noteText(c))+\'</pre>\';')

# --- S10/S11: logbook note + CSV export also regenerated instead of the snap. ---
OLD10 = 'var t="";try{t=sumText(c)}catch(e){}'
NEW10 = 'var t="";try{t=noteText(c)}catch(e){}'
OLD11 = 'var sm="";try{sm=sumText(c)}catch(e){}'
NEW11 = 'var sm="";try{sm=noteText(c)}catch(e){}'

# --- S12: three PLALIAS entries sat under stale internal keys and never
# fired. Re-key under the live complaint names (final alias values), so an
# old saved compound plan label maps forward; sides inherit compound
# entries via the CCSPLIT copy. ---
OLD12 = (',"claudication":{"Stop smoking, walk daily":"Stop smoking"},'
         '"varicose_veins":{"Avoid long standing, elevate":"Avoid long standing"},'
         '"stridor_hoarseness":{"Remove bone or refer":"Remove the bone"}')
NEW12 = ''
OLD12A = '"MRA of leg vessels":"Duplex ultrasound first, then CT or MR angiography"}'
NEW12A = ('"MRA of leg vessels":"Duplex ultrasound first, then CT or MR angiography",'
          '"Stop smoking, walk daily":"Stop smoking"}')
OLD12B = '"varicose_veins__avoid_long_standing":"varicose_veins__self_care"}'
NEW12B = ('"varicose_veins__avoid_long_standing":"varicose_veins__self_care",'
          '"Avoid long standing, elevate":"Prolonged standing"}')
OLD12C = '"No throat exam":"Throat examination if epiglottitis is suspected"}'
NEW12C = ('"No throat exam":"Throat examination if epiglottitis is suspected",'
          '"Remove bone or refer":"Remove the bone"}')

REPLACEMENTS = [
    ("S1  RM hoist + migAll + early IIFE", OLD1, NEW1, 1),
    ("S2  late load IIFE uses migAll", OLD2, NEW2, 1),
    ("S3  migrateCase keeps unknown legacy keys", OLD3, NEW3, 1),
    ("S4  restore uses migAll", OLD4, NEW4, 1),
    ("S5/6 handover+import use migAll", OLD56, NEW56, 2),
    ("S7a boot draft resume uses migAll", OLD7A, NEW7A, 1),
    ("S7b resume uses migAll", OLD7B, NEW7B, 1),
    ("S7c resume-hist uses migAll", OLD7C, NEW7C, 1),
    ("S7d hist-open uses migAll", OLD7D, NEW7D, 1),
    ("S7e draftOpen uses migAll", OLD7E, NEW7E, 1),
    ("S7f import-draft uses migAll", OLD7F, NEW7F, 1),
    ("S8a startEdit migrates draft", OLD8A, NEW8A, 1),
    ("S8b loadCaseQuiet migrates draft", OLD8B, NEW8B, 1),
    ("S9  caseView shows snapshot + banner", OLD9, NEW9, 1),
    ("S10 csNote uses noteText", OLD10, NEW10, 1),
    ("S11 csvRowsFor uses noteText", OLD11, NEW11, 1),
    ("S12 delete stale PLALIAS keys", OLD12, NEW12, 1),
    ("S12a Leg pain alias", OLD12A, NEW12A, 1),
    ("S12b Varicose veins alias", OLD12B, NEW12B, 1),
    ("S12c Noisy breathing alias", OLD12C, NEW12C, 1),
]


def main():
    dry = "--dry-run" in sys.argv
    with open(PATH, encoding="utf-8") as f:
        text = f.read()
    for name, old, new, expected in REPLACEMENTS:
        n = text.count(old)
        print(f"{name}: found {n}, expected {expected}")
        if n != expected:
            print("MISMATCH -- aborting, nothing written")
            i = text.find(old[:40])
            print("first-40-chars at:", i)
            if i >= 0:
                print(repr(text[max(0, i - 120):i + 200]))
            sys.exit(1)
        text = text.replace(old, new)
    if dry:
        print("dry run OK -- no write")
        return
    with open(PATH, "w", encoding="utf-8") as f:
        f.write(text)
    print("wrote", PATH)


if __name__ == "__main__":
    main()
