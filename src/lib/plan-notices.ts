// The dated side of the plans: notices about a pause, a question to ask and a last day, the question before
// going on after a pause by hand, and every notification of the coming days for a phone to schedule.
// Pure functions. A notice states what the person wrote and when. It never says to take, stop or go on with anything,
// and nothing about menstruation is read here.
import { dayOf, isKnown, needsSchedule, notPlannedOn, reminderStateOf, routineItems, slotsOn, versionsOf } from "./day.ts";
import { addDays, entryOn, isDate, lastDay, nextActive, turnsOf, type DayState } from "./plan-schedule.ts";
import { DEFAULT_DAY_START, STRINGS, nextReminders, type Now } from "./reminders.ts";
import type { State } from "./store.ts";
import { byId, type MomentId } from "./supplements.ts";

export type NoticeKind = "pauseStarts" | "review" | "planEnds";
export type PlanNotice = { /** Stable, so that it is shown once. */ id: string; kind: NoticeKind; supplementId: string; /** The day it is shown. */ day: string; title: string; body: string };

const TEXT: Record<NoticeKind, (name: string) => { title: string; body: string }> = {
  pauseStarts: (n) => ({ title: "计划暂停即将开始", body: `按你确认的计划，${n}明天起暂停。` }),
  review: (n) => ({ title: "咨询日期", body: `今天是你记录的${n}咨询日期，可向医生或药师询问。` }),
  planEnds: (n) => ({ title: "计划最后一天", body: `今天是${n}计划的最后一天。后续安排可咨询医生或药师。` }),
};

/** Every notice that falls on `day`. Only for what is in use: a supplement paused or put away has nothing coming up. */
export function noticesOn(s: State, day: string): PlanNotice[] {
  return routineItems(s).filter((x) => x.lifecycle === "active").flatMap((x) => {
    const entry = entryOn(versionsOf(s, x.id), day);
    const kinds: NoticeKind[] = [];
    if (entry && turnsOf(entry.rule, addDays(day, 1), 1).some((t) => t.what === "pause")) kinds.push("pauseStarts");
    if (s.profile.plans[x.id]?.reviewOn?.date === day) kinds.push("review");
    if (entry && turnsOf(entry.rule, day, 1).some((t) => t.what === "end")) kinds.push("planEnds");
    return kinds.map((kind) => ({ id: `${kind}:${x.id}:${day}`, kind, supplementId: x.id, day, ...TEXT[kind](x.name) }));
  });
}

/** The ones to show on Today: those of the day that were not put away. */
export const openNotices = (s: State, day: string): PlanNotice[] => noticesOn(s, day).filter((n) => !(s.profile.seenNotices ?? []).includes(n.id));

// ---------------------------------------------------------------------------
// Going on after a pause
// ---------------------------------------------------------------------------

/** Paused by hand, with a day on which the person wants to be asked. Nothing resumes by itself, however long ago that day was. */
export function resumeQuestions(s: State, today: string): { id: string; name: string; since: string; askOn: string }[] {
  return routineItems(s).filter((x) => x.lifecycle === "paused").flatMap((x) => {
    const p = s.profile.pauses?.[x.id]?.at(-1);
    return p && !p.to && p.askOn && isDate(p.askOn) && p.askOn <= today ? [{ id: x.id, name: x.name, since: p.from, askOn: p.askOn }] : [];
  });
}

/** For `updateProfile`: the day to be asked about a pause that is on now. "" takes the day away. */
export function askOnPatch(s: State, id: string, askOn: string) {
  const list = s.profile.pauses?.[id] ?? [];
  const last = list.at(-1);
  if (!last || last.to) return {};
  const next = { from: last.from, ...(askOn ? { askOn } : {}) };
  return { pauses: { ...s.profile.pauses, [id]: [...list.slice(0, -1), next] } };
}

// ---------------------------------------------------------------------------
// For a phone that schedules by date
// ---------------------------------------------------------------------------

export const WINDOW_DAYS = 14;
/** iOS keeps about 64 waiting notifications for one app. */
export const MAX_PENDING = 56;

export type DatedReminder = { id: string; day: string; time: string; moment: MomentId; label: string; items: { id: string; name: string; /** Only an amount checked against the bottle. */ amount: string | null; sure: boolean; verified: boolean }[] };
export type DatedNotice = { id: string; day: string; time: string; kind: NoticeKind };
/** `lock`: what may stand on a locked screen while names are switched off. */
export type PhonePlan = { made: Now; until: string; reminders: DatedReminder[]; notices: DatedNotice[]; lock: { title: string; body: string } };

/**
 * All that should be waiting on the phone from `now` on, one entry per moment and day, only with what is planned that day.
 * It replaces whatever waited before: after any change the old list is cancelled whole, so nothing of an earlier plan stays.
 */
