// What the manual path can offer while typing. Everything is in this file or beside it: no request is made.
// A kind is never a product: it carries no brand, no picture, no amount.
import { SUPPLEMENTS, type Supplement } from "@/lib/supplements";
import labels from "./label-products.json";

/** `first`: shown before anything is typed. Aliases are only for finding it. */
export type Kind = { name: string; aliases: string[]; first?: boolean };

export const KINDS: Kind[] = [
  { name: "鱼油", aliases: ["fish oil", "omega", "omega3", "dha", "epa", "深海鱼油", "欧米伽"], first: true },
  { name: "复合维生素", aliases: ["multivitamin", "multi", "多维", "综合维生素", "维他命"], first: true },
  { name: "维生素D", aliases: ["vitamin d", "d3", "维d", "维他命d"], first: true },
  { name: "钙", aliases: ["calcium", "钙片", "补钙"], first: true },
  { name: "镁", aliases: ["magnesium", "镁片", "甘氨酸镁"], first: true },
  { name: "益生菌", aliases: ["probiotic", "probiotics", "乳酸菌"], first: true },
  { name: "辅酶Q10", aliases: ["coq10", "q10", "ubiquinol", "辅酶"], first: true },
  { name: "维生素C", aliases: ["vitamin c", "维c", "vc", "维他命c"], first: true },
  { name: "维生素B族", aliases: ["b complex", "vitamin b", "b族", "维b", "维他命b"] },
  { name: "维生素B12", aliases: ["vitamin b12", "b12"] },
  { name: "维生素E", aliases: ["vitamin e", "维e"] },
  { name: "叶酸", aliases: ["folate", "folic acid"] },
  { name: "铁", aliases: ["iron", "铁剂", "补铁"] },
  { name: "锌", aliases: ["zinc", "补锌"] },
  { name: "叶黄素", aliases: ["lutein", "护眼"] },
  { name: "氨糖", aliases: ["glucosamine", "软骨素", "关节"] },
  { name: "褪黑素", aliases: ["melatonin"] },
  { name: "胶原蛋白", aliases: ["collagen", "胶原"] },
  { name: "茶氨酸", aliases: ["theanine"] },
  { name: "磷虾油", aliases: ["krill oil"] },
  { name: "护肝片", aliases: ["liver", "奶蓟", "护肝"] },
];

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

/** The label record behind a typed item, as long as it keeps the name it was added with. */
export const labelFor = (name: string): LabelProduct | undefined => labels.products.find((p) => p.itemName === name);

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
