// SPDX-License-Identifier: MIT
'use strict';
// keep-report.js — hands a check's output from a scheduled workflow's check
// job to its report job (issue #123), behind `make keep-report`.
//
//   node scripts/keep-report.js <output-name> <log-file>
//
// Appends `<output-name>` to $GITHUB_OUTPUT (stdout when unset, for a local
// run). The report job passes it to scripts/tracking-issue.js through an
// environment variable, and Linux refuses any single environment string over
// 128 KiB (E2BIG: the step would not even start), so the text is cut to
// MAX_BYTES here, before it travels. A missing log (the job stopped before
// the check ran) is an empty report. The multi-line value is framed by a
// random delimiter, so no line of the output can end it early.

const crypto = require('crypto');
const fs = require('fs');

// Well under the 128 KiB per-string limit in bytes, whatever the encoding;
// also under the issue body limit tracking-issue.js enforces.
const MAX_BYTES = 60000;

function cap(text) {
  const bytes = Buffer.from(text, 'utf8');
  if (bytes.length <= MAX_BYTES) return text;
  // A cut inside a multi-byte character decodes to U+FFFD; drop it.
  const head = bytes.subarray(0, MAX_BYTES).toString('utf8').replace(/�+$/, '');
  return `${head}\n… cut at ${MAX_BYTES} bytes; the full output is in the run log`;
}

function read(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return '';
    throw err;
  }
}

function render(name, text, delimiter) {
  if (text.includes(delimiter)) throw new Error('keep-report: the delimiter occurs in the output');
  return `${name}<<${delimiter}\n${text}\n${delimiter}\n`;
}

function main(argv, env = process.env) {
  const [name, file] = argv;
  if (!name || !file || !/^[A-Za-z_][A-Za-z0-9_-]*$/.test(name)) {
    throw new Error('usage: keep-report.js <output-name> <log-file>');
  }
  const out = render(name, cap(read(file)), `${name}_${crypto.randomBytes(16).toString('hex')}`);
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, out);
  else process.stdout.write(out);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

module.exports = { main, cap, read, render, MAX_BYTES };
