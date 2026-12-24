// Turns the prototype state into the day shown on screen.
import { SUPPLEMENTS, type MomentId, type Supplement } from "./supplements.ts";
import { quietFor } from "./night.ts";
import { allowedMoments, buildDay, ORDER, type Answers, type Item, type Moment } from "./schedule.ts";
import type { ItemState, ReminderDay, State } from "./store.ts";
import { keepFacts, withKept, withPanel, type Picked } from "./label.ts";
import { shiftDate, slotId, slotKey, type IntakeRecord, type Slot } from "./intake.ts";
import { fromLabelOf } from "./label-directions.ts";
import { isActive, type ItemLifecycle } from "./profile.ts";
import { entryOn, readVersions, stateOn, type DayState, type ScheduleEntry } from "./plan-schedule.ts";
import {
  applySnooze, dueNow, emptyLedger, markDelivered, nextReminders, snoozeChoices,
  type Now, type Reminder, type ReminderState, type SnoozeChoice,
} from "./reminders.ts";

export function answers(s: State): Answers {
  return { meds: s.meds, thinner: s.thinner, bp: s.bp, breakfast: s.breakfast, dinner: s.dinner, skipsBreakfast: s.skipsBreakfast, bedtime: s.bedtime };
}

/** The samples in the list, each with the label facts that were kept when it joined the routine. */
export function included(s: State): Supplement[] {
  return SUPPLEMENTS.filter((x) => s.items[x.id].included).map((x) => withPanel(withKept(x, s.items[x.id].kept), s.items[x.id].panel));
}

/**
 * Once there is a routine, each sample in it keeps the label facts of that day: newer data in the app never
 * changes a routine by itself. One that is taken out and put back starts from the facts of the day it returns.
 */
export function keepRoutineFacts(s: State, today: string, before?: State): State {
  if (!s.onboarded) return s;
  const joined = SUPPLEMENTS.filter((x) => s.items[x.id].included && (!s.items[x.id].kept || (before && !before.items[x.id]?.included)));
  if (joined.length === 0) return s;
  return { ...s, items: { ...s.items, ...Object.fromEntries(joined.map((x) => [x.id, { ...s.items[x.id], kept: keepFacts(x, today) }])) } };
}

export function itemOf(s: State, x: Supplement): Item {
  const it = s.items[x.id];
  return { id: x.id, amount: it.amount, perDay: x.perDay, food: it.food, prefer: x.prefer, confirmed: it.verified, ...(it.aim ? { aim: it.aim } : {}) };
}

// ---------------------------------------------------------------------------
// One list for every supplement: the five samples and the ones the person typed in
// ---------------------------------------------------------------------------

const CUSTOM_ID = /^extra-(\d+)$/;

/**
 * What every screen says where it knows nothing about a supplement. Honest, never reassuring:
 * no purpose, no dose, no food rule, no overlap, no interaction is ever made up for a typed item.
 */
export const UNKNOWN = {
  purpose: "这一样我们还没查过",
  amount: "照瓶身",
  questions: "还没有人查过，带着瓶子问药师",
  overlap: "没算进这一样",
  reason: "时间是你选的。",
  /** The app proposed the time, for convenience only. */
  proposed: "先和其他补剂放在一起，可以改。瓶身写了时间，就按瓶身。",
  unplaced: "还没定时间",
  article: "这一样我们还没查过，所以这里没有文章，也没有替它写的说明。它是做什么的、吃多少、怎么吃、和别的能不能一起，都以瓶身和药师说的为准。",
} as const;

/** True for a supplement the app has reference data for (the five samples). */
export const isKnown = (id: string): boolean => SUPPLEMENTS.some((x) => x.id === id);

// ---------------------------------------------------------------------------
// How often a day, and when: a typed supplement may stand in several moments, each with its own reminder and its own record
// ---------------------------------------------------------------------------

