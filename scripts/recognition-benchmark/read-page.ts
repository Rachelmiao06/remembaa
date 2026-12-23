// Reads every picture with the reader inside the app (src/features/recognize/reader), on this Mac, one thread.
//   node scripts/recognition-benchmark/read-page.ts [picture ...]      writes .cache/page-lines.json: lines with their places
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { gunzipSync } from "node:zlib";
import sharp from "sharp";
import { openEngine } from "../../src/features/recognize/reader/engine.ts";
import { linesIn, type Line } from "../../src/features/recognize/reader/lines.ts";
import { PHOTO_EDGE } from "../../src/features/recognize/reader/size.ts";

const here = new URL("./", import.meta.url);
const part = (n: string) => { const b = gunzipSync(readFileSync(new URL(`../../public/ocr/${n}.gz`, here))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer; };
const letters = new TextDecoder().decode(part("letters.txt")).split("\n");
const run = await openEngine({ engine: part("engine.wasm"), find: part("find.onnx"), read: part("read.onnx") });
const given = process.argv.slice(2);
const cases = new URL(".cache/case/", here).pathname;
const files = given.length > 0 ? given : readdirSync(cases).filter((f) => f.endsWith("-4032.png")).map((f) => cases + f);
const out: Record<string, { width: number; height: number; lines: Line[] }> = {};
const times: number[] = [];
for (const f of files) {
  const { data, info } = await sharp(f).rotate().resize(PHOTO_EDGE, PHOTO_EDGE, { fit: "inside", withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const began = performance.now();
  const lines = await linesIn({ data, width: info.width, height: info.height }, letters, run);
  times.push(performance.now() - began);
  out[basename(f).replace(/(-4032)?\.\w+$/, "")] = { width: info.width, height: info.height, lines };
}
writeFileSync(new URL(given.length > 0 ? ".cache/page-given.json" : ".cache/page-lines.json", here), JSON.stringify(out));
times.sort((a, b) => a - b);
console.log(`${files.length} pictures, middle ${Math.round(times[times.length >> 1])} ms, slowest ${Math.round(times.at(-1)!)} ms, memory ${Math.round(process.memoryUsage().rss / 1e6)} MB`);
