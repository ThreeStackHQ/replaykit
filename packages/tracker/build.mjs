import { build } from "esbuild";
import { gzipSync } from "zlib";
import { readFileSync } from "fs";

await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  format: "iife",
  outfile: "dist/tracker.js",
  target: ["es2017"],
  minify: true,
  treeShaking: true,
});

const size = readFileSync("dist/tracker.js").length;
const gzipped = gzipSync(readFileSync("dist/tracker.js")).length;
console.log(`Tracker: ${size}B raw, ${gzipped}B gzipped (${(gzipped/1024).toFixed(1)}KB)`);
