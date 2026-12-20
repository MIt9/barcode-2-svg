# barcode-2-svg

> **Server-side barcode to SVG without canvas** — generate 1D and 2D barcodes as SVG strings or files, in Node, and in browsers via a bundler. Written in TypeScript; ships with type declarations.

[![npm](https://img.shields.io/npm/v/barcode-2-svg.svg)](https://www.npmjs.com/package/barcode-2-svg)
[![node](https://img.shields.io/node/v/barcode-2-svg.svg)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/barcode-2-svg.svg)](LICENSE)

<p align="center">
  <img src="docs/ean13.svg" alt="EAN-13 barcode" height="90">
  &nbsp;&nbsp;
  <img src="docs/code128.svg" alt="Code 128 barcode" height="90">
  &nbsp;&nbsp;
  <img src="docs/datamatrix.svg" alt="DataMatrix code" height="90">
</p>

Pure JavaScript, zero runtime dependencies, no canvas. 12 symbologies: `codabar`, `code11`, `code39`, `code93`, `code128`, `ean8`, `ean13`, `std25`, `int25`, `upc`, `msi` and `datamatrix`.

Modified version of the [jQuery Barcode plugin](http://barcode-coder.com/en/barcode-jquery-plugin-201.html) by Jean-Baptiste Demonte, ported to Node and modern browsers.

## Requirements

- Node >= 18, or a modern browser through a bundler (webpack/Vite; no IE)
- TypeScript 4.5+ is recommended for the bundled type declarations

## Install

```bash
npm install barcode-2-svg
# or
yarn add barcode-2-svg
```

## Quick start

```ts
import barcode from "barcode-2-svg";

// SVG string (works in Node and in the browser)
const svg = barcode("9234567890128", "ean13", {
  width: 200,
  barWidth: 2,
  barHeight: 80,
});

// Write a file (Node only)
barcode("9234567890128", "code39", {
  toFile: true,
  path: "./out/code39",
  width: 200,
});
```

CommonJS works too: `const barcode = require("barcode-2-svg");`

### Module formats

- `import` resolves to a native ESM entry (`esm/index.mjs`), `require` to the CommonJS build (`dist/index.js`), `types` to the bundled declarations.
- In TypeScript, `import barcode from` needs `esModuleInterop`; otherwise use `import barcode = require("barcode-2-svg")`.
- The ESM entry wraps the CommonJS build, so browsers need a bundler (webpack/Vite). The `browser` field maps `fs` to `false`; file output is Node only.
- Types are checked at compile time under both classic `node` and `NodeNext` resolution (`typetest/`).

## API

```ts
// with toFile: true
barcode(datas, type, settings & { toFile: true }, callback?): undefined
// otherwise
barcode(datas, type, settings?, callback?): string | false
```

Returns an SVG string on success, `false` for an invalid code or payload, and `undefined` when `toFile: true` (or, from untyped JS, for an unknown `output`). With `toFile` the SVG is written to `<path>.<output>` and the optional callback receives `true`/`false` based on the write result.

HRI text and attribute values are XML-escaped; invalid colors fall back to defaults. Invalid codes never produce broken SVG.

Types are exported next to the function: `import type { BarcodeType, BarcodeSettings } from "barcode-2-svg";`

### `BarcodeInput`

```ts
interface BarcodeInput {
  code: string;
  crc?: boolean | { crc1?: "mod10" | "mod11"; crc2?: "mod10" | "mod11" };
  rect?: boolean; // rectangular DataMatrix
}
```

Passing a plain string is equivalent to `{ code: string }` with default `crc: true`.

### `BarcodeSettings`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `path` | `string` | `"barcode"` | File path prefix (without extension), Node only |
| `toFile` | `boolean` | `false` | Write to file instead of returning an SVG string |
| `width` | `number` | `100` | SVG width in pixels |
| `barWidth` | `number` | `1` | Width of a single 1D module |
| `barHeight` | `number` | `50` | Barcode height in pixels |
| `moduleSize` | `number` | `1` | Size of a 2D module |
| `showHRI` | `boolean` | `false` | Render the human-readable text |
| `marginHRI` | `number` | `0` | Space between bars and HRI text |
| `addQuietZone` | `boolean` | `false` | Add 10-module quiet zones (1D only) |
| `bgColor` | `string` | `"transparent"` | Background color |
| `color` | `string` | `"#000000"` | Bar color |
| `fontSize` | `number` | `12` | HRI font size |
| `output` | `"svg"` | `"svg"` | Kept for 0.x compatibility. `"svg"` is the only renderer |

## Development

```bash
npm install
npm run build   # compile TypeScript into dist/ with declarations
npm test        # build, then run the Node test suite
```

`src/index.ts` is the single source of truth; `dist/` is generated and ignored by git.

`test/fixtures/golden.json` holds 376 SHA-256 hashes covering every symbology across multiple codes, settings and CRC modes. `test/parity.test.cjs` asserts byte-for-byte parity with that v1.0.0 baseline, so any accidental output change fails the test. Intentional fixes vs 0.4.1 are listed in [CHANGELOG.md](CHANGELOG.md). To regenerate the fixture:

```bash
node scripts/generate-golden.cjs <path/to/reference/index.js>
```

## License

Dual licensed under **CECILL-2.0 OR GPL-2.0-or-later** ([LICENSE](LICENSE)), reflecting the dual license of the derived BCCL 2.0 code. See [CHANGELOG.md](CHANGELOG.md) for the change from MIT in 1.0.0.
