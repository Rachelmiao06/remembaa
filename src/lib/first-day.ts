// The first proposal of a day, before the person has moved anything. Pure.
// One rule for every supplement (ruleFor in timing.ts): its label, then its ingredients. What neither settles
// gets no time until the person gives one. A proposal places a supplement in the day. It says nothing about how much, nor on which days.
import { answers, customIds, included, itemOf, missingOf, momentsOf, perDayOf, placementOf, routineItems, UNKNOWN, versionsOf, withMoments, withTyped } from "./day.ts";
import { contentsOf, nameOf, seenOf } from "./kind-guide.ts";
import { findFor, fromLabelOf, type DirectionsIndex } from "./label-directions.ts";
import { labelOf } from "./label.ts";
import { planPatch, schedulePatch } from "./planning-view.ts";
import type { Profile } from "./profile.ts";
import { buildDay, type Item, type Moment } from "./schedule.ts";
import { SUPPLEMENTS, type MomentId, type Supplement } from "./supplements.ts";
import type { ItemState, State } from "./store.ts";
import { aimOf, APART, PURPOSES, purposesFor, ruleFor, type Aim, type Purpose, type Rule, type Said } from "./timing.ts";

/** Said while nobody compared it with the bottle. Once it is checked, each time of the day gets a moment of its own. */
export const TWICE = "同名商品页面写分两次吃。先排一次，和瓶子核对后再排第二次。";
const saysMore = (n: number) => `标签写每天 ${n} 次，先排一次，和瓶子核对后再排其余的。`;
/** Those words once the bottle was checked: they no longer hold. */
export const settled = (reason: string) => reason.replace(TWICE, "同名商品页面写分两次吃。").replace(/标签写每天 \d+ 次，先排一次，和瓶子核对后再排其余的。/, "").trim();

/** The reference product a bottle seems to be, while its name still says so. */
const likeOf = (s: State, id: string): Supplement | undefined => { const like = seenOf(s.items[id])?.like; return SUPPLEMENTS.find((x) => x.id === like); };
const saysTwice = (s: State, id: string) => !s.items[id].verified && likeOf(s, id)?.perDay === 2;
/** Taken more than once a day, by the checked label or the person's own word. */
const many = (s: State, id: string) => (s.items[id].custom ? perDayOf(s.items[id]) > 1 : SUPPLEMENTS.find((x) => x.id === id)?.perDay === 2);
const twice = (s: State, id: string) => many(s, id) || saysTwice(s, id);
/** Its moments are the person's. A proposal of the app is made anew each time while the setup lasts. */
const byHand = (s: State, id: string) => momentsOf(s.items[id]).length > 0 && !s.items[id].proposed;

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

/** The times a day on a label nobody compared with the bottle, when it is more than one. Said beside the time, never planned. */
function unsaidTimes(s: State, id: string, x: Labels): string {
  const it = s.items[id], f = x && it.custom && !it.verified ? findFor(x, id, it) : null;
  const t = f?.is === "found" && !f.like ? f.advice.choices[0]?.way.times : null;
  return t && t[0] === t[1] && t[0] > 1 && perDayOf(it) === 1 ? saysMore(t[0]) : "";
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

/** Those two, both in the list, when one of them is taken more than once a day: two meals are not enough, so nothing is proposed for either. */
function clashIn(s: State): Set<string> {
  const own = customIds(s), holds = (kind: string) => own.filter((id) => insideOf(s, id).some((i) => i.name === kind));
  const [a, b] = APART.kinds.map(holds);
  const all = [...new Set([...a, ...b])];
  return new Set(all.length > 1 && a.length && b.length && all.some((id) => many(s, id)) ? all : []);
}

/** Two that take away from each other, both in the list and neither placed by hand: a meal for each. Not where a label asks for something else. */
function apartIn(s: State, own: string[], x: Labels): Record<string, Aim> {
  if (s.skipsBreakfast || clashIn(s).size) return {};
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
  return { items: { ...s.items, [id]: !s.onboarded && it.custom && it.proposed ? withMoments(next, []) : next } };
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

/** Where one that is taken twice a day can stand by itself: with breakfast and dinner, when the label asks for food or for nothing. Otherwise the person chooses. */
function pairFor(s: State, id: string, x: Labels): { at: MomentId[]; reason: string } | null {
  if (byHand(s, id) || perDayOf(s.items[id]) !== 2 || clashIn(s).has(id)) return null;
  const { when, reason } = ruleOf(s, id, x);
  if (when !== "any" && (when !== "with" || s.skipsBreakfast)) return null;
  return { at: ["morning", "evening"], reason: `每天 2 次，先排早晚各一次。${reason}` };
}

/** What nothing settles a time for, with what can be said about it. It is never put anywhere: no time, no reminder, until the person chooses. */
export function toPlace(s: State, x: Labels = null): { id: string; reason: string }[] {
  const own = customIds(s), apart = apartIn(s, own, x), clash = clashIn(s);
  return own.flatMap((id) => {
    const rule = ruleOf(s, id, x), apartFrom = clash.has(id) ? [{ id, reason: APART.choose }] : null;
    if (many(s, id)) return (byHand(s, id) ? missingOf(s.items[id]) > 0 : !pairFor(s, id, x)) ? apartFrom ?? [{ id, reason: rule.reason }] : [];
    if (s.items[id].moment) return [];
    if (apartFrom) return apartFrom;
    return !apart[id] && !aimFor(s, id, x) && rule.when === "choose" ? [{ id, reason: rule.reason + unsaidTimes(s, id, x) }] : [];
  });
}

/** The day as it would be, without what is still to be placed. What stands somewhere already, by the person's hand or by an earlier proposal, stays there. */
export function proposeDay(s: State, x: Labels = null): Moment[] {
  const open = new Set(toPlace(s, x).map((o) => o.id));
  const all = customIds(s), own = all.filter((id) => !open.has(id) && !many(s, id));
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
    return saysTwice(s, id) ? TWICE : (aims[id]?.moment === at ? aims[id]!.reason : ruleOf(s, id, x).reason) + unsaidTimes(s, id, x);
  };
  const several = all.filter((id) => many(s, id)).flatMap((id) => {
    const p = byHand(s, id) ? { at: momentsOf(s.items[id]), reason: UNKNOWN.reason } : pairFor(s, id, x);
    return (p?.at ?? []).map((at) => ({ id, at, reason: p!.reason }));
  });
  const day = buildDay(items, answers(s), { ...s.overrides, ...placed }).map((m) => ({ ...m, entries: m.entries.map((e) => (own.includes(e.id) ? { ...e, amount: 0, reason: say(e.id, m.id) } : e)) }));
  return withTyped(day, answers(s), several);
}

/** The proposal as it stands, kept with the items: moving one afterwards does not carry the others along. What the person moved stays theirs. */
export function acceptDay(s: State, x: Labels = null): Partial<State> {
  const items = { ...s.items };
  const at = new Map<string, { moments: MomentId[]; reason: string }>();
  for (const m of proposeDay(s, x)) for (const e of m.entries) at.set(e.id, { moments: [...(at.get(e.id)?.moments ?? []), m.id], reason: e.reason });
  for (const id of customIds(s)) {
    if (byHand(s, id)) continue;
    const p = at.get(id);
    if (p) items[id] = { ...withMoments(items[id], p.moments), proposed: p.reason };
    else if (items[id].proposed) items[id] = withMoments(items[id], []);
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
