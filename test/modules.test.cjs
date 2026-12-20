'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

test('ESM entry point exposes the callable default export', async () => {
  const mod = await import('../dist/index.mjs');
  assert.equal(typeof mod.default, 'function');
  assert.match(mod.default('HELLO', 'code39'), /^<svg /);
});

test('package exports map resolves for both import and require', async () => {
  const esm = await import('barcode-2-svg');
  const cjs = require('barcode-2-svg');
  assert.equal(typeof esm.default, 'function');
  assert.equal(typeof cjs, 'function');
  assert.equal(esm.default('HELLO', 'code39'), cjs('HELLO', 'code39'));
});
