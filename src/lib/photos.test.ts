import { test } from "node:test";
import assert from "node:assert/strict";
import { around, frameAt, isLeftOver, standingIn, unused } from "./photos.ts";

test("the frame keeps a bottle's shape and never leaves the photo", () => {
  for (const at of [{ x: 0, y: 0 }, { x: 4000, y: 3000 }, { x: 2000, y: 1500 }]) for (const high of [100, 1000, 99999]) {
    const f = frameAt({ width: 4000, height: 3000 }, at, high);
    assert.ok(f.x >= 0 && f.y >= 0 && f.x + f.w <= 4000.001 && f.y + f.h <= 3000.001);
    assert.ok(Math.abs(f.w / f.h - 52 / 72) < 1e-6);
  }
});

test("only pictures that nothing points at, and none of today's, are let go", () => {
  const photos = [{ id: "a", on: "2026-12-01" }, { id: "b", on: "2026-12-01" }, { id: "c", on: "2026-12-23" }];
  assert.deepEqual(unused(photos, new Set(["a"]), "2026-12-23"), ["b"]);
});

test("a rectangle is cut later until this cutter has finished with it, a few times a day; a cutout never again", () => {
  const T = "2026-12-24", jpeg = { type: "image/jpeg" };
  assert.ok(isLeftOver(jpeg, 2, T), "never begun");
  assert.ok(isLeftOver({ ...jpeg, tried: true }, 2, T), "given up by the first cutter: a failure is not for good");
  assert.ok(!isLeftOver({ ...jpeg, tried: 2 }, 2, T));
  assert.ok(isLeftOver({ ...jpeg, tried: 2 }, 3, T));
  assert.ok(!isLeftOver({ ...jpeg, tries: { on: T, n: 3 } }, 2, T), "three times broken off today is enough");
  assert.ok(isLeftOver({ ...jpeg, tries: { on: "2026-12-23", n: 3 } }, 2, T), "a new day, a new try");
  for (const type of ["image/webp", "image/png"]) assert.ok(!isLeftOver({ type }, 9, T));
});

test("the original is wider than the picture, stays inside the photo, and knows where the bottle stands in it", () => {
  const photo = { width: 1000, height: 1000 }, f = { x: 50, y: 400, w: 200, h: 300 }, o = around(photo, f);
  assert.deepEqual(o, { x: 0, y: 310, w: 310, h: 480 });
  const at = standingIn({ frame: f, words: [{ x: 150, y: 550 }], others: [] }, o, 2);
  assert.deepEqual(at, { frame: { x: 100, y: 180, w: 400, h: 600 }, words: [{ x: 300, y: 480 }], others: [] });
});
