// Long-term plan per supplement: why, since when, what kind of plan, a review date, the changes made.
// Pure functions. Dates are always passed in. Nothing here decides anything for the person:
// - A plan is what the person (or their clinician) said. The app never invents a schedule or a cycle.
// - A REVIEW date is "a good moment to ask". An END date exists only when the person typed one.
//   Neither ever changes a status, a schedule or an amount by itself.
// - A SCHEDULE is what the person confirmed after a preview (plan-schedule.ts). Only that decides which days are planned.
// - The review prompt is a question to bring to a doctor or pharmacist, never an instruction.
import { WHY_LABEL, monthsSince, type WhyStarted } from "./profile.ts";
import { SUPPLEMENTS } from "./supplements.ts";
import type { LiteracySource } from "./literacy.ts";
import { addDays, isDate, type ScheduleEntry, type ScheduleRule } from "./plan-schedule.ts";

export type PlanKind = "ongoing" | "weekdays" | "fixed" | "cyclical" | "clinician-recurring" | "as-needed" | "unknown";
export type PlanStatus = "active" | "paused" | "ended" | "archived";

/** user-entered: the person typed or picked it. sample: demo data, shown with the 示例 mark. */
export type PlanProvenance = "user-entered" | "sample";

/** For people who do not remember a date. "not-sure" is a real answer, not a missing one. */
export type DurationBucket = "under-3-months" | "about-half-year" | "about-a-year" | "over-a-year" | "years" | "not-sure";

/** An approximate start: the bucket, and the day it was answered, so the duration keeps growing. */
export type ApproxStart = { bucket: DurationBucket; answeredOn: string };

export type PlanChangeKind = "time-moved" | "amount-edited" | "bottle-replaced" | "paused" | "resumed" | "plan-edited";

export type PlanChange = {
  /** YYYY-MM-DD */
  date: string;
  what: PlanChangeKind;
  /** Free text the person typed. Never generated. */
  note?: string;
};

export type PlanField = "why" | "started" | "kind" | "plannedUntil" | "reviewOn" | "recurrenceNote" | "status";

export type SupplementPlan = {
  supplementId: string;
  why?: WhyStarted;
  /** YYYY-MM or YYYY-MM-DD. */
  startedOn?: string;
  /** Used when the person only remembers roughly. Ignored when startedOn is set. */
  startedAbout?: ApproxStart;
  kind: PlanKind;
  /** An explicit END date. Only ever entered by the person, for themselves or as their clinician told them. */
  plannedUntil?: { date: string; setBy: "me" | "clinician" };
  /** A REVIEW date: a moment to ask, not a date to end anything. */
  reviewOn?: { date: string; setBy: "me" | "clinician" | "suggested-prompt" };
  /** For clinician-directed plans: what the clinician said, in the person's words. Never generated. */
  recurrenceNote?: string;
  status: PlanStatus;
  changes: PlanChange[];
  provenance: Partial<Record<PlanField, PlanProvenance>>;
};

/** The fields of a plan the person writes themselves. Kept in `profile.plans`; the rest of a plan is read from the state. */
export type PlanEdit = Partial<Pick<SupplementPlan, "kind" | "plannedUntil" | "reviewOn" | "recurrenceNote">> & {
  /** Every confirmed version of which days are planned, oldest first. Absent: every day, as before schedules existed. */
  schedule?: ScheduleEntry[];
};

/** How a confirmed schedule reads as a kind of plan. */
export const KIND_OF: Record<ScheduleRule["kind"], PlanKind> = { daily: "ongoing", weekdays: "weekdays", fixed: "fixed", cycle: "cyclical", "as-needed": "as-needed", unknown: "unknown" };

export const PLAN_KIND_LABEL: Record<PlanKind, string> = {
  ongoing: "一直在吃",
  weekdays: "每周固定几天吃",
  fixed: "吃到自己定的日子",
  cyclical: "吃一段、停一段",
  "clinician-recurring": "按医生说的来",
  "as-needed": "只记录，不提醒",
  unknown: "还没写计划",
};

export const PLAN_STATUS_LABEL: Record<PlanStatus, string> = {
  active: "在吃",
  paused: "提醒先停着",
  ended: "已结束",
  archived: "已收起",
};

