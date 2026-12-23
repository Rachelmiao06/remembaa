/**
 * The app's routine in the shape compare() takes. Pure. The amounts are what the person takes and the label states;
 * nothing is estimated: what was not read stays null, and what nobody confirmed stays unconfirmed.
 */
import { meaningOf, type Supplement } from "../lib/supplements.ts";
import { compare, type Comparison, type Library, type Part, type Person } from "./compare.ts";
import { INGREDIENTS, REFERENCE_VALUES, SUM_GROUPS } from "./values.ts";

export const LIBRARY: Library = { values: REFERENCE_VALUES, ingredients: INGREDIENTS, groups: SUM_GROUPS };

/** Her age and kidneys were never asked. Unknown is not "a healthy adult": it keeps the comparison open. */
export const NOT_ASKED: Person = { age: null, conditions: null };

export type Taken = { id: string; amount: number; perDay: number; /** The person checked the number of capsules. */ confirmed?: boolean };

export function partsOf(items: Taken[], profiles: Supplement[]): { parts: Part[]; unread: string[] } {
  const parts: Part[] = [];
  const unread: string[] = [];
  for (const item of items) {
    const p = profiles.find((x) => x.id === item.id);
    if (!p) continue;
    if (!p.backLabelRead) unread.push(p.id);
    const serving = p.facts.servingUnits;
    for (const i of p.ingredients) {
      const known = INGREDIENTS.find((x) => (x.appKey ?? x.id) === i.key);
      if (!known) continue;
      const { form, basis, labelUnit } = meaningOf(p.id, i);
      const per = i.perServing.value;
      parts.push({
        productId: p.id, ingredientId: known.id, form: form ?? null, unit: labelUnit ?? i.unit, basis: basis ?? "unknown",
        amount: per === null || !serving.value ? null : (per * item.amount * item.perDay) / serving.value,
        confirmed: item.confirmed === true && i.perServing.status === "confirmed" && serving.status === "confirmed",
      });
    }
  }
  return { parts, unread };
}

/** One answer per authority for one sum group. A product whose label was not read keeps every answer open. */
export function compareGroup(group: string, items: Taken[], profiles: Supplement[], person: Person = NOT_ASKED): Comparison[] {
  const { parts, unread } = partsOf(items, profiles);
  const inGroup = (p: Part) => INGREDIENTS.find((i) => i.id === p.ingredientId)!.sumGroups.includes(group);
  return compare({ sumGroup: group, parts: parts.filter(inGroup), unreadLabels: unread, person }, LIBRARY, parts);
}
