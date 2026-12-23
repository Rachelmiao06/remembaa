"use client";
// Building blocks of the revised flow. Flat, white, sans; hairlines only between list rows.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PenCheckMark } from "@/components/ui";
import { COPY, TYPE } from "./content";

const PEN = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function Icon({ name, className = "size-6" }: { name: "back" | "camera" | "plus" | "sunrise" | "moon" | "arrow" | "down" | "search" | "close" | "image" | "pen" | "minus"; className?: string }) {
  const d = {
    back: "M15 5l-7 7 7 7",
    camera: "M3.5 8.5h3.2l1.6-2.5h7.4l1.6 2.5h3.2v10.5h-17z M12 16.6a3.3 3.3 0 100-6.6 3.3 3.3 0 000 6.6z",
    plus: "M12 5v14M5 12h14",
    sunrise: "M3 18h18 M7 18a5 5 0 0110 0 M12 6v3 M4.6 10.6l2 2 M19.4 10.6l-2 2",
    moon: "M19 14.5A8 8 0 019.5 5a7.5 7.5 0 109.5 9.5z",
    arrow: "M4 12h15 M14 7l5 5-5 5",
    down: "M6 9l6 6 6-6",
    search: "M11 17.5a6.5 6.5 0 100-13 6.5 6.5 0 000 13z M15.8 15.8L20 20",
    close: "M7 7l10 10M17 7L7 17",
    image: "M4 5.5h16v13H4z M4 15.5l4.5-4 3.5 3 3-2.5 5 4 M15.5 9.6v.1",
    pen: "M5 19l1-4L16.5 4.5l3 3L9 18z M14.5 6.5l3 3",
    minus: "M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17z M8.5 12h7",
  }[name];
  return <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false" {...PEN}><path d={d} /></svg>;
}

/**
 * One screen: back chevron, "n / 3" on top; the body; one primary action that stays in reach.
 * Nothing is drawn over the body: no fade, no overlay. The footer is opaque and ends in a hairline while
 * more lies below, and the page's scroll padding is the footer's real height, so anything brought into
 * view (by focus, the keyboard, or scrollIntoView) stops clear of it.
 */
export function Frame({ stage, onBack, footer, children }: { /** Left out: a screen of its own, outside the three steps. */ stage?: 1 | 2 | 3 | "last"; onBack?: () => void; footer: ReactNode; children: ReactNode }) {
  const [more, setMore] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const check = () => {
      if (!end.current || !foot.current) return;
      setMore(end.current.getBoundingClientRect().top > foot.current.getBoundingClientRect().top + 4);
      root.style.scrollPaddingBottom = `${foot.current.offsetHeight + 12}px`;
    };
    check();
    const watch = new ResizeObserver(check);
    watch.observe(document.body);
    watch.observe(foot.current!);
    window.addEventListener("scroll", check, { passive: true });
    return () => { watch.disconnect(); window.removeEventListener("scroll", check); root.style.scrollPaddingBottom = ""; };
  }, []);
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-5 pt-[max(env(safe-area-inset-top),8px)]">
        <div className="flex min-h-(--tap) items-center justify-between">
          {onBack ? (
            <button type="button" aria-label={COPY.back} onClick={onBack} className="-ml-3 flex size-(--tap) items-center justify-center rounded-flat border-0 bg-transparent">
              <Icon name="back" />
            </button>
          ) : <span />}
          {stage === undefined ? null : stage === "last"
            ? <span className={TYPE.secondary}>{COPY.last}</span>
            : <span aria-label={COPY.stage(stage)} className={`${TYPE.secondary} lining-nums`}>{stage} / 3</span>}
        </div>
      </header>
      <div className="flex flex-1 flex-col px-5 pt-3 pb-6 [@media(max-height:620px)]:pt-1">
        {children}
        <div ref={end} aria-hidden="true" />
      </div>
      <footer ref={foot} data-more={more || undefined} className={`sticky bottom-0 border-t-(length:--hairline) bg-surface px-5 pt-2 pb-[max(env(safe-area-inset-bottom),16px)] [@media(max-height:620px)]:pb-[max(env(safe-area-inset-bottom),10px)] ${more ? "border-line-soft" : "border-transparent"}`}>
        {footer}
      </footer>
    </div>
  );
}

/** One black pill, as on the other pages. Keyboard focus is the token ring, set off by a white gap. */
export const PRIMARY = `flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-pill border-0 bg-ink px-5 text-surface ${TYPE.button}`;