type Timed = Pick<ItemState, "moment" | "also" | "perDay" | "verified" | "fromLabel">;

/** The moments it stands in, in the order of the day. */
export const momentsOf = (it: Timed): MomentId[] => ORDER.filter((m) => it.moment === m || (Array.isArray(it.also) && it.also.includes(m)));

/** How many times a day it is taken: what the person said, else the label they checked. An unchecked label counts for nothing. */
export function perDayOf(it: Timed): number {
  const from = it.verified ? fromLabelOf(it) : null;
  const says = from?.same && from.way.times && from.way.times[0] === from.way.times[1] ? from.way.times[0] : 1;
  const n = it.perDay ?? says;
  return Number.isInteger(n) && n > 0 ? Math.min(n, ORDER.length) : 1;
}
/** How many of those times have no moment yet. */
export const missingOf = (it: Timed): number => Math.max(0, perDayOf(it) - momentsOf(it).length);

/** The person's moments in place of those that are there. */
export function withMoments(it: ItemState, at: MomentId[]): ItemState {
  const [first, ...also] = ORDER.filter((m) => at.includes(m));
  const next: ItemState = { ...it, moment: first ?? null };
  delete next.proposed;
  if (also.length) next.also = also; else delete next.also;
  return next;
}

/** One line to choose from for each time of the day: where it stands, or null while that time is still to be chosen. */
export const timeRows = (it: Timed): (MomentId | null)[] => [...momentsOf(it), ...Array.from({ length: missingOf(it) }, () => null)];

/** How many times a day, as the person says. Fewer than there are: the later ones go. More: they wait to be chosen. */
export function timesADay(it: ItemState, n: number): ItemState {
  const at = momentsOf(it), next = { ...it, perDay: n };
  return at.length > n ? withMoments(next, at.slice(0, n)) : next;
}

/** One supplement of the routine, the same shape whether it is a sample or typed in. */
export type RoutineItem = {
  /** Stable: a sample's id, or "extra-N" for a typed one. Never changes when it is renamed. */
  id: string;
  name: string;
  /** False: nothing about it was looked up. Purpose, amount, food rule, questions and overlaps are all unknown. */
  known: boolean;
  /** Typed supplement only: the first moment it stands in. null for a sample (the rules place it) and for "not placed yet". */
  moment: MomentId | null;
  /** Typed supplement only: how many of its times a day still have no moment. */
  missing: number;
  /** False only for a typed supplement with no time yet. It is listed under "还没定时间", never dropped. */
  placed: boolean;
  lifecycle: ItemLifecycle;
  /** The amount in the person's own words, or "" when they left it to the bottle. Typed supplements only. */
  amountText: string;
  verified: boolean;
};

/** Ids of the typed supplements in the list, in the order they were added. */
export function customIds(s: State): string[] {
  const ids = Object.keys(s.items).filter((id) => s.items[id].custom && s.items[id].included);
  const at = (id: string) => { const i = s.extras.indexOf(s.items[id].name); return i < 0 ? s.extras.length : i; };
  return ids.sort((a, b) => at(a) - at(b));
}

/** True while what is on screen is the demo set: before setting up, and after setting up with the demo photo. */
export const isSample = (s: State): boolean => !s.onboarded || s.photo === "sample";

/** Every supplement in the list: samples first, then typed ones. Paused and archived ones are included. */
export function routineItems(s: State): RoutineItem[] {
  const of = (id: string, known: boolean): RoutineItem => {
    const it = s.items[id];
    const moment = known ? null : momentsOf(it)[0] ?? null;
    return {
      id, name: it.name, known, moment, missing: known ? 0 : missingOf(it), placed: known || moment !== null,
      lifecycle: s.profile.lifecycle[id] ?? "active", amountText: known ? "" : (it.amountText ?? "").trim(), verified: it.verified && (known || !!it.amountText?.trim()),
    };
  };
  return [...included(s).map((x) => of(x.id, true)), ...customIds(s).map((id) => of(id, false))];
}

