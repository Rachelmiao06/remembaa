import assert from "node:assert/strict";
import { test } from "node:test";
import { phonePlan } from "../lib/plan-notices.ts";
import type { ScheduleRule } from "../lib/plan-schedule.ts";
import { routineItems } from "../lib/day.ts";
import { confirmPatch } from "../lib/planning-view.ts";
import { hydrate, type State } from "../lib/store.ts";
import { withAnswers, type Answer } from "./merge.ts";
import { LOCKS, lockOf, notificationText, offersReminders, planForPhone, previewGroup, titleFor, withLock } from "./plan.ts";

const T = "2026-12-23";
/** As after setup, before anyone said which days. */
function unconfirmed(): State {
  const s = hydrate({ onboarded: true, routineSince: "2026-12-01" }, T);
  return { ...s, profile: { ...s.profile, remindersOn: true, reminderLock: "names" } };
}
const base = (): State => { const s = unconfirmed(); return { ...s, profile: { ...s.profile, ...confirmPatch(s, routineItems(s).map((x) => x.id), "daily", T) } }; };
const withRule = (s: State, id: string, rule: ScheduleRule): State => ({ ...s, profile: { ...s.profile, plans: { ...s.profile.plans, [id]: { schedule: [{ from: T, rule, source: "me" }] } } } });
const theanineDays = (s: State) => planForPhone(s, T).groups.filter((g) => g.day >= T && g.items.some((x) => x.id === "theanine")).map((g) => g.day);
const checked = (s: State, id: string): State => ({ ...s, items: { ...s.items, [id]: { ...s.items[id], sure: true, verified: true } } });

test("the same days, moments and supplements as the planning rules list", () => {
  const cases = [base(), withRule(base(), "theanine", { kind: "cycle", start: T, on: 3, off: 2, cycles: null }), withRule(base(), "theanine", { kind: "weekdays", days: [1, 4] }), withRule(base(), "omega", { kind: "unknown" })];
  for (const s of cases) {
    const mine = planForPhone(s, T).groups.filter((g) => g.day >= T && g.day < "2026-12-30").map((g) => [g.day, g.moment, g.time, g.items.map((x) => x.id)]);
    const theirs = phonePlan(s, { date: T, time: "00:00" }, 7).reminders.map((r) => [r.day, r.moment, r.time, r.items.map((x) => x.id)]);
    assert.deepEqual(mine, theirs);
  }
});

test("a schedule that is unknown, or only when needed, never reminds", () => {
  for (const kind of ["unknown", "as-needed"] as const) assert.deepEqual(theanineDays(withRule(base(), "theanine", { kind })), []);
  assert.deepEqual(planForPhone(unconfirmed(), T).groups, []);
});

test("a pause in a cycle, and a pause by hand, leave the plan", () => {
  assert.ok(!theanineDays(withRule(base(), "theanine", { kind: "cycle", start: T, on: 3, off: 2, cycles: null })).includes("2026-12-26"));
  const s = base();
  assert.deepEqual(theanineDays({ ...s, profile: { ...s.profile, lifecycle: { theanine: "paused" } } }), []);
});

test("off, in the sample, or before setup: nothing", () => {
  const s = base();
  for (const x of [{ ...s, demo: true }, { ...s, onboarded: false }, { ...s, profile: { ...s.profile, remindersOn: false } }]) assert.deepEqual(planForPhone(x, T).groups, []);
});

test("an amount goes over only when checked, and only then can it be completed in one press", () => {
  const item = (s: State) => planForPhone(s, T).groups.flatMap((g) => g.items).find((x) => x.id === "theanine")!;
  assert.deepEqual([item(base()).amount, item(base()).confirmed], [null, false]);
  const ok = item(checked(base(), "theanine"));
  assert.ok(ok.confirmed && ok.amount);
  const s = checked(base(), "theanine");
  assert.equal(item({ ...s, items: { ...s.items, theanine: { ...s.items.theanine, sure: false } } }).confirmed, false);
});

test("forms of address: never 妈, none for oneself", () => {
  const s = base();
  assert.equal(titleFor({ ...s, who: "other", callName: "妈" }, "morning"), "妈妈，早饭吃好了吗？");
  assert.equal(titleFor({ ...s, who: "other", callName: "妈咪" }, "evening"), "妈咪，晚饭吃好了吗？");
  assert.equal(titleFor({ ...s, who: "self", callName: "妈咪" }, "morning"), "早饭吃好了吗？");
});

const at = new Date(2026, 11, 23, 8, 41).toISOString();
const taken: Answer = { uid: "a", kind: "taken", day: T, moment: "morning", ids: ["omega", "multivitamin"], at };

test("an answer is recorded once, with the time of the press", () => {
  const s = { ...base(), ...withAnswers(base(), [taken, taken], T) };
  assert.deepEqual(s.intake[T], { "morning:omega": { mark: "taken", at }, "morning:multivitamin": { mark: "taken", at } });
  assert.deepEqual(withAnswers(s, [taken], T), {});
  /* Unticked in the app afterwards: handing the same answer over again does not bring it back. */
  assert.deepEqual(withAnswers({ ...s, intake: {} }, [taken], T), {});
});

