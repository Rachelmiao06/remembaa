/**
 * Puts a day's supplement amount next to what each authority wrote. One answer per authority, never "the limit".
 * The rule is lopsided on purpose. A number that is unverified or incomplete can still be above a value, and that is said.
 * It can never be below one. There is no answer that means "fine", and no record means "not checked".
 */
import type { Ingredient, ReferenceValue, SumGroup, Unit } from "./types.ts";

export interface Part {
  productId: string;
  ingredientId: string;
  /** A form id from ingredients.json, or null when the label does not say. */
  form: string | null;
  /** For the whole day. null: not read. */
  amount: number | null;
  unit: Unit;
  confirmed: boolean;
  /** For minerals: the element's own weight, or the salt's. */
  basis?: "elemental" | "compound" | "unknown";
}
export interface Person {
  age: number | null;
  pregnant?: boolean;
  breastfeeding?: boolean;
  /** Ids used in population.notFor. null: she was not asked. */
  conditions: string[] | null;
}
export interface Intake {
  sumGroup: string;
  parts: Part[];
  /** Products whose label is not fully read, so the ingredient may be in them too. */
  unreadLabels: string[];
  person: Person;
  /** true only when somebody confirmed that no medicine or other product adds to it. */
  nothingElseCounts?: boolean;
}
export interface Library { values: ReferenceValue[]; ingredients: Ingredient[]; groups: SumGroup[] }

/** Why a comparison stays open. */
export type Open = "unconfirmed" | "amount-missing" | "label-unread" | "unit" | "basis" | "form" | "population" | "applies" | "other-sources";
interface Base { sumGroup: string; amount: number | null; unit: Unit | null; open: Open[] }
interface WithRow extends Base { row: ReferenceValue }
export type Comparison =
  /** Above or level with a UL. */
  | (WithRow & { kind: "over-limit"; relation: "above" | "at" })
  /** Above or level with a number that is not a UL. A reason to ask, never called a limit. */
  | (WithRow & { kind: "over-reference"; relation: "above" | "at" })
  /** A UL that also counts food and other things, while only supplements were added up. */
  | (WithRow & { kind: "supplements-only-part" })
  | (WithRow & { kind: "below-in-scope" })
  | (WithRow & { kind: "not-concluded" })
  | (WithRow & { kind: "reference-only" })
  | (WithRow & { kind: "does-not-apply" })
  | (WithRow & { kind: "no-limit-set" })
  | (Base & { kind: "not-checked"; row: null });

const METRIC: Partial<Record<Unit, number>> = { g: 1_000_000, mg: 1000, mcg: 1 };
const EPSILON = 1e-9;

/** null when there is no recorded way to convert. "mcg DFE" has none on purpose. */
export function convert(amount: number, from: Unit, to: Unit, ingredient: Ingredient | undefined): number | null {
  if (from === to) return amount;
  const a = METRIC[from], b = METRIC[to];
  if (a && b) return (amount * a) / b;
  for (const c of ingredient?.conversions ?? []) {
    if (c.from === from) return convert(amount * c.factor, c.to, to, undefined);
    if (c.to === from) return convert(amount / c.factor, c.from, to, undefined);
  }
  return null;
}

function applies(row: ReferenceValue, all: Part[]): "yes" | "no" | "unknown" {
  if (!row.appliesWhen) return "yes";
  const total = (id: string) => {
    const mine = all.filter((p) => p.ingredientId === id);
    return mine.some((p) => p.amount === null) ? null : mine.reduce((n, p) => n + (convert(p.amount!, p.unit, "mg", undefined) ?? NaN), 0);
  };
  const epa = total("epa"), dha = total("dha");
  if (epa === null || dha === null || Number.isNaN(epa) || Number.isNaN(dha)) return "unknown";
  return (row.appliesWhen.id === "epa-alone" ? dha === 0 : dha > 0 && epa / dha < 0.3) ? "yes" : "no";
}

