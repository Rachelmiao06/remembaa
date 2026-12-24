// Regressions found by the failure-mode review. They go through the store as the screens do: a change is
// made with its own functions, and what Today would draw (buildDay) and what was saved are looked at.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as nodeModule from "node:module";
import { readFileSync } from "node:fs";
import { dateKey, dayStatus, record, shiftDate, slotId, slotKey, type IntakeLog } from "./intake.ts";
import { dayOf, reminderStateOf, routineItems, settleRecords, slotsOf, slotsOn } from "./day.ts";
import { confirmPatch } from "./planning-view.ts";
import { applySnooze, emptyLedger, nextReminders, snoozeChoices, type ReminderState } from "./reminders.ts";
import { resumeOnboardingHref } from "./resume.ts";
import type { State } from "./store.ts";

/* The "@/" alias, so that the pure part of a feature can be loaded here too. */
type Next = (specifier: string, context: unknown) => unknown;
(nodeModule as unknown as { registerHooks: (h: { resolve: (s: string, c: unknown, n: Next) => unknown }) => void }).registerHooks({
  resolve: (s, c, next) => next(s.startsWith("@/") ? new URL(`../${s.slice(2)}.ts`, import.meta.url).href : s, c),
});
const { buildDay } = await import("../features/today/model.ts");
const { nextLabel } = await import("../features/today/content.ts");

const KEY = "pill-reminder-prototype-v1";
const T = dateKey(new Date());
const AT = new Date().toISOString();
type Store = typeof import("./store.ts");

