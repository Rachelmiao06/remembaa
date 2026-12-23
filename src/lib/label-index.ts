// The bundled index of public US supplement labels (scripts/dsld/build_index.py), as packages and products. Pure.
// A package is one thing on a shelf: brand, name, count, form and barcode. Packages that differ in any of these are never folded into one.
import TERMS from "./product-terms.json" with { type: "json" };

export type IndexMeta = { source: string; licence: string; /** The day NIH made the file, as its own readme says. */ dataDate: string; /** The day the data was downloaded. */ retrievedOn: string; labels: number; products: number; brands: number; barcodes: number; /** Fingerprint of the downloaded file. */ zipSha256?: string; note: string };
export type Form = "片" | "粒" | "软胶囊" | "胶囊" | "软糖" | "含片" | "包" | "液体" | "粉末";
/** `own`: ingredients the NAME mentions. `inside`: others its facts panel lists. No amounts anywhere. */
export type Pack = {
  dsldId: number; brand: string; name: string; own: string[]; inside: string[]; year: number; offMarket: boolean;
  count: number | null; form: Form | null; /** For what is poured: "8 fl oz". A package size, never an amount to take. */ size: string | null;
  codes: string; /** Name and brand as search words, with a space at both ends. */ hay: string; brandHay: string;
};
export type LabelIndex = { meta: IndexMeta; packs: Pack[] };

const FORM: Record<string, Form> = { t: "片", c: "胶囊", s: "软胶囊", g: "软糖", z: "含片", p: "包", l: "液体", m: "液体", w: "粉末", k: "粉末" };
const VESSEL: Record<string, string> = { l: "fl oz", m: "ml", w: "oz", k: "g" };

export const plain = (t: string) => t.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "");

const MARKS = /['’‘`´®™©*†]/g;
const ACCENTED = /[^\x00-\x7f]/;
/** One spelling for what labels and people write in many ways: "D-3", "1,000 mg", "I.U.", "Co Q-10", "40 +", "Multi Vitamin". */
export function flat(text: string): string {
  let t = (ACCENTED.test(text) ? plain(text).replace(/[µμ]g\b/g, "mcg") : text.toLowerCase()).replace(MARKS, "");
  /* 150,000 names pass here when the index opens, so the rules about numbers run only where there is one. */
  const numbers = /\d/.test(t);
  if (numbers) t = t.replace(/(\d),(?=\d{3}(?!\d))/g, "$1").replace(/i\.\s?u\.?/g, "iu").replace(/(\d\d)\s*(?:\+|plus\b)/g, " $1plus ");
  t = t.replace(/[^\p{L}\p{N}.]+/gu, " ");
  if (t.includes(".")) t = t.replace(/\.(?!\d)|(?<!\d)\./g, " ");
  if (numbers) {
    t = t.replace(/(\d)\s*(mg|mcg|iu)(?![a-z])/g, "$1$2 ").replace(/([a-z]{3})(\dx)(?![a-z0-9])/g, "$1 $2").replace(/(?<![a-z0-9.])(\d) x(?![a-z0-9])/g, "$1x")
      .replace(/(?<![a-z0-9])co ?q ?10(?!\d)/g, "coq10").replace(/(?<![a-z0-9])omega ?([3679])(?!\d)/g, "omega$1").replace(/(?<![a-z0-9])([bdk]) (\d{1,2})(?![a-z0-9.])/g, "$1$2");
  }
  if (t.includes("multi ")) t = t.replace(/(?<![a-z])multi (vitamin|mineral)/g, "multi$1");
  if (t.includes("soft gel")) t = t.replace(/(?<![a-z])soft gel/g, "softgel");
  return t.replace(/\s+/g, " ").trim();
}

const pairs = (codes: string) => codes.match(/../g) ?? [];

export function parseIndex(text: string): LabelIndex {
  const lines = text.split("\n");
  const packs: Pack[] = [];
  let brand = "", brandHay = "", lastName = "", hay = "";
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    if (line[0] === "#") { brand = line.slice(1); brandHay = ` ${flat(brand)} `; lastName = ""; continue; }
    const [id, name, n, y, own, inside, codes] = line.split("\t");
    if (name !== lastName) { hay = `${brandHay}${flat(name)} `; lastName = name; }
    const unit = n.slice(-1);
    const amount = n.slice(0, -1);
    packs.push({
      dsldId: parseInt(id, 36), brand, name, own: pairs(own), inside: pairs(inside), year: 2000 + parseInt(y, 10), offMarket: y.endsWith("-"),
      count: amount && !VESSEL[unit] ? Number(amount) : null, form: FORM[unit] ?? null, size: amount && VESSEL[unit] ? `${amount} ${VESSEL[unit]}` : null,
      codes, hay, brandHay,
    });
  }
  return { meta: JSON.parse(lines[0]) as IndexMeta, packs };
}

/* ---------- What makes two packages the same product ---------- */

