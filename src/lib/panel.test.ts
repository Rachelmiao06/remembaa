// Amounts copied from the back of the bottle: used where they were filled in, unknown everywhere else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { included, itemOf } from "./day.ts";
import { panelOf, withPanel } from "./label.ts";
import { ingredientTotals } from "./schedule.ts";
import { hydrate, type State } from "./store.ts";
import { byId } from "./supplements.ts";

const T = "2026-12-23";
const mg = (s: State) => ingredientTotals(included(s).map((x) => itemOf(s, x)), included(s)).find((t) => t.key === "magnesium")!;
const withRead = (panel: unknown): State => {
  const s = hydrate({ onboarded: true }, T);
  return { ...s, items: { ...s.items, multivitamin: { ...s.items.multivitamin, panel: panel as never } } };
};

test("a magnesium amount typed from the panel joins the total, which could not count it before", () => {
  const before = mg(withRead(undefined));
  assert.ok(before.unknownFrom.includes("multivitamin"));
  const after = mg(withRead({ serving: 1, amounts: { magnesium: 100 }, on: T }));
  assert.equal(after.unknownFrom.includes("multivitamin"), false);
  assert.equal(Math.round(after.known - before.known), 100);
});

test("what was left empty stays unknown, and with another serving the old amounts no longer count", () => {
  const x = withPanel(byId("multivitamin"), { serving: 1, amounts: { magnesium: 100 }, on: T });
  assert.equal(x.ingredients.find((i) => i.key === "magnesium")!.perServing.status, "confirmed");
  assert.equal(x.ingredients.find((i) => i.key === "folate")!.perServing.value, null);
  const fish = withPanel(byId("omega"), { serving: 1, amounts: { epa: 300 }, on: T });
  assert.equal(fish.ingredients.find((i) => i.key === "dha")!.perServing.value, null);
  assert.equal(withPanel(byId("omega"), { serving: 2, amounts: { epa: 300 }, on: T }).ingredients.find((i) => i.key === "dha")!.perServing.value, 450);
});

test("a damaged or empty reading counts as not read", () => {
  for (const v of [undefined, null, {}, { serving: 0, amounts: { epa: 1 }, on: T }, { serving: 1.5, amounts: { epa: 1 }, on: T }, { serving: 1, amounts: { epa: -5 }, on: T }, { serving: 1, amounts: {}, on: T }, { serving: 1, amounts: null, on: T }]) assert.equal(panelOf(v), null);
});