class FakeStorage {
  data = new Map<string, string>();
  failing: "none" | "write" | "all" = "none";
  getItem(k: string) { if (this.failing === "all") throw new Error("blocked"); return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { if (this.failing !== "none") throw new Error("full"); this.data.set(k, v); }
}
let copies = 0;
/** A store of its own over a storage of its own, as after opening the page. */
async function open(storage = new FakeStorage()) {
  (globalThis as { window?: unknown }).window = { localStorage: storage };
  const store = (await import(`./store.ts?copy=${++copies}`)) as Store;
  return { store, storage, saved: () => JSON.parse(storage.data.get(KEY) as string) as State };
}
async function started(patch: Partial<State> = {}) {
  const o = await open();
  o.store.update({ onboarded: true, routineSince: shiftDate(T, -10), ...patch });
  return o;
}
/** The days of every supplement confirmed: only then does anything remind. */
const confirmed = async () => { const o = await started(); o.store.updateProfile(confirmPatch(o.saved(), routineItems(o.saved()).map((x) => x.id), "daily", T)); return o; };
const rowsOf = (s: State, date: string, id: string) => buildDay(s, date, T, "20:30").rows.filter((r) => r.id === id);
const only = (s: State, id: string): State["items"] => Object.fromEntries(Object.entries(s.items).map(([k, it]) => [k, { ...it, included: k === id }]));
const take = (o: { store: Store; saved: () => State }, id: string, mark: "taken" | "skipped" | "unsure" = "taken") => {
  const slot = slotsOf(o.saved()).find((x) => x.id === id)!;
  o.store.mark(T, slotKey(slot.momentId, id), mark, T);
};
/** Never asked again today, not by the page and not by a reminder, and the record is still there. */
function stillRecorded(s: State, id: string, how: string) {
  const rows = rowsOf(s, T, id);
  assert.ok(rows.every((r) => r.record), `${how}: ${id} is shown as ${rows.map((r) => r.status).join(", ")}`);
  const st = { ...reminderStateOf(s, T), settings: { remindersOn: true, privacy: false, quietAfter: "23:59" }, ledger: emptyLedger() };
  for (const time of ["08:30", "15:30", "19:00", "20:30"]) {
    assert.ok(!nextReminders(st, { date: T, time }).some((r) => r.items.includes(id)), `${how}: a reminder names ${id} again`);
  }
  assert.equal(Object.keys(s.intake[T] ?? {}).filter((k) => slotId(k) === id).length, 1, `${how}: one record`);
}

// 1 ---------------------------------------------------------------------------------------------

test("double dose: no longer eating breakfast does not ask again for what was taken this morning", async () => {
  const o = await started();
  take(o, "omega");
  o.store.update({ skipsBreakfast: true });
  stillRecorded(o.saved(), "omega", "不怎么吃早饭");
  assert.ok(o.saved().intake[T]["evening:omega"]);
  assert.equal(o.saved().intake[T]["evening:omega"].mark, "taken");
});

test("double dose: a different way of taking it, copied from the bottle, does not ask again", async () => {
  const o = await started();
  take(o, "magnesium");
  const before = Object.keys(o.saved().intake[T]);
  o.store.updateItem("magnesium", { food: "empty", verified: true });
  assert.notDeepEqual(Object.keys(o.saved().intake[T]), before);
  stillRecorded(o.saved(), "magnesium", "随餐 → 空腹");
});

test("double dose: whatever changes, in whatever order, nothing recorded today is asked for again or lost", async () => {
  const o = await started();
  o.store.update((s) => ({ extras: [...s.extras, "辅酶Q10"] }));
  o.store.placeItem("extra-1", "morning", T);
  const marks = { omega: "taken", magnesium: "skipped", theanine: "unsure", "extra-1": "taken" } as const;
  for (const [id, m] of Object.entries(marks)) take(o, id, m);
  const life = (id: string, to: "active" | "paused" | "archived") => () => o.store.updateProfile({ lifecycle: { ...o.saved().profile.lifecycle, [id]: to } });
  const put = (id: string, to: "morning" | "afternoon" | "evening" | null) => () => o.store.placeItem(id, to, T);
  /* A typed item re-placed the way the first-time flow does it: straight into `items`. */
  const raw = (to: "morning" | "afternoon" | "evening" | null) => () => o.store.update((s) => ({ items: { ...s.items, "extra-1": { ...s.items["extra-1"], moment: to } } }));
  const changes: [string, () => void][] = [
    ["skip breakfast", () => o.store.update({ skipsBreakfast: true })],
    ["eat breakfast", () => o.store.update({ skipsBreakfast: false })],
    ["dinner", () => o.store.update({ dinner: "20:00" })],
    ["omega empty", () => o.store.updateItem("omega", { food: "empty" })],
    ["omega any", () => o.store.updateItem("omega", { food: "any" })],
    ["omega with", () => o.store.updateItem("omega", { food: "with" })],
    ["magnesium empty", () => o.store.updateItem("magnesium", { food: "empty" })],
    ["magnesium with", () => o.store.updateItem("magnesium", { food: "with" })],
    ["overrides", () => o.store.update({ overrides: { theanine: "morning", omega: "evening" } })],
    ["no overrides", () => o.store.update({ overrides: {} })],
    ["pause omega", life("omega", "paused")], ["resume omega", life("omega", "active")],
    ["archive typed", life("extra-1", "archived")], ["resume typed", life("extra-1", "active")],
    ["typed evening", put("extra-1", "evening")], ["typed unplaced", raw(null)], ["typed afternoon", raw("afternoon")],
    ["remove typed", () => o.store.removeCustom("extra-1")], ["typed back", () => o.store.update((s) => ({ extras: [...new Set([...s.extras, "辅酶Q10"])] }))],
    ["take a sample out", () => o.store.updateItem("omega", { included: false })], ["put it back", () => o.store.updateItem("omega", { included: true })],
  ];
  let seed = 7;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648);
  for (let i = 0; i < 600; i++) {
    const [name, run] = changes[Math.floor((next() / 2147483648) * changes.length)];
    run();
    const s = o.saved();
    for (const [id, m] of Object.entries(marks)) {
      stillRecorded(s, id, `step ${i}, ${name}`);
      const key = Object.keys(s.intake[T]).find((k) => slotId(k) === id)!;
      assert.equal(s.intake[T][key].mark, m);
    }
    assert.equal(Object.keys(s.intake[T]).length, 4);
    assert.ok(!buildDay(s, T, T, "20:30").unplaced.some((x) => x.id === "extra-1"), `step ${i}, ${name}: offered as if new`);
  }
});

test("double dose: a twice-a-day supplement keeps one record per moment", async () => {
  const o = await started();
  const twice = slotsOf(o.saved()).filter((x, _, all) => all.filter((y) => y.id === x.id).length === 2);
  assert.equal(twice.length, 2);
  o.store.mark(T, slotKey("morning", twice[0].id), "taken", T);
  o.store.update({ skipsBreakfast: true });
  const rows = rowsOf(o.saved(), T, twice[0].id);
  assert.deepEqual(rows.map((r) => [r.slot.momentId, r.record?.mark]), [["morning", "taken"], ["evening", undefined]]);
});

