import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HISTORY_LABEL, SOURCE_LABEL, STATUS_LABEL, SUPPLEMENTS, directionStatus, weakestStatus, withEvent,
  type Fact, type Provenance, type Supplement,
} from "./supplements.ts";
import {
  UPPER_LIMITS, addMinutes, allowedMoments, applicableQuestions, buildDay, constraintsFor, dailyAmount, daysLeft,
  ingredientTotals, pillsPerDay, planDay, relevantFlags, type Answers, type Item,
} from "./schedule.ts";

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

// --- Supplement intelligence -------------------------------------------------

const get = (id: string) => SUPPLEMENTS.find((s) => s.id === id)!;
const asItem = (s: Supplement, patch: Partial<Item> = {}): Item => ({ id: s.id, amount: s.amount, perDay: s.perDay, food: s.food, prefer: s.prefer, ...patch });
const known = <T,>(value: T, kind: Provenance["kind"] = "back-label"): Fact<T> => ({ value, status: "confirmed", source: { kind } });

test("flat fields and facts agree, and every fact names its source and status", () => {
  for (const s of SUPPLEMENTS) {
    assert.equal(s.amount, s.facts.amount.value);
    assert.equal(s.perDay, s.facts.perDay.value);
    assert.equal(s.food, s.facts.food.value);
    assert.equal(s.count, s.facts.count.value);
    assert.equal(s.claim, s.facts.claim.value);
    assert.equal(s.flags, s.questions);
    for (const f of [...Object.values(s.facts), ...s.ingredients.map((i) => i.perServing)]) {
      assert.ok(f.source.kind in SOURCE_LABEL);
      assert.ok(f.status in STATUS_LABEL);
      // Nobody checked the sample bottles, so nothing may claim to be confirmed.
      assert.equal(f.status, "unverified");
      if (f.value === null) assert.equal(f.source.kind, "not-read");
    }
    for (const q of s.questions) assert.ok(q.url.startsWith("https://") && q.condition.length > 0);
  }
});

test("unread amounts stay unknown instead of being invented", () => {
  const multi = get("multivitamin");
  assert.ok(multi.ingredients.length > 0);
  assert.ok(multi.ingredients.every((i) => i.perServing.value === null));
  assert.equal(directionStatus(multi), "unverified");
  assert.equal(weakestStatus(["confirmed", "sample", "unverified"]), "sample");
  assert.equal(weakestStatus(["confirmed"]), "confirmed");
});

test("per-serving trap: the label amount is for the serving, not for each capsule", () => {
  // Magnesium: 250 mg per 3 capsules. Fish oil: 1280 mg per 2 soft gels.
  assert.equal(dailyAmount(250, 3, 3, 1), 250);
  assert.equal(dailyAmount(1280, 2, 2, 1), 1280);
  assert.equal(dailyAmount(250, 3, 1, 2), (250 * 2) / 3);
  assert.equal(dailyAmount(null, 3, 3, 1), null);
  assert.equal(dailyAmount(250, null, 3, 1), null);
  assert.equal(dailyAmount(250, 0, 3, 1), null);

  const totals = ingredientTotals([asItem(get("magnesium")), asItem(get("omega"))], SUPPLEMENTS);
  const mg = totals.find((t) => t.key === "magnesium")!;
  const o3 = totals.find((t) => t.key === "omega3")!;
  assert.equal(mg.known, 250);
  assert.equal(o3.known, 1280);
  assert.equal(mg.compare, "not-above-limit");
  assert.equal(mg.status, "unverified");

  // One capsule instead of three is a third of the serving.
  const one = ingredientTotals([asItem(get("magnesium"), { amount: 1 })], SUPPLEMENTS)[0];
  assert.ok(Math.abs(one.known - 250 / 3) < 1e-9);
});

test("an overlap is computed across two products and compared with the published limit", () => {
  const multi: Supplement = {
    ...get("multivitamin"),
    ingredients: [{ key: "magnesium", nameZh: "镁", unit: "mg", perServing: known(120) }],
  };
  const profiles = [multi, get("magnesium")];
  const items = profiles.map((p) => asItem(p));
  const mg = ingredientTotals(items, profiles)[0];
  assert.equal(mg.shared, true);
  assert.equal(mg.known, 370);
  assert.deepEqual(mg.parts.map((p) => [p.id, p.daily]), [["multivitamin", 120], ["magnesium", 250]]);
  assert.equal(mg.limit?.limit, 350);
  assert.equal(mg.compare, "above-limit");
  assert.equal(mg.status, "unverified");
  assert.ok(mg.limit!.url.startsWith("https://ods.od.nih.gov/"));

  const plan = planDay(items, base, { profiles });
  assert.ok(plan.unresolved.some((i) => i.kind === "overlap-above-limit" && i.supplementIds.length === 2));

  // Units are converted before adding: 0.12 g written as 120000 mcg is the same 120 mg.
  const inMcg: Supplement = { ...multi, ingredients: [{ key: "magnesium", nameZh: "镁", unit: "mcg", perServing: known(120000) }] };
  assert.equal(ingredientTotals([asItem(get("magnesium")), asItem(inMcg)], [inMcg, get("magnesium")])[0].known, 370);
});

