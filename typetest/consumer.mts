import barcode from "barcode-2-svg";
import type { BarcodeType, BarcodeSettings, BarcodeResult, BarcodeCallback } from "barcode-2-svg";

const type: BarcodeType = "ean13";
const settings: BarcodeSettings = { width: 200 };
const result: BarcodeResult = barcode("9234567890128", type, settings);
const text: string | false | undefined = barcode("9234567890128", type, settings);
const written: undefined = barcode("9234567890128", type, { toFile: true, path: "./ean13" });
const fromVariable: string | false | undefined = barcode("9234567890128", type, settings);
const callback: BarcodeCallback = (ok: boolean) => console.log(ok);

const bare: string | false = barcode("9234567890128", type);
const strict: string | false = barcode("9234567890128", type, {});

// @ts-expect-error unsupported symbology must be rejected at compile time
barcode("9234567890128", "unknown", {});

console.log(bare, strict, result, text, written, fromVariable, callback);
