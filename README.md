<div align="center">

# barcode-2-svg

**Generate 1D and 2D barcodes as SVG on the server. No canvas needed.**

[![npm](https://img.shields.io/npm/v/barcode-2-svg.svg)](https://www.npmjs.com/package/barcode-2-svg)
[![node](https://img.shields.io/node/v/barcode-2-svg.svg)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/barcode-2-svg.svg)](LICENSE)
[![types](https://img.shields.io/badge/types-included-blue.svg)](#api)

<img src="docs/ean13.svg" alt="EAN-13 barcode" height="90">
&nbsp;&nbsp;
<img src="docs/code128.svg" alt="Code 128 barcode" height="90">
&nbsp;&nbsp;
<img src="docs/datamatrix.svg" alt="DataMatrix code" height="90">

</div>

## Features

- Returns an SVG string, or writes an SVG file in Node
- 12 symbologies: `codabar`, `code11`, `code39`, `code93`, `code128`, `ean8`, `ean13`, `std25`, `int25`, `upc`, `msi`, `datamatrix`
- Pure JavaScript, zero runtime dependencies
- Written in TypeScript, ships with type declarations
- Dual ESM / CommonJS package
- Invalid input never produces broken SVG

Based on the [jQuery Barcode plugin](http://barcode-coder.com/en/barcode-jquery-plugin-201.html) by Jean-Baptiste Demonte, ported to Node and modern browsers.

## Install

```bash
npm install barcode-2-svg
```

Requires Node 18 or newer. In browsers, use a bundler (webpack, Vite). IE is not supported.

## Quick start

```ts
import barcode from "barcode-2-svg";

// SVG string (Node and browser)
const svg = barcode("9234567890128", "ean13", {
  width: 200,
  barWidth: 2,
  barHeight: 80,
});

// Write ./out/code39.svg (Node only)
barcode("9234567890128", "code39", {
  toFile: true,
  path: "./out/code39",
  width: 200,
});
```

CommonJS works too: `const barcode = require("barcode-2-svg");`

> [!NOTE]
> In TypeScript, `import barcode from` needs `esModuleInterop`. Otherwise use `import barcode = require("barcode-2-svg")`.

> [!TIP]
> The ESM entry wraps the CommonJS build, and the `browser` field maps `fs` to `false`. File output is Node only.

## API

```ts
// with toFile: true
barcode(datas, type, settings & { toFile: true }, callback?): undefined
// otherwise
barcode(datas, type, settings?, callback?): string | false
```

| Result | When |
| --- | --- |
| SVG `string` | Success |
| `false` | Invalid code or payload |
| `undefined` | `toFile: true` (the callback receives `true`/`false` for the write result) |

With `toFile`, the SVG is written to `{path}.svg`. HRI text and attribute values are XML-escaped, and invalid colors fall back to defaults.

Types are exported next to the function:

```ts
import type { BarcodeType, BarcodeSettings } from "barcode-2-svg";
```

### `BarcodeInput`

`datas` is a string, or an object for finer control:

```ts
interface BarcodeInput {
  code: string;
  crc?: boolean | { crc1?: "mod10" | "mod11"; crc2?: "mod10" | "mod11" };
  rect?: boolean; // rectangular DataMatrix
}
```

A plain string is equivalent to `{ code: string }` with `crc: true`.

### `BarcodeSettings`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `path` | `string` | `"barcode"` | File path prefix, without extension (Node only) |
| `toFile` | `boolean` | `false` | Write to a file instead of returning a string |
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
| `output` | `"svg"` | `"svg"` | Kept for 0.x compatibility; SVG is the only renderer |

## Development

```bash
npm install
npm run build   # compile src/ to dist/ with declarations
npm test        # build, run the Node test suite, then type tests
```

`src/index.ts` is the single source. `dist/` is generated and git-ignored.

`test/parity.test.cjs` compares output against 376 SHA-256 hashes in `test/fixtures/golden.json`, so any accidental output change fails. To regenerate the fixture:

```bash
node scripts/generate-golden.cjs <path/to/reference/index.js>
```
