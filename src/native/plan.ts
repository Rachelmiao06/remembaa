// What the iPhone app is given: every moment of the coming days with what is planned in it. Pure; the date is passed in.
// Which days count comes from the schedule rules alone (reminderStateOf in src/lib/day.ts): a pause, another weekday,
// "when needed" and a schedule nobody confirmed are not in it. When it rings and what a press does is decided in ios-app.
import { isKnown, reminderStateOf, scheduledOn, slotsOn } from "../lib/day.ts";
import { shiftDate, slotKey } from "../lib/intake.ts";
import { noticesOn } from "../lib/plan-notices.ts";
import { FOLLOWUP_AFTER_MINUTES, MAX_LATER_SNOOZES, MAX_NUDGES_PER_MOMENT } from "../lib/reminders.ts";
import type { State } from "../lib/store.ts";
import { byId, type MomentId } from "../lib/supplements.ts";

export type Lock = "nothing" | "names" | "amounts";
export type PhoneItem = { id: string; name: string; amount: string | null; confirmed: boolean; recorded: boolean; sig: string };
export type PhoneGroup = {
  day: string; moment: MomentId; time: string; title: string; items: PhoneItem[];
  snooze: { until: string } | null; snoozesUsed: number; followUp: string | null; quiet: boolean;
};
export type PhonePlanData = { on: boolean; lock: Lock; quietAfter: string; groups: PhoneGroup[]; notices: { id: string; day: string; time: string }[] };

/** Longer than iOS can keep waiting: an answer from the lock screen plans further ahead without the app being opened. */
export const DAYS = 30;

/** What a locked screen may say. Checked amounts unless the person turned them off; hiding the names hides everything. */
export const lockOf = (p: State["profile"]): Lock => (p.reminderPrivacy ? "nothing" : p.reminderAmounts === false ? "names" : "amounts");

/** "妈妈，早饭吃好了吗？" No form of address when the person set it up for themselves. */
export function titleFor(s: State, moment: MomentId): string {
  const typed = s.callName.trim();
  const call = s.who === "other" ? (typed === "" || typed === "妈" ? "妈妈" : typed) : "";
  const ask = moment === "morning" && !s.skipsBreakfast ? "早饭吃好了吗？" : moment === "evening" ? "晚饭吃好了吗？" : "来看看这会儿的安排吧。";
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
  const amount = amountOf(s, id);
  return { id, name: it.name, amount, confirmed: it.sure && amount !== null, recorded, sig: [id, it.name, it.amount, it.amountText ?? "", amount ?? ""].join("|") };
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
    return [{
      day, moment: m.id, time: m.time, title: titleFor(s, m.id), items,
      snooze: until && !full ? { until } : null,
      snoozesUsed: full ? MAX_LATER_SNOOZES : (L.laterCount ?? 0) + (L.mealCount ?? 0),
      followUp: full || L.followedUp || (L.laterCount ?? 0) >= MAX_LATER_SNOOZES ? null : later(latest(m.time, L.lastAt, until), FOLLOWUP_AFTER_MINUTES),
      quiet: !!L.quiet || (!!L.mealQuiet && onlyMeal),
    }];
  });
}

/** From yesterday on: until 04:00 a notification of the evening before may still be answered. */
export function planForPhone(s: State, today: string): PhonePlanData {
  const on = s.onboarded && !s.demo && s.profile.remindersOn;
  const days = on ? Array.from({ length: DAYS + 1 }, (_, i) => shiftDate(today, i - 1)) : [];
  const groups = days.flatMap((d) => groupsOn(s, d, today));
  const notices = days.slice(1).flatMap((d) => {
    const time = groups.find((g) => g.day === d)?.time ?? "09:00";
    return noticesOn(s, d).filter((n) => !(s.profile.seenNotices ?? []).includes(n.id)).map((n) => ({ id: n.id, day: d, time }));
  });
  return { on, lock: lockOf(s.profile), quietAfter: s.profile.quietAfter, groups, notices };
}

/** Whether to offer reminders on Today: they are off, nobody declined, and at least one item would be reminded of. */
export function offersReminders(s: State, today: string): boolean {
  if (!s.onboarded || s.demo || s.profile.remindersOn || s.phoneOfferOff) return false;
  return planForPhone({ ...s, profile: { ...s.profile, remindersOn: true } }, today).groups.some((g) => g.day >= today && g.items.some((x) => !x.recorded));
}
