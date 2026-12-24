// Which bottles are on a photo, and what each is called in Chinese, from the lines the reader found. Pure.
// Finding is not confirming: every bottle found is a row the person sees, names, corrects or takes off. What has print but nothing of a supplement
// on it (a water bottle behind them) is left out, and the photo stays in view with a mark on each bottle found, so that a missing one shows.
import type { Bottle, SeenLine } from "./bottle-text.ts";
import { flat, type LabelIndex } from "./label-index.ts";
import { completeWords, distance, kindOf, lineName, kindsInText } from "./product-search.ts";
import { SUPPLEMENTS } from "./supplements.ts";

export type PlacedLine = SeenLine & { w: number; turn?: number };
type Rect = { x0: number; x1: number; y0: number; y1: number };
export type Group<T> = { lines: T[]; /** The middle of its words. */ x: number; y: number };

/** What was read of a bottle, kept beside its name. It names no package and confirms nothing. */
export type SeenOnPhoto = {
  brand: string | null;
  /** Label records that fit. Which of them is on the bottle is open. */
  ids: number[];
  /** Ingredients that all of them name, and those that any of them holds: only for what to ask a pharmacist, where one question too many is the smaller mistake. */
  own: string[];
  inside: string[];
  /** One of the app's reference products, when its maker and its whole name were read. Only its listed way of taking is used, for a first proposal. */
  like?: string;
  /** The person said which of the products it is, so `ids` holds only that one. With no ids: none of them. */
  chosen?: true;
  /** The name it was given from the photo, whatever it is called now. */
  named?: string;
  /** No name could be read: the one it has is only a stand-in until the person writes one. */
  unnamed?: true;
  /** The largest print on it, when that was no name: something to start from. */
  words?: string;
};

/** What a bottle is called until its name is known. It says nothing, so nothing is looked up for it. */
export const UNNAMED = "没认出的一瓶";

const rectOf = (l: PlacedLine): Rect => {
  const [c, s] = [Math.abs(Math.cos(l.turn ?? 0)), Math.abs(Math.sin(l.turn ?? 0))];
  const [w, h] = [(l.w * c + l.h * s) / 2, (l.w * s + l.h * c) / 2];
  return { x0: l.x - w, x1: l.x + w, y0: l.y - h, y1: l.y + h };
};
const join = (a: Rect, b: Rect): Rect => ({ x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y0: Math.min(a.y0, b.y0), y1: Math.max(a.y1, b.y1) });
/** How much of the narrower one stands under the other, 0 to 1. */
const under = (a: Rect, b: Rect) => (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) / Math.min(a.x1 - a.x0, b.x1 - b.x0);
const between = (a: Rect, b: Rect) => Math.max(a.y0 - b.y1, b.y0 - a.y1, 0);

/** Lines that stand under each other, close together, are one label. Left to right. `all`: also what is too small or says too little to be one. */
export function groupLines<T extends PlacedLine>(lines: T[], all = false): Group<T>[] {
  let groups = lines.filter((l) => l.score >= 0.5).map((l) => ({ lines: [l], box: rectOf(l) }));
  const merge = (fit: (a: (typeof groups)[number], b: (typeof groups)[number]) => boolean) => {
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < groups.length && !again; i++) for (let j = i + 1; j < groups.length; j++) if (fit(groups[i], groups[j])) {
        const [a, b] = [groups[i], groups[j]];
        groups = [...groups.filter((g) => g !== a && g !== b), { lines: [...a.lines, ...b.lines], box: join(a.box, b.box) }];
        again = true;
        break;
      }
    }
  };
  const tallest = (g: { lines: T[] }) => Math.max(...g.lines.map((l) => l.h));
  merge((a, b) => under(a.box, b.box) >= 0.35 && between(a.box, b.box) <= Math.max(tallest(a), tallest(b)));
  /* The foot of a label, with an empty stretch above it. A bottle standing behind is further away than that. */
  merge((a, b) => under(a.box, b.box) >= 0.5 && between(a.box, b.box) <= 0.8 * Math.max(a.box.x1 - a.box.x0, b.box.x1 - b.box.x0));
  const most = Math.max(0, ...groups.map(tallest));
  return groups.filter((g) => all || tallest(g) >= 0.3 * most && g.lines.some((l) => /\p{L}{3}|\p{Script=Han}{2}/u.test(l.text)))
    .map((g) => ({ lines: g.lines, x: (g.box.x0 + g.box.x1) / 2, y: (g.box.y0 + g.box.y1) / 2 })).sort((a, b) => a.x - b.x);
}

