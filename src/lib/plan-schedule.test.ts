// Which days a plan covers, what that does to records and reminders, and what it must never do.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { phonePlanExamples } from "./phone-plan.examples.ts";
import { afterChange, needsSchedule, notPlannedOn, routineItems, scheduleState, slotsOf, slotsOn, versionsOf } from "./day.ts";
import { dayStatus, record, slotKey } from "./intake.ts";
import { inPeriod, periodProblem, periodsOf } from "./plan.ts";
import { askOnPatch, aheadOf, noticesOn, openNotices, phonePlan, resumeQuestions, unevenMoments } from "./plan-notices.ts";
import { addDays, cycleDay, dayState, isDate, lastDay, nextActive, problemsOf, readVersions, turnsOf, withVersion, type ScheduleRule } from "./plan-schedule.ts";
import { confirmPatch, contextPatch, familyView, planOf, planPatch, schedulePatch } from "./planning-view.ts";
import { hydrate, type State } from "./store.ts";

const T = "2026-12-23"; // a Wednesday
const cycle = (p: Partial<Extract<ScheduleRule, { kind: "cycle" }>> = {}): ScheduleRule => ({ kind: "cycle", start: T, on: 5, off: 2, cycles: null, ...p });
function started(patch: Partial<State> = {}): State {
  const s = hydrate({ onboarded: true, routineSince: "2026-12-01", ...patch }, T);
  return { ...s, profile: { ...s.profile, remindersOn: true } };
}
const change = (s: State, profile: Partial<State["profile"]>, today = T) => afterChange(s, { ...s, profile: { ...s.profile, ...profile } }, today);
const plan = (s: State, id: string, rule: ScheduleRule, today = T) => change(s, schedulePatch(s, id, { rule, source: "me" }, today), today);
/** Every supplement confirmed as daily, as after the last setup step. */
const daily = (s: State, today = T) => change(s, confirmPatch(s, routineItems(s).map((x) => x.id), "daily", today), today);
const ids = (s: State, date: string) => new Set(slotsOn(s, date).map((x) => x.id));

test("a cycle: days on, days off, then again by itself, across the end of a month and a year", () => {
  const r = cycle();
  const line = Array.from({ length: 16 }, (_, i) => dayState(r, addDays(T, i))[0]).join("");
  assert.equal(line, "aaaaappaaaaappaa");
  assert.equal(dayState(r, "2026-12-22"), "before");
  assert.equal(nextActive(r, "2026-12-28"), "2026-12-30");
  assert.deepEqual(turnsOf(r, T, 9), [{ what: "start", date: T }, { what: "pause", date: "2026-12-28" }, { what: "resume", date: "2026-12-30" }]);
  assert.deepEqual(cycleDay(r, "2027-01-05"), { cycle: 2, day: 2, of: 2, part: "pause" });
});

test("a number of cycles ends on the last day of taking, not after another pause", () => {
  const r = cycle({ cycles: 2 });
  assert.equal(lastDay(r), "2027-01-03");
  assert.equal(dayState(r, "2027-01-03"), "active");
  assert.equal(dayState(r, "2027-01-04"), "done");
  assert.equal(turnsOf(r, "2027-01-01", 10).map((t) => t.what).join(), "end");
});

test("day counting does not depend on the zone, daylight saving or a leap day", () => {
  const zone = process.env.TZ;
  for (const tz of ["Asia/Shanghai", "America/New_York", "Europe/London"]) {
    process.env.TZ = tz;
    assert.equal(addDays("2027-03-13", 2), "2027-03-15");
    assert.equal(addDays("2028-02-28", 1), "2028-02-29");
    assert.equal(dayState({ kind: "weekdays", days: [0] }, "2027-03-14"), "active");
    assert.equal(dayState(cycle({ start: "2027-03-12", on: 2, off: 1 }), "2027-03-14"), "pause");
  }
  if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone;
});

test("nothing incomplete can be saved as a plan, and no length is filled in", () => {
  assert.deepEqual(problemsOf(cycle({ on: NaN, off: 0 })), ["on", "off"]);
  assert.deepEqual(problemsOf(cycle({ start: "", cycles: 0 })), ["start", "cycles"]);
  assert.deepEqual(problemsOf({ kind: "fixed", start: T, end: "2026-12-01" }), ["end-before-start"]);
  assert.deepEqual(problemsOf({ kind: "weekdays", days: [] }), ["days"]);
  assert.equal(isDate("2026-02-30"), false);
});

