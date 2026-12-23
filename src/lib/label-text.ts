// Text read off the front of one or several bottles (copied with the iPhone's Live Text) against the label index. Pure.
// Reading is not identifying: whatever comes out is a candidate she compares with the bottle. When the text contradicts a label, the label is left out.
import { FLAVOURS, OTHER_FORM, PRAISE, SHAPES, alike, coreOf, flat, gather, isAge, isStrength, isTimes, rootOf, type Candidate, type LabelIndex, type Pack } from "./label-index.ts";
import { absentIn, distance } from "./product-search.ts";
import TERMS from "./product-terms.json" with { type: "json" };

/** One brand seen in the text, and what the data has for it. */
export type Section =
  | { is: "found"; brand: string; candidates: Candidate[]; /** The count on the bottle, when no package in the data has it. */ missingCount: number | null;
      /** No count could be tied to this bottle. The packages shown may all be other sizes than hers, and the screen says so. */ countOpen: boolean }
  | { is: "no-product"; brand: string }
  | { is: "no-brand"; brand: string }
  /** The label is not a US one, and the data has only US ones: the same name can be another recipe. */
  | { is: "other-edition"; brand: string | null; edition: "日本版" | "加拿大版" | "中文标签" };

const BENEFIT = new Set("energy immune immunity heart brain bone bones joint joints skin hair nails vision eye eyes sleep stress mood memory digestive digestion women woman man men adults adult daily health healthy wellness support balance muscle liver prostate care nutrition beauty".split(" "));
/** Which salt of a mineral, or a double dose: when the bottle says it and the label does not, they are two products. */
const SALTS = new Set("glycinate bisglycinate citrate threonate oxide malate taurate carbonate picolinate gluconate chloride lactate orotate aspartate".split(" "));

export type Line = { hay: string; words: Set<string> };
export const lineOf = (hay: string): Line => ({ hay, words: new Set(hay.split(" ").filter(Boolean).map(alike)) });
export const KNOWN = new Set(TERMS.brands.map((b) => ` ${flat(b.match)} `));
/** Slips a reader makes: "6O VEGGIE", "40•" for "40+", a dash read as the Chinese one. A percentage is never a count. */
export const clean = (t: string) => t.replace(/(?<=\d)[oO](?![a-zA-Z])/g, "0").replace(/(?<!\d)([4-7][05])\s?[•*](?!\d)/g, "$1+").replace(/\d+(\.\d+)?\s?%/g, " ")
  .replace(/(?<=[A-Za-z])[一ー]|[一ー](?=[A-Za-z])/g, " ");

/** Words that product names of at least five other brands use: as a brand name they are ordinary words. */
export function commonWords(index: LabelIndex): Set<string> {
  let common = commons.get(index);
  if (!common) commons.set(index, (common = countCommon(index)));
  return common;
}
const commons = new WeakMap<LabelIndex, Set<string>>();

function countCommon(index: LabelIndex): Set<string> {
  const seen = new Map<string, Set<string>>();
  let last = "";
  for (const p of index.packs) {
    if (p.hay === last) continue;
    last = p.hay;
    for (const w of p.hay.slice(p.brandHay.length).split(" ")) if (!p.brandHay.includes(` ${w} `)) (seen.get(w) ?? seen.set(w, new Set()).get(w)!).add(p.brandHay);
  }
  return new Set([...seen].filter(([, brands]) => brands.size >= 5).map(([w]) => w));
}

export type Seen = { root: string; name: string; line: number };
export type Brand = { root: string; name: string; packs: number };
const brandLists = new WeakMap<LabelIndex, Brand[]>();
export function brandsOf(index: LabelIndex): Brand[] {
  let list = brandLists.get(index);
  if (list) return list;
  const by = new Map<string, Brand>();
  for (const p of index.packs) {
    const root = rootOf(p.brandHay);
    const b = by.get(root);
    if (b) b.packs++; else by.set(root, { root, name: p.brand, packs: 1 });
  }
  brandLists.set(index, (list = [...by.values()].filter((b) => b.root.trim())));
  return list;
}

/**
 * Every place where a brand stands in the text. A brand that is an ordinary word ("Now", "Life", "Pure") must have a line to itself.
 * A long brand name with one letter misread ("Biosili") still counts: the product name has to fit as well, and she checks it.
 */
