// What the iPhone app is given: every moment of the coming days with what is planned in it. Pure; the date is passed in.
// Which days count comes from the schedule rules alone (reminderStateOf in src/lib/day.ts): a pause, another weekday,
// "when needed" and a schedule nobody confirmed are not in it. When it rings and what a press does is decided in ios-app.
import { isKnown, reminderStateOf, routineItems, scheduledOn, slotsOn } from "../lib/day.ts";
import { shiftDate, slotKey } from "../lib/intake.ts";
import { quietFor, realOf, wall } from "../lib/night.ts";
import { noticesOn } from "../lib/plan-notices.ts";
import { FOLLOWUP_AFTER_MINUTES, MAX_LATER_SNOOZES, MAX_NUDGES_PER_MOMENT, STRINGS } from "../lib/reminders.ts";
import type { State } from "../lib/store.ts";
import { byId, type MomentId } from "../lib/supplements.ts";

export type Lock = "nothing" | "names" | "amounts";
/** `confirmed`: it is known which bottle this is, so it can be recorded in one press. The amount is a matter of its own: null until the person confirmed it. */
export type PhoneItem = { id: string; name: string; amount: string | null; confirmed: boolean; recorded: boolean; sig: string };
export type PhoneGroup = {
  day: string; moment: MomentId; time: string; title: string; items: PhoneItem[];
  snooze: { until: string } | null; snoozesUsed: number; followUp: string | null; quiet: boolean;
  /** 睡前 only: it rings until this time, whatever the quiet hour is. Times after midnight count on, "24:15", and stay this day's. */
  until?: string;
};
export type PhonePlanData = { on: boolean; lock: Lock; quietAfter: string; groups: PhoneGroup[]; notices: { id: string; day: string; time: string }[]; /** Something is planned after the last of these days too. */ more: boolean };

/** Longer than iOS can keep waiting: an answer from the lock screen plans further ahead without the app being opened. */
export const DAYS = 30;

/** How far past those days to look for more: longer than the longest pause in a cycle. */
const LOOK_AHEAD = 120;

/** What a locked screen may say, in the order the choices are shown. */
export const LOCKS: readonly Lock[] = ["amounts", "names", "nothing"];
/** What the person chose, or null while nobody was asked. Hiding the names, also when set in a browser, always wins. */
export const lockOf = (p: State["profile"]): Lock | null => (LOCKS.includes(p.reminderLock as Lock) ? (p.reminderPrivacy ? "nothing" : p.reminderLock!) : null);
export const withLock = (lock: Lock): Partial<State["profile"]> => ({ reminderLock: lock, reminderPrivacy: lock === "nothing" });
/** On this phone reminders are on only with that choice made, whatever a backup from a browser says. */
export const phoneRemindersOn = (p: State["profile"]) => p.remindersOn && lockOf(p) !== null;

/** The words of a notification, as Rules.swift writes them. An amount nobody checked is never in it. */
export function notificationText(lock: Lock, g: Pick<PhoneGroup, "title" | "items">): { title: string; body: string } {
  if (lock === "nothing") return { title: STRINGS.appName, body: STRINGS.privacyBody };
  const left = g.items.filter((x) => !x.recorded);
  return { title: g.title, body: lock === "amounts" ? left.map((x) => (x.amount ? `${x.name} ${x.amount}` : x.name)).join(" · ") : left.map((x) => x.name).join(STRINGS.joiner) };
}

/** "妈妈，早饭吃好了吗？" No form of address when it is for themselves, or when none was given: it is never guessed. */
export function titleFor(s: State, moment: MomentId): string {
  const typed = s.callName.trim();
  const call = s.who === "other" ? (typed === "妈" ? "妈妈" : typed) : "";
  const ask = moment === "morning" && !s.skipsBreakfast ? "早饭吃好了吗？" : moment === "evening" ? "晚饭吃好了吗？" : moment === "bedtime" ? "准备睡了吗？" : "来看看这会儿的安排吧。";
  return call ? `${call}，${ask}` : ask;
}

const later = (hhmm: string, minutes: number): string | null => {
  const [h, m] = hhmm.split(":").map(Number);
  const t = h * 60 + m + minutes;
  return t < 1440 ? `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}` : null;
};
const latest = (...times: (string | null | undefined)[]) => times.filter((t): t is string => !!t).sort().at(-1)!;

/** The amount in words, and only one that was checked against the bottle. */
function amountOf(s: State, id: string): string | null {
  const it = s.items[id];
  if (!it.verified) return null;
  return isKnown(id) ? `${it.amount} ${byId(id).unit}` : it.amountText?.trim() || null;
}

function itemFor(s: State, id: string, recorded: boolean): PhoneItem {
  const it = s.items[id];
  /* Of a bottle nobody is sure about, no amount either. */
  const amount = it.sure ? amountOf(s, id) : null;
  return { id, name: it.name, amount, confirmed: it.sure, recorded, sig: [id, it.name, it.amount, it.amountText ?? "", amount ?? ""].join("|") };
}

