import assert from "node:assert/strict";
import test from "node:test";
import { REVIEW_CLOSING, followUps, needsReview, reviewRoutine, reviewText, type ReviewInput } from "./review.ts";
import { SAMPLE_PLANS, contextEntry, type PersonalContext } from "./plan.ts";
import { SUPPLEMENTS, type Supplement } from "./supplements.ts";
import { buildDay, type Answers, type Item } from "./schedule.ts";

const TODAY = "2026-12-22";
const ANSWERS: Answers = { meds: null, thinner: null, bp: null, breakfast: "08:00", dinner: "18:30", skipsBreakfast: false };
const item = (s: Supplement, confirmed = false): Item => ({ id: s.id, amount: s.amount, perDay: s.perDay, food: s.food, prefer: s.prefer, confirmed });
const ITEMS = SUPPLEMENTS.map((s) => item(s));
const only = (...ids: string[]) => SUPPLEMENTS.filter((s) => ids.includes(s.id));
const input = (over: Partial<ReviewInput> = {}): ReviewInput => ({ items: ITEMS, profiles: SUPPLEMENTS, plans: SAMPLE_PLANS, answers: ANSWERS, today: TODAY, ...over });

const FORBIDDEN = [
  "建议停", "应该停", "该停了", "可以放心", "是安全的", "安全评分", "继续吃没问题", "补吃", "减量", "加量", "停用",
  // "一起吃没问题" is not listed here: schedule.ts uses it only in the negation "不等于一起吃没问题".
  "停掉", "别吃了", "不要再吃", "应该继续", "建议继续", "很安全", "危险", "致命", "千万", "你应该", "必须",
];

const FULL_CONTEXT: PersonalContext = {
  menstruation: contextEntry({ note: "量变多了", significantChange: true }, TODAY),
  pregnancy: contextEntry({}, TODAY),
  breastfeeding: contextEntry({}, TODAY),
  newMedication: contextEntry({ text: "左甲状腺素" }, TODAY),
  upcomingSurgery: contextEntry({ date: "2027-01-15" }, TODAY),
  newConcern: contextEntry({ text: "最近总是头晕" }, TODAY),
};

/** Every key anywhere in a value. */
function keysOf(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => keysOf(v, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) { out.push(k); keysOf(v, out); }
  return out;
}

test("the review has the fixed sections, missing first, and a closing line that an incomplete check proves nothing", () => {
  const r = reviewRoutine(input());
  assert.deepEqual(Object.keys(r), ["today", "missing", "facts", "duplicates", "intake", "limits", "interactions", "circumstances", "reviews", "closing"]);
  assert.ok(r.missing.length > 0);
  assert.equal(r.closing, REVIEW_CLOSING);
  assert.match(r.closing, /不能当作没问题的证明/);
  // The closing line is there even when everything was confirmed and answered.
  const tidy = reviewRoutine(input({ items: SUPPLEMENTS.map((s) => item(s, true)), answers: { ...ANSWERS, meds: "no" }, context: FULL_CONTEXT }));
  assert.equal(tidy.closing, REVIEW_CLOSING);
  assert.ok(tidy.missing.length > 0, "back labels are still unread, so something is always missing here");
});

test("no score anywhere: no such field, and no number that sums up the routine", () => {
  for (const r of [reviewRoutine(input()), reviewRoutine(input({ context: FULL_CONTEXT, items: SUPPLEMENTS.map((s) => item(s, true)) }))]) {
    for (const key of keysOf(r)) assert.ok(!/score|rating|grade|risk|level|percent|safe/i.test(key), key);
    for (const text of reviewText(r)) assert.ok(!/评分|分数|打分|\d+\s*分(?!钟)|%|安全/.test(text), text);
    // The only top-level numbers are plain counts inside `facts`.
    for (const v of Object.values(r)) assert.notEqual(typeof v, "number");
    assert.deepEqual(Object.entries(r.facts).filter(([, v]) => typeof v === "number").map(([k]) => k), ["products", "timesPerDay", "unitsPerDay"]);
  }
});