test("an unread amount means the overlap cannot be compared, never that it is fine", () => {
  const items = SUPPLEMENTS.map((s) => asItem(s));
  const totals = ingredientTotals(items, SUPPLEMENTS);
  const mg = totals.find((t) => t.key === "magnesium")!;
  assert.equal(mg.shared, true);
  assert.equal(mg.known, 250);
  assert.deepEqual(mg.unknownFrom, ["multivitamin"]);
  assert.equal(mg.compare, "cannot-compare");
  assert.equal(totals.find((t) => t.key === "theanine")!.compare, "no-limit-on-file");
  assert.equal(totals.find((t) => t.key === "vitamin-k")!.compare, "no-limit-established");
  // "Nothing found" must never read as "safe".
  for (const t of totals) assert.ok(!/安全|放心|没问题。$/.test(t.text.replace("不等于没问题", "")), t.text);
});

test("every upper limit has a number or an explicit null, a scope and a source", () => {
  assert.ok(UPPER_LIMITS.length <= 12);
  assert.equal(new Set(UPPER_LIMITS.map((l) => l.key)).size, UPPER_LIMITS.length);
  for (const l of UPPER_LIMITS) {
    assert.ok(l.limit === null || l.limit > 0);
    assert.ok(l.appliesTo.length > 0 && l.source.length > 0);
    assert.ok(l.url.startsWith("https://"));
  }
  assert.equal(UPPER_LIMITS.find((l) => l.key === "magnesium")!.limit, 350);
});

test("every upper limit says whether its number was read on a page, which page, and when", () => {
  for (const l of UPPER_LIMITS) {
    assert.equal(typeof l.verified, "boolean", l.key);
    if (l.verified) {
      assert.ok(l.readUrl !== null && l.readUrl.startsWith("https://"), `${l.key} needs the page that was read`);
      assert.match(l.checkedOn ?? "", /^\d{4}-\d{2}-\d{2}$/, l.key);
    } else {
      // Not read means not read: no page and no date may be claimed.
      assert.equal(l.readUrl, null, l.key);
      assert.equal(l.checkedOn, null, l.key);
    }
  }
  // ods.od.nih.gov refused automated reading, so it can never be the page that was read.
  assert.ok(UPPER_LIMITS.every((l) => l.readUrl === null || !l.readUrl.includes("ods.od.nih.gov")));
});

test("hard constraints, soft preferences and unresolved issues are told apart", () => {
  const rules = (id: string, a: Answers = base) => constraintsFor(asItem(get(id)), a, get(id)).map((c) => `${c.level}:${c.rule}`);
  assert.deepEqual(rules("theanine"), ["hard:empty-stomach"]);
  assert.deepEqual(rules("biosil"), ["hard:twice-daily"]);
  assert.deepEqual(rules("multivitamin"), ["soft:any-time"]);
  assert.deepEqual(rules("omega"), ["hard:with-food", "soft:meal-choice"]);
  assert.deepEqual(rules("omega", { ...base, skipsBreakfast: true }), ["hard:with-food", "hard:no-breakfast"]);

  // A hard constraint carries the status and source of the label fact behind it.
  const food = constraintsFor(asItem(get("theanine")), base, get("theanine"))[0];
  assert.equal(food.status, "unverified");
  assert.equal(food.source?.kind, "store-listing");
  const checked = constraintsFor(asItem(get("theanine"), { confirmed: true }), base, get("theanine"))[0];
  assert.equal(checked.status, "confirmed");

  const plan = planDay(SUPPLEMENTS.map((s) => asItem(s)), base, { profiles: SUPPLEMENTS });
  const kinds = (id: string) => plan.unresolved.filter((i) => i.supplementIds.includes(id)).map((i) => i.kind);
  assert.ok(kinds("biosil").includes("identity-uncertain"));
  assert.ok(kinds("omega").includes("direction-unverified"));
  assert.ok(kinds("omega").includes("back-label-not-read"));
  assert.ok(kinds("magnesium").includes("overlap-cannot-compare"));
  assert.equal(plan.reminderCount, 3);
  assert.deepEqual(plan.moments, buildDay(SUPPLEMENTS, base));

  const confirmed = planDay([asItem(get("omega"), { confirmed: true })], base, { profiles: SUPPLEMENTS });
  assert.ok(!confirmed.unresolved.some((i) => i.kind === "direction-unverified"));
});

