import type { ReactNode } from "react";
import { css, TYPE, Unverified } from "@/features/secondary/controls";
import type { TextLine } from "@/lib/explain";

/** The precautions. First at both depths, and there is no way to fold them. */
export function SafetyBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={`mt-4 px-4 py-3.5 ${css.notice}`}>
      <h2 className={TYPE.name}>{title}</h2>
      {children}
    </section>
  );
}

/** One paragraph with its source numbers. */
export function Words({ line }: { line: TextLine }) {
  return (
    <>
      {line.lead ? <strong className="font-medium">{line.lead}</strong> : null}
      {line.parts.map((p, i) => (
        <span key={i}>
          {p.s ? p.t.slice(0, -2) : p.t}
          {/* The number stays with the last word: it never starts a line alone. */}
          {p.s ? <span className="whitespace-nowrap">{p.t.slice(-2)}<sup className="ml-px text-[0.75rem] leading-none text-ink-soft"><span className="sr-only">来源</span>{p.s.join(" ")}</sup></span> : null}
          {p.unverified ? <> <Unverified /> </> : null}
        </span>
      ))}
    </>
  );
}

export const MARKED = "border-l-(length:--bar) border-l-butter pl-3";
