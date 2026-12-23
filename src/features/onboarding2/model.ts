// What this flow adds on top of the shared state, without a second store:
// typed supplements (`extras`) keep the time the person chose in `overrides`, under their own key.
import { buildDay, type Answers } from "@/lib/schedule";
import { SUPPLEMENTS, type MomentId, type Supplement } from "@/lib/supplements";
import type { State } from "@/lib/store";

export const MOMENTS: MomentId[] = ["morning", "afternoon", "evening"];

/** The item behind a typed name. The store gives every name in `extras` one (see adoptExtras in lib/day). */
const typedId = (s: State, name: string): string | undefined =>
  Object.keys(s.items).find((id) => s.items[id].custom && s.items[id].included && s.items[id].name === name);

/** The moment the person chose for a typed supplement. Undefined: not placed, and the app does not place it. */
export const extraMoment = (s: State, name: string): MomentId | undefined => {
  const id = typedId(s, name);
  return id ? s.items[id].moment ?? undefined : undefined;
};

export function placeExtra(s: State, name: string, to: MomentId | null): Partial<State> {
  const id = typedId(s, name);
  return id ? { items: { ...s.items, [id]: { ...s.items[id], moment: to } } } : {};
}

export function removeExtra(s: State, name: string): Partial<State> {
  return { extras: s.extras.filter((n) => n !== name) };
}

/** Sample bottles in the list whose identity question is still open. */
export const pending = (s: State): Supplement[] => SUPPLEMENTS.filter((x) => s.items[x.id].included && !s.items[x.id].sure);

/** True when the person chose to type their own list: no sample bottle is in it. */
export const isManual = (s: State) => s.photo === "none" && SUPPLEMENTS.every((x) => !s.items[x.id].included);

export function setSamples(s: State, on: boolean): Partial<State> {
  /* Only the five samples. Typed supplements stay as the person left them. */
  return { items: { ...s.items, ...Object.fromEntries(SUPPLEMENTS.map((x) => [x.id, { ...s.items[x.id], included: on }])) } };
}

/** Time and label of one moment under these meal times, from the scheduling rules themselves. */
export function momentMeta(a: Answers, id: MomentId): { time: string; label: string; short: string } {
  const m = buildDay([{ id: "_", amount: 1, perDay: 1, food: "any", prefer: id }], a, { _: id })[0];
  return { time: m.time, label: m.label, short: m.label.split("，")[0] };
}
