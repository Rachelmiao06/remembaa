import { penFilter } from "./PenFilterDefs";

export type DayMarkKind = "complete" | "partial" | "skipped" | "unrecorded" | "none";

/** "unrecorded" is never called missed. "none" means nothing was planned that day. */
export const DAY_MARK_LABELS: Record<DayMarkKind, string> = {
  complete: "都记了",
  partial: "记了几样",
  skipped: "没吃",
  unrecorded: "没记",
  none: "没安排",
};

export type DayMarkProps = {
  kind: DayMarkKind;
  /** Read out when given; otherwise the mark is decorative and text beside it must say the same. */
  label?: string;
  /** Size utilities. 26px in the strip, 15px in the legend. */
  className?: string;
  /** "sage" fills what was recorded in the colour of done; without it the fill is ink. */
  tone?: "ink" | "sage";
};

/** How a day went, in the same pen as the checkbox, with no colour unless asked. */
export function DayMark({ kind, label, className = "size-[26px]", tone = "ink" }: DayMarkProps) {
  const a11y = label ? ({ role: "img", "aria-label": label } as const) : ({ "aria-hidden": true } as const);
  return (
    <svg viewBox="0 0 24 24" className={`block overflow-visible ${className}`} style={{ filter: penFilter("small") }} focusable="false" {...a11y}>
      {kind === "complete" ? <circle className={`pen-d ${tone === "sage" ? "pen-sage" : "pen-solid"}`} cx="12" cy="12" r="8.5" /> : null}
      {kind === "partial" ? (
        <>
          <path className={tone === "sage" ? "pen-sage" : "pen-k"} d="M12 3.5 a8.5 8.5 0 0 0 0 17 z" />
          <circle className="pen-d" cx="12" cy="12" r="8.5" />
        </>
      ) : null}
      {kind === "skipped" ? (
        <>
          <circle className="pen-d" cx="12" cy="12" r="8.5" />
          <path className="pen-d" d="M7.5 12 h9" />
        </>
      ) : null}
      {kind === "unrecorded" ? <circle className="pen-d pen-dots" cx="12" cy="12" r="8.5" /> : null}
      {kind === "none" ? <path className="pen-d" d="M8 12 h8" /> : null}
    </svg>
  );
}
