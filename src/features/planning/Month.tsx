"use client";
// The month: its name with the way to the ones around it, and its grid of days, Monday first. What a day shows is up to the caller.
import type { ReactNode } from "react";
import { Icon, TYPE } from "@/features/secondary/controls";
import { WEEKDAY_ROW } from "@/features/journal/content";
import { addDays } from "@/lib/plan-schedule";
import { PLANS } from "./words";

/** Every date of the month `offset` months from the one `today` is in. */
export function monthDates(today: string, offset: number): string[] {
  const [y, m] = today.split("-").map(Number);
  const at = new Date(Date.UTC(y, m - 1 + offset, 1)).toISOString().slice(0, 10);
  const count = new Date(Date.UTC(y, m + offset, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => addDays(at, i));
}
export const monthName = (dates: string[]) => { const [y, m] = dates[0].split("-").map(Number); return `${y} 年 ${m} 月`; };

const ARROW = "inline-flex size-(--tap) items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink disabled:opacity-30";

export function MonthHead({ dates, onMove, min, max, offset }: { dates: string[]; onMove: (by: number) => void; offset: number; min?: number; max?: number }) {
  return (
    <div className="flex items-center justify-between">
      <button type="button" aria-label={PLANS.prev} disabled={min !== undefined && offset <= min} onClick={() => onMove(-1)} className={`${ARROW} -ml-2.5`}><Icon name="left" /></button>
      <p aria-live="polite" className={`${TYPE.name} lining-nums`}>{monthName(dates)}</p>
      <button type="button" aria-label={PLANS.next} disabled={max !== undefined && offset >= max} onClick={() => onMove(1)} className={`${ARROW} -mr-2.5`}><Icon name="right" /></button>
    </div>
  );
}

export function MonthGrid({ dates, children, label }: { dates: string[]; children: (date: string, i: number) => ReactNode; label?: string }) {
  const [y, m] = dates[0].split("-").map(Number);
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  return (
    <div>
      <div className={`grid grid-cols-7 text-center ${TYPE.meta}`} aria-hidden="true">{WEEKDAY_ROW.map((w) => <span key={w} className="py-1">{w}</span>)}</div>
      <ul aria-label={label} className="grid grid-cols-7 text-center">
        {Array.from({ length: lead }, (_, i) => <li key={`lead-${i}`} aria-hidden="true" />)}
        {dates.map((d, i) => <li key={d}>{children(d, i)}</li>)}
      </ul>
    </div>
  );
}