test("without a confirmed plan every day is as it always was; an end date alone changes nothing", () => {
  const s = started();
  assert.equal(slotsOn(s, T).length, slotsOf(s).length);
  const dated = change(s, planPatch(s, "omega", { kind: "fixed", plannedUntil: { date: "2026-12-20", setBy: "me" } }));
  assert.ok(ids(dated, T).has("omega"));
});

test("broken saved plans fall back to every day", () => {
  for (const schedule of [null, "x", [null], [{ from: T }], [{ from: T, rule: { kind: "cycle", start: T, on: 5 } }], [{ from: T, rule: { kind: "weekdays", days: 3 } }], [{ from: "soon", rule: { kind: "as-needed" } }], [{ from: T, rule: { kind: "other" } }]]) {
    assert.deepEqual(readVersions(schedule), []);
    const s = started();
    const odd = { ...s, profile: { ...s.profile, plans: { omega: { schedule } } } } as unknown as State;
    assert.ok(ids(odd, T).has("omega"));
  }
});

test("a pause day is not asked for, not reminded of and not unrecorded; a record made on it stays", () => {
  const s = plan(started(), "theanine", cycle());
  const off = "2026-12-28";
  assert.ok(ids(s, "2026-12-27").has("theanine"));
  assert.equal(ids(s, off).has("theanine"), false);
  assert.equal(notPlannedOn(s, off).find((x) => x.id === "theanine")?.state, "pause");
  const waiting = phonePlan(s, { date: T, time: "00:00" });
  const of = (day: string) => waiting.reminders.filter((r) => r.day === day).flatMap((r) => r.items.map((i) => i.id));
  assert.ok(of("2026-12-27").includes("theanine"));
  assert.equal(of(off).includes("theanine"), false);
  assert.ok(of("2026-12-30").includes("theanine"), "a confirmed cycle goes on by itself");
  const slot = slotsOf(s).find((x) => x.id === "theanine")!;
  const taken = { ...s, intake: record(s.intake, off, slotKey(slot.momentId, slot.id), "taken", `${off}T10:00:00.000Z`, off) };
  assert.ok(ids(taken, off).has("theanine"));
  assert.equal(notPlannedOn(taken, off).some((x) => x.id === "theanine"), false);
});

test("a day with nothing planned is a day without a plan, not an unrecorded one", () => {
  let s = started();
  for (const id of new Set(slotsOf(s).map((x) => x.id))) s = plan(s, id, { kind: "as-needed" });
  assert.equal(slotsOn(s, T).length, 0);
  assert.equal(dayStatus(s.intake, T, slotsOn(s, T)), "none");
  assert.deepEqual(phonePlan(s, { date: T, time: "00:00" }).reminders, []);
  assert.equal(notPlannedOn(s, T).every((x) => x.state === "as-needed"), true);
});

test("a changed plan leaves the days before it alone", () => {
  const first = plan(started(), "omega", { kind: "weekdays", days: [1, 3, 5] }, "2026-12-07");
  const next = plan(first, "omega", cycle(), T);
  for (let d = "2026-12-01"; d < T; d = addDays(d, 1)) assert.deepEqual(slotsOn(next, d), slotsOn(first, d), d);
  assert.equal(ids(next, "2026-12-08").has("omega"), false);
  assert.ok(ids(next, "2026-12-03").has("omega"), "before the first plan: every day");
  assert.equal(versionsOf(next, "omega").length, 2);
  assert.equal(withVersion(versionsOf(next, "omega"), { rule: { kind: "daily" }, source: "me" }, T).length, 2, "the same day: replaced");
});

test("a pause by hand keeps its days and never ends by itself, also when the app was closed", () => {
  const s = started();
  const paused = change(s, { lifecycle: { omega: "paused" } });
  assert.deepEqual(paused.profile.pauses, { omega: [{ from: T }] });
  const asked = change(paused, askOnPatch(paused, "omega", "2026-12-30"));
  assert.deepEqual(resumeQuestions(asked, "2026-12-29"), []);
  const later = "2027-01-20";
  assert.equal(resumeQuestions(asked, later)[0].askOn, "2026-12-30");
  assert.equal(ids(asked, later).has("omega"), false);
  assert.equal(phonePlan(asked, { date: later, time: "00:00" }).reminders.some((r) => r.items.some((i) => i.id === "omega")), false);
  const on = change(asked, { lifecycle: { omega: "active" } }, later);
  assert.equal(on.profile.pauses?.omega[0].to, later);
  assert.equal(ids(on, "2027-01-10").has("omega"), false, "the days of the pause stay without it");
  assert.ok(ids(on, later).has("omega"));
  assert.deepEqual(resumeQuestions(on, later), []);
});

