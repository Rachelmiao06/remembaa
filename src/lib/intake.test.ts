import test from "node:test";
import assert from "node:assert/strict";
import { clear, dayStatus, historyOf, itemStatus, lastDays, nextSlot, record, shiftDate, slotKey, type IntakeLog, type Slot } from "./intake.ts";
import { initialProfile, isActive, monthsSince, reviewAfterChange, unchecked } from "./profile.ts";
import { hydrate, medPatch, type State } from "./store.ts";
import {
  closeReminder, dayOf, deliverDue, moveSupplement, openReminders, placementOf, previewReminder,
  reminderDayOf, reminderStateOf, routineItems, scheduledOn, slotsOf, slotsOn, snoozeMoment,
} from "./day.ts";
import { confirmPatch } from "./planning-view.ts";
import { DEFAULT_QUIET_AFTER, STRINGS, emptyLedger, nextReminders } from "./reminders.ts";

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

// ---------------------------------------------------------------------------
// The store's shape and the day helpers built on it: when the routine began,
// moving a supplement, and the reminder ledger.
// ---------------------------------------------------------------------------

function started(patch: Partial<State> = {}): State {
  const s = hydrate({ onboarded: true, routineSince: "2026-12-20" }, T);
  return { ...s, ...patch, profile: { ...s.profile, ...confirmPatch(s, routineItems(s).map((x) => x.id), "daily", T), remindersOn: true, ...patch.profile } };
}
const at = (time: string) => ({ date: T, time });
const apply = (s: State, patch: Partial<State> | null): State => ({ ...s, ...patch });

test("saved data from before the new fields loads with defaults", () => {
  const old = JSON.parse(JSON.stringify({ onboarded: false, breakfast: "07:30", profile: { remindersOn: true, goals: ["睡得好一点"] } })) as Partial<State>;
  const s = hydrate(old, T);
  assert.equal(s.breakfast, "07:30");
  assert.equal(s.reminderDay, null);
  assert.equal(s.routineSince, null);
  assert.equal(s.profile.remindersOn, true);
  assert.equal(s.profile.reminderPrivacy, false);
  assert.equal(s.profile.quietAfter, DEFAULT_QUIET_AFTER);
  assert.deepEqual(reminderDayOf(s, T), { date: T, ledger: emptyLedger(), open: {} });
});

test("an old routine without a start day begins at its first record, or today", () => {
  const withRecords = hydrate({ onboarded: true, intake: { "2026-12-18": { "morning:omega": { mark: "taken", at: "x" } }, "2026-12-21": {} } }, T);
  assert.equal(withRecords.routineSince, "2026-12-18");
  assert.equal(hydrate({ onboarded: true }, T).routineSince, T);
  assert.equal(hydrate({ onboarded: true, routineSince: "2026-12-01" }, T).routineSince, "2026-12-01");
});

test("a day before the routine began has nothing scheduled, so it is not unrecorded", () => {
  const s = started();
  assert.equal(scheduledOn(s, "2026-12-19"), false);
  assert.deepEqual(slotsOn(s, "2026-12-19"), []);
  assert.equal(dayStatus(s.intake, "2026-12-19", slotsOn(s, "2026-12-19")), "none");
  assert.equal(dayStatus(s.intake, "2026-12-20", slotsOn(s, "2026-12-20")), "unrecorded");
  // Sample data that never went through setup has no start day: every day is measured.
  assert.equal(scheduledOn(hydrate({}, T), "2020-01-01"), true);
});

test("a flexible supplement moves to an allowed moment and the day follows", () => {
  const s = started();
  assert.deepEqual(placementOf(s, "magnesium").options, ["morning", "afternoon", "evening", "bedtime"]);
  const moved = apply(s, moveSupplement(s, "magnesium", "morning", T));
  assert.deepEqual(placementOf(moved, "magnesium").current, ["morning"]);
  assert.ok(dayOf(moved).find((m) => m.id === "morning")?.entries.some((e) => e.id === "magnesium"));
  assert.ok(slotsOf(moved).some((x) => x.id === "magnesium" && x.momentId === "morning"));
  // The reminder for the morning now lists it.
  assert.ok(nextReminders(reminderStateOf(moved, T), at("07:00")).find((r) => r.momentId === "morning")?.items.includes("magnesium"));
});

test("a store page sets the starting time, not a fixed one, and the reason says whose words they are", () => {
  const s = started();
  const first = placementOf(s, "theanine");
  assert.deepEqual(first.current, ["afternoon"]);
  assert.deepEqual(first.options, ["morning", "afternoon", "evening", "bedtime"]);
  assert.match(first.reason, /^商品页面写空腹吃/);
  const moved = placementOf(apply(s, moveSupplement(s, "theanine", "evening", T)), "theanine");
  assert.deepEqual(moved.current, ["evening"]);
  assert.match(moved.reason, /商品页面写空腹吃，这个时间是你选的。吃法以瓶身标签为准/);
  // Twice a day has no single time to pick.
  assert.deepEqual(placementOf(s, "biosil").options, []);
  assert.deepEqual(moveSupplement(s, "biosil", "afternoon", T), {});
});

