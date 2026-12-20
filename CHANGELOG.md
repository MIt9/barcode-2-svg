# Changelog

## 1.0.0

First major release. The library was rewritten from a single JavaScript file
into strict TypeScript with bundled declarations and dual ESM/CJS entry points.

### Breaking changes

- `main` now points to `dist/index.js`; `src/index.js` no longer exists.
- Deep imports are blocked by the package `exports` map. Use the package root.
- License changed from `MIT` to `(CECILL-2.0 OR GPL-2.0-or-later)` to reflect the
  dual-licensed BCCL-derived code. See [LICENSE](LICENSE).
- Nullish settings values (`null`/`undefined`) now fall back to defaults without
  mutating the caller's object.
- Invalid symbology payloads return `false` instead of throwing or emitting a
  broken SVG (`std25`/`int25` non-numeric input, oversized DataMatrix or
  characters above U+00FF, EAN/Code39/Code93 invalid characters). Latin-1 text
  such as `café` remains valid.
- MSI checksums are now encoded in the bars, not only shown in the HRI text.
- `y` coordinates in SVG rects are consistently formatted with one decimal.
- Removed the unused `posX`/`posY` settings and the dead `lec`, `hexToRGB`,
  `isHexColor` and `base64Encode` helpers.
- Unknown renderer names now return `undefined` instead of accidentally calling
  an internal method.

### Fixes

- XML-escaped HRI text and SVG attributes; colors are validated, dimensions
  coerced to finite numbers (no SVG/HTML attribute injection).
- File write errors are now reported through the callback (`false`); the
  library no longer writes to stdout.
- Type declarations expose precise overloads: `toFile: true` returns
  `undefined`, otherwise `string | false`.
- Added a native ESM entry (`dist/index.mjs`) and a `browser` field so bundlers
  do not try to resolve `fs`.

### Added

- Browser builds that need no bundler: `dist/barcode.browser.mjs` (ESM, for
  `<script type="module">`) and `dist/barcode.min.js` (classic script exposing
  the global `barcode2svg`). The `exports` map serves the ESM build under the
  `browser` condition; `unpkg` and `jsdelivr` point to the classic script.
- `toFile` is a no-op in the browser: it returns `undefined` and calls the
  callback with `false`.
- `dist/` is now built with `tsc` plus `esbuild` (new dev dependency).

### Verification

- `npm test`: 17 runtime tests, including 376 byte-for-byte golden cases and
  type checks under classic `node` and `NodeNext` resolution.
- Golden baseline regenerated after the intentional fixes listed above;
  `scripts/generate-golden.cjs` reproduces it from any reference build.
