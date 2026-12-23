// Where the first-time flow (/onboarding) picks up again: at the screen last looked at. Data saved before that
// was kept has no such screen, so it is read from the answers: the furthest one that already holds something.
import { SUPPLEMENTS } from "./supplements.ts";
import type { State } from "./store.ts";

export const SETUP_STEPS = ["add", "photo", "products", "you", "routine"] as const;
export type SetupStep = (typeof SETUP_STEPS)[number];
export const isSetupStep = (v: unknown): v is SetupStep => (SETUP_STEPS as readonly unknown[]).includes(v);

/**
 * Untouched, the store holds all five sample bottles. They are not the person's list, also when something typed
 * stands beside them: nothing after the first screens can be shown until a way of adding is chosen (`openManual`),
 * which takes the samples out and keeps what was typed. A list picked by hand never looks like this: picking a
 * bottle also answers whether it is the right one.
 */
export const isUntouched = (s: State): boolean =>
  s.photo === "none" && SUPPLEMENTS.every((x) => s.items[x.id].included) && SUPPLEMENTS.some((x) => !s.items[x.id].sure);

/** The screen that can be shown when `step` is asked for. */
export const allowedStep = (s: State, step: SetupStep): SetupStep => (step !== "photo" && isUntouched(s) ? "add" : step);

export function resumeStep(s: State): SetupStep {
  if (s.setupStep) return allowedStep(s, s.setupStep);
  if (isUntouched(s)) return "add";
  const list = SUPPLEMENTS.filter((x) => s.items[x.id].included);
  if (list.length + s.extras.length === 0) return "products";
  const placed = Object.keys(s.overrides).length > 0 || Object.values(s.items).some((it) => it.custom && it.included && it.moment);
  if (s.who !== null && placed) return "routine";
  const answered = s.who !== null || s.meds !== null || s.skipsBreakfast || s.breakfast !== "08:00" || s.dinner !== "18:30";
  return answered ? "you" : "products";
}

export function resumeOnboardingHref(s: State): string {
  const step = resumeStep(s);
  return step === "add" ? "/onboarding" : `/onboarding?step=${step}`;
}
