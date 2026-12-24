// Which bottles are on a photo, from the lines the reader found on one real photo: five supplements in front of a few water bottles.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readBottle } from "./bottle-text.ts";
import lines from "./find-bottles.examples.json" with { type: "json" };
import { groupLines, looksLikeSupplement, nameOf, type PlacedLine } from "./find-bottles.ts";
import { parseIndex } from "./label-index.ts";
import { completeWords, lineName } from "./product-search.ts";

const index = parseIndex(gunzipSync(readFileSync(new URL("../../public/data/dsld-index.tsv.gz", import.meta.url))).toString());
const PHOTO = (lines as [string, number, number, number, number, number, number][]).map(([text, score, x, y, w, h, turn]): PlacedLine => ({ text, score, x, y, w, h, turn }));
const seen = (photo: PlacedLine[]) => groupLines(photo).flatMap((g) => { const r = readBottle(index, g.lines); return looksLikeSupplement(r, g.lines) ? [nameOf(index, r, g.lines)] : []; });

test("the real photo: all five bottles, each with a Chinese name, and no water bottle", () => {
  const found = seen(PHOTO);
  assert.deepEqual(found.map((f) => f.name).sort(), ["BioSil 胶原", "复合维生素", "甘氨酸镁", "茶氨酸", "鱼油"].sort());
  for (const f of found) assert.ok(!f.seen.unnamed);
  const oil = found.find((f) => f.name === "鱼油")!;
  assert.match(oil.seen.brand ?? "", /Nordic Naturals/i);
  assert.ok(oil.seen.ids.length > 1, "several packages fit, and which one is hers stays open");
});

test("nothing on the photo, or only a water bottle: nothing is found and nothing is made up", () => {
  assert.deepEqual(seen([]), []);
  assert.deepEqual(seen(PHOTO.filter((l) => /AQUAFINA|water/i.test(l.text))), []);
});

test("a supplement whose name cannot be read is found without a name", () => {
  const at = (text: string, y: number, h: number): PlacedLine => ({ text, score: 0.95, x: 300, y, w: 260, h, turn: 0 });
  const [one, ...more] = seen([at("ZORBLAX", 200, 60), at("dietary supplement", 270, 24)]);
  assert.equal(more.length, 0);
  assert.equal(one.name, null);
  assert.match(one.words, /ZORBLAX/);
  assert.deepEqual([one.seen.brand, one.seen.like], [null, undefined]);
});

test("two words read as one, one letter wrong: the same bottle still has its name", () => {
  const joined = PHOTO.map((l) => ({ ...l, text: l.text.replace("Collaged Generator", "CollagedGenerator\"") }));
  assert.ok(joined.some((l) => l.text.startsWith("CollagedGenerator")));
  assert.ok(seen(joined).some((f) => f.name === "BioSil 胶原"));
});

/* What the reader gave for two bottles of a second real photo, which had no name before. */
const line = (text: string, y: number, h: number): PlacedLine => ({ text, score: 0.9, x: 300, y, w: 260, h, turn: 0 });

test("a label cut off where the bottle bends still names its ingredient", () => {
  const [one] = seen([line("MAGNES", 200, 50), line("glycina", 255, 44)]);
  assert.equal(one.name, "甘氨酸镁");
});

test("a product line that says only its own name keeps that name, with the one thing all its records hold", () => {
  const [one] = seen([line("BioAstin", 200, 60), line("Eye & Brain Healtht", 120, 30), line("dietary supplement", 270, 24)]);
  assert.equal(one.name, "BioAstin 虾青素");
});

test("no guess from a part that fits several ingredients, from a whole other word, or from a word that many products share", () => {
  assert.equal(completeWords("biotic"), "biotic", "probiotic or prebiotic");
  for (const w of ["manganese", "glycine", "protect", "natural", "Vitami", "Collar", "Chrome"]) assert.equal(completeWords(w), w);
  for (const w of ["Advanced", "Women", "Healthy", "Nature", "Support", "Complete", "Balance", "Immune", "Energy", "Strength", "Research"]) assert.equal(lineName(index, w), null, w);
});
