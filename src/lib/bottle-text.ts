// The lines the reader in the app found on ONE bottle, against the label index. Pure.
// The reader sees places as well as letters, and it slips: "EVERYWOMAN'S", "NEW / EST. 1982 / CHAPTER", "6O". Slips are mended only towards
// words this maker really prints on its labels, never in a number. What comes out is a candidate she compares with the bottle.
import { SHAPES, alike, coreOf, flat, type LabelIndex } from "./label-index.ts";
import { KNOWN, brandsIn, brandsOf, clean, commonWords, lineOf, read, type Line, type Section, type Seen } from "./label-text.ts";
import { absentIn, distance, vocabulary } from "./product-search.ts";

/** A line on the photo: what it says, how sure the reader is (0 to 1), its middle and its height in pixels. */
export type SeenLine = { text: string; score: number; x: number; y: number; h: number };
export type Spot = { x: number; y: number };
/** `unread`: nothing we can name. `words`: the largest legible words, for her to start from. */
export type Bottle = Section | { is: "unread"; words: string };

/** Of these lines, the ones that stand under each other at the place she touched. The bottle next to it has its words beside them, with a gap between. */
function column<T extends { x: number; y: number; w: number }>(lines: T[], at: Spot): T[] {
  const groups: { from: number; to: number; lines: T[] }[] = [];
  for (const l of [...lines].sort((a, b) => a.x - a.w / 2 - (b.x - b.w / 2))) {
    const [from, to] = [l.x - l.w / 2, l.x + l.w / 2], last = groups[groups.length - 1];
    if (last && from <= last.to) { last.lines.push(l); last.to = Math.max(last.to, to); } else groups.push({ from, to, lines: [l] });
  }
  const off = (g: { from: number; to: number }) => Math.max(g.from - at.x, at.x - g.to, 0);
  return groups.sort((a, b) => off(a) - off(b))[0]?.lines ?? [];
}

/** Which lines are on which bottle: each line goes to the nearest place she touched, and what is far from it, or on a bottle she did not touch, to nobody.
 *  `alone`: she said there is one bottle, so everything is on it. */
export function shareOut<T extends { x: number; y: number; w: number }>(lines: T[], spots: Spot[], alone = false): T[][] {
  if (alone) return [lines];
  const out: T[][] = spots.map(() => []);
  const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
  const gaps = spots.map((s) => Math.min(...spots.filter((o) => o !== s).map((o) => far(s, o)))).sort((a, b) => a - b);
  const reach = spots.length > 1 ? 1.25 * gaps[gaps.length >> 1] : Infinity;
  for (const l of lines) {
    const d = spots.map((s) => far(l, s));
    const i = d.indexOf(Math.min(...d));
    if (i >= 0 && d[i] <= reach) out[i].push(l);
  }
  return out.map((o, i) => column(o, spots[i]));
}

/** An O among digits is a zero, and "D31000IU" is D3 with a number. */
const digits = (t: string) => t.replace(/(?<=\d)[oO]+(?=\d|\s|$|iu|mg|mcg)/gi, (o) => "0".repeat(o.length))
  .replace(/(?<=\d)[oO](?=[A-Z]{3})/g, "0").replace(/\b([dkb]\d)(\d{3,5})\s?(iu|mg|mcg)/gi, "$1 $2 $3").replace(/(\d)(softgels|capsules|tablets|gummies|caplets)/gi, "$1 $2");

const room = (w: string) => (w.length >= 10 ? 3 : w.length >= 7 ? 2 : w.length >= 5 ? 1 : 0);

/** The word on this maker's labels that was meant, or the word as it was read. A word that other labels really carry is no slip. */
function mended(w: string, own: Set<string>, real: Map<string, number>): string {
  if (w.length < 5 || /\d/.test(w) || own.has(w) || own.has(alike(w)) || (real.get(w) ?? 0) > 2) return w;
  for (let i = 3; i <= w.length - 3; i++) for (const skip of [0, 1]) {
    const [a, b] = [w.slice(0, i), w.slice(i + skip)];
    if (own.has(a) && own.has(b)) return `${a} ${b}`;
  }
  const near = [...own].map((v) => [v, distance(w, v, room(w))] as const).filter(([v, d]) => d <= Math.min(room(w), room(v))).sort((a, b) => a[1] - b[1]);
  return near.length === 0 || (near.length > 1 && near[1][1] === near[0][1] && alike(near[1][0]) !== alike(near[0][0])) ? w : near[0][0];
}

function mend(index: LabelIndex, root: string, lines: Line[]): Line[] {
  const real = vocabulary(index), own = new Set<string>();
  for (const p of index.packs) if (p.brandHay.startsWith(root)) for (const w of p.hay.split(" ")) if (w.length > 2 && !/\d/.test(w)) own.add(w);
  return lines.map((l) => lineOf(` ${l.hay.trim().split(" ").map((w) => mended(w, own, real)).join(" ")} `));
}

