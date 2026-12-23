// Search over the bundled index of public US supplement labels (scripts/dsld/build_index.py). Pure: text in, products out.
// Every result is a LABEL that exists, never "her bottle". There is no score: a rule either holds or it does not.
import TERMS from "./product-terms.json" with { type: "json" };
import { gtinKey } from "./barcode.ts";

export type IndexMeta = { source: string; licence: string; dataDate: string; labels: number; products: number; brands: number; barcodes: number; note: string };
/** One size of a product: the newest label with that brand, name and count. */
export type LabelSize = { dsldId: number; count: number | null; unit: "片" | "粒" | "包" | null; year: number; offMarket: boolean; codes: string };
/** `own`: ingredients the product NAME mentions. `inside`: others its facts panel lists. No amounts anywhere. */
export type LabelProduct = { brand: string; name: string; own: string[]; inside: string[]; sizes: LabelSize[]; hay: string; brandHay: string };
export type LabelIndex = { meta: IndexMeta; products: LabelProduct[] };

type Kind = { code: string; zh: string; aliases: string[] };
const KINDS: Kind[] = TERMS.kinds;
const ZH = new Map(KINDS.map((k) => [k.code, k.zh]));
const UNIT = { t: "片", c: "粒", g: "粒", p: "包" } as const;

const APOSTROPHE = /['’`]/g;
const plain = (t: string) => t.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "");
/** Lower case, no accents, no apostrophes, single spaces, "1000mg" as "1000 mg". */
const flat = (t: string) => plain(t).replace(APOSTROPHE, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\b(\d+)(mg|mcg|iu|ct|g)\b/g, "$1 $2").trim();

const pairs = (codes: string) => codes.match(/../g) ?? [];

export function parseIndex(text: string): LabelIndex {
  const lines = text.split("\n");
  const products: LabelProduct[] = [];
  let brand = "";
  let brandHay = "";
  let last: LabelProduct | null = null;
  let lastName = "";
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    if (line[0] === "#") { brand = line.slice(1); brandHay = ` ${flat(brand)} `; last = null; continue; }
    const [id, name, n, y, own, inside, codes] = line.split("\t");
    const size: LabelSize = {
      dsldId: parseInt(id, 36), count: n ? parseInt(n, 10) : null, unit: n ? UNIT[n.slice(-1) as keyof typeof UNIT] : null,
      year: 2000 + parseInt(y, 10), offMarket: y.endsWith("-"), codes,
    };
    const same = name.toLowerCase();
    if (last && lastName === same) {
      last.sizes.push(size);
      /* Kinds come from the newest label of the product. */
      if (last.sizes.every((s) => s === size || s.year < size.year)) { last.own = pairs(own); last.inside = pairs(inside); }
      continue;
    }
    last = { brand, name, own: pairs(own), inside: pairs(inside), sizes: [size], brandHay, hay: `${brandHay}${flat(name)} ` };
    lastName = same;
    products.push(last);
  }
  return { meta: JSON.parse(lines[0]) as IndexMeta, products };
}

/* ---------- Reading what was typed ---------- */

/** Words for the shape of the thing. They never decide which product it is. */
const SHAPE = new Set("mg mcg iu g ct count capsule capsules caps softgel softgels tablet tablets tabs caplets gummies pills supplement supplements dietary the and with of for in a".split(" "));
const SHAPE_ZH = /软胶囊|胶囊|咀嚼片|泡腾片|软糖|颗粒|营养素|营养|补充剂|补剂|保健品|进口|美国|澳洲|成人|片剂|[片粒瓶盒的]/g;
/** Who it is for: Chinese words and the words a US label uses for them. */
const WHO: [RegExp, string[]][] = [
  [/女士|女性|女款/, ["womens", "women", "womans", "woman", "her"]],
  [/男士|男性|男款/, ["mens", "men", "mans", "man"]],
  [/中老年|老年|银片|银/, ["silver", "50", "senior", "seniors", "50+"]],
  [/儿童|小孩|宝宝/, ["kids", "childrens", "children", "kid"]],
  [/孕妇|孕期|孕/, ["prenatal", "pregnancy"]],
];
type Name = { text: string; code?: string; brand?: string; words?: string[] };
const longest = (a: Name, b: Name) => b.text.length - a.text.length;
const isLatin = (t: string) => /^[a-z0-9 ]+$/.test(t);
const NAMES: Name[] = [
  ...KINDS.flatMap((k) => [k.zh, ...k.aliases].map((a) => ({ text: flat(a), code: k.code }))),
  ...TERMS.forms.flatMap((f) => f.aliases.map((a) => ({ text: flat(a), code: f.code, words: f.words }))),
];
const ZH_NAMES: Name[] = [...NAMES.filter((n) => !isLatin(n.text)), ...TERMS.brands.flatMap((b) => b.zh.map((z) => ({ text: z, brand: flat(b.match) })))].sort(longest);
const LATIN_NAMES: Name[] = NAMES.filter((n) => isLatin(n.text)).sort(longest);
const KNOWN_BRANDS = TERMS.brands.map((b) => ` ${flat(b.match)} `);

