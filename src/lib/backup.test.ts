// A backup is explained before it is used, adds without changing what is here, and can be taken back.
import { test } from "node:test";
import assert from "node:assert/strict";
import { changesFrom, contentsOf, makeBackup, mergeStates, readBackup } from "./backup.ts";
import { scheduleState, slotsOn } from "./day.ts";
import { dateKey, shiftDate, slotKey } from "./intake.ts";
import type { State } from "./store.ts";

const KEY = "pill-reminder-prototype-v1";
const T = dateKey(new Date());
const NOW = `${T}T12:00:00.000Z`;
const D = (n: number) => shiftDate(T, n);
class Box {
  data = new Map<string, string>();
  full = false;
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { if (this.full) throw new Error("full"); this.data.set(k, v); }
  removeItem(k: string) { this.data.delete(k); }
}
let copies = 0;
async function phone(disk = new Box()) {
  (globalThis as { window?: unknown }).window = { localStorage: disk, sessionStorage: new Box() };
  const store = (await import(`./store.ts?backup=${++copies}`)) as typeof import("./store.ts");
  const now = (): State => { let seen!: State; try { store.update((s) => { seen = s; throw new Error("look"); }); } catch { /* only looking */ } return seen; };
  return { store, now, disk };
}
type Phone = Awaited<ReturnType<typeof phone>>;
/** A routine of typed supplements only, begun `days` ago. */
function begin(p: Phone, names: string[], days: number) {
  p.store.update((s) => ({ items: Object.fromEntries(Object.entries(s.items).map(([id, it]) => [id, { ...it, included: false }])) }));
  const ids = names.map((n) => p.store.addCustom(n).id as string);
  p.store.update((s) => ({ onboarded: true, routineSince: D(-days), items: { ...s.items, ...Object.fromEntries(ids.map((id) => [id, { ...s.items[id], moment: "morning" as const }])) } }));
  return ids;
}
const take = (p: Phone, id: string, d: string, mark: "taken" | "skipped" = "taken") => p.store.mark(d, slotKey("morning", id), mark, T, `${d}T08:10:00.000Z`);
const readOk = async (text: string, password?: string) => { const r = await readBackup(text, T, password); assert.ok(r.ok, r.ok ? "" : r.error); return r.backup; };

test("round trip: a new phone gets everything back exactly", async () => {
  const a = await phone();
  const [ca] = begin(a, ["钙片", "辅酶Q10"], 5);
  take(a, ca, D(-2)); take(a, ca, T);
  a.store.update({ meds: "yes", medsNote: "降压药", who: "other", callName: "妈咪" });
  a.store.updateProfile({ startedOn: { [ca]: "2026-01" } });
  const before = a.now();
  const b = await phone();
  const got = await readOk(await makeBackup(before, NOW));
  assert.equal(b.store.bringIn(got.state), true);
  const after = b.now();
  for (const k of ["items", "extras", "intake", "profile", "past", "routineSince", "onboarded", "meds", "medsNote", "who", "callName", "overrides"] as const) assert.deepEqual(after[k], before[k], k);
  assert.deepEqual(contentsOf(got.state), { names: ["钙片", "辅酶Q10"], records: 2, days: 2, first: D(-2), last: T, health: true });
});

test("what belongs to one phone never travels, and a restore does not lose it", async () => {
  const a = await phone();
  begin(a, ["钙片"], 5);
  a.store.update({ phoneSeen: ["theirs"], phoneOfferOff: true });
  const text = await makeBackup(a.now(), NOW);
  assert.ok(!text.includes("phoneSeen") && !text.includes("phoneOfferOff"));
  const b = await phone();
  b.store.update({ phoneSeen: ["mine"] });
  b.store.bringIn((await readOk(text)).state);
  assert.deepEqual([b.now().phoneSeen, b.now().phoneOfferOff], [["mine"], undefined]);
});

