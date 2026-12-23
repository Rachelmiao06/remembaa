// What the manual path can offer while typing. Everything is in this file or beside it: no request is made.
// The kinds themselves are in src/lib/kinds.ts, because the explanations need them too.
import { SUPPLEMENTS, type Supplement } from "@/lib/supplements";
import { KINDS, type Kind } from "@/lib/kinds";
import labels from "./label-products.json";

export { KINDS, type Kind };

export const isKind = (name: string) => KINDS.some((k) => k.name === name);

/** The kind each sample bottle belongs to, for "not sure it is this one". BioSil is not filed under any. */
const SAMPLE_KIND: Record<string, string> = { multivitamin: "复合维生素", omega: "鱼油", magnesium: "镁", theanine: "茶氨酸" };

export type LabelProduct = (typeof labels.products)[number];
export type Hit =
  | { from: "sample"; key: string; kind: string | null; title: string; sub: string; sample: Supplement }
  | { from: "label"; key: string; kind: string; title: string; sub: string; label: LabelProduct };

const PRODUCTS: Hit[] = [
  ...SUPPLEMENTS.map((x): Hit => ({ from: "sample", key: x.id, kind: SAMPLE_KIND[x.id] ?? null, title: x.nameZh, sub: x.nameEn, sample: x })),
  ...labels.products.map((p): Hit => ({ from: "label", key: `dsld-${p.id}`, kind: p.kind, title: p.itemName, sub: `${p.brand} ${p.name}`, label: p })),
];

const flat = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const tight = (t: string) => flat(t).replace(/ /g, "");
const latin = (t: string) => /^[a-z0-9]+$/.test(t);

/** Latin words match from the start of a word ("om" finds Omega, not "from"); Chinese matches anywhere. */
const has = (hay: string, word: string) => (latin(word) ? ` ${flat(hay)}`.includes(` ${word}`) || (word.length > 3 && tight(hay).includes(word)) : tight(hay).includes(word));

export function search(query: string): { kinds: Kind[]; products: Hit[] } {
  const words = flat(query).split(" ").filter(Boolean);
  const all = tight(query);
  if (!all) return { kinds: [], products: [] };
  const names = (k: Kind) => [k.name, ...k.aliases];
  /* "深海鱼油胶囊" still means 鱼油, so a name inside the typed text counts too (two characters or more). */
  const kinds = KINDS.filter((k) => names(k).some((n) => words.every((w) => has(n, w)) || (tight(n).length > 1 && !latin(tight(n)) && all.includes(tight(n)))));
  const exact = kinds.filter((k) => names(k).some((n) => tight(n) === all));
  const products = PRODUCTS.filter((p) => {
    const kind = KINDS.find((k) => k.name === p.kind);
    const hay = [p.title, p.sub, ...(kind ? names(kind) : [])].join(" ");
    return words.every((w) => has(hay, w));
  });
  return { kinds: (exact.length > 0 ? exact : kinds).slice(0, 3), products };
}
