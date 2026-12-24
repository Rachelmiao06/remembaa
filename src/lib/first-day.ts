// The first proposal of a day, before the person has moved anything. Pure.
// One rule for every supplement (ruleFor in timing.ts): its label, then its ingredients, then what most labels say. What nothing is known
// about gets no time until the person gives one. A proposal places a supplement in the day. It says nothing about how much, nor on which days.
import { answers, customIds, included, itemOf, placementOf, routineItems, UNKNOWN, versionsOf } from "./day.ts";
import { contentsOf, nameOf, seenOf } from "./kind-guide.ts";
import { findFor, fromLabelOf, type DirectionsIndex } from "./label-directions.ts";
import { labelOf } from "./label.ts";
import { planPatch, schedulePatch } from "./planning-view.ts";
import type { Profile } from "./profile.ts";
import { buildDay, type Item, type Moment } from "./schedule.ts";
import { SUPPLEMENTS, type MomentId, type Supplement } from "./supplements.ts";
import type { ItemState, State } from "./store.ts";
import { aimOf, APART, PURPOSES, purposesFor, ruleFor, type Aim, type Purpose, type Rule, type Said } from "./timing.ts";

/** Two times a day are only noted: one supplement the person added stands in one moment. */
export const TWICE = "同名商品页面写分两次吃，这里先记一次，以瓶身为准。";

/** The reference product a bottle seems to be, while its name still says so. */
const likeOf = (s: State, id: string): Supplement | undefined => { const like = seenOf(s.items[id])?.like; return SUPPLEMENTS.find((x) => x.id === like); };
const twice = (s: State, id: string) => (SUPPLEMENTS.find((x) => x.id === id) ?? likeOf(s, id))?.perDay === 2;

/** What it is known to hold, with the names the tables use. */
const insideOf = (s: State, id: string) => contentsOf(s.items[id]).codes.map((code) => ({ code, name: nameOf(code) }));
/** The ingredient whose purposes have times, if it holds one. */
const askingOf = (s: State, id: string): string | null => insideOf(s, id).find((x) => purposesFor(x.name).length > 0)?.name ?? null;

/** The labels that may be read: the file, once it is here. Without it nothing is guessed, and what the person checked still counts. */
export type Labels = DirectionsIndex | null;

/** What is said about its time: the bottle they checked, else the label that may be theirs, else the page of a product with the same name. */
function saidOf(s: State, id: string, x: Labels): Said | null {
  const it = s.items[id];
  if (it.verified) {
    const when = fromLabelOf(it)?.when ?? (it.food === "any" ? null : it.food);
    if (when) return { when, by: "bottle" };
  }
  const found = x ? findFor(x, id, it) : null;
  if (found?.is === "found" && found.advice.when && !found.like) return { when: found.advice.when, by: "label" };
  const like = likeOf(s, id);
  return like ? { when: like.food, by: "listing" } : null;
}

/** A label that names a mixture only in part: what most labels of one ingredient say is then not about this one. */
const wholeOf = (s: State, id: string) => !(labelOf(s.items[id]) && contentsOf(s.items[id]).more);
export const ruleOf = (s: State, id: string, x: Labels = null): Rule => ruleFor(insideOf(s, id), saidOf(s, id, x), wholeOf(s, id));

/** The time a rule or a purpose names. null: a meal, or nothing. */
export function aimFor(s: State, id: string, x: Labels = null, purpose = s.items[id].purpose): Aim | null {
  if (twice(s, id)) return null;
  const rule = ruleOf(s, id, x), said = saidOf(s, id, x);
  if (rule.when === "bed") return { moment: "bedtime", basis: rule.basis, reason: rule.reason };
  const wish = aimOf({ kind: askingOf(s, id), purpose, when: said?.by === "listing" ? null : said?.when, food: said?.by === "listing" && said.when === "with" ? "with" : undefined, medicines: s.meds === "yes" || s.meds === "unsure" });
  if (wish) return wish;
  return rule.when === "empty" ? { moment: "afternoon", basis: rule.basis, reason: rule.reason } : null;
}

/** Two that take away from each other, both in the list and neither placed by hand: a meal for each. Not where a label asks for something else. */
function apartIn(s: State, own: string[], x: Labels): Record<string, Aim> {
  if (s.skipsBreakfast) return {};
  const free = own.filter((id) => (!s.items[id].moment || s.items[id].proposed) && !["empty", "bed"].includes(ruleOf(s, id, x).when));
  const holds = (id: string, kind: string) => insideOf(s, id).some((i) => i.name === kind);
  const [a, b] = APART.kinds.map((k, i) => free.filter((id) => holds(id, k) && !holds(id, APART.kinds[1 - i])));
  if (!a.length || !b.length) return {};
  const put = (ids: string[], moment: MomentId, other: string) => ids.map((id) => [id, { moment, basis: "evidence" as const, reason: APART.reason(other) }]);
  return Object.fromEntries([...put(a, "morning", APART.kinds[1]), ...put(b, "evening", APART.kinds[0])]);
}

