// SPDX-License-Identifier: MIT
'use strict';
// keep-report.test.js — exercises scripts/keep-report.js under plain node.
// Run by scripts/check-node-tests.sh from `make check`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const K = require('./keep-report.js');

function tmp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keep-report-'));
  return { log: path.join(dir, 'check.log'), out: path.join(dir, 'output') };
}

// Reads back a GITHUB_OUTPUT file the way the runner does: name<<DELIM ... DELIM.
function parse(text) {
  const m = text.match(/^([^<\n]+)<<(\S+)\n([\s\S]*?)\n\2\n$/);
  assert.ok(m, `not a delimited output: ${JSON.stringify(text.slice(0, 80))}`);
  return { name: m[1], value: m[3], delimiter: m[2] };
}

test('the log is appended to GITHUB_OUTPUT under a random delimiter', () => {
  const f = tmp();
  fs.writeFileSync(f.log, 'lychee: 1 error\nEOF\n');
  fs.writeFileSync(f.out, 'earlier=1\n');
  K.main(['report', f.log], { GITHUB_OUTPUT: f.out });
  const text = fs.readFileSync(f.out, 'utf8');
  assert.ok(text.startsWith('earlier=1\n'));
  const got = parse(text.slice('earlier=1\n'.length));
  assert.equal(got.name, 'report');
  assert.equal(got.value, 'lychee: 1 error\nEOF\n');
  assert.match(got.delimiter, /^report_[0-9a-f]{32}$/);
});

test('a missing log is an empty report, not an error', () => {
  const f = tmp();
  K.main(['report', f.log], { GITHUB_OUTPUT: f.out });
  assert.equal(parse(fs.readFileSync(f.out, 'utf8')).value, '');
});

test('the value stays well under the 128 KiB environment-string limit', () => {
  const capped = K.cap('é'.repeat(100000));
  assert.ok(Buffer.byteLength(capped) < 128 * 1024);
  assert.ok(Buffer.byteLength(capped) <= K.MAX_BYTES + 100);
  assert.match(capped, /cut at 60000 bytes/);
  assert.doesNotMatch(capped, /�/);
});

test('short output passes unchanged', () => {
  assert.equal(K.cap('ok'), 'ok');
});

test('a delimiter that occurs in the output is refused', () => {
  assert.throws(() => K.render('report', 'x\nD\ny', 'D'), /delimiter/);
});

test('a bad output name or missing argument is a usage error', () => {
  for (const argv of [[], ['report'], ['bad name', 'x'], ['a<<b', 'x']]) {
    assert.throws(() => K.main(argv, {}), /usage/);
  }
});
