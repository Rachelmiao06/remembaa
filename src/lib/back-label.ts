// The directions among the words read from the back of a bottle. Pure. The words around them (warnings, the facts panel) are left out, and what
// cannot be read whole is given back as words without a number: a guess never becomes an amount.
import type { SeenLine } from "./bottle-text.ts";
import { readDirections, readServing, type Directions, type Serving } from "./directions.ts";

type Placed = SeenLine & { w: number; turn?: number };
export type BackRead = { /** As they stand on the bottle, for the person to compare. */ words: string; directions: Directions | null; serving: Serving | null };

const HEAD = /suggest\w*\s*us(?:e|age)|recommend\w*\s*(?:us(?:e|age)|dos(?:e|age)|intake)|\bdirections?\b|\bdosage\b|\bhow to (?:use|take)|\bserving suggestion|服用方法|食用方法|使用方法|用法|建议用量|食用量|服法/i;
const STOP = /warning|caution|supplement\s*facts|nutrition\s*facts|serving\s*size|servings\s*per|ingredients|\bstore\b|storage|keep out|do not use|consult|allergen|manufactured|distributed|注意|警告|警示|不适宜|适宜人群|贮存|贮藏|储存|保质期|成分|成份|配料|原料|生产/i;
const START = /\btake\b|\b(?:adults?|chew|mix)\b|每日|每天|每次|[一1]日/i;
const SURE = 0.7;

/** Letters the reader takes for a digit, and words it runs together. */
const mend = (t: string) => t.replace(/\b[lI|](?=\s*(?:\(|soft|cap|tab|gumm|pack|scoop|veg))/g, "1")
  .replace(/(capsules?|softgels?|soft gels?|tablets?|caplets?|gummies|times|take|once|twice|one|two|three)(?=(?:daily|with|once|twice|per|a day|before|after|one|two|three|capsule|softgel|tablet|\d))/gi, "$1 ");

/** Lines turned upright and set in reading order, in the column of `from`. */
function below(lines: Placed[], from: Placed): Placed[] {
  const span = (l: Placed) => [l.x - l.w / 2, l.x + l.w / 2];
  const t = Math.tan(from.turn ?? 0);
  const level = (l: Placed) => l.y - (l.x - from.x) * t;
  const out: Placed[] = [];
  let [left, right] = span(from), at = from.y, high = from.h;
  for (const l of lines.filter((o) => o !== from && level(o) > from.y - from.h * 0.5).sort((a, b) => level(a) - level(b))) {
    const [a, b] = span(l);
    if (Math.min(b, right) - Math.max(a, left) < 0.3 * Math.min(b - a, right - left)) continue;
    if (level(l) - at > 2.6 * Math.max(high, l.h)) break;
    if (STOP.test(l.text) && !HEAD.test(l.text)) break;
    out.push(l);
    [left, right, at, high] = [Math.min(left, a), Math.max(right, b), level(l), l.h];
    if (out.length === 9) break;
  }
  /* Two pieces of one line stand side by side. */
  return out.sort((a, b) => (Math.abs(level(a) - level(b)) < 0.5 * Math.min(a.h, b.h) ? a.x - b.x : level(a) - level(b)));
}

function read(parts: Placed[], first: string): BackRead | null {
  const cut = (t: string) => { const i = t.search(STOP); return i >= 0 ? t.slice(0, i) : t; };
  const words = cut([first, ...parts.map((l) => l.text)].join(" ").replace(/(\p{L})-\s+(?=\p{Ll})/gu, "$1")).replace(/\s+/g, " ").trim();
  if (!START.test(words) && !/\d|one|two|three|[一两二三]/i.test(words)) return null;
  const clear = parts.every((l) => l.score >= SURE || !/\d|\b(?:one|two|three|four|once|twice)\b|[一两二三四]/i.test(l.text));
  return { words: words.slice(0, 240), directions: clear ? readDirections(mend(words)) : null, serving: null };
}

/** null: no directions were found on this photo at all. */
export function readBack(lines: Placed[]): BackRead | null {
  const legible = lines.filter((l) => l.score >= 0.5 && l.text.trim());
  const heads = legible.filter((l) => HEAD.test(l.text));
  const tries = [
    ...heads.map((h) => ({ from: h, first: h.score >= SURE ? h.text.slice(h.text.search(HEAD)).replace(HEAD, "").replace(/^[\s:：.;-]+/, "") : "" })),
    /* A heading that could not be read: a sentence that begins like one is taken instead. */
    ...legible.filter((l) => !heads.includes(l) && START.test(l.text) && !STOP.test(l.text)).map((l) => ({ from: l, first: l.score >= SURE ? l.text : "" })),
  ].flatMap(({ from, first }) => { const r = read(below(legible, from), first); return r ? [r] : []; });
  const got = tries.find((r) => r.directions) ?? tries[0] ?? null;
  if (!got) return null;
  const size = legible.find((l) => /serving\s*size/i.test(l.text) && l.score >= SURE);
  const serving = size ? readServing(mend(size.text)).find((s) => got.directions?.ways.some((w) => w.unit === s.unit)) ?? null : null;
  return { ...got, serving };
}
