// What stands beside a supplement's name in every list, and the lines about medicines on its page. One rule for every kind of entry:
// how it was added is never looked at, only what is established about it. Pure.
import { named } from "./combo.ts";
import { kindQuestions, questionsNamed, type KindItem } from "./kind-guide.ts";
import { careFor, coversOf, knowledgeOf, type Care, type Reading } from "./reading.ts";
import { applicableQuestions, type Answers } from "./schedule.ts";
import { SUPPLEMENTS } from "./supplements.ts";

export type Marks = {
  /** The book: there is something to read about it. Never shown when there is not. */
  learn: boolean;
  /** The amber "i": how many things there are to ask a pharmacist. 0 shows no "i". */
  questions: number;
  /** The person said they take the very medicine one of them is about. */
  told: boolean;
};

const asked = (id: string, item: KindItem, a: Answers) => {
  const sample = item.custom ? undefined : SUPPLEMENTS.find((x) => x.id === id);
  return sample ? applicableQuestions([sample], a).questions : kindQuestions([{ ...item, id }], a).questions;
};

export function marksOf(id: string, item: KindItem, a: Answers): Marks {
  const list = asked(id, item, a);
  const { readings } = knowledgeOf(id, item);
  /* A warning about a medicine that only the explanation carries (zinc and antibiotics) counts too: the "i" must not be missing where its page has one. */
  const care = readings.reduce((n, r) => n + r.care.filter((c) => c.ask).length, 0);
  return { learn: readings.length > 0, questions: Math.max(list.length, care), told: list.some(named) };
}

/** One ingredient's lines. `kind` is said only when there are several. */
export type CareGroup = { kind: string | null; care: Care[] };
export type CareView = {
  /** About a medicine the person takes, or is not sure about. These stand above the explanation. */
  mine: { groups: CareGroup[]; extra: string[] };
  others: { groups: CareGroup[]; extra: string[] };
};

/** What to watch for. `extra`: pharmacist questions about this very bottle that no line of its ingredients says. None is ever lost. */
export function careOf(id: string, item: KindItem, readings: Reading[], a: Answers): CareView {
  const sample = item.custom ? undefined : SUPPLEMENTS.find((x) => x.id === id);
  const all = sample ? applicableQuestions([sample], a).questions : questionsNamed(item);
  const covered = new Set(readings.flatMap(coversOf));
  const left = all.filter((q) => !covered.has(q.id));
  const isMine = (q: (typeof left)[number]) => !q.otc && (a[q.ask] === "yes" || a[q.ask] === "unsure");
  const groups = (which: "mine" | "others"): CareGroup[] => readings.map((r) => ({ kind: readings.length > 1 ? r.kind : null, care: careFor(r, a)[which] })).filter((g) => g.care.length > 0);
  return {
    mine: { groups: groups("mine"), extra: left.filter(isMine).map((q) => q.text) },
    others: { groups: groups("others"), extra: left.filter((q) => !isMine(q)).map((q) => q.text) },
  };
}
