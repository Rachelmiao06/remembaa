"use client";
// The parts of a reading: what it is and does, and what to watch for.
import type { ReactNode } from "react";
import { css, TYPE } from "@/features/secondary/controls";
import type { CareView } from "@/lib/marks";
import type { Reading } from "@/lib/reading";
import { R } from "./content";

export const HEAD = "font-brand text-[1.3125rem] leading-[1.35] font-black"; // 21px

const Info = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 size-[1.375rem] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9.2" /><path d="M12 11v5.6 M12 7.4v.3" />
  </svg>
);

const Lines = ({ view }: { view: CareView["mine"] }) => (
  <div className="space-y-3">
    {view.groups.map((g) => (
      <div key={g.kind ?? ""}>
        {g.kind ? <h4 className={TYPE.secondary}>{g.kind}</h4> : null}
        <ul className="space-y-2">{g.care.map((c) => <li key={c.when}><span className="font-medium">{c.when}</span>{c.then}</li>)}</ul>
      </div>
    ))}
    {view.extra.length ? <ul className="space-y-2">{view.extra.map((t) => <li key={t}>{t}</li>)}</ul> : null}
  </div>
);
const empty = (v: CareView["mine"]) => v.groups.length + v.extra.length === 0;

/** The lines about a medicine this person said they take. They stand above the explanation. `data-mine`: where the "i" leads first. */
export function MyCare({ view }: { view: CareView["mine"] }) {
  if (empty(view)) return null;
  return (
    <section data-mine tabIndex={-1} aria-label={R.mine} className={`mt-3 flex scroll-mt-14 gap-3 px-4 py-3.5 outline-none! ${css.notice}`}>
      <Info /><div className="min-w-0 flex-1"><Lines view={view} /></div>
    </section>
  );
}

/** Everything else to watch for, never folded. `data-ask`: where the "i" leads. `none`: said when nobody looked anything up. */
export function CareNotice({ view, none, children }: { view: CareView["others"]; none: string | null; children?: ReactNode }) {
  return (
    <section data-part="care" data-ask tabIndex={-1} className="mt-8 scroll-mt-14 outline-none!">
      {!empty(view) ? <><h3 className={HEAD}>{R.care}</h3><div className="mt-2"><Lines view={view} /></div></>
        : none ? <><h3 className={HEAD}>{R.care}</h3><p className="mt-1.5">{none}</p></> : null}
      {children}
    </section>
  );
}

/** A line break in a text starts a new paragraph. */
const Text = ({ t, className }: { t: string; className: string }) => <div className={`space-y-2.5 ${className}`}>{t.split("\n").map((x) => <p key={x}>{x}</p>)}</div>;

/** What it is, what it does and how. */
export function ReadingText({ reading, className = "" }: { reading: Reading; className?: string }) {
  return (
    <div className={className}>
      <h3 className={HEAD}>{R.is}</h3>
      <Text t={reading.is} className="mt-1.5" />
      <h3 className={`mt-7 ${HEAD}`}>{R.uses}</h3>
      {reading.uses.map((u) => (
        <div key={u.name} className="mt-4">
          <h4 className="font-medium">{u.name}</h4>
          <Text t={u.text} className="mt-1" />
        </div>
      ))}
      {reading.tip ? <><h3 className={`mt-7 ${HEAD}`}>{reading.tip.name}</h3><Text t={reading.tip.text} className="mt-1.5" /></> : null}
    </div>
  );
}
