"use client";
// The controls of the secondary screens, one per behaviour. See "Component strategy" in docs/design/ux-proposal.md.
// Type comes from TYPE, the product's shared scale. Rules: exclusive choice = Segments or Picks single; on/off = SwitchRow;
// several = Picks; short value = FieldRow; a summary that opens a page = NavRow; detail = Fold.
import { useEffect, useId, useRef, type ReactNode } from "react";
import Link from "next/link";
import { Icon, TYPE, type IconName } from "@/features/today2/calm";
import css from "./secondary.module.css";

export { css, Icon, TYPE };
/** The three roles these screens add to TYPE. A change of the shared heading style is made here, once. */
export const TITLE = TYPE.title;
export const HEADING = TYPE.section;
export const TIME = "font-numeral text-[1.125rem] leading-[1.3] font-medium lining-nums tabular-nums"; // 18px
export const PLAIN = "border-0 bg-transparent p-0 text-left text-ink rounded-flat";

/** A page under the Journal: the way back, its title, and one line only when the title cannot carry it. Focus moves to the title. */
export function Page({ title, back, onBack, backHref, lead, aside, children }: { title: ReactNode; back: string; onBack?: () => void; backHref?: string; lead?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  const way = `${PLAIN} -ml-1.5 inline-flex min-h-(--tap) min-w-(--tap) items-center no-underline ${TYPE.secondary}`;
  const label = <><Icon name="left" className="size-[1.25rem]" />{back}</>;
  return (
    <div className={`px-5 pt-[env(safe-area-inset-top)] pb-14 ${css.root} ${TYPE.body}`}>
      {backHref ? <Link href={backHref} className={way}>{label}</Link> : <button type="button" onClick={onBack} className={way}>{label}</button>}
      <header className="flex items-start justify-between gap-3 pt-3">
        <div className="min-w-0">
          <h1 ref={ref} tabIndex={-1} className={`break-words ${TITLE} outline-none!`}>{title}</h1>
          {lead ? <p className={`mt-2 ${TYPE.secondary}`}>{lead}</p> : null}
        </div>
        {aside}
      </header>
      {children}
    </div>
  );
}

export function Group({ title, note, id, children, className = "" }: { title?: ReactNode; note?: ReactNode; id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-4 pt-9 ${className}`}>
      {title ? <h2 tabIndex={id ? -1 : undefined} className={`${HEADING} outline-none!`}>{title}</h2> : null}
      {note ? <p className={`mt-1 ${TYPE.secondary}`}>{note}</p> : null}
      {children}
    </section>
  );
}

export const Chevron = () => <Icon name="right" className="size-[1.125rem] text-ink-soft" />;

/** A summary that opens its page. The value is what the person would otherwise have to go and look up. */
export function NavRow({ label, value, note, icon, onPress, href }: { label: ReactNode; value?: ReactNode; note?: ReactNode; icon?: IconName; onPress?: () => void; href?: string }) {
  const inside = (
    <>
      {icon ? <Icon name={icon} /> : null}
      <span className="min-w-0 flex-1">
        <span className={`block ${TYPE.body}`}>{label}</span>
        {note ? <span className={`block ${TYPE.meta}`}>{note}</span> : null}
      </span>
      {value ? <span className={`max-w-[50%] text-right ${TYPE.secondary} lining-nums`}>{value}</span> : null}
      <Chevron />
    </>
  );
  const look = `${PLAIN} flex min-h-[3.5rem] w-full items-center gap-3 py-2 no-underline`;
  return href ? <Link href={href} className={look}>{inside}</Link> : <button type="button" onClick={onPress} className={look}>{inside}</button>;
}

/** A value that is only read. */
export function InfoRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-[2.75rem] items-baseline justify-between gap-4 py-2">
      <dt className={`shrink-0 ${TYPE.body}`}>{label}</dt>
      <dd className={`min-w-0 text-right break-words ${TYPE.secondary} text-ink! lining-nums`}>{children}</dd>
    </div>
  );
}

export function SwitchRow({ label, note, on, onChange }: { label: string; note?: string; on: boolean; onChange: (on: boolean) => void }) {
  const id = useId();
  return (
    <button type="button" role="switch" aria-checked={on} aria-labelledby={`${id}-l`} aria-describedby={note ? `${id}-n` : undefined} onClick={() => onChange(!on)} className={`${PLAIN} ${css.switchRow} flex min-h-[3.5rem] w-full items-center gap-4 py-2`}>
      <span className="min-w-0 flex-1">
        <span id={`${id}-l`} className={`block ${TYPE.body}`}>{label}</span>
        {note ? <span id={`${id}-n`} className={`block ${TYPE.meta}`}>{note}</span> : null}
      </span>
      <span className={css.switch} aria-hidden="true" />
    </button>
  );
}

type Options<T extends string> = readonly { id: T; label: string }[];

/** Exactly one of two to four. Native radios: arrow keys and screen readers work by themselves. An open question has nothing chosen. */
export function Segments<T extends string>({ label, options, value, onChange }: { label: string; options: Options<T>; value: T | null; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={`${css.segments} ${TYPE.body}`}>
      {options.map((o) => (
        <label key={o.id}>
          <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} />
          <span className="pointer-events-none px-1">{o.label}</span>
        </label>
      ))}
    </div>
  );
}

const Tick = () => <svg viewBox="0 0 16 16" className="size-[0.9rem] shrink-0" aria-hidden="true"><path d="M2.5 8.5l3.6 3.6L13.5 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Several of a list. `single`: one of a list too long for Segments, with radios. */
export function Picks<T extends string>({ label, options, value, onToggle, single, className = "mt-3" }: { label: string; options: Options<T>; value: readonly T[]; onToggle: (v: T) => void; single?: boolean; className?: string }) {
  const name = useId();
  return (
    <div role={single ? "radiogroup" : "group"} aria-label={label} className={`flex flex-wrap gap-2.5 ${className}`}>
      {options.map((o) => {
        const on = value.includes(o.id);
        return (
          <label key={o.id} className={`${css.pick} ${TYPE.body}`}>
            <input type={single ? "radio" : "checkbox"} name={single ? name : undefined} checked={on} onChange={() => onToggle(o.id)} />
            {on ? <Tick /> : null}<span className="pointer-events-none">{o.label}</span>
          </label>
        );
      })}
    </div>
  );
}

/**
 * Label and value on one line, or label above with `wide`. A time that is emptied keeps the last one, because the schedule needs it;
 * a date or a month may be emptied.
 */
export function FieldRow({ label, note, value, onChange, type = "text", placeholder, max = 40, wide, rows, latest, number }: {
  label: string; note?: ReactNode; value: string; onChange: (v: string) => void; type?: "text" | "time" | "date" | "month"; placeholder?: string; max?: number; wide?: boolean; rows?: number; latest?: string; /** A short whole number: its own keypad, digits only. */ number?: boolean;
}) {
  const id = useId();
  const look = `${css.field} ${TYPE.body} lining-nums ${wide ? "w-full" : number ? "w-[5.5rem] text-center" : type === "text" ? "w-[11rem]" : ""}`;
  const about = note ? `${id}-n` : undefined;
  return (
    <div className="py-1.5">
      <div className={wide ? "flex flex-col gap-1.5" : "flex min-h-(--tap) flex-wrap items-center justify-between gap-x-4 gap-y-1"}>
        <label htmlFor={id} className={wide ? TYPE.secondary : TYPE.body}>{label}</label>
        {rows ? <textarea id={id} rows={rows} value={value} maxLength={max} placeholder={placeholder} aria-describedby={about} onChange={(e) => onChange(e.target.value)} className={look} /> : (
          <input id={id} type={type} value={value} placeholder={placeholder} maxLength={type === "text" ? max : undefined} max={latest} inputMode={number ? "numeric" : undefined} enterKeyHint="done" aria-describedby={about}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.currentTarget.blur(); }}
            onChange={(e) => { if (type === "time" && !e.target.value) return; onChange(number ? e.target.value.replace(/\D/g, "") : e.target.value); }} className={look} />
        )}
      </div>
      {note ? <p id={about} className={`mt-1 ${TYPE.meta}`}>{note}</p> : null}
    </div>
  );
}

/** Detail, closed until asked for. A real details element, so an address can open it and find-in-page reaches it. */
export function Fold({ title, summary, id, open, children, className = "" }: { title: ReactNode; summary?: ReactNode; id?: string; open?: boolean; children: ReactNode; className?: string }) {
  return (
    <details id={id} open={open || undefined} className={`scroll-mt-4 ${css.fold} ${className}`}>
      <summary className="flex min-h-[3.25rem] items-center gap-3 py-2">
        <span className="min-w-0 flex-1"><span className={`block ${TYPE.body}`}>{title}</span>{summary ? <span className={`block ${TYPE.meta}`}>{summary}</span> : null}</span>
        <Icon name="down" className={`size-[1.125rem] text-ink-soft ${css.chevron}`} />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

export function TextLink({ children, onPress, className = "" }: { children: ReactNode; onPress: () => void; className?: string }) {
  return <button type="button" onClick={onPress} className={`${PLAIN} inline-flex min-h-(--tap) items-center gap-0.5 ${TYPE.secondary} font-medium! text-ink! ${className}`}>{children}<Chevron /></button>;
}

/** An action in words, for what is done rarely. */
export function TextButton({ children, onPress, className = "" }: { children: ReactNode; onPress: () => void; className?: string }) {
  return <button type="button" onClick={onPress} className={`${PLAIN} inline-flex min-h-(--tap) items-center underline decoration-1 underline-offset-4 ${TYPE.secondary} text-ink! ${className}`}>{children}</button>;
}

export function Button({ children, onPress, disabled, quiet, className = "" }: { children: ReactNode; onPress: () => void; disabled?: boolean; quiet?: boolean; className?: string }) {
  return <button type="button" disabled={disabled} onClick={onPress} className={`${css.button} ${quiet ? css.buttonQuiet : ""} ${TYPE.body} font-medium! ${className}`}>{children}</button>;
}

/** Something to act on. At most one or two on a page. */
export function Notice({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`${css.notice} px-4 py-3.5 ${className}`}>{children}</div>;
}

/** The word and the dotted line together: an amount or a direction nobody compared with the bottle. */
export function Unverified({ children = "未核对" }: { children?: ReactNode }) {
  return <span className={`${css.unverified} ${TYPE.meta} whitespace-nowrap`}>{children}</span>;
}

const WEB = /^https?:\/\//;
/** One source and what it stands behind. `unverified`: nobody read the original yet. */
export type Reference = { name: string; url: string; about: string; unverified?: boolean };

/** Every source of a page in one closed place at its end, so that nothing interrupts the text. Each still says what it is for. */
export function References({ list, className = "" }: { list: Reference[]; className?: string }) {
  const by = new Map<string, { name: string; url: string; about: Set<string>; unverified: boolean }>();
  for (const r of list) {
    const key = `${r.name}|${r.url}`;
    const x = by.get(key) ?? { name: r.name, url: r.url, about: new Set<string>(), unverified: false };
    x.about.add(r.about);
    x.unverified ||= !!r.unverified;
    by.set(key, x);
  }
  if (by.size === 0) return null;
  return (
    <Fold title="参考资料" className={className}>
      <ul>
        {[...by.values()].map((x) => (
          <li key={x.name + x.url} className={`mb-3 break-words ${TYPE.secondary}`}>
            {WEB.test(x.url) ? <a href={x.url} target="_blank" rel="noreferrer" className="-my-2 inline-block py-2 text-ink underline decoration-1 underline-offset-4">{x.name}</a> : <span className="text-ink">{x.name}</span>}
            {x.unverified ? <> <Unverified>来源未核对</Unverified></> : null}
            <span className="block">用于：{[...x.about].join("、")}</span>
          </li>
        ))}
      </ul>
    </Fold>
  );
}