const SUPPLEMENT = /supplement|capsul|softgel|tablet|caplet|gumm(y|ies)|vitamin|mineral|probiotic|dietary|\d\s?(mg|mcg|iu)\b|胶囊|软糖|营养|补充剂|维生素|维他命|保健/i;

/** Whether anything on it says that it is a supplement. */
export function looksLikeSupplement(read: Bottle, lines: SeenLine[]): boolean {
  if (read.is !== "unread") return true;
  const text = lines.map((l) => l.text).join("\n");
  return SUPPLEMENT.test(text) || kindsInText(completeWords(text)).length > 0;
}

/** All words of the maker and the name of a reference product, each with at most one letter misread, also when two were read as one word. */
function likeOf(text: string): (typeof SUPPLEMENTS)[number] | undefined {
  const words = flat(text).split(" ");
  const near = (o: string, w: string) => distance(o, w, 1) <= 1;
  const there = (w: string) => words.some((o) => o === w || (w.length > 5 && o.length > 4 && near(o, w)) || (w.length > 4 && o.includes(w))
    || (w.length > 5 && o.length > w.length + 3 && (near(o.slice(0, w.length), w) || near(o.slice(-w.length), w))));
  return SUPPLEMENTS.find((x) => flat(x.nameEn).split(" ").filter((w) => /^[a-z]{2,}$/.test(w)).every(there));
}

export type Named = { /** null: no name could be read. She writes one. */ name: string | null; /** The largest print, to help her. */ words: string; seen: SeenOnPhoto };

/** A short Chinese name and the maker, from what was read. */
export function nameOf(index: LabelIndex, read: Bottle, lines: SeenLine[]): Named {
  const text = lines.map((l) => l.text).join("\n");
  if (lines.length === 0) return { name: null, words: "", seen: { brand: null, ids: [], own: [], inside: [] } };
  const high = Math.max(0, ...lines.map((l) => l.h));
  const large = lines.filter((l) => l.h >= 0.45 * high).map((l) => l.text).join("\n");
  const packs = read.is === "found" ? read.candidates.flatMap((c) => c.packs) : [];
  const own = [...new Set(packs.flatMap((p) => p.own))].filter((k) => packs.every((p) => p.own.includes(k)));
  const inside = [...new Set(packs.flatMap((p) => [...p.own, ...p.inside]))];
  const like = likeOf(`${text}\n${packs[0] && packs.every((p) => p.hay === packs[0].hay) ? packs[0].hay : ""}`);
  const kinds = [...new Set(packs.map(kindOf))];
  /* The name stands in large print. Small print counts only when it says one thing: a facts panel names many. */
  const [big, small] = [kindsInText(completeWords(large)), kindsInText(completeWords(text))];
  const printed = big.length > 0 && big.length <= 2 ? big.join("＋") : small.length === 1 ? small[0] : null;
  const name = like?.nameZh ?? (kinds.length === 1 && kinds[0] ? kinds[0] : printed) ?? lineName(index, large);
  const brand = read.is === "unread" ? null : read.brand;
  const words = lines.filter((l) => l.score > 0.7).sort((a, b) => b.h - a.h).slice(0, 2).map((l) => l.text.trim()).join(" ").slice(0, 40);
  return { name: name ?? null, words, seen: { brand: brand || null, ids: [...new Set(packs.map((p) => p.dsldId))].slice(0, 40), own, inside, ...(like ? { like: like.id } : {}) } };
}
