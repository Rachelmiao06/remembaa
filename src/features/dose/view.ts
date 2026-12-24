// What to show for one supplement, put together from its label and the person's day. No state of its own.
import { packsById } from "./packs";
import { answers, isKnown, momentMeta } from "@/lib/day";
import type { LabelIndex } from "@/lib/label-index";
import { labelOf } from "@/lib/label";
import { fromLabelOf, type Advice, type Finding } from "@/lib/label-directions";
import type { State } from "@/lib/store";
import { byId } from "@/lib/supplements";
import { D, howOf, sayWay } from "./content";

/** Maker and product, as the label names them. */
export function productOf(s: State, id: string, f: Finding | null, index: LabelIndex | null): string {
  const item = s.items[id];
  if (isKnown(id)) return byId(id).nameEn;
  const label = labelOf(item);
  if (label) return `${label.facts.brand} · ${label.facts.name}`;
  if (f?.is === "found" && f.like) return byId(f.like).nameEn;
  const source = f?.is === "found" ? f.advice.source : null;
  const pack = source?.kind === "dsld" && index ? packsById(index).get(source.labelId) : null;
  return pack ? [`${pack.brand} · ${pack.name}`, pack.form].filter(Boolean).join("，") : item.seen?.brand ?? "";
}
/** Only for a label that was found through a photo and is no reference product: its name stands in the large index. */
export const needsIndex = (s: State, id: string, f: Finding | null) => !isKnown(id) && f?.is === "found" && !f.like && f.advice.source.kind === "dsld" && !labelOf(s.items[id]);

/** The amount the person confirmed, in words. null: none yet. */
export function amountNow(s: State, id: string): string | null {
  const it = s.items[id];
  if (!it.verified) return null;
  return isKnown(id) ? `${it.amount} ${byId(id).unit}` : it.amountText?.trim() || null;
}
export const lineNow = (s: State, id: string): string | null => {
  const amount = amountNow(s, id);
  return amount && [`每次 ${amount}`, howOf(s.items[id].food, fromLabelOf(s.items[id]), isKnown(id), s.items[id].perDay)].filter(Boolean).join(" · ");
};

/** The label in one line. When it leaves the number open, as it stands there. */
export const headline = (a: Advice, single: boolean) => { const c = a.choices[0]; return sayWay(c.way, single ? c.each : null, a.when); };

/** What has to be said with it: what was worked out rather than read, another way the label names, and where the day does not fit it yet. */
export function notesOf(s: State, id: string, a: Advice, single: boolean, at?: string | null): string[] {
  const [first, ...rest] = a.choices;
  const it = s.items[id];
  const times = first.way.times;
  const moment = at === undefined ? it.moment : at;
  return [
    single && first.each?.fromDay ? D.fromDay(first.way) : "",
    ...rest.map((c) => D.also(sayWay(c.way, c.each?.fromDay ? null : c.each, null))),
    !isKnown(id) && times && times[1] > 1 ? (times[0] === times[1] ? D.twice : D.range)(D.times(times)) + (times[0] > 4 ? D.tooMany : "") : "",
    a.when === "empty" && (moment === "morning" || moment === "evening") ? D.emptyAt(momentMeta(answers(s), moment).label) : "",
  ].filter(Boolean);
}
