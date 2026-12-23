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

/** One paragraph. Its source numbers (`s`) stay in the data; the reader finds every source, and what it is for, in 参考资料. */
export function Words({ line }: { line: TextLine }) {
  return (
    <>
      {line.lead ? <strong className="font-medium">{line.lead}</strong> : null}
      {line.parts.map((p, i) => (
        <span key={i}>
          {p.t}
          {p.unverified ? <> <Unverified /> </> : null}
        </span>
      ))}
    </>
  );
}

export const MARKED = "border-l-(length:--bar) border-l-butter pl-3";
