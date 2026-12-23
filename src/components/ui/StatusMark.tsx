import type { ReactNode } from "react";

/** Every amount carries one. Same values as the store's status. */
export type AmountStatus = "sample" | "unverified" | "confirmed";

export const STATUS_LABELS: Record<AmountStatus, string> = {
  confirmed: "已核对",
  unverified: "未核对",
  sample: "示例",
};

export type StatusMarkProps = {
  status: AmountStatus;
  /** Replaces the default label, e.g. 用量未核对 or 示例数据. Sample text is bracketed for you. */
  children?: ReactNode;
  /** "ink" on an accent fill, where soft text would lose contrast. */
  tone?: "soft" | "ink";
  className?: string;
};

/** Confirmed: solid underline. Unverified: dotted underline. Sample: bracketed. Never a colour. */
export function StatusMark({ status, children, tone = "soft", className = "" }: StatusMarkProps) {
  const label = children ?? STATUS_LABELS[status];
  const line = {
    confirmed: "border-b-(length:--hairline) border-solid border-current pb-px",
    unverified: "border-b-(length:--rule) border-dotted border-current pb-px",
    sample: "tracking-normal",
  }[status];
  return (
    <span className={`type-status ${tone === "ink" ? "text-ink" : "text-ink-soft"} ${line} ${className}`}>
      {status === "sample" ? <>〔{label}〕</> : label}
    </span>
  );
}
