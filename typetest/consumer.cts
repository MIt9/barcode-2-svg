import barcode = require("barcode-2-svg");

const type: barcode.BarcodeType = "code128";
const settings: barcode.BarcodeSettings = { width: 100, showHRI: true };
const svg: string | false | undefined = barcode("ABC", type, settings);
const file: undefined = barcode("ABC", type, { toFile: true, path: "./code128" });

const bare: string | false = barcode("ABC", type);
const strict: string | false = barcode("ABC", type, {});

// @ts-expect-error unsupported symbology must be rejected at compile time
barcode("ABC", "unknown", {});

console.log(svg, file, bare, strict);