export function phonePlan(s: State, now: Now, days = WINDOW_DAYS, max = MAX_PENDING): PhonePlan {
  const reminders: DatedReminder[] = [];
  const notices: DatedNotice[] = [];
  const on = s.profile.remindersOn && s.onboarded;
  for (let i = 0; on && i < days; i++) {
    const day = addDays(now.date, i);
    const at: Now = { date: day, time: i === 0 ? now.time : "00:00" };
    const st = reminderStateOf(s, day);
    for (const r of nextReminders(st, at)) {
      const m = st.moments.find((x) => x.id === r.momentId);
      if (!m || (i === 0 && r.at <= now.time)) continue;
      reminders.push({ id: r.id, day, time: r.at, moment: m.id, label: m.label, items: r.items.map((id) => ({ id, name: s.items[id].name, amount: !s.items[id].verified ? null : isKnown(id) ? `${s.items[id].amount} ${byId(id).unit}` : s.items[id].amountText?.trim() || null, sure: s.items[id].sure, verified: s.items[id].verified })) });
    }
    const time = dayOf(s)[0]?.time ?? DEFAULT_DAY_START;
    if (i > 0 || time > now.time) notices.push(...noticesOn(s, day).map(({ id, kind }) => ({ id, day, time, kind })));
  }
  const kept = [...reminders, ...notices].sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`)).slice(0, max);
  return {
    made: now, until: addDays(now.date, days - 1),
    reminders: kept.filter((x): x is DatedReminder => "moment" in x), notices: kept.filter((x): x is DatedNotice => "kind" in x),
    lock: { title: STRINGS.appName, body: STRINGS.privacyBody },
  };
}

// ---------------------------------------------------------------------------
// For a calendar file, which repeats every day
// ---------------------------------------------------------------------------

/** Moments that a daily alarm would get wrong: on some coming day nothing in them is planned. */
export function unevenMoments(s: State, today: string): MomentId[] {
  const everyDay = (id: string) => {
    const now = entryOn(versionsOf(s, id), today);
    return now ? now.rule.kind === "daily" : !needsSchedule(s, id);
  };
  const active = new Set(routineItems(s).filter((x) => x.lifecycle === "active").map((x) => x.id));
  return dayOf(s).filter((m) => { const ids = m.entries.map((e) => e.id).filter((id) => active.has(id)); return ids.length > 0 && !ids.some(everyDay); }).map((m) => m.id);
}

/** True when one in this moment is not planned every day: its name may not stand in a daily alarm. */
export function unevenItems(s: State, today: string): string[] {
  return routineItems(s).filter((x) => { const k = entryOn(versionsOf(s, x.id), today)?.rule.kind; return needsSchedule(s, x.id) || (k !== undefined && k !== "daily"); }).map((x) => x.id);
}

// ---------------------------------------------------------------------------
// Everything ahead, for the plan overview
// ---------------------------------------------------------------------------

export type Ahead = { date: string; supplementId: string; name: string; what: "start" | "pause" | "resume" | "end" | "review" | "ask" };

/** What comes in the next `days` days, soonest first. */
export function aheadOf(s: State, today: string, days = 90): Ahead[] {
  const until = addDays(today, days);
  return routineItems(s).filter((x) => x.lifecycle !== "archived").flatMap((x): Ahead[] => {
    const about = { supplementId: x.id, name: x.name };
    const out: Ahead[] = [];
    const entry = entryOn(versionsOf(s, x.id), today);
    if (x.lifecycle === "active" && entry) out.push(...turnsOf(entry.rule, today, days).map((t) => ({ ...about, ...t })));
    const review = s.profile.plans[x.id]?.reviewOn?.date;
    if (review && review >= today && review <= until) out.push({ ...about, date: review, what: "review" });
    const p = s.profile.pauses?.[x.id]?.at(-1);
    if (x.lifecycle === "paused" && p && !p.to && p.askOn && p.askOn >= today && p.askOn <= until) out.push({ ...about, date: p.askOn, what: "ask" });
    return out;
  }).sort((a, b) => a.date.localeCompare(b.date));
}

/** The next planned day of a supplement, or null. */
export const nextDayOf = (s: State, id: string, from: string): string | null => {
  const entry = entryOn(versionsOf(s, id), from);
  return entry ? nextActive(entry.rule, from) : from;
};


// ---------------------------------------------------------------------------
// One month of every plan, for the picture
// ---------------------------------------------------------------------------

export type MonthDay = DayState | "held" | null;
export type MonthRow = { id: string; name: string; days: MonthDay[]; end: string | null; review: string | null };

/** What a day was or is for each supplement. null: it was not in the routine then. `held`: paused by hand. */
export function monthRows(s: State, dates: string[]): MonthRow[] {
  const days = dates.map((d) => ({
    d,
    on: new Set(slotsOn(s, d).map((x) => x.id)),
    rest: new Map(notPlannedOn(s, d).map((x) => [x.id, x.state] as const)),
  }));
  return routineItems(s).map((x) => {
    const held = (d: string) => (s.profile.pauses?.[x.id] ?? []).some((p) => p.from <= d && (!p.to || d < p.to));
    const review = s.profile.plans[x.id]?.reviewOn?.date ?? null;
    const ends = versionsOf(s, x.id).map((e, i, all) => ({ last: lastDay(e.rule), until: all[i + 1]?.from ?? null })).filter((e) => e.last && (!e.until || e.last < e.until)).map((e) => e.last!);
    return {
      id: x.id, name: x.name,
      days: days.map(({ d, on, rest }): MonthDay => (on.has(x.id) ? "active" : held(d) ? "held" : rest.get(x.id) ?? null)),
      end: ends.find((e) => dates.includes(e)) ?? null, review: review && dates.includes(review) ? review : null,
    };
  }).filter((r) => r.review || r.end || r.days.some((d) => d !== null));
}
