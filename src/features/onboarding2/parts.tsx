"use client";
// Building blocks of the revised flow. Flat, white, sans; hairlines only between list rows.
import { useState, type ReactNode } from "react";
import { PenCheckMark, StatusMark } from "@/components/ui";
import { COPY, TYPE } from "./content";

const PEN = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function Icon({ name, className = "size-6" }: { name: "back" | "camera" | "plus" | "sunrise" | "moon" | "arrow"; className?: string }) {
  const d = {
    back: "M15 5l-7 7 7 7",
    camera: "M3.5 8.5h3.2l1.6-2.5h7.4l1.6 2.5h3.2v10.5h-17z M12 16.6a3.3 3.3 0 100-6.6 3.3 3.3 0 000 6.6z",
    plus: "M12 5v14M5 12h14",
    sunrise: "M3 18h18 M7 18a5 5 0 0110 0 M12 6v3 M4.6 10.6l2 2 M19.4 10.6l-2 2",
    moon: "M19 14.5A8 8 0 019.5 5a7.5 7.5 0 109.5 9.5z",
    arrow: "M4 12h15 M14 7l5 5-5 5",
  }[name];
  return <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false" {...PEN}><path d={d} /></svg>;
}

/** The one demo-mode indicator: a small tag; one short line on tap. */
function DemoTag({ open, toggle }: { open: boolean; toggle: () => void }) {
  return (
    <button type="button" aria-expanded={open} onClick={toggle} className="flex min-h-(--tap) items-center rounded-flat border-0 bg-transparent px-1">
      <StatusMark status="sample">{COPY.demo.tag}</StatusMark>
    </button>
  );
}

/** One screen: back chevron, the demo tag and "n / 3" on top; the body; one primary action that stays in reach. */
export function Frame({ stage, onBack, footer, children }: { stage: 1 | 2 | 3 | null; onBack?: () => void; footer: ReactNode; children: ReactNode }) {
  const [demo, setDemo] = useState(false);
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-5 pt-[max(env(safe-area-inset-top),8px)]">
        <div className="flex min-h-(--tap) items-center justify-between">
          {onBack ? (
            <button type="button" aria-label={COPY.back} onClick={onBack} className="-ml-3 flex size-(--tap) items-center justify-center rounded-flat border-0 bg-transparent">
              <Icon name="back" />
            </button>
          ) : <span />}
          <div className="flex items-center gap-2">
            <DemoTag open={demo} toggle={() => setDemo(!demo)} />
            {stage ? <span aria-label={COPY.stage(stage)} className={`${TYPE.secondary} lining-nums`}>{stage} / 3</span> : null}
          </div>
        </div>
        <p role="status" className={`${TYPE.meta} text-right`}>{demo ? COPY.demo.line : ""}</p>
      </header>
      <div className="flex flex-1 flex-col px-5 pt-3 pb-8">{children}</div>
      <footer className="sticky bottom-0 bg-surface px-5 pt-2 pb-[max(env(safe-area-inset-bottom),16px)]">{footer}</footer>
    </div>
  );
}

export const PRIMARY = `flex min-h-[3.5rem] w-full items-center justify-center gap-2 rounded-flat border-0 bg-ink px-5 text-surface ${TYPE.button}`;

export function Primary({ children, onPress }: { children: ReactNode; onPress: () => void }) {
  return <button type="button" onClick={onPress} className={PRIMARY}>{children}</button>;
}

const QUIET = `inline-flex min-h-(--tap) min-w-(--tap) items-center gap-1 rounded-flat border-0 bg-transparent p-0 ${TYPE.secondary}`;

/** A quiet text option. */
export function Quiet({ children, onPress, underline, className = "" }: { children: ReactNode; onPress: () => void; underline?: boolean; className?: string }) {
  return <button type="button" onClick={onPress} className={`${QUIET} ${underline ? "underline decoration-1 underline-offset-4" : ""} ${className}`}>{children}</button>;
}

/** A quiet option that opens the photo picker. The photo stays in memory on this device. */
export function QuietFile({ children, onPick }: { children: ReactNode; onPick: (file: File) => void }) {
  return (
    <label className={`${QUIET} cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink`}>
      {children}
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ""; }} />
    </label>
  );
}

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
            className={`min-h-[3rem] flex-1 rounded-flat border-(length:--hairline) px-1 whitespace-nowrap ${TYPE.body} ${on ? "border-ink bg-ink font-medium text-surface outline-offset-[-5px] outline-surface" : "border-line-soft bg-surface"}`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** A row of a sheet: one choice, the chosen one ticked. */
export function PickRow({ children, selected, onPress }: { children: ReactNode; selected: boolean; onPress: () => void }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onPress}
      className={`flex min-h-[3.25rem] w-full items-center justify-between rounded-flat border-0 border-b-(length:--hairline) border-line-soft bg-transparent p-0 text-left ${TYPE.body} ${selected ? "font-medium" : ""}`}>
      {children}
      {selected ? <PenCheckMark state="taken" className="size-9" /> : null}
    </button>
  );
}

/** Minus, the number, plus: the amount the person actually takes each time. */
export function Stepper({ label, value, unit, onChange }: { label: string; value: number; unit: string; onChange: (n: number) => void }) {
  const btn = `size-(--tap) rounded-flat border-(length:--hairline) border-ink bg-surface leading-none ${TYPE.question}`;
  return (
    <div role="group" aria-label={label} className="flex items-center gap-4">
      <button type="button" aria-label={COPY.routine.less} onClick={() => onChange(Math.max(1, value - 1))} className={btn}>−</button>
      <span aria-live="polite" className={`min-w-[3.5em] text-center ${TYPE.question} lining-nums`}>{value} {unit}</span>
      <button type="button" aria-label={COPY.routine.more} onClick={() => onChange(Math.min(9, value + 1))} className={btn}>+</button>
    </div>
  );
}
