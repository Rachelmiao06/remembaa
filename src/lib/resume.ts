// Where the revised first-time flow (/onboarding-2) picks up again. Its answers live in the store, so the
// step is read from them: the furthest one that already holds something the person gave.
import { SUPPLEMENTS } from "./supplements.ts";
import type { State } from "./store.ts";

export type ResumeStep = "add" | "products" | "you" | "routine";

export function resumeStep(s: State): ResumeStep {
  const list = SUPPLEMENTS.filter((x) => s.items[x.id].included);
  /* Untouched, the store holds all five sample bottles. Anything else means the list was started. */
  const started = s.photo !== "none" || s.extras.length > 0 || list.length !== SUPPLEMENTS.length;
  if (!started) return "add";
  if (list.length + s.extras.length === 0) return "products";
  const placed = Object.keys(s.overrides).length > 0 || Object.values(s.items).some((it) => it.custom && it.included && it.moment);
  if (s.who !== null && placed) return "routine";
  const answered = s.who !== null || s.meds !== null || s.skipsBreakfast || s.breakfast !== "08:00" || s.dinner !== "18:30";
  return answered ? "you" : "products";
}

export function resumeOnboardingHref(s: State): string {
  const step = resumeStep(s);
  return step === "add" ? "/onboarding-2" : `/onboarding-2?step=${step}`;
}
