import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HISTORY_LABEL, READ_QUESTION_URLS, SOURCE_LABEL, STATUS_LABEL, SUPPLEMENTS, directionStatus, weakestStatus, withEvent,
  type Fact, type Provenance, type Supplement,
} from "./supplements.ts";
import {
  ASSESSED_INTAKES, POPULATION_NOTE, UPPER_LIMITS, addMinutes, allowedMoments, applicableQuestions, buildDay, constraintsFor, dailyAmount, daysLeft, defaultMoments,
  ingredientTotals, pillsPerDay, planDay, relevantFlags, worthShowing, type Answers, type Item, type UpperLimit,
} from "./schedule.ts";
import { REFERENCE_VALUES } from "../evidence/values.ts";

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
  // A store page is where the default comes from. Her own choice stands, and the reason still says what the page says.
  const mine = buildDay(SUPPLEMENTS, base, { theanine: "morning" }).find((m) => m.id === "morning")!.entries.find((e) => e.id === "theanine")!;
  assert.equal(mine.kind, "flex");
  assert.match(mine.reason, /^商品页面写空腹吃，这个时间是你选的。吃法以瓶身标签为准/);
  // Once the direction itself was checked against the bottle it is a rule, and the reason names the bottle.
  const checked = buildDay(SUPPLEMENTS.map((s) => asItem(s, { directionConfirmed: true })), base, { theanine: "morning" });
  assert.deepEqual(ids(checked, "afternoon"), ["theanine"]);
  assert.match(checked.find((m) => m.id === "afternoon")!.entries[0].reason, /^瓶身写空腹吃/);
  // Without breakfast the morning is no meal: a with-food item is not put there.
  assert.ok(!ids(buildDay(SUPPLEMENTS, { ...base, skipsBreakfast: true }, { omega: "morning" }), "morning").includes("omega"));
});

test("an empty moment disappears", () => {
  const day = buildDay(SUPPLEMENTS.filter((s) => s.id !== "theanine"), base);
  assert.deepEqual(day.map((m) => m.id), ["morning", "evening"]);
});

test("the default follows the food rule, the choice only a checked direction", () => {
  const omega = SUPPLEMENTS.find((s) => s.id === "omega")!;
  assert.deepEqual(defaultMoments(omega, base), ["morning", "evening"]);
  assert.deepEqual(defaultMoments(omega, { ...base, skipsBreakfast: true }), ["evening"]);
  assert.deepEqual(allowedMoments(omega, base), ["morning", "afternoon", "evening", "bedtime"]);
  assert.deepEqual(allowedMoments(omega, { ...base, skipsBreakfast: true }), ["afternoon", "evening", "bedtime"]);
  assert.deepEqual(allowedMoments(asItem(omega, { directionConfirmed: true }), base), ["morning", "evening"]);
});

test("flags depend on the medicine answers", () => {
  const omega = SUPPLEMENTS.find((s) => s.id === "omega")!;
  assert.deepEqual(relevantFlags(omega.flags, base), { checked: true, flags: [] });
  // "No prescription medicines" leaves the flags that can concern self-bought medicines.
  assert.deepEqual(relevantFlags(get("theanine").flags, base).flags.map((f) => f.text), ["在吃安眠或镇静类的药（自己买的助眠药也算），先问医生或药师。"]);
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
  // 250 mg is exactly the European value and below the US one: a question, never "not above".
  assert.equal(mg.compare, "at-limit");
  assert.equal(mg.status, "unverified");

  // One capsule instead of three is a third of the serving.
  const one = ingredientTotals([asItem(get("magnesium"), { amount: 1 })], SUPPLEMENTS).find((t) => t.key === "magnesium")!;
  assert.ok(Math.abs(one.known - 250 / 3) < 1e-9);
});

