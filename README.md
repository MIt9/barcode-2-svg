# barcode-2-svg

**Turn a string into a barcode SVG in one function call. Works in Node and in the browser, with no canvas and no dependencies.**

[![npm](https://img.shields.io/npm/v/barcode-2-svg.svg)](https://www.npmjs.com/package/barcode-2-svg)
[![node](https://img.shields.io/node/v/barcode-2-svg.svg)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/barcode-2-svg.svg)](LICENSE)
[![types](https://img.shields.io/badge/types-included-blue.svg)](#api)

```ts
import barcode from "barcode-2-svg";

const svg = barcode("9234567890128", "ean13", {
  width: 200,
  showHRI: true,
  marginHRI: 8,
  bgColor: "#ffffff",
}); // "<svg ...>"
```

Result:

![EAN-13 barcode](docs/ean13.svg)

## Why use it

- **Server-side:** render barcodes for labels, documents, APIs or SSR pages without a canvas, a headless browser or native modules.
- **Vector output:** the SVG stays sharp at any size and prints cleanly.
- **Small and dependency-free:** pure JavaScript, about 21 KB minified, with TypeScript types included.
- **Many formats:** 12 symbologies, 1D and 2D: `codabar`, `code11`, `code39`, `code93`, `code128`, `ean8`, `ean13`, `std25`, `int25`, `upc`, `msi`, `datamatrix`.
- **Runs anywhere:** ESM, CommonJS and ready-made browser builds, with or without a bundler.
- **Safe on bad input:** an invalid code returns `false` instead of broken SVG.

Based on the [jQuery Barcode plugin](http://barcode-coder.com/en/barcode-jquery-plugin-201.html) by Jean-Baptiste Demonte, ported to Node and modern browsers.

## Install

```bash
npm install barcode-2-svg
```

Requires Node 18 or newer. Works in modern browsers with or without a bundler. IE is not supported. For the browser setup, see [In the browser, no bundler](#in-the-browser-no-bundler).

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

### In the browser, no bundler

```html
<script type="module">
  import barcode from "https://cdn.jsdelivr.net/npm/barcode-2-svg/dist/barcode.browser.mjs";
  document.body.innerHTML = barcode("9234567890128", "ean13", { width: 200 });
</script>

<!-- or a classic script exposing the global `barcode2svg` -->
<script src="https://cdn.jsdelivr.net/npm/barcode-2-svg"></script>
<script>
  document.body.innerHTML = barcode2svg("9234567890128", "ean13", { width: 200 });
</script>
```

Bundlers such as webpack and Vite pick the browser build on their own.

> [!NOTE]
> In TypeScript, `import barcode from` needs `esModuleInterop`. Otherwise use `import barcode = require("barcode-2-svg")`.

> [!TIP]
> File output (`toFile`) is Node only. In the browser it returns nothing and calls the callback with `false`.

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

A plain string is equivalent to `{ code: string }` with `crc: true`. `crc` controls the optional check digits of symbologies that support them (for example `msi`, `std25`, `int25`, `code93`). `false` turns them off.

### `BarcodeSettings`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `path` | `string` | `"barcode"` | File path prefix, without extension (Node only) |
| `toFile` | `boolean` | `false` | Write to a file instead of returning a string |
| `width` | `number` | `100` | SVG width in pixels |
| `barWidth` | `number` | `1` | Width of the thinnest bar (one module) in 1D codes |
| `barHeight` | `number` | `50` | Barcode height in pixels |
| `moduleSize` | `number` | `1` | Side of one square cell (module) in 2D codes |
| `showHRI` | `boolean` | `false` | Render the human-readable interpretation (HRI), the text under the bars |
| `marginHRI` | `number` | `0` | Extra space between the bars and the HRI text (see the note below) |
| `addQuietZone` | `boolean` | `false` | Add blank margins of 10 modules on both sides (1D only) |
| `bgColor` | `string` | `"transparent"` | Background color |
| `color` | `string` | `"#000000"` | Bar color |
| `fontSize` | `number` | `12` | HRI font size |
| `output` | `"svg"` | `"svg"` | Kept for 0.x compatibility; SVG is the only renderer |

> [!NOTE]
> With `showHRI` and the default `marginHRI: 0`, the text overlaps the bars by a few pixels. Set `marginHRI` to about `8` for a 12px font.

## Development

```bash
npm install
npm run build   # tsc to dist/ (CommonJS + .d.ts), then esbuild bundles dist/index.mjs, dist/barcode.browser.mjs, dist/barcode.min.js
npm test        # build, run the Node test suite, then type tests
```

`src/index.ts` is the only hand-written source. The build generates `dist/`, and git ignores it.

Package entry points:

- `require` and types: `dist/index.js`
- `import`: `dist/index.mjs`
- `browser`: `dist/barcode.browser.mjs`

`test/parity.test.cjs` compares output against SHA-256 hashes in `test/fixtures/golden.json`, so any accidental output change fails the test. To regenerate the fixture:

```bash
node scripts/generate-golden.cjs <path/to/reference/index.js>
```
