import assert from "node:assert/strict";
import test from "node:test";
import {
  BUCKET_LABEL, ONBOARDING_PLAN_QUESTIONS, REVIEW_PROMPT_AFTER_MONTHS, SAMPLE_PLANS, contextEntry, durationSoFar, endLine, endState,
  planFromOnboarding, planStaticText, planStatusLine, recordChange, reviewLine, reviewPrompt, reviewState, shareable, summarizePlans,
  type PersonalContext, type SupplementPlan,
} from "./plan.ts";
import { SUPPLEMENTS } from "./supplements.ts";

const TODAY = "2026-12-22";
const base = (over: Partial<SupplementPlan> = {}): SupplementPlan => ({ supplementId: "omega", kind: "ongoing", status: "active", changes: [], provenance: {}, ...over });

/** Wording no string from this module may contain. */
const FORBIDDEN = [
  "建议停", "应该停", "该停了", "可以放心", "是安全的", "安全评分", "继续吃没问题", "补吃", "减量", "加量", "停用",
  "停掉", "别吃了", "不要再吃", "应该继续", "建议继续", "一起吃没问题", "很安全", "危险", "致命", "千万", "你应该", "必须",
];

function assertClean(texts: string[]) {
  for (const text of texts) for (const phrase of FORBIDDEN) assert.ok(!text.includes(phrase), `"${phrase}" in: ${text}`);
}

test("sample plans cover the five supplements and every filled field is marked sample", () => {
  assert.deepEqual(SAMPLE_PLANS.map((p) => p.supplementId).sort(), SUPPLEMENTS.map((s) => s.id).sort());
  for (const p of SAMPLE_PLANS) {
    assert.ok(Object.keys(p.provenance).length > 0);
    for (const v of Object.values(p.provenance)) assert.equal(v, "sample");
    if (p.why) assert.equal(p.provenance.why, "sample");
    if (p.startedOn || p.startedAbout) assert.equal(p.provenance.started, "sample");
    // Dates and clinician notes only ever come from the person.
    assert.equal(p.plannedUntil, undefined);
    assert.equal(p.reviewOn, undefined);
    assert.equal(p.recurrenceNote, undefined);
  }
});

test("duration: exact starts give months and a plain label", () => {
  assert.deepEqual(durationSoFar(base({ startedOn: "2026-03" }), TODAY), { months: 9, approximate: false, label: "9 个月" });
  assert.equal(durationSoFar(base({ startedOn: "2025-10-05" }), TODAY).label, "1 年 2 个月");
  assert.equal(durationSoFar(base({ startedOn: "2026-12-01" }), TODAY).label, "不到一个月");
  assert.equal(durationSoFar(base({ startedOn: "2024-12" }), TODAY).label, "2 年");
});

test("duration: approximate answers stay approximate and keep growing", () => {
  const half = base({ startedAbout: { bucket: "about-half-year", answeredOn: TODAY } });
  assert.deepEqual(durationSoFar(half, TODAY), { months: 6, approximate: true, label: "大概半年" });
  assert.equal(durationSoFar(half, "2027-08-01").label, "一年多");
  assert.equal(durationSoFar(base({ startedAbout: { bucket: "over-a-year", answeredOn: TODAY } }), TODAY).label, "一年多");
  const unsure = durationSoFar(base({ startedAbout: { bucket: "not-sure", answeredOn: "2020-01-01" } }), TODAY);
  assert.deepEqual(unsure, { months: null, approximate: true, label: "记不清了" });
  assert.equal(durationSoFar(base(), TODAY).months, null);
  for (const d of ["2027-01-01", "2028-06-01", "2030-01-01"]) assert.ok(!/\d/.test(durationSoFar(half, d).label), "an approximate start never shows a number");
});

test("review state: none, later, upcoming within 30 days, due, passed", () => {
  const on = (date: string) => reviewState(base({ reviewOn: { date, setBy: "me" } }), TODAY);
  assert.equal(reviewState(base(), TODAY), "none");
  assert.equal(on("2027-03-01"), "later");
  assert.equal(on("2027-01-21"), "upcoming");
  assert.equal(on("2026-12-23"), "upcoming");
  assert.equal(on("2026-12-22"), "due");
  assert.equal(on("2026-11-25"), "due");
  assert.equal(on("2026-10-01"), "passed");
  assert.equal(reviewState(base({ status: "archived", reviewOn: { date: TODAY, setBy: "me" } }), TODAY), "none");
});

