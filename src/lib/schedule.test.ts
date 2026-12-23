import { test } from "node:test";
import assert from "node:assert/strict";
import { SUPPLEMENTS } from "./supplements.ts";
import { addMinutes, allowedMoments, buildDay, daysLeft, pillsPerDay, relevantFlags, type Answers } from "./schedule.ts";

const base: Answers = { meds: "no", thinner: null, bp: null, breakfast: "08:00", dinner: "18:30", skipsBreakfast: false };
const ids = (day: ReturnType<typeof buildDay>, m: string) => day.find((x) => x.id === m)?.entries.map((e) => e.id) ?? [];

test("default day has three moments and nine pills", () => {
  const day = buildDay(SUPPLEMENTS, base);
  assert.deepEqual(day.map((m) => m.id), ["morning", "afternoon", "evening"]);
  assert.equal(pillsPerDay(day), 9);
  assert.deepEqual(ids(day, "morning"), ["multivitamin", "omega", "biosil"]);
  assert.deepEqual(ids(day, "evening"), ["biosil", "magnesium"]);
  assert.equal(day[0].time, "08:30");
  assert.equal(day[2].time, "19:00");
});

test("skipping breakfast moves with-food items to dinner", () => {
  const day = buildDay(SUPPLEMENTS, { ...base, skipsBreakfast: true });
  assert.ok(ids(day, "evening").includes("omega"));
  assert.ok(ids(day, "evening").includes("magnesium"));
  assert.ok(!ids(day, "morning").includes("omega"));
  assert.equal(day[0].label, "上午");
});

test("an override moves a flexible item, and an invalid one is ignored", () => {
  const moved = buildDay(SUPPLEMENTS, base, { omega: "evening" });
  assert.ok(ids(moved, "evening").includes("omega"));
  const ignored = buildDay(SUPPLEMENTS, base, { theanine: "morning" });
  assert.deepEqual(ids(ignored, "afternoon"), ["theanine"]);
});

test("an empty moment disappears", () => {
  const day = buildDay(SUPPLEMENTS.filter((s) => s.id !== "theanine"), base);
  assert.deepEqual(day.map((m) => m.id), ["morning", "evening"]);
});

test("allowed moments follow the food rule", () => {
  const omega = SUPPLEMENTS.find((s) => s.id === "omega")!;
  assert.deepEqual(allowedMoments(omega, base), ["morning", "evening"]);
  assert.deepEqual(allowedMoments(omega, { ...base, skipsBreakfast: true }), ["evening"]);
});

test("flags depend on the medicine answers", () => {
  const omega = SUPPLEMENTS.find((s) => s.id === "omega")!;
  assert.deepEqual(relevantFlags(omega.flags, base), { checked: true, flags: [] });
  assert.equal(relevantFlags(omega.flags, { ...base, meds: "yes", thinner: "yes" }).flags.length, 1);
  assert.equal(relevantFlags(omega.flags, { ...base, meds: "yes", thinner: "no" }).flags.length, 0);
  assert.equal(relevantFlags(omega.flags, { ...base, meds: "yes", thinner: null }).flags.length, 1);
  const skipped = relevantFlags(omega.flags, { ...base, meds: null });
  assert.equal(skipped.checked, false);
  assert.equal(skipped.flags.length, 1);
});

test("time and supply arithmetic", () => {
  assert.equal(addMinutes("23:45", 30), "00:15");
  assert.equal(daysLeft(90, 3, 1), 30);
  assert.equal(daysLeft(90, 1, 2), 45);
});
