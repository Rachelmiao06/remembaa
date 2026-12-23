import assert from "node:assert/strict";
import { test } from "node:test";
import { joinAmount, readCount, splitAmount } from "./typed-amount.ts";

test("a count is a plain positive number, also a half and also from a Chinese keyboard", () => {
  assert.equal(readCount("2"), 2); assert.equal(readCount(" ２ "), 2); assert.equal(readCount("0.5"), 0.5); assert.equal(readCount("0，5"), 0.5); assert.equal(readCount("半"), 0.5); assert.equal(readCount("1/2"), 0.5);
  for (const bad of ["", "0", "-1", "两粒", "1e3", "101", "2 粒", "."]) assert.equal(readCount(bad), null, bad);
});

test("what the form wrote comes back into it; other words are left alone", () => {
  assert.deepEqual(splitAmount(joinAmount(2, "粒")), { count: "2", unit: "粒" });
  assert.deepEqual(splitAmount("每次 1 片"), { count: "1", unit: "片" });
  for (const other of ["", undefined, "每次 1 粒，每日 2 次", "看情况"]) assert.equal(splitAmount(other), null);
});
