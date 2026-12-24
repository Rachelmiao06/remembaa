// What the public label file says about taking a product, and when that is clear enough to put before the person. Pure: the file comes in as text.
// It only ever makes a suggestion to compare with the bottle in hand. Nothing here confirms an amount or a day.
import type { Pack } from "./label-index.ts";
import { labelOf, type SavedLabel } from "./label.ts";
import { seenOf, type KindItem } from "./kind-guide.ts";
import { SUPPLEMENTS } from "./supplements.ts";
import { decode, eachOf, sameDirections, sameWay, type Directions, type Serving, type Way, type When } from "./directions.ts";

export type LabelText = { directions: Directions; serving: Serving | null; year: number; offMarket: boolean };
export type DirectionsIndex = { dataDate: string; labels: Map<number, LabelText> };

export function parseDirections(text: string): DirectionsIndex {
  const lines = text.split("\n");
  const labels = new Map<number, LabelText>();
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    const [code, y, ids] = lines[i].split("\t");
    const one: LabelText = { ...decode(code), year: 2000 + parseInt(y, 10), offMarket: y.endsWith("-") };
    let at = 0;
    for (const d of ids.split(" ")) labels.set((at += parseInt(d, 36)), one);
  }
  return { dataDate: (JSON.parse(lines[0]) as { dataDate: string }).dataDate, labels };
}

/** Where a suggestion comes from. dsld: the label in the public file. maker: the maker's own product page. photo: read from the back of the bottle. */
export type AdviceSource =
  | { kind: "dsld"; labelId: number; year: number; offMarket: boolean; dataDate: string; /** Labels of the same product that say the same. */ alike: number }
  | { kind: "maker"; name: string; url: string; readOn: string }
  | { kind: "photo"; on: string; words: string };
export type Choice = { way: Way; each: { n: number; times: number | null; fromDay: boolean } | null };
export type Advice = { choices: Choice[]; when: When | null; serving: Serving | null; source: AdviceSource };
/** bottle: labels that may be hers say different amounts, so which one it is comes first. none: nothing was found that can be shown. */
export type Finding = { is: "found"; advice: Advice; /** The reference product it was found for, by its id. */ like?: string }
  | { is: "bottle"; /** A reference product with the same kind of name. Nothing of its maker was read, so it is only asked about. */ guess?: string } | { is: "none" };

export const adviceOf = (d: Directions, serving: Serving | null, source: AdviceSource): Advice =>
  ({ choices: d.ways.map((way) => ({ way, each: eachOf(way, serving) })), when: d.when, serving, source });

/** The label she said is hers. Another edition of it that says something else is shown beside it: which one is on the bottle is hers to see. */
export function forLabel(x: DirectionsIndex, labelId: number, others: number[]): Finding {
  const own = x.labels.get(labelId);
  if (!own) return { is: "none" };
  const more = others.map((id) => x.labels.get(id)).filter((o): o is LabelText => !!o && !sameDirections(o.directions, own.directions));
  const extra = more.flatMap((o) => o.directions.ways.map((way) => ({ way, each: eachOf(way, o.serving) })));
  const advice = adviceOf(own.directions, own.serving, { kind: "dsld", labelId, year: own.year, offMarket: own.offMarket, dataDate: x.dataDate, alike: others.length - more.length });
  for (const e of extra) if (!advice.choices.some((c) => sameWay(c.way, e.way))) advice.choices.push(e);
  return { is: "found", advice: advice.choices.length > 3 ? { ...advice, choices: advice.choices.slice(0, 1) } : { ...advice, when: more.every((o) => o.directions.when === own.directions.when) ? advice.when : null } };
}

/**
 * Labels that may be hers after a photo. They have to agree: one that says something else, or most of them unread, and the bottle is asked
 * for first. The newest stands for them.
 */
export function forSeen(x: DirectionsIndex, ids: number[]): Finding {
  const read = ids.flatMap((id) => { const l = x.labels.get(id); return l ? [{ id, l }] : []; });
  if (read.length === 0) return ids.length > 1 ? { is: "bottle" } : { is: "none" };
  const [a] = [...read].sort((p, q) => Number(p.l.offMarket) - Number(q.l.offMarket) || q.l.year - p.l.year || q.id - p.id);
  if (read.length * 2 < ids.length || read.some((r) => !sameDirections(r.l.directions, a.l.directions) || !sameServing(r.l.serving, a.l.serving))) return { is: "bottle" };
  return { is: "found", advice: adviceOf(a.l.directions, a.l.serving, { kind: "dsld", labelId: a.id, year: a.l.year, offMarket: a.l.offMarket, dataDate: x.dataDate, alike: read.length - 1 }) };
}
const sameServing = (a: Serving | null, b: Serving | null) => a?.n === b?.n && a?.unit === b?.unit;

