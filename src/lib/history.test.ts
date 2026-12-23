// A past day reads the same whatever happens to the list later: paused, archived, deleted, moved, resumed.
// Everything goes through the store as the screens do it, one real day after another.
import { mock, test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import * as nodeModule from "node:module";
import { dayStatus, slotKey } from "./intake.ts";
import { slotsOf, slotsOn } from "./day.ts";
import { hydrate, type State } from "./store.ts";

type Next = (specifier: string, context: unknown) => unknown;
(nodeModule as unknown as { registerHooks: (h: { resolve: (s: string, c: unknown, n: Next) => unknown }) => void }).registerHooks({
  resolve: (s, c, next) => next(s.startsWith("@/") ? new URL(`../${s.slice(2)}.ts`, import.meta.url).href : s, c),
});
const { buildDay } = await import("../features/today/model.ts");

const KEY = "pill-reminder-prototype-v1";
const day = (n: number) => `2026-12-${String(n).padStart(2, "0")}`;
const clockAt = (n: number, time = "12:00") => mock.timers.setTime(new Date(`${day(n)}T${time}:00`).getTime());
let copies = 0;
async function begin(t: TestContext) {
  mock.timers.enable({ apis: ["Date"], now: new Date(`${day(1)}T12:00:00`) });
  t.after(() => mock.timers.reset());
  const data = new Map<string, string>();
  (globalThis as { window?: unknown }).window = { localStorage: { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) } };
  const store = (await import(`./store.ts?history=${++copies}`)) as typeof import("./store.ts");
  store.update({ onboarded: true });
  const saved = () => JSON.parse(data.get(KEY) as string) as State;
  const life = (id: string, to: "active" | "paused" | "archived") => store.updateProfile({ lifecycle: { ...saved().profile.lifecycle, [id]: to } });
  return { store, saved, life };
}
const list = (s: State, date: string) => slotsOn(s, date).map((x) => `${slotKey(x.momentId, x.id)} ${x.time}`);

for (const how of ["paused", "archived", "removed"] as const) {
  test(`history: a supplement ${how} later is still expected on the days it was in the routine`, async (t) => {
    const o = await begin(t);
    clockAt(5);
    for (const x of slotsOf(o.saved())) if (x.id !== "omega") o.store.mark(day(4), slotKey(x.momentId, x.id), "taken", day(5));
    const before = list(o.saved(), day(4));
    assert.equal(dayStatus(o.saved().intake, day(4), slotsOn(o.saved(), day(4))), "partial");
    if (how === "removed") o.store.updateItem("omega", { included: false });
    else o.life("omega", how);
    let s = o.saved();
    assert.deepEqual(list(s, day(4)), before);
    assert.equal(dayStatus(s.intake, day(4), slotsOn(s, day(4))), "partial", "an unrecorded one never turns the day complete");
    assert.ok(buildDay(s, day(4), day(5), "12:00").rows.some((r) => r.id === "omega" && r.status === "unrecorded"));
    assert.ok(!list(s, day(5)).some((k) => k.includes("omega")), "today no longer asks");
    /* Resumed on the 9th: the days in between did not wait for it, and still do not. */
    clockAt(9);
    if (how === "removed") o.store.updateItem("omega", { included: true });
    else o.life("omega", "active");
    s = o.saved();
    assert.deepEqual(list(s, day(4)), before);
    for (const n of [5, 6, 8]) assert.ok(!list(s, day(n)).some((k) => k.includes("omega")), day(n));
    assert.ok(list(s, day(9)).some((k) => k.includes("omega")));
  });
}

test("history: a typed supplement deleted later keeps its unrecorded days, with its name", async (t) => {
  const o = await begin(t);
  o.store.addCustom("辅酶Q10");
  o.store.placeItem("extra-1", "evening", day(1));
  clockAt(3);
  o.store.removeCustom("extra-1");
  const s = o.saved();
  const row = buildDay(s, day(2), day(3), "12:00").rows.find((r) => r.id === "extra-1");
  assert.deepEqual([row?.name, row?.status, row?.slot.momentId], ["辅酶Q10", "unrecorded", "evening"]);
  assert.ok(!list(s, day(3)).some((k) => k.includes("extra-1")));
  /* Its number is not given to the next one, or that one would inherit those days. */
  assert.equal(o.store.addCustom("钙片").id, "extra-2");
});

test("history: moving a supplement or the meals does not rewrite an unrecorded past day", async (t) => {
  const o = await begin(t);
  clockAt(3);
  const before = list(o.saved(), day(2));
  o.store.moveItem("magnesium", "morning", day(3));
  o.store.update({ dinner: "20:00", skipsBreakfast: true });
  assert.deepEqual(list(o.saved(), day(2)), before);
  assert.notDeepEqual(list(o.saved(), day(3)), before);
  /* Changes made and undone within one day leave no trace. */
  o.store.moveItem("magnesium", "evening", day(3));
  o.store.update({ dinner: "18:30", skipsBreakfast: false });
  assert.deepEqual([...list(o.saved(), day(2))].sort(), [...before].sort());
});

test("history: data saved with addedOn and leftOn reads the same days, and those out of the list come back into theirs", () => {
  const base = hydrate({}, day(20));
  const items = {
    ...base.items,
    omega: { ...base.items.omega, addedOn: day(10) },
    biosil: { ...base.items.biosil, included: false, leftOn: day(15) },
  };
  const s = hydrate({ onboarded: true, routineSince: day(1), items } as Partial<State>, day(20));
  const has = (n: number, id: string) => slotsOn(s, day(n)).some((x) => x.id === id);
  assert.deepEqual([has(9, "omega"), has(10, "omega"), has(20, "omega")], [false, true, true]);
  assert.deepEqual([has(14, "biosil"), has(15, "biosil"), has(20, "biosil")], [true, false, false]);
  assert.equal(slotsOn(s, "2026-11-30").length, 0);
  /* Read once, it is not read twice. */
  assert.deepEqual(hydrate(JSON.parse(JSON.stringify(s)) as Partial<State>, day(20)).past, s.past);
});
