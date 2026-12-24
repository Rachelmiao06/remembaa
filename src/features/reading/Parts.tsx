"use client";
// The parts of a reading: what it is and does, and what to watch for.
import { css } from "@/features/secondary/controls";
import { careFor, type Care, type Reading } from "@/lib/reading";
import type { Answers } from "@/lib/schedule";
import { R } from "./content";

const HEAD = "font-brand text-[1.3125rem] leading-[1.35] font-black"; // 21px

const Info = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 size-[1.375rem] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9.2" /><path d="M12 11v5.6 M12 7.4v.3" />
  </svg>
);

const Lines = ({ care, extra }: { care: Care[]; extra: string[] }) => (
  <ul className="space-y-2">
    {care.map((c) => <li key={c.when}><span className="font-medium">{c.when}</span>{c.then}</li>)}
    {extra.map((t) => <li key={t}>{t}</li>)}
  </ul>
);

/** The lines about a medicine this person said they take. They stand above the answers. */
export function MyCare({ reading, a, extra }: { reading: Reading; a: Answers; extra: string[] }) {
  const { mine } = careFor(reading, a);
  if (mine.length + extra.length === 0) return null;
  return (
    <section data-mine aria-label={R.mine} className={`mt-3 flex gap-3 px-4 py-3.5 ${css.notice}`}>
      <Info /><div className="min-w-0 flex-1"><Lines care={mine} extra={extra} /></div>
    </section>
  );
}

/** Everything else to watch for, never folded. `data-ask`: where 问药师 on Today leads. */
export function CareNotice({ reading, a, extra }: { reading: Reading; a: Answers; extra: string[] }) {
  const { others } = careFor(reading, a);
  return (
    <section data-ask tabIndex={-1} className="mt-8 outline-none!">
      {others.length + extra.length > 0 ? <><h3 className={HEAD}>{R.care}</h3><div className="mt-2"><Lines care={others} extra={extra} /></div></> : null}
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
