// The first proposal of a day, before the person has moved anything. Pure.
// The samples and the bottles whose name was read follow the scheduling rules; what nothing is known about goes where something is taken
// anyway, and says so. A proposal places a supplement in the day. It says nothing about how much, nor on which days.
import { answers, customIds, included, itemOf, UNKNOWN, versionsOf } from "./day.ts";
import { seenOf } from "./kind-guide.ts";
import { planPatch, schedulePatch } from "./planning-view.ts";
import type { Profile } from "./profile.ts";
import { buildDay, type Item, type Moment } from "./schedule.ts";
import { SUPPLEMENTS, type MomentId, type Supplement } from "./supplements.ts";
import type { State } from "./store.ts";

/** Two times a day are only noted: one supplement the person added stands in one moment. */
export const TWICE = "同名商品页面写分两次吃，这里先记一次，以瓶身为准。";

/** The reference product a bottle seems to be, while its name still says so. */
const likeOf = (s: State, id: string): Supplement | undefined => { const like = seenOf(s.items[id])?.like; return SUPPLEMENTS.find((x) => x.id === like); };

/** The day as it would be. What stands somewhere already, by the person's hand or by an earlier proposal, stays there. */
export function proposeDay(s: State): Moment[] {
  const own = customIds(s);
  const placed = Object.fromEntries(own.filter((id) => s.items[id].moment).map((id) => [id, s.items[id].moment as MomentId]));
  const items: Item[] = [
    ...included(s).map((x) => itemOf(s, x)),
    ...own.map((id): Item => {
      const like = likeOf(s, id);
      return like ? { id, amount: 0, perDay: 1, food: like.food, prefer: like.prefer } : { id, amount: 0, perDay: 1, food: "any", prefer: "morning" };
    }),
  ];
  const say = (id: string, at: MomentId, reason: string) => {
    const it = s.items[id];
    if (it.moment === at) return it.proposed ?? UNKNOWN.reason;
    const like = likeOf(s, id);
    return !like ? UNKNOWN.proposed : like.perDay === 2 ? TWICE : `同名${reason}`;
  };
  return buildDay(items, answers(s), { ...s.overrides, ...placed }).map((m) => ({ ...m, entries: m.entries.map((e) => (own.includes(e.id) ? { ...e, amount: 0, reason: say(e.id, m.id, e.reason) } : e)) }));
}

/** The proposal as it stands, kept with the items: moving one afterwards does not carry the others along. What the person moved stays theirs. */
export function acceptDay(s: State): Partial<State> {
  const items = { ...s.items };
  for (const m of proposeDay(s)) for (const e of m.entries) {
    const it = items[e.id];
    if (it.custom && (!it.moment || it.proposed)) items[e.id] = { ...it, moment: m.id, proposed: e.reason };
  }
  return { items };
}

/* ---------- Which days ---------- */

export type DaysAnswer = "all" | "some" | "open";

/** The answer that is on record for the whole list, or null while something in it was never asked about. */
export function daysAnswer(s: State, ids: string[]): DaysAnswer | null {
  const kinds = ids.map((id) => versionsOf(s, id).at(-1)?.rule.kind);
  if (ids.length === 0 || kinds.some((k) => !k)) return null;
  return kinds.every((k) => k === "daily") ? "all" : kinds.every((k) => k === "unknown") ? "open" : "some";
}

/** `except`: what is not taken every day, with its weekdays. None picked yet: its days are not known, so nothing reminds of it. */
export function daysPatch(s: State, ids: string[], except: Record<string, number[]>, today: string): Partial<Profile> {
  let next = s;
  for (const id of ids) {
    const days = except[id];
    const rule = !days ? { kind: "daily" as const } : days.length > 0 ? { kind: "weekdays" as const, days: [...days].sort() } : { kind: "unknown" as const };
    next = { ...next, profile: { ...next.profile, ...schedulePatch(next, id, { rule, source: "me" }, today) } };
  }
  return { plans: next.profile.plans };
}

/** Nothing is on record any more: the question is open again. */
export function daysOpen(s: State, ids: string[]): Partial<Profile> {
  let next = s;
  for (const id of ids) next = { ...next, profile: { ...next.profile, ...planPatch(next, id, { schedule: undefined }) } };
  return { plans: next.profile.plans };
}
