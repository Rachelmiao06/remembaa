// Which days a plan covers: every day, chosen weekdays, between two dates, in cycles, only when needed, or not sure yet.
// Pure functions. Dates are YYYY-MM-DD and always passed in.
// Every length and date here was typed and confirmed by the person. Nothing suggests a cycle, a break or an end,
// and nothing about menstruation is read here: it can never change which days a plan covers.

export type ScheduleRule =
  /** `unsure`: every day, and the person said they do not know yet for how long. */
  | { kind: "daily"; unsure?: true }
  /** 0 is Sunday, as in Date.getDay. */
  | { kind: "weekdays"; days: number[] }
  /** Both days included. */
  | { kind: "fixed"; start: string; end: string }
  /** `on` days taken, then `off` days not, `cycles` times. null: until the person changes it. */
  | { kind: "cycle"; start: string; on: number; off: number; cycles: number | null }
  | { kind: "as-needed" }
  /** Which days is not known. Never read as every day: nothing is planned and nothing reminds until the person confirms. */
  | { kind: "unknown" };

/** Where the person has it from. */
export type ScheduleSource = "me" | "clinician" | "label";

/** One version of the plan and the first day it holds. Earlier versions are kept, so a past day is still judged by its own plan. */
export type ScheduleEntry = { from: string; rule: ScheduleRule; source: ScheduleSource };

/** unconfirmed: the person does not know the schedule. active: planned that day. pause: between two cycles. off: another weekday. before / done: outside the plan's dates. */
export type DayState = "active" | "pause" | "off" | "before" | "done" | "as-needed" | "unconfirmed";

export const MAX_DAYS = 365;
export const MAX_CYCLES = 99;

const DAY = 86_400_000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const num = (d: string) => Date.parse(`${d}T00:00:00Z`) / DAY;
export const isDate = (d: string) => ISO.test(d) && !Number.isNaN(num(d)) && new Date(num(d) * DAY).toISOString().slice(0, 10) === d;
export const addDays = (d: string, n: number) => new Date((num(d) + n) * DAY).toISOString().slice(0, 10);
/** Whole days from `a` to `b`. */
export const daysBetween = (a: string, b: string) => num(b) - num(a);

export type RuleProblem = "days" | "start" | "end" | "end-before-start" | "on" | "off" | "cycles";

const whole = (n: number, max: number) => Number.isInteger(n) && n >= 1 && n <= max;

/** What still has to be filled in or corrected before the plan can be shown or saved. */
export function problemsOf(r: ScheduleRule): RuleProblem[] {
  switch (r.kind) {
    case "weekdays": return r.days.length > 0 && r.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6) ? [] : ["days"];
    case "fixed": {
      const out: RuleProblem[] = [...(isDate(r.start) ? [] : ["start" as const]), ...(isDate(r.end) ? [] : ["end" as const])];
      return out.length === 0 && r.end < r.start ? ["end-before-start"] : out;
    }
    case "cycle": return [
      ...(isDate(r.start) ? [] : ["start" as const]), ...(whole(r.on, MAX_DAYS) ? [] : ["on" as const]),
      ...(whole(r.off, MAX_DAYS) ? [] : ["off" as const]), ...(r.cycles === null || whole(r.cycles, MAX_CYCLES) ? [] : ["cycles" as const]),
    ];
    default: return [];
  }
}

/** The last planned day, or null when the plan has none. A last pause leads nowhere, so a plan in cycles ends with its last day of taking. */
export function lastDay(r: ScheduleRule): string | null {
  if (r.kind === "fixed") return r.end;
  if (r.kind === "cycle" && r.cycles !== null) return addDays(r.start, (r.cycles - 1) * (r.on + r.off) + r.on - 1);
  return null;
}

export function dayState(r: ScheduleRule, date: string): DayState {
  switch (r.kind) {
    case "daily": return "active";
    case "unknown": return "unconfirmed";
    case "as-needed": return "as-needed";
    case "weekdays": return r.days.includes(new Date(num(date) * DAY).getUTCDay()) ? "active" : "off";
    default: {
      if (date < r.start) return "before";
      const last = lastDay(r);
      if (last && date > last) return "done";
      return r.kind === "fixed" || daysBetween(r.start, date) % (r.on + r.off) < r.on ? "active" : "pause";
    }
  }
}

