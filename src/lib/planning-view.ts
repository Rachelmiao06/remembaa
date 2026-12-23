// What the Journal shows of plan.ts, review.ts, safety.ts and the family summary of reminders.ts: the saved
// state in the shape those files take, and their results with the names the person uses. Pure functions.
// Nothing is decided here. Every date, prompt, question and total comes from those files.
//
// The person's plan and context are kept in `profile.plans` and `profile.context`. They are written with
// `updateProfile` like everything else there, and are never part of a family summary.
import { answers, versionsOf, dayOf, included, itemOf, momentMeta, reminderStateOf, routineItems, slotsOn, type RoutineItem } from "./day.ts";
import {
  CONTEXT_KEYS, KIND_OF, SAMPLE_PLANS, contextEntry, durationSoFar, endLine, planStatusLine, reviewLine, reviewPrompt, shareable, summarizePlans,
  type ContextKey, type PersonalContext, type PlanEdit, type PlanMissing, type ReviewPrompt, type ShareableContext, type SupplementPlan,
} from "./plan.ts";
import { entryOn, lastDay, withVersion, type ScheduleEntry } from "./plan-schedule.ts";
import { isActive, unchecked, type Profile } from "./profile.ts";
import { nextReminders, summaryForFamily, type FamilySummary, type Reminder } from "./reminders.ts";
import { needsReview, reviewRoutine, type FollowUp, type IntakeRow, type MissingRow, type RoutineReview } from "./review.ts";
import { safetyFor, type SafetyAnswer } from "./safety.ts";
import { ingredientTotals, type AppliedQuestion } from "./schedule.ts";
import type { State } from "./store.ts";

// ---------------------------------------------------------------------------
// What the person wrote
// ---------------------------------------------------------------------------

export type { PlanEdit };

export const contextOf = (s: State): PersonalContext => s.profile.context;
export const planEditOf = (s: State, id: string): PlanEdit => s.profile.plans[id] ?? {};

/** For `updateProfile`. A field set to undefined is cleared. */
export function planPatch(s: State, id: string, edit: PlanEdit): Partial<Profile> {
  return { plans: { ...s.profile.plans, [id]: { ...planEditOf(s, id), ...edit } } };
}

/** For `updateProfile`: a schedule the person confirmed, from today on. Days before today keep the version they had. */
export function schedulePatch(s: State, id: string, next: Omit<ScheduleEntry, "from">, today: string): Partial<Profile> {
  return planPatch(s, id, { schedule: withVersion(versionsOf(s, id), next, today) });
}

/** For `updateProfile`: the person's own answer about which days, for one supplement or several at once. */
export function confirmPatch(s: State, ids: string[], kind: "daily" | "as-needed" | "unknown", today: string): Partial<Profile> {
  return { plans: Object.assign({ ...s.profile.plans }, ...ids.map((id) => schedulePatch(s, id, { rule: { kind }, source: "me" }, today).plans).map((plans, i) => ({ [ids[i]]: plans![ids[i]] }))) };
}

/** For `updateProfile`. null takes the entry away. What is written is always private: sharing it is not offered.
 * Once the routine is the person's own, the supplements with something else to ask now are marked for another look. */
export function contextPatch<K extends ContextKey>(s: State, key: K, data: Omit<NonNullable<PersonalContext[K]>, "updatedOn" | "private"> | null, today: string): Partial<Profile> {
  const context: PersonalContext = { ...contextOf(s) };
  delete context[key];
  if (data) Object.assign(context, { [key]: contextEntry(data, today) });
  if (!s.onboarded) return { context };
  const taken = included(s).filter((x) => s.profile.lifecycle[x.id] !== "archived");
  return { context, needsReview: [...new Set([...s.profile.needsReview, ...needsReview(contextOf(s), context, taken, today)])] };
}

// ---------------------------------------------------------------------------
// One supplement's plan
// ---------------------------------------------------------------------------