export function brandsIn(index: LabelIndex, lines: Line[]): Seen[] {
  const common = commonWords(index);
  const at: { word: string; line: number }[] = lines.flatMap((l, line) => l.hay.split(" ").filter((w) => w.length > 1).map((word) => ({ word, line })));
  const found: (Seen & { from: number; to: number; sure: boolean })[] = [];
  for (const b of brandsOf(index)) {
    const words = b.root.trim().split(" ").filter((w) => w.length > 1);
    if (words.length === 0) continue;
    const known = KNOWN.has(b.root);
    const plainWords = words.every((w) => common.has(w));
    const add = (from: number, to: number, clear = true) => found.push({ root: b.root, name: b.name, line: at[from].line, from, to, sure: clear && (known || (b.packs >= 20 && (words.length > 1 || !plainWords))) });
    const alone = words.length === 1 && (common.has(words[0]) || words[0].length < 4);
    const misread = words.length === 1 && !alone && words[0].length > 5 && (known || b.packs >= 10);
    const split = words.length === 1 && words[0].length > 5;
    const joined = words.length > 1 && words.join("").length > 7 ? words.join("") : null;
    for (let i = 0; i < at.length; i++) {
      if (at[i].word === joined) add(i, i);
      else if (alone ? at[i].word === words[0] && lines[at[i].line].hay === b.root : words.every((w, n) => at[i + n]?.word === w)) add(i, i + words.length - 1);
      else if (split && at[i + 1] && at[i].word + at[i + 1].word === words[0]) add(i, i + 1);
      else if (misread && distance(at[i].word, words[0], 1) === 1 && !common.has(at[i].word)) add(i, i, false);
    }
  }
  /* "Life" inside "Life Extension", "Chapter One" across "New Chapter / One Daily": one place holds one brand. */
  const weight = (f: (typeof found)[number]) => (KNOWN.has(f.root) ? 100 : 0) + (f.sure ? 50 : 0) + f.to - f.from;
  const kept = found.filter((f) => !found.some((o) => o !== f && o.from <= f.to && f.from <= o.to && (weight(o) > weight(f) || (weight(o) === weight(f) && found.indexOf(o) < found.indexOf(f)))));
  /* A misread, small or ordinary name counts only when one of its products is there too, and "Pure" not at all next to a brand we are sure of. */
  const ordinary = (f: Seen) => !KNOWN.has(f.root) && f.root.trim().split(" ").every((w) => common.has(w));
  const sure = kept.some((f) => f.sure);
  const list = kept.filter((f) => f.sure || (!(sure && ordinary(f)) && read(index, { ...f, line: 0 }, lines.slice(f.line, f.line + 12), true).is === "found")).sort((a, b) => a.from - b.from);
  return list.length > 0 ? list : byName(index, at, common);
}

/** No brand on the front, but a name only one maker uses ("Prevagen"): that maker. The rest of the name still has to fit. */
function byName(index: LabelIndex, at: { word: string; line: number }[], common: Set<string>): Seen[] {
  const rare = new Map(at.filter((a) => a.word.length > 5 && !/\d/.test(a.word) && !common.has(a.word) && !SHAPES.has(a.word)).map((a) => [a.word, a.line]));
  const makers = new Map<string, Map<string, string>>();
  for (const p of index.packs) for (const w of rare.keys()) if (p.hay.includes(` ${w} `)) (makers.get(w) ?? makers.set(w, new Map()).get(w)!).set(rootOf(p.brandHay), p.brand);
  return [...makers].filter(([, by]) => by.size === 1).map(([w, by]) => ({ root: [...by.keys()][0], name: [...by.values()][0], line: rare.get(w)! })).slice(0, 1);
}

const numbersIn = (hay: string) => new Set([...hay.matchAll(/(?<![\d.a-z])(\d+(?:\.\d+)?)(?:mg|mcg|iu)?(?![\d])/g)].map((m) => m[1]));
const bare = (w: string) => w.replace(/(mg|mcg|iu)$/, "");

/** "60 soft gels", "90 original capsules", also when the reader broke the line in between. */
function countsIn(hay: string): number[] {
  const n = "(?<![\\d.a-z])(\\d{2,3})";
  const unit = "(?:softgels?|gels?|capsules?|caps|vegcaps|vcaps|tablets?|gummies|caplets?|lozenges|粒|片)";
  return [...hay.matchAll(new RegExp(`${n} (?:[a-z]+ ){0,2}?${unit}(?![a-z])`, "g"))].map((m) => Number(m[1]));
}

