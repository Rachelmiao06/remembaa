import type { ReactNode } from "react";
import { StatusMark, type AmountStatus } from "./StatusMark";

export type AmountProps = {
  /** What the label says, e.g. 2. Never a dose the app decided. */
  value: ReactNode;
  /** 粒, 片, 毫克… */
  unit: ReactNode;
  /** How to take it, e.g. 随餐吃. */
  how?: ReactNode;
  status: AmountStatus;
  /** Replaces the default status label. */
  statusLabel?: ReactNode;
  /** Where an unchecked number came from, shown above it, e.g. 资料上写的，还没对过瓶身. */
  source?: ReactNode;
  /** "now" is the larger numeral of the item due now. */
  size?: "row" | "now";
  /** "ink" on an accent fill. */
  statusTone?: "soft" | "ink";
  className?: string;
};

/** Big display numeral, unit, how to take it, status. Only a confirmed amount is set in full weight. */
export function Amount({ value, unit, how, status, statusLabel, source, size = "row", statusTone = "soft", className = "" }: AmountProps) {
  const soft = status !== "confirmed";
  return (
    <p className={`flex flex-wrap items-baseline gap-x-[10px] gap-y-[2px] ${className}`}>
      {source ? <span className="order-first basis-full text-ink-soft">{source}</span> : null}
      <span className={`-mr-1 font-display lining-nums ${size === "now" ? "text-amount-now" : "text-amount"} ${soft ? "font-normal text-ink-soft" : "font-black"}`}>
        {value}
      </span>
      <span>{unit}</span>
      {how ? <span>{how}</span> : null}
      <StatusMark status={status} tone={statusTone}>{statusLabel}</StatusMark>
    </p>
  );
}
