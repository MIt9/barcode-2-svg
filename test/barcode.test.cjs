'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const barcode = require('../dist/index.js');

const supported = [
  ['std25', '12345'],
  ['int25', '123456'],
  ['ean8', '96385074'],
  ['ean13', '9234567890128'],
  ['upc', '03600029145'],
  ['code11', '123-45'],
  ['code39', 'HELLO-123'],
  ['code93', 'HELLO-123'],
  ['code128', 'Hello 1234'],
  ['codabar', '1234567'],
  ['msi', '1234567'],
  ['datamatrix', 'Hello 1234'],
];

test('renders every supported symbology as an SVG string', () => {
  for (const [type, code] of supported) {
    const svg = barcode(code, type, { width: 200 });
    assert.equal(typeof svg, 'string', `${type} should return an SVG string`);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(svg, /<\/svg>$/);
    assert.match(svg, /<rect/);
    assert.match(svg, /viewBox="0 0 200 /);
  }
});

test('returns false for an empty code', () => {
  assert.equal(barcode('', 'code39'), false);
});

test('human readable interpretation is rendered on request', () => {
  const svg = barcode('HELLO', 'code39', { showHRI: true, fontSize: 14 });
  assert.match(svg, /<text[^>]*>HELLO<\/text>/);
});

test('quiet zone and background color are applied', () => {
  const plain = barcode('HELLO', 'code39', {});
  const quiet = barcode('HELLO', 'code39', { addQuietZone: true, bgColor: '#ffffff' });
  assert.ok(quiet.length > plain.length);
  assert.match(quiet, /fill="#ffffff"/);
});

test('rejects codes invalid for a given symbology', () => {
  assert.equal(barcode('ABC', 'ean13'), false);
  assert.equal(barcode('*BAD*', 'code39'), false);
  assert.equal(barcode('*BAD*', 'code93'), false);
});

test('CRC mode changes MSI human-readable text', () => {
  const none = barcode({ code: '1234567', crc: false }, 'msi', { showHRI: true });
  const mod10 = barcode({ code: '1234567', crc: { crc1: 'mod10' } }, 'msi', { showHRI: true });
  const both = barcode({ code: '1234567', crc: { crc1: 'mod10', crc2: 'mod11' } }, 'msi', { showHRI: true });
  assert.notEqual(none, mod10);
  assert.notEqual(mod10, both);
});

test('DataMatrix supports rectangular symbols', () => {
  const square = barcode('Hello 1234', 'datamatrix', {});
  const rectangular = barcode({ code: 'Hello 1234', rect: true }, 'datamatrix', {});
  assert.notEqual(square, rectangular);
});

test('unknown renderer name returns undefined', () => {
  assert.equal(barcode('HELLO', 'code39', { output: 'png' }), undefined);
});

test('writes an SVG file and reports success through the callback', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'barcode-2-svg-'));
  const target = path.join(dir, 'code39');
  const written = await new Promise((resolve) => {
    barcode('HELLO', 'code39', { toFile: true, path: target }, resolve);
  });
  assert.equal(written, true);
  assert.match(fs.readFileSync(`${target}.svg`, 'utf8'), /^<svg/);
  fs.rmSync(dir, { recursive: true, force: true });
});
