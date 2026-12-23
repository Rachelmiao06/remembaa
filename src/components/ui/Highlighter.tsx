import type { ReactNode } from "react";

export type HighlightTone = "butter" | "pink" | "blue" | "sage";

const STROKE: Record<HighlightTone, string> = { butter: "stroke-butter", pink: "stroke-pink", blue: "stroke-blue", sage: "stroke-sage" };

export type HighlighterProps = {
  tone: HighlightTone;
  children: ReactNode;
  /** Classes of the stroke itself, for a screen that draws it in. */
  markClassName?: string;
  className?: string;
};

/** Words with one stroke of a highlighter under them. The stroke lies behind the text and is decoration only. */
export function Highlighter({ tone, children, markClassName = "", className = "" }: HighlighterProps) {
  return (
    <span className={`relative isolate inline-block ${className}`}>
      {children}
      <svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true" focusable="false"
        className={`pointer-events-none absolute -right-[0.4rem] -bottom-[0.3rem] -left-[0.3rem] -z-10 h-[0.75rem] w-[calc(100%+0.7rem)] overflow-visible ${markClassName}`}>
        <path d="M3 8 C 20 5, 38 10.5, 58 7 S 88 6, 97 8.5" vectorEffect="non-scaling-stroke" strokeLinecap="round"
          className={`fill-none stroke-(length:--pen-highlight) ${STROKE[tone]}`} />
      </svg>
    </span>
  );
}