/** One item by id, also when it is no longer in the list (its records still need a name). */
export function routineItem(s: State, id: string): RoutineItem | null {
  const found = routineItems(s).find((x) => x.id === id);
  if (found) return found;
  const it = s.items[id];
  if (!it) return null;
  const known = isKnown(id);
  return { id, name: it.name, known, moment: null, missing: 0, placed: false, lifecycle: s.profile.lifecycle[id] ?? "active", amountText: known ? "" : (it.amountText ?? "").trim(), verified: it.verified };
}

/** Typed supplements still in use with a time that is not chosen yet, the only one or one of several. Shown under "还没定时间" with a way to pick it. */
export function unplacedOf(s: State): RoutineItem[] {
  return routineItems(s).filter((x) => x.missing > 0 && x.lifecycle === "active");
}

/** Time and label of one moment under these meal times, from the scheduling rules themselves. */
export function momentMeta(a: Answers, id: MomentId): Pick<Moment, "id" | "label" | "time"> {
  const m = buildDay([{ id: "_", amount: 1, perDay: 1, food: "any", prefer: id }], a, { _: id })[0];
  return { id, label: m.label, time: m.time };
}

/** Typed supplements put into a day, each with why it stands there. They carry amount 0 ("no number known"). */
export function withTyped(day: Moment[], a: Answers, typed: { id: string; at: MomentId; reason: string }[]): Moment[] {
  if (typed.length === 0) return day;
  const moments = new Map<MomentId, Moment>(day.map((m) => [m.id, { ...m, entries: [...m.entries] }]));
  for (const { id, at, reason } of typed) {
    if (!moments.has(at)) moments.set(at, { ...momentMeta(a, at), entries: [] });
    moments.get(at)!.entries.push({ id, amount: 0, kind: "flex", reason });
  }
  return ORDER.flatMap((id) => (moments.has(id) ? [moments.get(id)!] : []));
}

/**
 * The day: samples placed by the scheduling rules, then each typed supplement in the moment the person
 * chose, or in several when it is taken more than once a day.
 */
export function dayOf(s: State): Moment[] {
  const a = answers(s);
  return withTyped(buildDay(included(s).map((x) => itemOf(s, x)), a, s.overrides), a,
    customIds(s).flatMap((id) => momentsOf(s.items[id]).map((at) => ({ id, at, reason: s.items[id].proposed ?? UNKNOWN.reason }))));
}

const blankCustom = (name: string, moment: MomentId | null): ItemState => ({
  name, included: true, sure: true, backPhoto: false, verified: false, amount: 0, food: "any", since: "", custom: true, moment, amountText: "",
});

/** Every item id in use or in the records. An id is there more than once when records or earlier lists name it. */
const usedIds = (s: State): string[] =>
  [...Object.keys(s.items), ...Object.keys(s.profile.plans), ...Object.values(s.intake).flatMap((day) => Object.keys(day).map(slotId)), ...s.past.flatMap((p) => p.slots.map((x) => x.id))];
const nextCustom = (used: string[]): number => Math.max(0, ...used.map((id) => Number(CUSTOM_ID.exec(id)?.[1] ?? 0))) + 1;

/** A new item of its own for `name`, with the label it was found by, even when an earlier item had that name: old records keep the old label. */
export function addPicked(s: State, name: string, picked: Picked | null): Partial<State> {
  const from = picked ? { identified: picked.identified, label: picked.label, ...(picked.bottle ? { bottle: picked.bottle } : {}) } : {};
  return { extras: [...s.extras, name], items: { ...s.items, [`extra-${nextCustom(usedIds(s))}`]: { ...blankCustom(name, null), ...from } } };
}