test("today's record moves with the supplement; earlier days keep theirs", () => {
  const rec = { mark: "taken" as const, at: "2026-12-22T19:05:00" };
  const s = started({ intake: { "2026-12-21": { "evening:magnesium": rec }, [T]: { "evening:magnesium": rec } } });
  const moved = apply(s, moveSupplement(s, "magnesium", "morning", T));
  assert.deepEqual(moved.intake[T], { "morning:magnesium": rec });
  assert.deepEqual(moved.intake["2026-12-21"], { "evening:magnesium": rec });
});

test("a due reminder is shown once, lists only what is left, and goes when nothing is", () => {
  let s = started();
  assert.equal(deliverDue(s, at("08:00")), null);
  s = apply(s, deliverDue(s, at("08:35")));
  assert.equal(s.reminderDay?.ledger.moments.morning?.delivered, 1);
  assert.equal(deliverDue(s, at("08:36")), null);
  let shown = openReminders(s, at("08:36"));
  assert.equal(shown.length, 1);
  assert.deepEqual(shown[0].items, ["multivitamin", "omega", "biosil"]);
  assert.match(shown[0].body, /这会儿有 3 样/);

  s = { ...s, intake: record(s.intake, T, "morning:omega", "taken", "x") };
  shown = openReminders(s, at("08:40"));
  assert.deepEqual(shown[0].items, ["multivitamin", "biosil"]);
  assert.match(shown[0].body, /还剩 2 样/);

  // "不确定" counts as recorded: nothing more about it.
  s = { ...s, intake: record(record(s.intake, T, "morning:multivitamin", "unsure", "x"), T, "morning:biosil", "skipped", "x") };
  assert.deepEqual(openReminders(s, at("08:45")), []);
  assert.equal(deliverDue(s, at("10:30")), null);
});

test("a snooze puts the reminder away and brings one back at that time, within the caps", () => {
  let s = started();
  s = apply(s, deliverDue(s, at("08:30")));
  s = apply(s, snoozeMoment(s, "morning", { kind: "later", minutes: 10 }, at("08:32")));
  assert.equal(s.reminderDay?.ledger.moments.morning?.laterUntil, "08:42");
  assert.deepEqual(openReminders(s, at("08:35")), []);
  assert.equal(deliverDue(s, at("08:41")), null);
  s = apply(s, deliverDue(s, at("08:42")));
  const back = openReminders(s, at("08:43"));
  assert.equal(back[0].kind, "snoozed");
  assert.match(back[0].body, /说好的过会儿/);
  assert.equal(s.reminderDay?.ledger.moments.morning?.delivered, 2);

  s = apply(s, closeReminder(s, "morning", T));
  assert.deepEqual(openReminders(s, at("08:44")), []);
  assert.equal(s.reminderDay?.ledger.moments.morning?.delivered, 2);
});

test("no reminder when switched off, in quiet time, or from another day's ledger", () => {
  const off = started({ profile: { ...initialProfile(), remindersOn: false } });
  assert.equal(deliverDue({ ...off, profile: { ...off.profile, remindersOn: false } }, at("08:35")), null);

  let s = started();
  assert.equal(deliverDue(s, at("21:30")), null);
  s = apply(s, deliverDue(s, at("19:05")));
  assert.ok(openReminders(s, at("19:06")).length > 0);
  assert.deepEqual(openReminders(s, at("21:30")), []);
  const early = { ...s, profile: { ...s.profile, quietAfter: "19:00" } };
  assert.deepEqual(openReminders(early, at("19:06")), []);

  // Yesterday's ledger says nothing about today.
  const next = "2026-12-23";
  assert.deepEqual(reminderDayOf(s, next), { date: next, ledger: emptyLedger(), open: {} });
  assert.deepEqual(openReminders(s, { date: next, time: "08:00" }), []);
});

test("the preview shows the next reminder, with and without names", () => {
  const s = started();
  const plain = previewReminder(s, at("07:00"), false);
  assert.equal(plain?.day, "today");
  assert.equal(plain?.reminder.at, "08:30");
  assert.match(plain?.reminder.body ?? "", /鱼油/);
  const hidden = previewReminder(s, at("07:00"), true);
  assert.equal(hidden?.reminder.title, STRINGS.appName);
  assert.equal(hidden?.reminder.body, STRINGS.privacyBody);
  // Nothing left today: the first one of a new day.
  const late = previewReminder(s, at("22:00"), false);
  assert.equal(late?.day, "tomorrow");
  assert.equal(late?.reminder.at, "08:30");
  // It follows a move.
  const moved = apply(s, moveSupplement(s, "omega", "evening", T));
  assert.doesNotMatch(previewReminder(moved, at("07:00"), false)?.reminder.body ?? "", /鱼油/);
});

test("answers given during setup are not a change; later ones are", () => {
  const fresh = hydrate({}, T);
  const during = medPatch(fresh, { meds: "yes" });
  assert.deepEqual(during, { meds: "yes" });
  const done: State = { ...fresh, ...during, onboarded: true, routineSince: T };
  assert.deepEqual(medPatch(done, { meds: "yes" }).profile?.needsReview, []);
  assert.ok((medPatch(done, { thinner: "yes" }).profile?.needsReview.length ?? 0) > 0);
});
