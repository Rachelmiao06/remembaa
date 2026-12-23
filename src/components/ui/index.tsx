"use client";
import type { ReactNode } from "react";

export type Status = "sample" | "unverified" | "confirmed";

const STATUS: Record<Status, { label: string; cls: string }> = {
  sample: { label: "示例", cls: "bg-soft text-muted border border-line" },
  unverified: { label: "未核对", cls: "bg-blush-wash text-blush-ink border border-blush-bg" },
  confirmed: { label: "已核对", cls: "bg-lilac-wash text-lilac-ink border border-lilac-bg" },
};

export function StatusTag({ status }: { status: Status }) {
  const s = STATUS[status];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[13px] leading-5 ${s.cls}`}>{s.label}</span>;
}

export function Tag({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "lilac" | "blush" | "outline" }) {
  const cls = {
    plain: "bg-soft text-muted",
    lilac: "bg-lilac-wash text-lilac-ink",
    blush: "bg-blush-wash text-blush-ink",
    outline: "border border-ink/70 text-ink",
  }[tone];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[13px] leading-5 ${cls}`}>{children}</span>;
}

export function Button({ children, onClick, variant = "primary", disabled, className = "" }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "soft" | "ghost"; disabled?: boolean; className?: string;
}) {
  const cls = {
    primary: "bg-ink text-white text-[19px] font-medium py-4",
    soft: "bg-soft text-ink text-[17px] font-medium py-3.5",
    ghost: "text-muted text-[16px] py-2.5",
  }[variant];
  return (
    <button type="button" onClick={onClick} aria-disabled={disabled}
      className={`w-full rounded-full transition-transform ${cls} ${disabled ? "opacity-40" : ""} ${className}`}>
      {children}
    </button>
  );
}

export function Chip({ children, selected, onClick }: { children: ReactNode; selected?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected}
      className={`rounded-full px-5 py-2.5 text-[17px] transition-colors ${selected ? "bg-ink text-white" : "bg-soft text-ink"}`}>
      {children}
    </button>
  );
}

const PATHS = {
  back: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  down: "M5 9l7 7 7-7",
  check: "M5 12.5l4.5 4.5L19 7.5",
  plus: "M12 5v14M5 12h14",
  camera: "M4 8.5h3l1.5-2.5h7L17 8.5h3v10H4zM12 16.2a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4z",
  play: "M8 5.5v13l11-6.5z",
  heart: "M12 20s-7-4.4-7-9.6A3.9 3.9 0 0112 8a3.9 3.9 0 017 2.4C19 15.6 12 20 12 20z",
  bell: "M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15zM10 20.5h4",
} as const;

export function Icon({ name, size = 22 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** One screen: optional back button and step dots on top, scrolling body, sticky actions below. */
export function Screen({ children, footer, onBack, step, tone = "white" }: {
  children: ReactNode; footer?: ReactNode; onBack?: () => void; step?: number; tone?: "white" | "lilac";
}) {
  return (
    <div className={`screen flex min-h-dvh flex-col ${tone === "lilac" ? "bg-lilac-bg" : "bg-white"}`}>
      <header className="flex h-12 items-center justify-between px-3 pt-[env(safe-area-inset-top)]">
        {onBack ? (
          <button type="button" onClick={onBack} aria-label="返回" className="flex h-11 w-11 items-center justify-center rounded-full text-ink">
            <Icon name="back" />
          </button>
        ) : <span className="w-11" />}
        {step ? (
          <div className="flex gap-1.5" aria-label={`第 ${step} 步，共 4 步`}>
            {[1, 2, 3, 4].map((n) => <span key={n} className={`h-1.5 rounded-full ${n === step ? "w-6 bg-ink" : n < step ? "w-1.5 bg-ink" : "w-1.5 bg-line"}`} />)}
          </div>
        ) : null}
        <span className="w-11" />
      </header>
      <main className="flex-1 px-5 pb-6">{children}</main>
      {footer ? (
        <footer className={`sticky bottom-0 space-y-1 px-5 pt-3 pb-[max(env(safe-area-inset-bottom),16px)] ${tone === "lilac" ? "bg-lilac-bg" : "bg-white/95 backdrop-blur"}`}>
          {footer}
        </footer>
      ) : null}
    </div>
  );
}

export function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-5 mt-1">
      <h1 className="text-[28px] font-semibold leading-tight tracking-tight">{children}</h1>
      {sub ? <p className="mt-2 text-[17px] text-muted">{sub}</p> : null}
    </div>
  );
}

export function Note({ children, tone = "soft" }: { children: ReactNode; tone?: "soft" | "blush" | "lilac" }) {
  const cls = { soft: "bg-soft text-muted", blush: "bg-blush-wash text-blush-ink", lilac: "bg-lilac-wash text-lilac-ink" }[tone];
  return <div className={`rounded-[18px] px-4 py-3 text-[15px] leading-relaxed ${cls}`}>{children}</div>;
}

/* ---- Pen-line editorial system (docs/design/system.html). Everything above is the iteration-1 draft. ---- */
export { PenFilterDefs, PEN_FILTER, penFilter } from "./PenFilterDefs";
export { Sheep, SheepWalk, SheepWool, SheepHead, type SheepPose, type SheepProps } from "./Sheep";
export { PenCheckbox, PenCheckMark, CHECK_STATE_LABELS, type CheckState, type PenCheckboxProps } from "./PenCheckbox";
export { StatusMark, STATUS_LABELS, type AmountStatus, type StatusMarkProps } from "./StatusMark";
export { Amount, type AmountProps } from "./Amount";
export { TimelinePeriod, TimelineEnd, type TimelinePeriodProps, type TimelineEndProps } from "./TimelinePeriod";
export { SupplementRow, type SupplementRowProps } from "./SupplementRow";
export { NowBand, type NowBandProps } from "./NowBand";
export { TabBar, TAB_LABELS, type TabId, type TabBarProps } from "./TabBar";
export { DayMark, DAY_MARK_LABELS, type DayMarkKind, type DayMarkProps } from "./DayMark";
export { SevenDayStrip, type StripDay, type SevenDayStripProps } from "./SevenDayStrip";
export { IndexNumeral, type IndexNumeralProps } from "./IndexNumeral";
export { SectionHead, type SectionHeadProps } from "./SectionHead";
export { TextAction, type TextActionProps } from "./TextAction";
export { Sheet, type SheetProps } from "./Sheet";
export { Highlighter, type HighlighterProps, type HighlightTone } from "./Highlighter";
export { InfoDot, type InfoDotProps } from "./InfoDot";