const set = (t: string) => new Set(t.split(" "));
export const FLAVOURS = set("lemon lime orange citrus strawberry cherry grape berry raspberry blueberry blackberry peach mango apple watermelon pineapple banana coconut mint peppermint spearmint vanilla chocolate caramel mocha coffee unflavored tropical fruit punch mixed kiwi pomegranate grapefruit tangerine cinnamon honey bubblegum creme cream cookies melon");
/** Words for the shape of the thing. They never decide which product it is. */
export const SHAPES = set("mg mcg iu g oz fl ml ct count capsule capsules caps cap vcap vcaps vegcap vegcaps softgel softgels gel gels tablet tablets tab tabs caplet caplets pill pills mini minis supplement supplements dietary flavor flavored flavour flavoured flavors natural naturally vegetarian vegan veggie vegetable veg the and with of for in a from plus on");
/** Forms that make another product: a gummy is not the tablet of the same name. */
export const OTHER_FORM = set("gummy gummies chewable chewables chews liquid powder drops spray lozenges lozenge effervescent melts packets drink bar");
/** On the name of one label and often not on the next one of the same product. Shown to her, never used to pick. */
export const PRAISE = set("high potency extra maximum max strength premium sourced purified original advanced enhanced formula complete");
export const isStrength = (w: string) => /^\d+(\.\d+)?(mg|mcg|iu)$/.test(w) || (/^\d+$/.test(w) && Number(w) >= 25);
export const isAge = (w: string) => /^\d\dplus$/.test(w);
export const isTimes = (w: string) => /^\dx$/.test(w);
const ALIKE: Record<string, string> = { multi: "multivitamin", multivitamins: "multivitamin", womens: "woman", women: "woman", womans: "woman", mens: "man", men: "man", mans: "man", omega3: "omega3", gummy: "gummies", chewables: "chewable" };
export const alike = (w: string) => ALIKE[w] ?? w;

const BRANDS = TERMS.brands.map((b) => ` ${flat(b.match)} `);
/** "Nature's Bounty Optimal Solutions" is on the shelf as Nature's Bounty. Only for brands we know, so "Life" never swallows "Life Extension". */
export const rootOf = (brandHay: string) => BRANDS.find((b) => brandHay.startsWith(b)) ?? brandHay;

/** The words of a name that say WHICH product it is, without strength, age, flavour, count or shape. */
export function coreOf(p: Pack): string[] {
  const root = rootOf(p.brandHay);
  let hay = p.hay;
  while (hay.includes(root)) hay = hay.replace(root, " ");
  const words = hay.split(" ").filter(Boolean);
  const core = [...new Set(words.filter((w) => !SHAPES.has(w) && !FLAVOURS.has(w) && !PRAISE.has(w) && !isStrength(w) && !isAge(w) && !isTimes(w)).map(alike))];
  return core.length > 0 ? core : [...new Set(words.filter((w) => !SHAPES.has(w)))];
}
export const familyOf = (p: Pack) => `${rootOf(p.brandHay)}|${coreOf(p).sort().join(" ")}`;

/** One product with every package of it that may be hers. More than one: she is asked, never answered for. */
export type Candidate = { brand: string; packs: Pack[]; /** The name does not say it: the ingredient is only in the facts panel. */ panelOnly: boolean };

const words = (p: Pack, is: (w: string) => boolean) => p.hay.slice(p.brandHay.length).split(" ").filter(is).sort().join(" ");
const agree = (a: string, b: string) => !a || !b || a === b;
const shareCode = (a: Pack, b: Pack) => a.codes !== "" && a.codes.split(",").some((c) => b.codes.split(",").includes(c));

/** Two labels of one package over the years: same barcode, count and form, and nothing in the names that disagrees. */
const sameThing = (a: Pack, b: Pack) => a.count === b.count && a.form === b.form && a.size === b.size && shareCode(a, b)
  && agree(words(a, isStrength), words(b, isStrength)) && words(a, (w) => isAge(w) || isTimes(w)) === words(b, (w) => isAge(w) || isTimes(w)) && agree(words(a, (w) => FLAVOURS.has(w)), words(b, (w) => FLAVOURS.has(w)));

/** Packages gathered by product, best first (the order they come in). Older labels of one package give way to the newest. */
export function gather(packs: Pack[], panelOnly: (p: Pack) => boolean = () => false): Candidate[] {
  const out = new Map<string, Candidate>();
  for (const p of packs) {
    const key = familyOf(p);
    const c = out.get(key);
    if (!c) { out.set(key, { brand: p.brand, packs: [p], panelOnly: panelOnly(p) }); continue; }
    const at = c.packs.findIndex((o) => sameThing(o, p));
    if (at < 0) c.packs.push(p);
    else if (p.year > c.packs[at].year || (p.year === c.packs[at].year && p.dsldId > c.packs[at].dsldId)) c.packs[at] = p;
  }
  return [...out.values()];
}
