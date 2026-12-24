// The one place where an amount becomes the person's own. It is only ever called from a button they pressed.
import { isKnown } from "@/lib/day";
import { dateKey } from "@/lib/intake";
import type { Advice, FromLabel } from "@/lib/label-directions";
import { here, updateItem } from "@/lib/store";
import type { Food } from "@/lib/supplements";
import { joinAmount, type Unit } from "@/lib/typed-amount";
import { foodOf } from "./content";

export function confirmAmount(id: string, a: { n: number; unit: Unit | null; food: Food; advice: Advice | null; same: boolean }) {
  const chosen = a.advice?.choices.find((c) => c.each?.n === a.n) ?? a.advice?.choices[0];
  const fromLabel: FromLabel | undefined = a.advice && chosen ? { way: chosen.way, when: a.advice.when, source: a.advice.source, same: a.same, on: dateKey(new Date()) } : undefined;
  updateItem(id, { ...(isKnown(id) ? { amount: a.n } : { amountText: joinAmount(a.n, a.unit!) }), food: a.food, verified: true, fromLabel });
}

/** "和我的瓶子一致": the product and what its label says are what is in the person's hand. */
export function confirmLabel(id: string, advice: Advice, n: number) {
  const unit = advice.choices[0].way.unit;
  const old = here().items[id];
  confirmAmount(id, { n, unit, food: advice.when ? foodOf(advice.when) : isKnown(id) ? old.food : "any", advice, same: true });
}
