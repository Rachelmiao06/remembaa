// Times that belong to one day and may lie after its midnight. "24:15" is a quarter past twelve in the night that follows the day,
// so 睡前 of 24 December stays 24 December's, and every comparison of two times stays a comparison of two texts. Pure.
// Nobody reads such a time: `wall` is what a screen shows.
import { shiftDate } from "./intake.ts";

/** Until then the night still belongs to the evening before. The same hour as `lateUntilHour` in Rules.swift. */
export const NIGHT_ENDS = "04:00";
const DAY = 1440;

export const minutesOf = (t: string): number => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
export const timeOf = (min: number): string => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
/** As a clock on the wall shows it. */
export const wall = (t: string): string => (minutesOf(t) < DAY ? t : timeOf(minutesOf(t) % DAY));
/** The calendar day and the time on the wall, for what has to know the real date. */
export const realOf = (day: string, t: string): { day: string; time: string } => ({ day: minutesOf(t) < DAY ? day : shiftDate(day, 1), time: wall(t) });

/** The reminder comes this long before the usual bedtime. */
export const BEFORE_BED = 30;
/** While nobody said when they go to bed. */
export const DEFAULT_BED_MOMENT = "22:00";
/** 睡前 is chosen for its hour, so it rings although the quiet hour has begun, and is over this long after its time. */
export const BED_RINGS = 60;

/** When 睡前 is: before the bedtime that was given, also when that is after midnight, and never before the evening's own time. */
export function bedMoment(bedtime: string | null | undefined, evening: string): string {
  if (!bedtime) return evening > DEFAULT_BED_MOMENT ? evening : DEFAULT_BED_MOMENT;
  const at = minutesOf(bedtime) + (bedtime <= NIGHT_ENDS ? DAY : 0) - BEFORE_BED;
  return bedtime > NIGHT_ENDS && bedtime < "12:00" ? timeOf(Math.max(at, 0)) : timeOf(Math.max(at, minutesOf(evening)));
}

/** From when on nothing rings for this moment. */
export const quietFor = (m: { id: string; time: string }, quietAfter: string): string => (m.id === "bedtime" ? timeOf(minutesOf(m.time) + BED_RINGS) : quietAfter);

/** The day to show. After midnight that is still the evening before when something is planned for 睡前 there, with the hours counted on. */
export function dayInForce(now: { today: string; hhmm: string }, bedtimeOn: (day: string) => boolean): { today: string; hhmm: string } {
  if (now.hhmm >= NIGHT_ENDS) return now;
  const before = shiftDate(now.today, -1);
  return bedtimeOn(before) ? { today: before, hhmm: timeOf(minutesOf(now.hhmm) + DAY) } : now;
}
