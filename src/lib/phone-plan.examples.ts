// The cases written to docs/phone-plan-examples.json, for a phone app to check its own scheduling against. Sample data only.
import { routineItems, versionsOf } from "./day.ts";
import { phonePlan, type PhonePlan } from "./plan-notices.ts";
import { withVersion, type ScheduleRule } from "./plan-schedule.ts";
import { confirmPatch } from "./planning-view.ts";
import { hydrate, type State } from "./store.ts";

const T = "2026-12-23";
const NOW = { date: T, time: "07:00" };

function unconfirmed(): State {
  const s = hydrate({ onboarded: true, routineSince: "2026-12-01" }, T);
  return { ...s, profile: { ...s.profile, remindersOn: true } };
}
const base = (): State => { const s = unconfirmed(); return { ...s, profile: { ...s.profile, ...confirmPatch(s, routineItems(s).map((x) => x.id), "daily", T) } }; };
const withRule = (s: State, id: string, rule: ScheduleRule): State =>
  ({ ...s, profile: { ...s.profile, plans: { ...s.profile.plans, [id]: { ...s.profile.plans[id], schedule: withVersion(versionsOf(s, id), { rule, source: "me" }, T) } } } });

/** Theanine is alone in the afternoon, so each case shows there. */
export function phonePlanExamples(): { name: string; expect: string; plan: PhonePlan }[] {
  const of = (name: string, expect: string, s: State) => ({ name, expect, plan: phonePlan(s, NOW, 7) });
  return [
    of("daily", "theanine every afternoon", base()),
    of("cycle 3 on 2 off", "no theanine on 12-26 and 12-27; pauseStarts on 12-25", withRule(base(), "theanine", { kind: "cycle", start: T, on: 3, off: 2, cycles: null })),
    of("fixed, ends 12-24", "no theanine after 12-24; planEnds on 12-24", withRule(base(), "theanine", { kind: "fixed", start: T, end: "2026-12-24" })),
    of("unknown", "theanine never listed", withRule(base(), "theanine", { kind: "unknown" })),
    of("no schedule confirmed yet", "no reminders at all: state is unconfirmed", unconfirmed()),
    of("as needed", "theanine never listed", withRule(base(), "theanine", { kind: "as-needed" })),
  ];
}
