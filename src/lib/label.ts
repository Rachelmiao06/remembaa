// Which label a supplement was added from, kept as it was on that day. Pure: no index is opened here.
// Four things stay apart, because each can be true without the others:
//   identified  what the person was looking at: a brand and a name, and how it was found
//   label       the one database record shown for it, with its facts copied, never looked up again
//   bottle      what the person said is the same on the bottle in their hand
//   ItemState.verified   the amount was checked against the bottle. Nothing in this file ever sets it.
import type { IndexMeta, Pack } from "./label-index.ts";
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
  form: string | null;
  /** For what is poured: "8 fl oz". */
  size: string | null;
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

/**
 * What the person copied from the facts panel on the back of their bottle: how many make one serving, and the amounts in it.
 * Only what was filled in is here. An amount left empty stays "not known", never zero.
 */
export type PanelRead = { serving: number; amounts: Record<string, number>; on: string };

/** A whole serving of 1 to 20, and amounts above zero. Anything else, damaged saves included, counts as not read. */
export function panelOf(v: unknown): PanelRead | null {
  if (!isObj(v) || !Number.isInteger(v.serving) || (v.serving as number) < 1 || (v.serving as number) > 20 || !isObj(v.amounts) || typeof v.on !== "string") return null;
  const amounts = Object.fromEntries(Object.entries(v.amounts).filter((x): x is [string, number] => typeof x[1] === "number" && Number.isFinite(x[1]) && x[1] > 0 && x[1] <= 100_000));
  return Object.keys(amounts).length ? { serving: v.serving as number, amounts, on: v.on } : null;
}

/**
 * The supplement with those amounts in place of the ones found elsewhere. Another number for the serving makes every
 * amount per serving a different fact, so one that was not filled in is then unknown, not the old one.
 */
export function withPanel(x: Supplement, read: unknown): Supplement {
  const p = panelOf(read);
  if (!p) return x;
  const source = { kind: "user-confirmed" as const, note: p.on };
  const same = x.facts.servingUnits.value === p.serving;
  return {
    ...x,
    facts: { ...x.facts, servingUnits: { value: p.serving, status: "confirmed", source } },
    ingredients: x.ingredients.map((i) => (p.amounts[i.key] !== undefined ? { ...i, perServing: { value: p.amounts[i.key], status: "confirmed" as const, source } }
      : same ? i : { ...i, perServing: { value: null, status: "unverified" as const, source: { kind: "not-read" as const } } })),
  };
}

type Meta = Pick<IndexMeta, "source" | "dataDate" | "retrievedOn" | "zipSha256">;

const codesOf = (p: Pack) => p.codes.split(",").filter(Boolean);

/**
 * Labels that would look the same with the bottle in hand: the same brand, name and count, or the same barcode.
 * They can be an older version with another formula, so they are kept as still possible.
 */
export const lookAlikes = (packs: Pack[], p: Pack): number[] => {
  const codes = codesOf(p);
  return packs.filter((o) => o.dsldId !== p.dsldId && ((o.brand === p.brand && o.name === p.name && o.count === p.count) || codesOf(o).some((c) => codes.includes(c)))).map((o) => o.dsldId);
};

/**
 * What is kept when the person says a package is their bottle. The question asked is "brand, name, count: all the same?",
 * so that is all a yes confirms, and the count only when one was shown. `alsoFits`: see lookAlikes.
 */
export function pickedFrom(p: Pack, meta: Meta, how: { by: Identified["by"]; barcode?: string; alsoFits?: number[] }, on: string): Picked {
  const { brand, name } = p;
  return frozen<Picked>({
    identified: { brand, name, by: how.by, ...(how.barcode ? { barcode: how.barcode } : {}), on },
    label: {
      database: meta.source,
      labelId: p.dsldId,
      version: { entered: p.year, offMarket: p.offMarket, dataDate: meta.dataDate, dataHash: meta.zipSha256 ?? null },
      retrievedOn: meta.retrievedOn ?? null,
      facts: { brand, name, count: p.count, form: p.form, size: p.size, own: p.own, inside: p.inside },
      others: [...new Set(how.alsoFits ?? [])].filter((id) => id !== p.dsldId),
    },
    bottle: { on, same: p.count !== null ? ["brand", "name", "count"] : ["brand", "name"] },
  });
}
