// A supplement the person typed in is a first-class item: one list, one day, one log, one reminder state.
// And nothing is ever made up about it.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  adoptExtras, customIds, dayOf, isKnown, moveSupplement, placeCustom, placementOf, previewReminder, reminderStateOf,
  renameIn, routineItem, routineItems, slotsOf, slotsOn, unplacedOf, UNKNOWN,
} from "./day.ts";
import { clear, dayStatus, historyOf, itemStatus, record, slotId, slotKey } from "./intake.ts";
import { articleFor, glanceFor, sheetFor, tipsFor } from "./literacy.ts";
import { confirmPatch } from "./planning-view.ts";
import { dueNow, nextReminders } from "./reminders.ts";
import { hydrate, type State } from "./store.ts";

const T = "2026-12-23";
const Q10 = "辅酶Q10";
const D3 = "Vitamin D3 2000 IU";

const apply = (s: State, patch: Partial<State>): State => adoptExtras({ ...s, ...patch });
function started(patch: Partial<State> = {}): State {
  const s = hydrate({ onboarded: true, routineSince: "2026-12-20", ...patch }, T);
  return { ...s, profile: { ...s.profile, remindersOn: true } };
}
const add = (s: State, name: string) => apply(s, { extras: [...s.extras, name] });
const idOf = (s: State, name: string) => { const id = customIds(s).find((k) => s.items[k].name === name); assert.ok(id, `${name} has an item`); return id; };
const place = (s: State, id: string, to: "morning" | "afternoon" | "evening") => apply(s, moveSupplement(s, id, to, T));

test("a typed name becomes an item with a stable id and nothing known about it", () => {
  const s = add(add(started(), Q10), D3);
  const [a, b] = customIds(s);
  assert.equal(a, "extra-1");
  assert.equal(b, "extra-2");
  assert.equal(isKnown(a), false);
  const it = routineItem(s, a)!;
  assert.deepEqual({ name: it.name, known: it.known, placed: it.placed, moment: it.moment, verified: it.verified, amountText: it.amountText },
    { name: Q10, known: false, placed: false, moment: null, verified: false, amountText: "" });
  assert.equal(s.items[a].amount, 0);
  assert.equal(routineItems(s).length, 7);
  assert.deepEqual(routineItems(s).filter((x) => !x.known).map((x) => x.name), [Q10, D3]);
});

test("without a chosen time it is listed as not placed, never dropped and never placed for the person", () => {
  const s = add(started(), Q10);
  const id = idOf(s, Q10);
  assert.deepEqual(unplacedOf(s).map((x) => x.id), [id]);
  assert.equal(dayOf(s).some((m) => m.entries.some((e) => e.id === id)), false);
  assert.deepEqual(placementOf(s, id), { current: [], options: ["morning", "afternoon", "evening", "bedtime"], reason: UNKNOWN.reason });
});

test("once placed it sits in dayOf and the slots, in the moment the person chose, with no amount", () => {
  let s = add(started(), Q10);
  const id = idOf(s, Q10);
  s = place(s, id, "afternoon");
  assert.deepEqual(unplacedOf(s), []);
  const m = dayOf(s).find((x) => x.id === "afternoon")!;
  const e = m.entries.find((x) => x.id === id)!;
  assert.deepEqual(e, { id, amount: 0, kind: "flex", reason: UNKNOWN.reason });
  assert.ok(slotsOf(s).some((x) => x.id === id && x.momentId === "afternoon" && x.time === m.time));
  // The samples are where they were.
  assert.deepEqual(dayOf(started()).flatMap((x) => x.entries.map((k) => `${x.id}:${k.id}`)), dayOf(s).flatMap((x) => x.entries.filter((k) => isKnown(k.id)).map((k) => `${x.id}:${k.id}`)));
});

test("a typed supplement alone opens a moment of its own, at the time the meal answers give", () => {
  let s = started();
  s = apply(s, { items: Object.fromEntries(Object.entries(s.items).map(([k, it]) => [k, { ...it, included: false }])) });
  s = add(s, D3);
  s = place(s, idOf(s, D3), "evening");
  const day = dayOf(s);
  assert.equal(day.length, 1);
  assert.deepEqual({ id: day[0].id, time: day[0].time, label: day[0].label }, { id: "evening", time: "19:00", label: "晚饭后" });
});