/** Well-known makers whose name is there in pieces: with a year between its words, or with a letter lost at the edge of the label. */
function inPieces(index: LabelIndex, lines: Line[]): Seen[] {
  const common = commonWords(index);
  const short = lines.map((l, line) => ({ line, words: l.hay.trim().split(" ") })).filter((l) => l.words.length <= 3);
  const out: (Seen & { exact: boolean })[] = [];
  for (const b of brandsOf(index)) {
    if (!KNOWN.has(b.root) && b.packs < 60) continue;
    const words = b.root.trim().split(" ").filter((w) => w.length > 1);
    const plain = words.every((w) => common.has(w));
    const find = (w: string) => short.find((l) => l.words.includes(w)) ?? (w.length > 4 && !plain ? short.find((l) => l.words.some((o) => o.length > 3 && distance(o, w, 1) <= 1)) : undefined);
    const at = words.map(find);
    /* "Nordic" alone, its second word lost in a reflection, still names one maker. */
    const lead = at[0] && words[0].length > 4 && !common.has(words[0]) && KNOWN.has(b.root);
    if (!lead && (words.length < 2 || at.some((l) => !l))) continue;
    if (!lead && Math.max(...at.map((l) => l!.line)) - Math.min(...at.map((l) => l!.line)) > 4) continue;
    out.push({ root: b.root, name: b.name, line: at[0]!.line, exact: words.every((w) => short.some((l) => l.words.includes(w))) });
  }
  return out.sort((a, b) => Number(b.exact) - Number(a.exact) || Number(KNOWN.has(b.root)) - Number(KNOWN.has(a.root)) || b.root.length - a.root.length);
}

const HAN = /\p{Script=Han}/gu;

export function readBottle(index: LabelIndex, seen: SeenLine[]): Bottle {
  const rows = [...seen].sort((a, b) => a.y - b.y);
  const text = rows.map((r) => r.text).join("\n");
  const lines = clean(rows.map((r) => digits(r.text)).join("\n")).split("\n").map((l) => ` ${flat(l)} `).filter((h) => h.trim()).map(lineOf);
  const absent = absentIn(` ${lines.map((l) => l.hay.trim()).join(" ")} `);
  if (absent) return { is: "no-brand", brand: absent };

  const common = commonWords(index);
  const pieces = inPieces(index, lines);
  const whole = brandsIn(index, lines);
  const seenBrands = [...whole.filter((b) => KNOWN.has(b.root)), ...pieces, ...whole.filter((b) => !KNOWN.has(b.root))]
    .filter((b, i, all) => all.findIndex((o) => o.root === b.root) === i);
  const lead = seenBrands[0];

  /* Another country's label: the same name can be another recipe. A few stray strokes are not a Chinese label. */
  const chinese = rows.filter((r) => r.score > 0.8 && (r.text.match(HAN)?.length ?? 0) > 3).length;
  const edition = /[\u3041-\u3096\u30a1-\u30fa]{2}/.test(text) ? "日本版" : /\bNPN\b|comprim[ée]s/i.test(text) ? "加拿大版" : chinese > 1 ? "中文标签" : null;
  if (edition) return { is: "other-edition", brand: lead?.name ?? null, edition };

  let none: Bottle | null = null;
  for (const b of seenBrands.slice(0, 4)) {
    const known = KNOWN.has(b.root) || pieces.some((p) => p.root === b.root);
    const s = read(index, b, mend(index, b.root, lines), false, true);
    /* A maker known only from a product name: that name has to be a rare word itself. */
    if (s.is === "found" && !known && !lines.some((l) => l.hay.includes(b.root.trim().split(" ")[0])) && !s.candidates[0].packs.some((p) => coreOf(p).some((w) => !common.has(w)))) continue;
    if (s.is === "found" && (known || !b.root.trim().split(" ").every((w) => common.has(w)))) return s;
    if (s.is === "no-product" && known) none ??= s;
  }
  if (none) return none;
  return { is: "unread", words: largest(seen) };
}

/** The largest print that is words and not just "60 capsules": a start for a search she can correct. */
export function largest(seen: SeenLine[]): string {
  const names = (t: string) => flat(t).split(" ").some((w) => /\p{L}{3}/u.test(w) && !SHAPES.has(w));
  const big = seen.filter((r) => r.score > 0.7 && names(r.text)).sort((a, b) => b.h - a.h).slice(0, 2).sort((a, b) => a.y - b.y);
  return big.map((r) => r.text.trim()).join(" ").slice(0, 60);
}