export type Query = { kinds: string[]; brands: string[]; who: string[][]; words: string[]; unread: string };

export function readQuery(query: string): Query {
  let rest = ` ${flat(query)} `;
  const q: Query = { kinds: [], brands: [], who: [], words: [], unread: "" };
  const take = (n: Name) => { if (n.code && !q.kinds.includes(n.code)) q.kinds.push(n.code); if (n.brand) q.brands.push(n.brand); if (n.words) q.who.push(n.words); };
  const absent = TERMS.absent.find((b) => rest.includes(` ${b} `));
  if (absent) return { ...q, unread: absent };
  for (const n of ZH_NAMES) if (rest.includes(n.text)) { rest = rest.split(n.text).join(" "); take(n); }
  for (const [rx, words] of WHO) if (rx.test(rest)) { rest = rest.replace(rx, " "); q.who.push(words); }
  rest = ` ${rest.replace(SHAPE_ZH, " ").replace(/\s+/g, " ").trim()} `;
  for (const n of LATIN_NAMES) if (rest.includes(` ${n.text} `)) { rest = rest.replace(` ${n.text} `, " "); take(n); }
  for (const w of rest.split(" ").filter(Boolean)) {
    if (/[^a-z0-9]/.test(w)) q.unread = `${q.unread}${w}`;
    else if (!SHAPE.has(w)) q.words.push(w);
  }
  return q;
}

/* ---------- Searching ---------- */

/** all: everything typed is on the label. text: brand and full name were found inside a longer text. */
export type Hit = { product: LabelProduct; /** The name does not say it: the ingredient is only somewhere in the facts panel. */ panelOnly: boolean };
export type Found = { hits: Hit[]; total: number; how: "all" | "text" | "none"; unread: string };

const onLabel = (p: LabelProduct, w: string) => p.hay.includes(` ${w}`) && (/^\d+$/.test(w) ? p.hay.includes(` ${w} `) : true);
const sold = (p: LabelProduct, w: string) => /^\d+$/.test(w) && p.sizes.some((s) => s.count === Number(w));
const newest = (p: LabelProduct) => p.sizes.reduce((y, s) => Math.max(y, s.year), 0);
export const isOffMarket = (p: LabelProduct) => p.sizes.every((s) => s.offMarket);

/** 0: the name says it. 1: "omega" for someone asking for fish oil. 2: only in the facts panel. 3: not there. */
const has = (p: LabelProduct, k: string) => (p.own.includes(k) ? 0 : k === "fo" && p.own.includes("om") ? 1 : p.inside.includes(k) ? 2 : 3);

type Ranked = { p: LabelProduct; rank: number[] };
const byRank = (a: Ranked, b: Ranked) => { for (let i = 0; i < a.rank.length; i++) if (a.rank[i] !== b.rank[i]) return a.rank[i] - b.rank[i]; return a.p.name < b.p.name ? -1 : 1; };

export function searchLabels(index: LabelIndex, query: string, limit = 5): Found {
  const q = readQuery(query);
  const none: Found = { hits: [], total: 0, how: "none", unread: q.unread };
  /* A Chinese word we cannot read is often the brand. Leaving it out would offer someone else's product. */
  if (q.unread || q.kinds.length + q.brands.length + q.words.length === 0) return none;
  const hits: Ranked[] = [];
  for (const p of index.products) {
    if (!q.words.every((w) => onLabel(p, w) || sold(p, w))) continue;
    if (!q.brands.every((b) => p.brandHay.includes(` ${b} `))) continue;
    const said = Math.max(0, ...q.kinds.map((k) => has(p, k)));
    if (said === 3) continue;
    if (!q.who.every((any) => any.some((w) => p.hay.includes(` ${flat(w)} `)))) continue;
    const named = q.brands.length > 0 || q.words.some((w) => p.brandHay.includes(` ${w}`));
    const extra = p.own.filter((k) => !q.kinds.includes(k)).length;
    const known = KNOWN_BRANDS.some((b) => p.brandHay.includes(b));
    hits.push({ p, rank: [said, named || known ? 0 : 1, known ? 0 : 1, extra, isOffMarket(p) ? 1 : 0, p.hay.split(" ").length, -newest(p)] });
  }
  if (hits.length > 0) return { hits: hits.sort(byRank).slice(0, limit).map((h) => ({ product: h.p, panelOnly: h.rank[0] === 2 })), total: hits.length, how: "all", unread: "" };
  const inText = findInText(index, query);
  return inText.length > 0 ? { hits: inText.slice(0, limit).map((product) => ({ product, panelOnly: false })), total: inText.length, how: "text", unread: "" } : none;
}

