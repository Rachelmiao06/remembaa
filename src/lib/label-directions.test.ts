import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { countsOf, findFor, forLabel, mayFind, parseDirections, type AdviceItem, type Finding } from "./label-directions.ts";

const x = parseDirections(gunzipSync(readFileSync(new URL("../../public/data/dsld-directions.tsv.gz", import.meta.url))).toString("utf8"));
const item = (seen: Partial<NonNullable<AdviceItem["seen"]>> | null, name = "补剂"): AdviceItem =>
  ({ name, custom: true, ...(seen ? { seen: { named: name, ids: [], own: [], inside: [], brand: null, ...seen } } : {}) }) as unknown as AdviceItem;
const says = (f: Finding) => (f.is === "found" ? { counts: countsOf(f.advice), times: f.advice.choices[0].each?.times ?? null, when: f.advice.when } : f.is);

test("the five bottles of the first photo", () => {
  const at = (like: string) => says(findFor(x, "extra-1", item({ like, brand: "x" })));
  assert.deepEqual(at("multivitamin"), { counts: [1], times: 1, when: "any" });
  assert.deepEqual(at("omega"), { counts: [2], times: 1, when: "with" });
  assert.deepEqual(at("magnesium"), { counts: [3], times: 1, when: "with" });
  assert.deepEqual(at("biosil"), { counts: [1], times: 2, when: null });
  assert.deepEqual(findFor(x, "extra-1", item({}, "茶氨酸")), { is: "bottle", guess: "theanine" }, "no maker was read: first the bottle, then a number");
  assert.deepEqual(says(findFor(x, "extra-1", item({ like: "theanine", chosen: true }, "茶氨酸"))), { counts: [1], times: 1, when: "empty" });
});

test("where a label comes from is always said", () => {
  const f = findFor(x, "omega", { name: "鱼油" } as AdviceItem);
  assert.ok(f.is === "found" && f.advice.source.kind === "dsld" && f.advice.source.labelId === 321716 && f.advice.source.year === 2024);
  const m = findFor(x, "magnesium", { name: "甘氨酸镁" } as AdviceItem);
  assert.ok(m.is === "found" && m.advice.source.kind === "maker" && m.advice.source.url.startsWith("https://www.nordic.com/"));
});

test("another maker's bottle of the same kind gets no suggestion from the first photo's bottles", () => {
  assert.equal(findFor(x, "extra-1", item({ brand: "Sports Research" }, "茶氨酸")).is, "none");
  assert.equal(findFor(x, "extra-1", item(null, "鱼油")).is, "none");
});

test("formulas that disagree are asked about, never averaged or picked", () => {
  const labels = [...x.labels].filter(([, l]) => l.directions?.ways.length === 1);
  const one = labels.find(([, l]) => l.directions!.ways[0].day?.[0] === 1)![0], three = labels.find(([, l]) => l.directions!.ways[0].day?.[0] === 3)![0];
  assert.equal(findFor(x, "extra-1", item({ ids: [one, three], brand: "x" })).is, "bottle");
  assert.equal(findFor(x, "extra-1", item({ ids: [one], brand: "x", chosen: true })).is, "found");
  assert.equal(findFor(x, "extra-1", item({ ids: [], brand: "x", chosen: true })).is, "none", "none of them ends the question");
});

test("an unknown label, a broken record and nothing at all give nothing", () => {
  assert.equal(forLabel(x, 999999999, []).is, "none");
  assert.equal(findFor(x, "extra-1", { name: "x", custom: true, seen: {} } as unknown as AdviceItem).is, "none");
  assert.equal(mayFind("extra-1", item(null)), false);
  assert.equal(mayFind("omega", { name: "鱼油" } as AdviceItem), true);
});