test("what is not a backup is refused with its own reason, and nothing throws", async () => {
  const good = JSON.parse(await makeBackup((await phone()).now(), NOW));
  const cases: [string, string][] = [
    ["", "not-a-backup"], ["[]", "not-a-backup"], ['{"items":{}}', "not-a-backup"],
    [JSON.stringify({ ...good, format: 99 }), "newer-version"],
    [JSON.stringify({ ...good, state: { items: { omega: 3 } } }), "damaged"],
    [JSON.stringify({ ...good, state: undefined }), "damaged"],
    [JSON.stringify({ ...good, exportedAt: "someday" }), "damaged"],
    [JSON.stringify({ ...good, state: { ...good.state, intake: { [T]: { "morning:omega": { mark: "eaten", at: NOW } } } } }), "damaged"],
  ];
  for (const [text, error] of cases) assert.deepEqual(await readBackup(text, T), { ok: false, error }, text.slice(0, 40));
});

test("password: nothing readable without it, and a wrong one says so", async () => {
  const a = await phone();
  begin(a, ["钙片"], 1);
  const text = await makeBackup(a.now(), NOW, { password: "小羊123" });
  assert.ok(!text.includes("钙片") && !text.includes("items"));
  assert.deepEqual(await readBackup(text, T), { ok: false, error: "needs-password" });
  assert.deepEqual(await readBackup(text, T, "wrong"), { ok: false, error: "wrong-password" });
  assert.deepEqual((await readOk(text, "小羊123")).state.extras, ["钙片"]);
});

test("merge: this phone's records stay, missing ones are added, and the preview said exactly that", async () => {
  const a = await phone();
  const [fileCa, fileQ] = begin(a, ["钙片", "辅酶Q10"], 6);
  take(a, fileCa, D(-3)); take(a, fileCa, D(-1)); take(a, fileQ, D(-1));
  const file = (await readOk(await makeBackup(a.now(), NOW))).state;
  const b = await phone();
  /* The same number means another supplement here. */
  const [zinc, ca] = begin(b, ["锌", "钙片"], 2);
  take(b, ca, D(-1), "skipped"); take(b, zinc, T);
  const here = b.now();
  const c = changesFrom(here, file);
  assert.deepEqual(c, { newNames: ["辅酶Q10"], newRecords: 2, different: 1, onlyHere: 1, onlyHereNames: ["锌"] });
  assert.equal(b.store.bringIn((s) => mergeStates(s, file)), true);
  const s = b.now();
  const q = Object.keys(s.items).find((id) => s.items[id].name === "辅酶Q10") as string;
  assert.ok(![zinc, ca].includes(q));
  assert.equal(s.intake[D(-1)][`morning:${ca}`].mark, "skipped", "the record on this phone is not changed");
  assert.equal(s.intake[D(-1)][`morning:${q}`].mark, "taken");
  assert.equal(s.intake[D(-3)][`morning:${ca}`].mark, "taken");
  assert.equal(s.intake[T][`morning:${zinc}`].mark, "taken");
  assert.equal(s.routineSince, D(-6));
  assert.deepEqual(slotsOn(s, D(-4)).map((x) => s.items[x.id].name).sort(), ["辅酶Q10", "钙片"].sort(), "an earlier day is judged by the list of the file");
  /* Twice is the same as once. */
  assert.deepEqual(changesFrom(s, file), { ...changesFrom(s, file), newNames: [], newRecords: 0 });
  assert.deepEqual(mergeStates(s, file).intake, s.intake);
});

test("merge: one dose recorded at another time of the same day is not counted twice", async () => {
  const a = await phone();
  const [ca] = begin(a, ["钙片"], 2);
  take(a, ca, D(-1));
  const file = a.now();
  const b = await phone();
  const [mine] = begin(b, ["钙片"], 2);
  b.store.mark(D(-1), slotKey("evening", mine), "taken", T, `${D(-1)}T19:00:00.000Z`);
  const c = changesFrom(b.now(), file);
  assert.deepEqual([c.newRecords, c.different, c.onlyHere], [0, 1, 0]);
});

