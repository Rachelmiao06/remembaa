import assert from "node:assert/strict";
import { test } from "node:test";
import { readBack } from "./back-label.ts";

const page = (rows: [string, number?, number?][], score = 0.95) => rows.map(([text, x = 400, s], i) => ({ text, score: s ?? score, x, y: 100 + i * 40, w: 600, h: 28, turn: 0 }));

test("the directions are found between the other words of a back label", () => {
  const r = readBack(page([["Supplement Facts"], ["Serving Size 2 Soft Gels"], ["Omega-3 1280 mg"], ["SUGGESTED USE: Take two soft gels"], ["daily with food."], ["WARNING: Consult your physician"], ["Take 9 capsules"]]))!;
  assert.deepEqual([r.directions?.ways[0].day, r.directions?.when, r.serving], [[2, 2], "with", { n: 2, unit: "粒" }]);
  assert.doesNotMatch(r.words, /WARNING|1280/);
});

test("a facts panel alone gives no directions", () => {
  assert.equal(readBack(page([["Supplement Facts"], ["Serving Size 3 Capsules"], ["Servings Per Container 30"], ["Magnesium 250 mg"]])), null);
  assert.equal(readBack([]), null);
});

test("a number that was hardly legible is shown as words, never as an amount", () => {
  const r = readBack(page([["Suggested use:"], ["Take 3 capsules daily", 400, 0.55]]));
  assert.ok(r && r.directions === null && r.words.includes("capsules"));
});

test("a Chinese label", () => {
  const r = readBack(page([["成分：鱼油"], ["食用方法：每日1次，每次2粒"], ["注意事项：孕妇不宜"]]))!;
  assert.deepEqual([r.directions?.ways[0].each, r.directions?.ways[0].times], [[2, 2], [1, 1]]);
});
