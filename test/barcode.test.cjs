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

test('HRI and attributes are XML-escaped', () => {
  const svg = barcode('<img src=x onerror=alert(1)>', 'code128', { showHRI: true });
  assert.doesNotMatch(svg, /<img/);
  assert.match(svg, /&lt;img src=x onerror=alert\(1\)&gt;/);

  const colored = barcode('HELLO', 'code39', { color: '" onload="alert(1)' });
  assert.doesNotMatch(colored, /onload/);
  assert.doesNotMatch(colored, /fill="/);
});

test('invalid symbology payloads return false instead of throwing', () => {
  assert.equal(barcode('abc!@#', 'std25'), false);
  assert.equal(barcode('abc!@#', 'int25'), false);
  assert.equal(barcode('x'.repeat(5000), 'datamatrix'), false);
  assert.equal(barcode('Привіт', 'datamatrix'), false);
  assert.match(barcode('café', 'datamatrix'), /^<svg /);
});

test('settings are not mutated and nullish values fall back to defaults', () => {
  const settings = {};
  barcode('HELLO', 'code39', settings);
  assert.deepEqual(settings, {});

  const withNull = barcode('HELLO', 'code39', { color: null, width: null });
  assert.equal(typeof withNull, 'string');
  assert.match(withNull, /width="100px"/);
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
  try {
    const target = path.join(dir, 'code39');
    const written = await new Promise((resolve) => {
      barcode('HELLO', 'code39', { toFile: true, path: target }, resolve);
    });
    assert.equal(written, true);
    assert.match(fs.readFileSync(`${target}.svg`, 'utf8'), /^<svg/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('toFile early exits report failure through the callback', async () => {
  const empty = await new Promise((resolve) => {
    const result = barcode('', 'code39', { toFile: true, path: './unused' }, resolve);
    assert.equal(result, undefined);
  });
  assert.equal(empty, false);

  const unknown = await new Promise((resolve) => {
    const result = barcode('HELLO', 'code39', { toFile: true, path: './unused', output: 'png' }, resolve);
    assert.equal(result, undefined);
  });
  assert.equal(unknown, false);
});

test('reports file write failures through the callback', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'barcode-2-svg-'));
  try {
    const written = await new Promise((resolve) => {
      barcode('HELLO', 'code39', { toFile: true, path: path.join(dir, 'missing', 'code39') }, resolve);
    });
    assert.equal(written, false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
