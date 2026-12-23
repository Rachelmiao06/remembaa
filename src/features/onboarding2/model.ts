// What this flow adds on top of the shared state, without a second store.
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

/** Bottles from the reference list that are in this person's list. */
export const inList = (s: State): Supplement[] => SUPPLEMENTS.filter((x) => s.items[x.id].included);

/** Bottles in the list whose identity question is still open. */
export const pending = (s: State): Supplement[] => inList(s).filter((x) => !s.items[x.id].sure);

/** True when something in the list already goes by this name. */
export const isListed = (s: State, name: string) => s.extras.includes(name) || inList(s).some((x) => s.items[x.id].name === name);

/**
 * The state nobody touched yet holds all five demo bottles. A list picked by hand never looks like it:
 * picking a bottle also answers whether it is the right one.
 */
const untouched = (s: State) => s.photo === "none" && inList(s).length === SUPPLEMENTS.length && pending(s).length > 0;

/** True when the person makes their own list, by search, by kind or by name. */
export const isManual = (s: State) => s.photo === "none" && !untouched(s);

function setSamples(s: State, on: (id: string) => boolean): Partial<State> {
  /* Only the five bottles. Typed supplements stay as the person left them. */
  return { items: { ...s.items, ...Object.fromEntries(SUPPLEMENTS.map((x) => [x.id, { ...s.items[x.id], included: on(x.id) }])) } };
}

/** Bottles picked by hand, kept for this visit while the person looks at the demo set, so the way back loses nothing. */
let picked: string[] = [];

/** Into the demo set. Coming back to it keeps what was ticked off. */
export function openSamples(s: State): Partial<State> {
  if (s.photo !== "none" && inList(s).length > 0) return { photo: "sample" };
  picked = isManual(s) ? inList(s).map((x) => x.id) : [];
  return { photo: "sample", ...setSamples(s, () => true) };
}

/** Into the person's own list: the demo bottles leave, everything they added stays. */
export function openManual(s: State): Partial<State> {
  return isManual(s) ? {} : { photo: "none", ...setSamples(s, (id) => picked.includes(id)) };
}

/** Time and label of one moment under these meal times, from the scheduling rules themselves. */
export function momentMeta(a: Answers, id: MomentId): { time: string; label: string; short: string } {
  const m = buildDay([{ id: "_", amount: 1, perDay: 1, food: "any", prefer: id }], a, { _: id })[0];
  return { time: m.time, label: m.label, short: m.label.split("，")[0] };
}
