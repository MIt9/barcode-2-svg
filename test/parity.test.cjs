'use strict';

// Golden outputs captured from the pre-rewrite JavaScript implementation
// (v0.4.1, git HEAD:src/index.js). Every refactor must keep producing exactly
// the same SVG bytes; this test is the regression safety net for the rewrite.

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const barcode = require('../dist/index.js');
const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/golden.json'), 'utf8'));

function fingerprint(result) {
  if (typeof result === 'string') return crypto.createHash('sha256').update(result).digest('hex');
  if (result === undefined || result === false || result === true) return String(result);
  return `unexpected:${typeof result}`;
}

test(`byte-for-byte parity with the pre-rewrite implementation (${golden.cases.length} cases)`, () => {
  const mismatches = [];
  for (const entry of golden.cases) {
    let actual;
    try {
      actual = fingerprint(barcode(...entry.args));
    } catch {
      actual = 'throws';
    }
    if (actual !== entry.expect) {
      mismatches.push(`${entry.label}: expected ${entry.expect}, got ${actual}`);
    }
  }
  assert.deepEqual(mismatches, [], mismatches.join('\n'));
});