/** Rows for her age. When an authority has none for it, its rows stay, marked open, so a warning is not lost. */
function rowsFor(rows: ReferenceValue[], age: number | null): { row: ReferenceValue; fits: boolean }[] {
  const inside = (r: ReferenceValue) => age !== null && age >= r.population.ageMin && (r.population.ageMax === null || age <= r.population.ageMax);
  return rows.flatMap((row) => {
    if (inside(row)) return [{ row, fits: true }];
    const sibling = age !== null && rows.some((r) => r.authority === row.authority && r.kind === row.kind && inside(r));
    return sibling ? [] : [{ row, fits: row.kind === "no-UL" }];
  });
}

/** `allParts` is every part of the day, for rows that depend on the EPA and DHA mix. */
export function compare(intake: Intake, lib: Library, allParts: Part[] = intake.parts): Comparison[] {
  const { sumGroup, person } = intake;
  const group = lib.groups.find((g) => g.id === sumGroup);
  const rows = group?.comparable ? lib.values.filter((v) => v.sumGroup === sumGroup) : [];
  if (rows.length === 0) return [{ kind: "not-checked", row: null, sumGroup, amount: null, unit: null, open: [] }];

  return rowsFor(rows, person.age).map(({ row, fits }): Comparison => {
    const base = { sumGroup, unit: row.unit, row };
    if (row.kind === "no-UL") return { ...base, kind: "no-limit-set", amount: null, open: [] };
    const applicable = applies(row, allParts);
    if (applicable === "no") return { ...base, kind: "does-not-apply", amount: null, open: [] };

    const open = new Set<Open>();
    let sum = 0, counted = 0;
    for (const p of intake.parts) {
      const ingredient = lib.ingredients.find((i) => i.id === p.ingredientId);
      if (!ingredient?.sumGroups.includes(sumGroup)) throw new Error(`${p.ingredientId} is not added up in ${sumGroup}`);
      if (p.form !== null && row.forms.excluded.includes(p.form)) continue;
      const named = row.forms.covered === "all" || (p.form !== null && row.forms.covered.includes(p.form));
      if (!named) open.add("form");
      if (p.amount === null || !Number.isFinite(p.amount) || p.amount < 0) { open.add("amount-missing"); continue; }
      if (ingredient.elementalBasis && p.basis !== "elemental") {
        open.add("basis");
        if (p.basis === "compound") continue; // the salt's weight says nothing about the element's
      }
      const n = convert(p.amount, p.unit, row.unit, ingredient);
      if (n === null) { open.add("unit"); continue; }
      if (!p.confirmed) open.add("unconfirmed");
      sum += n;
      counted++;
    }
    if (intake.unreadLabels.length > 0) open.add("label-unread");
    if (applicable === "unknown") open.add("applies");
    const pop = row.population;
    const forOthers = pop.notFor.length > 0 && (person.conditions === null || person.conditions.some((c) => pop.notFor.includes(c)));
    if (!fits || forOthers || (person.pregnant && pop.pregnancy !== "included") || (person.breastfeeding && pop.lactation !== "included")) open.add("population");
    if (row.scope !== "supplements-only" && row.scope !== "total" && !intake.nothingElseCounts) open.add("other-sources");

    const result = { ...base, amount: counted > 0 ? sum : null, open: [...open] };
    if (counted > 0 && sum >= row.value! - EPSILON) {
      const relation = sum > row.value! + EPSILON ? "above" : "at";
      return { ...result, kind: row.kind === "UL" ? "over-limit" : "over-reference", relation };
    }
    if (row.kind !== "UL") return { ...result, kind: "reference-only" };
    if (counted === 0 || result.open.some((o) => o !== "other-sources")) return { ...result, kind: "not-concluded" };
    if (row.scope === "total" || open.has("other-sources")) return { ...result, kind: "supplements-only-part" };
    return { ...result, kind: "below-in-scope" };
  });
}

/** Anything above or level with a published number is worth a question, whichever authority wrote it. */
export const worthAsking = (all: Comparison[]): Comparison[] => all.filter((c) => c.kind === "over-limit" || c.kind === "over-reference");