test("a review date is never an end date, and neither changes the plan", () => {
  const reviewOnly = base({ reviewOn: { date: "2026-10-01", setBy: "clinician" } });
  assert.equal(endState(reviewOnly, TODAY), "none");
  assert.equal(endLine(reviewOnly, TODAY), null);
  assert.equal(reviewOnly.status, "active");
  const line = reviewLine(reviewOnly, TODAY) ?? "";
  assert.match(line, /问/);
  assert.ok(!/结束|到期|停/.test(line), line);

  const endOnly = base({ kind: "fixed", plannedUntil: { date: "2026-12-01", setBy: "me" } });
  assert.equal(reviewState(endOnly, TODAY), "none");
  assert.equal(endState(endOnly, TODAY), "reached");
  assert.match(endLine(endOnly, TODAY) ?? "", /什么都不会自动改/);
  assert.equal(endState(base({ plannedUntil: { date: "2027-01-10", setBy: "clinician" } }), TODAY), "upcoming");
  assert.equal(endState(base({ plannedUntil: { date: "2027-06-10", setBy: "me" } }), TODAY), "later");
  // The two vocabularies do not overlap where it matters.
  assert.notEqual(endState(endOnly, TODAY) as string, "due");
  assert.notEqual(endState(endOnly, TODAY) as string, "passed");
});