/** What it may be taken for. Anybody may say it about anything; whether a time follows is another matter (`timedBy`). */
export function choicesFor(s: State, id: string) {
  if (!s.items[id]) return [];
  const kind = askingOf(s, id);
  return kind ? purposesFor(kind) : PURPOSES;
}
/** Whether the answer can change its time. */
export const timedBy = (s: State, id: string): boolean => !twice(s, id) && askingOf(s, id) !== null;

/**
 * The answer. In the setup its time follows at once, unless the person had moved it by hand. Later nothing moves:
 * the time is offered (`timeOffer`), because the day that is there was confirmed.
 */
export function purposePatch(s: State, id: string, purpose: Purpose): Partial<State> {
  const it = s.items[id];
  const next: ItemState = { ...it, purpose };
  if (s.onboarded) { if (timedBy(s, id)) next.timeOffer = true; }
  else if (!it.custom) { const aim = aimFor(s, id, null, purpose); if (aim) next.aim = aim; else delete next.aim; }
  else if (it.proposed) { next.moment = null; delete next.proposed; }
  return { items: { ...s.items, [id]: next } };
}

/** The app had put it there only to save a reminder, and nobody was asked. */
const byConvenience = (it: ItemState) => !!it.proposed && /少记一次|先和其他补剂/.test(it.proposed);

/** The time that answer speaks for, while it differs from where the supplement stands. */
export function offerFor(s: State, id: string): Aim | null {
  const it = s.items[id];
  if (!s.onboarded || !it || it.timeOffer === false) return null;
  const aim = aimFor(s, id);
  /* Without an answer: what the confirmed bottle says, or a time the app itself had proposed before it knew better. */
  if (!it.timeOffer && !(aim?.basis === "required" || (byConvenience(it) && !timedBy(s, id)))) return null;
  const { current, options } = placementOf(s, id);
  return aim && !current.includes(aim.moment) && options.includes(aim.moment) ? aim : null;
}

/** On Today, one at a time: a time that can be offered, or what an earlier version placed for convenience although its purpose has a time. A time the person chose is not questioned. */
export function toAsk(s: State): string | null {
  if (!s.onboarded || s.demo) return null;
  const ids = routineItems(s).filter((x) => x.lifecycle === "active").map((x) => x.id);
  return ids.find((id) => offerFor(s, id)) ?? ids.find((id) => !s.items[id].purpose && byConvenience(s.items[id]) && timedBy(s, id)) ?? null;
}

/** What nothing settles a time for, with what can be said about it. It is never put anywhere: no time, no reminder, until the person chooses. */
export function toPlace(s: State, x: Labels = null): { id: string; reason: string }[] {
  const apart = apartIn(s, customIds(s), x);
  return customIds(s).filter((id) => !s.items[id].moment && !apart[id] && !twice(s, id) && !aimFor(s, id, x)).flatMap((id) => {
    const rule = ruleOf(s, id, x);
    return rule.when === "choose" ? [{ id, reason: rule.reason }] : [];
  });
}

/** The day as it would be, without what is still to be placed. What stands somewhere already, by the person's hand or by an earlier proposal, stays there. */
export function proposeDay(s: State, x: Labels = null): Moment[] {
  const open = new Set(toPlace(s, x).map((o) => o.id));
  const own = customIds(s).filter((id) => !open.has(id));
  const placed = Object.fromEntries(own.filter((id) => s.items[id].moment).map((id) => [id, s.items[id].moment as MomentId]));
  const apart = apartIn(s, own, x);
  const aims = Object.fromEntries(own.map((id) => [id, apart[id] ?? aimFor(s, id, x)]));
  const items: Item[] = [
    ...included(s).map((p) => itemOf(s, p)),
    ...own.map((id): Item => ({ id, amount: 0, perDay: 1, food: ruleOf(s, id, x).when === "with" ? "with" : "any", prefer: "morning", aim: aims[id] })),
  ];
  const say = (id: string, at: MomentId) => {
    const it = s.items[id];
    if (it.moment === at) return it.proposed ?? UNKNOWN.reason;
    if (aims[id]?.moment === at) return aims[id]!.reason;
    return twice(s, id) ? TWICE : ruleOf(s, id, x).reason;
  };
  return buildDay(items, answers(s), { ...s.overrides, ...placed }).map((m) => ({ ...m, entries: m.entries.map((e) => (own.includes(e.id) ? { ...e, amount: 0, reason: say(e.id, m.id) } : e)) }));
}

/** The proposal as it stands, kept with the items: moving one afterwards does not carry the others along. What the person moved stays theirs. */
export function acceptDay(s: State, x: Labels = null): Partial<State> {
  const items = { ...s.items };
  for (const m of proposeDay(s, x)) for (const e of m.entries) {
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
