// Turns the prototype state into the day shown on screen.
import { SUPPLEMENTS, type Supplement } from "./supplements.ts";
import { buildDay, type Answers, type Item, type Moment } from "./schedule.ts";
import type { State } from "./store.ts";
import type { Slot } from "./intake.ts";
import { isActive } from "./profile.ts";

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
