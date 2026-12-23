// Runs on the real bundled index: what matters is what a person typing these words is offered.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { factsOf, findByBarcode, itemNameOf, kindOf, parseIndex, readQuery, searchLabels, titleOf, type Candidate, type Pack } from "./product-search.ts";
import { flat } from "./label-index.ts";
import TERMS from "./product-terms.json" with { type: "json" };

const text = gunzipSync(readFileSync(new URL("../../public/data/dsld-index.tsv.gz", import.meta.url))).toString();
const index = parseIndex(text);
const found = (q: string, n = 5): Candidate[] => { const f = searchLabels(index, q, n); return f.is === "found" ? f.candidates : []; };
const packs = (q: string, n = 5): Pack[] => found(q, n).flatMap((c) => c.packs);
const names = (q: string, n = 5) => packs(q, n).map((p) => `${p.brand} / ${p.name}`);
const named = (name: string, own: string[], inside: string[] = []) => ({ brand: "B", name, own, inside });

test("the whole US label database is in there, with its source, licence and dates", () => {
  assert.equal(index.meta.labels, 214780);
  assert.equal(index.meta.licence, "CC0 1.0");
  assert.match(index.meta.retrievedOn, /^\d{4}-\d\d-\d\d$/);
  assert.ok(index.meta.retrievedOn >= index.meta.dataDate);
  assert.equal(index.packs.length, index.meta.products);
});

test("a row holds no amounts, directions or warnings", () => {
  for (const line of text.split("\n").slice(1)) if (line && line[0] !== "#") assert.equal(line.split("\t").length, 7, line);
});

test("one spelling for D-3, 1,000 mg, I.U., Co Q-10 and 40 +, and different things stay different", () => {
  assert.equal(flat("Vitamin D-3 1,000 I.U."), "vitamin d3 1000iu");
  assert.equal(flat("Co Q-10 100mg"), "coq10 100mg");
  assert.equal(flat("Every Woman’s One Daily 40 +"), "every womans one daily 40plus");
  assert.equal(flat("OMEGA2X Omega-3 6 9"), "omega 2x omega3 6 9");
  assert.notEqual(flat("K-1"), flat("K-2"));
});

test("brand and product, in English or with the Chinese brand name", () => {
  assert.ok(names("New Chapter Every Woman's One Daily 40+").length > 0);
  assert.ok(names("New Chapter Every Woman's One Daily 40+").every((n) => n.startsWith("New Chapter / ") && n.includes("40+")));
  assert.deepEqual(names("jarrow theanine 200"), ["Jarrow Formulas / Theanine 200 mg"]);
  assert.deepEqual(names("杰诺茶氨酸200"), names("jarrow theanine 200"));
  assert.deepEqual(names("柯克兰鱼油"), names("kirkland fish oil"));
  assert.ok(names("善存银片").length > 0 && names("善存银片").every((n) => /centrum/i.test(n)));
});

test("every Chinese brand name leads to a brand that is in the data, and says whether its source was read", () => {
  for (const b of TERMS.brands) {
    assert.ok(index.packs.some((p) => p.brandHay.includes(` ${flat(b.match)} `)), b.zh);
    assert.equal(b.read, "source" in b, b.zh);
  }
  for (const b of TERMS.absent) for (const n of b.names) assert.ok(!index.packs.some((p) => p.brandHay === ` ${n} `), n);
});

/* ---------- Variants ---------- */

test("packages of one product are one offer with a choice, never folded together or chosen", () => {
  const [first, ...rest] = found("nordic naturals ultimate omega 2x");
  assert.ok(rest.every((c) => !c.packs.some((p) => p.name === "Ultimate Omega 2X Lemon")));
  const counts = first.packs.map((p) => p.count);
  for (const n of [60, 90, 120, 180]) assert.ok(counts.includes(n), String(n));
});

