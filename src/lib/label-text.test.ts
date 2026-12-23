// Text as a reader gives it, line by line, against the real index. The full set of pictures is in scripts/recognition-benchmark/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { parseIndex } from "./label-index.ts";
import { isLabelText, readLabelText, type Section } from "./label-text.ts";

const index = parseIndex(gunzipSync(readFileSync(new URL("../../public/data/dsld-index.tsv.gz", import.meta.url))).toString());
const read = (...lines: string[]) => readLabelText(index, lines.join("\n"));
const names = (s: Section) => (s.is === "found" ? s.candidates.flatMap((c) => c.packs.map((p) => p.name)) : []);
const OMEGA = ["NORDIC", "NATURALS", "ULTIMATE", "omega®", "IN FISH GELATIN SOFT GELS", "for heart, brain and", "immune health", "1280 mg Omega-3s per 2 Soft Gels", "60 SOFT GELS", "FISH OIL SUPPLEMENT"];
const MULTI = ["NEW", "CHAPTER", "ONE DAILY", "EVERY WOMAN'S", "MULTIVITAMIN 40+", "TABLET"];
const MAGNESIUM = ["NORDIC", "NATURALS®", "MAGNESIUM", "glycinate", "250 mg Magnesium per 3 Capsules", "90 CAPSULES"];

test("one front: the product and size it says, not the 2X, not plain Omega-3 from the small print", () => {
  const [s, ...more] = read(...OMEGA);
  assert.equal(more.length, 0);
  assert.ok(s.is === "found" && s.candidates.length === 1 && s.candidates[0].packs.every((p) => p.count === 60));
  assert.ok(names(s).every((n) => /^Ultimate Omega/.test(n) && !/2X|D3|CoQ10/.test(n)));
});

test("40+ on the bottle never gives a label without it", () => {
  const [s] = read(...MULTI);
  assert.ok(names(s).length > 0 && names(s).every((n) => n.includes("40+")));
});

test("another salt of the mineral is another product", () => {
  assert.deepEqual(read(...MAGNESIUM), [{ is: "no-product", brand: "Nordic Naturals" }]);
  assert.deepEqual(read("NATURE'S BOUNTY", "High Absorption", "Magnesium", "Glycinate", "240 mg Per Serving", "180 Capsules"), [{ is: "no-product", brand: "Nature's Bounty" }]);
});

test("a size the data does not have is said", () => {
  const [s] = read("Biosil", "Advanced", "Collagen Generator®+", "90", "ORIGINAL CAPSULES", "Dietary Supplement");
  assert.ok(s.is === "found" && s.missingCount === 90);
});

test("several bottles: each brand is read by itself, and one that is not there is not dropped", () => {
  const got = read(...MULTI, ...OMEGA, ...MAGNESIUM);
  assert.deepEqual(got.map((s) => `${s.is} ${s.brand}`), ["found New Chapter", "found Nordic Naturals", "no-product Nordic Naturals"]);
  assert.ok(got.every((s) => s.is !== "found" || s.missingCount === null)); // a count may belong to the bottle next to it
});

test("labels of other countries are not matched with US ones", () => {
  assert.equal(read("Nature Made", "Super Fish Oil", "スーパーフィッシュオイル", "EPA 162mg")[0].is, "other-edition");
  assert.equal(read("MUSCLETECH", "NITRO", "TECH", "乳清蛋白粉", "蛋白质含量")[0].is, "other-edition");
  assert.deepEqual(read("汤臣倍健", "Women's", "Multi-vitamin & Mineral", "多维女士"), [{ is: "no-brand", brand: "汤臣倍健" }]);
});

test("claims and unknown brands give nothing", () => {
  assert.deepEqual(read("Centrum", "FRUITY CHEWABLES", "ENERGY", "RELEASE", "IMMUNITY", "SUPPORT", "MULTIVITAMIN FOOD SUPPLEMENT for adults")[0].is, "no-product");
  assert.deepEqual(read("Ginkgo", "Biloba", "60 mg", "120 Veg Capsules"), []);
});

test("typed words are not taken for a label", () => {
  assert.equal(isLabelText("new chapter every woman's one daily 40+ 96"), false);
  assert.equal(isLabelText(OMEGA.join("\n")), true);
});
