// The intake log: what was recorded for each supplement, each moment, each day.
// Pure functions. An item with no record is "unrecorded", never "missed".
import type { MomentId } from "./supplements.ts";

export type IntakeMark = "taken" | "skipped" | "unsure";
export type IntakeRecord = {
  mark: IntakeMark;
  /** When the person recorded it, ISO time. For "taken" this is the actual intake time unless they correct it. */
  at: string;
  /** Set when the record was added or changed after that day. */
  edited?: boolean;
};

/** date (YYYY-MM-DD) → "moment:supplementId" → record */
export type IntakeLog = Record<string, Record<string, IntakeRecord>>;

export type Slot = { momentId: MomentId; id: string; time: string };
export type ItemStatus = "taken" | "skipped" | "unsure" | "upcoming" | "due" | "overdue" | "unrecorded";
export type DayStatus = "none" | "complete" | "partial" | "skipped" | "unrecorded";

export const slotKey = (momentId: string, id: string) => `${momentId}:${id}`;
/** The supplement id of a slot key: everything after the moment. */
export const slotId = (key: string) => key.slice(key.indexOf(":") + 1);

export function dateKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return dateKey(new Date(y, m - 1, d + days));
}

export function record(log: IntakeLog, date: string, slot: string, mark: IntakeMark, at: string, today: string = date): IntakeLog {
  const rec: IntakeRecord = { mark, at, ...(date !== today ? { edited: true } : {}) };
  return { ...log, [date]: { ...log[date], [slot]: rec } };
}

/** Undo an accidental entry. */
export function clear(log: IntakeLog, date: string, slot: string): IntakeLog {
  const rest = { ...log[date] };
  delete rest[slot];
  const next = { ...log };
  if (Object.keys(rest).length === 0) delete next[date];
  else next[date] = rest;
  return next;
}

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** How long after its time an item still counts as "due" before it reads as "overdue". */
export const DUE_WINDOW_MINUTES = 60;

/**
 * The state of one item. Only today can be upcoming, due or overdue.
 * A past day with no record is "unrecorded": the app does not know, and does not assume.
 */
export function itemStatus(log: IntakeLog, date: string, slot: Slot, today: string, nowHHMM: string): ItemStatus {
  const rec = log[date]?.[slotKey(slot.momentId, slot.id)];
  if (rec) return rec.mark;
  if (date > today) return "upcoming";
  if (date < today) return "unrecorded";
  const diff = minutes(nowHHMM) - minutes(slot.time);
  if (diff < 0) return "upcoming";
  return diff <= DUE_WINDOW_MINUTES ? "due" : "overdue";
}

/** One state for a whole day, for the seven-day strip and the calendar. */
export function dayStatus(log: IntakeLog, date: string, slots: Slot[]): DayStatus {
  if (slots.length === 0) return "none";
  const marks = slots.map((s) => log[date]?.[slotKey(s.momentId, s.id)]?.mark);
  const taken = marks.filter((m) => m === "taken").length;
  if (taken === slots.length) return "complete";
  if (taken > 0) return "partial";
  if (marks.some((m) => m === "skipped")) return "skipped";
  return "unrecorded";
}

export function lastDays(today: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => shiftDate(today, i - (n - 1)));
}

/** Every record of one supplement, newest first. Survives archiving, because it only reads the log. */
export function historyOf(log: IntakeLog, id: string): { date: string; momentId: string; record: IntakeRecord }[] {
  return Object.entries(log)
    .flatMap(([date, day]) =>
      Object.entries(day)
        .filter(([key]) => slotId(key) === id)
        .map(([key, rec]) => ({ date, momentId: key.split(":")[0], record: rec })),
    )
    .sort((a, b) => (a.date === b.date ? b.record.at.localeCompare(a.record.at) : b.date.localeCompare(a.date)));
}

/** The first item today that still wants attention, for the header. */
export function nextSlot(log: IntakeLog, today: string, slots: Slot[]): Slot | null {
  return [...slots].sort((a, b) => minutes(a.time) - minutes(b.time)).find((s) => !log[today]?.[slotKey(s.momentId, s.id)]) ?? null;
}
