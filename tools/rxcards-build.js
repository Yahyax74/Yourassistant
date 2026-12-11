#!/usr/bin/env node
/* Build rxcards.js from docs/rx-cards/*.json (authored batches).
 * Each source entry: {name, title, lines[], safety, source, audience[]}
 * or {name, exclude}. Cards are keyed by exact diagnosis name; the app
 * shows a card only for a diagnosis position with that exact name.
 * No dose is invented here: this script only validates and packs. */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'docs', 'rx-cards');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
const e = {}, byName = {}, exclude = {};
let n = 0;
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (!Array.isArray(arr)) throw new Error(f + ': not an array');
  for (const c of arr) {
    if (!c.name) throw new Error(f + ': entry without name');
    if (byName[c.name] || exclude[c.name]) throw new Error('duplicate name: ' + c.name);
    if (c.exclude) { exclude[c.name] = String(c.exclude); continue; }
    if (!c.title || !Array.isArray(c.lines) || !c.lines.length) throw new Error(c.name + ': missing title/lines');
    if (!c.safety) throw new Error(c.name + ': missing safety');
    if (!c.source) throw new Error(c.name + ': missing source');
    for (const ln of c.lines) if (typeof ln !== 'string' || !ln.trim()) throw new Error(c.name + ': empty line');
    n++;
    const id = 'rxg' + String(n).padStart(4, '0');
    e[id] = {
      t: c.title,
      l: c.lines.map(x => ({ g: x })),
      safety: c.safety,
      source: c.source,
      a: Array.isArray(c.audience) && c.audience.length ? c.audience : ['adult'],
    };
    if (c.related) e[id].related = c.related;
    byName[c.name] = [id];
  }
}
const out = '/* Guideline Rx cards (3.13.0+): authored in docs/rx-cards/*.json,\n' +
  ' * built by tools/rxcards-build.js. Keyed by exact diagnosis name.\n' +
  ' * Pattern approved by Nasser: drug, dose, route, duration, alternatives,\n' +
  ' * safety line, named source. Summarised, never copied verbatim. */\n' +
  'window.RXCARDS=' + JSON.stringify({ e, byName, exclude }) + ';\n';
fs.writeFileSync(path.join(root, 'rxcards.js'), out);
console.log('rxcards.js:', n, 'cards,', Object.keys(exclude).length, 'documented exclusions,', out.length, 'bytes');
