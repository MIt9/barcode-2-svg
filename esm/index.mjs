// ESM entry point. The implementation is compiled once to CommonJS in dist/;
// Node's CJS interop makes the default export the module.exports function.
import barcode from "../dist/index.js";

export default barcode;