test("notices: the day before a pause, on a question's day, on the last day; each once, and never telling to take or stop", () => {
  let s = plan(started(), "omega", cycle({ cycles: 2 }));
  s = change(s, planPatch(s, "omega", { reviewOn: { date: "2026-12-25", setBy: "me" } }));
  const kinds = (d: string) => noticesOn(s, d).map((n) => n.kind).join();
  assert.equal(kinds("2026-12-27"), "pauseStarts");
  assert.equal(kinds("2026-12-25"), "review");
  assert.equal(kinds("2027-01-03"), "planEnds");
  assert.equal(kinds("2026-12-26"), "");
  const [n] = openNotices(s, "2026-12-27");
  assert.deepEqual(openNotices({ ...s, profile: { ...s.profile, seenNotices: [n.id] } }, "2026-12-27"), []);
  for (const d of ["2026-12-25", "2026-12-27", "2027-01-03"]) for (const x of noticesOn(s, d)) assert.doesNotMatch(x.title + x.body, /请服用|记得吃|停止服用|停用|恢复服用|补/);
  assert.deepEqual(noticesOn(change(s, { lifecycle: { omega: "paused" } }), "2026-12-27"), []);
});

test("the phone's list follows the plan at once, within its limit, and is empty with reminders off", () => {
  const now = { date: T, time: "00:00" };
  const s = daily(started());
  const had = phonePlan(s, now);
  assert.ok(had.reminders.length > 0 && had.reminders.length + had.notices.length <= 56);
  assert.equal(new Set(had.reminders.map((r) => r.id)).size, had.reminders.length);
  const fixed = plan(s, "theanine", { kind: "fixed", start: "2026-12-20", end: T });
  assert.equal(phonePlan(fixed, now).reminders.some((r) => r.day > T && r.items.some((i) => i.id === "theanine")), false);
  assert.deepEqual(phonePlan({ ...s, profile: { ...s.profile, remindersOn: false } }, now).reminders, []);
});

test("a moment that is not needed every day is never exported as a daily alarm", () => {
  const s = daily(started());
  assert.deepEqual(unevenMoments(s, T), []);
  assert.deepEqual(unevenMoments(plan(s, "theanine", cycle()), T), ["afternoon"]);
  assert.deepEqual(unevenMoments(plan(s, "omega", cycle()), T), [], "others in the morning are taken every day");
});

test("the plan reads as what was confirmed, and as ended after its last day", () => {
  const s = plan(started(), "omega", cycle({ cycles: 1 }));
  assert.equal(planOf(s, "omega", T).kind, "cyclical");
  assert.equal(planOf(s, "omega", T).plannedUntil?.date, "2026-12-27");
  assert.equal(planOf(s, "omega", "2026-12-28").status, "ended");
  assert.equal(aheadOf(s, T).map((a) => a.what).join(), "start,end");
});

test("period dates change no day, no reminder and no amount, and stay out of everything shared", () => {
  const s = plan(started(), "omega", cycle());
  const with_ = change(s, contextPatch(s, "menstruation", { periods: [{ start: "2026-12-20" }], clinicianNote: "随访铁蛋白" }, T));
  for (let i = -5; i < 30; i++) assert.deepEqual(slotsOn(with_, addDays(T, i)), slotsOn(s, addDays(T, i)));
  assert.deepEqual(with_.items, s.items);
  const now = { date: T, time: "00:00" };
  assert.deepEqual(phonePlan(with_, now), phonePlan(s, now));
  assert.equal(with_.profile.context.menstruation?.private, true);
  assert.deepEqual(familyView(with_, T), familyView(s, T));
  assert.doesNotMatch(JSON.stringify([phonePlan(with_, now), familyView(with_, T)]), /月经|经期|铁蛋白/);
});