/** `dim` keeps the button reachable (it explains itself on tap) but shows there is nothing to confirm yet. */
export function Primary({ children, onPress, dim }: { children: ReactNode; onPress: () => void; dim?: boolean }) {
  return <button type="button" aria-disabled={dim || undefined} onClick={onPress} className={`${PRIMARY} ${dim ? "opacity-45" : ""}`}>{children}</button>;
}

/** The primary action when it opens the camera. The photo stays in memory on this device. */
export function PrimaryFile({ children, onPick }: { children: ReactNode; onPick: (file: File) => void }) {
  return (
    <label className={`${PRIMARY} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink`}>
      {children}
      <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ""; }} />
    </label>
  );
}

const QUIET = `inline-flex min-h-(--tap) min-w-(--tap) items-center gap-1.5 rounded-flat border-0 bg-transparent p-0 ${TYPE.secondary}`;

/** A quiet text option. */
export function Quiet({ children, onPress, underline, className = "" }: { children: ReactNode; onPress: () => void; underline?: boolean; className?: string }) {
  return <button type="button" onClick={onPress} className={`${QUIET} ${underline ? "underline decoration-1 underline-offset-4" : ""} ${className}`}>{children}</button>;
}

/** A quiet option that opens the photo picker. The photo stays in memory on this device. */
export function QuietFile({ children, onPick, capture, className = "" }: { children: ReactNode; onPick: (file: File) => void; capture?: boolean; className?: string }) {
  return (
    <label className={`${QUIET} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${className}`}>
      {children}
      <input type="file" accept="image/*" capture={capture ? "environment" : undefined} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ""; }} />
    </label>
  );
}

/** A choice: a light fill, and an ink outline when it is chosen. Never a colour. */
export const CHIP = "rounded-pill border-(length:--rule) text-ink";
export const CHIP_ON = "border-ink bg-surface font-medium";
export const CHIP_OFF = "border-transparent bg-paper";

/** Two or three equal buttons. Nothing is chosen until the person chooses; `onClear` lets a second tap undo. */
export function Segments<T extends string>({ label, value, options, onPick, onClear }: {
  label: string; value: T | null; options: readonly { value: T; label: string }[]; onPick: (v: T) => void; onClear?: () => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button key={o.value} type="button" aria-pressed={on} onClick={() => (on && onClear ? onClear() : onPick(o.value))}
            className={`min-h-[3rem] flex-1 px-1 whitespace-nowrap ${CHIP} ${on ? CHIP_ON : CHIP_OFF} ${TYPE.body}`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** A drawn tick box with this flow's own words for on and off. */
export function Tick({ on, label, onLabel, offLabel, onPress, id, disabled, className = "" }: {
  on: boolean; label: string; onLabel: string; offLabel: string; onPress: () => void; id?: string; disabled?: boolean; className?: string;
}) {
  return (
    <button type="button" role="checkbox" id={id} aria-checked={on} aria-label={`${label}，${on ? onLabel : offLabel}`} disabled={disabled} onClick={onPress}
      className={`block size-[48px] shrink-0 rounded-flat border-0 bg-transparent p-[2px] disabled:opacity-40 ${className}`}>
      <PenCheckMark state={on ? "taken" : "empty"} />
    </button>
  );
}

/**
 * A time of day in the app's own 24-hour text, whatever the browser language. The native field
 * lies over it, unseen, so a tap still opens the system picker.
 */
export function TimeField({ label, value, disabled, onChange }: { label: string; value: string; disabled?: boolean; onChange: (v: string) => void }) {
  return (
    <span className={`relative inline-flex min-h-(--tap) items-center gap-1 rounded-flat has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${TYPE.body} ${disabled ? "text-ink-soft" : ""}`}>
      <span aria-hidden="true" className="font-numeral text-[1.1875rem] lining-nums">{value}</span>
      <Icon name="down" className="size-4 text-ink-soft" />
      <input type="time" aria-label={label} value={value} disabled={disabled}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* no picker here: the field still takes typing */ } }}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default" />
    </span>
  );
}

/** Minus, the number, plus: the amount the person actually takes each time. */
export function Stepper({ label, value, unit, onChange }: { label: string; value: number; unit: string; onChange: (n: number) => void }) {
  const btn = `size-(--tap) rounded-pill border-0 bg-paper leading-none ${TYPE.question}`;
  return (
    <div role="group" aria-label={label} className="flex items-center gap-4">
      <button type="button" aria-label={COPY.routine.less} onClick={() => onChange(Math.max(1, value - 1))} className={btn}>−</button>
      <span aria-live="polite" className={`min-w-[3.5em] text-center ${TYPE.question} lining-nums`}>{value} {unit}</span>
      <button type="button" aria-label={COPY.routine.more} onClick={() => onChange(Math.min(9, value + 1))} className={btn}>+</button>
    </div>
  );
}