/**
 * Keeps `items` in step with the names in `extras`, so that appending a name anywhere is enough.
 * A new name gets an item under the next free "extra-N" (numbers used in the log are never given out again,
 * so old records cannot attach to a new item). A name that left the list takes its item with it; if it
 * has records, or earlier days list it, the item stays, out of the list, so history can still name it. A time saved the old way,
 * under overrides["extra:名字"], moves onto the item. Returns the same object when nothing is to do.
 */
export function adoptExtras(s: State): State {
  const names = [...new Set(s.extras.map((n) => n.trim()).filter(Boolean))];
  let changed = names.length !== s.extras.length || names.some((n, i) => n !== s.extras[i]);
  const items = { ...s.items };
  const overrides = { ...s.overrides };
  const lifecycle = { ...s.profile.lifecycle };
  const used = usedIds(s);
  let next = nextCustom(used);
  for (const name of names) {
    const oldKey = `extra:${name}`;
    const old = overrides[oldKey] as MomentId | undefined;
    const named = Object.keys(items).filter((k) => items[k].custom && items[k].name === name);
    const id = named.find((k) => items[k].included) ?? named[0];
    if (!id) {
      items[`extra-${next++}`] = blankCustom(name, old ?? null);
      changed = true;
    } else if (!items[id].included || old !== undefined) {
      /* Back on the list it may be another bottle: its amount is to be checked again. */
      items[id] = { ...items[id], included: true, verified: items[id].included && items[id].verified, moment: old ?? items[id].moment ?? null };
      changed = true;
    }
    if (old !== undefined) { delete overrides[oldKey]; changed = true; }
  }
  for (const id of Object.keys(items)) {
    const it = items[id];
    if (!it.custom || !it.included || names.includes(it.name)) continue;
    changed = true;
    /* Added again one day, it starts in use, not paused or put away. */
    delete lifecycle[id];
    if (used.filter((u) => u === id).length > 1) items[id] = { ...it, included: false };
    else delete items[id];
  }
  return changed ? { ...s, extras: names, items, overrides, profile: { ...s.profile, lifecycle } } : s;
}

/** A new name for any item. Empty, unchanged, or already used by another typed supplement: nothing changes. */
export function renameIn(s: State, id: string, name: string): Partial<State> {
  const it = s.items[id];
  const clean = name.trim();
  if (!it || !clean || clean === it.name) return {};
  if (!it.custom) return { items: { ...s.items, [id]: { ...it, name: clean } } };
  if (s.extras.includes(clean)) return {};
  const next = { ...it, name: clean };
  if (it.seen) { next.seen = { ...it.seen }; delete next.seen.unnamed; }
  /* A proposal went by the name it had. In setup it is made again; later the time stays and only says what is still true. */
  if (it.proposed && s.onboarded) next.proposed = UNKNOWN.proposed;
  return { items: { ...s.items, [id]: it.proposed && !s.onboarded ? withMoments(next, []) : next }, extras: s.extras.map((n) => (n === it.name ? clean : n)) };
}

