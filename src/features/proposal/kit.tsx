"use client";
// Components of the proposal, one per behaviour. See "Component strategy" in docs/design/ux-proposal.md.
import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { Icon, TYPE, type IconName } from "@/features/today2/calm";
import { LEVEL_LABEL } from "./copy";
import type { Level } from "./assess";
import type { P } from "./education";
import css from "./proposal.module.css";

export { css, Icon, TYPE };
export const HEAD = `${css.title} text-[1.25rem] leading-[1.35]`;
const PLAIN = "border-0 bg-transparent p-0 text-left text-ink rounded-flat";

export type Nav = { go: (query: string) => void; back: (parent: string) => void; later: (what: string) => void };
export const NavContext = createContext<Nav>({ go: () => {}, back: () => {}, later: () => {} });
export const useNav = () => useContext(NavContext);

/** A page under Journal: where it leads back to, its title, and one line only if the title cannot carry it. */
export function Page({ title, parent = "", from = "我的手记", lead, aside, children }: { title: ReactNode; parent?: string; from?: string; lead?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  const { back } = useNav();
  return (
    <div className="px-5 pb-16">
      <button type="button" onClick={() => back(parent)} className={`${PLAIN} -ml-1.5 mt-[max(env(safe-area-inset-top),0.5rem)] flex min-h-(--tap) items-center ${TYPE.secondary}`}>
        <Icon name="left" className="size-[1.25rem]" />{from}
      </button>
      <header className="flex items-start justify-between gap-3 pt-3">
        <div>
          <h1 tabIndex={-1} className={`${css.title} text-[1.75rem] leading-[1.25] outline-none!`}>{title}</h1>
          {lead ? <p className={`mt-2 ${TYPE.secondary}`}>{lead}</p> : null}
        </div>
        {aside}
      </header>
      {children}
    </div>
  );
}

export function Group({ title, note, action, children, className = "" }: { title?: ReactNode; note?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`pt-9 ${className}`}>
      {title ? <div className="flex min-h-[1.75rem] items-center justify-between gap-3"><h2 className={HEAD}>{title}</h2>{action}</div> : null}
      {note ? <p className={`mt-1 ${TYPE.secondary}`}>{note}</p> : null}
      {children}
    </section>
  );
}

export const Chevron = () => <Icon name="right" className="size-[1.125rem] text-ink-soft" />;

