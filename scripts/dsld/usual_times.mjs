// What the labels of one ingredient usually say about when to take it: src/lib/usual-times.json. Run: node scripts/dsld/usual_times.mjs
// For a product that has no label in the file. One vote for each brand, so a brand with many sizes does not decide. An ingredient is
// written down only when at least 20 brands say something and 4 in 5 of them say the same. Everything else is left for the person to choose.
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { parseDirections } from "../../src/lib/label-directions.ts";
import { parseIndex } from "../../src/lib/label-index.ts";

const root = new URL("../../", import.meta.url);
const open = (f) => gunzipSync(readFileSync(new URL(`public/data/${f}`, root))).toString();
const index = parseIndex(open("dsld-index.tsv.gz")), { labels, dataDate } = parseDirections(open("dsld-directions.tsv.gz"));
const top = (list) => { const n = {}; for (const x of list) n[x] = (n[x] ?? 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1])[0]; };

const said = {};
for (const p of index.packs) {
  const when = p.own.length === 1 ? labels.get(p.dsldId)?.directions.when : null;
  if (when) ((said[p.own[0]] ??= {})[p.brandHay] ??= []).push(when);
}
const usual = {};
for (const [code, brands] of Object.entries(said).sort()) {
  const votes = Object.values(brands).map((w) => top(w)[0]);
  const [when, n] = top(votes);
  if (votes.length >= 20 && n / votes.length >= 0.8 && ["with", "empty", "bed"].includes(when)) usual[code] = { when, brands: votes.length, share: Math.round((n / votes.length) * 100) / 100 };
}
writeFileSync(new URL("src/lib/usual-times.json", root), `{\n  "note": "Written by scripts/dsld/usual_times.mjs from US labels (NIH DSLD, ${dataDate}). Habit of the labels, not evidence that a time is better.",\n  "usual": {\n${Object.entries(usual).map(([k, v]) => `    "${k}": ${JSON.stringify(v)}`).join(",\n")}\n  }\n}\n`);
console.log(Object.keys(usual).length, "ingredients");