/** The person's time for a typed supplement, or null to take it out of the day. Nothing else changes. */
export function placeCustom(s: State, id: string, to: MomentId | null): Partial<State> {
  const it = s.items[id];
  if (!it?.custom) return {};
  return { items: { ...s.items, [id]: withMoments(it, to ? [to] : []) } };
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
// Which days each one is planned
// ---------------------------------------------------------------------------

/** The confirmed versions of a supplement's schedule. Anything saved that is not whole is left out, which leaves every day. */
export const versionsOf = (s: State, id: string): ScheduleEntry[] => readVersions(s.profile.plans[id]?.schedule);

/** What `date` is in the plan of this supplement. Without a confirmed schedule every day is "active". */
export const planDayOf = (s: State, id: string, date: string): DayState => stateOn(versionsOf(s, id), date);

/**
 * No schedule was ever confirmed. The supplement stays on Today, so nothing disappears, but it is never taken for
 * daily: nothing reminds of it until the person says which days. The demo is not asked.
 */
export function needsSchedule(s: State, id: string): boolean {
  return s.onboarded && versionsOf(s, id).length === 0;
}

/** due: confirmed for that day. off: a pause, another weekday, outside the plan, paused by hand, put away or not in the list. */
export type ScheduleState = "due" | "off" | "as-needed" | "unconfirmed";

/** The one answer for anything that reminds, counts or completes a group by itself: the phone app, the calendar, a widget. Only "due" may. */
export function scheduleState(s: State, id: string, date: string): ScheduleState {
  const it = s.items[id];
  if (!it?.included || !isActive(s.profile, id)) return "off";
  if ((s.profile.pauses?.[id] ?? []).some((p) => p.from <= date && (!p.to || date < p.to))) return "off";
  if (s.onboarded && !entryOn(versionsOf(s, id), date)) return "unconfirmed";
  const st = planDayOf(s, id, date);
  return st === "active" ? "due" : st === "as-needed" || st === "unconfirmed" ? st : "off";
}

/** In the routine, but not planned that day: a pause, another weekday, only when needed, before or after the plan. */
export function notPlannedOn(s: State, date: string): (Slot & { state: Exclude<DayState, "active"> })[] {
  if (!scheduledOn(s, date)) return [];
  const recorded = new Set(Object.keys(s.intake[date] ?? {}));
  return listOn(s, date).flatMap((x) => {
    const state = planDayOf(s, x.id, date);
    return state === "active" || recorded.has(slotKey(x.momentId, x.id)) ? [] : [{ ...x, state }];
  });
}

/** Pausing and resuming by hand, with the day it happened. */
function keepPauses(before: State, after: State, today: string): State {
  const was = before.profile.lifecycle;
  const is = after.profile.lifecycle;
  if (was === is || !before.routineSince) return after;
  const pauses = { ...after.profile.pauses };
  let changed = false;
  for (const id of new Set([...Object.keys(was), ...Object.keys(is)])) {
    const a = was[id] === "paused";
    const b = is[id] === "paused";
    if (a === b) continue;
    const list = pauses[id] ?? [];
    const last = list.at(-1);
    changed = true;
    if (b) pauses[id] = last?.to === today ? [...list.slice(0, -1), { from: last.from }] : [...list, { from: today }];
    /* Paused and resumed on one day: there was no day without it. */
    else pauses[id] = last && !last.to ? (last.from === today ? list.slice(0, -1) : [...list.slice(0, -1), { ...last, to: today }]) : list;
  }
  return changed ? { ...after, profile: { ...after.profile, pauses } } : after;
}

// ---------------------------------------------------------------------------
// When the routine began
// ---------------------------------------------------------------------------

/** False for a day before the routine began: nothing was scheduled then, so nothing can be unrecorded. */
export function scheduledOn(s: State, date: string): boolean {
  return !s.routineSince || date >= s.routineSince;
}

const sameSlots = (a: Slot[], b: Slot[]) =>
  a.length === b.length && a.every((x, i) => x.id === b[i].id && x.momentId === b[i].momentId && x.time === b[i].time);

/**
 * Keeps the list as it was for the days before `today`, the first time it changes on a day. Pausing, archiving,
 * removing, moving, resuming or other meal times then never rewrite a day that is over. Nothing is kept
 * before the routine has a first day.
 */
function keepPast(before: State, after: State, today: string): State {
  const last = after.past[after.past.length - 1];
  if (!before.routineSince || (last && last.until >= today)) return after;
  const slots = slotsOf(before);
  return sameSlots(slots, slotsOf(after)) ? after : { ...after, past: [...after.past, { until: today, slots }] };
}

/** Everything that follows from a change to the state, in order. `update` runs it on every change. */
export function afterChange(before: State, merged: State, today: string): State {
  merged = keepRoutineFacts(merged, today, before);
  merged = keepPauses(before, merged, today);
  const next = adoptExtras(merged);
  const kept = keepPast(before, next, today);
  /* A deleted typed supplement that earlier days still list keeps its name: adopt again, knowing that. */
  return settleRecords(kept === next ? next : adoptExtras({ ...merged, past: kept.past }), today);
}

/** Data saved before `past` existed: the days each supplement joined and left (`addedOn`, `leftOn`) become lists. */
export function pastFromDates(s: State): State {
  const dated = Object.values(s.items).flatMap((it) => [it.addedOn, it.leftOn]).filter((d): d is string => typeof d === "string" && d !== "");
  if (dated.length === 0) return s;
  const plain = Object.fromEntries(Object.entries(s.items).map(([id, it]) => { const next = { ...it }; delete next.addedOn; delete next.leftOn; return [id, next]; }));
  if (s.past.length > 0) return { ...s, items: plain };
  const past = [...new Set(dated)].sort().map((until) => ({
    until,
    slots: slotsOf({
      ...s,
      items: Object.fromEntries(Object.entries(s.items).map(([id, it]) =>
        [id, { ...it, included: (it.addedOn ?? "") < until && (it.leftOn ? until <= it.leftOn : it.included) }])),
    }),
  }));
  return { ...s, items: plain, past };
}

/** The list in force on `date`: an earlier one when the routine has changed since, otherwise the present one. */
const listOn = (s: State, date: string): Slot[] => s.past.find((p) => date < p.until)?.slots ?? slotsOf(s);

/**
 * The one answer to "what does this day consist of", for Today, the day before and the Journal alike.
 * A day is judged by what was recorded for it: a supplement recorded under another moment than today's
 * routine has is shown once, where it was recorded, and does not ask again. A day that is over expects
 * exactly what was in the routine then, on the days its schedule covered (`State.past`, `versionsOf`), whatever happened to the list since. Whatever was recorded is always in the list, also for a supplement since
 * paused, archived or removed, and on a day before the routine began.
 */
export function slotsOn(s: State, date: string): Slot[] {
  const recorded = s.intake[date] ?? {};
  const base = scheduledOn(s, date) ? listOn(s, date).filter((x) => recorded[slotKey(x.momentId, x.id)] || planDayOf(s, x.id, date) === "active") : [];
  const keys = new Set(base.map((x) => slotKey(x.momentId, x.id)));
  const a = answers(s);
  const elsewhere = Object.keys(recorded).filter((key) => !keys.has(key)).map((key): Slot => {
    const momentId = key.slice(0, key.indexOf(":")) as MomentId;
    return { momentId, id: slotId(key), time: momentMeta(a, momentId).time };
  });
  if (elsewhere.length === 0) return base;
  const moved = new Set(elsewhere.map((x) => x.id));
  const all = [...base.filter((x) => recorded[slotKey(x.momentId, x.id)] || !moved.has(x.id)), ...elsewhere];
  return ORDER.flatMap((m) => all.filter((x) => x.momentId === m));
}

/**
 * Run after every change to the state. When a supplement now sits in one other moment, its record of
 * `date` goes along, so the day does not ask again for something already recorded. Where that is not
 * one-to-one (twice a day, not in the day at all, two records) the record stays put and `slotsOn`
 * shows it where it is. No record is ever made up or dropped.
 */
export function settleRecords(s: State, date: string): State {
  const day = s.intake[date];
  if (!day) return s;
  const slots = slotsOf(s);
  let next = day;
  for (const id of new Set(Object.keys(day).map(slotId))) {
    const to = slots.filter((x) => x.id === id).map((x) => slotKey(x.momentId, id));
    const from = Object.keys(day).filter((key) => slotId(key) === id);
    if (to.length !== 1 || from.length !== 1 || from[0] === to[0]) continue;
    next = { ...next, [to[0]]: day[from[0]] };
    delete next[from[0]];
  }
  return next === day ? s : { ...s, intake: { ...s.intake, [date]: next } };
}

/** The records of a day as the reminders read them: a moment that `slotsOn` leaves out, because its supplement was recorded elsewhere that day, counts as recorded. */
function marksFor(s: State, date: string): Record<string, IntakeRecord> {
  const day = s.intake[date] ?? {};
  const shown = new Set(slotsOn(s, date).map((x) => slotKey(x.momentId, x.id)));
  const out = { ...day };
  for (const x of slotsOf(s)) {
    const key = slotKey(x.momentId, x.id);
    const other = Object.keys(day).find((k) => slotId(k) === x.id);
    if (!out[key] && !shown.has(key) && other) out[key] = day[other];
  }
  return out;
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
  const x = included(s).find((p) => p.id === id);
  const typed = s.items[id];
  /* A typed supplement goes wherever the person says: no label was read that could narrow it. */
  if (typed?.custom) return { current: typed.included ? momentsOf(typed) : [], options: typed.included ? ORDER : [], reason: typed.proposed ?? UNKNOWN.reason };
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
 * `from`: which of its times moves, for one taken more than once a day. Without it, a time that is still missing is filled, and nothing moves.
 */
export function moveSupplement(s: State, id: string, to: MomentId, today: string, which?: MomentId): Partial<State> {
  const { current, options } = placementOf(s, id);
  if (!options.includes(to)) return {};
  const it = s.items[id];
  if (it?.custom && (current.length > 1 || missingOf(it) > 0)) {
    if (current.includes(to) || (which ? !current.includes(which) : missingOf(it) === 0)) return {};
    if (!which) return { items: { ...s.items, [id]: { ...withMoments(it, [...current, to]), ...(it.timeOffer ? { timeOffer: false } : {}) } } };
  }
  const put: Partial<State> = it?.custom ? { items: { ...s.items, [id]: withMoments(it, [...current.filter((m) => m !== (which ?? current[0])), to]) } } : { overrides: { ...s.overrides, [id]: to } };
  /* The person chose a time: an offer that was still open is answered with it. */
  const items = put.items ?? s.items;
  const place: Partial<State> = s.items[id]?.timeOffer ? { ...put, items: { ...items, [id]: { ...items[id], timeOffer: false } } } : put;
  const from = which ?? current[0];
  const rec = from ? s.intake[today]?.[slotKey(from, id)] : undefined;
  if (!rec || from === to || s.intake[today]?.[slotKey(to, id)]) return place;
  const day = { ...s.intake[today], [slotKey(to, id)]: rec };
  delete day[slotKey(from, id)];
  return { ...place, intake: { ...s.intake, [today]: day } };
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
    /* Only what is confirmed for that day is reminded of. */
    moments: dayOf(s).map((m) => ({ ...m, entries: m.entries.filter((e) => scheduleState(s, e.id, date) === "due") })).filter((m) => m.entries.length > 0),
    items: Object.fromEntries(routineItems(s).map((x) => [x.id, { name: x.name, food: s.items[x.id].food }])),
    lifecycle: s.profile.lifecycle,
    marks: marksFor(s, date),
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
  if (!real.settings.remindersOn) return [];
  const day = reminderDayOf(s, now.date);
  const out: Reminder[] = [];
  for (const m of real.moments) {
    const shown = day.open[m.id];
    if (!shown || shown.at > now.time || now.time >= quietFor(m, real.settings.quietAfter ?? "24:00")) continue;
    const moments = { ...day.ledger.moments };
    if (shown.before) moments[m.id] = shown.before;
    else delete moments[m.id];
    const then: Now = { date: now.date, time: shown.at };
    const r = dueNow(nextReminders({ ...real, ledger: { ...day.ledger, moments } }, then), then).find((x) => x.momentId === m.id);
    if (r) out.push({ ...r, snoozes: snoozeChoices(real, m.id, now) });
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
