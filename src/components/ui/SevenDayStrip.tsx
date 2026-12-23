import { DayMark, DAY_MARK_LABELS, type DayMarkKind } from "./DayMark";

export type StripDay = {
  /** 三, 四 … or 今天 */
  weekday: string;
  /** Day of the month. */
  day: number | string;
  mark: DayMarkKind;
  today?: boolean;
};

export type SevenDayStripProps = {
  days: StripDay[];
  /** The key under the strip. */
  legend?: boolean;
  className?: string;
};

const LEGEND: DayMarkKind[] = ["complete", "partial", "skipped", "unrecorded", "none"];

/** A week of day marks. A record, not a score: no totals, no streaks. */
export function SevenDayStrip({ days, legend = true, className = "" }: SevenDayStripProps) {
  return (
    <div className={className}>
      <ul className="grid grid-cols-7 text-center">
        {days.map((d) => (
          <li
            key={`${d.weekday}-${d.day}`}
            aria-current={d.today ? "date" : undefined}
            className={`pt-1 pb-1.5 ${d.today ? "-mt-(--bar) border-t-(length:--bar) border-ink" : ""}`}
          >
            <span className={`block text-small ${d.today ? "text-ink" : "text-ink-soft"}`}>{d.weekday}</span>
            <span className={`block font-display text-day lining-nums ${d.today ? "font-black" : "font-normal"}`}>{d.day}</span>
            <DayMark kind={d.mark} className="mx-auto mt-1.5 size-[26px]" />
            <span className="sr-only">{DAY_MARK_LABELS[d.mark]}</span>
          </li>
        ))}
      </ul>
      {legend ? (
        <p className="mt-3 flex flex-nowrap justify-between gap-1 text-meta text-ink-soft" aria-hidden="true">
          {LEGEND.map((kind) => (
            <span key={kind} className="inline-flex items-center gap-[3px] whitespace-nowrap">
              <DayMark kind={kind} className="size-[15px]" />
              {DAY_MARK_LABELS[kind]}
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}