test("double dose: a record left behind by an earlier version is put right on load", async () => {
  const o = await started();
  const s = o.saved();
  o.storage.data.set(KEY, JSON.stringify({ ...s, skipsBreakfast: true, intake: { [T]: { "morning:omega": { mark: "taken", at: AT } } } }));
  const again = await open(o.storage);
  again.store.update({});
  stillRecorded(again.saved(), "omega", "old data");
});

test("double dose: two records of one supplement are both kept, and it is not asked for again", async () => {
  const s = (await started()).saved();
  const odd = settleRecords({ ...s, skipsBreakfast: true, intake: { [T]: { "morning:omega": { mark: "taken", at: AT }, "afternoon:omega": { mark: "unsure", at: AT } } } }, T);
  assert.deepEqual(Object.keys(odd.intake[T]).sort(), ["afternoon:omega", "morning:omega"]);
  assert.ok(rowsOf(odd, T, "omega").every((r) => r.record));
  assert.ok(!nextReminders({ ...reminderStateOf(odd, T), settings: { remindersOn: true, privacy: false } }, { date: T, time: "19:00" }).some((r) => r.items.includes("omega")));
});

// 2 ---------------------------------------------------------------------------------------------

const fullDay = (s: State, date: string): IntakeLog => slotsOf(s).reduce((log, x) => record(log, date, slotKey(x.momentId, x.id), "taken", `${date}T09:00:00`, date), s.intake);

test("history: moving a supplement leaves a fully recorded day fully recorded, with each one once", async () => {
  const o = await started();
  const past = shiftDate(T, -2);
  o.store.update((s) => ({ intake: fullDay(s, past) }));
  const before = o.saved();
  o.store.update({ skipsBreakfast: true });
  const s = o.saved();
  assert.deepEqual(s.intake[past], before.intake[past]);
  assert.equal(dayStatus(s.intake, past, slotsOn(s, past)), "complete");
  assert.deepEqual(rowsOf(s, past, "omega").map((r) => [r.slot.momentId, r.record?.mark]), [["morning", "taken"]]);
  /* Today's 前一天 and the Journal's day are the same list. */
  assert.deepEqual(buildDay(s, past, T, "20:30").rows.map((r) => r.key).sort(), slotsOn(s, past).map((x) => slotKey(x.momentId, x.id)).sort());
});

test("history: a supplement added today is not expected on earlier days", async () => {
  const o = await started();
  const past = shiftDate(T, -1);
  o.store.update((s) => ({ intake: fullDay(s, past) }));
  o.store.update((s) => ({ extras: [...s.extras, "辅酶Q10"] }));
  o.store.placeItem("extra-1", "evening", T);
  const s = o.saved();
  assert.equal(dayStatus(s.intake, past, slotsOn(s, past)), "complete");
  assert.equal(rowsOf(s, past, "extra-1").length, 0);
  assert.equal(rowsOf(s, T, "extra-1").length, 1);
});

test("history: taking one out and putting it back the same day does not make it new", async () => {
  const o = await started();
  o.store.updateItem("omega", { included: false });
  o.store.updateItem("omega", { included: true });
  assert.equal(rowsOf(o.saved(), shiftDate(T, -1), "omega")[0].status, "unrecorded");
  /* Out for several days: see history.test.ts. */
});

// 3 ---------------------------------------------------------------------------------------------

const evening = async (): Promise<ReminderState> => {
  const s = (await confirmed()).saved();
  return { ...reminderStateOf(s, T), settings: { remindersOn: true, privacy: false, quietAfter: "21:30" } };
};

test("snooze: one that lands in quiet time promises no time, and is not offered", async () => {
  const st = await evening();
  const now = { date: T, time: "21:25" };
  const L = applySnooze(st, "evening", { kind: "later", minutes: 10 }, now).ledger.moments.evening!;
  assert.equal(L.laterUntil, undefined);
  assert.equal(L.tonight, "all");
  assert.deepEqual(snoozeChoices(st, "evening", now), []);
  const at2105 = snoozeChoices(st, "evening", { date: T, time: "21:05" });
  assert.deepEqual(at2105, [{ kind: "later", minutes: 10 }]);
  assert.equal(applySnooze(st, "evening", { kind: "later", minutes: 10 }, { date: T, time: "21:20" }).ledger.moments.evening!.laterUntil, undefined);
  assert.equal(applySnooze(st, "evening", { kind: "later", minutes: 10 }, { date: T, time: "21:19" }).ledger.moments.evening!.laterUntil, "21:29");
});

