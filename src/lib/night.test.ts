// 睡前 across midnight: one day, one group, one reminder, in the page, the web notifications and what the iPhone app is given.
import assert from "node:assert/strict";
import { test } from "node:test";
import { withAnswers, type Answer } from "../native/merge.ts";
import { bedRing, nextRing, planForPhone, silentTimes, withLock } from "../native/plan.ts";
import { minuteOf, ringsFor } from "../push/rings.ts";
import { firstAt, toCalendar } from "./alarm-export.ts";
import { dayOf, moveSupplement, openReminders, reminderStateOf, routineItems, slotsOn } from "./day.ts";
import { itemStatus } from "./intake.ts";
import { bedMoment, dayInForce, realOf, wall } from "./night.ts";
import type { ScheduleRule } from "./plan-schedule.ts";
import { confirmPatch } from "./planning-view.ts";
import { nextReminders, snoozeChoices } from "./reminders.ts";
import { deliverDue } from "./day.ts";
import { hydrate, type State } from "./store.ts";

const T = "2026-12-23", N = "2026-12-24";
/** Theanine alone before bed, every day confirmed, reminders on, quiet from 21:30. */
function base(bedtime: string | null = "00:15"): State {
  const s = hydrate({ onboarded: true, routineSince: "2026-12-01" }, T);
  const p: State = { ...s, bedtime, profile: { ...s.profile, remindersOn: true, quietAfter: "21:30", ...withLock("names") } };
  const c: State = { ...p, profile: { ...p.profile, ...confirmPatch(p, routineItems(p).map((x) => x.id), "daily", T) } };
  return { ...c, ...moveSupplement(c, "theanine", "bedtime", T) };
}
const withRule = (s: State, rule: ScheduleRule): State => ({ ...s, profile: { ...s.profile, plans: { ...s.profile.plans, theanine: { schedule: [{ from: T, rule, source: "me" }] } } } });
const nights = (s: State) => planForPhone(s, T).groups.filter((g) => g.day >= T && g.moment === "bedtime").map((g) => g.day);
const bed = (s: State, day = T) => planForPhone(s, day).groups.find((g) => g.day === T && g.moment === "bedtime")!;

test("half an hour before the bedtime, also after midnight, never before dinner is over", () => {
  assert.equal(bedMoment(null, "19:00"), "22:00");
  assert.equal(bedMoment("23:00", "19:00"), "22:30");
  assert.equal(bedMoment("00:15", "19:00"), "23:45");
  assert.equal(bedMoment("01:00", "19:00"), "24:30");
  assert.equal(bedMoment("19:00", "19:30"), "19:30");
  assert.equal(wall("24:30"), "00:30");
  assert.deepEqual(realOf("2026-12-31", "24:30"), { day: "2027-01-01", time: "00:30" });
});

test("a time of its own, apart from dinner", () => {
  const day = dayOf(base("23:00"));
  assert.equal(day.find((m) => m.id === "bedtime")!.time, "22:30");
  assert.notEqual(day.find((m) => m.id === "evening")?.time, "22:30");
});

test("the page stays on the evening before until 04:00, only when something was planned before bed", () => {
  const has = (s: State) => (d: string) => slotsOn(s, d).some((x) => x.momentId === "bedtime");
  assert.deepEqual(dayInForce({ today: N, hhmm: "00:20" }, has(base())), { today: T, hhmm: "24:20" });
  assert.deepEqual(dayInForce({ today: N, hhmm: "04:00" }, has(base())), { today: N, hhmm: "04:00" });
  assert.deepEqual(dayInForce({ today: N, hhmm: "00:20" }, () => false), { today: N, hhmm: "00:20" });
  const slot = slotsOn(base("01:00"), T).find((x) => x.momentId === "bedtime")!;
  assert.equal(itemStatus({}, T, slot, T, "23:50"), "upcoming");
  assert.equal(itemStatus({}, T, slot, T, "24:35"), "due");
});