test("an overlap is computed across two products and compared with the published limit", () => {
  const multi: Supplement = {
    ...get("multivitamin"),
    ingredients: [{ key: "magnesium", nameZh: "镁", unit: "mg", perServing: known(120) }],
  };
  const profiles = [multi, get("magnesium")];
  const items = profiles.map((p) => asItem(p));
  const mg = ingredientTotals(items, profiles).find((t) => t.key === "magnesium")!;
  assert.equal(mg.shared, true);
  assert.equal(mg.known, 370);
  assert.deepEqual(mg.parts.map((p) => [p.id, p.daily]), [["multivitamin", 120], ["magnesium", 250]]);
  assert.deepEqual(mg.limit?.values.map((v) => [v.place, v.value]), [["美国", 350], ["欧洲", 250]]);
  assert.equal(mg.compare, "above-limit");
  assert.equal(mg.exceeded.length, 2);
  assert.equal(mg.status, "unverified");
  assert.ok(mg.limit!.url.startsWith("https://ods.od.nih.gov/"));

  const plan = planDay(items, base, { profiles });
  assert.ok(plan.unresolved.some((i) => i.kind === "overlap-above-limit" && i.supplementIds.length === 2));

  // Units are converted before adding: 0.12 g written as 120000 mcg is the same 120 mg.
  const inMcg: Supplement = { ...multi, ingredients: [{ key: "magnesium", nameZh: "镁", unit: "mcg", perServing: known(120000) }] };
  assert.equal(ingredientTotals([asItem(get("magnesium")), asItem(inMcg)], [inMcg, get("magnesium")]).find((t) => t.key === "magnesium")!.known, 370);
});

test("an unread amount means the overlap cannot be compared, never that it is fine", () => {
  const items = SUPPLEMENTS.map((s) => asItem(s));
  const totals = ingredientTotals(items, SUPPLEMENTS);
  const mg = totals.find((t) => t.key === "magnesium")!;
  assert.equal(mg.shared, true);
  assert.equal(mg.known, 250);
  assert.deepEqual(mg.unknownFrom, ["multivitamin"]);
  // The part that was read already reaches one published value; the unread part can only add to it.
  assert.equal(mg.compare, "at-limit");
  assert.match(mg.text, /「复合维生素」里的含量还没读到，实际可能更多/);
  const third = ingredientTotals(items.map((i) => (i.id === "magnesium" ? { ...i, amount: 1 } : i)), SUPPLEMENTS).find((t) => t.key === "magnesium")!;
  assert.equal(third.compare, "cannot-compare");
  assert.match(third.text, /加不出总数/);
  assert.equal(totals.find((t) => t.key === "theanine")!.compare, "no-limit-on-file");
  assert.equal(totals.find((t) => t.key === "vitamin-k")!.compare, "no-limit-established");
  // "Nothing found" must never read as "safe".
  for (const t of totals) assert.ok(!/安全|放心|没问题。$/.test(t.text.replace("不等于没问题", "")), t.text);
});

test("every upper limit has a number or an explicit null, a scope and a source", () => {
  assert.ok(UPPER_LIMITS.length <= 16);
  assert.equal(new Set(UPPER_LIMITS.map((l) => l.key)).size, UPPER_LIMITS.length);
  for (const l of UPPER_LIMITS) {
    assert.ok(l.appliesTo.length > 0 && l.source.length > 0);
    assert.ok(l.url.startsWith("https://"));
    // F6: every value names its authority, year, scope and population.
    for (const v of l.values) {
      assert.ok(v.value > 0 && v.authority.length > 0 && v.place.length > 0 && v.counts.length > 0 && v.population.length > 0, l.key);
      assert.ok(v.year >= 1997 && v.year <= 2026, l.key);
      assert.ok(["supplemental", "added", "total"].includes(v.scope), l.key);
    }
  }
  assert.deepEqual(UPPER_LIMITS.find((l) => l.key === "magnesium")!.values.map((v) => v.value), [350, 250]);
  assert.deepEqual(UPPER_LIMITS.find((l) => l.key === "vitamin-b6")!.values.map((v) => v.value), [100, 12]);
  // EFSA set no upper limit for iron; its 40 mg is a different kind of number and is never worded as 上限.
  assert.equal(UPPER_LIMITS.find((l) => l.key === "iron")!.values[1].term, "reference-level");
  // F15: the US table that was read is a prepublication copy, and says so.
  for (const l of UPPER_LIMITS) for (const v of l.values.filter((x) => x.place === "美国")) assert.ok(v.provisional && v.edition.includes("预印稿"), l.key);
});

