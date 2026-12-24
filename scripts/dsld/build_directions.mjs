// Builds the file with what each label says about taking it, for the labels in public/data/dsld-index.tsv.gz.
//   python3 scripts/dsld/directions_text.py [zip] | node scripts/dsld/build_directions.mjs
// The words are read by src/lib/directions.ts, the same code that reads the back of a bottle on a photo. A label it cannot hold without leaving
// something out is not in the file, and the app then says that it found no directions.
// Output, read by src/lib/label-directions.ts: public/data/dsld-directions.tsv.gz
//   line 1 = JSON about the data; then "code<tab>year[-]<tab>ids": the labels that say the same, ids in base 36, each as the distance to the one before.
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { gunzipSync, gzipSync } from "node:zlib";
import { encode, eachOf, readDirections, readServing } from "../../src/lib/directions.ts";

const DATA = new URL("../../public/data/", import.meta.url);
const wanted = new Set(gunzipSync(readFileSync(new URL("dsld-index.tsv.gz", DATA))).toString().split("\n").slice(1).filter((l) => l && l[0] !== "#").map((l) => parseInt(l.split("\t")[0], 36)));
const groups = new Map();
let meta = null, seen = 0, read = 0, plain = 0;
for await (const line of createInterface({ input: process.stdin })) {
  const row = JSON.parse(line);
  if (!meta) { meta = row; continue; }
  const [id, year, off, servingText, text] = row;
  if (!wanted.has(id)) continue;
  seen++;
  const d = readDirections(text ?? "");
  if (!d) continue;
  read++;
  const servings = readServing(servingText ?? "");
  const serving = servings.find((s) => d.ways.some((w) => w.unit === s.unit)) ?? null;
  if (d.ways.length === 1 && eachOf(d.ways[0], serving)) plain++;
  const key = `${encode(d, serving)}\t${year.slice(2)}${off ? "-" : ""}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(id);
}
const about = { source: "NIH Dietary Supplement Label Database (DSLD), https://dsld.od.nih.gov/", licence: "CC0 1.0", dataDate: meta.dataDate, labels: seen, read, oneAmount: plain, note: "Read by a program from transcribed US labels. Never compared with a person's bottle." };
const text = [JSON.stringify(about), ...[...groups].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, ids]) => { let last = 0; return `${k}\t${ids.sort((a, b) => a - b).map((n) => { const d = n - last; last = n; return d.toString(36); }).join(" ")}`; })].join("\n") + "\n";
const packed = gzipSync(text, { level: 9 });
packed.fill(0, 4, 8);
writeFileSync(new URL("dsld-directions.tsv.gz", DATA), packed);
console.log(about, `${(text.length / 1e6).toFixed(2)} MB text, ${(packed.length / 1e6).toFixed(2)} MB gzip`);
