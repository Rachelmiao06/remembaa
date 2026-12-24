// What this flow adds on top of the shared state, without a second store.
import { isUntouched } from "@/lib/resume";
import { wall } from "@/lib/night";
import { buildDay, ORDER, type Answers } from "@/lib/schedule";
import { SUPPLEMENTS, type MomentId, type Supplement } from "@/lib/supplements";
import type { State } from "@/lib/store";

export const MOMENTS: MomentId[] = ORDER;

export function removeExtra(s: State, name: string): Partial<State> {
  return { extras: s.extras.filter((n) => n !== name) };
}

/** Bottles from the reference list that are in this person's list. */
export const inList = (s: State): Supplement[] => SUPPLEMENTS.filter((x) => s.items[x.id].included);

/** Bottles in the list whose identity question is still open. */
export const pending = (s: State): Supplement[] => inList(s).filter((x) => !s.items[x.id].sure);

/** True when something in the list already goes by this name. */
export const isListed = (s: State, name: string) => s.extras.includes(name) || inList(s).some((x) => s.items[x.id].name === name);

/** True when the person makes their own list, by search, by kind or by name. */
export const isManual = (s: State) => s.photo === "none" && !isUntouched(s);

/** Into the person's own list: the sample bottles leave, everything they added stays. */
export function openManual(s: State): Partial<State> {
  if (isManual(s)) return {};
  return { photo: "none", items: { ...s.items, ...Object.fromEntries(SUPPLEMENTS.map((x) => [x.id, { ...s.items[x.id], included: false }])) } };
}

/** Time and label of one moment under these meal times, from the scheduling rules themselves. */
export function momentMeta(a: Answers, id: MomentId): { time: string; label: string; short: string } {
  const m = buildDay([{ id: "_", amount: 1, perDay: 1, food: "any", prefer: id }], a, { _: id })[0];
  return { time: wall(m.time), label: m.label, short: m.label.split("，")[0] };
}