test("the day uses the fewest reminder moments the hard constraints allow", () => {
  const pick = (...list: string[]) => list.map((id) => asItem(get(id)));
  // "Any time" joins the empty-stomach moment instead of opening a second one.
  const one = buildDay(pick("multivitamin", "theanine"), base);
  assert.deepEqual(one.map((m) => m.id), ["afternoon"]);
  assert.equal(one[0].entries.find((e) => e.id === "multivitamin")!.kind, "flex");
  // Two with-food items share one meal; the tie goes to the meal more of them preferred.
  const meal = buildDay(pick("multivitamin", "omega", "magnesium"), base);
  assert.deepEqual(meal.map((m) => m.id), ["morning"]);
  assert.match(meal[0].entries.find((e) => e.id === "magnesium")!.reason, /少记一次/);
  // Hard constraints are never traded for fewer moments.
  const hard = buildDay(pick("omega", "theanine"), base);
  assert.deepEqual(hard.map((m) => m.id), ["morning", "afternoon"]);
  // The person's own valid choice is fixed; the movable items gather around it.
  const chosen = buildDay(pick("multivitamin", "omega", "magnesium"), base, { magnesium: "evening" });
  assert.deepEqual(chosen.map((m) => m.id), ["evening"]);
  // Pinning the others too keeps both choices, even though it costs a moment.
  const both = buildDay(pick("omega", "magnesium"), base, { omega: "morning", magnesium: "evening" });
  assert.deepEqual(both.map((m) => m.id), ["morning", "evening"]);
  // Twice a day stays twice a day, and the rest gathers around it.
  const twice = buildDay(pick("biosil", "multivitamin", "magnesium"), base);
  assert.deepEqual(twice.map((m) => m.id), ["morning", "evening"]);
  // Same input, same day.
  assert.deepEqual(buildDay(SUPPLEMENTS, base), buildDay(SUPPLEMENTS, base));
  assert.deepEqual(buildDay([], base), []);
});

test("skipping the medicine question means nothing was checked", () => {
  const skipped = applicableQuestions(SUPPLEMENTS, { ...base, meds: null });
  const total = SUPPLEMENTS.reduce((n, s) => n + s.questions.length, 0);
  assert.equal(skipped.checked, false);
  assert.equal(skipped.questions.length, total);
  assert.ok(skipped.questions.every((q) => q.why === "nothing-checked"));
  assert.match(skipped.note, /什么都没核对/);

  const plan = planDay(SUPPLEMENTS.map((s) => asItem(s)), { ...base, meds: null }, { profiles: SUPPLEMENTS });
  assert.ok(plan.unresolved.some((i) => i.kind === "medicines-not-checked"));
  assert.equal(plan.unresolved.filter((i) => i.kind === "pharmacist-question").length, total);
});

test("pharmacist questions follow the answers, and none found is not called safe", () => {
  const none = applicableQuestions(SUPPLEMENTS, base);
  assert.equal(none.checked, true);
  assert.equal(none.questions.length, 0);
  assert.match(none.note, /不等于/);
  assert.ok(!/安全/.test(none.note));

  const ask = (a: Partial<Answers>) => applicableQuestions(SUPPLEMENTS, { ...base, ...a }).questions.map((q) => `${q.id}:${q.why}`);
  assert.deepEqual(ask({ meds: "yes", thinner: "yes", bp: "no" }), [
    "multivitamin-thinner:answered-yes", "omega-thinner:answered-yes", "magnesium-meds:answered-yes", "theanine-meds:answered-yes",
  ]);
  assert.deepEqual(ask({ meds: "unsure", thinner: "no", bp: "no" }), ["magnesium-meds:unsure", "theanine-meds:unsure"]);
  assert.deepEqual(ask({ meds: "yes", thinner: "no", bp: null }), [
    "magnesium-meds:answered-yes", "theanine-bp:not-answered", "theanine-meds:answered-yes",
  ]);
  // A contradictory "no medicines, but a blood thinner" still raises the blood-thinner questions.
  assert.deepEqual(ask({ meds: "no", thinner: "yes" }), ["multivitamin-thinner:answered-yes", "omega-thinner:answered-yes"]);
  // Each question keeps its source link and the supplement it belongs to.
  const q = applicableQuestions(SUPPLEMENTS, { ...base, meds: "yes", bp: "yes" }).questions.find((x) => x.id === "theanine-bp")!;
  assert.equal(q.supplementId, "theanine");
  assert.ok(q.url.includes("medlineplus.gov"));
});

test("history events are kept in date order without changing the original", () => {
  const start = [{ type: "started" as const, date: "2026-12-20" }];
  const next = withEvent(start, { type: "confirmed", date: "2026-12-01", note: "对过背面" });
  assert.deepEqual(next.map((e) => e.type), ["confirmed", "started"]);
  assert.equal(start.length, 1);
  assert.ok(next.every((e) => e.type in HISTORY_LABEL));
});
