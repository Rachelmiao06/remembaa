"use client";
// Small building blocks shared by the onboarding steps. Flat, hairlines, no radius.
import type { ReactNode } from "react";
import { PenCheckMark, StatusMark, TextAction } from "@/components/ui";
import { COPY } from "./content";

/** One step: back and the sample mark on top, the hairline progress, the body, and a footer that stays in reach. */
export function Frame({ progress, onBack, aside, footer, children }: {
  progress: number | null; onBack?: () => void; aside?: ReactNode; footer?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-5 pt-[max(env(safe-area-inset-top),8px)]">
        <div className="flex min-h-(--tap) items-center justify-between gap-4">
          {onBack ? <TextAction onPress={onBack} underline={false}><span aria-hidden="true" className="mr-1">‹</span>{COPY.back}</TextAction> : <span />}
          {aside ?? <StatusMark status="sample">{COPY.sample}</StatusMark>}
        </div>
        {progress === null ? null : (
          <div role="progressbar" aria-label="进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}
            className="relative h-[13px]">
            <span className="absolute inset-x-0 top-[6px] border-t-(length:--hairline) border-line-soft" />
            <span className="absolute left-0 top-[6px] border-t-(length:--rule) border-ink transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${progress * 100}%` }} />
            <span className="absolute top-0 size-[13px] -translate-x-1/2 rounded-dot border-(length:--rule) border-ink bg-surface transition-[left] duration-300 motion-reduce:transition-none" style={{ left: `${progress * 100}%` }} />
          </div>
        )}
      </header>
      <div className="flex-1 px-5 pt-9 pb-10">{children}</div>
      {footer ? (
        <footer className="sticky bottom-0 border-t-(length:--hairline) border-ink bg-surface px-5 pt-3 pb-[max(env(safe-area-inset-bottom),14px)]">{footer}</footer>
      ) : null}
    </div>
  );
}

export function Headline({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-[40px] leading-[1.15] font-black text-balance">{children}</h1>
      {sub ? <p className="mt-4 max-w-[19em] text-ink-soft">{sub}</p> : null}
    </div>
  );
}

const PRIMARY = "flex min-h-[56px] w-full items-center justify-center rounded-flat border-0 bg-ink px-5 font-display text-lede font-black text-surface";

/** The one primary action of a step: a flat ink block. */
export function Primary({ children, onPress }: { children: ReactNode; onPress: () => void }) {
  return <button type="button" onClick={onPress} className={PRIMARY}>{children}</button>;
}

/** A primary or quiet action that opens the camera or the photo picker. The photo never leaves the device. */
export function FilePick({ children, onPick, primary }: { children: ReactNode; onPick: (file: File) => void; primary?: boolean }) {
  return (
    <label className={`cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${primary ? PRIMARY : "inline-flex min-h-(--tap) items-center underline decoration-1 underline-offset-[5px]"}`}>
      {children}
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ""; }} />
    </label>
  );
}

/** A large tappable line in a hairline list. The chosen one gets the pen tick. */
export function ChoiceRow({ title, sub, selected, onPress }: { title: ReactNode; sub?: ReactNode; selected?: boolean; onPress: () => void }) {
  return (
    <button type="button" aria-pressed={!!selected} onClick={onPress}
      className="flex min-h-[72px] w-full items-center justify-between gap-3 rounded-flat border-0 border-t-(length:--hairline) border-ink bg-transparent py-3 text-left last:border-b-(length:--hairline)">
      <span>
        <span className="block font-display text-name font-black">{title}</span>
        {sub ? <span className="mt-0.5 block text-ink-soft">{sub}</span> : null}
      </span>
      {selected ? <PenCheckMark state="taken" /> : <span aria-hidden="true" className="type-latin pr-3 text-lede">→</span>}
    </button>
  );
}

/** Two or three short answers side by side. The chosen one is set in ink. */
export function Options<T extends string>({ label, value, options, onPick }: {
  label: string; value: T | null; options: { value: T; label: string }[]; onPick: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="mt-3 flex border-(length:--rule) border-ink">
      {options.map((o, i) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onPick(o.value)}
          className={`min-h-[52px] flex-1 rounded-flat border-0 px-2 font-medium -outline-offset-4 ${i > 0 ? "border-l-(length:--rule) border-ink" : ""} ${value === o.value ? "bg-ink text-surface outline-surface" : "bg-surface"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Minus, the number, plus. For the amount the person actually takes each time. */
export function Stepper({ label, value, unit, onChange }: { label: string; value: number; unit: string; onChange: (n: number) => void }) {
  const btn = "size-(--tap) rounded-flat border-(length:--rule) border-ink bg-surface font-display text-lede leading-none";
  return (
    <div role="group" aria-label={label} className="flex items-center gap-4">
      <button type="button" aria-label="少一点" onClick={() => onChange(Math.max(1, value - 1))} className={btn}>−</button>
      <span aria-live="polite" className="min-w-[3.2em] text-center"><span className="font-display text-amount lining-nums">{value}</span> {unit}</span>
      <button type="button" aria-label="多一点" onClick={() => onChange(Math.min(9, value + 1))} className={btn}>+</button>
    </div>
  );
}

/** A text field on a single ink line. */
export const FIELD = "min-h-(--tap) w-full rounded-flat border-0 border-b-(length:--rule) border-ink bg-transparent px-0 py-1 font-display text-name font-black placeholder:font-normal placeholder:text-ink-soft";

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`type-kicker ${className}`}>{children}</p>;
}