test("what was recorded in the app stays, and an answer after midnight belongs to its own day", () => {
  const before = { ...base(), intake: { [T]: { "morning:omega": { mark: "skipped" as const, at: "x" } } } };
  assert.equal(withAnswers(before, [taken], T).intake![T]["morning:omega"].mark, "skipped");
  const late = new Date(2026, 11, 24, 0, 20).toISOString();
  const r = withAnswers(base(), [{ ...taken, moment: "evening", ids: ["magnesium"], at: late }], "2026-12-24").intake!;
  assert.deepEqual(r[T], { "evening:magnesium": { mark: "taken", at: late, edited: true } });
});

test("a snooze records nothing, and comes back in the plan", () => {
  const s = { ...base(), ...withAnswers(base(), [{ uid: "b", kind: "snooze", day: T, moment: "morning", ids: [], at, until: "08:56", count: 1 }], T) };
  assert.deepEqual(s.intake, {});
  const g = planForPhone(s, T).groups.find((x) => x.day === T && x.moment === "morning")!;
  assert.deepEqual([g.snooze, g.snoozesUsed, g.followUp], [{ until: "08:56" }, 1, "09:56"]);
});

test("reminders are offered only while off, not declined, and with something to remind of", () => {
  const off = (s: State): State => ({ ...s, profile: { ...s.profile, remindersOn: false } });
  assert.equal(offersReminders(off(base()), T), true);
  for (const s of [base(), off(unconfirmed()), { ...off(base()), phoneOfferOff: true }, { ...off(base()), demo: true }, { ...off(base()), onboarded: false }]) assert.equal(offersReminders(s, T), false);
});

test("nothing is sent before the person chose what the locked phone may show", () => {
  const never = (s: State): State => ({ ...s, profile: { ...s.profile, reminderLock: undefined } });
  assert.equal(lockOf(never(base()).profile), null);
  assert.deepEqual([planForPhone(never(base()), T).on, planForPhone(never(base()), T).groups.length], [false, 0]);
  assert.equal(offersReminders(never(base()), T), true, "on in a browser, never asked here");
  for (const lock of LOCKS) assert.equal(lockOf({ ...never(base()).profile, ...withLock(lock) }), lock);
  assert.equal(lockOf({ ...base().profile, reminderLock: "amounts", reminderPrivacy: true }), "nothing", "hidden in a browser stays hidden");
});

test("the three texts, and an unchecked amount in none of them", () => {
  const s = checked(base(), "multivitamin");
  const g = previewGroup(s, T, "00:00");
  assert.ok(g.items.some((x) => x.confirmed) && g.items.some((x) => !x.confirmed));
  const names = g.items.map((x) => x.name).join("、");
  assert.deepEqual(notificationText("names", g), { title: g.title, body: names });
  assert.deepEqual(notificationText("nothing", g), { title: "记得咩？", body: "该看看今天的安排啦" });
  const full = notificationText("amounts", g).body;
  assert.equal(full, names.replace("复合维生素", "复合维生素 1 片"));
  assert.equal((full.match(/\d/g) ?? []).length, 1);
});

test("without confirmed days the previews still use the person's own names, and nothing is planned", () => {
  assert.deepEqual(planForPhone(unconfirmed(), T).groups, []);
  assert.equal(offersReminders({ ...unconfirmed(), profile: { ...unconfirmed().profile, reminderLock: undefined } }, T), false);
  assert.ok(previewGroup(unconfirmed(), T, "00:00").items.length > 0);
});

/** Something the person added themselves, with its days confirmed and in the morning. */
function added(patch: Partial<State["items"][string]>): State {
  const s = base();
  const id = "extra-1";
  const item = { ...s.items.omega, name: "叶黄素", moment: "morning" as const, sure: true, verified: false, custom: true, ...patch };
  return withRule({ ...s, extras: [item.name], items: { ...s.items, [id]: item } }, id, { kind: "daily" });
}
const morningItem = (s: State) => planForPhone(s, T).groups.find((g) => g.day === T && g.moment === "morning")!.items.find((x) => x.id === "extra-1")!;

test("an added supplement's amount shows once it was checked, and never before", () => {
  const before = morningItem(added({ amountText: "2 粒" })), after = morningItem(added({ amountText: "2 粒", verified: true }));
  assert.deepEqual([before.amount, before.confirmed], [null, false]);
  assert.deepEqual([after.amount, after.confirmed], ["2 粒", true]);
  assert.equal(notificationText("amounts", { title: "", items: [before] }).body, "叶黄素");
  assert.equal(notificationText("amounts", { title: "", items: [after] }).body, "叶黄素 2 粒");
});

test("a changed amount, a new label or a check taken back gives another signature, so the reminder made before is replaced", () => {
  const sigs = [added({ amountText: "2 粒", verified: true }), added({ amountText: "3 粒", verified: true }), added({ amountText: "2 粒" }), added({ amountText: "2 粒", verified: true, name: "叶黄素 新标签" })].map((s) => morningItem(s).sig);
  assert.equal(new Set(sigs).size, sigs.length);
});
