import test from "node:test";
import assert from "node:assert/strict";
import { clear, dayStatus, historyOf, itemStatus, lastDays, nextSlot, record, shiftDate, slotKey, type IntakeLog, type Slot } from "./intake.ts";
import { initialProfile, isActive, monthsSince, reviewAfterChange, unchecked } from "./profile.ts";

const slots: Slot[] = [
  { momentId: "morning", id: "omega", time: "08:30" },
  { momentId: "morning", id: "multivitamin", time: "08:30" },
  { momentId: "evening", id: "magnesium", time: "19:00" },
];
const T = "2026-12-22";

test("an item with no record on a past day is unrecorded, not missed", () => {
  assert.equal(itemStatus({}, "2026-12-21", slots[0], T, "10:00"), "unrecorded");
});

test("today moves from upcoming to due to overdue", () => {
  assert.equal(itemStatus({}, T, slots[0], T, "08:00"), "upcoming");
  assert.equal(itemStatus({}, T, slots[0], T, "09:00"), "due");
  assert.equal(itemStatus({}, T, slots[0], T, "11:00"), "overdue");
});

test("a record keeps its actual time and can be undone", () => {
  let log: IntakeLog = record({}, T, slotKey("morning", "omega"), "taken", "2026-12-22T08:41:00");
  assert.equal(itemStatus(log, T, slots[0], T, "12:00"), "taken");
  assert.equal(log[T]["morning:omega"].at, "2026-12-22T08:41:00");
  log = clear(log, T, "morning:omega");
  assert.deepEqual(log, {});
});

test("a record added for an earlier day is marked as edited", () => {
  const log = record({}, "2026-12-20", "morning:omega", "taken", "2026-12-22T09:00:00", T);
  assert.equal(log["2026-12-20"]["morning:omega"].edited, true);
});

test("day status separates complete, partial, skipped, unrecorded and nothing scheduled", () => {
  let log: IntakeLog = {};
  assert.equal(dayStatus(log, T, []), "none");
  assert.equal(dayStatus(log, T, slots), "unrecorded");
  log = record(log, T, "morning:omega", "skipped", "x");
  assert.equal(dayStatus(log, T, slots), "skipped");
  log = record(log, T, "morning:multivitamin", "taken", "x");
  assert.equal(dayStatus(log, T, slots), "partial");
  log = record(record(log, T, "morning:omega", "taken", "x"), T, "evening:magnesium", "taken", "x");
  assert.equal(dayStatus(log, T, slots), "complete");
});

test("unsure is never counted as taken", () => {
  const log = slots.reduce((l, s) => record(l, T, slotKey(s.momentId, s.id), "unsure", "x"), {} as IntakeLog);
  assert.equal(dayStatus(log, T, slots), "unrecorded");
});

test("seven days end on today and cross a month", () => {
  assert.deepEqual(lastDays("2026-12-02", 3), ["2026-11-30", "2026-12-01", "2026-12-02"]);
  assert.equal(shiftDate("2026-12-31", 1), "2027-01-01");
});

test("history of one supplement is newest first and needs no current routine", () => {
  let log = record({}, "2026-12-20", "morning:omega", "taken", "2026-12-20T08:00:00");
  log = record(log, T, "morning:omega", "skipped", "2026-12-22T08:00:00");
  log = record(log, T, "evening:magnesium", "taken", "2026-12-22T19:00:00");
  assert.deepEqual(historyOf(log, "omega").map((h) => h.date), [T, "2026-12-20"]);
});

test("the next slot is the earliest one without a record", () => {
  const log = record(record({}, T, "morning:omega", "taken", "x"), T, "morning:multivitamin", "taken", "x");
  assert.equal(nextSlot(log, T, slots)?.id, "magnesium");
});

test("a new medicine answer flags only the supplements it touches", () => {
  const sup = [{ id: "omega", asks: ["thinner" as const] }, { id: "theanine", asks: ["bp" as const] }, { id: "biosil", asks: [] }];
  const none = { meds: "yes" as const, thinner: "no" as const, bp: "no" as const };
  assert.deepEqual(reviewAfterChange(none, { ...none, bp: "yes" }, sup), ["theanine"]);
  assert.deepEqual(reviewAfterChange({ ...none, meds: "no" }, none, sup), ["omega", "theanine"]);
  assert.deepEqual(reviewAfterChange(none, none, sup), []);
});

test("a skipped question says what was not checked", () => {
  assert.equal(unchecked({ meds: null, thinner: null, bp: null }).length, 1);
  assert.equal(unchecked({ meds: "no", thinner: null, bp: null }).length, 0);
  assert.equal(unchecked({ meds: "yes", thinner: null, bp: "no" }).length, 1);
});

test("profile defaults: sharing off, items active, months counted", () => {
  const p = initialProfile();
  assert.equal(p.sharing.on, false);
  assert.equal(isActive(p, "omega"), true);
  assert.equal(monthsSince("2026-06", "2026-12-22"), 6);
  assert.equal(monthsSince("", "2026-12-22"), null);
});