/** Not a title: "FISH OIL SUPPLEMENT", "1280 mg Omega-3s per 2 Soft Gels", "for heart, brain and", "supplement for adults". */
const smallPrint = (hay: string) => /\d.* (per|of) | supplement $|^ (for|and|supports|helps|promotes|brand|made|ideal) | for (adults|the) /.test(hay);
/** The words of a name stand together on a label. Spread over the whole of it, they are claims and small print. */
const together = (core: string[], runs: Line[][], span: number) => runs.some((lines) => lines.some((_, i) => core.every((w) => lines.slice(i, i + span).some((l) => l.words.has(w) || l.words.has(w.replace(/s$/, "")) || l.words.has(`${w}s`)))));

/**
 * `several`: other bottles are in the same text, so a number in it may be theirs. Then it neither picks a size nor says that one is missing.
 * `rough`: the letters come from the reader in the app, which loses a "+" or a small line. An age or "2X" that was not read then rules nothing out.
 */
export function read(index: LabelIndex, brand: Seen, lines: Line[], several: boolean, rough = false): Section {
  const hay = ` ${lines.map((l) => l.hay.trim()).join(" ")} `;
  const words = new Set(hay.split(" ").filter(Boolean).flatMap((w) => [alike(w), w.replace(/s$/, "")]));
  const span = rough ? 7 : 4;
  const there = (w: string) => words.has(alike(w)) || words.has(w.replace(/s$/, ""));
  const numbers = numbersIn(hay);
  const doses = hay.match(/\d(?:mg|mcg|iu)(?![a-z])/) !== null;
  const ages = [...words].filter(isAge);
  const times = [...words].filter(isTimes);
  const salts = [...words].filter((w) => SALTS.has(w));
  const runs: Line[][] = [[]];
  for (const l of lines) if (lines.length > 2 && smallPrint(l.hay) && !(rough && l.words.size < 4)) runs.push([]); else runs[runs.length - 1].push(l);
  /** A name of one word has to be printed as a title: a line with nothing else on it, near the brand. */
  const titled = (core: string[], p: Pack) => lines.some((l, i) => {
    const near = Math.abs(i - brand.line) <= (core.every((w) => BENEFIT.has(w)) ? 1 : 6);
    return near && core.every((w) => l.words.has(w)) && [...l.words].every((w) => w.length < 2 || core.includes(w) || p.hay.includes(` ${w} `) || SHAPES.has(w) || /^\d/.test(w) || rootOf(p.brandHay).includes(` ${w} `));
  });

  const fits: { p: Pack; core: string[]; said: number; unsaid: number }[] = [];
  for (const p of index.packs) {
    if (rootOf(p.brandHay) !== brand.root) continue;
    const core = coreOf(p);
    if (!core.every(there)) continue;
    if (!together(core.filter((w) => !p.brandHay.includes(` ${w} `)), runs, span)) continue;
    const name = p.hay.slice(p.brandHay.length).split(" ").filter(Boolean);
    /* "Supports heart, eye & joint health" is a claim. In a name such a word stands large, with little beside it. */
    if (rough && core.some((w) => BENEFIT.has(w) && !lines.some((l) => l.words.has(w) && l.words.size < 4 && !l.words.has("health") && !l.words.has("support")))) continue;
    if (name.some((w) => (OTHER_FORM.has(w) || (!rough && (isAge(w) || isTimes(w)))) && !there(w))) continue;
    if (ages.some((w) => !name.includes(w)) || times.some((w) => !name.includes(w)) || salts.some((w) => !name.includes(w))) continue;
    /* Strength: "125 mcg (5000 IU)" is one amount said twice, so one of them is enough. */
    const strengths = name.filter(isStrength);
    const said = strengths.filter((w) => numbers.has(bare(w))).length;
    if (strengths.length > 0 && said === 0 && doses) continue;
    if (core.filter((w) => !/^\d+$/.test(w)).length < 2 && lines.length > 1 && !titled(core, p)) continue;
    const marks = name.filter((w) => isAge(w) || isTimes(w));
    /* The age came through without its plus: that one first, the others stay possible. */
    const nearly = rough && marks.length > 0 && marks.every((w) => numbers.has(w.replace(/plus|x$/, "")) || there(w)) ? 1 : 0;
    fits.push({ p, core, said: said + nearly, unsaid: name.filter((w) => (PRAISE.has(w) || FLAVOURS.has(w) || isAge(w) || isTimes(w)) && !there(w)).length });
  }
  /* A name that is part of a longer one also found ("Fish Oil" in "Fish Oil Mini") is the lesser reading. */
  const full = fits.filter((f) => !fits.some((o) => o.core.length > f.core.length && f.core.every((w) => o.core.includes(w))));
  if (full.length === 0) return { is: "no-product", brand: brand.name };
  full.sort((a, b) => b.core.length - a.core.length || b.said - a.said || a.unsaid - b.unsaid || Number(a.p.offMarket) - Number(b.p.offMarket) || b.p.year - a.p.year || b.p.dsldId - a.p.dsldId);

  let counts = several ? [] : countsIn(hay);
  /* "366" in a circle, the small "capsules" under it lost: a number on a line of its own that is no strength of this product. */
  if (rough && counts.length === 0) counts = lines.map((l) => l.hay.trim()).filter((t) => /^\d{2,3}$/.test(t) && Number(t) > 23 && !full.some((f) => f.p.hay.includes(` ${t}`))).map(Number);
  let missingCount: number | null = null;
  const candidates = gather(full.map((f) => f.p)).map((c) => {
    const flavoured = c.packs.filter((p) => [...FLAVOURS].some((w) => words.has(w) && p.hay.includes(` ${w} `)));
    const packs = flavoured.length > 0 ? flavoured : c.packs;
    const same = packs.filter((p) => p.count !== null && counts.includes(p.count));
    if (same.length > 0) return { ...c, packs: same };
    if (counts.length > 0 && packs.some((p) => p.count !== null)) missingCount = Math.max(...counts);
    return { ...c, packs };
  });
  return { is: "found", brand: brand.name, candidates: candidates.slice(0, 5), missingCount, countOpen: counts.length === 0 && full.some((f) => f.p.count !== null) };
}

