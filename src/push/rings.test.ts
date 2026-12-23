import assert from "node:assert/strict";
import { test } from "node:test";
import { routineItems } from "../lib/day.ts";
import type { ScheduleRule } from "../lib/plan-schedule.ts";
import { confirmPatch } from "../lib/planning-view.ts";
import { hydrate, type State } from "../lib/store.ts";
import { planForPhone } from "../native/plan.ts";
import { minuteOf, ringsFor, timesOf } from "./rings.ts";

const T = "2026-12-23";
function base(): State {
  const s = hydrate({ onboarded: true, routineSince: "2026-12-01" }, T);
  const p = { ...s, profile: { ...s.profile, remindersOn: true, reminderLock: "amounts" as const } };
  return { ...p, profile: { ...p.profile, ...confirmPatch(p, routineItems(p).map((x) => x.id), "daily", T) } };
}
const from = minuteOf(T, "00:00");
const on = (s: State, day = T) => ringsFor(planForPhone(s, T), from).filter((r) => r.day === day);
const plan = (s: State, rule: ScheduleRule): State => routineItems(s).reduce((x, i) => ({ ...x, profile: { ...x.profile, plans: { ...x.profile.plans, [i.id]: { schedule: [{ from: T, rule, source: "me" }] } } } }), s);

test("one reminder per time of day, not per supplement, and one follow-up an hour later", () => {
  const morning = on(base()).filter((r) => r.moment === "morning");
  assert.deepEqual(morning.map((r) => r.kind), ["due", "followup"]);
  assert.equal(morning[1].at - morning[0].at, 60);
});

test("an unchecked amount is in no text", () => {
  for (const r of ringsFor(planForPhone(base(), T), from)) assert.doesNotMatch(r.body, /\d/);
});

test("a group that is recorded has no reminder left", () => {
  const s = base();
  const ids = planForPhone(s, T).groups.find((g) => g.day === T && g.moment === "morning")!.items.map((x) => x.id);
  const done = { ...s, intake: { [T]: Object.fromEntries(ids.map((id) => [`morning:${id}`, { mark: "taken" as const, at: "x" }])) } };
  assert.equal(on(done).some((r) => r.moment === "morning"), false);
  assert.equal(on(done, "2026-12-24").some((r) => r.moment === "morning"), true);
});

test("a cycle's pause, an unconfirmed schedule and reminders switched off give nothing", () => {
  const cycle = plan(base(), { kind: "cycle", start: T, on: 2, off: 3, cycles: null });
  assert.ok(on(cycle, "2026-12-24").some((r) => r.kind === "due"));
  assert.equal(on(cycle, "2026-12-25").some((r) => r.kind === "due"), false);
  assert.deepEqual(ringsFor(planForPhone(plan(base(), { kind: "unknown" }), T), from), []);
  const s = base();
  assert.deepEqual(ringsFor(planForPhone({ ...s, profile: { ...s.profile, remindersOn: false } }, T), from), []);
});

test("nothing from the quiet hour on", () => {
  const s = base();
  const early = { ...s, profile: { ...s.profile, quietAfter: "12:00" } };
  assert.ok(ringsFor(planForPhone(early, T), from).every((r) => r.time < "12:00"));
});

test("the list says once, at its end, that the app has to be opened", () => {
  const all = ringsFor(planForPhone(base(), T), from);
  assert.equal(all.filter((r) => r.kind === "end").length, 1);
  assert.equal(all.at(-1)!.kind, "end");
});

test("the server's list is bare numbers: later than now, sorted, each once", () => {
  const rings = ringsFor(planForPhone(base(), T), from);
  const now = minuteOf(T, "12:00");
  const times = timesOf([...rings, ...rings], now);
  assert.ok(times.every((t, i) => Number.isInteger(t) && t > now && (i === 0 || t > times[i - 1])));
  assert.ok(times.length < 200);
});
