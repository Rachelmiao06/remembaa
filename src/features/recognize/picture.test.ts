import { test } from "node:test";
import assert from "node:assert/strict";
import { pictureOf } from "./picture.ts";

test("a picture belongs to one label only; the sister packages stay empty", () => {
  assert.equal(pictureOf(307738), "theanine");
  for (const id of [288754, 288750, 321716, 295321, 334686, 0]) assert.equal(pictureOf(id), null);
});