test("review prompt: only after six months, only without a review date, and only as a question", () => {
  assert.equal(REVIEW_PROMPT_AFTER_MONTHS, 6);
  assert.equal(reviewPrompt(base({ startedOn: "2026-09" }), TODAY), null);
  const prompt = reviewPrompt(base({ startedOn: "2026-03" }), TODAY);
  assert.ok(prompt);
  assert.match(prompt.text, /医生|药房/);
  assert.match(prompt.text, /？”$/);
  assert.equal(prompt.basis, "product-choice");
  assert.match(prompt.basisNote, /不是医学建议/);
  assert.match(prompt.source.url, /^https:\/\/www\.nccih\.nih\.gov\//);
  assert.equal(reviewPrompt(base({ startedOn: "2026-03", reviewOn: { date: "2027-05-01", setBy: "me" } }), TODAY), null);
  assert.equal(reviewPrompt(base({ startedOn: "2026-03", status: "paused" }), TODAY), null);
  assert.equal(reviewPrompt(base({ startedAbout: { bucket: "not-sure", answeredOn: TODAY } }), TODAY), null);
  assert.ok(reviewPrompt(base({ startedAbout: { bucket: "about-half-year", answeredOn: TODAY } }), TODAY));
  // No plan gains a stop date because time passed.
  const old = base({ startedOn: "2015-01" });
  reviewPrompt(old, TODAY);
  assert.equal(old.plannedUntil, undefined);
  assert.equal(endState(old, TODAY), "none");
});

test("recordChange is pure, keeps order, and follows the person's pause and resume", () => {
  const plan = base();
  const paused = recordChange(plan, { date: "2026-12-10", what: "paused" });
  assert.equal(plan.changes.length, 0);
  assert.equal(paused.status, "paused");
  assert.match(planStatusLine(paused, TODAY), /提醒先停着 · 2026-12-10/);
  const again = recordChange(recordChange(paused, { date: "2026-12-20", what: "resumed" }), { date: "2026-12-01", what: "bottle-replaced" });
  assert.equal(again.status, "active");
  assert.deepEqual(again.changes.map((c) => c.what), ["bottle-replaced", "paused", "resumed"]);
  assert.equal(recordChange(plan, { date: TODAY, what: "time-moved" }).status, "active");
});

test("summary: counts by status, reviews, ends kept apart, and what is missing", () => {
  const plans = [
    base({ supplementId: "omega", why: "general", startedOn: "2026-03", reviewOn: { date: "2027-01-05", setBy: "me" } }),
    base({ supplementId: "magnesium", kind: "fixed", why: "goal", startedOn: "2026-11", plannedUntil: { date: "2027-01-02", setBy: "clinician" } }),
    base({ supplementId: "theanine", kind: "unknown" }),
    base({ supplementId: "biosil", status: "paused", why: "goal", startedOn: "2026-01" }),
    base({ supplementId: "multivitamin", why: "general", startedOn: "2025-01" }),
  ];
  const s = summarizePlans(plans, TODAY, ["theanine", "omega"]);
  assert.deepEqual(s.byStatus, { active: 4, paused: 1, ended: 0, archived: 0 });
  assert.deepEqual(s.reviews.map((r) => [r.supplementId, r.state]), [["omega", "upcoming"]]);
  assert.deepEqual(s.ends.map((r) => [r.supplementId, r.state]), [["magnesium", "upcoming"]]);
  assert.deepEqual(s.prompts.map((p) => p.supplementId), ["multivitamin"]);
  assert.deepEqual(s.missing.filter((m) => m.supplementId === "theanine").map((m) => m.what), ["no-plan", "no-start", "no-reason", "amount-unverified"]);
  assert.deepEqual(s.missing.filter((m) => m.supplementId === "omega").map((m) => m.what), ["amount-unverified"]);
  const sample = summarizePlans(SAMPLE_PLANS, TODAY);
  assert.equal(sample.total, 5);
  assert.ok(sample.missing.some((m) => m.supplementId === "theanine" && m.what === "no-reason"));
});

test("onboarding questions are data, all skippable, with a 记不清了 answer", () => {
  assert.deepEqual(ONBOARDING_PLAN_QUESTIONS.map((q) => q.id), ["why", "how-long", "has-plan"]);
  for (const q of ONBOARDING_PLAN_QUESTIONS) assert.equal(q.skippable, true);
  assert.ok(ONBOARDING_PLAN_QUESTIONS[1].options.some((o) => o.label === "记不清了"));
  assert.deepEqual(ONBOARDING_PLAN_QUESTIONS[2].options.map((o) => o.label), ["有", "没有", "不确定"]);
  const skipped = planFromOnboarding("omega", {}, TODAY);
  assert.equal(skipped.kind, "unknown");
  assert.equal(skipped.why, undefined);
  const answered = planFromOnboarding("omega", { why: "family", howLong: "about-a-year", hasPlan: "yes" }, TODAY);
  assert.equal(answered.provenance.why, "user-entered");
  assert.equal(answered.startedAbout?.bucket, "about-a-year");
  // "有" does not make the app pick a date.
  assert.equal(answered.plannedUntil, undefined);
  assert.equal(answered.reviewOn, undefined);
  assert.equal(planFromOnboarding("omega", { hasPlan: "no" }, TODAY).kind, "ongoing");
});

test("personal context is private by default and shareable() never leaks details", () => {
  const ctx: PersonalContext = {
    menstruation: contextEntry({ note: "这个月量特别多", significantChange: true }, TODAY),
    pregnancy: contextEntry({}, TODAY),
    newMedication: contextEntry({ text: "左甲状腺素" }, TODAY),
    upcomingSurgery: contextEntry({ date: "2027-01-15" }, TODAY),
    newConcern: contextEntry({ text: "最近总是头晕" }, TODAY),
  };
  for (const e of Object.values(ctx)) assert.equal(e.private, true);
  assert.deepEqual(shareable(ctx), []);
  const opened: PersonalContext = { ...ctx, newMedication: contextEntry({ text: "左甲状腺素" }, TODAY, false), upcomingSurgery: contextEntry({ date: "2027-01-15" }, TODAY, false) };
  const shared = shareable(opened);
  assert.deepEqual(shared.map((s) => s.key), ["newMedication", "upcomingSurgery"]);
  const json = JSON.stringify(shared);
  for (const secret of ["左甲状腺素", "2027-01-15", "头晕", "量特别多"]) assert.ok(!json.includes(secret), secret);
});

test("plan wording: no forbidden phrase in any line the module can produce", () => {
  const texts = [...planStaticText(), ...Object.values(BUCKET_LABEL)];
  const dates = ["2026-06-01", "2026-11-30", "2026-12-22", "2027-01-10", "2027-08-01"];
  const variants: SupplementPlan[] = [];
  for (const p of SAMPLE_PLANS) {
    variants.push(p, { ...p, status: "paused", changes: [{ date: "2026-12-01", what: "paused" }] }, { ...p, status: "ended" }, { ...p, status: "archived" });
    for (const date of dates) {
      for (const setBy of ["me", "clinician", "suggested-prompt"] as const) variants.push({ ...p, reviewOn: { date, setBy } });
      for (const setBy of ["me", "clinician"] as const) variants.push({ ...p, kind: "fixed", plannedUntil: { date, setBy } });
    }
  }
  for (const v of variants) {
    for (const today of [TODAY, "2028-01-01"]) {
      texts.push(planStatusLine(v, today), durationSoFar(v, today).label, reviewLine(v, today) ?? "", endLine(v, today) ?? "", reviewPrompt(v, today)?.text ?? "");
      const s = summarizePlans([v], today, [v.supplementId]);
      texts.push(...s.missing.map((m) => m.text), ...s.reviews.map((r) => r.text), ...s.ends.map((r) => r.text));
    }
  }
  assert.ok(texts.length > 300);
  assertClean(texts);
  // A review line never speaks of ending, and no line tells the person what to do with the supplement.
  for (const v of variants) assert.ok(!/结束|到期/.test(reviewLine(v, TODAY) ?? ""));
});
