// Turns the prototype state into the day shown on screen.
import { SUPPLEMENTS, type MomentId, type Supplement } from "./supplements.ts";
import { allowedMoments, buildDay, type Answers, type Item, type Moment } from "./schedule.ts";
import type { ReminderDay, State } from "./store.ts";
import { shiftDate, slotKey, type Slot } from "./intake.ts";
import { isActive } from "./profile.ts";
import {
  applySnooze, dueNow, emptyLedger, markDelivered, nextReminders, snoozeChoices,
  type Now, type Reminder, type ReminderState, type SnoozeChoice,
} from "./reminders.ts";

export function answers(s: State): Answers {
  return { meds: s.meds, thinner: s.thinner, bp: s.bp, breakfast: s.breakfast, dinner: s.dinner, skipsBreakfast: s.skipsBreakfast };
}

export function included(s: State): Supplement[] {
  return SUPPLEMENTS.filter((x) => s.items[x.id].included);
}

export function itemOf(s: State, x: Supplement): Item {
  const it = s.items[x.id];
  return { id: x.id, amount: it.amount, perDay: x.perDay, food: it.food, prefer: x.prefer, confirmed: it.verified };
}

export function dayOf(s: State): Moment[] {
  return buildDay(included(s).map((x) => itemOf(s, x)), answers(s), s.overrides);
}

export const logKey = (momentId: string, id: string) => `${momentId}:${id}`;

export function momentDone(s: State, m: Moment): boolean {
  return m.entries.every((e) => s.log[logKey(m.id, e.id)]);
}

/** Today's items as flat slots, for the intake log. Paused and archived supplements are left out. */
export function slotsOf(s: State): Slot[] {
  return dayOf(s).flatMap((m) => m.entries.filter((e) => isActive(s.profile, e.id)).map((e) => ({ momentId: m.id, id: e.id, time: m.time })));
}

// ---------------------------------------------------------------------------
// When the routine began
// ---------------------------------------------------------------------------

/** False for a day before the routine began: nothing was scheduled then, so nothing can be unrecorded. */
export function scheduledOn(s: State, date: string): boolean {
  return !s.routineSince || date >= s.routineSince;
}

/** The slots a given day is measured against. Empty before the routine began. */
export function slotsOn(s: State, date: string): Slot[] {
  return scheduledOn(s, date) ? slotsOf(s) : [];
}

// ---------------------------------------------------------------------------
// Moving a supplement to another moment
// ---------------------------------------------------------------------------

export type Placement = {
  /** Where it sits now. Two moments for a twice-a-day item. */
  current: MomentId[];
  /** The moments the person may choose between. Fewer than two: the label fixes it. */
  options: MomentId[];
  /** Why it sits where it does, in the words of the scheduling rules. */
  reason: string;
};

/** Where one supplement sits and where it may go. The rules are `allowedMoments`; nothing is decided here. */
export function placementOf(s: State, id: string): Placement {
  const x = SUPPLEMENTS.find((p) => p.id === id);
  const day = dayOf(s);
  const current = day.filter((m) => m.entries.some((e) => e.id === id)).map((m) => m.id);
  const reason = day.flatMap((m) => m.entries).find((e) => e.id === id)?.reason ?? "";
  if (!x || !s.items[id]?.included) return { current, options: [], reason };
  const item = itemOf(s, x);
  return { current, options: item.perDay === 1 ? allowedMoments(item, answers(s)) : [], reason };
}

/**
 * The person's choice of moment for one supplement. A moment the label does not allow changes nothing.
 * A record already made today moves with it, so today does not ask again; earlier days keep theirs.
 */
export function moveSupplement(s: State, id: string, to: MomentId, today: string): Partial<State> {
  const { current, options } = placementOf(s, id);
  if (!options.includes(to)) return {};
  const overrides = { ...s.overrides, [id]: to };
  const from = current[0];
  const rec = from ? s.intake[today]?.[slotKey(from, id)] : undefined;
  if (!rec || from === to || s.intake[today]?.[slotKey(to, id)]) return { overrides };
  const day = { ...s.intake[today], [slotKey(to, id)]: rec };
  delete day[slotKey(from, id)];
  return { overrides, intake: { ...s.intake, [today]: day } };
}

// ---------------------------------------------------------------------------
// Reminders: the app's state in the shape src/lib/reminders.ts decides from
// ---------------------------------------------------------------------------