/** The plan as the person wrote it. Before the first-time flow has ended, the demo plan stands in, marked "sample" field by field. */
export function planOf(s: State, id: string, today?: string): SupplementPlan {
  const demo = s.onboarded ? undefined : SAMPLE_PLANS.find((p) => p.supplementId === id);
  const plan: SupplementPlan = demo
    ? { ...demo, provenance: { ...demo.provenance } }
    : { supplementId: id, kind: "unknown", status: "active", changes: [], provenance: {} };
  const why = s.profile.why[id];
  const startedOn = s.profile.startedOn[id];
  if (why) { plan.why = why; plan.provenance.why = "user-entered"; }
  if (startedOn) { plan.startedOn = startedOn; delete plan.startedAbout; plan.provenance.started = "user-entered"; }
  const edit = planEditOf(s, id);
  if (edit.kind) { plan.kind = edit.kind; plan.provenance.kind = "user-entered"; }
  if (edit.plannedUntil) { plan.plannedUntil = edit.plannedUntil; plan.provenance.plannedUntil = "user-entered"; }
  if (edit.reviewOn) { plan.reviewOn = edit.reviewOn; plan.provenance.reviewOn = "user-entered"; }
  if (edit.recurrenceNote?.trim()) { plan.recurrenceNote = edit.recurrenceNote.trim(); plan.provenance.recurrenceNote = "user-entered"; }
  plan.status = s.profile.lifecycle[id] ?? "active";
  /* A confirmed schedule says more than the kind and the end date written before there was one. */
  const now = today ? entryOn(versionsOf(s, id), today) : null;
  if (now && today) {
    plan.kind = KIND_OF[now.rule.kind];
    plan.provenance.kind = "user-entered";
    const last = lastDay(now.rule);
    if (last) { plan.plannedUntil = { date: last, setBy: now.source === "clinician" ? "clinician" : "me" }; plan.provenance.plannedUntil = "user-entered"; }
    else delete plan.plannedUntil;
    if (last && last < today && plan.status === "active") plan.status = "ended";
  }
  return plan;
}

export type PlanView = {
  plan: SupplementPlan;
  status: string;
  duration: string;
  review: string | null;
  end: string | null;
  prompt: ReviewPrompt | null;
  missing: PlanMissing[];
  /** What the sources that were read say about taking it for a long time. null: nobody looked. */
  longTerm: SafetyAnswer | null;
};

export function planView(s: State, id: string, today: string): PlanView {
  const plan = planOf(s, id, today);
  return {
    plan,
    status: planStatusLine(plan, today),
    duration: durationSoFar(plan, today).label,
    review: reviewLine(plan, today),
    end: endLine(plan, today),
    prompt: reviewPrompt(plan, today, s.items[id].name),
    missing: summarizePlans([plan], today, [], { [id]: s.items[id].name }).missing,
    longTerm: safetyFor(id)?.answers.find((a) => a.id === "long-term") ?? null,
  };
}

// ---------------------------------------------------------------------------
// The whole routine
// ---------------------------------------------------------------------------

export type CheckId = "duplicates" | "amounts" | "medicines" | "context";
/** ran: against everything on file. It still proves nothing; REVIEW_CLOSING says so. */
export type CheckState = "ran" | "partial" | "not-run";

export type RoutineView = {
  review: RoutineReview;
  /** The day as Today shows it: supplements, times and pieces. Typed ones have no number of pieces. */
  day: { products: number; times: number; units: number; typed: number; paused: number };
  typed: RoutineItem[];
  /** Totals that raise a question, and the other ones. */
  askTotals: IntakeRow[];
  otherTotals: IntakeRow[];
  questions: AppliedQuestion[];
  circumstances: FollowUp[];
  /** How many things there are to ask. A plain count of the three lists above. */
  asks: number;
  checks: { id: CheckId; state: CheckState }[];
  /** What is missing: about the whole routine, and per supplement. */
  missingAll: string[];
  missingBy: { id: string; name: string; rows: string[] }[];
};