test("its intake is recorded, undone and judged like any other", () => {
  let s = add(started(), Q10);
  const id = idOf(s, Q10);
  s = place(s, id, "morning");
  const slot = slotsOf(s).find((x) => x.id === id)!;
  const key = slotKey(slot.momentId, id);
  assert.equal(slotId(key), id);
  assert.equal(itemStatus(s.intake, T, slot, T, "09:00"), "due");
  for (const mark of ["taken", "skipped", "unsure"] as const) {
    const log = record(s.intake, T, key, mark, `${T}T09:05:00`, T);
    assert.equal(itemStatus(log, T, slot, T, "09:10"), mark);
    assert.deepEqual(clear(log, T, key), {});
  }
  const log = record(s.intake, T, key, "taken", `${T}T09:05:00`, T);
  assert.deepEqual(historyOf(log, id).map((r) => [r.date, r.momentId, r.record.mark]), [[T, "morning", "taken"]]);
  assert.equal(dayStatus(log, T, slotsOn({ ...s, intake: log }, T)), "partial");
  // A correction on a later day is marked as one.
  assert.equal(record(log, "2026-12-21", key, "skipped", "x", T)["2026-12-21"][key].edited, true);
});

test("moving it carries today's record along; earlier days keep theirs", () => {
  let s = add(started(), Q10);
  const id = idOf(s, Q10);
  s = place(s, id, "morning");
  s = { ...s, intake: record(record(s.intake, T, slotKey("morning", id), "taken", "a", T), "2026-12-22", slotKey("morning", id), "taken", "b", T) };
  s = place(s, id, "evening");
  assert.equal(s.items[id].moment, "evening");
  assert.deepEqual(Object.keys(s.intake[T]), [slotKey("evening", id)]);
  assert.deepEqual(Object.keys(s.intake["2026-12-22"]), [slotKey("morning", id)]);
  assert.deepEqual(placementOf(s, id).current, ["evening"]);
  assert.equal(historyOf(s.intake, id).length, 2);
  // Taking it out of the day again leaves it listed as not placed.
  s = apply(s, placeCustom(s, id, null));
  assert.deepEqual(unplacedOf(s).map((x) => x.id), [id]);
});

test("renaming keeps the id, the time and every record", () => {
  let s = add(started(), Q10);
  const id = idOf(s, Q10);
  s = place(s, id, "morning");
  s = { ...s, intake: record(s.intake, T, slotKey("morning", id), "taken", "a", T) };
  s = apply(s, renameIn(s, id, "  辅酶 Q10（爸爸的） "));
  assert.deepEqual(customIds(s), [id]);
  assert.equal(s.items[id].name, "辅酶 Q10（爸爸的）");
  assert.deepEqual(s.extras, ["辅酶 Q10（爸爸的）"]);
  assert.equal(s.items[id].moment, "morning");
  assert.equal(historyOf(s.intake, id).length, 1);
  assert.equal(reminderStateOf(s, T).items[id].name, "辅酶 Q10（爸爸的）");
  // Empty, unchanged or taken names change nothing.
  s = add(s, D3);
  assert.deepEqual(renameIn(s, id, " "), {});
  assert.deepEqual(renameIn(s, id, D3), {});
  // A sample can be renamed too, and stays a sample.
  assert.equal(apply(s, renameIn(s, "omega", "鱼油")).items.omega.name, "鱼油");
});

test("paused or archived, it leaves the day and the reminders but keeps its history", () => {
  let s = add(started(), Q10);
  const id = idOf(s, Q10);
  s = place(s, id, "afternoon");
  s = { ...s, intake: record(s.intake, "2026-12-22", slotKey("afternoon", id), "taken", "a", T) };
  for (const life of ["paused", "archived"] as const) {
    const off = { ...s, profile: { ...s.profile, lifecycle: { [id]: life } } };
    assert.equal(slotsOf(off).some((x) => x.id === id), false);
    assert.equal(nextReminders(reminderStateOf(off, T), { date: T, time: "15:40" }).some((r) => r.items.includes(id)), false);
    assert.equal(routineItem(off, id)!.lifecycle, life);
    assert.equal(historyOf(off.intake, id).length, 1);
    assert.deepEqual(unplacedOf({ ...off, items: { ...off.items, [id]: { ...off.items[id], moment: null } } }), []);
  }
});