test("snooze: the row says nothing more comes tonight instead of a time that will not be kept", async () => {
  const o = await confirmed();
  o.store.updateProfile({ remindersOn: true });
  o.store.snoozeReminder("evening", { kind: "later", minutes: 10 }, { date: T, time: "21:25" });
  const rows = (time: string) => buildDay(o.saved(), T, T, time).rows.filter((r) => r.slot.momentId === "evening");
  assert.ok(rows("21:26").length > 0);
  assert.ok(rows("21:26").every((r) => r.snoozedUntil === null && r.silentTonight));
  /* A time already promised gives way when the quiet hour is moved before it. */
  const p = await confirmed();
  p.store.updateProfile({ remindersOn: true });
  p.store.snoozeReminder("evening", { kind: "later", minutes: 30 }, { date: T, time: "20:30" });
  assert.equal(buildDay(p.saved(), T, T, "20:31").rows.find((r) => r.slot.momentId === "evening")!.snoozedUntil, "21:00");
  p.store.updateProfile({ quietAfter: "20:45" });
  assert.equal(buildDay(p.saved(), T, T, "20:31").rows.find((r) => r.slot.momentId === "evening")!.snoozedUntil, null);
});

test("header: no reminder is announced while reminders are off or already quiet", () => {
  assert.equal(nextLabel("19:00", true, "21:30"), "下一次提醒");
  assert.equal(nextLabel("19:00", false, "21:30"), "下一次");
  assert.equal(nextLabel("22:00", true, "21:30"), "下一次");
});

// 4 ---------------------------------------------------------------------------------------------

const asides = (storage: FakeStorage) => [...storage.data.keys()].filter((k) => k.startsWith(`${KEY}.unreadable-`));

test("unreadable: broken or wrong-shape data is kept aside before anything is written, and said so", async () => {
  const bad = [
    "{\"items\": {\"omega\": {\"na", "null", "[]", "42", "{\"hello\":1}", "{\"items\":5}", "{\"items\":{\"omega\":null}}",
    "{\"intake\":{\"2026-12-01\":\"x\"}}", "{\"intake\":{\"2026-12-01\":{\"morning:omega\":true}}}", "{\"profile\":{\"lifecycle\":null}}", "{\"breakfast\":7}",
  ];
  for (const raw of bad) {
    const storage = new FakeStorage();
    storage.data.set(KEY, raw);
    const o = await open(storage);
    o.store.update({ callName: "爸" });
    assert.deepEqual(asides(storage).map((k) => storage.data.get(k)), [raw], raw);
    assert.deepEqual(o.saved().recovery, { at: T, key: `${KEY}.unreadable-${T}` });
    assert.equal(o.saved().callName, "爸");
    o.store.dismissRecovery();
    assert.equal(o.saved().recovery, null);
    assert.equal(asides(storage).length, 1);
  }
});

test("unreadable: a second unreadable text the same day does not replace the first copy", async () => {
  const storage = new FakeStorage();
  for (const raw of ["{one", "{two", "{two"]) {
    storage.data.set(KEY, raw);
    (await open(storage)).store.update({});
  }
  assert.deepEqual(asides(storage).map((k) => storage.data.get(k)), ["{one", "{two"]);
});

test("unreadable: when no copy can be made, the original is not written over", async () => {
  const storage = new FakeStorage();
  storage.data.set(KEY, "{broken");
  storage.failing = "write";
  const o = await open(storage);
  o.store.update({ callName: "爸" });
  assert.equal(storage.data.get(KEY), "{broken");
  storage.failing = "none";
  o.store.update({});
  assert.deepEqual(asides(storage).map((k) => storage.data.get(k)), ["{broken"]);
  assert.equal(o.saved().callName, "爸");
  assert.equal(o.saved().recovery?.key, asides(storage)[0]);
});

