// The one place where an amount becomes the person's own. It is only ever called from a button they pressed.
import { isKnown, momentsOf, perDayOf, timesADay, withMoments } from "@/lib/day";
import { dateKey } from "@/lib/intake";
import { settled } from "@/lib/first-day";
import type { Advice, FromLabel } from "@/lib/label-directions";
import { here, updateItem, type ItemState } from "@/lib/store";
import type { Food } from "@/lib/supplements";
import { joinAmount, type Unit } from "@/lib/typed-amount";
import { foodOf } from "./content";

export function confirmAmount(id: string, a: { n: number; unit: Unit | null; food: Food; perDay?: number; advice: Advice | null; same: boolean }) {
  const chosen = a.advice?.choices.find((c) => c.each?.n === a.n) ?? a.advice?.choices[0];
  const fromLabel: FromLabel | undefined = a.advice && chosen ? { way: chosen.way, when: a.advice.when, source: a.advice.source, same: a.same, on: dateKey(new Date()) } : undefined;
  const patch: Partial<ItemState> = { ...(isKnown(id) ? { amount: a.n } : { amountText: joinAmount(a.n, a.unit!) }), food: a.food, verified: true, fromLabel };
  if (isKnown(id)) { updateItem(id, patch); return; }
  /* How often a day comes with it: from the label, or as the person says. */
  const { items, onboarded } = here(), old = items[id], next = { ...old, ...patch, perDay: a.perDay };
  /* In the setup a time the app had proposed is proposed anew. Later nothing moves: a time that is missing waits to be chosen, and only the person's own word takes one away. */
  const timed = !onboarded && old.proposed && perDayOf(next) !== perDayOf(old) ? withMoments(next, []) : a.perDay && momentsOf(next).length > a.perDay ? timesADay(next, a.perDay) : next;
  updateItem(id, { ...patch, perDay: a.perDay, moment: timed.moment, also: timed.also, proposed: timed.proposed && settled(timed.proposed) });
}

/** "和我的瓶子一致": the product and what its label says are what is in the person's hand. */
export function confirmLabel(id: string, advice: Advice, n: number) {
  const unit = advice.choices[0].way.unit;
  const old = here().items[id];
  confirmAmount(id, { n, unit, food: advice.when ? foodOf(advice.when) : isKnown(id) ? old.food : "any", advice, same: true });
}
