#!/usr/bin/env node
/* Journey audit 3.12: pins the fixes for B1-B8 so a later edit cannot
   silently reintroduce them. Static source checks in the style of the
   other gates; the behaviour behind each one is verified by the jsdom
   drivers in audit-3.12/harness (driver-verify, probe-fix2,
   driver-sweep2, driver-sweep3, probe-ho, probe-b7other). */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const qin = fs.readFileSync(path.join(root, 'qin.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL', m); } }

/* B1: "Mark all normal" must confirm before clearing entered vitals */
ok(html.includes('data-act="vnormal">Mark all normal'), 'B1: vitals button reads "Mark all normal"');
ok(!html.includes('All normal</button>'), 'B1: no bare "All normal" button label left');
ok(/cfm\("vnormal","Mark vitals normal\?"/.test(html), 'B1: vnormal asks via cfm before clearing');
ok(/if\(!draft\.vn&&vitAny\(draft\)\)/.test(html), 'B1: confirm only when vitals are entered and normal is off');
ok(html.includes('This clears "+(_vs?_vs:"the numbers you entered")'), 'B1: confirm names the values being cleared');

/* B2: re-tapping the selected complaint must confirm when answers exist */
ok(/var _hasAns=\(draft\.qa&&Object\.keys\(draft\.qa\)\.length\)/.test(html), 'B2: guard tests the answer stores (qa/hs/cu/chk/mech)');
ok(/cfm\("ccoff","Remove "\+v\+"\?","Your answers for this complaint will be cleared\."/.test(html),
   'B2: re-tap with answers asks via cfm before clearing');
ok(html.includes('draft.cc=(draft.cc===v)?"":v;'), 'B2: toggle-off logic itself unchanged');

/* B3: Smart entry sheet closes, it does not "Done" unsaved work; plural toast */
ok(qin.includes('data-qinclose="1">Close</button>'), 'B3: Smart entry close button says "Close"');
ok(!qin.includes('data-qinclose="1">Done</button>'), 'B3: no "Done" button left in Smart entry');
ok(!qin.includes('finding(s)'), 'B3: no "finding(s)" programmer plural left');
ok(qin.includes('n===1?"1 finding added":n+" findings added"'), 'B3: toast pluralises properly');
ok((qin.match(/Nothing is saved until you confirm/g) || []).length === 1,
   'B3: "Nothing is saved until you confirm" appears once, not twice');

/* B4: calculator urgency marker says what it means */
ok(html.includes('title="Calculator needed now"'), 'B4: calculator button explains itself');
ok(html.includes('<b class="cpnow">now</b>'), 'B4: marker reads "now"');
ok(!html.includes('<b class="cpnow">!</b>'), 'B4: no bare "!" marker left');

/* B5: a failed download must not toast success or mark a backup done */
ok(/function download\(name,text,type\)\{\n[\s\S]*?try\{/.test(html), 'B5: download() guards the Blob/anchor work');
ok(html.includes('catch(e){toast("Download failed");return false}'), 'B5: download() reports failure and returns false');
ok(html.includes('if(!download(name,text,"application/json"))return;saved();toast("Backup downloaded")'),
   'B5: backup only marked done when the file started');
ok(html.includes('if(download(name,csvText(rows),"text/csv;charset=utf-8"))toast("Spreadsheet saved")'),
   'B5: spreadsheet toast gated on the download');
ok(html.includes('if(download("yourlog-"+stamp()+".md",mdLogbook(),"text/markdown"))toast("Text file downloaded")'),
   'B5: markdown toast gated on the download');
ok(html.includes('if(download(t+".html",doc,"text/html"))'), 'B5: print-page toast gated on the download');
ok(html.includes('if(download("yourlog-case-"+stamp()+".txt",out,"text/plain;charset=utf-8"))'),
   'B5: case-text toast gated on the download');
ok(html.includes('if(download(name,txt,"application/json"))toast("Framework file saved")'),
   'B5: framework toast gated on the download');

/* B6: plain wording, no repeats */
ok(!html.includes('level not set'), 'B6: no "level not set" left');
ok(html.includes('a.push("Not chosen yet")'), 'B6: My part says "Not chosen yet"');
ok(html.includes('_mp!=="Not chosen yet"'), 'B6: case view hides the unset level consistently');
ok(html.includes('(not chosen yet)'), 'B6: logbook fallback says "(not chosen yet)"');
ok(html.includes('<span class="pill">Editing now</span>'), 'B6: draft pill says "Editing now"');
ok(!html.includes('<span class="pill">in form</span>'), 'B6: no "in form" pill left');
ok(html.includes('your reading list and where you left off in the Library'),
   'B6: backup help names reading positions plainly');
ok(!html.includes('your reading list and positions'), 'B6: no "reading list and positions" jargon left');
ok(html.includes('Open cases appear here so nothing is forgotten.'),
   'B6: Today empty state no longer says "cases you mark Open"');
ok(!html.includes('Cases you mark Open appear here'), 'B6: old Today wording gone');
ok(html.includes('dd.length===1&&dxw&&dd[0].toLowerCase()===dxw.toLowerCase()'),
   'B6: summary omits the DDx clause when it only repeats the impression');

/* B7: plan search with no matches says so (both plan render paths) */
ok((html.match(/No plan items match/g) || []).length === 2,
   'B7: no-match message in planHTML and cpPlanHTML, got ' + (html.match(/No plan items match/g) || []).length);
ok(html.includes('if(plSearchQ.trim()&&!/data-(?:cpl|pl)=/.test(_h))'),
   'B7: message only when a search is active and nothing rendered');
ok(!html.includes('!/data-pl=/.test(_h)'),
   'B7: detector covers CP2 rows (data-cpl=) as well as generic rows (data-pl=)');

/* B8: handover decode failures are rejections, never synchronous throws */
const hd = html.indexOf('function hoDecode(t){');
const hdEnd = html.indexOf('function hoClean(o){', hd);
const hoDecodeSrc = html.slice(hd, hdEnd);
ok(/try\{[\s\S]*JSON\.parse\(new TextDecoder\(\)\.decode\(b\)\)[\s\S]*catch\(e\)\{return Promise\.reject\(new Error\("format"\)\)\}/.test(hoDecodeSrc),
   'B8: hoDecode wraps decode in try/catch returning a rejected promise');
ok(hoDecodeSrc.includes('return Promise.reject(new Error("format"))'),
   'B8: unknown format still rejects');

console.log('journey-audit-3.12: ' + checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
