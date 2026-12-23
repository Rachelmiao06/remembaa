// The label a supplement was added from: kept, still there after reopening, never confirmed by itself,
// honest about ambiguity, and untouched by newer label data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { dayOf, included, routineItems, slotsOf, slotsOn } from "./day.ts";
import { dateKey, shiftDate } from "./intake.ts";
import { labelOf, pickedFrom, type KeptFacts, type SavedLabel } from "./label.ts";
import { findByBarcode, parseIndex, searchLabels, type LabelProduct } from "./product-search.ts";
import { SUPPLEMENTS } from "./supplements.ts";
import type { State } from "./store.ts";

const KEY = "pill-reminder-prototype-v1";
const T = dateKey(new Date());
type Store = typeof import("./store.ts");
class Disk {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
}
let copies = 0;
/** A page opened on this storage. The same storage again is the app closed and reopened. */
async function open(disk = new Disk()) {
  (globalThis as { window?: unknown }).window = { localStorage: disk };
  const store = (await import(`./store.ts?label=${++copies}`)) as Store;
  return { store, disk, saved: () => JSON.parse(disk.data.get(KEY) as string) as State };
}
const start = async () => { const o = await open(); o.store.update({ onboarded: true, routineSince: shiftDate(T, -5) }); return o; };

const index = parseIndex(gunzipSync(readFileSync(new URL("../../public/data/dsld-index.tsv.gz", import.meta.url))).toString());
const one = index.products.find((p) => p.sizes.length === 1 && p.sizes[0].count !== null && p.own.length > 0)!;
const several = index.products.find((p) => p.sizes.length > 2 && new Set(p.sizes.map((s) => s.count)).size > 2)!;
const pick = (p: LabelProduct, how: Parameters<typeof pickedFrom>[2] = { by: "name" }) => pickedFrom(p, index.meta, how, T);

test("persistence: source, label id, version, dates and facts are saved, and are there after reopening", async () => {
  const a = await start();
  const picked = pick(one);
  const { id } = a.store.addCustom("我的那瓶", picked) as { id: string };
  const b = await open(a.disk);
  b.store.updateProfile({ tipsOn: false });
  const item = b.saved().items[id];
  assert.deepEqual([item.identified, item.label, item.bottle], [picked.identified, picked.label, picked.bottle]);
  assert.match(item.label!.database, /DSLD/);
  assert.equal(item.label!.labelId, one.sizes[0].dsldId);
  assert.equal(item.label!.version.dataDate, index.meta.dataDate);
  assert.equal(item.label!.version.entered, one.sizes[0].year);
  assert.match(String(item.label!.version.dataHash), /^[0-9a-f]{64}$/);
  assert.deepEqual(item.label!.facts, { brand: one.brand, name: one.name, count: one.sizes[0].count, unit: one.sizes[0].unit, own: one.own, inside: one.inside });
});

test("persistence: the record survives a new name, a time, a pause and an own note", async () => {
  const o = await start();
  const picked = pick(one);
  const { id } = o.store.addCustom("我的那瓶", picked) as { id: string };
  o.store.renameItem(id, "早上那瓶");
  o.store.placeItem(id, "morning", T);
  o.store.updateItem(id, { amountText: "每次 1 粒" });
  o.store.updateProfile({ lifecycle: { [id]: "paused" } });
  assert.deepEqual(o.saved().items[id].label, picked.label);
  assert.equal(o.saved().items[id].name, "早上那瓶");
});

test("choosing a result or reading a barcode confirms no formula and no amount", async () => {
  const coded = index.products.find((p) => p.sizes.some((s) => s.codes))!;
  const code = parseInt(coded.sizes.find((s) => s.codes)!.codes.split(",")[0], 36).toString().padStart(12, "0");
  const hits = findByBarcode(index, code);
  assert.ok(hits.length > 0);
  for (const picked of [pick(one), pick(hits[0], { by: "barcode", barcode: code })]) {
    const o = await start();
    const { id } = o.store.addCustom("一瓶", picked) as { id: string };
    const it = o.saved().items[id];
    assert.deepEqual([it.verified, it.amount, it.food, it.amountText, it.moment], [false, 0, "any", "", null]);
    assert.equal(routineItems(o.saved()).find((x) => x.id === id)!.known, false);
    assert.ok(!dayOf(o.saved()).some((m) => m.entries.some((e) => e.id === id)), "no time is chosen for it either");
    assert.ok(it.bottle!.same.every((x) => ["brand", "name", "count"].includes(x)));
    assert.doesNotMatch(JSON.stringify(it.label), /amount|serving|dose/i);
  }
});

test("the four statements are independent: checking the amount changes no label, and the label no amount", async () => {
  const o = await start();
  const picked = pick(one);
  const { id } = o.store.addCustom("一瓶", { ...picked, bottle: null }) as { id: string };
  assert.equal(o.saved().items[id].bottle, undefined);
  o.store.updateItem(id, { verified: true });
  assert.deepEqual([o.saved().items[id].label, o.saved().items[id].bottle], [picked.label, undefined]);
});

test("ambiguous: several sizes, or several products under one barcode, are kept as still open", () => {
  const p = pick(several);
  assert.deepEqual(new Set([p.label.labelId, ...p.label.others]), new Set(several.sizes.map((s) => s.dsldId)));
  assert.ok(!p.bottle!.same.includes("count"), "several counts were shown, so none was confirmed");
  assert.deepEqual(pick(one).label.others, []);
  assert.deepEqual(pick(one, { by: "barcode", barcode: "1", alsoFits: [1, 2, one.sizes[0].dsldId] }).label.others, [1, 2]);
});