test("reminders name it with the others, and leave it out once it is recorded", () => {
  let s = add(started(), Q10);
  const id = idOf(s, Q10);
  s = place(s, id, "afternoon");
  s = { ...s, profile: { ...s.profile, ...confirmPatch(s, routineItems(s).map((x) => x.id), "daily", T) } };
  const now = { date: T, time: "15:30" };
  const due = dueNow(nextReminders(reminderStateOf(s, T), now), now).find((r) => r.momentId === "afternoon")!;
  assert.ok(due.items.includes(id));
  assert.ok(due.body.includes(Q10));
  // The preview shows the next reminder: put it in the first moment of the day to see it there.
  const early = place(s, id, "morning");
  const preview = previewReminder(early, { date: T, time: "07:00" }, false)!;
  assert.ok(preview.reminder.items.includes(id));
  assert.ok(preview.reminder.body.includes(Q10));
  assert.equal(previewReminder(early, { date: T, time: "07:00" }, true)!.reminder.body.includes(Q10), false);
  const done = { ...s, intake: record(s.intake, T, slotKey("afternoon", id), "unsure", "a", T) };
  assert.equal(nextReminders(reminderStateOf(done, T), now).some((r) => r.items.includes(id)), false);
});

test("ids survive a reload, and old saved data (bare names, time under overrides) is adopted", () => {
  let s = add(add(started(), Q10), D3);
  s = place(s, idOf(s, D3), "evening");
  const again = hydrate(JSON.parse(JSON.stringify(s)) as Partial<State>, T);
  assert.deepEqual(customIds(again), customIds(s));
  assert.deepEqual(again.items, s.items);
  assert.equal(adoptExtras(again), again);
  // The shape onboarding-2 used to save.
  const old = hydrate({ onboarded: true, extras: [Q10, D3, Q10, " "], overrides: { [`extra:${Q10}`]: "morning" } as State["overrides"] }, T);
  assert.deepEqual(old.extras, [Q10, D3]);
  assert.equal(old.items[idOf(old, Q10)].moment, "morning");
  assert.equal(old.items[idOf(old, D3)].moment, null);
  assert.equal(`extra:${Q10}` in old.overrides, false);
  // Data from before typed supplements existed loads untouched.
  assert.deepEqual(customIds(hydrate({ onboarded: true }, T)), []);
});

test("removing one keeps its records nameable, and its number is not given to the next one", () => {
  let s = add(started(), Q10);
  const id = idOf(s, Q10);
  s = place(s, id, "morning");
  s = { ...s, intake: record(s.intake, T, slotKey("morning", id), "taken", "a", T) };
  s = apply(s, { extras: [] });
  assert.deepEqual(customIds(s), []);
  assert.equal(routineItem(s, id)!.name, Q10);
  assert.equal(dayOf(s).some((m) => m.entries.some((e) => e.id === id)), false);
  s = add(s, D3);
  assert.equal(idOf(s, D3), "extra-2");
  // One that was never recorded simply goes.
  s = apply(s, { extras: [] });
  assert.equal("extra-2" in s.items, false);
  // Added again by name, the first one comes back with its history.
  s = add(s, Q10);
  assert.equal(idOf(s, Q10), id);
});

test("nothing is made up about an unknown supplement, and no wording reassures", () => {
  let s = add(started(), Q10);
  const id = idOf(s, Q10);
  s = place(s, id, "morning");
  assert.equal(glanceFor(id), null);
  assert.equal(sheetFor(id), null);
  assert.equal(articleFor(id), null);
  assert.deepEqual(tipsFor([id]), []);
  const item = routineItem(s, id)!;
  assert.equal(item.verified, false);
  assert.equal(item.amountText, "");
  assert.equal(dayOf(s).flatMap((m) => m.entries).find((e) => e.id === id)!.amount, 0);
  const text = Object.values(UNKNOWN).join(" ");
  for (const bad of ["安全", "放心", "没问题", "可以一起", "不要紧", "建议吃", "每天吃", "每次吃", "补上", "补吃"]) assert.equal(text.includes(bad), false, bad);
  assert.ok(UNKNOWN.purpose.includes("还没查过"));
  assert.ok(UNKNOWN.questions.includes("问药师"));
});
