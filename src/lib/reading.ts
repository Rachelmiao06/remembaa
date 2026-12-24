// What the app says about one supplement: what it is, what it does, what to watch for. The texts are in readings.ts.
// How a sentence is written here: docs/WRITING.md. Studies and numbers have no field on purpose: a paper is only a line in `sources`.
import type { Answers } from "./schedule.ts";
import { contentsOf, nameOf, type Contents, type KindItem } from "./kind-guide.ts";
import { READINGS, SAMPLE_READINGS } from "./readings.ts";

/** `ask`: the medicine question that makes this line about the person. `covers`: the pharmacist questions elsewhere in the app that it says in full. */
export type Care = { when: string; then: string; ask?: "thinner" | "bp" | "meds"; covers?: string[] };
export type Source = { name: string; url: string; about: string };
/** A short name, and one to three sentences in the words of a conversation. */
export type Point = { name: string; text: string };
export type Reading = {
  kind: string;
  /** For the row on Today, only where src/lib/kind-guide.ts has none. */
  today?: string;
  /** A line break starts a new paragraph, here and in every text. */
  is: string;
  /** What it does and how that works. A small effect says so in the same breath. */
  uses: Point[];
  /** One thing people wonder about when they look at the bottle. */
  tip?: Point;
  care: Care[];
  /** Behind all of it, closed at the end of the page. */
  sources: Source[];
};

export { READINGS };

/** Kinds whose reading goes by another name than the one in product-terms.json. */
const KIND_OF: Record<string, string> = { mk: "奶蓟", lv: "护肝片", biosil: "BioSil" };
const readingOfCode = (code: string): Reading | null => { const kind = KIND_OF[code] ?? nameOf(code); return READINGS.find((x) => x.kind === kind) ?? null; };

/** What the app can explain about one supplement. */
export type Knowledge = {
  /** One for each ingredient that is established and written about. */
  readings: Reading[];
  /** Established, but nothing is written about it yet. */
  unwritten: string[];
  /** Part of the name was not recognised: there may be more in it. */
  more: boolean;
  /** Something was found, and still it does not say what it is. */
  open: Contents["open"];
};

/** The same answer for every way a supplement can get into the list: only what is in it counts, never the brand or how it was added. */
export function knowledgeOf(id: string, item: KindItem): Knowledge {
  if (!item.custom) return { readings: Object.hasOwn(SAMPLE_READINGS, id) ? [SAMPLE_READINGS[id]] : [], unwritten: [], more: false, open: null };
  const { codes, more, open } = contentsOf(item);
  const found = codes.map((c) => ({ name: KIND_OF[c] ?? nameOf(c), reading: readingOfCode(c) }));
  return { readings: found.flatMap((x) => x.reading ?? []), unwritten: found.filter((x) => !x.reading).map((x) => x.name), more, open };
}

/** The lines that match a medicine the person said they take, or is not sure about, and all the others. */
export function careFor(r: Reading, a: Pick<Answers, "thinner" | "bp" | "meds">): { mine: Care[]; others: Care[] } {
  const isMine = (c: Care) => !!c.ask && (a[c.ask] === "yes" || a[c.ask] === "unsure");
  return { mine: r.care.filter(isMine), others: r.care.filter((c) => !isMine(c)) };
}
export const coversOf = (r: Reading): string[] => r.care.flatMap((c) => c.covers ?? []);