test("in the page: shown after the quiet hour, once, and over an hour later; the evening stays quiet", () => {
  const s = base();
  const at = (time: string) => nextReminders(reminderStateOf(s, T), { date: T, time }).filter((r) => r.kind !== "family-message").map((r) => r.momentId);
  assert.ok(at("22:00").every((m) => m === "bedtime"));
  assert.ok(at("23:50").includes("bedtime"));
  assert.deepEqual(at("24:50"), []);
  const shown: State = { ...s, ...deliverDue(s, { date: T, time: "24:05" }) };
  assert.ok(openReminders(shown, { date: T, time: "24:10" }).some((r) => r.momentId === "bedtime"));
  assert.deepEqual(openReminders(shown, { date: T, time: "24:46" }), []);
});

test("put off across midnight, and not past its end", () => {
  const st = reminderStateOf(base(), T);
  assert.ok(snoozeChoices(st, "bedtime", { date: T, time: "23:50" }).length > 0);
  assert.deepEqual(snoozeChoices(st, "bedtime", { date: T, time: "24:44" }), []);
});

test("web: one push at the real instant, no second one an hour later", () => {
  const rings = ringsFor(planForPhone(base("01:00"), T), minuteOf(T, "00:00")).filter((r) => r.moment === "bedtime" && r.day === T);
  assert.deepEqual(rings.map((r) => [r.kind, r.at]), [["due", minuteOf(N, "00:30")]]);
});

test("a snooze from the lock screen after midnight keeps the evening's day", () => {
  const at = new Date(2026, 11, 24, 0, 5).toISOString();
  const answer: Answer = { uid: "1", kind: "snooze", day: T, moment: "bedtime", ids: [], at, until: "24:20", count: 1 };
  const s: State = { ...base(), ...withAnswers(base(), [answer], N) };
  assert.equal(s.reminderDay!.date, T);
  assert.equal(bed(s, N).snooze?.until, "24:20");
  assert.equal(nextRing(planForPhone(s, N), { date: N, time: "00:10" })!.time, "00:20");
  const morning: State = { ...base(), reminderDay: { date: N, ledger: reminderStateOf(base(), N).ledger, open: {} } };
  assert.equal({ ...morning, ...withAnswers(morning, [answer], N) }.reminderDay!.date, N, "a new day that began is not overwritten");
  const old: Answer = { ...answer, moment: "evening", until: "20:20" };
  assert.equal({ ...base(), ...withAnswers(base(), [old], N) }.reminderDay?.date === T, false);
});

test("taken at 00:20 is recorded under the evening's day", () => {
  const at = new Date(2026, 11, 24, 0, 20).toISOString();
  const s: State = { ...base(), ...withAnswers(base(), [{ uid: "2", kind: "taken", day: T, moment: "bedtime", ids: ["theanine"], at }], N) };
  assert.ok(Object.keys(s.intake[T] ?? {}).some((k) => k.startsWith("bedtime")));
  assert.equal(s.intake[N], undefined);
});

test("pauses, weekdays and cycles count by the evening, also when the hour is after midnight", () => {
  const s = base("01:00");
  assert.deepEqual(nights(withRule(s, { kind: "cycle", start: T, on: 3, off: 2, cycles: null })).slice(0, 4), ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-28"]);
  assert.deepEqual(nights(withRule(s, { kind: "weekdays", days: [3] })).slice(0, 2), ["2026-12-23", "2026-12-30"]);
  assert.deepEqual(nights(withRule(s, { kind: "fixed", start: T, end: N })), [T, N]);
  assert.deepEqual(nights({ ...s, profile: { ...s.profile, lifecycle: { theanine: "paused" } } }), []);
  assert.deepEqual(nights(withRule(s, { kind: "unknown" })), []);
});

test("the settings say that it rings, and do not list it as silent", () => {
  assert.equal(bedRing(base(), T), "23:45");
  assert.ok(!silentTimes(base(), T).includes("23:45"));
  assert.equal(bedRing({ ...base(), profile: { ...base().profile, quietAfter: "23:59" } }, T), null);
});

test("the calendar file has the time on the wall", () => {
  const ics = toCalendar([{ id: "bedtime", time: "24:15" }], { origin: "https://x.test", now: "20261223T2000", instant: new Date(0) });
  assert.match(ics, /DTSTART:20261224T001500/);
  assert.match(ics, /00:15/);
  assert.equal(firstAt("00:15", "20261223T2000"), "20261224T0015");
});
