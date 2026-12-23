// A supplement the person added can be checked against its bottle, and only then does its amount count anywhere.
import assert from "node:assert/strict";
import { test } from "node:test";
import { adoptExtras, routineItem } from "./day.ts";
import { hydrate } from "./store.ts";

const base = () => adoptExtras({ ...hydrate({}, "2026-12-23"), extras: ["护肝片"] });
const idOf = (s: ReturnType<typeof base>) => Object.keys(s.items).find((k) => s.items[k].name === "护肝片")!;

test("ticked but without an amount is still open", () => {
  const s = base(); const id = idOf(s);
  assert.equal(routineItem({ ...s, items: { ...s.items, [id]: { ...s.items[id], verified: true, amountText: " " } } }, id)!.verified, false);
  assert.equal(routineItem({ ...s, items: { ...s.items, [id]: { ...s.items[id], verified: true, amountText: "2 粒" } } }, id)!.verified, true);
});

test("taken off the list and added again: the amount is to be checked again", () => {
  const s = base(); const id = idOf(s);
  const checked = { ...s, items: { ...s.items, [id]: { ...s.items[id], verified: true, amountText: "2 粒" } }, intake: { "2026-12-22": { [`breakfast:${id}`]: { mark: "taken", at: "2026-12-22T08:30:00.000Z" } } } } as typeof s;
  const gone = adoptExtras({ ...checked, extras: [] });
  assert.equal(gone.items[id].included, false);
  const back = adoptExtras({ ...gone, extras: ["护肝片"] });
  assert.equal(back.items[id].included, true);
  assert.equal(back.items[id].verified, false);
});