/** Long enough, or in lines: something copied, not something typed. */
export const isLabelText = (text: string) => text.trim().split("\n").filter((l) => l.trim()).length > 2 || flat(text).split(" ").length > 11;

/** One section for each brand seen. Empty: no brand we know is in the text. */
export function readLabelText(index: LabelIndex, text: string): Section[] {
  const lines: Line[] = clean(text).split("\n").map((l) => ` ${flat(l)} `).filter((h) => h.trim()).map(lineOf);
  const absent = absentIn(` ${lines.map((l) => l.hay.trim()).join(" ")} `);
  const brands = brandsIn(index, lines);
  const out: Section[] = absent ? [{ is: "no-brand", brand: absent }] : [];
  if (brands.length <= 1 && !absent) {
    const edition = /[\u3041-\u3096\u30a1-\u30fa]/.test(text) ? "日本版" : /\bNPN\b|comprim[ée]s/i.test(text) ? "加拿大版" : (text.match(/\p{Script=Han}/gu)?.length ?? 0) > 5 ? "中文标签" : null;
    if (edition) return [{ is: "other-edition", brand: brands[0]?.name ?? null, edition }];
  }
  /* Several bottles: each brand is read with the lines from its own name to the next one, so one bottle's words are not lent to another. */
  const parts = brands.map((b, i) => {
    const from = i === 0 ? 0 : b.line;
    const to = i + 1 < brands.length ? brands[i + 1].line : lines.length;
    return read(index, { ...b, line: b.line - from }, lines.slice(from, Math.max(to, b.line + 1)), brands.length > 1);
  });
  const partLength = (i: number) => (brands[i + 1]?.line ?? lines.length) - brands[i].line;
  /* One brand printed twice on one bottle is not two bottles, unless both places name a product. */
  if (new Set(brands.map((b) => b.root)).size === 1 && parts.filter((s) => s.is === "found").length < 2) return [...out, read(index, brands[0], lines, false)];
  return [...out, ...parts.filter((s, i) => s.is === "found" || !parts.some((o, j) => j !== i && brands[j].root === brands[i].root && (o.is === "found" ? partLength(i) < 4 : j < i)))];
}