test("unreadable: storage that throws leaves the app working in memory, and good data is left alone", async () => {
  const storage = new FakeStorage();
  storage.failing = "all";
  const o = await open(storage);
  let flag: boolean | undefined;
  o.store.update((s) => { flag = s.saveFailed; return { callName: "爸" }; });
  assert.equal(flag, true);
  storage.failing = "none";
  o.store.update((s) => { assert.equal(s.callName, "爸"); return {}; });
  o.store.update((s) => { flag = s.saveFailed; return {}; });
  assert.equal(flag, false);
  assert.equal("saveFailed" in o.saved(), false);
  const again = await open(storage);
  again.store.update({});
  assert.equal(again.saved().callName, "爸");
  assert.equal(again.saved().recovery, null);
  assert.deepEqual(asides(storage), []);
});

// 5 ---------------------------------------------------------------------------------------------

test("setup: Today's link goes to the revised flow, at the furthest step that holds an answer", async () => {
  const header = readFileSync(new URL("../features/today/Header.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(header, /href="\/onboarding"/);
  const o = await open();
  o.store.update({});
  assert.equal(resumeOnboardingHref(o.saved()), "/onboarding");
  o.store.update({ photo: "sample" });
  assert.equal(resumeOnboardingHref(o.saved()), "/onboarding?step=products");
  o.store.update({ dinner: "19:30" });
  assert.equal(resumeOnboardingHref(o.saved()), "/onboarding?step=routine");
  o.store.update({ who: "self", overrides: { theanine: "morning" } });
  assert.equal(resumeOnboardingHref(o.saved()), "/onboarding?step=routine");
  o.store.update((s) => ({ items: only(s, "nothing") }));
  assert.equal(resumeOnboardingHref(o.saved()), "/onboarding?step=products");
});

// 6 ---------------------------------------------------------------------------------------------

test("adding: a name already in the list is reported, typed or sample", async () => {
  const o = await started();
  assert.deepEqual(o.store.addCustom("辅酶Q10"), { status: "added", id: "extra-1" });
  assert.deepEqual(o.store.addCustom(" 辅酶Q10 "), { status: "exists", id: "extra-1" });
  assert.deepEqual(o.store.addCustom(o.saved().items.omega.name), { status: "exists", id: "omega" });
  assert.deepEqual(o.store.addCustom("  "), { status: "empty", id: null });
  assert.deepEqual(o.saved().extras, ["辅酶Q10"]);
});

test("deleting a typed supplement: past days still show and name it; added again it is in use", async () => {
  const o = await started();
  o.store.update((s) => ({ extras: [...s.extras, "辅酶Q10"] }));
  o.store.placeItem("extra-1", "evening", T);
  const past = shiftDate(T, -1);
  o.store.mark(past, "evening:extra-1", "taken", T);
  o.store.updateProfile({ lifecycle: { "extra-1": "archived" } });
  o.store.removeCustom("extra-1");
  let s = o.saved();
  assert.deepEqual(rowsOf(s, past, "extra-1").map((r) => [r.name, r.record?.mark]), [["辅酶Q10", "taken"]]);
  assert.equal(rowsOf(s, T, "extra-1").length, 0);
  assert.equal(dayOf(s).some((m) => m.entries.some((e) => e.id === "extra-1")), false);
  o.store.addCustom("辅酶Q10");
  s = o.saved();
  assert.equal(rowsOf(s, T, "extra-1").length, 1);
});

test("checked against the bottle: a changed amount is unchecked again", async () => {
  const o = await started();
  o.store.updateItem("omega", { verified: true });
  o.store.updateItem("omega", { amount: o.saved().items.omega.amount + 1 });
  assert.equal(o.saved().items.omega.verified, false);
  o.store.updateItem("omega", { amount: 1, food: "with", verified: true });
  assert.equal(o.saved().items.omega.verified, true);
  o.store.updateItem("omega", { sure: true, amount: 1 });
  assert.equal(o.saved().items.omega.verified, true);
});

// ---------------------------------------------------------------------------
// Two tabs, a phone that wakes on another day, and ticks made before setup
// ---------------------------------------------------------------------------

/** A window that can be told things, as Safari tells a page about other tabs and about waking up. */
async function openTab(storage: FakeStorage) {
  const heard = new Map<string, ((e?: unknown) => void)[]>();
  const listen = { addEventListener: (k: string, f: () => void) => { heard.set(k, [...(heard.get(k) ?? []), f]); }, removeEventListener: () => {} };
  const g = globalThis as { window?: unknown; document?: unknown };
  g.window = { localStorage: storage, ...listen };
  g.document = { visibilityState: "visible", ...listen };
  const store = (await import(`./store.ts?copy=${++copies}`)) as Store;
  store.dismissReminder({ momentId: null }, T);
  return { store, tell: (k: string, e?: unknown) => (heard.get(k) ?? []).forEach((f) => f(e)) };
}
const savedIn = (st: FakeStorage) => JSON.parse(st.data.get(KEY) as string) as State;

test("two tabs: an older tab adds to what a newer one recorded, and never writes over it", async () => {
  const st = new FakeStorage();
  const old = await openTab(st);
  old.store.update({ onboarded: true, routineSince: shiftDate(T, -3) });
  const later = await openTab(st);
  later.store.mark(T, "morning:omega", "taken", T);
  old.store.mark(T, "morning:multivitamin", "taken", T);
  assert.deepEqual(Object.keys(savedIn(st).intake[T]).sort(), ["morning:multivitamin", "morning:omega"]);
  later.store.unmark(T, "morning:omega");
  assert.deepEqual(Object.keys(savedIn(st).intake[T]), ["morning:multivitamin"], "an undo keeps the other tab's record too");
});

test("two tabs: a tab left open from before setup cannot undo the setup", async () => {
  const st = new FakeStorage();
  const old = await openTab(st);
  old.store.updateProfile({ tipsOn: true });
  const setup = await openTab(st);
  setup.store.addCustom("妈妈的钙片");
  setup.store.finishOnboarding(T);
  old.store.mark(T, "morning:omega", "taken", T);
  const s = savedIn(st);
  assert.equal(s.onboarded, true);
  assert.deepEqual(s.extras, ["妈妈的钙片"]);
  assert.equal(old.store.addCustom("妈妈的钙片").status, "exists");
});

test("two tabs: a save the page cannot read is set aside before anything is written over it", async () => {
  const st = new FakeStorage();
  const tab = await openTab(st);
  tab.store.update({ onboarded: true });
  st.data.set(KEY, '{"items":');
  tab.store.mark(T, "morning:omega", "taken", T);
  assert.ok([...st.data].some(([k, v]) => k !== KEY && v === '{"items":'), "the unreadable text is kept");
  assert.equal(savedIn(st).onboarded, true);
});

test("two tabs: storage that was emptied does not empty the page that is open", async () => {
  const st = new FakeStorage();
  const tab = await openTab(st);
  tab.store.update({ onboarded: true });
  st.data.clear();
  tab.store.mark(T, "morning:omega", "taken", T);
  assert.equal(savedIn(st).onboarded, true);
});

test("setup: ticks made on the sample day are practice and do not become history; later setups keep every record", async () => {
  const o = await open();
  o.store.mark(T, "morning:omega", "taken", T);
  o.store.mark(shiftDate(T, -1), "morning:omega", "taken", T);
  assert.equal(Object.keys(o.saved().intake).length, 2);
  o.store.finishOnboarding(T);
  assert.deepEqual(o.saved().intake, {});
  o.store.mark(T, "morning:omega", "taken", T);
  o.store.finishOnboarding(T);
  o.store.update({ onboarded: true });
  assert.equal(Object.keys(o.saved().intake[T]).length, 1, "going through setup again loses nothing");
});

test("waking up: the page is told once per kind of waking, not while hidden, and not after it has stopped listening", async () => {
  const { onWake } = await import("./wake.ts");
  const g = globalThis as { window?: unknown; document?: unknown };
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { visibilityState: "visible" });
  g.window = win; g.document = doc;
  let n = 0;
  const stop = onWake(() => { n += 1; });
  doc.dispatchEvent(new Event("visibilitychange"));
  win.dispatchEvent(new Event("pageshow"));
  win.dispatchEvent(new Event("focus"));
  assert.equal(n, 3);
  doc.visibilityState = "hidden";
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(n, 3);
  stop();
  win.dispatchEvent(new Event("focus"));
  assert.equal(n, 3);
});