function groupsOn(s: State, day: string, today: string): PhoneGroup[] {
  if (!scheduledOn(s, day)) return [];
  const st = reminderStateOf(s, day);
  const listed = new Set(slotsOn(s, day).map((x) => slotKey(x.momentId, x.id)));
  return st.moments.flatMap((m): PhoneGroup[] => {
    const ids = [...new Set(m.entries.map((e) => e.id))].filter((id) => (st.lifecycle[id] ?? "active") === "active" && (day >= today || listed.has(slotKey(m.id, id))));
    if (ids.length === 0) return [];
    const items = ids.map((id) => itemFor(s, id, !!st.marks[slotKey(m.id, id)]));
    const L = st.ledger.moments[m.id] ?? { delivered: 0 };
    const until = L.laterUntil ?? L.mealUntil ?? null;
    const full = L.delivered >= MAX_NUDGES_PER_MOMENT;
    const onlyMeal = items.filter((x) => !x.recorded).every((x) => st.items[x.id]?.food === "with");
    const bed = m.id === "bedtime";
    return [{
      day, moment: m.id, time: m.time, title: titleFor(s, m.id), items,
      snooze: until && !full ? { until } : null,
      snoozesUsed: full ? MAX_LATER_SNOOZES : (L.laterCount ?? 0) + (L.mealCount ?? 0),
      followUp: bed || full || L.followedUp || (L.laterCount ?? 0) >= MAX_LATER_SNOOZES ? null : later(latest(m.time, L.lastAt, until), FOLLOWUP_AFTER_MINUTES),
      quiet: !!L.quiet || (!!L.mealQuiet && onlyMeal),
      ...(bed ? { until: quietFor(m, s.profile.quietAfter) } : {}),
    }];
  });
}

/** Whether this group may ring at `t`. */
export const ringsAt = (g: Pick<PhoneGroup, "until">, t: string, quietAfter: string) => t < (g.until ?? quietAfter);

/** From yesterday on: until 04:00 a notification of the evening before may still be answered. */
export function planForPhone(s: State, today: string): PhonePlanData {
  const on = s.onboarded && !s.demo && phoneRemindersOn(s.profile);
  const days = on ? Array.from({ length: DAYS + 1 }, (_, i) => shiftDate(today, i - 1)) : [];
  const groups = days.flatMap((d) => groupsOn(s, d, today));
  const notices = days.slice(1).flatMap((d) => {
    const time = groups.find((g) => g.day === d && g.time < s.profile.quietAfter)?.time ?? "09:00";
    return noticesOn(s, d).filter((n) => !(s.profile.seenNotices ?? []).includes(n.id)).map((n) => ({ id: n.id, day: d, time }));
  });
  return { on, lock: lockOf(s.profile) ?? "nothing", quietAfter: s.profile.quietAfter, groups, notices, more: on && goesOn(s, today) };
}

/** Whether anything would still ring after the days that are planned. A course that ends inside them does not go on. */
function goesOn(s: State, today: string): boolean {
  for (let i = DAYS; i < DAYS + LOOK_AHEAD; i++) if (groupsOn(s, shiftDate(today, i), today).some((g) => ringsAt(g, g.time, s.profile.quietAfter))) return true;
  return false;
}

/** The next time the phone will really ring, by the same rule as Rules.swift: never from the quiet hour on. */
export function nextRing(plan: PhonePlanData, now: { date: string; time: string }): { group: PhoneGroup; day: string; time: string } | null {
  const rings = plan.groups.filter((g) => !g.quiet && g.items.some((x) => !x.recorded)).flatMap((group) =>
    [group.time, group.snooze?.until, group.followUp].filter((t): t is string => !!t && ringsAt(group, t, plan.quietAfter)).map((t) => ({ group, ...realOf(group.day, t) })).filter((r) => r.day > now.date || (r.day === now.date && r.time > now.time)));
  return rings.sort((a, b) => (a.day + a.time < b.day + b.time ? -1 : 1))[0] ?? null;
}

/** The times that fall in the quiet hour and therefore never ring, for the page to say so. */
export function silentTimes(s: State, today: string): string[] {
  return [...new Set(planForPhone(asIfOn(s), today).groups.filter((g) => g.day >= today && !ringsAt(g, g.time, s.profile.quietAfter)).map((g) => g.time))].sort();
}

/** The time of 睡前, when it rings after the quiet hour has begun: said, so that it is no surprise. */
export function bedRing(s: State, today: string): string | null {
  const g = planForPhone(asIfOn(s), today).groups.find((x) => x.until && x.day >= today && x.time >= s.profile.quietAfter);
  return g ? wall(g.time) : null;
}

const asIfOn = (s: State): State => ({ ...s, profile: { ...s.profile, remindersOn: true, reminderLock: "nothing" } });

/** What the previews show: the next group to be reminded of, or the person's own list while no days are confirmed. */
export function previewGroup(s: State, today: string, time: string): Pick<PhoneGroup, "title" | "items"> {
  return nextRing(planForPhone(asIfOn(s), today), { date: today, time })?.group
    ?? { title: titleFor(s, "morning"), items: routineItems(s).filter((x) => x.lifecycle === "active").slice(0, 3).map((x) => itemFor(s, x.id, false)) };
}

/** Whether to offer reminders on Today: they are off, nobody declined, and at least one item would be reminded of. */
export function offersReminders(s: State, today: string): boolean {
  if (!s.onboarded || s.demo || phoneRemindersOn(s.profile) || s.phoneOfferOff) return false;
  return planForPhone(asIfOn(s), today).groups.some((g) => g.day >= today && ringsAt(g, g.time, s.profile.quietAfter) && g.items.some((x) => !x.recorded));
}