test("cumulative intake counts confirmed amounts only; unverified ones are listed as not counted", () => {
  const none = reviewRoutine(input());
  const mg = none.intake.find((i) => i.key === "magnesium")!;
  assert.equal(mg.confirmedTotal, null);
  assert.equal(mg.compare, "not-compared");
  assert.deepEqual(mg.notCounted.map((n) => [n.supplementId, n.why, n.daily]), [["multivitamin", "amount-not-read", null], ["magnesium", "not-confirmed", 250]]);
  assert.match(mg.text, /不加总/);
  for (const row of none.intake) assert.equal(row.confirmedTotal, null, row.key);

  const some = reviewRoutine(input({ items: SUPPLEMENTS.map((s) => item(s, s.id === "magnesium")) }));
  const mg2 = some.intake.find((i) => i.key === "magnesium")!;
  assert.equal(mg2.confirmedTotal, 250);
  assert.deepEqual(mg2.countedFrom, ["magnesium"]);
  assert.equal(mg2.complete, false);
  assert.equal(mg2.compare, "not-compared", "an incomplete sum is never compared as if it were whole");
  assert.match(mg2.text, /不完整/);
  assert.equal(some.intake.find((i) => i.key === "omega3")!.confirmedTotal, null);

  const alone = reviewRoutine(input({ items: [item(only("magnesium")[0], true)] }));
  const mg3 = alone.intake.find((i) => i.key === "magnesium")!;
  assert.equal(mg3.compare, "not-above-limit");
  assert.match(mg3.text, /这只是对照数字，不代表适合你/);

  const tripled: Item = { ...item(only("magnesium")[0], true), amount: 6 };
  const high = reviewRoutine(input({ items: [tripled] })).intake[0];
  assert.equal(high.confirmedTotal, 500);
  assert.equal(high.compare, "above-limit");
  assert.match(high.text, /问问药师/);
});

test("upper limits carry their verified flag and source; a missing limit reads as not compared", () => {
  const r = reviewRoutine(input());
  const mg = r.limits.find((l) => l.key === "magnesium")!;
  assert.equal(mg.verified, true);
  assert.match(mg.source!.url, /nationalacademies\.org/);
  assert.equal(mg.basis, "published-reference");
  const theanine = r.limits.find((l) => l.key === "theanine")!;
  assert.equal(theanine.limit, null);
  assert.equal(theanine.verified, false);
  assert.match(theanine.text, /没查到不等于没问题/);
  assert.match(r.limits.find((l) => l.key === "vitamin-k")!.text, /不等于吃多少都可以/);
});

test("duplicates and the plain facts answer 'am I taking too many' without a judgement", () => {
  const r = reviewRoutine(input());
  assert.deepEqual(r.duplicates.map((d) => [d.key, d.supplementIds]), [["magnesium", ["multivitamin", "magnesium"]]]);
  assert.equal(r.facts.products, 5);
  assert.equal(r.facts.timesPerDay, buildDay(ITEMS, ANSWERS).length);
  assert.equal(r.facts.unitsPerDay, 9);
  assert.deepEqual(r.facts.repeatedIngredients.map((x) => x.key), ["magnesium"]);
  assert.match(r.facts.text, /一共 5 样/);
  assert.match(r.facts.text, /不下判断/);
  assert.ok(!/太多|偏多|过多|不算多|不多|合适的数量|正常/.test(r.facts.text), r.facts.text);
});

