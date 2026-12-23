// The label a supplement was added from: kept, still there after reopening, never confirmed by itself,
// honest about ambiguity, and untouched by newer label data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { dayOf, included, routineItems, slotsOf, slotsOn } from "./day.ts";
import { dateKey, shiftDate } from "./intake.ts";
import { labelOf, lookAlikes, pickedFrom, type KeptFacts, type SavedLabel } from "./label.ts";
import { findByBarcode, parseIndex, searchLabels, type Pack } from "./product-search.ts";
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
/* The first of each kind, looked for among the first labels only: every pack against every pack would take minutes. */
const some = index.packs.slice(0, 3000);
const one = some.find((p) => p.count !== null && p.own.length > 0 && lookAlikes(index.packs, p).length === 0)!;
const twin = some.find((p) => p.count !== null && lookAlikes(index.packs, p).length > 0)!;
const pick = (p: Pack, how: Partial<Parameters<typeof pickedFrom>[2]> = {}) => pickedFrom(p, index.meta, { by: "name", alsoFits: lookAlikes(index.packs, p), ...how }, T);

test("persistence: source, label id, version, dates and facts are saved, and are there after reopening", async () => {
  const a = await start();
  const picked = pick(one);
  const { id } = a.store.addCustom("我的那瓶", picked) as { id: string };
  const b = await open(a.disk);
  b.store.updateProfile({ tipsOn: false });
  const item = b.saved().items[id];
  assert.deepEqual([item.identified, item.label, item.bottle], [picked.identified, picked.label, picked.bottle]);
  assert.match(item.label!.database, /DSLD/);
  assert.equal(item.label!.labelId, one.dsldId);
  assert.equal(item.label!.version.dataDate, index.meta.dataDate);
  assert.equal(item.label!.version.entered, one.year);
  assert.equal(item.label!.retrievedOn, "2026-12-23");
  assert.match(String(item.label!.version.dataHash), /^[0-9a-f]{64}$/);
  assert.deepEqual(item.label!.facts, { brand: one.brand, name: one.name, count: one.count, form: one.form, size: one.size, own: one.own, inside: one.inside });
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
  const coded = index.packs.find((p) => p.codes)!;
  const code = parseInt(coded.codes.split(",")[0], 36).toString().padStart(12, "0");
  const hits = findByBarcode(index, code);
  assert.ok(hits.length > 0);
  for (const picked of [pick(one), pick(hits[0].packs[0], { by: "barcode", barcode: code })]) {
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

test("ambiguous: labels that look the same on the bottle, or carry the same barcode, are kept as still open", () => {
  const p = pick(twin);
  assert.ok(p.label.others.length > 0 && !p.label.others.includes(twin.dsldId));
  for (const id of p.label.others) {
    const o = index.packs.find((x) => x.dsldId === id)!;
    assert.ok((o.brand === twin.brand && o.name === twin.name && o.count === twin.count) || o.codes.split(",").some((c) => twin.codes.split(",").includes(c)));
  }
  assert.deepEqual(pick(one).label.others, []);
  assert.deepEqual(pick(one, { by: "barcode", barcode: "1", alsoFits: [1, 2, one.dsldId] }).label.others, [1, 2]);
});

test("a bottle whose count the label does not give: the count is not among what was confirmed", () => {
  const poured = some.find((p) => p.count === null && p.size !== null)!;
  const p = pick(poured);
  assert.deepEqual(p.bottle!.same, ["brand", "name"]);
  assert.equal(p.label.facts.size, poured.size);
});

test("no confident match: adding by hand keeps no label, stays unverified, and never borrows one", async () => {
  assert.equal(searchLabels(index, "汤臣倍健 钙片").is, "no-brand");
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
  mine.name = "New Formula"; mine.own.push("zz"); mine.count = 999;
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
  assert.deepEqual(o.store.addCustom("一瓶", pick(twin)), { status: "exists", id });
  assert.equal(o.saved().items[id].label!.labelId, one.dsldId);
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

test("another label for the same supplement keeps its name, time, plan, words and records, and opens the amount again", async () => {
  const o = await start();
  const { id } = o.store.addCustom("我的那瓶", pick(one)) as { id: string };
  o.store.placeItem(id, "morning", T);
  o.store.updateItem(id, { amountText: "每次 1 粒", verified: true, photoId: "p-1" });
  o.store.mark(T, `morning:${id}`, "taken", T);
  o.store.updateProfile({ startedOn: { [id]: "2026-01" } });
  const before = o.saved();
  o.store.relabelItem(id, pick(twin), "wrong");
  const after = o.saved(), it = after.items[id];
  assert.deepEqual([it.name, it.moment, it.amountText, it.verified, it.photoId], ["我的那瓶", "morning", "每次 1 粒", false, "p-1"]);
  assert.equal(it.label!.labelId, twin.dsldId);
  assert.deepEqual([after.intake, after.profile, after.extras], [before.intake, before.profile, before.extras]);
  o.store.relabelItem(id, pick(one), "new-bottle");
  assert.equal(o.saved().items[id].photoId, undefined, "a picture of the old bottle is not shown for the new one");
  o.store.relabelItem("omega", pick(one), "wrong");
  assert.equal(o.saved().items.omega.label, undefined, "the app's own bottles have their own facts");
});
