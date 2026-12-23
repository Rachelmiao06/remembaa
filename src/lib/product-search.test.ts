// Runs on the real bundled index: what matters is what a person typing these words is offered.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { factsOf, findByBarcode, itemNameOf, kindOf, parseIndex, readQuery, searchLabels, type LabelProduct } from "./product-search.ts";

const text = gunzipSync(readFileSync(new URL("../../public/data/dsld-index.tsv.gz", import.meta.url))).toString();
const index = parseIndex(text);
const find = (q: string, n = 5) => searchLabels(index, q, n);
const names = (q: string, n = 5) => find(q, n).hits.map((h) => `${h.product.brand} / ${h.product.name}`);
const product = (name: string, own: string[], inside: string[] = []): LabelProduct => ({ brand: "B", name, own, inside, sizes: [], hay: "", brandHay: "" });

test("the whole US label database is in there, with its source and licence", () => {
  assert.equal(index.meta.labels, 214780);
  assert.equal(index.meta.licence, "CC0 1.0");
  assert.equal(index.products.reduce((n, p) => n + p.sizes.length, 0), index.meta.products);
});

test("a row holds no amounts, directions or warnings", () => {
  for (const line of text.split("\n").slice(1)) if (line && line[0] !== "#") assert.equal(line.split("\t").length, 7, line);
});

test("brand and product, in English or with the Chinese brand name", () => {
  assert.ok(names("New Chapter Every Woman's One Daily 40+").every((n) => n.startsWith("New Chapter / ") && n.includes("40+")));
  assert.deepEqual(names("jarrow theanine 200"), ["Jarrow Formulas / Theanine 200 mg"]);
  assert.deepEqual(names("柯克兰鱼油"), names("kirkland fish oil"));
  assert.ok(names("善存银片").every((n) => n.startsWith("Centrum / ")));
});

test("a count typed with the name picks the size", () => {
  for (const h of find("nordic naturals ultimate omega 90", 20).hits) assert.ok(h.product.sizes.some((s) => s.count === 90) || / 90 /.test(h.product.hay));
});

test("a form is not swapped for another form of the same mineral", () => {
  const found = find("甘氨酸镁", 200).hits;
  assert.ok(found.length > 50);
  for (const h of found) assert.match(h.product.name, /glycinate/i);
});

test("a brand that is not in the data gives nothing, never another brand's product", () => {
  assert.deepEqual(find("汤臣倍健钙片"), { hits: [], total: 0, how: "none", unread: "汤臣倍健" });
  assert.equal(find("By-Health calcium").total, 0);
  assert.equal(find("blackmores odourless fish oil").total, 0);
  assert.equal(find("Zorvanta Moonleaf Complex 900").total, 0);
});

test("a product the name does not announce is marked, not presented as a match", () => {
  const hits = find("nordic naturals magnesium").hits;
  assert.ok(hits.length > 0 && hits.every((h) => h.panelOnly));
});

test("text copied from a label finds the product whose whole name is in it", () => {
  const f = find("Nordic Naturals ULTIMATE OMEGA 1280 mg Omega-3 Lemon Flavor Dietary Supplement Heart brain health 60 soft gels purity guaranteed");
  assert.equal(f.how, "text");
  assert.equal(f.hits[0].product.name, "Ultimate Omega 1280 mg Lemon");
});

test("a barcode gives the labels that carried it, or nothing", () => {
  const found = findByBarcode(index, "768990017902");
  assert.ok(found.length > 0 && found.every((p) => p.brand === "Nordic Naturals" && p.sizes.every((s) => s.count === 60)));
  assert.deepEqual(findByBarcode(index, "0768990017902"), found);
  assert.deepEqual(findByBarcode(index, "6901234567892"), []);
  assert.deepEqual(findByBarcode(index, "768990017903"), []);
});

test("the Chinese kind says only what the name says", () => {
  assert.equal(kindOf(product("Fish Oil 1000 mg", ["fo"])), "鱼油");
  assert.equal(kindOf(product("Vegetarian DHA", ["om"])), "Omega-3"); // not fish
  assert.equal(kindOf(product("Calcium + Vitamin D", ["ca", "vd"])), "钙＋维生素D");
  assert.equal(kindOf(product("Caffeine & L-Theanine", ["th"])), null); // the caffeine must not vanish
  assert.equal(kindOf(product("On Your Game", [])), null);
  assert.equal(itemNameOf(product("On Your Game", [])), "B On Your Game");
});

test("facts name the newest label's year and only call it off market when every size is", () => {
  const p = find("kirkland fish oil 1000", 1).hits[0].product;
  assert.deepEqual(factsOf(p), { counts: "400 粒装", year: 2020, offMarket: true });
});

test("shape words never decide, unknown Chinese is reported", () => {
  assert.deepEqual(readQuery("鱼油软胶囊").kinds, ["fo"]);
  assert.equal(readQuery("鱼油软胶囊").unread, "");
  assert.equal(readQuery("瑞年蛋白粉").unread, "瑞年");
  assert.equal(find("").total, 0);
});
