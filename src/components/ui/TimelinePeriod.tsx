import type { ReactNode } from "react";

export type TimelinePeriodProps = {
  /** 08:30 */
  time: string;
  /** 随早餐 */
  label: string;
  /** Latin and numerals only, e.g. "1 / 2". */
  count?: string;
  /** The hairline above the period. Turn off directly under a NowBand. */
  rule?: boolean;
  /** SupplementRow and NowBand items. */
  children?: ReactNode;
  className?: string;
};

/** One time of day on Today: the time, its label, a count, and its stretch of the vertical line with a node. Stack them and the line joins. */
export function TimelinePeriod({ time, label, count, rule = true, children, className = "" }: TimelinePeriodProps) {
  return (
    <section className={`relative before:absolute before:inset-y-0 before:left-[43px] before:border-l-(length:--rule) before:border-ink before:content-[''] ${className}`}>
      <header className={`relative flex items-baseline gap-3 pt-[22px] pr-5 pb-1 pl-[86px] ${rule ? "border-t-(length:--hairline) border-ink" : ""}`}>
        <span aria-hidden="true" className="absolute top-[38px] left-[37px] size-[13px] rounded-dot border-(length:--rule) border-ink bg-surface" />
        <h2 className="flex items-baseline gap-3">
          <time className="font-display text-time font-black tracking-time lining-nums">{time}</time>
          <span className="font-ui text-body leading-normal font-medium tracking-label">{label}</span>
        </h2>
        {count ? <span className="type-latin ml-auto text-ink-soft">{count}</span> : null}
      </header>
      {children}
    </section>
  );
}

export type TimelineEndProps = {
  /** The short line in ink, e.g. "4 样，3 个时间。" */
  summary?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/** Closes the timeline and ends the line. An unrecorded item is never called missed. */
export function TimelineEnd({ summary, children = "今天就这些。没记的不算漏，想起来再记。", className = "" }: TimelineEndProps) {
  return (
    <div className={`relative border-t-(length:--hairline) border-ink bg-surface pt-5 pr-5 pb-10 pl-[86px] text-ink-soft ${className}`}>
      {summary ? <span className="type-latin block text-lede text-ink">{summary}</span> : null}
      {children}
    </div>
  );
}
