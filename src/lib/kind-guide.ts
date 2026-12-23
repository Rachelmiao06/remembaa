// PLACEHOLDER until claude/evidence-v2 is merged: the agreed shape, with no content.
import type { ExplainSource } from "./explain.ts";
import type { SavedLabel } from "./label.ts";
import type { Answers } from "./schedule.ts";
import { applicableQuestions, type QuestionCheck } from "./schedule.ts";
import type { PharmacistQuestion } from "./supplements.ts";

export type KindGuide = { kind: string; today: string; lead: string; rows: { title: string; text: string; s?: number[] }[]; questions: PharmacistQuestion[]; sources: ExplainSource[] };
export type KindItem = { name: string; custom?: boolean; label?: SavedLabel };
export function guideFor(kind: string): KindGuide | null { void kind; return null; }
export function kindOfItem(item: KindItem): string | null { void item; return null; }
export function kindQuestions(items: KindItem[], answers: Answers): QuestionCheck { void items; return applicableQuestions([], answers); }