test("take back: the state before the restore returns, and even that can be undone", async () => {
  const a = await phone();
  begin(a, ["钙片"], 1);
  const file = a.now();
  const b = await phone();
  begin(b, ["锌"], 1);
  assert.equal(b.store.broughtInAt(), null);
  b.store.bringIn(file);
  assert.deepEqual(b.now().extras, ["钙片"]);
  assert.ok(b.store.broughtInAt());
  assert.equal(b.store.takeBack(), true);
  assert.deepEqual(b.now().extras, ["锌"]);
  assert.equal(b.store.takeBack(), true);
  assert.deepEqual(b.now().extras, ["钙片"]);
});

test("no room to keep what is here: nothing is replaced. In the demo: nothing at all", async () => {
  const b = await phone();
  begin(b, ["锌"], 1);
  const saved = b.disk.getItem(KEY);
  b.disk.full = true;
  assert.equal(b.store.bringIn({ ...b.now(), extras: ["别的"] }), false);
  assert.deepEqual(b.now().extras, ["锌"]);
  b.disk.full = false;
  assert.equal(b.disk.getItem(KEY), saved);
  b.store.enterDemo();
  assert.equal(b.store.bringIn(b.now()), false);
});

test("form of address: the old default 妈 becomes 妈妈 once, and what is typed later stays", async () => {
  const disk = new Box();
  disk.data.set(KEY, JSON.stringify({ onboarded: true, routineSince: D(-1), who: "other", callName: "妈" }));
  const a = await phone(disk);
  assert.equal(a.now().callName, "妈妈");
  a.store.update({ callName: "妈" });
  assert.equal((await phone(disk)).now().callName, "妈");
  assert.equal((await phone()).now().callName, "妈妈");
});

test("a phone still in setup takes the settings of the file, and keeps what it already added", async () => {
  const a = await phone();
  const [oil] = begin(a, ["鱼油"], 5);
  a.store.updateItem(oil, { amountText: "1 粒", verified: true });
  take(a, oil, D(-1));
  a.store.update({ breakfast: "06:30", dinner: "20:00", who: "other", callName: "妈咪" });
  a.store.updateProfile({ remindersOn: true });
  const got = await readOk(await makeBackup(a.now(), NOW));
  const b = await phone();
  b.store.update((s) => ({ photo: "none", items: Object.fromEntries(Object.entries(s.items).map(([id, it]) => [id, { ...it, included: false }])) }));
  b.store.addCustom("鱼油"); b.store.addCustom("钙片");
  assert.equal(b.store.bringIn((now) => mergeStates(now, got.state)), true);
  const s = b.now();
  assert.deepEqual([s.onboarded, s.breakfast, s.dinner, s.who, s.callName, s.profile.remindersOn], [true, "06:30", "20:00", "other", "妈咪", true]);
  assert.deepEqual(contentsOf(s).names.sort(), ["鱼油", "钙片"].sort());
  const mine = Object.values(s.items).find((x) => x.included && x.name === "鱼油")!;
  assert.deepEqual([mine.verified, mine.amountText, mine.moment], [true, "1 粒", "morning"]);
  assert.equal(contentsOf(s).records, 1);
  assert.equal(b.store.takeBack(), true);
  assert.equal(b.now().onboarded, false);
});

test("deleted and added again: its days are open, never daily", async () => {
  const a = await phone();
  const [d] = begin(a, ["维生素D"], 5);
  a.store.updateProfile({ plans: { [d]: { schedule: [{ from: D(-5), rule: { kind: "weekdays", days: [1] }, source: "clinician" }] } } as unknown as State["profile"]["plans"] });
  take(a, d, D(-1));
  assert.notEqual(scheduleState(a.now(), d, T), "unconfirmed", "it was confirmed before");
  a.store.removeCustom(d);
  const again = a.store.addCustom("维生素D").id as string;
  a.store.placeItem(again, "morning", T);
  assert.equal(scheduleState(a.now(), again, T), "unconfirmed");
});
