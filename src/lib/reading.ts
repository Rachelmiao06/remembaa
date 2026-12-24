// What the app says about one supplement: what it does in the body, and what taking it did in people. The texts are in readings.ts.
//
// How a sentence is written here:
// - The answer comes first and stands on the first screen: one plain sentence for what it does, one for each benefit.
//   Nobody has to open anything to learn what a supplement is for.
// - `does` is about the body. Whether taking more of it helps is a separate question, and only a study of people answers it.
// - An answer says who was studied and how large the difference was, also when there was none.
// - How the study was done, its numbers and its limits are behind 查看研究详情.
// - A number is one that the source prints, or one worked out from it, and then `worked` says how.
// - No amount to take, no pause, no promise. What a study gave its people describes that study.
import type { Answers } from "./schedule.ts";
import { codeOfItem, kindOfItem, type KindItem } from "./kind-guide.ts";
import { READINGS, SAMPLE_READINGS } from "./readings.ts";

export type Tone = "butter" | "blue";
export type Bar = { name: string; value: number; shown: string; tone: Tone };
/** Bars drawn to scale from zero. */
export type Figure = { title: string; bars: Bar[]; note?: string; worked?: string };
export type Study = {
  who: string; how: string;
  /** The groups side by side. Left out when the study does not print a number for each group. */
  result?: Figure;
  /** A single number instead, with what it means. */
  single?: { title: string; value: string; text: string };
  size: string; limits: string[]; kind: string;
  /** The paper, for the list of sources. `abstract`: only its summary was read, and the page says so. */
  paper: string; url: string; abstract?: true;
};
export type Benefit = { id: string; ask: string; /** One sentence. */ answer: string; study: Study };
/** `ask`: the medicine question that makes this line about the person. `covers`: the pharmacist questions elsewhere in the app that it says in full. */
export type Care = { when: string; then: string; ask?: "thinner" | "bp" | "meds"; covers?: string[] };
export type Source = { name: string; url: string; about: string };
/**
 * What it is, what it does and how that works, in the words of a conversation. No number and no study stands in it: those are for
 * the closed list of sources. A use that is known to be small says so in the same breath.
 */
export type Plain = { is: string; uses: { name: string; text: string }[]; tip?: { name: string; text: string } };
export type Reading = {
  kind: string;
  /** Where it is there, it is the page, and `benefits` is empty. */
  plain?: Plain;
  /** For the row on Today, only where src/lib/kind-guide.ts has none. */
  today?: string;
  /** One sentence: what it is and what it does in the body. */
  does: string;
  benefits: Benefit[];
  care: Care[];
  /** Behind `does` and `care`. The studies are listed by themselves. */
  sources: Source[];
};

export { READINGS };

/** The reading of one supplement. Null: a mixture, or a name nobody recognises. */
export function readingFor(id: string, item: KindItem): Reading | null {
  if (!item.custom) return Object.hasOwn(SAMPLE_READINGS, id) ? SAMPLE_READINGS[id] : null;
  const code = codeOfItem(item);
  const kind = code === "mk" ? "奶蓟" : code === "lv" ? "护肝片" : kindOfItem(item);
  return READINGS.find((x) => x.kind === kind) ?? null;
}

/** The lines that match a medicine the person said they take, or is not sure about, and all the others. */
export function careFor(r: Reading, a: Pick<Answers, "thinner" | "bp" | "meds">): { mine: Care[]; others: Care[] } {
  const isMine = (c: Care) => !!c.ask && (a[c.ask] === "yes" || a[c.ask] === "unsure");
  return { mine: r.care.filter(isMine), others: r.care.filter((c) => !isMine(c)) };
}
export const coversOf = (r: Reading): string[] => r.care.flatMap((c) => c.covers ?? []);

/** Every source of the page: the studies first. */
export const sourcesOf = (r: Reading): Source[] => [...r.benefits.map((b) => ({ name: b.study.paper, url: b.study.url, about: b.ask.replace(/？$/, "") })), ...r.sources];
