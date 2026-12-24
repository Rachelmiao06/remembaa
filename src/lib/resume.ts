// Where the first-time flow (/onboarding) picks up again: at the screen last looked at. Data saved before that
// was kept has no such screen, so it is read from the answers: the furthest one that already holds something.
import { SUPPLEMENTS } from "./supplements.ts";
import type { State } from "./store.ts";

export const SETUP_STEPS = ["add", "products", "routine", "ready"] as const;
export type SetupStep = (typeof SETUP_STEPS)[number];
export const isSetupStep = (v: unknown): v is SetupStep => (SETUP_STEPS as readonly unknown[]).includes(v);

/** The screens of the setup before it had three steps, and where what they held is now. */
const BEFORE: Record<string, SetupStep> = { photo: "products", you: "routine" };
export const setupStepOf = (v: unknown): SetupStep | null => (isSetupStep(v) ? v : typeof v === "string" && Object.hasOwn(BEFORE, v) ? BEFORE[v] : null);

/**
 * Untouched, the store holds all five sample bottles. They are not the person's list, also when something typed
 * stands beside them: nothing after the first screens can be shown until a way of adding is chosen (`openManual`),
 * which takes the samples out and keeps what was typed. A list picked by hand never looks like this: picking a
 * bottle also answers whether it is the right one.
 */
export const isUntouched = (s: State): boolean =>
  s.photo === "none" && SUPPLEMENTS.every((x) => s.items[x.id].included) && SUPPLEMENTS.some((x) => !s.items[x.id].sure);

const isEmpty = (s: State) => s.extras.length === 0 && SUPPLEMENTS.every((x) => !s.items[x.id].included);

/** The screen that can be shown when `step` is asked for. With an empty list there is no day to plan. */
export const allowedStep = (s: State, step: SetupStep): SetupStep =>
  isUntouched(s) ? "add" : isEmpty(s) && (step === "routine" || step === "ready") ? "products" : step;

export function resumeStep(s: State): SetupStep {
  if (s.setupStep) return allowedStep(s, s.setupStep);
  if (isUntouched(s)) return "add";
  const answered = s.who !== null || s.meds !== null || s.skipsBreakfast || s.breakfast !== "08:00" || s.dinner !== "18:30" || Object.keys(s.overrides).length > 0;
  return allowedStep(s, answered ? "routine" : "products");
}

export function resumeOnboardingHref(s: State): string {
  const step = resumeStep(s);
  return step === "add" ? "/onboarding" : `/onboarding?step=${step}`;
}
