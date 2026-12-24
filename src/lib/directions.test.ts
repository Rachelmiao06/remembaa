import assert from "node:assert/strict";
import { test } from "node:test";
import { decode, eachOf, encode, readDirections, readServing } from "./directions.ts";

const ways = (t: string) => readDirections(t)?.ways.map((w) => [w.each, w.times, w.day, w.unit]) ?? null;

test("each time, how often, a day and with food are read apart", () => {
  const d = readDirections("Suggested Use: Take 2 capsules twice daily with food.")!;
  assert.deepEqual([d.ways[0].each, d.ways[0].times, d.ways[0].day, d.when], [[2, 2], [2, 2], null, "with"]);
  const day = readDirections("Adults take three capsules daily, with food, or as directed by your qualified healthcare professional.")!;
  assert.deepEqual([day.ways[0].each, day.ways[0].day, day.when], [null, [3, 3], "with"], "a number for the day is not a number for each time");
  assert.equal(readDirections("Adults take 1 capsule once a day with water or juice on an empty stomach.")!.when, "empty");
  assert.equal(readDirections("One table daily. Can be taken anytime; even on an empty stomach.")!.when, "any");
});

test("a serving and a strength are never a direction", () => {
  assert.equal(readDirections("Serving Size 3 Capsules. Servings Per Container 30."), null);
  assert.equal(readDirections("Magnesium 250 mg per serving"), null);
  assert.deepEqual(ways("Take 1 capsule (500 mg) daily."), [[[1, 1], [1, 1], null, "粒"]], "one a day is one, once");
  assert.deepEqual(readServing("3 Capsule(s)")[0], { n: 3, unit: "粒" });
});

test("what a label leaves open stays open, and what cannot be read is nothing", () => {
  assert.deepEqual(ways("Take 1-2 capsules daily."), [[null, null, [1, 2], "粒"]]);
  for (const t of ["", "Take as directed by your physician.", "Use as needed.", "Store in a cool, dry place."]) assert.equal(readDirections(t), null, t);
});

test("a number for the day becomes one time only when it is exactly one serving", () => {
  const w = readDirections("Take 2 softgels daily with food.")!.ways[0];
  assert.deepEqual(eachOf(w, { n: 2, unit: "粒" }), { n: 2, times: 1, fromDay: true });
  assert.equal(eachOf(w, { n: 1, unit: "粒" }), null);
  assert.equal(eachOf(w, null), null);
});

test("Chinese labels", () => {
  const d = readDirections("服用方法：每日2次，每次1粒，随餐服用。")!;
  assert.deepEqual([d.ways[0].each, d.ways[0].times, d.when], [[1, 1], [2, 2], "with"]);
});

test("the short code in the file gives back the same directions", () => {
  for (const code of ["2c/|2c*2;w;2c", "1c*2;;1c", "3c/;w;3c"]) { const { directions, serving } = decode(code); assert.equal(encode(directions, serving), code); }
});