test("missing: unverified, unanswered and unknown are all named; an empty check never reads as fine", () => {
  const r = reviewRoutine(input());
  const all = r.missing.map((m) => m.text).join("\n");
  assert.match(all, /「鱼油」的数量和吃法还没对着瓶子核对/);
  assert.match(all, /「复合维生素」的背面标签还没读/);
  assert.match(all, /「BioSil 胶原」没有写下任何和药物有关的提醒。原因是还没有人查过/);
  assert.match(all, /和药物能不能一起吃，还没有检查/);
  assert.match(all, /「复合维生素」里的镁含量还没读到/);
  assert.match(all, /茶氨酸没有可以对照的上限/);
  assert.match(all, /近况.*没有填/);
  assert.equal(r.interactions.checked, false);
  assert.equal(r.interactions.questions.length, 5);

  const noMeds = reviewRoutine(input({ answers: { ...ANSWERS, meds: "no" } }));
  assert.equal(noMeds.interactions.questions.length, 0);
  assert.match(noMeds.interactions.note, /不等于一起吃没问题/);
  assert.ok(noMeds.missing.length > 0);
});

test("reviews section lists review dates and prompts from the plans, and never an end date as a review", () => {
  const plans = SAMPLE_PLANS.map((p) =>
    p.supplementId === "magnesium" ? { ...p, reviewOn: { date: "2027-01-05", setBy: "me" as const } }
    : p.supplementId === "theanine" ? { ...p, plannedUntil: { date: "2026-12-30", setBy: "me" as const } } : p);
  const r = reviewRoutine(input({ plans }));
  assert.deepEqual(r.reviews.reviews.map((x) => x.supplementId), ["magnesium"]);
  assert.deepEqual(r.reviews.ends.map((x) => x.supplementId), ["theanine"]);
  assert.deepEqual(r.reviews.prompts.map((x) => x.supplementId).sort(), ["biosil", "multivitamin", "omega"]);
});

test("follow-ups: only for supplements present, each ending with a doctor or pharmacist", () => {
  assert.deepEqual(followUps(FULL_CONTEXT, []), []);
  assert.deepEqual(followUps({}, SUPPLEMENTS), []);

  const surgery: PersonalContext = { upcomingSurgery: contextEntry({}, TODAY) };
  assert.deepEqual(followUps(surgery, only("omega")).map((f) => f.id), ["surgery-omega"]);
  assert.deepEqual(followUps(surgery, only("magnesium")).map((f) => [f.id, f.supplementIds]), [["surgery-all", ["magnesium"]]]);

  const pregnant: PersonalContext = { pregnancy: contextEntry({}, TODAY) };
  const multi = followUps(pregnant, only("multivitamin"));
  assert.equal(multi.length, 1);
  assert.match(multi[0].text, /背面标签还没读.*现在都不知道/);
  assert.ok(!followUps(pregnant, only("omega", "magnesium")).some((f) => f.text.includes("维生素 A")), "no vitamin A question without a product that may hold it");

  const bleeding: PersonalContext = { menstruation: contextEntry({ significantChange: true }, TODAY) };
  const iron = followUps(bleeding, only("multivitamin", "omega"));
  assert.deepEqual(iron.map((f) => f.supplementIds), [["multivitamin"]]);
  assert.match(iron[0].text, /由医生来判断/);
  assert.ok(!/毫克|每天吃|补铁/.test(iron[0].text), "never a dose suggestion");
  assert.deepEqual(followUps(bleeding, only("omega", "theanine")), []);
  assert.deepEqual(followUps({ menstruation: contextEntry({ note: "正常" }, TODAY) }, SUPPLEMENTS), [], "a period note alone asks nothing");

  const meds = followUps({ newMedication: contextEntry({ text: "左甲状腺素" }, TODAY) }, only("theanine", "biosil"));
  assert.deepEqual(meds[0].questionIds, ["theanine-bp", "theanine-meds"]);

  const all = followUps(FULL_CONTEXT, SUPPLEMENTS);
  const present = new Set(SUPPLEMENTS.map((s) => s.id));
  for (const f of all) {
    assert.ok(f.supplementIds.length > 0 && f.supplementIds.every((id) => present.has(id)), f.id);
    const last = f.text.split("。").filter((x) => x.trim()).pop() ?? "";
    assert.match(last, /医生|药师/, f.id);
    assert.ok(f.source.url.startsWith("https://"), f.id);
    assert.ok(!f.text.includes("左甲状腺素") && !f.text.includes("头晕") && !f.text.includes("量变多了"), "free text is never echoed");
  }
  for (const subset of [only("omega"), only("biosil", "theanine"), only("magnesium")]) {
    const ids = new Set(subset.map((s) => s.id));
    for (const f of followUps(FULL_CONTEXT, subset)) {
      assert.ok(f.supplementIds.every((id) => ids.has(id)), f.id);
      for (const s of SUPPLEMENTS.filter((x) => !ids.has(x.id))) assert.ok(!f.text.includes(`「${s.nameZh}」`), `${f.id} names ${s.id}`);
    }
  }
});

