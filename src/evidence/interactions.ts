/**
 * What is on file about two things taken together. Everything that is not listed is "not-checked": the lookup below
 * says so, and no screen may read it as "no interaction". Evidence words follow the page that was read, never a score.
 */
import type { Interaction } from "./types.ts";

const REVIEW = { safetyCritical: true, professionalReview: null } as const;
type Row = [id: string, subject: string, other: string, evidence: Interaction["evidence"], ...sources: string[]];

const ROWS: Row[] = [
  // Food with vitamin K changes how warfarin works, and a vitamin K supplement needs a word with the prescriber.
  ["vitamin-k-warfarin", "vitamin-k", "warfarin", "documented", "medlineplus-vitamin-k", "medlineplus-warfarin"],
  // The maker's own label asks people on blood thinners to ask first. The warfarin page that was read does not name fish oil.
  ["omega3-thinner", "omega3", "anticoagulant", "theoretical", "dsld-321716"],
  // The page names magnesium hydroxide in antacids and multivitamins with minerals; magnesium glycinate alone is not named.
  ["magnesium-ciprofloxacin", "magnesium", "ciprofloxacin", "documented", "medlineplus-ciprofloxacin"],
  ["magnesium-alendronate", "magnesium", "alendronate", "documented", "medlineplus-alendronate"],
  ["theanine-antihypertensive", "theanine", "antihypertensive", "theoretical", "medlineplus-theanine"],
  // Concern on the page, and the page adds that most research did not show it.
  ["theanine-sedative", "theanine", "sedative", "conflicting", "medlineplus-theanine"],
];

export const INTERACTIONS: Interaction[] = ROWS.map(([id, subject, other, evidence, ...sourceIds]) => ({
  record: "interaction", id, subject, with: other, evidence, sourceIds, userFacing: true, ...REVIEW,
}));

/** The evidence on file for a pair, in either order. Nothing on file is "not-checked", never "none-found". */
export function interactionOf(a: string, b: string): Interaction["evidence"] {
  return INTERACTIONS.find((x) => (x.subject === a && x.with === b) || (x.subject === b && x.with === a))?.evidence ?? "not-checked";
}

/** The pairs among these ingredients that nobody looked up. */
export function notChecked(keys: string[]): [string, string][] {
  const list = [...new Set(keys)];
  return list.flatMap((a, i) => list.slice(i + 1).filter((b) => interactionOf(a, b) === "not-checked").map((b): [string, string] => [a, b]));
}