/* ---------- The app's own reference products ---------- */

/** The label in the public file that carries the same product name, or the maker's own page where the file has no such label. */
const REFERENCE: Record<string, number | { code: string; name: string; url: string; readOn: string }> = {
  multivitamin: 295321,
  omega: 321716,
  biosil: 334678,
  theanine: 307738,
  magnesium: { code: "3c/;w;3c", name: "Nordic Naturals 官网", url: "https://www.nordic.com/products/magnesium-glycinate/", readOn: "2026-12-23" },
};
export function forReference(x: DirectionsIndex, like: string): Finding {
  const ref = REFERENCE[like];
  if (ref === undefined) return { is: "none" };
  if (typeof ref === "number") { const f = forLabel(x, ref, []); return f.is === "found" ? { ...f, like } : f; }
  const { directions, serving } = decode(ref.code);
  return { is: "found", like, advice: adviceOf(directions, serving, { kind: "maker", name: ref.name, url: ref.url, readOn: ref.readOn }) };
}

/* ---------- For one supplement of the list ---------- */

export type AdviceItem = KindItem & { label?: SavedLabel };

/** What can be put before the person for this one. `known`: it is one of the reference products itself. */
export function findFor(x: DirectionsIndex, id: string, item: AdviceItem): Finding {
  if (!item.custom) return forReference(x, id);
  const label = labelOf(item);
  if (label) return forLabel(x, label.labelId, Array.isArray(label.others) ? label.others : []);
  const seen = seenOf(item);
  if (!seen || !Array.isArray(seen.ids)) return { is: "none" };
  if (seen.like) return forReference(x, seen.like);
  if (seen.ids.length > 0) {
    if (!seen.chosen) return forSeen(x, seen.ids);
    const read = seen.ids.filter((n) => x.labels.has(n)).sort((a, b) => x.labels.get(b)!.year - x.labels.get(a)!.year || b - a);
    return read.length > 0 ? forLabel(x, read[0], read.slice(1)) : { is: "none" };
  }
  if (seen.chosen || seen.brand) return { is: "none" };
  const guess = SUPPLEMENTS.find((s) => s.nameZh === item.name || s.nameZh === seen.named);
  return guess && REFERENCE[guess.id] !== undefined ? { is: "bottle", guess: guess.id } : { is: "none" };
}

/** Before the file is here: whether there is anything to look at. */
export function mayFind(id: string, item: AdviceItem): boolean {
  if (!item.custom) return REFERENCE[id] !== undefined;
  const seen = seenOf(item);
  return !!labelOf(item) || !!seen && (!!seen.like || seen.ids?.length > 0);
}

/** The products among some packages, whatever their size: "Ultimate Omega 2X, 软胶囊". Choosing one chooses no package. */
export type Product = { name: string; form: string | null; ids: number[] };
export function productsOf(packs: Pack[]): Product[] {
  const out = new Map<string, Product>();
  for (const p of packs) {
    const key = `${p.name.toLowerCase()}|${p.form ?? ""}`;
    const at = out.get(key);
    if (at) at.ids.push(p.dsldId); else out.set(key, { name: p.name, form: p.form, ids: [p.dsldId] });
  }
  return [...out.values()].sort((a, b) => b.ids.length - a.ids.length);
}

/**
 * How many she could mean by it, each time. One: the label settles it. Several: it leaves a choice, and the choice is hers.
 * None: more than a few, so she writes it.
 */
export function countsOf(a: Advice): number[] {
  const all = new Set<number>();
  for (const { way, each } of a.choices) {
    if (each) { all.add(each.n); continue; }
    const [from, to] = way.each ?? [1, way.day![1]];
    if (to - from > 5 || !Number.isInteger(from)) return [];
    for (let n = from; n <= to; n++) all.add(n);
  }
  return all.size <= 4 ? [...all].sort((x, y) => x - y) : [];
}

/** What was on the label when the person looked, kept beside what they take. `same`: they take what it says. */
export type FromLabel = { way: Way; when: When | null; source: AdviceSource; same: boolean; on: string };
const isWay = (w: unknown): w is Way => typeof w === "object" && w !== null && typeof (w as Way).unit === "string" && (Array.isArray((w as Way).each) || Array.isArray((w as Way).day));
export const fromLabelOf = (item: { fromLabel?: FromLabel } | undefined): FromLabel | null => (isWay(item?.fromLabel?.way) && typeof item?.fromLabel?.source === "object" ? item!.fromLabel! : null);
