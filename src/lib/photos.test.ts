import { test } from "node:test";
import assert from "node:assert/strict";
import { frameAt, unused } from "./photos.ts";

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