/** null when the list is empty. Paused supplements are still compared; ones that were put away are not. */
export function routineView(s: State, today: string): RoutineView | null {
  const list = routineItems(s).filter((x) => x.lifecycle !== "archived");
  if (list.length === 0) return null;
  const typed = list.filter((x) => !x.known);
  const profiles = included(s).filter((x) => list.some((y) => y.id === x.id)).map((x) => ({ ...x, nameZh: s.items[x.id].name }));
  const items = [
    ...profiles.map((x) => itemOf(s, x)),
    ...typed.map((x) => ({ id: x.id, amount: 0, perDay: 1 as const, food: "any" as const, prefer: x.moment ?? ("morning" as const) })),
  ];
  const a = answers(s);
  const context = contextOf(s);
  const day = dayOf(s).map((m) => ({ ...m, entries: m.entries.filter((e) => isActive(s.profile, e.id)) })).filter((m) => m.entries.length > 0);
  const inDay = new Set(day.flatMap((m) => m.entries.map((e) => e.id)));
  const review = reviewRoutine({ items, profiles, plans: list.map((x) => planOf(s, x.id, today)), answers: a, context, today, day, names: Object.fromEntries(list.map((x) => [x.id, x.name])) });

  const raised = new Set(ingredientTotals(items, profiles).filter((t) => t.attention).map((t) => t.key));
  const askTotals = review.intake.filter((r) => raised.has(r.key));
  const { questions } = review.interactions;
  const { circumstances } = review;

  const partLabels = typed.length > 0 || profiles.some((p) => !p.backLabelRead);
  const filled = CONTEXT_KEYS.some((k) => context[k]);
  const checks: RoutineView["checks"] = [
    { id: "duplicates", state: profiles.every((p) => p.ingredients.length === 0) ? "not-run" : partLabels ? "partial" : "ran" },
    { id: "amounts", state: review.intake.every((r) => r.compare === "not-compared") ? "not-run" : "partial" },
    /* "No" was about prescribed medicines only, so that check is never a whole one either. */
    { id: "medicines", state: a.meds === null || profiles.every((p) => p.questions.length === 0) ? "not-run" : typed.length > 0 || !review.interactions.checked || a.meds === "no" || unchecked(a).length > 0 ? "partial" : "ran" },
    { id: "context", state: filled && profiles.length > 0 ? "partial" : "not-run" },
  ];

  const single = (m: MissingRow) => m.supplementIds.length === 1;
  const unique = (rows: string[]) => [...new Set(rows)];
  return {
    review,
    day: { products: review.facts.products, times: review.facts.timesPerDay, units: review.facts.unitsPerDay, typed: typed.filter((x) => inDay.has(x.id)).length, paused: list.filter((x) => x.lifecycle === "paused").length },
    typed,
    askTotals,
    otherTotals: review.intake.filter((r) => !raised.has(r.key)),
    questions,
    circumstances,
    asks: askTotals.length + questions.length + circumstances.length,
    checks,
    missingAll: unique(review.missing.filter((m) => !single(m)).map((m) => m.text)),
    missingBy: list.map((x) => ({ id: x.id, name: x.name, rows: unique(review.missing.filter((m) => single(m) && m.supplementIds[0] === x.id).map((m) => m.text)) })).filter((x) => x.rows.length > 0),
  };
}

// ---------------------------------------------------------------------------
// Family
// ---------------------------------------------------------------------------

export type FamilyView = {
  /** Exactly what `summaryForFamily` would return once sharing exists and is agreed to. What was chosen earlier changes nothing here. */
  summary: FamilySummary | null;
  /** Personal context the person opened for sharing. Nothing is, unless they did. */
  context: ShareableContext[];
  /** The notice on the person's own phone when a family message is waiting. null without a message. */
  notice: Pick<Reminder, "title" | "body"> | null;
};

export function familyView(s: State, today: string): FamilyView {
  const st = reminderStateOf(s, today);
  const { sharing } = s.profile;
  const callName = st.family?.callName;
  const from = sharing.withName.trim();
  const waiting = s.profile.familyNote.trim() ? { callName: callName ?? "", greeting: false, message: { id: "note", ...(from ? { from } : {}) } } : undefined;
  const notice = waiting
    ? nextReminders({ ...st, settings: { ...st.settings, remindersOn: true, quietAfter: "24:00" }, family: waiting }, { date: today, time: "12:00" }).find((r) => r.kind === "family-message")
    : undefined;
  /* The same list Today and the Journal count, so the numbers agree: one that was recorded and then paused still counts. */
  const slots = slotsOn(s, today);
  const moments = [...new Set(slots.map((x) => x.momentId))].map((id) => ({
    ...momentMeta(answers(s), id),
    entries: slots.filter((x) => x.momentId === id).map((x) => ({ id: x.id, amount: 0, kind: "flex" as const, reason: "" })),
  }));
  return {
    summary: summaryForFamily({ ...st, moments, lifecycle: {}, sharing: { ...sharing, on: true, dailySummary: true }, callName }),
    context: shareable(contextOf(s)),
    notice: notice ? { title: notice.title, body: notice.body } : null,
  };
}