test("what sets a package apart is said: count, 2X, flavour", () => {
  const all = found("nordic naturals ultimate omega", 20).find((c) => c.packs.some((p) => p.name === "Ultimate Omega Lemon"))!.packs;
  const plainOne = all.find((p) => p.name === "Ultimate Omega Lemon" && p.count === 60)!;
  const twice = all.find((p) => p.name === "Ultimate Omega 2X Lemon" && p.count === 60)!;
  assert.ok(factsOf(plainOne, all).includes("名字里没有「2X」"));
  assert.ok(factsOf(twice, all).includes("名字里写着「2X」"));
  assert.equal(factsOf(twice, all)[0], "60 粒");
});

test("40+ and 55+ never stand in for each other", () => {
  assert.ok(names("new chapter 55+", 50).length > 0);
  assert.ok(names("new chapter 55+", 50).every((n) => n.includes("55+")));
});

test("a count typed with the name picks the size, a strength is not a count", () => {
  assert.ok(packs("nordic naturals ultimate omega 90", 20).every((p) => p.count === 90));
  assert.ok(packs("挪威小鱼 ultimate omega 60粒", 20).every((p) => p.count === 60));
  assert.ok(packs("solgar vitamin c 1000", 20).every((p) => /1000/.test(p.name)));
});

test("a number beside an ingredient is not lent to another one", () => {
  assert.ok(packs("puritan's pride vitamin d3 1000", 30).every((p) => !p.own.includes("ca")));
});

test("a form is not swapped for another form of the same mineral", () => {
  const all = packs("甘氨酸镁", 200);
  assert.ok(all.length > 50);
  for (const p of all) assert.match(p.name, /glycinate/i);
});

/* ---------- Not found, and slips ---------- */

test("a brand that is not in the data is named as missing, never replaced", () => {
  for (const q of ["汤臣倍健钙片", "By-Health calcium"]) assert.deepEqual(searchLabels(index, q), { is: "no-brand", brand: "汤臣倍健" });
  assert.deepEqual(searchLabels(index, "瑞年蛋白粉"), { is: "no-brand", brand: "瑞年" });
  assert.deepEqual(searchLabels(index, "金达威 鱼油"), { is: "no-brand", brand: "金达威" }); // owns Doctor's Best, is not it
  assert.deepEqual(searchLabels(index, "Zorvanta Moonleaf Complex 900"), { is: "nothing", without: null });
});

test("a brand without this product says so instead of offering a neighbour that merely contains it", () => {
  assert.deepEqual(searchLabels(index, "nordic naturals magnesium glycinate"), { is: "no-product", brand: "Nordic Naturals", without: null });
  assert.deepEqual(searchLabels(index, "blackmores odourless fish oil"), { is: "no-product", brand: "Blackmores", without: { word: "odourless", query: "blackmores fish oil" } });
});

test("a slip of the finger is asked about, never corrected in silence", () => {
  assert.deepEqual(searchLabels(index, "jarow theanine 200"), { is: "suggest", query: "jarrow theanine 200" });
  assert.deepEqual(searchLabels(index, "natures bounty magnesuim"), { is: "suggest", query: "natures bounty magnesium" });
  assert.deepEqual(searchLabels(index, "汤臣倍建 钙"), { is: "suggest", query: "汤臣倍健 钙" });
  assert.deepEqual(searchLabels(index, "澳加宝鱼油"), { is: "suggest", query: "澳佳宝鱼油" });
});

test("D3 and B3, K2 and K1, 200 and 2000 are different things, not slips", () => {
  assert.ok(packs("now b3", 50).every((p) => p.own.includes("b3")));
  assert.ok(packs("now d3", 50).every((p) => p.own.includes("vd")));
  assert.ok(packs("维生素K1", 50).every((p) => / (k1|phytonadione) /.test(p.hay)));
  assert.ok(packs("维生素K2", 50).every((p) => / (k2|mk7|mk 7) /.test(p.hay)));
  assert.equal(searchLabels(index, "solgar vitamin k1").is, "no-product");
  const f = searchLabels(index, "jarrow formulas theanine 2000");
  assert.ok(f.is === "no-product" && f.without?.word === "2000");
});

