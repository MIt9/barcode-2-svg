# barcode-2-svg

> **Server-side barcode to SVG without canvas** — generate 1D and 2D barcodes as SVG strings or files, in Node and modern browsers. Written in TypeScript; ships with type declarations.

[![npm](https://img.shields.io/npm/v/barcode-2-svg.svg)](https://www.npmjs.com/package/barcode-2-svg)
[![node](https://img.shields.io/node/v/barcode-2-svg.svg)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/barcode-2-svg.svg)](LICENSE)

Modified version of the [jQuery Barcode plugin](http://barcode-coder.com/en/barcode-jquery-plugin-201.html) by Jean-Baptiste Demonte, ported to Node and modern browsers.

## Requirements

- Node >= 18, or any modern browser (no IE)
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

CommonJS works too:

```js
const barcode = require("barcode-2-svg");
```

Both entry points are declared in the package `exports` map: `import` resolves to a native ESM entry (`esm/index.mjs`), `require` resolves to the compiled CommonJS build (`dist/index.js`), and `types` resolves to the bundled declarations. Types were verified with both classic `node` and `NodeNext` module resolution.

## API

```ts
barcode(
  datas: string | BarcodeInput,
  type: BarcodeType,
  settings?: BarcodeSettings,
  callback?: (written: boolean) => void
): string | boolean | undefined
```

Returns an SVG string on success, `false` for an invalid code, and `undefined` when an unknown output renderer is requested. With `toFile: true` the SVG is written to `<path>.<output>` and the optional callback receives the write result.

All types are exported through the default import, e.g.:

```ts
import barcode from "barcode-2-svg";
import type { BarcodeType, BarcodeSettings } from "barcode-2-svg";
```

`export =` is used under the hood, so `import barcode = require("barcode-2-svg")` also works.

### `BarcodeInput`

```ts
interface BarcodeInput {
  code: string;
  crc?: boolean | { crc1?: "mod10" | "mod11"; crc2?: "mod10" | "mod11" };
  rect?: boolean; // rectangular DataMatrix
}
```

Passing a plain string is equivalent to `{ code: string }` with default `crc: true`.

### `BarcodeType`

`codabar`, `code11`, `code39`, `code93`, `code128`, `ean8`, `ean13`, `std25`, `int25`, `upc`, `msi`, `datamatrix`.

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
| `output` | `string` | `"svg"` | Renderer name (`"svg"` is currently the only one) |

## Development

```bash
npm install
npm run build   # compile TypeScript into dist/ with declarations
npm test        # build, then run the Node test suite
```

`src/index.ts` is the single source of truth; `dist/` is generated and ignored by git.

`test/fixtures/golden.json` holds 276 SHA-256 hashes of SVG output captured from the pre-rewrite v0.4.1 implementation. `test/parity.test.cjs` asserts byte-for-byte parity with those hashes, so any accidental output change fails the test. If a behavior change is intentional, regenerate the fixture deliberately:

```bash
node scripts/generate-golden.cjs <path/to/reference/index.js>
```

## License

[MIT](LICENSE). Includes the dual CeCILL V2 / GPL license of the original BCCL 2.0 code.