/** A read-only summary that opens its page. The value is what the person would otherwise have to go and look up. */
export function NavRow({ label, value, note, icon, lead, onPress }: { label: ReactNode; value?: ReactNode; note?: ReactNode; icon?: IconName; lead?: ReactNode; onPress: () => void }) {
  return (
    <button type="button" onClick={onPress} className={`${PLAIN} flex min-h-[3.5rem] w-full items-center gap-3 py-2 focus-visible:outline-offset-0`}>
      {icon ? <Icon name={icon} /> : lead}
      <span className="min-w-0 flex-1">
        <span className={`block ${TYPE.body}`}>{label}</span>
        {note ? <span className={`block ${TYPE.meta}`}>{note}</span> : null}
      </span>
      {value ? <span className={`max-w-[52%] text-right ${TYPE.secondary} lining-nums`}>{value}</span> : null}
      <Chevron />
    </button>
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

/** Exactly one answer. Native radios, so arrow keys and screen readers work without extra code. Nothing is preselected for an unanswered question. */
export function Segments<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T | null; onChange: (v: T) => void }) {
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

const Tick = () => <svg viewBox="0 0 16 16" className="size-[0.9rem]" aria-hidden="true"><path d="M2.5 8.5l3.6 3.6L13.5 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** `single`: one answer from a list too long for a segmented control. Radios then, never checkboxes. */
export function Picks<T extends string>({ label, options, value, onToggle, single }: { label: string; options: { id: T; label: string }[]; value: T[]; onToggle: (v: T) => void; single?: boolean }) {
  const name = useId();
  return (
    <div role={single ? "radiogroup" : "group"} aria-label={label} className="mt-4 flex flex-wrap gap-2.5">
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

const done = (e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") e.currentTarget.blur(); };

/** Label on the left, the value on the right, edited in place. */
export function FieldRow({ label, note, value, onChange, type = "text", placeholder, max = 40, wide }: { label: string; note?: string; value: string; onChange: (v: string) => void; type?: "text" | "time" | "date"; placeholder?: string; max?: number; wide?: boolean }) {
  const id = useId();
  return (
    <div className="py-1.5">
      <div className={wide ? "flex flex-col gap-1.5" : "flex min-h-(--tap) items-center justify-between gap-4"}>
        <label htmlFor={id} className={`shrink-0 ${wide ? TYPE.secondary : TYPE.body}`}>{label}</label>
        <input id={id} type={type} value={value} placeholder={placeholder} maxLength={type === "text" ? max : undefined} enterKeyHint="done" onKeyDown={done}
          onChange={(e) => { if (type === "time" && !e.target.value) return; onChange(e.target.value); }}
          className={`${css.field} lining-nums ${wide ? "w-full" : type === "text" ? "w-[11rem]" : ""}`} />
      </div>
      {note ? <p className={TYPE.meta}>{note}</p> : null}
    </div>
  );
}

export function Disclosure({ title, summary, children, open: first = false }: { title: ReactNode; summary?: ReactNode; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(first);
  const id = useId();
  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`${PLAIN} flex min-h-[3.25rem] w-full items-center gap-3 py-2`}>
        <span className="min-w-0 flex-1"><span className={`block ${TYPE.body}`}>{title}</span>{summary ? <span className={`block ${TYPE.meta}`}>{summary}</span> : null}</span>
        <Icon name={open ? "up" : "down"} className="size-[1.125rem] text-ink-soft" />
      </button>
      <div id={id} hidden={!open} className="pb-4">{children}</div>
    </div>
  );
}

export function TextLink({ children, onPress, className = "" }: { children: ReactNode; onPress: () => void; className?: string }) {
  return <button type="button" onClick={onPress} className={`${PLAIN} inline-flex min-h-(--tap) items-center gap-0.5 font-medium ${TYPE.secondary} text-ink! ${className}`}>{children}<Chevron /></button>;
}

/** Six states, six shapes. Colour only repeats what the shape and the word already say. */
export function StateGlyph({ level, className = "size-[1.25rem]" }: { level: Level; className?: string }) {
  const line = { fill: "none", stroke: "var(--color-ink)", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 20 20" className={`shrink-0 ${className}`} aria-hidden="true">
      {level === "confirmed" ? <><circle cx="10" cy="10" r="8" fill="var(--color-ink)" /><path d="M6.4 10.4l2.5 2.5 4.8-5.4" {...line} stroke="var(--color-surface)" /></> : null}
      {level === "concern" ? <><circle cx="10" cy="10" r="9" fill="var(--color-butter)" /><path d="M10 5.4v5.4M10 14.2v.1" {...line} strokeWidth={2} /></> : null}
      {level === "partial" ? <><path d="M10 2a8 8 0 000 16z" fill="var(--color-ink)" /><circle cx="10" cy="10" r="8" {...line} /></> : null}
      {level === "missing" ? <circle cx="10" cy="10" r="8" {...line} strokeDasharray="2.4 3.2" /> : null}
      {level === "none" ? <><circle cx="10" cy="10" r="8" {...line} /><path d="M6.6 10h6.8" {...line} /></> : null}
      {level === "sample" ? <path d="M7 4L4 7v6l3 3M13 4l3 3v6l-3 3" {...line} /> : null}
    </svg>
  );
}
export function State({ level }: { level: Level }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${TYPE.secondary} text-ink!`}><StateGlyph level={level} className="size-[1.0625rem]" />{LEVEL_LABEL[level]}</span>;
}

export function Bottles({ ids, className = "" }: { ids: string[]; className?: string }) {
  return <span className={`inline-flex shrink-0 items-end ${className}`} aria-hidden="true">{ids.slice(0, 3).map((id) => <ProductSlot key={id} id={id} className="-ml-2.5 h-[2.75rem]! w-[2.25rem]! first:ml-0" />)}</span>;
}

/** Text with its source numbers. */
export function Lines({ parts, className = "" }: { parts: P[]; className?: string }) {
  return (
    <>
      {parts.map((p) => (
        <p key={p.t} className={`mt-2 first:mt-0 ${className}`}>
          {p.t.slice(0, -2)}
          <span className="whitespace-nowrap">{p.t.slice(-2)}
          {p.unverified ? <span className={`ml-1.5 ${css.unverified} ${TYPE.meta}`}>未核对</span> : null}
          {p.s ? <span className="ml-1 align-[0.25em] text-[0.75rem] leading-none text-ink-soft lining-nums"><span className="sr-only">来源 </span>{p.s.join(" ")}</span> : null}</span>
        </p>
      ))}
    </>
  );
}

export function Marker({ children, color = "blue" }: { children: ReactNode; color?: "blue" | "butter" | "pink" }) {
  return <span className={css.marker} style={{ "--marker": `var(--color-${color})` } as CSSProperties}>{children}</span>;
}

/** A native modal dialog: focus moves in, Escape closes, focus returns. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={id} className={css.sheet} onClose={() => { if (open) onClose(); }} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="px-5 pt-3 pb-[max(env(safe-area-inset-bottom),1.75rem)]">
        <div className="flex items-start justify-between gap-4">
          <h2 id={id} className={`${HEAD} pt-2.5`}>{title}</h2>
          <button type="button" onClick={onClose} className={`${PLAIN} -mr-1 min-h-(--tap) min-w-(--tap) shrink-0 text-right! ${TYPE.secondary} text-ink!`}>完成</button>
        </div>
        <div className={`mt-2 ${TYPE.body}`}>{children}</div>
      </div>
    </dialog>
  );
}
