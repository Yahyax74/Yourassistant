#!/usr/bin/env node
/* Merge 3.12: index.html transfer-size gate (TECH-DEBT-index-size.md).
 * The push tool refuses a JSON-encoded index.html over 5 MiB (5,242,880
 * bytes). CPX was split into cpx.js in 3.13.14; this gate fails well
 * before the limit so the next round notices the growth in time.
 * Run: node test/index-size.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const LIMIT = 5000000;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const transfer = Buffer.byteLength(JSON.stringify(html));
const cpx = fs.readFileSync(path.join(root, 'cpx.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
let fails = 0, checks = 0;
function ok(c, m, d) { checks++; if (!c) { fails++; console.log('FAIL', m, d === undefined ? '' : d); } }
ok(transfer <= LIMIT, 'index.html transfer size under ' + LIMIT, transfer);
ok(cpx.indexOf('var CPX=') === 0, 'cpx.js carries the CPX literal');
ok(html.indexOf('var CPX=') < 0, 'index.html no longer carries the CPX literal');
ok(html.indexOf('<script src="cpx.js?v=') > -1, 'index.html loads cpx.js');
ok(html.indexOf('<script src="cpx.js?v=') < html.indexOf('<script src="cpx2.js?v='), 'cpx.js loads before cpx2.js');
ok(sw.indexOf('"cpx.js?v=') > -1, 'service worker caches cpx.js');
console.log('index-size: transfer ' + transfer + ' bytes (limit ' + LIMIT + ', margin ' + (LIMIT - transfer) + '), cpx.js ' + Buffer.byteLength(cpx) + ' bytes; ' + (checks - fails) + '/' + checks + ' checks passed');
process.exit(fails ? 1 : 0);