const totalOf = (key: string, nameZh: string, value: number, unit: "mg" | "mcg" = "mg", more: Partial<Supplement["ingredients"][number]> = {}) => {
  const p = withIngredient("theanine", key, nameZh, value, true, unit);
  const one: Supplement = { ...p, ingredients: [{ ...p.ingredients[0], ...more }] };
  return ingredientTotals([asItem(one)], [one]).find((t) => t.key === key)!;
};

test("every published number is the one in the evidence records, with the year of its own opinion", () => {
  for (const l of UPPER_LIMITS) {
    const rows = REFERENCE_VALUES.filter((v) => v.sumGroup === l.key && v.value !== null);
    assert.deepEqual(l.values.map((v) => [v.id, v.value, v.year, v.term]), rows.map((v) => [v.id, v.value, v.year, v.kind === "UL" ? "upper-limit" : "reference-level"]), l.key);
    assert.ok(rows.every((v) => v.unit === l.unit), l.key);
    if (l.values.length === 0) assert.ok(REFERENCE_VALUES.some((v) => v.sumGroup === l.key && v.kind === "no-UL"), `${l.key}: "none" is on record, not assumed`);
  }
  const year = (key: string) => UPPER_LIMITS.find((l) => l.key === key)!.values.find((v) => v.place === "欧洲")!.year;
  assert.deepEqual(["magnesium", "zinc", "selenium", "iron"].map(year), [2001, 2002, 2023, 2024]);
  for (const key of ["vitamin-a", "vitamin-e", "niacin", "selenium", "iodine"]) assert.ok(UPPER_LIMITS.some((l) => l.key === key), key);
});

test("iron: 40 mg is a level and not a limit; reaching it asks, and never says 上限", () => {
  const row = totalOf("iron", "铁", 42);
  assert.equal(row.compare, "over-reference");
  assert.equal(row.attention, true);
  assert.match(row.text, /高过欧洲的参考水平 40 毫克，没到美国的 45 毫克/);
  assert.match(row.text, /没有定上限，给的参考水平是 40 毫克/);
  assert.match(row.text, /问问药师/);
  assert.equal(totalOf("iron", "铁", 46).compare, "above-limit");
});

test("calcium: both US ages and Europe are named, because nobody was asked their age", () => {
  const row = totalOf("calcium", "钙", 2200);
  assert.equal(row.compare, "above-limit");
  assert.deepEqual(row.limit!.values.map((v) => [v.place, v.value]), [["美国（19 到 50 岁）", 2500], ["美国（51 岁以上）", 2000], ["欧洲", 2500]]);
  assert.match(row.text, /高过美国（51 岁以上）的 2000 毫克，没到美国（19 到 50 岁）的 2500 毫克，没到欧洲的 2500 毫克/);
});

test("magnesium: whose weight the label prints is asked until it is known", () => {
  const ask = /镁本身的重量，还是整个化合物的重量/;
  assert.match(totalOf("magnesium", "镁", 300).text, ask);
  assert.doesNotMatch(totalOf("magnesium", "镁", 300, "mg", { basis: "elemental" }).text, ask);
  assert.doesNotMatch(totalOf("vitamin-b6", "维生素 B6", 50).text, ask);
});

