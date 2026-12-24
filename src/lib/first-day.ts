// The first proposal of a day, before the person has moved anything. Pure.
// The samples and the bottles whose name was read follow the scheduling rules; what nothing is known about goes where something is taken
// anyway, and says so. A proposal places a supplement in the day. It says nothing about how much, nor on which days.
import { answers, customIds, included, isKnown, itemOf, placementOf, routineItems, UNKNOWN, versionsOf } from "./day.ts";
import { kindOfItem, seenOf } from "./kind-guide.ts";
import { fromLabelOf } from "./label-directions.ts";
import { planPatch, schedulePatch } from "./planning-view.ts";
import type { Profile } from "./profile.ts";
import { buildDay, type Item, type Moment } from "./schedule.ts";
import { SUPPLEMENTS, type MomentId, type Supplement } from "./supplements.ts";
import type { ItemState, State } from "./store.ts";
import { aimOf, APART, purposesFor, TIMING, type Aim, type Purpose } from "./timing.ts";

/** Two times a day are only noted: one supplement the person added stands in one moment. */
export const TWICE = "同名商品页面写分两次吃，这里先记一次，以瓶身为准。";

/** The reference product a bottle seems to be, while its name still says so. */
const likeOf = (s: State, id: string): Supplement | undefined => { const like = seenOf(s.items[id])?.like; return SUPPLEMENTS.find((x) => x.id === like); };

/** The kind it is, for what is known about its time. */
const kindFor = (s: State, id: string): string | null => {
  const like = isKnown(id) ? id : seenOf(s.items[id])?.like;
  return like === "magnesium" ? "镁" : like === "theanine" ? "茶氨酸" : like === "omega" ? "鱼油" : kindOfItem(s.items[id]);
};

/** Where something that counts more than convenience puts it: the confirmed bottle, then what it is taken for. */
export function aimFor(s: State, id: string, purpose = s.items[id].purpose): Aim | null {
  const it = s.items[id], read = SUPPLEMENTS.find((x) => x.id === id) ?? likeOf(s, id);
  if (read?.perDay === 2) return null;
  return aimOf({ kind: kindFor(s, id), purpose, when: it.verified ? fromLabelOf(it)?.when : null, food: read?.food, medicines: s.meds === "yes" || s.meds === "unsure" });
}

/** Iron and calcium, both in the list and neither placed by hand: a meal for each. */
function apartIn(s: State, own: string[]): Record<string, Aim> {
  if (s.skipsBreakfast) return {};
  const [a, b] = APART.kinds.map((k) => own.filter((id) => kindFor(s, id) === k && (!s.items[id].moment || s.items[id].proposed)));
  if (!a.length || !b.length) return {};
  const put = (ids: string[], moment: MomentId, other: string) => ids.map((id) => [id, { moment, basis: "evidence" as const, reason: APART.reason(other) }]);
  return Object.fromEntries([...put(a, "morning", APART.kinds[1]), ...put(b, "evening", APART.kinds[0])]);
}

/** What it is taken for is asked only where the answer can change its time. */
export const choicesFor = (s: State, id: string) => (!s.items[id] || (SUPPLEMENTS.find((x) => x.id === id) ?? likeOf(s, id))?.perDay === 2 ? [] : purposesFor(kindFor(s, id)));

/**
 * The answer. In the setup its time follows at once, unless the person had moved it by hand. Later nothing moves:
 * the time is offered (`timeOffer`), because the day that is there was confirmed.
 */
export function purposePatch(s: State, id: string, purpose: Purpose): Partial<State> {
  const it = s.items[id];
  const next: ItemState = { ...it, purpose };
  if (s.onboarded) next.timeOffer = true;
  else if (!it.custom) { const aim = aimFor(s, id, purpose); if (aim) next.aim = aim; else delete next.aim; }
  else if (it.proposed) { next.moment = null; delete next.proposed; }
  return { items: { ...s.items, [id]: next } };
}

/** The time that answer speaks for, while it differs from where the supplement stands. */
export function offerFor(s: State, id: string): Aim | null {
  const it = s.items[id];
  if (!s.onboarded || !it || it.timeOffer === false) return null;
  const aim = aimFor(s, id);
  /* Without an answer: what the confirmed bottle says, or a time the app itself had proposed before it knew better. */
  if (!it.timeOffer && !(aim?.basis === "required" || (it.proposed && choicesFor(s, id).length === 0))) return null;
  const { current, options } = placementOf(s, id);
  return aim && !current.includes(aim.moment) && options.includes(aim.moment) ? aim : null;
}

/** On Today, one at a time: what stands somewhere without anybody having asked what it is for. */
export function toAsk(s: State): string | null {
  if (!s.onboarded || s.demo) return null;
  const ids = routineItems(s).filter((x) => x.lifecycle === "active").map((x) => x.id);
  return ids.find((id) => offerFor(s, id)) ?? ids.find((id) => !s.items[id].purpose && choicesFor(s, id).length > 0) ?? null;
}

/** The day as it would be. What stands somewhere already, by the person's hand or by an earlier proposal, stays there. */
export function proposeDay(s: State): Moment[] {
  const own = customIds(s);
  const placed = Object.fromEntries(own.filter((id) => s.items[id].moment).map((id) => [id, s.items[id].moment as MomentId]));
  const apart = apartIn(s, own);
  const aims = Object.fromEntries(own.map((id) => [id, apart[id] ?? aimFor(s, id)]));
  const items: Item[] = [
    ...included(s).map((x) => itemOf(s, x)),
    ...own.map((id): Item => {
      const like = likeOf(s, id);
      return like ? { id, amount: 0, perDay: 1, food: like.food, prefer: like.prefer, aim: aims[id] } : { id, amount: 0, perDay: 1, food: TIMING[kindFor(s, id) ?? ""]?.food?.rule ?? "any", prefer: "morning", aim: aims[id] };
    }),
  ];
  const say = (id: string, at: MomentId, reason: string) => {
    const it = s.items[id];
    if (it.moment === at) return it.proposed ?? UNKNOWN.reason;
    const like = likeOf(s, id);
    if (aims[id]?.moment === at) return aims[id]!.reason;
    return !like ? TIMING[kindFor(s, id) ?? ""]?.food?.reason ?? UNKNOWN.proposed : like.perDay === 2 ? TWICE : `同名${reason}`;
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
