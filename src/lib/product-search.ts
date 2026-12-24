// Search over the bundled index of public US supplement labels. Pure: text in, products out.
// Every result is a LABEL that exists, never "her bottle". There is no score and nothing is picked for her: a rule either holds or it does not.
import TERMS from "./product-terms.json" with { type: "json" };
import { gtinKey } from "./barcode.ts";
import { FLAVOURS, SHAPES, flat, gather, isAge, isStrength, isTimes, plain, type Candidate, type LabelIndex, type Pack } from "./label-index.ts";
export { parseIndex, type Candidate, type IndexMeta, type LabelIndex, type Pack } from "./label-index.ts";

type Kind = { code: string; zh: string; aliases: string[] };
const KINDS: Kind[] = TERMS.kinds;
const ZH = new Map(KINDS.map((k) => [k.code, k.zh]));

/* ---------- How sure we are ---------- */

/**
 * What is known about WHICH product an item is. Never about its amount: that has its own status.
 * Only she can make it "confirmed-by-her", with the bottle in her hand. A search, a photo or a barcode gives a "candidate" at most.
 */
export type MatchLevel = "confirmed-by-her" | "candidate" | "kind-only" | "typed";

/* ---------- Reading what was typed ---------- */

const SHAPE_ZH = /软胶囊|胶囊|咀嚼片|泡腾片|软糖|颗粒|营养素|营养|补充剂|补剂|保健品|进口|美国|澳洲|成人|片剂|[片粒瓶盒的]/g;
/** Who it is for: Chinese words and the words a US label uses for them. */
const WHO: [RegExp, string[]][] = [
  [/女士|女性|女款/, ["womens", "women", "womans", "woman", "her"]],
  [/男士|男性|男款/, ["mens", "men", "mans", "man"]],
  [/中老年|老年|银片|银/, ["silver", "50plus", "senior", "seniors"]],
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
const ZH_BRANDS = TERMS.brands.map((b) => ({ text: b.zh, brand: flat(b.match) }));
const ZH_NAMES: Name[] = [...NAMES.filter((n) => !isLatin(n.text)), ...ZH_BRANDS].sort(longest);
const LATIN_NAMES: Name[] = NAMES.filter((n) => isLatin(n.text)).sort(longest);
const KNOWN_BRANDS = TERMS.brands.map((b) => ` ${flat(b.match)} `);
/** 维生素K1, 维B12: the letter belongs to the number after it. K1 is not K. */
const VITAMIN_ZH = /(?:维生素|维他命|维)\s*([a-k]\d{0,2})(?![a-z])/g;

export type Query = { kinds: string[]; brands: string[]; who: string[][]; words: string[]; count: number | null; unread: string; /** A brand we know has no label in the data. */ absent: string | null };

export const absentIn = (hay: string) => TERMS.absent.find((b) => hay.includes(b.zh) || b.names.some((n) => hay.includes(` ${n} `)))?.zh ?? null;

export function readQuery(query: string): Query {
  let rest = ` ${flat(query)} `;
  const q: Query = { kinds: [], brands: [], who: [], words: [], count: null, unread: "", absent: absentIn(rest) };
  if (q.absent) return q;
  const count = rest.match(/(?<![\d.])(\d{2,4}) ?(?:片|粒|颗|capsules?|caps|softgels?|tablets?|tabs|gummies|ct|count)(?![a-z])/);
  if (count) { q.count = Number(count[1]); rest = rest.replace(count[0], " "); }
  rest = rest.replace(VITAMIN_ZH, " vitamin $1 ");
  const take = (n: Name) => { if (n.code && !q.kinds.includes(n.code)) q.kinds.push(n.code); if (n.brand && !q.brands.includes(n.brand)) q.brands.push(n.brand); if (n.words) q.who.push(n.words); };
  for (const n of ZH_NAMES) if (rest.includes(n.text)) { rest = rest.split(n.text).join(" "); take(n); }
  for (const [rx, words] of WHO) if (rx.test(rest)) { rest = rest.replace(rx, " "); q.who.push(words); }
  rest = ` ${rest.replace(SHAPE_ZH, " ").replace(/\s+/g, " ").trim()} `;
  for (const n of LATIN_NAMES) if (rest.includes(` ${n.text} `)) { rest = rest.replace(` ${n.text} `, "  "); take(n); }
  for (const w of rest.split(" ").filter(Boolean)) {
    if (/[^a-z0-9.]/.test(w)) q.unread = `${q.unread}${w}`;
    else if (!SHAPES.has(w)) q.words.push(w);
  }
  return q;
}

/* ---------- Searching ---------- */

const NUTRIENTS = new Set("va b1 b2 b3 b5 b6 bz fa bi vc vd ve vk ca mg fe zn se po io cr mv vb".split(" "));

/** A number on the name, with or without its unit. "200" is not "2000". */
const numberOn = (p: Pack, w: string) => /^\d+$/.test(w) && ["mg", "mcg", "iu"].some((u) => p.hay.includes(` ${w}${u} `));
const onLabel = (p: Pack, w: string) => (/\d/.test(w) ? p.hay.includes(` ${w} `) || numberOn(p, w) || (!/^\d/.test(w) ? false : p.hay.includes(` ${w.replace(/(mg|mcg|iu)$/, "")} `)) : p.hay.includes(w.length < 3 ? ` ${w} ` : ` ${w}`));

/** 0: the name says it. 1: "omega" for someone asking for fish oil. 2: only in the facts panel. 3: not there. */
const has = (p: Pack, k: string) => (p.own.includes(k) ? 0 : k === "fo" && p.own.includes("om") ? 1 : p.inside.includes(k) && !NUTRIENTS.has(k) ? 2 : 3);

type Ranked = { p: Pack; rank: number[] };
const byRank = (a: Ranked, b: Ranked) => { for (let i = 0; i < a.rank.length; i++) if (a.rank[i] !== b.rank[i]) return a.rank[i] - b.rank[i]; return a.p.name < b.p.name ? -1 : a.p.name > b.p.name ? 1 : a.p.dsldId - b.p.dsldId; };

function match(index: LabelIndex, q: Query): Ranked[] {
  const hits: Ranked[] = [];
  const numbers = q.words.filter((w) => /^\d+$/.test(w));
  for (const p of index.packs) {
    if (!q.brands.every((b) => p.brandHay.includes(` ${b} `))) continue;
    let byCount = 0;
    if (!q.words.every((w) => onLabel(p, w) || (numbers.includes(w) && p.count === Number(w) && ++byCount))) continue;
    if (q.count !== null && p.count !== q.count) continue;
    const said = Math.max(0, ...q.kinds.map((k) => has(p, k)));
    if (said === 3) continue;
    if (!q.who.every((any) => any.some((w) => p.hay.includes(` ${flat(w)} `)))) continue;
    const named = q.brands.length > 0 || q.words.some((w) => p.brandHay.includes(` ${w}`));
    const known = KNOWN_BRANDS.some((b) => p.brandHay.includes(b));
    const extra = p.own.filter((k) => !q.kinds.includes(k)).length;
    hits.push({ p, rank: [said, byCount, named || known ? 0 : 1, known ? 0 : 1, extra, p.offMarket ? 1 : 0, p.hay.split(" ").length, -p.year] });
  }
  /* "Theanine 200" is the strength on the name. Bottles that merely hold 200 pieces are left out once there is one. */
  const strict = hits.some((h) => h.rank[1] === 0);
  /* "D3 1000" is not "Calcium 1000 with D3": beside a number, a second ingredient makes the number somebody else's. */
  const single = numbers.length > 0 && q.kinds.length > 0 && hits.some((h) => h.rank[4] === 0);
  return hits.filter((h) => (!strict || h.rank[1] === 0) && (!single || h.rank[4] === 0)).sort(byRank);
}

export type Found =
  /** Everything typed is on these labels. */
  | { is: "found"; candidates: Candidate[]; total: number; /** One of the words is on hardly any label: another spelling that finds more. */ orElse: string | null;
      /** She gave a count that no such label has. These are other sizes, and the screen has to say so. */ missingCount: number | null }
  /** Nothing as typed. A close spelling that does give something: offered as a question, never used by itself. */
  | { is: "suggest"; query: string }
  /** The brand has no label in the data. */
  | { is: "no-brand"; brand: string }
  /** The brand is there, this product is not. `without`: the same search minus one word, for her to choose. */
  | { is: "no-product"; brand: string; without: { word: string; query: string } | null }
  | { is: "nothing"; without: { word: string; query: string } | null };

/** The brand on the labels that the typed words name, or null. */
function brandIn(index: LabelIndex, q: Query): string | null {
  const named = (hay: string) => q.brands.some((b) => hay.includes(` ${b} `)) || q.words.some((w) => w.length > 2 && !/\d/.test(w) && hay.startsWith(` ${w}`) && (hay.trim() === w || KNOWN_BRANDS.some((b) => hay.startsWith(b))));
  return index.packs.find((p) => named(p.brandHay))?.brand ?? null;
}

export function searchLabels(index: LabelIndex, query: string, limit = 5): Found {
  const q = readQuery(query);
  if (q.absent) return { is: "no-brand", brand: q.absent };
  if (q.unread) {
    const near = nearChinese(flat(query), q.unread);
    return near ? { is: "suggest", query: near } : { is: "no-brand", brand: q.unread };
  }
  if (q.kinds.length + q.brands.length + q.words.length === 0) return { is: "nothing", without: null };
  let hits = match(index, q), missingCount: number | null = null;
  if (hits.length === 0 && q.count !== null) {
    hits = match(index, { ...q, count: null });
    if (hits.length > 0) missingCount = q.count;
  }
  if (hits.length > 0) {
    const inside = new Set(hits.filter((h) => h.rank[0] === 2).map((h) => h.p));
    const all = gather(hits.map((h) => h.p), (p) => inside.has(p));
    return { is: "found", candidates: all.slice(0, limit), total: all.length, missingCount, orElse: hits.length < 4 && missingCount === null ? respell(index, q, query) : null };
  }
  const better = respell(index, q, query);
  if (better) return { is: "suggest", query: better };
  const without = lessOne(index, q, query);
  const brand = brandIn(index, q);
  return brand ? { is: "no-product", brand, without } : { is: "nothing", without };
}

/** One word in the way ("odourless", or a strength this product does not come in): the search without it. Never a word of the brand. */
function lessOne(index: LabelIndex, q: Query, query: string): { word: string; query: string } | null {
  if (q.words.length + q.kinds.length + q.brands.length < 2) return null;
  const rest = (word: string) => ` ${flat(query)} `.replace(` ${word} `, " ").trim();
  const brand = ` ${flat(brandIn(index, q) ?? "")} `;
  /* A number first: it is the likeliest to be missing, and the name without it is still her product. */
  for (const w of [...q.words].sort((a, b) => Number(/\d/.test(b)) - Number(/\d/.test(a)))) if (!brand.includes(` ${w} `) && match(index, { ...q, words: q.words.filter((o) => o !== w) }).length > 0) return { word: w, query: rest(w) };
  return null;
}

/* ---------- Slips of the finger ---------- */

/** Edits between two words, a swap of neighbours counting as one. Stops caring above `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let two: number[] = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    [two, one] = [one, row];
  }
  return one[b.length];
}

/** Characters that a Chinese keyboard or a tired eye swaps. */
const MIXED_UP: Record<string, string> = { 渔: "鱼", 胺: "氨", 紊: "素", 由: "油", 梅: "酶", 媒: "酶", 美: "镁", 盖: "钙", 心: "锌", 新: "锌", 铅: "钙", 苔: "胎", 骄: "胶", 钠: "纳" };

/** The query with one wrong character put right: a name of three or more with exactly one different (汤臣倍建), or a usual mix-up (渔油). */
function nearChinese(text: string, unread: string): string | null {
  const names = [...TERMS.brands.map((b) => b.zh), ...TERMS.absent.map((b) => b.zh), ...ZH_NAMES.map((n) => n.text)].filter((n) => n.length >= 3 && !/[a-z0-9]/.test(n));
  const fits = (t: string) => { const q = readQuery(t); return !!q.absent || !q.unread; };
  for (const meant of names) for (let i = 0; i + meant.length <= text.length; i++) {
    const typed = text.slice(i, i + meant.length);
    const wrong = [...typed].filter((c, j) => c !== meant[j]);
    if (wrong.length === 1 && unread.includes(wrong[0]) && fits(text.replace(typed, meant))) return text.replace(typed, meant);
  }
  for (const c of unread) if (MIXED_UP[c] && fits(text.replace(c, MIXED_UP[c]))) return text.replace(c, MIXED_UP[c]);
  return null;
}

type Vocabulary = Map<string, number>;
const vocabularies = new WeakMap<LabelIndex, Vocabulary>();
/** Every word on the labels without a digit in it, and how many names carry it. Made on the first slip. */
export function vocabulary(index: LabelIndex): Vocabulary {
  let v = vocabularies.get(index);
  if (v) return v;
  v = new Map();
  let last = "";
  for (const p of index.packs) {
    if (p.hay === last) continue;
    last = p.hay;
    for (const w of new Set(p.hay.split(" "))) if (w.length > 2 && !/\d/.test(w)) v.set(w, (v.get(w) ?? 0) + 1);
  }
  vocabularies.set(index, v);
  return v;
}

const slack = (w: string) => (w.length >= 8 ? 2 : 1);

/**
 * The query with its unknown words replaced by close known ones, if that finds something. Never touches a word with a digit
 * (B3 and D3, K1 and K2, 200 and 2000 are different things, not slips) nor a word that some label really carries.
 */
function respell(index: LabelIndex, q: Query, query: string): string | null {
  const words = vocabulary(index);
  const known = (w: string) => /\d/.test(w) || w.length < 3 || (words.get(w) ?? 0) > 2 || [...words.keys()].some((v) => v.length > w.length && v.startsWith(w) && words.get(v)! > 2);
  const odd = q.words.filter((w) => !known(w));
  if (odd.length === 0 || odd.length > 3) return null;
  /* A short word has many neighbours: only a word that hundreds of labels use counts as the one that was meant, and never a shorter one. */
  const near = odd.map((w) => {
    const close = [...words]
      .filter(([v, n]) => n > (w.length > 4 || v.length > 4 ? 2 : 200) && (w.length > 4 || v.length >= Math.max(4, w.length)) && distance(w, v, slack(w)) <= slack(w))
      .map(([v, n]) => ({ v, n, far: distance(w, v, 2) }));
    /* "fishoil", "naturemade": two words without the space. */
    for (let i = 3; i <= w.length - 3; i++) {
      const [a, b] = [w.slice(0, i), w.slice(i)];
      const n = Math.min(words.get(a) ?? 0, words.get(b) ?? 0);
      if (n > 20) close.push({ v: `${a} ${b}`, n, far: 1 });
    }
    return close.sort((a, b) => a.far - b.far || b.n - a.n).slice(0, odd.length > 2 ? 3 : 8).map((c) => c.v);
  });
  const swap = (picks: string[]) => odd.reduce((t, w, i) => t.replace(` ${w} `, ` ${picks[i]} `), ` ${flat(query)} `).trim();
  for (const a of near[0]) for (const b of near[1] ?? [""]) for (const c of near[2] ?? [""]) {
    const text = swap([a, b, c]);
    if (match(index, readQuery(text)).length > 0) return text;
  }
  return null;
}

/* ---------- Barcodes ---------- */

/**
 * The label records that carried this barcode. A record, not her bottle: makers reuse a number for a new recipe, and sometimes for
 * another product, so this can be several products or none.
 */
export function findByBarcode(index: LabelIndex, digits: string): Candidate[] {
  const key = gtinKey(digits);
  if (!key) return [];
  return gather(index.packs.filter((p) => p.codes.includes(key) && p.codes.split(",").includes(key)).sort((a, b) => b.year - a.year || b.dsldId - a.dsldId));
}

/* ---------- Words for the screen ---------- */

const LABEL_WORDS = TERMS.kinds.map((k) => new RegExp(k.label.map((r) => `(?:${r})`).join("|")));
type Named = Pick<Pack, "brand" | "name" | "own" | "inside">;

/** "Centrum" + "Centrum Silver" is said once, and so is "Culturelle Digestive Health" + "Digestive Health Extra Strength". */
export function titleOf(p: Named): string {
  const brand = p.brand.split(" ");
  for (let i = 0; i < brand.length; i++) if (` ${flat(p.name)} `.startsWith(` ${flat(brand.slice(i).join(" "))} `)) return [...brand.slice(0, i), p.name].join(" ");
  return `${p.brand} ${p.name}`;
}

/** What the product NAME says it is, in Chinese, or null when it says nothing we know. A name, not a check of the contents. */
export function kindOf(p: Named): string | null {
  /* "Centrum Silver" and "Prenatal + DHA" do not say it, but a panel with ten or more vitamins and minerals is one. */
  if (p.own.includes("mv") || [...p.own, ...p.inside].filter((k) => NUTRIENTS.has(k)).length >= 10) return ZH.get("mv")!;
  if (p.own.length === 0) return null;
  /* "Caffeine & L-Theanine" must not become just 茶氨酸: every part of a combined name has to be one we can say. */
  const parts = plain(p.name).split(/[+&,]|\b(?:with|plus|and)\b/).filter((t) => flat(t).split(" ").some((w) => w && !SHAPES.has(w) && !isStrength(w) && !/^\d+$/.test(w)));
  if (parts.length > 1 && !parts.every((t) => LABEL_WORDS.some((rx) => rx.test(t)))) return null;
  /* "Omega" is fish oil only when the panel says so: there is flax and algae omega too. */
  const codes = p.own.includes("fo") ? p.own.filter((k) => k !== "om") : p.own.map((k) => (k === "om" && p.inside.includes("fo") ? "fo" : k));
  return codes.length > 2 ? null : codes.map((k) => ZH.get(k)!).join("＋");
}

/** Kinds that a text names, in Chinese, as they stand in the list of kinds. A form that has a name of its own is said with it: 甘氨酸镁. */
export function kindsInText(text: string): string[] {
  const t = plain(text).replace(/\s+/g, " ");
  const words = new Set(flat(text).split(" "));
  const codes = KINDS.filter((k, i) => LABEL_WORDS[i].test(t) || text.includes(k.zh)).map((k) => k.code);
  const only = codes.includes("fo") ? codes.filter((k) => k !== "om") : codes;
  return only.map((code) => TERMS.forms.find((f) => f.code === code && /\p{Script=Han}/u.test(f.aliases[0]) && f.aliases[0].includes(ZH.get(code)!) && f.words.some((w) => words.has(w)))?.aliases[0] ?? ZH.get(code)!);
}

/** Ingredient words a label prints large, with what each stands for. Only words long enough that a part of one still says which it is. */
const INGREDIENTS: [word: string, code: string][] = [
  ...TERMS.kinds.flatMap((k) => k.aliases.map((a) => [a, k.code] as [string, string])),
  ...TERMS.forms.flatMap((f) => f.words.map((w) => [w, f.code] as [string, string])),
].filter(([w]) => /^[a-z]{7,}$/.test(w));

/** A label bends away at the edge of a bottle: "MAGNES", "glycina". A part of five letters or more, over half of the word, that fits one ingredient only is read as that word. */
export function completeWords(text: string): string {
  return text.replace(/[A-Za-z]{5,}/g, (read) => {
    const w = read.toLowerCase();
    if (INGREDIENTS.some(([o]) => o === w)) return read;
    const fits = INGREDIENTS.filter(([o]) => o.length > w.length && w.length >= 0.55 * o.length && (o.startsWith(w) || o.endsWith(w)));
    return fits.length > 0 && fits.every(([, code]) => code === fits[0][1]) ? fits[0][0] : read;
  });
}

/**
 * A name for a label that says only its own name in large print: "BioAstin" is "BioAstin 虾青素". Its own word stays in front, to compare with the bottle.
 * Only for a word that begins its label records, when EVERY one of them holds the same one thing and most are named after it. Everything else says nothing.
 */
export function lineName(index: LabelIndex, text: string): string | null {
  for (const w of new Set(flat(text).split(" "))) {
    if (!/^[a-z]{6,}$/.test(w) || SHAPES.has(w)) continue;
    const packs = index.packs.filter((p) => ` ${p.hay} `.includes(` ${w} `));
    if (packs.length < 6) continue;
    const first = (t: string) => flat(t).split(" ")[0] === w;
    if (!packs.every((p) => first(p.brand) || first(p.name))) continue;
    const all = packs[0].own.concat(packs[0].inside).filter((k) => packs.every((p) => p.own.includes(k) || p.inside.includes(k)));
    const main = [...new Set(all)].filter((k) => packs.filter((p) => p.own.includes(k)).length >= 0.75 * packs.length);
    if (main.length !== 1 || !ZH.has(main[0])) continue;
    const own = packs.find((p) => first(p.brand))?.brand ?? packs[0].name;
    return `${own.split(" ")[0]} ${ZH.get(main[0])}`;
  }
  return null;
}

/** The name an added item gets: brand and kind when we can say it in Chinese, else the label's own words. */
export const itemNameOf = (p: Named) => { const k = kindOf(p); return k ? `${p.brand} ${k}` : titleOf(p); };

const FLAVOUR_ZH: Record<string, string> = { lemon: "柠檬", lime: "青柠", orange: "橙子", citrus: "柑橘", strawberry: "草莓", cherry: "樱桃", grape: "葡萄", berry: "莓果", raspberry: "树莓", peach: "桃子", mango: "芒果", apple: "苹果", vanilla: "香草", chocolate: "巧克力", mint: "薄荷", peppermint: "薄荷", coconut: "椰子", tropical: "热带水果" };

/**
 * What to compare with the bottle, for one package among the others of its product: count and form always, the rest only where they differ.
 * A strength is quoted as words of the NAME, never as an amount to take.
 */
export function factsOf(p: Pack, among: Pack[] = [p]): string[] {
  const words = (o: Pack) => o.hay.slice(o.brandHay.length).split(" ").filter(Boolean);
  const pick = (is: (w: string) => boolean) => (o: Pack) => words(o).filter(is).join("、");
  const differ = (say: (o: Pack) => string) => new Set(among.map(say)).size > 1;
  const quoted = (w: string) => w.replace(/plus/, "+").replace(/(\d)(mg|mcg|iu)/, (_, d, u) => `${d} ${u === "iu" ? "IU" : u}`).replace(/x$/, "X");
  const out: string[] = [];
  if (p.count !== null) out.push(`${p.count} ${p.form === "片" || p.form === "含片" ? "片" : p.form === "包" ? "包" : "粒"}`);
  else if (p.size) out.push(p.size);
  if (p.form && p.form !== "片" && p.form !== "包") out.push(p.form);
  for (const is of [isAge, isTimes, isStrength]) {
    const say = pick(is);
    if (differ(say)) out.push(say(p) ? `名字里写着「${say(p).split("、").map(quoted).join("、")}」` : is === isStrength ? "" : `名字里没有「${quoted(words(among.find((o) => say(o))!).find(is)!)}」`);
  }
  const taste = pick((w) => FLAVOURS.has(w));
  if (differ(taste) && taste(p)) out.push(`${taste(p).split("、").map((w) => FLAVOUR_ZH[w] ?? w).join("、")}味`);
  const seen = out.filter(Boolean);
  /* Two that look the same in all of this differ in the number under the bars. */
  const twin = among.some((o) => o !== p && o.count === p.count && o.form === p.form && o.size === p.size && o.hay === p.hay);
  if (twin && p.codes) seen.push(`条码最后四位 ${p.codes.split(",").map((c) => parseInt(c, 36).toString().slice(-4)).join(" 或 ")}`);
  return seen;
}
