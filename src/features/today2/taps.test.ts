import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { forgetUntick, mayUntick, resetTaps, tickTime } from "./taps.ts";

const D = "2026-12-23";
const AT = "2026-12-23T08:32:00.000Z";

beforeEach(resetTaps);

test("a second tap within 600 ms of a tick does not take it off", () => {
  tickTime(D, "a", 1000);
  assert.equal(mayUntick(D, "a", AT, 1500), false);
  assert.equal(mayUntick(D, "a", AT, 1600), true);
});

test("the double-tap guard is for the same date and slot only", () => {
  tickTime(D, "a", 1000);
  assert.equal(mayUntick(D, "b", AT, 1100), true);
  tickTime(D, "a", 2000);
  assert.equal(mayUntick("2026-12-22", "a", AT, 2100), true);
});

test("a tick soon after an untick gets the earlier time back", () => {
  assert.equal(mayUntick(D, "a", AT, 10_000), true);
  assert.equal(tickTime(D, "a", 60_000), AT);
});

test("the earlier time comes back once, and not after two minutes", () => {
  mayUntick(D, "a", AT, 10_000);
  assert.equal(tickTime(D, "a", 20_000), AT);
  assert.equal(tickTime(D, "a", 30_000), undefined);
  mayUntick(D, "a", AT, 40_000);
  assert.equal(tickTime(D, "a", 40_000 + 120_000), undefined);
});

test("nothing is restored on another date, another slot, or after another kind of record", () => {
  mayUntick(D, "a", AT, 10_000);
  assert.equal(tickTime("2026-12-24", "a", 11_000), undefined);
  mayUntick(D, "a", AT, 10_000);
  assert.equal(tickTime(D, "b", 11_000), undefined);
  mayUntick(D, "a", AT, 10_000);
  forgetUntick();
  assert.equal(tickTime(D, "a", 11_000), undefined);
});