/** The reminder ledger of `date`. A ledger kept for another day is not used: nothing carries over. */
export function reminderDayOf(s: State, date: string): ReminderDay {
  return s.reminderDay && s.reminderDay.date === date ? s.reminderDay : { date, ledger: emptyLedger(), open: {} };
}

export function reminderStateOf(s: State, date: string): ReminderState {
  const call = s.who === "other" ? s.callName.trim() : "";
  return {
    date,
    moments: dayOf(s),
    items: Object.fromEntries(included(s).map((x) => [x.id, { name: s.items[x.id].name, food: s.items[x.id].food }])),
    lifecycle: s.profile.lifecycle,
    marks: s.intake[date] ?? {},
    settings: { remindersOn: s.profile.remindersOn, privacy: s.profile.reminderPrivacy, quietAfter: s.profile.quietAfter },
    ...(call ? { family: { callName: call, greeting: true } } : {}),
    ledger: reminderDayOf(s, date).ledger,
  };
}

/** Every reminder due at `now` is noted as shown. null when there is none, so calling it again changes nothing. */
export function deliverDue(s: State, now: Now): Partial<State> | null {
  let st = reminderStateOf(s, now.date);
  const due = dueNow(nextReminders(st, now), now).filter((r) => r.momentId !== null);
  if (due.length === 0) return null;
  const day = reminderDayOf(s, now.date);
  const open = { ...day.open };
  for (const r of due) {
    const id = r.momentId as MomentId;
    open[id] = { at: now.time, before: day.ledger.moments[id] ?? null };
    st = markDelivered(st, r, now);
  }
  return { reminderDay: { date: now.date, ledger: st.ledger, open } };
}

/**
 * The reminders on screen at `now`: each one as the rules produced it when it was shown, re-read
 * against what has been recorded since, so it only ever lists what is left. Gone when nothing is left,
 * in quiet time, and when reminders are off.
 */
export function openReminders(s: State, now: Now): Reminder[] {
  const real = reminderStateOf(s, now.date);
  if (!real.settings.remindersOn || now.time >= (real.settings.quietAfter ?? "24:00")) return [];
  const day = reminderDayOf(s, now.date);
  const out: Reminder[] = [];
  for (const m of real.moments) {
    const shown = day.open[m.id];
    if (!shown || shown.at > now.time) continue;
    const moments = { ...day.ledger.moments };
    if (shown.before) moments[m.id] = shown.before;
    else delete moments[m.id];
    const then: Now = { date: now.date, time: shown.at };
    const r = dueNow(nextReminders({ ...real, ledger: { ...day.ledger, moments } }, then), then).find((x) => x.momentId === m.id);
    if (r) out.push({ ...r, snoozes: snoozeChoices(real, m.id) });
  }
  return out;
}

/** "过会儿" or "还没吃饭" for one moment. The reminder on screen, if any, is put away. */
export function snoozeMoment(s: State, momentId: MomentId, choice: SnoozeChoice, now: Now): Partial<State> {
  const day = reminderDayOf(s, now.date);
  const next = applySnooze(reminderStateOf(s, now.date), momentId, choice, now);
  const open = { ...day.open };
  delete open[momentId];
  return { reminderDay: { date: now.date, ledger: next.ledger, open } };
}

export function closeReminder(s: State, momentId: MomentId, date: string): Partial<State> {
  const day = reminderDayOf(s, date);
  if (!day.open[momentId]) return {};
  const open = { ...day.open };
  delete open[momentId];
  return { reminderDay: { ...day, open } };
}

/**
 * What the next reminder would look like, with or without privacy mode. Later today if one is still
 * to come, otherwise the first one of a new day. null when reminders are off or nothing is scheduled.
 */
export function previewReminder(s: State, now: Now, privacy: boolean): { reminder: Reminder; day: "today" | "tomorrow" } | null {
  const base = reminderStateOf(s, now.date);
  const st: ReminderState = { ...base, settings: { ...base.settings, privacy } };
  const today = nextReminders(st, now).find((r) => r.momentId !== null);
  if (today) return { reminder: today, day: "today" };
  const date = shiftDate(now.date, 1);
  const first = nextReminders({ ...st, date, marks: {}, ledger: emptyLedger() }, { date, time: "00:00" }).find((r) => r.momentId !== null);
  return first ? { reminder: first, day: "tomorrow" } : null;
}