/**
 * Products whose brand AND whole name stand in a longer text, such as a label copied with Live Text.
 * The most specific name first; a name that is only part of a longer one found is left out.
 */
export function findInText(index: LabelIndex, text: string): LabelProduct[] {
  const hay = ` ${flat(text)} `;
  const words = new Set(hay.split(" ").filter(Boolean));
  if (words.size < 3) return [];
  const hits: { p: LabelProduct; words: string[] }[] = [];
  let brand = "";
  let there = false;
  for (const p of index.products) {
    if (p.brandHay !== brand) { brand = p.brandHay; there = hay.includes(brand); }
    if (!there) continue;
    const name = p.hay.slice(brand.length).trim().split(" ").filter((w) => !SHAPE.has(w));
    if (name.length < 2 || !name.every((w) => words.has(w))) continue;
    hits.push({ p, words: name });
  }
  return hits
    .filter((h) => !hits.some((o) => o !== h && o.words.length > h.words.length && h.words.every((w) => o.words.includes(w))))
    .sort((a, b) => b.words.length - a.words.length || Number(isOffMarket(a.p)) - Number(isOffMarket(b.p)) || newest(b.p) - newest(a.p))
    .map((h) => h.p);
}

/** Every product whose label carried this barcode, with only the sizes that did. Can be several, can be none. */
export function findByBarcode(index: LabelIndex, digits: string): LabelProduct[] {
  const key = gtinKey(digits);
  if (!key) return [];
  const out: LabelProduct[] = [];
  for (const p of index.products) {
    const sizes = p.sizes.filter((s) => s.codes.includes(key) && s.codes.split(",").includes(key));
    if (sizes.length > 0) out.push({ ...p, sizes });
  }
  return out.sort((a, b) => Number(isOffMarket(a)) - Number(isOffMarket(b)) || newest(b) - newest(a));
}

/* ---------- Words for the screen ---------- */

const LABEL_WORDS = TERMS.kinds.map((k) => new RegExp(k.label.map((r) => `(?:${r})`).join("|")));
const NUTRIENTS = new Set("va b1 b2 b3 b6 bz fa bi vc vd ve vk ca mg fe zn se po io cr".split(" "));

/** "Centrum" + "Centrum Silver" is said once. */
export const titleOf = (p: LabelProduct) => (flat(p.name).startsWith(flat(p.brand)) ? p.name : `${p.brand} ${p.name}`);

/** What the product NAME says it is, in Chinese, or null when it says nothing we know. A name, not a check of the contents. */
export function kindOf(p: LabelProduct): string | null {
  /* "Centrum Silver" and "Prenatal + DHA" do not say it, but a panel with ten or more vitamins and minerals is one. */
  if (p.own.includes("mv") || [...p.own, ...p.inside].filter((k) => NUTRIENTS.has(k)).length >= 10) return ZH.get("mv")!;
  if (p.own.length === 0) return null;
  /* "Caffeine & L-Theanine" must not become just 茶氨酸: every part of a combined name has to be one we can say. */
  const parts = plain(p.name).split(/[+&,]|\b(?:with|plus|and)\b/).filter((t) => flat(t).split(" ").some((w) => w && !SHAPE.has(w) && !/^\d+$/.test(w)));
  if (parts.length > 1 && !parts.every((t) => LABEL_WORDS.some((rx) => rx.test(t)))) return null;
  /* "Omega" is fish oil only when the panel says so: there is flax and algae omega too. */
  const codes = p.own.includes("fo") ? p.own.filter((k) => k !== "om") : p.own.map((k) => (k === "om" && p.inside.includes("fo") ? "fo" : k));
  return codes.length > 2 ? null : codes.map((k) => ZH.get(k)!).join("＋");
}

/** The name an added item gets: brand and kind when we can say it in Chinese, else the label's own words. */
export const itemNameOf = (p: LabelProduct) => { const k = kindOf(p); return k ? `${p.brand} ${k}` : titleOf(p); };

/** Facts for one line under the name: sizes, year of the newest label, off-market flag. */
export function factsOf(p: LabelProduct): { counts: string; year: number; offMarket: boolean } {
  const unit = p.sizes.find((s) => s.unit)?.unit ?? "";
  const pack = unit === "包" ? unit : `${unit}装`;
  const counts = [...new Set(p.sizes.map((s) => s.count).filter((c): c is number => c !== null))].sort((a, b) => a - b);
  const text = counts.length === 0 ? "" : counts.length <= 3 ? `${counts.join("、")} ${pack}` : `${counts[0]} 到 ${counts[counts.length - 1]} ${pack}`;
  return { counts: text, year: newest(p), offMarket: isOffMarket(p) };
}