/** Where a day stands in its cycle, counted from one. null outside one. */
export function cycleDay(r: ScheduleRule, date: string): { cycle: number; day: number; of: number; part: "active" | "pause" } | null {
  const st = dayState(r, date);
  if (r.kind !== "cycle" || (st !== "active" && st !== "pause")) return null;
  const n = daysBetween(r.start, date);
  const at = n % (r.on + r.off);
  const cycle = Math.floor(n / (r.on + r.off)) + 1;
  return st === "active" ? { cycle, day: at + 1, of: r.on, part: st } : { cycle, day: at - r.on + 1, of: r.off, part: st };
}

export type PlanTurn = {
  /** start / pause / resume: the first day of it. end: the last planned day. */
  what: "start" | "pause" | "resume" | "end";
  date: string;
};

/** The days from `from` on, at most `days` of them, on which a dated plan turns. Chosen weekdays are a rhythm, not turns. */
export function turnsOf(r: ScheduleRule, from: string, days: number): PlanTurn[] {
  if (r.kind !== "fixed" && r.kind !== "cycle") return [];
  const last = lastDay(r);
  const out: PlanTurn[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    const st = dayState(r, date);
    const before = dayState(r, addDays(date, -1));
    if (st === "active" && before === "before") out.push({ what: "start", date });
    if (st === "active" && before === "pause") out.push({ what: "resume", date });
    if (st === "pause" && before === "active") out.push({ what: "pause", date });
    if (date === last) out.push({ what: "end", date });
  }
  return out;
}

/** The next day on or after `date` that is planned, or null when none comes. */
export function nextActive(r: ScheduleRule, date: string): string | null {
  for (let i = 0; i <= MAX_DAYS * 2; i++) {
    const d = addDays(date, i);
    const st = dayState(r, d);
    if (st === "active") return d;
    if (st === "done" || st === "as-needed" || st === "unconfirmed") return null;
    if (st === "before" && (r.kind === "fixed" || r.kind === "cycle")) return r.start;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Versions
// ---------------------------------------------------------------------------

/** The version in force on `date`. null: none was made by then, so the supplement is planned every day, as it always was. */
export function entryOn(history: readonly ScheduleEntry[] | undefined, date: string): ScheduleEntry | null {
  return history?.filter((e) => e.from <= date).at(-1) ?? null;
}

export const stateOn = (history: readonly ScheduleEntry[] | undefined, date: string): DayState => {
  const e = entryOn(history, date);
  return e ? dayState(e.rule, date) : "active";
};

const same = (a: ScheduleEntry | null, b: Omit<ScheduleEntry, "from">) => a !== null && a.source === b.source && JSON.stringify(a.rule) === JSON.stringify(b.rule);

/** A new version from `today` on. Days before today keep the version they had; a second change on one day replaces the first. */
export function withVersion(history: readonly ScheduleEntry[] | undefined, next: Omit<ScheduleEntry, "from">, today: string): ScheduleEntry[] {
  const kept = (history ?? []).filter((e) => e.from < today);
  return same(kept.at(-1) ?? null, next) ? kept : [...kept, { ...next, from: today }];
}

/** Saved data is only trusted when it is whole. */
export function readVersions(v: unknown): ScheduleEntry[] {
  if (!Array.isArray(v)) return [];
  const kinds = ["daily", "weekdays", "fixed", "cycle", "as-needed", "unknown"];
  return v.filter((e): e is ScheduleEntry => {
    const r = e?.rule;
    if (typeof e?.from !== "string" || !isDate(e.from) || !r || !kinds.includes(r.kind)) return false;
    if (r.kind === "weekdays" && !Array.isArray(r.days)) return false;
    if ((r.kind === "fixed" || r.kind === "cycle") && typeof r.start !== "string") return false;
    if (r.kind === "fixed" && typeof r.end !== "string") return false;
    return problemsOf(r).length === 0;
  }).sort((a, b) => a.from.localeCompare(b.from));
}