export const PLAN_CHANGE_LABEL: Record<PlanChangeKind, string> = {
  "time-moved": "改了时间",
  "amount-edited": "按瓶身改了数量",
  "bottle-replaced": "换了新的一瓶",
  paused: "提醒先停着",
  resumed: "又开始吃",
  "plan-edited": "改了计划",
};

export const PLAN_PROVENANCE_LABEL: Record<PlanProvenance, string> = {
  "user-entered": "你写的",
  sample: "示例",
};

export const BUCKET_LABEL: Record<DurationBucket, string> = {
  "under-3-months": "不到三个月",
  "about-half-year": "大概半年",
  "about-a-year": "大概一年",
  "over-a-year": "一年多",
  years: "好几年了",
  "not-sure": "记不清了",
};

/** The fewest months a bucket can mean. Used as a lower bound, never shown as a number. */
const BUCKET_MIN_MONTHS: Record<DurationBucket, number | null> = {
  "under-3-months": 0,
  "about-half-year": 6,
  "about-a-year": 12,
  "over-a-year": 13,
  years: 24,
  "not-sure": null,
};

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function dayNumber(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Whole days from `today` to `date`. Negative when the date is behind. null when either is not YYYY-MM-DD. */
export function daysUntil(date: string, today: string): number | null {
  if (!ISO_DAY.test(date) || !ISO_DAY.test(today)) return null;
  return dayNumber(date) - dayNumber(today);
}

// ---------------------------------------------------------------------------
// How long so far
// ---------------------------------------------------------------------------

export type Duration = {
  /** Whole months, or null when unknown. For an approximate start this is a lower bound. */
  months: number | null;
  approximate: boolean;
  label: string;
};

function exactLabel(months: number): string {
  if (months < 1) return "不到一个月";
  if (months < 12) return `${months} 个月`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `${years} 年` : `${years} 年 ${rest} 个月`;
}

function roughLabel(months: number): string {
  if (months < 3) return BUCKET_LABEL["under-3-months"];
  if (months < 10) return BUCKET_LABEL["about-half-year"];
  if (months <= 12) return BUCKET_LABEL["about-a-year"];
  if (months < 24) return BUCKET_LABEL["over-a-year"];
  return BUCKET_LABEL.years;
}

/** How long the person has taken it. An approximate answer stays approximate: it never turns into a number of months on screen. */
export function durationSoFar(plan: SupplementPlan, today: string): Duration {
  if (plan.startedOn) {
    const months = monthsSince(plan.startedOn.slice(0, 7), today);
    if (months !== null) return { months, approximate: false, label: exactLabel(months) };
  }
  if (plan.startedAbout) {
    const min = BUCKET_MIN_MONTHS[plan.startedAbout.bucket];
    if (min === null) return { months: null, approximate: true, label: BUCKET_LABEL["not-sure"] };
    const since = monthsSince(plan.startedAbout.answeredOn.slice(0, 7), today) ?? 0;
    const months = min + since;
    // Until time has passed since the answer, show the person's own words.
    return { months, approximate: true, label: since === 0 ? BUCKET_LABEL[plan.startedAbout.bucket] : roughLabel(months) };
  }
  return { months: null, approximate: false, label: "还没记下从什么时候开始" };
}

// ---------------------------------------------------------------------------
// Review date and end date: two different things
// ---------------------------------------------------------------------------

/** How many days ahead a date counts as "coming up". */
export const UPCOMING_DAYS = 30;
/** How long after its day a review still reads as "now is a good moment" before it reads as "that day went by". */
export const REVIEW_DUE_DAYS = 30;

/** later: a review date exists, more than 30 days away. */
export type ReviewState = "none" | "later" | "upcoming" | "due" | "passed";

/** State of the REVIEW date. Says nothing about ending: a passed review is only a question not asked yet. */
export function reviewState(plan: SupplementPlan, today: string): ReviewState {
  if (!plan.reviewOn || plan.status === "ended" || plan.status === "archived") return "none";
  const days = daysUntil(plan.reviewOn.date, today);
  if (days === null) return "none";
  if (days > UPCOMING_DAYS) return "later";
  if (days > 0) return "upcoming";
  if (days >= -REVIEW_DUE_DAYS) return "due";
  return "passed";
}

/** reached: the day the person wrote down has come. The app changes nothing; the person decides what the plan says next. */
export type EndState = "none" | "later" | "upcoming" | "reached";

/** State of the END date the person entered. Never derived from a duration, never from a review date. */
export function endState(plan: SupplementPlan, today: string): EndState {
  if (!plan.plannedUntil || plan.status === "ended" || plan.status === "archived") return "none";
  const days = daysUntil(plan.plannedUntil.date, today);
  if (days === null) return "none";
  if (days > UPCOMING_DAYS) return "later";
  if (days > 0) return "upcoming";
  return "reached";
}

const REVIEW_BY: Record<NonNullable<SupplementPlan["reviewOn"]>["setBy"], string> = {
  me: "你定的",
  clinician: "医生说的",
  "suggested-prompt": "你接受了提醒后定的",
};

/** One line about the review date, or null. Always "a moment to ask". */
export function reviewLine(plan: SupplementPlan, today: string): string | null {
  const state = reviewState(plan, today);
  if (state === "none" || !plan.reviewOn) return null;
  const who = REVIEW_BY[plan.reviewOn.setBy];
  const date = plan.reviewOn.date;
  if (state === "later") return `${date} 想问一问医生或药师（${who}）。`;
  if (state === "upcoming") return `${date} 快到了，是${who}问一问的日子。想问什么可以先记下来。`;
  if (state === "due") return `${date} 是${who}问一问的日子。这几天方便时，问问医生或药师就好。`;
  return `${date} 那次想问的还没记下结果。什么时候方便，再问问医生或药师，也可以换个日子。`;
}

/** One line about the end date the person entered, or null. */
export function endLine(plan: SupplementPlan, today: string): string | null {
  const state = endState(plan, today);
  if (state === "none" || !plan.plannedUntil) return null;
  const who = plan.plannedUntil.setBy === "clinician" ? "医生说的" : "你自己写的";
  const date = plan.plannedUntil.date;
  if (state === "later") return `计划写到 ${date}（${who}）。`;
  if (state === "upcoming") return `计划写到 ${date}（${who}），快到了。之后怎么安排，可以先问问医生或药师。`;
  return `计划写的日子 ${date}（${who}）到了。这里什么都不会自动改。之后怎么安排，由你和医生商量，再来更新计划。`;
}

/** The plan in one line, for a list. */
export function planStatusLine(plan: SupplementPlan, today: string): string {
  if (plan.status !== "active") {
    const last = [...plan.changes].reverse().find((c) => c.what === "paused");
    return plan.status === "paused" && last ? `${PLAN_STATUS_LABEL.paused} · ${last.date} 起` : PLAN_STATUS_LABEL[plan.status];
  }
  return `${PLAN_KIND_LABEL[plan.kind]} · ${durationSoFar(plan, today).label}`;
}

// ---------------------------------------------------------------------------
// The default review prompt
// ---------------------------------------------------------------------------

/**
 * After this many months without a review date, the app offers a question to bring to the next visit.
 * This number is a PRODUCT CHOICE, not medical guidance: no source we read gives an interval.
 * What the sources do say is to keep health care providers informed of every supplement in use.
 */
export const REVIEW_PROMPT_AFTER_MONTHS = 6;

export const REVIEW_PROMPT_SOURCE: LiteracySource = {
  name: "NIH NCCIH：明智地使用膳食补充剂",
  url: "https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
};

export type ReviewPrompt = {
  supplementId: string;
  /** A question to bring. Never an instruction. */
  text: string;
  /** Where the six months come from: our choice. */
  basis: "product-choice";
  basisNote: string;
  /** Supports telling a clinician about supplements in use. It does not give the interval. */
  source: LiteracySource;
};

export const REVIEW_PROMPT_BASIS = "“半年”是这个应用自己选的提醒时机，不是医学建议。NCCIH 说的是：把在吃的补充剂都告诉医生。";

function nameOf(id: string, name?: string): string {
  return name ?? SUPPLEMENTS.find((s) => s.id === id)?.nameZh ?? "这一样";
}

/** A gentle prompt when something has been taken for a while and no review date exists. null otherwise. */
export function reviewPrompt(plan: SupplementPlan, today: string, name?: string): ReviewPrompt | null {
  if (plan.status !== "active" || plan.reviewOn) return null;
  const { months } = durationSoFar(plan, today);
  if (months === null || months < REVIEW_PROMPT_AFTER_MONTHS) return null;
  return {
    supplementId: plan.supplementId,
    text: `「${nameOf(plan.supplementId, name)}」吃了有一阵子了（多久算“一阵子”，是这个应用自己选的，不是医学建议）。下次看医生或去药房时，可以顺口问一句：“这个我吃了一段时间，按我现在的情况，还合适吗？”`,
    basis: "product-choice",
    basisNote: REVIEW_PROMPT_BASIS,
    source: REVIEW_PROMPT_SOURCE,
  };
}

// ---------------------------------------------------------------------------
// Changes
// ---------------------------------------------------------------------------

/** A copy with one more change, oldest first. Recording that the person paused or resumed also updates the status they chose. */
export function recordChange(plan: SupplementPlan, change: PlanChange): SupplementPlan {
  const changes = [...plan.changes, change].sort((a, b) => a.date.localeCompare(b.date));
  let status = plan.status;
  if (change.what === "paused" && status === "active") status = "paused";
  if (change.what === "resumed" && status === "paused") status = "active";
  return { ...plan, changes, status };
}

// ---------------------------------------------------------------------------
// Overview for the Journal
// ---------------------------------------------------------------------------

export type MissingKind = "no-plan" | "no-start" | "no-reason" | "amount-unverified";

export type PlanMissing = { supplementId: string; what: MissingKind; text: string };

export type PlanSummary = {
  total: number;
  byStatus: Record<PlanStatus, number>;
  /** Review dates that are coming up, due, or went by. */
  reviews: { supplementId: string; state: Exclude<ReviewState, "none" | "later">; date: string; text: string }[];
  /** End dates the person entered that are coming up or reached. Kept apart from reviews on purpose. */
  ends: { supplementId: string; state: Exclude<EndState, "none" | "later">; date: string; text: string }[];
  prompts: ReviewPrompt[];
  missing: PlanMissing[];
};

/**
 * What the 我的补充计划 overview shows. `unverifiedAmountIds` comes from the store
 * (items whose amount was not checked against the bottle). `names`: what the person calls each one, by id.
 */
export function summarizePlans(plans: SupplementPlan[], today: string, unverifiedAmountIds: string[] = [], names: Record<string, string> = {}): PlanSummary {
  const byStatus: Record<PlanStatus, number> = { active: 0, paused: 0, ended: 0, archived: 0 };
  const out: PlanSummary = { total: plans.length, byStatus, reviews: [], ends: [], prompts: [], missing: [] };
  for (const plan of plans) {
    byStatus[plan.status] += 1;
    const id = plan.supplementId;
    const name = nameOf(id, names[id]);
    const review = reviewState(plan, today);
    if (plan.reviewOn && review !== "none" && review !== "later") {
      out.reviews.push({ supplementId: id, state: review, date: plan.reviewOn.date, text: reviewLine(plan, today) ?? "" });
    }
    const end = endState(plan, today);
    if (plan.plannedUntil && end !== "none" && end !== "later") {
      out.ends.push({ supplementId: id, state: end, date: plan.plannedUntil.date, text: endLine(plan, today) ?? "" });
    }
    const prompt = reviewPrompt(plan, today, names[id]);
    if (prompt) out.prompts.push(prompt);
    if (plan.status === "ended" || plan.status === "archived") continue;
    if (plan.kind === "unknown") out.missing.push({ supplementId: id, what: "no-plan", text: `「${name}」打算怎么吃、吃到什么时候，还没写。不确定也可以写“不确定”。` });
    if (!plan.startedOn && !plan.startedAbout) out.missing.push({ supplementId: id, what: "no-start", text: `「${name}」从什么时候开始吃的，还没记。记个大概就行。` });
    if (!plan.why) out.missing.push({ supplementId: id, what: "no-reason", text: `「${name}」当初为什么开始吃，还没记。` });
    if (unverifiedAmountIds.includes(id)) out.missing.push({ supplementId: id, what: "amount-unverified", text: `「${name}」的数量还没对着瓶子核对过。` });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Sample plans. Demo data only: every field is marked "sample".
// ---------------------------------------------------------------------------

const SAMPLE_ANSWERED_ON = "2026-12-22";

function sample(plan: Omit<SupplementPlan, "status" | "changes" | "provenance">): SupplementPlan {
  const provenance: SupplementPlan["provenance"] = { kind: "sample", status: "sample" };
  if (plan.why) provenance.why = "sample";
  if (plan.startedOn || plan.startedAbout) provenance.started = "sample";
  return { ...plan, status: "active", changes: [], provenance };
}

/** No sample has an end date, a review date or a clinician note: those only ever come from the person. */
export const SAMPLE_PLANS: SupplementPlan[] = [
  sample({ supplementId: "multivitamin", why: "general", startedAbout: { bucket: "over-a-year", answeredOn: SAMPLE_ANSWERED_ON }, kind: "ongoing" }),
  sample({ supplementId: "omega", why: "family", startedOn: "2026-03", kind: "ongoing" }),
  sample({ supplementId: "biosil", why: "goal", startedAbout: { bucket: "about-half-year", answeredOn: SAMPLE_ANSWERED_ON }, kind: "unknown" }),
  sample({ supplementId: "magnesium", why: "goal", startedOn: "2026-09", kind: "ongoing" }),
  sample({ supplementId: "theanine", startedAbout: { bucket: "not-sure", answeredOn: SAMPLE_ANSWERED_ON }, kind: "unknown" }),
];

// ---------------------------------------------------------------------------
// Onboarding questions, as data. Every one can be skipped.
// ---------------------------------------------------------------------------

export type HasPlanAnswer = "yes" | "no" | "unsure";

export type OnboardingQuestion = {
  id: "why" | "how-long" | "has-plan";
  question: string;
  hint?: string;
  options: { value: string; label: string }[];
  skippable: true;
  skipLabel: string;
};

export const HAS_PLAN_LABEL: Record<HasPlanAnswer, string> = { yes: "有", no: "没有", unsure: "不确定" };

export const ONBOARDING_PLAN_QUESTIONS: OnboardingQuestion[] = [
  {
    id: "why",
    question: "当初为什么开始吃它？",
    options: (Object.keys(WHY_LABEL) as WhyStarted[]).map((value) => ({ value, label: WHY_LABEL[value] })),
    skippable: true,
    skipLabel: "先跳过",
  },
  {
    id: "how-long",
    question: "吃了多久了？",
    hint: "说个大概就行。",
    options: (Object.keys(BUCKET_LABEL) as DurationBucket[]).map((value) => ({ value, label: BUCKET_LABEL[value] })),
    skippable: true,
    skipLabel: "先跳过",
  },
  {
    id: "has-plan",
    question: "有没有想好吃到什么时候，或者哪天去问问医生？",
    hint: "有的话，之后可以把日子写下来。没有也完全可以。",
    options: (Object.keys(HAS_PLAN_LABEL) as HasPlanAnswer[]).map((value) => ({ value, label: HAS_PLAN_LABEL[value] })),
    skippable: true,
    skipLabel: "先跳过",
  },
];

export type OnboardingPlanAnswers = { why?: WhyStarted; howLong?: DurationBucket; hasPlan?: HasPlanAnswer };

/** Turns onboarding answers into a plan. Skipped questions leave fields empty. No date is ever filled in for the person. */
export function planFromOnboarding(supplementId: string, a: OnboardingPlanAnswers, today: string): SupplementPlan {
  const plan: SupplementPlan = { supplementId, kind: "unknown", status: "active", changes: [], provenance: { status: "user-entered" } };
  if (a.why) {
    plan.why = a.why;
    plan.provenance.why = "user-entered";
  }
  if (a.howLong) {
    plan.startedAbout = { bucket: a.howLong, answeredOn: today };
    plan.provenance.started = "user-entered";
  }
  // "没有" means no end and no review in mind: an ongoing plan. "有" and "不确定" wait for the person to say more.
  if (a.hasPlan === "no") {
    plan.kind = "ongoing";
    plan.provenance.kind = "user-entered";
  }
  return plan;
}

// ---------------------------------------------------------------------------
// Personal context that changes over time. Optional, user-initiated, private by default.
// ---------------------------------------------------------------------------

/** Every entry carries when it was last updated, and stays out of any family summary unless the person says otherwise. */
type Entry<T> = T & { updatedOn: string; private: boolean };

export type PersonalContext = {
  /** A note about periods. `significantChange`: the person says bleeding changed a lot. Never changes a schedule. */
  menstruation?: Entry<{
    note?: string; significantChange?: boolean;
    /** First and last days the person typed, oldest first. No `end`: still going, or not filled in. Nothing is predicted from them. */
    periods?: Period[];
    /** What a clinician told the person, in the person's words. Shown back, never acted on. */
    clinicianNote?: string;
  }>;
  pregnancy?: Entry<object>;
  planningPregnancy?: Entry<object>;
  breastfeeding?: Entry<object>;
  newMedication?: Entry<{ text: string }>;
  upcomingSurgery?: Entry<{ date?: string }>;
  newConcern?: Entry<{ text: string }>;
};

export type Period = { start: string; end?: string };

/** An open period is shown for this many days at most, so a forgotten end does not fill the calendar. */
export const OPEN_PERIOD_DAYS = 10;

/** The whole, believable ones of what was saved. */
export function periodsOf(context: PersonalContext): Period[] {
  const list: unknown = context.menstruation?.periods;
  if (!Array.isArray(list)) return [];
  return list.filter((p): p is Period => typeof p?.start === "string" && isDate(p.start) && (p.end === undefined || (typeof p.end === "string" && isDate(p.end) && p.end >= p.start)))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** Whether the person wrote that a period was going on that day. Never true for a day after today. */
export function inPeriod(periods: Period[], date: string, today: string): boolean {
  if (date > today) return false;
  return periods.some((p) => date >= p.start && (p.end ? date <= p.end : date < addDays(p.start, OPEN_PERIOD_DAYS)));
}

export type PeriodProblem = "start" | "end" | "future" | "overlap";

export function periodProblem(p: Period, others: Period[], today: string): PeriodProblem | null {
  if (!isDate(p.start)) return "start";
  if (p.end !== undefined && (!isDate(p.end) || p.end < p.start)) return "end";
  if (p.start > today || (p.end ?? p.start) > today) return "future";
  const last = p.end ?? p.start;
  return others.some((o) => p.start <= (o.end ?? o.start) && last >= o.start) ? "overlap" : null;
}

export type ContextKey = keyof PersonalContext;

export const CONTEXT_KEYS: ContextKey[] = ["menstruation", "pregnancy", "planningPregnancy", "breastfeeding", "newMedication", "upcomingSurgery", "newConcern"];

export const CONTEXT_LABEL: Record<ContextKey, string> = {
  menstruation: "月经有变化",
  pregnancy: "怀孕了",
  planningPregnancy: "在备孕",
  breastfeeding: "在哺乳",
  newMedication: "开始吃新的药",
  upcomingSurgery: "有手术安排",
  newConcern: "有新的不舒服或担心",
};

/** Builds an entry. Private unless the person explicitly chose otherwise. */
export function contextEntry<T extends object>(data: T, today: string, isPrivate: boolean = true): Entry<T> {
  return { ...data, updatedOn: today, private: isPrivate };
}

export type ShareableContext = { key: ContextKey; label: string; updatedOn: string };

/**
 * What a family summary may include. Nothing by default. For an entry the person made non-private,
 * only its heading and date: never the note, the medicine name, the surgery date or the concern.
 */
export function shareable(context: PersonalContext): ShareableContext[] {
  return CONTEXT_KEYS.flatMap((key) => {
    const entry = context[key];
    return entry && entry.private === false ? [{ key, label: CONTEXT_LABEL[key], updatedOn: entry.updatedOn }] : [];
  });
}

/** Every user-facing string this file can produce that does not depend on input. For wording checks. */
export function planStaticText(): string[] {
  return [
    ...Object.values(PLAN_KIND_LABEL), ...Object.values(PLAN_STATUS_LABEL), ...Object.values(PLAN_CHANGE_LABEL),
    ...Object.values(PLAN_PROVENANCE_LABEL), ...Object.values(BUCKET_LABEL), ...Object.values(HAS_PLAN_LABEL),
    ...Object.values(CONTEXT_LABEL), ...Object.values(REVIEW_BY), REVIEW_PROMPT_BASIS, REVIEW_PROMPT_SOURCE.name,
    ...ONBOARDING_PLAN_QUESTIONS.flatMap((q) => [q.question, q.hint ?? "", q.skipLabel, ...q.options.map((o) => o.label)]),
  ];
}