/* ---------- Barcodes ---------- */

test("a barcode gives the label records that carried it, or nothing", () => {
  const got = findByBarcode(index, "768990017902");
  assert.ok(got.length > 0 && got.every((c) => c.packs.every((p) => p.brand === "Nordic Naturals" && p.count === 60)));
  assert.deepEqual(findByBarcode(index, "0768990017902"), got);
  assert.deepEqual(findByBarcode(index, "6901234567892"), []);
  assert.deepEqual(findByBarcode(index, "768990017903"), []);
});

test("two editions with their own barcode are not one: each number gives its own label", () => {
  const ids = (d: string) => findByBarcode(index, d).flatMap((c) => c.packs.map((p) => p.dsldId));
  assert.ok(ids("768990017971").includes(288754)); // fish gelatin
  assert.ok(!ids("768990017902").includes(288754));
});

test("a barcode two products share gives both", () => {
  assert.equal(findByBarcode(index, "894047001393").length, 2);
});

/* ---------- Words ---------- */

test("the Chinese kind says only what the name says", () => {
  assert.equal(kindOf(named("Fish Oil 1000 mg", ["fo"])), "鱼油");
  assert.equal(kindOf(named("Vegetarian DHA", ["om"])), "Omega-3"); // not fish
  assert.equal(kindOf(named("Calcium + Vitamin D", ["ca", "vd"])), "钙＋维生素D");
  assert.equal(kindOf(named("Caffeine & L-Theanine", ["th"])), null); // the caffeine must not vanish
  assert.equal(kindOf(named("On Your Game", [])), null);
  assert.equal(itemNameOf(named("On Your Game", [])), "B On Your Game");
  assert.equal(titleOf({ ...named("Digestive Health Extra Strength", []), brand: "Culturelle Digestive Health" }), "Culturelle Digestive Health Extra Strength");
});

test("shape words never decide, unknown Chinese is reported", () => {
  assert.deepEqual(readQuery("鱼油软胶囊").kinds, ["fo"]);
  assert.equal(readQuery("鱼油软胶囊").unread, "");
  assert.equal(readQuery("瑞年蛋白粉").unread, "瑞年");
  assert.equal(searchLabels(index, "").is, "nothing");
});

test("slips in short words, in several words, and missing spaces are offered as a question", () => {
  const asks = (q: string) => { const f = searchLabels(index, q); return f.is === "suggest" ? f.query : f.is; };
  assert.equal(asks("fsh oil"), "fish oil");
  assert.equal(asks("zink"), "zinc");
  assert.equal(asks("vitmin c"), "vitamin c");
  assert.equal(asks("noridc naturals ultmate omgea"), "nordic naturals ultimate omega");
  assert.equal(asks("naturemade fish oil"), "nature made fish oil");
  assert.equal(asks("渔油"), "鱼油");
  assert.equal(asks("甘胺酸镁"), "甘氨酸镁");
});

test("a number or a code is never changed, only left out when she says so", () => {
  for (const q of ["vitamin b4", "辅酶q01", "theanine 20000", "fsh oil 1001"]) {
    const f = searchLabels(index, q);
    const said = f.is === "suggest" ? f.query : null;
    for (const n of q.match(/[a-z]?\d+/g)!) assert.ok(said === null || said.includes(n), `${q} -> ${said}`);
    assert.ok(f.is !== "found" || f.candidates.length > 0);
  }
  const f = searchLabels(index, "biosil 90");
  assert.ok(f.is === "no-product" && f.without?.word === "90");
});

test("only other sizes in the data: they are shown together with the size that is missing", () => {
  const f = searchLabels(index, "biosil 90粒");
  assert.ok(f.is === "found" && f.missingCount === 90 && f.candidates.every((c) => c.packs.every((p) => p.count !== 90)));
  const there = searchLabels(index, "theanine 200 60粒");
  assert.ok(there.is === "found" && there.missingCount === null);
});