test("needsReview lists ids to look at again, and context never changes the schedule", () => {
  assert.deepEqual(needsReview({}, {}, SUPPLEMENTS), []);
  assert.deepEqual(needsReview({}, { upcomingSurgery: contextEntry({}, TODAY) }, SUPPLEMENTS), SUPPLEMENTS.map((s) => s.id));
  const bleeding: PersonalContext = { menstruation: contextEntry({ significantChange: true }, TODAY) };
  assert.deepEqual(needsReview({}, bleeding, SUPPLEMENTS), ["multivitamin"]);
  assert.deepEqual(needsReview(bleeding, bleeding, SUPPLEMENTS), []);
  assert.deepEqual(needsReview(bleeding, {}, SUPPLEMENTS), ["multivitamin"], "a removed entry is looked at once more");
  assert.deepEqual(needsReview({}, { menstruation: contextEntry({ note: "来了" }, TODAY) }, SUPPLEMENTS), []);

  // Same items in, same day out, whatever the context says: the review has no way to move anything.
  const before = JSON.stringify(buildDay(ITEMS, ANSWERS));
  const r = reviewRoutine(input({ context: FULL_CONTEXT }));
  assert.equal(JSON.stringify(buildDay(ITEMS, ANSWERS)), before);
  assert.equal(r.facts.timesPerDay, reviewRoutine(input()).facts.timesPerDay);
  assert.equal(r.facts.unitsPerDay, reviewRoutine(input()).facts.unitsPerDay);
  for (const key of keysOf(r)) assert.ok(!/schedule|moment|override|newTime|newAmount/i.test(key), key);
});

test("review wording: no forbidden phrase in any review the module can produce", () => {
  const texts: string[] = [];
  const answerSets: Answers[] = [ANSWERS, { ...ANSWERS, meds: "no" }, { ...ANSWERS, meds: "yes", thinner: "yes", bp: "unsure" }, { ...ANSWERS, meds: "unsure" }];
  const itemSets: Item[][] = [ITEMS, SUPPLEMENTS.map((s) => item(s, true)), [{ ...item(only("magnesium")[0], true), amount: 6 }], [item(only("biosil")[0])], []];
  const plansets = [SAMPLE_PLANS, [], SAMPLE_PLANS.map((p) => ({ ...p, reviewOn: { date: "2026-10-01", setBy: "clinician" as const }, plannedUntil: { date: "2026-12-01", setBy: "me" as const } }))];
  for (const answers of answerSets) for (const items of itemSets) for (const plans of plansets) for (const context of [undefined, {}, FULL_CONTEXT, { planningPregnancy: contextEntry({}, TODAY) }]) {
    texts.push(...reviewText(reviewRoutine(input({ answers, items, plans, context }))));
  }
  assert.ok(texts.length > 2000);
  for (const text of new Set(texts)) {
    for (const phrase of FORBIDDEN) assert.ok(!text.includes(phrase), `"${phrase}" in: ${text}`);
    assert.ok(!text.includes("咩"), text);
  }
});
