// Every reminder of the coming days, with its words, as the installed web app keeps them on the phone. Pure.
// The same rules as ios-app/ios/App/App/Phone/Rules.swift. Only `at` ever leaves the phone (see docs/WEB-PUSH.md):
// the push says "it is this time", and the phone looks up here what that means, so an old push can never say something outdated.
import { notificationText, ringsAt, type PhonePlanData } from "../native/plan.ts";
import { STRINGS } from "../lib/reminders.ts";

export type RingKind = "due" | "snooze" | "followup" | "notice" | "end";
export type Ring = { /** Minutes since 1970: the instant it is meant for, by this phone's clock. */ at: number; day: string; time: string; moment: string; kind: RingKind; title: string; body: string };

const NOTICE = "有一条计划提醒，点开看看。";
const END = "有些日子没打开了。点开看看，提醒才会接着来。";

/** The instant of a wall-clock time here. A phone that changed its time zone gives another one, so the list is made again. */
export function minuteOf(day: string, time: string): number {
  const [y, m, d] = day.split("-").map(Number), [h, min] = time.split(":").map(Number);
  return Math.floor(new Date(y, m - 1, d, h, min).getTime() / 60000);
}

/** A day with 睡前 alone in it: the last word comes at noon, not at night. */
const earliest = (t: string, quietAfter: string) => (t < quietAfter ? t : "12:00");

const nextDay = (day: string): string => {
  const [y, m, d] = day.split("-").map(Number), t = new Date(y, m - 1, d + 1);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};

/** Everything that may still be shown at `from` or later. A group with nothing left to record is not in it. */
export function ringsFor(plan: PhonePlanData, from: number): Ring[] {
  if (!plan.on) return [];
  const out: Ring[] = [];
  const add = (r: Omit<Ring, "at">, g: { until?: string } = {}) => { if (ringsAt(g, r.time, plan.quietAfter)) out.push({ at: minuteOf(r.day, r.time), ...r }); };
  for (const g of plan.groups) {
    if (g.quiet || g.items.every((x) => x.recorded)) continue;
    const text = notificationText(plan.lock, g);
    const base = { day: g.day, moment: g.moment, ...text };
    add({ ...base, time: g.time, kind: "due" }, g);
    if (g.snooze) add({ ...base, time: g.snooze.until, kind: "snooze" }, g);
    if (g.followUp) add({ ...base, time: g.followUp, kind: "followup" }, g);
  }
  for (const n of plan.notices) add({ day: n.day, time: n.time, moment: n.id, kind: "notice", title: STRINGS.appName, body: NOTICE });
  out.sort((a, b) => a.at - b.at);
  const last = out.at(-1);
  /* The list ends before the plan does: said once, on the day after. */
  if (plan.more && last) add({ day: nextDay(last.day), time: earliest(out.find((r) => r.day === last.day)!.time, plan.quietAfter), moment: "all", kind: "end", title: STRINGS.appName, body: END });
  return out.filter((r) => r.at >= from);
}

/** What the server is told: the times, each once, and nothing about them. */
export const timesOf = (rings: Ring[], now: number): number[] => [...new Set(rings.map((r) => r.at))].filter((t) => t > now).sort((a, b) => a - b);