test("no confident match: adding by hand keeps no label, stays unverified, and never borrows one", async () => {
  assert.deepEqual(searchLabels(index, "汤臣倍健 钙片").hits, []);
  const o = await start();
  const { id } = o.store.addCustom("汤臣倍健 钙片") as { id: string };
  const it = o.saved().items[id];
  assert.deepEqual([labelOf(it), it.identified, it.bottle, it.verified, it.amount], [null, undefined, undefined, false, 0]);
});

test("changed label: newer data, or a changed index in memory, leaves the saved facts alone", async () => {
  const mine = structuredClone(one);
  const o = await start();
  const { id } = o.store.addCustom("一瓶", pick(mine)) as { id: string };
  const before = JSON.stringify(o.saved().items[id]);
  mine.name = "New Formula"; mine.own.push("zz"); mine.sizes[0].count = 999;
  mine.sizes.push({ ...mine.sizes[0], dsldId: 999999, year: 2030 });
  const again = await open(o.disk);
  again.store.updateProfile({ tipsOn: false });
  assert.equal(JSON.stringify(again.saved().items[id]), before);
});

test("changed label: added again from a new version it is a new item, and old days keep the old label", async () => {
  const o = await start();
  const old = pick(one);
  const { id } = o.store.addCustom("一瓶", old) as { id: string };
  o.store.placeItem(id, "morning", T);
  o.store.mark(shiftDate(T, -1), `morning:${id}`, "taken", T);
  o.store.removeCustom(id);
  /* The same label again: the same item. */
  assert.equal(o.store.addCustom("一瓶", { ...old, label: { ...old.label, retrievedOn: "2027-01-01" } }).id, id);
  assert.equal(o.saved().items[id].label!.retrievedOn, old.label.retrievedOn);
  o.store.removeCustom(id);
  const newer: SavedLabel = { ...old.label, labelId: 999999, facts: { ...old.label.facts, count: 999 } };
  const next = o.store.addCustom("一瓶", { ...old, label: newer }).id as string;
  assert.notEqual(next, id);
  const s = o.saved();
  assert.deepEqual([s.items[id].label!.labelId, s.items[next].label!.labelId], [old.label.labelId, 999999]);
  assert.ok(slotsOn(s, shiftDate(T, -1)).some((x) => x.id === id));
  assert.deepEqual(routineItems(s).filter((x) => x.name === "一瓶").map((x) => x.id), [next]);
  /* Typed by hand after that: no label comes back by itself. */
  o.store.removeCustom(next);
  const typed = o.store.addCustom("一瓶").id as string;
  assert.equal(labelOf(o.saved().items[typed]), null);
});

test("a name already in the list keeps its record, whatever is chosen after it", async () => {
  const o = await start();
  const { id } = o.store.addCustom("一瓶", pick(one)) as { id: string };
  assert.deepEqual(o.store.addCustom("一瓶", pick(several)), { status: "exists", id });
  assert.equal(o.saved().items[id].label!.labelId, one.sizes[0].dsldId);
});

test("built-in bottles: a routine keeps the label facts it started with when the app's data changes", async () => {
  const o = await start();
  const s = o.saved();
  for (const x of SUPPLEMENTS) assert.equal(s.items[x.id].kept!.on, T);
  const biosil = SUPPLEMENTS.find((x) => x.id === "biosil")!;
  const omega = SUPPLEMENTS.find((x) => x.id === "omega")!;
  const slots = slotsOf(s);
  const [perDay, amount] = [biosil.perDay, omega.ingredients[1].perServing];
  try {
    biosil.perDay = 1; omega.ingredients[1].perServing = { ...amount, value: 9999 };
    const again = await open(o.disk);
    again.store.updateProfile({ tipsOn: false });
    const now = again.saved();
    assert.deepEqual(slotsOf(now), slots);
    assert.equal(included(now).find((x) => x.id === "omega")!.ingredients[1].perServing.value, amount.value);
    assert.equal(included(now).find((x) => x.id === "omega")!.questions, omega.questions, "questions follow the newest text");
    /* Taken out and put back: it starts from what is known on that day. */
    again.store.updateItem("biosil", { included: false });
    again.store.updateItem("biosil", { included: true });
    assert.equal(again.saved().items.biosil.kept!.perDay, 1);
  } finally { biosil.perDay = perDay; omega.ingredients[1].perServing = amount; }
});

test("earlier data: saved before labels were kept it opens, gets no made-up label, and built-in facts are kept from then on", async () => {
  const o = await start();
  o.store.addCustom("Kirkland 鱼油");
  const old = o.saved();
  for (const it of Object.values(old.items)) delete it.kept;
  o.disk.data.set(KEY, JSON.stringify(old));
  const again = await open(o.disk);
  again.store.updateProfile({ tipsOn: false });
  assert.equal(again.saved().items["extra-1"].label, undefined);
  assert.ok(again.saved().items.omega.kept);
});

test("damaged label text never stops the app", async () => {
  const o = await start();
  const { id } = o.store.addCustom("一瓶", pick(one)) as { id: string };
  const bad = o.saved();
  (bad.items[id] as { label?: unknown }).label = "x";
  bad.items.omega.kept = { on: T } as KeptFacts;
  o.disk.data.set(KEY, JSON.stringify(bad));
  const again = await open(o.disk);
  again.store.placeItem(id, "morning", T);
  const s = again.saved();
  assert.equal(labelOf(s.items[id]), null);
  assert.ok(dayOf(s).length > 0 && s.recovery === null);
});
