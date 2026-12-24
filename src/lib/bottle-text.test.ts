// Lines as the reader in the app really gave them, slips included, against the real index.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { parseIndex } from "./label-index.ts";
import { readBottle, shareOut } from "./bottle-text.ts";

const index = parseIndex(gunzipSync(readFileSync(new URL("../../public/data/dsld-index.tsv.gz", import.meta.url))).toString());
const read = (...lines: string[]) => readBottle(index, lines.map((text, i) => ({ text, score: 0.95, x: 100, y: i * 40, h: 30 })));
const names = (s: ReturnType<typeof read>) => (s.is === "found" ? s.candidates.flatMap((c) => c.packs.map((p) => `${p.brand} | ${p.name}`)) : []);

test("a brand in pieces, joined words and a letter O for a zero are still read", () => {
  const multi = names(read("NEW", "EST.1982", "CHAPTER", "ONEDAILY", "EVERYAWOMAN'S", "MULTIVITAMIN 40+", "MEYHYLATED FOLATE & B12"));
  assert.ok(multi.length > 0 && multi.every((n) => /^New Chapter \| /.test(n) && /Wom[ae]n's/.test(n) && /40\+/.test(n)), multi.join());
  const omega = names(read("NORDIC", "NATUIRALS'", "ULTIMATE", "omega", "1280 mg Omega-3s per 2 Soft Gels", "6O SOFT GELS"));
  assert.ok(omega.length > 0 && omega.every((n) => /^Nordic Naturals \| Ultimate Omega/.test(n)), omega.join());
});

test("numbers and codes are never mended into another one", () => {
  const s = read("NatureMade.", "B3", "5000 IU");
  assert.ok(names(s).every((n) => !/D3/.test(n)));
});

test("another salt is another product, and is said to be missing", () => {
  assert.deepEqual(read("NORDIC", "NATURALS", "MAGNESIUM", "glycinate", "9O CAPSULES"), { is: "no-product", brand: "Nordic Naturals" });
});

test("only another size in the data: her number is named", () => {
  const s = read("DONOTAGE.ORG", "366", "PURE", "QUERCETIN");
  assert.ok(s.is === "found" && s.missingCount === 366);
});

test("a claim in small print is not a product name", () => {
  assert.ok(names(read("GNC", "TRIPLE STRENGTH", "FISH OIL", "Mini", "Supports heart, brain, skin,", "eye & joint health", "120 MINI SOFTGELS")).every((n) => !/Joint/.test(n)));
});

test("a bottle that cannot be named still comes back, with its largest words", () => {
  assert.deepEqual(read("CURCUMA", "zz"), { is: "unread", words: "CURCUMA" });
  assert.deepEqual(read(), { is: "unread", words: "" });
});

test("each line belongs to the nearest bottle that was touched, and every touched bottle gets an answer", () => {
  const at = (x: number, y: number) => ({ x, y, w: 60 });
  const [a, b, c] = shareOut([at(90, 0), at(310, 20), at(300, 900)], [at(100, 0), at(300, 0), at(500, 0)]);
  assert.deepEqual([a.length, b.length, c.length], [1, 1, 0]);
  assert.equal(shareOut([at(0, 0), at(5000, 9)], [at(0, 0)], true)[0].length, 2);
});

test("one bottle touched among several: the words of the bottles beside it stay out", () => {
  const l = (text: string, x: number, w: number) => ({ text, x, w, y: 0 });
  const row = [l("Biosil", 90, 80), l("MAGNESIUM", 235, 95), l("NEW", 335, 40), l("MULTIVITAMIN", 360, 80), l("omega", 483, 80)];
  assert.deepEqual(shareOut(row, [{ x: 340, y: 10 }])[0].map((r) => r.text), ["NEW", "MULTIVITAMIN"]);
  assert.deepEqual(shareOut(row, [{ x: 90, y: 0 }, { x: 490, y: 0 }]).map((b) => b.map((r) => r.text)), [["Biosil"], ["omega"]]);
});
