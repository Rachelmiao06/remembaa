import test from "node:test";
import assert from "node:assert/strict";
import { INTERACTIONS, interactionOf, notChecked } from "./interactions.ts";
import { SOURCES } from "./data.ts";

test("what is not on file is not checked, never none found", () => {
  assert.equal(interactionOf("magnesium", "theanine"), "not-checked");
  assert.equal(interactionOf("warfarin", "vitamin-k"), "documented");
  assert.deepEqual(notChecked(["magnesium", "theanine", "magnesium"]), [["magnesium", "theanine"]]);
  assert.ok(!INTERACTIONS.some((i) => i.evidence === "none-found"), "nobody searched anywhere for that");
});

test("every record rests on a page that was opened", () => {
  for (const i of INTERACTIONS) {
    assert.ok(i.sourceIds.length > 0 && i.professionalReview === null);
    for (const id of i.sourceIds) assert.ok(["full", "part"].includes(SOURCES.find((s) => s.id === id)!.read), `${i.id}: ${id}`);
  }
});
