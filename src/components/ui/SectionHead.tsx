import type { ReactNode } from "react";

export type SectionHeadProps = {
  title: ReactNode;
  /** Right-hand meta in italic serif: Latin and numerals, e.g. "12.16 — 12.22". */
  meta?: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
};

/** A section title with a small meta line on the same baseline. */
export function SectionHead({ title, meta, as: Heading = "h2", className = "" }: SectionHeadProps) {
  return (
    <div className={`flex items-baseline justify-between ${className}`}>
      <Heading className="font-display text-head font-black">{title}</Heading>
      {meta ? <span className="type-latin">{meta}</span> : null}
    </div>
  );
}
