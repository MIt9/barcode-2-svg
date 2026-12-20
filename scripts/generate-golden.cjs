'use strict';

// Regenerates golden.json from a reference implementation.
// Usage: node scripts/generate-golden.cjs <path/to/legacy/index.js>
// The committed golden.json was generated from v0.4.1 (git HEAD:src/index.js).

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const legacyPath = process.argv[2];
if (!legacyPath) {
  console.error('Usage: node scripts/generate-golden.cjs <path/to/legacy/index.js>');
  process.exit(1);
}
const legacy = require(path.resolve(legacyPath));

const codes = {
  std25: '12345', int25: '123456', ean8: '96385074', ean13: '9234567890128',
  upc: '03600029145', code11: '123-45', code39: 'HELLO-123', code93: 'HELLO-123',
  code128: 'Hello 1234', codabar: '1234567', msi: '1234567', datamatrix: 'Hello 1234'
};
const settingsList = [
  { label: 'default', value: {} },
  { label: 'size', value: { width: 200, barWidth: 2, barHeight: 80 } },
  { label: 'hri-colors', value: { showHRI: true, fontSize: 14, marginHRI: 4, bgColor: '#ffffff', color: '#123456' } },
  { label: 'quiet', value: { addQuietZone: true, output: 'svg' } },
  { label: 'unknown-output', value: { output: 'png' } },
  { label: 'rectangle', value: { rect: true } },
  { label: 'module', value: { moduleSize: 3, showHRI: false } }
];

function run(type, payload, settings) {
  try {
    const result = legacy(payload, type, { ...settings });
    return typeof result === 'string' ? crypto.createHash('sha256').update(result).digest('hex') : String(result);
  } catch {
    return 'throws';
  }
}

const cases = [];
for (const [type, code] of Object.entries(codes)) {
  for (const setting of settingsList) {
    const payloads = [
      { label: 'string', value: code },
      { label: 'crc-modes', value: { code, crc: { crc1: 'mod10', crc2: 'mod11' } } },
      { label: 'crc-off', value: { code, crc: false } }
    ];
    for (const payload of payloads) {
      cases.push({
        label: `${type} | ${setting.label} | ${payload.label}`,
        args: [payload.value, type, setting.value],
        expect: run(type, payload.value, setting.value)
      });
    }
  }
  for (const invalid of ['', 'abc!@#']) {
    cases.push({
      label: `${type} | invalid ${JSON.stringify(invalid)}`,
      args: [invalid, type, {}],
      expect: run(type, invalid, {})
    });
  }
}

const out = {
  source: 'reference implementation passed to generate-golden.cjs',
  note: 'expect is sha256 of the SVG string, or false/undefined/throws',
  cases
};
fs.writeFileSync(path.join(__dirname, '../test/fixtures/golden.json'), JSON.stringify(out) + '\n');
console.log(`wrote ${cases.length} golden cases`);