test("folate in DFE is never compared as micrograms, and a large figure is still a question", () => {
  const small = totalOf("folate", "叶酸", 200, "mcg", { labelUnit: "mcg DFE" });
  assert.equal(small.compare, "cannot-compare");
  assert.equal(small.attention, false);
  assert.match(small.text, /DFE/);
  const large = totalOf("folate", "叶酸", 1200, "mcg", { labelUnit: "mcg DFE" });
  assert.equal(large.compare, "cannot-compare");
  assert.equal(large.attention, true);
  assert.match(large.text, /问问药师/);
  assert.doesNotMatch(large.text, /高过|超过/);
  assert.equal(totalOf("folate", "叶酸", 1200, "mcg").compare, "above-limit");
  // A routine made before the unit was on file keeps the old copy: the number still means DFE.
  const multi = get("multivitamin");
  const old: Supplement = { ...multi, facts: { ...multi.facts, servingUnits: known(1) }, ingredients: [{ key: "folate", nameZh: "叶酸（甲基叶酸）", unit: "mcg", perServing: known(1200) }] };
  assert.equal(ingredientTotals([asItem(old)], [old]).find((t) => t.key === "folate")!.compare, "cannot-compare");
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
  // F10: a direction read on a store listing is "listed", never "hard".
  assert.deepEqual(rules("theanine"), ["listed:empty-stomach"]);
  assert.deepEqual(rules("biosil"), ["listed:twice-daily"]);
  assert.deepEqual(rules("multivitamin"), ["soft:any-time"]);
  assert.deepEqual(rules("omega"), ["listed:with-food", "soft:meal-choice"]);
  assert.deepEqual(rules("omega", { ...base, skipsBreakfast: true }), ["listed:with-food", "listed:no-breakfast"]);

  // A listed constraint carries the status and source of the fact behind it, and says where it was read.
  const food = constraintsFor(asItem(get("theanine")), base, get("theanine"))[0];
  assert.equal(food.status, "unverified");
  assert.equal(food.source?.kind, "store-listing");
  assert.match(food.text, /^商品页面写/);
  // The tick on the capsule count confirms the count. The food rule stays unverified and listed.
  const ticked = constraintsFor(asItem(get("theanine"), { confirmed: true }), base, get("theanine"))[0];
  assert.equal(ticked.status, "unverified");
  assert.equal(ticked.level, "listed");
  assert.equal(get("theanine").facts.food.status, "unverified");
  // Only a direction checked against the bottle is hard.
  assert.equal(constraintsFor(asItem(get("theanine"), { directionConfirmed: true }), base, get("theanine"))[0].level, "hard");
  for (const sup of SUPPLEMENTS) for (const a of [base, { ...base, skipsBreakfast: true }]) for (const confirmed of [false, true]) {
    for (const k of constraintsFor(asItem(sup, { confirmed }), a, sup)) {
      if (k.source?.kind === "store-listing") assert.notEqual(k.level, "hard", `${sup.id}/${k.rule}`);
    }
  }
  // No reason in the day calls a listing direction a requirement of the label.
  for (const m of buildDay(SUPPLEMENTS, base)) for (const e of m.entries) assert.ok(!/说明写|说明要求/.test(e.reason), e.reason);

  const plan = planDay(SUPPLEMENTS.map((s) => asItem(s)), base, { profiles: SUPPLEMENTS });
  const kinds = (id: string) => plan.unresolved.filter((i) => i.supplementIds.includes(id)).map((i) => i.kind);
  assert.ok(kinds("biosil").includes("identity-uncertain"));
  assert.ok(kinds("omega").includes("direction-unverified"));
  assert.ok(kinds("omega").includes("back-label-not-read"));
  assert.ok(kinds("magnesium").includes("overlap-above-limit"));
  assert.ok(kinds("biosil").includes("questions-not-researched"));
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
  const researched = SUPPLEMENTS.filter((s) => s.questions.length > 0);
  // F8: "no prescription medicines" keeps the questions that can concern self-bought medicines, and says what was not asked.
  const none = applicableQuestions(researched, base);
  assert.equal(none.checked, true);
  assert.deepEqual(none.questions.map((q) => `${q.id}:${q.why}`), ["magnesium-otc:not-answered", "theanine-meds:not-answered"]);
  assert.match(none.note, /自己买的药/);
  assert.match(none.note, /没有问到/);
  assert.ok(!/安全|没有要特别带去问/.test(none.note));
  // A product whose questions are all about prescribed medicines: nothing matched, which is said as such.
  const omegaNo = applicableQuestions([get("omega")], base);
  assert.equal(omegaNo.questions.length, 0);
  assert.match(omegaNo.note, /不等于一起吃没问题/);
  assert.match(omegaNo.note, /自己买的药/);

  const ask = (a: Partial<Answers>) => applicableQuestions(SUPPLEMENTS, { ...base, ...a }).questions.map((q) => `${q.id}:${q.why}`);
  assert.deepEqual(ask({ meds: "yes", thinner: "yes", bp: "no" }), [
    "multivitamin-thinner:answered-yes", "omega-thinner:answered-yes", "magnesium-meds:answered-yes", "magnesium-otc:answered-yes", "theanine-meds:answered-yes",
  ]);
  assert.deepEqual(ask({ meds: "unsure", thinner: "no", bp: "no" }), ["magnesium-meds:unsure", "magnesium-otc:unsure", "theanine-meds:unsure"]);
  assert.deepEqual(ask({ meds: "yes", thinner: "no", bp: null }), [
    "magnesium-meds:answered-yes", "magnesium-otc:answered-yes", "theanine-bp:not-answered", "theanine-meds:answered-yes",
  ]);
  // A contradictory "no medicines, but a blood thinner" still raises the blood-thinner questions.
  assert.deepEqual(ask({ meds: "no", thinner: "yes" }), [
    "multivitamin-thinner:answered-yes", "omega-thinner:answered-yes", "magnesium-otc:not-answered", "theanine-meds:not-answered",
  ]);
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

// --- Regression tests for docs/research/06 (F1 to F15) as corrected by 09 -----

const REASSURING = /没有高过|没有超过上限|没有重叠|没有要特别带去问|没有要问的|暂时没有|可以放心/;
const withIngredient = (id: string, key: string, nameZh: string, value: number, confirmed = false, unit: "mg" | "mcg" = "mg"): Supplement => ({
  ...get(id),
  backLabelRead: confirmed,
  facts: confirmed ? { ...get(id).facts, servingUnits: known(get(id).facts.servingUnits.value ?? 1) } : get(id).facts,
  ingredients: [{ key, nameZh, unit, perServing: confirmed ? known(value) : { value, status: "unverified", source: { kind: "front-label" } } }],
});

test("F1: the 5 g EPA plus DHA figure is an assessed intake, never a limit, and total omega-3 is never compared", () => {
  assert.ok(!UPPER_LIMITS.some((l) => /omega|epa|dha/i.test(l.key)), "no omega entry among the upper limits");
  for (const x of ASSESSED_INTAKES) {
    assert.equal(x.limit, null);
    assert.deepEqual(x.keys, ["epa", "dha"]);
  }
  // Only total omega-3 on the label: nothing to compare with.
  const totalOnly: Supplement = { ...get("omega"), ingredients: get("omega").ingredients.filter((i) => i.key === "omega3") };
  for (const amount of [2, 8, 20]) {
    const rows = ingredientTotals([asItem(totalOnly, { amount })], [totalOnly]).filter((t) => t.compare !== "not-read");
    assert.deepEqual(rows.map((t) => [t.key, t.compare]), [["omega3", "cannot-compare"]]);
  }
  // With EPA and DHA read: one combined row, compared with nothing below the assessed range.
  const texts: string[] = [];
  for (const amount of [1, 2, 4, 8, 10, 12, 40]) {
    const rows = ingredientTotals([asItem(get("omega"), { amount })], SUPPLEMENTS).filter((t) => /omega|epa|dha/.test(t.key));
    assert.deepEqual(rows.map((t) => t.key), ["omega3", "epa-dha"]);
    const both = rows[1];
    assert.equal(both.known, (1100 * amount) / 2);
    assert.equal(both.limit, null);
    assert.equal(both.status, "unverified");
    assert.equal(both.compare, both.known > 5000 ? "above-assessed-range" : "no-limit-established");
    assert.equal(both.attention, both.known > 2000);
    // 5 g is only mentioned once the sum is beyond it: below it, the figure would read as headroom.
    assert.equal(/5 克/.test(both.text), both.known > 5000, both.text);
    texts.push(...rows.map((t) => t.text));
  }
  for (const text of texts) {
    // 上限 may only appear in the sentence that says the figure is not one.
    for (const sentence of text.split(/[。；]/)) if (sentence.includes("上限")) assert.match(sentence, /不是上限/, text);
    assert.ok(!REASSURING.test(text), text);
  }
});

test("F2: a total above a published value is returned and shown even when one product causes it, and even unverified", () => {
  const mg = get("magnesium");
  const rows = ingredientTotals([asItem(mg, { amount: 6 })], [mg]).filter(worthShowing);
  const row = rows.find((t) => t.key === "magnesium")!;
  assert.ok(row, "the row is in the list both screens render");
  assert.equal(row.shared, false);
  assert.equal(row.compare, "above-limit");
  assert.equal(row.known, 500);
  assert.equal(row.status, "unverified");
  assert.match(row.text, /还没对过瓶身/);
  assert.match(row.text, /已经高过这几个数字/);
  assert.match(row.text, /问问药师/);
  // The same row reaches the plan's unresolved list.
  assert.ok(planDay([asItem(mg, { amount: 6 })], base, { profiles: [mg] }).unresolved.some((i) => i.kind === "overlap-above-limit"));
  // Fish oil at 8 soft gels: shown, as a question for a doctor.
  const omega = ingredientTotals([asItem(get("omega"), { amount: 8 })], SUPPLEMENTS).filter(worthShowing).find((t) => t.key === "epa-dha")!;
  assert.match(omega.text, /房颤/);
  assert.match(omega.text, /问医生/);
});

test("F3: an unread label gets its own row, and an empty ingredient list never reads as nothing there", () => {
  const items = SUPPLEMENTS.map((s) => asItem(s));
  const rows = ingredientTotals(items, SUPPLEMENTS);
  const unread = rows.find((t) => t.key === "label:not-read")!;
  assert.equal(unread.compare, "not-read");
  assert.deepEqual(unread.parts.map((p) => p.id), ["multivitamin", "omega", "magnesium", "theanine"]);
  assert.match(unread.text, /「复合维生素」.*背面成分表都还没读，下面的对照不包括没读到的成分/);
  const empty = rows.find((t) => t.key === "label:empty:biosil")!;
  assert.match(empty.text, /「BioSil 胶原」还没读到任何成分，所以什么都没对照/);
  // Both are in what the screens list, for the whole routine and for each product alone.
  assert.ok(worthShowing(unread) && worthShowing(empty));
  for (const s of SUPPLEMENTS) {
    assert.ok(!s.backLabelRead);
    const own = ingredientTotals([asItem(s)], [s]).filter(worthShowing).filter((t) => t.compare === "not-read");
    assert.equal(own.length, 1, s.id);
    assert.ok(own[0].parts.some((p) => p.id === s.id));
  }
  for (const t of rows) assert.ok(!REASSURING.test(t.text), t.text);
  // A label that was read leaves no such row.
  const read: Supplement = { ...get("theanine"), backLabelRead: true };
  assert.ok(!ingredientTotals([asItem(read)], [read]).some((t) => t.compare === "not-read"));
});

test("F4: unverified, partial or food-inclusive numbers never produce a below statement", () => {
  // Every limit whose values count food: no row can be "not-above-limit", confirmed or not.
  for (const l of UPPER_LIMITS.filter((x) => x.values.some((v) => v.scope !== "supplemental"))) {
    for (const confirmed of [false, true]) {
      const p = withIngredient("theanine", l.key, l.nameZh, 1, confirmed, l.unit);
      const row = ingredientTotals([asItem(p)], [p]).find((t) => t.key === l.key)!;
      assert.notEqual(row.compare, "not-above-limit", l.key);
      assert.equal(row.compare, "cannot-conclude", l.key);
      assert.match(row.text, /不能当作没超过/, l.key);
      assert.ok(!REASSURING.test(row.text), row.text);
    }
  }
  // B6 50 mg, confirmed: above the European value, below the US one, and food is not counted.
  const b6 = withIngredient("theanine", "vitamin-b6", "维生素 B6", 50, true);
  const row = ingredientTotals([asItem(b6)], [b6]).find((t) => t.key === "vitamin-b6")!;
  assert.equal(row.compare, "above-limit");
  assert.match(row.text, /高过欧洲的 12 毫克，没到美国的 100 毫克/);
  assert.match(row.text, /食物里的还没算/);
  // A table whose only value counts supplements: a below statement needs complete AND confirmed amounts.
  const only: UpperLimit[] = [{ ...UPPER_LIMITS[0], values: [UPPER_LIMITS[0].values[0]] }];
  const mgRead = get("magnesium");
  const mgChecked = withIngredient("magnesium", "magnesium", "镁", 250, true);
  assert.equal(ingredientTotals([asItem(mgRead)], [mgRead], only).find((t) => t.key === "magnesium")!.compare, "cannot-conclude");
  const below = ingredientTotals([asItem(mgChecked)], [mgChecked], only).find((t) => t.key === "magnesium")!;
  assert.equal(below.compare, "not-above-limit");
  assert.match(below.text, /这只是对照数字，不代表适合你/);
  // Any part unverified, any amount: the text never contains the reassuring sentence.
  for (const amount of [1, 2, 3, 4, 6, 9]) {
    for (const t of ingredientTotals(SUPPLEMENTS.map((s) => asItem(s, s.id === "magnesium" ? { amount } : {})), SUPPLEMENTS)) {
      assert.ok(!REASSURING.test(t.text), t.text);
    }
  }
});

test("F6 and F7: where authorities differ each one is named with its scope, and the population is stated", () => {
  const b6 = withIngredient("theanine", "vitamin-b6", "维生素 B6", 20, true);
  const row = ingredientTotals([asItem(b6)], [b6]).find((t) => t.key === "vitamin-b6")!;
  assert.notEqual(row.compare, "not-above-limit");
  assert.equal(row.compare, "above-limit");
  assert.deepEqual(row.exceeded.map((v) => v.place), ["欧洲"]);
  assert.match(row.text, /美国国家科学院（2019 年表，预印稿）100 毫克/);
  assert.match(row.text, /欧洲 EFSA（2023）12 毫克/);
  assert.ok(!/的上限是|成人上限/.test(row.text), "no single value is called the limit");
  // Magnesium at the labelled serving: exactly the European value. Both are named, with what each counts.
  const mg = ingredientTotals([asItem(get("magnesium"))], SUPPLEMENTS).find((t) => t.key === "magnesium")!;
  assert.equal(mg.compare, "at-limit");
  assert.match(mg.text, /350 毫克，只算补充剂和药里的镁/);
  assert.match(mg.text, /250 毫克，算补充剂、水和加进食物里的镁；甘氨酸镁算不算，那份表没写明/);
  assert.match(mg.text, /正好到了欧洲的 250 毫克，没到美国的 350 毫克/);
  // Every sentence that compares with a published value carries the population caveat.
  const all = [row, mg, ...ingredientTotals([asItem(get("magnesium"), { amount: 6 })], SUPPLEMENTS), ...ingredientTotals([asItem(get("magnesium"), { amount: 1 })], [get("magnesium")])];
  for (const t of all.filter((x) => ["above-limit", "at-limit", "cannot-conclude", "not-above-limit"].includes(x.compare))) {
    assert.ok(t.text.includes(POPULATION_NOTE), t.text);
  }
  assert.match(POPULATION_NOTE, /怀孕、哺乳、不满 19 岁或肾功能不好/);
});

test("F14: a sum equal to a published value is said as equal", () => {
  const p = withIngredient("magnesium", "magnesium", "镁", 350, true);
  const row = ingredientTotals([asItem(p)], [p]).find((t) => t.key === "magnesium")!;
  assert.equal(row.compare, "above-limit");
  assert.match(row.text, /高过欧洲的 250 毫克，正好到了美国的 350 毫克/);
  assert.ok(!REASSURING.test(row.text));
});

test("F5: a product with no questions on file says nobody checked it, whatever the answers", () => {
  const biosil = get("biosil");
  assert.equal(biosil.questions.length, 0);
  const tri = [null, "no", "yes", "unsure"] as const;
  for (const meds of tri) for (const thinner of tri) for (const bp of tri) {
    const check = applicableQuestions([biosil], { ...base, meds, thinner, bp });
    assert.equal(check.checked, false);
    assert.deepEqual(check.notResearched, ["biosil"]);
    assert.match(check.note, /尚未核对，不代表没有影响/);
    assert.ok(!REASSURING.test(check.note) && !/都可能和你有关/.test(check.note), check.note);
    // In the whole routine it is named too.
    const whole = applicableQuestions(SUPPLEMENTS, { ...base, meds, thinner, bp });
    assert.equal(whole.checked, false);
    assert.match(whole.note, /「BioSil 胶原」和药物的关系尚未核对/);
    assert.ok(!REASSURING.test(whole.note), whole.note);
  }
});

test("F13: a question whose source page was not read says so and quotes nothing from it", () => {
  for (const s of SUPPLEMENTS) for (const q of s.questions) {
    assert.equal(q.sourceRead, READ_QUESTION_URLS.includes(q.url), q.id);
    if (!q.sourceRead) assert.ok(!/提到|写的是/.test(q.text), `${q.id} quotes an unread page`);
  }
  assert.ok(SUPPLEMENTS.flatMap((s) => s.questions).filter((q) => q.url.includes("ods.od.nih.gov/factsheets")).every((q) => !q.sourceRead));
});

test("everything read on the NIH DSLD transcription stays unverified", () => {
  const dsld = SUPPLEMENTS.flatMap((s) => s.ingredients).filter((i) => i.perServing.source.url?.includes("dsld"));
  assert.deepEqual(dsld.map((i) => i.key), ["epa", "dha"]);
  for (const i of dsld) {
    assert.equal(i.perServing.status, "unverified");
    assert.match(i.perServing.source.url ?? "", /label\/321716$/);
  }
});

test("every timing rule names its origin, and only the bottle makes one hard", () => {
  for (const s of SUPPLEMENTS) for (const directionConfirmed of [false, true]) for (const c of constraintsFor(asItem(s, { directionConfirmed }), base, s)) {
    assert.ok(["label", "retailer", "person", "convention"].includes(c.origin), `${s.id}/${c.rule}: ${c.origin}`);
    if (c.level === "hard") assert.equal(c.origin, "label");
    if (c.origin === "retailer") assert.ok(c.level === "listed" && c.text.startsWith("商品页面写"));
  }
  assert.equal(constraintsFor(asItem(get("omega")), base, get("omega"))[0].origin, "retailer");
});
