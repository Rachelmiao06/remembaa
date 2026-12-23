// Which label a supplement was added from, kept as it was on that day. Pure: no index is opened here.
// Four things stay apart, because each can be true without the others:
//   identified  what the person was looking at: a brand and a name, and how it was found
//   label       the one database record shown for it, with its facts copied, never looked up again
//   bottle      what the person said is the same on the bottle in their hand
//   ItemState.verified   the amount was checked against the bottle. Nothing in this file ever sets it.
import type { Supplement } from "./supplements.ts";

export type Identified = {
  brand: string;
  name: string;
  /** text: brand and name were found inside a longer text, such as a copied label. */
  by: "name" | "barcode" | "text";
  /** The digits that were read, for `by: "barcode"`. A barcode names a package, not a formula. */
  barcode?: string;
  /** YYYY-MM-DD */
  on: string;
};

/** Label facts as the database had them. No amount: the bundled index has none. */
export type LabelFacts = {
  brand: string;
  name: string;
  count: number | null;
  unit: string | null;
  /** Codes of the ingredients the name mentions, and of the others in the facts panel (product-terms.json). */
  own: string[];
  inside: string[];
};

export type SavedLabel = {
  database: string;
  /** In DSLD every version of a label has a number of its own, so this names the version too. */
  labelId: number;
  version: {
    /** Year the label was entered, and the market flag it had then. */
    entered: number;
    offMarket: boolean;
    /** The day of the database copy it was read from, and that copy's fingerprint. */
    dataDate: string;
    dataHash: string | null;
  };
  /** The day that copy was downloaded, YYYY-MM-DD. null: not known. */
  retrievedOn: string | null;
  facts: LabelFacts;
  /** Other labels that fitted just as well. Not empty: which one is on the bottle is still open. */
  others: number[];
};

/** What the person said is the same on their bottle. Never the formula, never the amount. */
export type ConfirmedBottle = { on: string; same: ("brand" | "name" | "count")[] };

export type Picked = { identified: Identified; label: SavedLabel; bottle: ConfirmedBottle | null };

/** A copy that shares nothing with the index it came from. */
export const frozen = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The saved label of an item, or null when there is none or the saved text is damaged. Damage never stops the app. */
export function labelOf(item: { label?: SavedLabel } | undefined): SavedLabel | null {
  const l: unknown = item?.label;
  return isObj(l) && typeof l.labelId === "number" && isObj(l.version) && isObj(l.facts) && typeof l.facts.brand === "string" && typeof l.facts.name === "string"
    ? (l as SavedLabel) : null;
}

/** True when both came from the same label with the same facts. The day of the copy does not matter. */
export const sameLabel = (a: SavedLabel | null, b: SavedLabel | null): boolean =>
  a === b || (!!a && !!b && a.database === b.database && a.labelId === b.labelId && JSON.stringify(a.facts) === JSON.stringify(b.facts));

/** What the routine of one of the app's own bottles rests on. Questions and warnings are left out: those should follow the newest text. */
const ROUTINE_FACTS = ["nameEn", "unit", "perDay", "prefer", "preferReason", "count", "facts", "ingredients"] as const;
export type KeptFacts = Pick<Supplement, (typeof ROUTINE_FACTS)[number]> & { on: string };

export const keepFacts = (x: Supplement, on: string): KeptFacts =>
  frozen({ ...(Object.fromEntries(ROUTINE_FACTS.map((k) => [k, x[k]])) as Pick<Supplement, (typeof ROUTINE_FACTS)[number]>), on });

/** The supplement with the facts that were kept when it joined the routine, so newer data in the app changes no routine. */
export function withKept(x: Supplement, kept: KeptFacts | undefined): Supplement {
  if (!isObj(kept) || !isObj(kept.facts) || !Array.isArray(kept.ingredients) || (kept.perDay !== 1 && kept.perDay !== 2)) return x;
  return { ...x, ...Object.fromEntries(ROUTINE_FACTS.filter((k) => kept[k] !== undefined).map((k) => [k, kept[k]])) };
}

type Meta = { source: string; dataDate: string; zipSha256?: string; retrievedOn?: string };
type Size = { dsldId: number; count: number | null; unit: string | null; year: number; offMarket: boolean };
type Product = { brand: string; name: string; own: string[]; inside: string[]; sizes: Size[] };

/**
 * What is kept when the person says a search result is their bottle. The newest label of the product stands for it;
 * the other sizes, and other products under the same barcode (`alsoFits`), are kept as still possible. The question
 * asked is "brand, name, count: all the same?", so that is all a yes confirms, and the count only when one was shown.
 */
export function pickedFrom(product: Product, meta: Meta, how: { by: Identified["by"]; barcode?: string; alsoFits?: number[] }, on: string): Picked {
  const shown = product.sizes.reduce((a, b) => (b.year > a.year ? b : a));
  const { brand, name } = product;
  return frozen<Picked>({
    identified: { brand, name, by: how.by, ...(how.barcode ? { barcode: how.barcode } : {}), on },
    label: {
      database: meta.source,
      labelId: shown.dsldId,
      version: { entered: shown.year, offMarket: shown.offMarket, dataDate: meta.dataDate, dataHash: meta.zipSha256 ?? null },
      retrievedOn: meta.retrievedOn ?? null,
      facts: { brand, name, count: shown.count, unit: shown.unit, own: product.own, inside: product.inside },
      others: [...new Set([...product.sizes.map((s) => s.dsldId), ...(how.alsoFits ?? [])])].filter((id) => id !== shown.dsldId),
    },
    bottle: { on, same: product.sizes.length === 1 && shown.count !== null ? ["brand", "name", "count"] : ["brand", "name"] },
  });
}