test("period dates: only what was typed, nothing predicted, broken ones left out", () => {
  const list = [{ start: "2026-12-01", end: "2026-12-05" }, { start: "2026-12-20" }];
  assert.equal(inPeriod(list, "2026-12-05", T), true);
  assert.equal(inPeriod(list, "2026-12-06", T), false);
  assert.equal(inPeriod(list, "2026-12-24", T), false, "no day ahead");
  assert.equal(inPeriod(list, "2027-01-20", "2027-01-20"), false, "a forgotten end does not run on");
  assert.equal(periodProblem({ start: "2026-12-04", end: "2026-12-08" }, list, T), "overlap");
  assert.equal(periodProblem({ start: "2026-12-10", end: "2026-12-09" }, list, T), "end");
  assert.equal(periodProblem({ start: "2026-12-30" }, list, T), "future");
  assert.deepEqual(periodsOf({ menstruation: { updatedOn: T, private: true, periods: [null, { start: 3 }] as never } }), []);
});

test("a schedule nobody confirmed is never read as every day; every day for an unknown time is", () => {
  const s = plan(started(), "omega", { kind: "unknown" });
  assert.equal(ids(s, T).has("omega"), false);
  assert.equal(notPlannedOn(s, T).find((x) => x.id === "omega")?.state, "unconfirmed");
  assert.equal(phonePlan(s, { date: T, time: "00:00" }).reminders.some((r) => r.items.some((i) => i.id === "omega")), false);
  assert.ok(ids(plan(s, "omega", { kind: "daily", unsure: true }), T).has("omega"));
});

test("a kind written before schedules existed is not taken for every day: it waits to be confirmed", () => {
  const all = daily(started());
  const s = { ...all, profile: { ...all.profile, plans: { ...all.profile.plans, theanine: {} } } };
  for (const kind of ["as-needed", "unknown", "clinician-recurring"] as const) {
    const old = change(s, planPatch(s, "theanine", { kind }));
    assert.equal(needsSchedule(old, "theanine"), true);
    assert.equal(phonePlan(old, { date: T, time: "00:00" }).reminders.some((r) => r.items.some((i) => i.id === "theanine")), false);
    assert.deepEqual(unevenMoments(old, T), ["afternoon"]);
    assert.ok(ids(old, T).has("theanine"), "the day itself still shows it");
    assert.equal(needsSchedule(plan(old, "theanine", { kind: "daily" }), "theanine"), false);
  }
});

test("a routine from before schedules existed stays on Today, reminds of nothing, and is confirmed in one go", () => {
  const s = started();
  const now = { date: T, time: "00:00" };
  assert.deepEqual(slotsOn(s, T), slotsOf(s), "nothing disappears");
  assert.deepEqual(phonePlan(s, now).reminders, []);
  assert.equal(unevenMoments(s, T).length, 3, "no daily calendar alarm either");
  for (const x of routineItems(s)) assert.equal(scheduleState(s, x.id, T), "unconfirmed");
  const done = daily(s);
  for (const x of routineItems(done)) assert.equal(scheduleState(done, x.id, T), "due");
  assert.ok(phonePlan(done, now).reminders.length > 0);
  for (let d = "2026-12-01"; d < T; d = addDays(d, 1)) assert.deepEqual(slotsOn(done, d), slotsOn(s, d), d);
  assert.equal(scheduleState(started({ onboarded: false }), "omega", T), "due", "the demo is not asked");
});

test("scheduleState: one word for each kind of day", () => {
  const s = daily(started());
  const on = (rule: ScheduleRule, d: string) => scheduleState(plan(s, "omega", rule), "omega", d);
  assert.equal(on(cycle(), "2026-12-27"), "due");
  assert.equal(on(cycle(), "2026-12-28"), "off");
  assert.equal(on({ kind: "weekdays", days: [1] }, T), "off");
  assert.equal(on({ kind: "fixed", start: T, end: T }, "2026-12-24"), "off");
  assert.equal(on({ kind: "as-needed" }, T), "as-needed");
  assert.equal(on({ kind: "unknown" }, T), "unconfirmed");
  assert.equal(scheduleState(change(s, { lifecycle: { omega: "paused" } }), "omega", T), "off");
  assert.equal(scheduleState(s, "nobody", T), "off");
});

test("the examples given to the phone app are what the rules say today", () => {
  const saved = JSON.parse(readFileSync(new URL("../../docs/phone-plan-examples.json", import.meta.url), "utf8"));
  assert.deepEqual(saved, JSON.parse(JSON.stringify(phonePlanExamples())));
  const has = (i: number) => saved[i].plan.reminders.filter((r: { items: { id: string }[] }) => r.items.some((x) => x.id === "theanine")).map((r: { day: string }) => r.day.slice(5)).join();
  assert.equal(has(1), "12-23,12-24,12-25,12-28,12-29");
  assert.equal(has(2), "12-23,12-24");
  assert.equal(has(3) + has(4), "");
});
