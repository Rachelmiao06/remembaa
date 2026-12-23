"use client";
// Small pieces the Journal needs that the shared kit does not have yet (see the builder's report).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StatusMark, TextAction } from "@/components/ui";
import { dateKey } from "@/lib/intake";
import { onWake } from "@/lib/wake";
import { T } from "./content";

/** Today's date, read after the first frame so server and browser render the same thing. */
export function useToday(): string | null {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setToday(dateKey(new Date()));
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    const stop = onWake(tick);
    return () => { window.clearTimeout(first); window.clearInterval(timer); stop(); };
  }, []);
  return today;
}

/** The clock, to the minute, read after the first frame. null until then. */
export function useClock(): { date: string; time: string } | null {
  const [now, setNow] = useState<{ date: string; time: string } | null>(null);
  useEffect(() => {
    const tick = () => setNow((old) => {
      const d = new Date();
      const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      const date = dateKey(d);
      return old && old.date === date && old.time === time ? old : { date, time };
    });
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    const stop = onWake(tick);
    return () => { window.clearTimeout(first); window.clearInterval(timer); stop(); };
  }, []);
  return now;
}

/** A sub-view: the way back on top, and focus moved to its heading when it opens. */
export function SubView({ onBack, meta, children }: { onBack: () => void; meta?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); }, []);
  return (
    <div ref={ref} className="pb-10">
      <div className="flex min-h-(--tap) items-center justify-between px-5">
        <TextAction onPress={onBack} underline={false}>{T.back}</TextAction>
        {meta ? <span className="type-latin">{meta}</span> : null}
      </div>
      {children}
    </div>
  );
}

export function ViewTitle({ kicker, children }: { kicker?: string; children: ReactNode }) {
  return (
    <header className="px-5 pt-[22px] text-center">
      {kicker ? <p className="type-kicker">{kicker}</p> : null}
      <h1 tabIndex={-1} className="mt-4 font-display text-amount-now leading-[1.1] font-black tracking-[.01em] outline-none!">{children}</h1>
    </header>
  );
}

/** A flat choice. Selected is ink on paper reversed; nothing is coloured. */
export function Choice({ on, onPress, children, className = "" }: { on: boolean; onPress: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onPress}
      className={`min-h-(--tap) rounded-flat border-(length:--rule) border-ink px-4 font-ui text-body ${on ? "bg-ink text-surface" : "bg-surface text-ink"} ${className}`}
    >
      {children}
    </button>
  );
}

export function Choices({ label, children }: { label: string; children: ReactNode }) {
  return <div role="group" aria-label={label} className="mt-2 flex flex-wrap gap-2">{children}</div>;
}

export const INPUT = "min-h-(--tap) w-full rounded-flat border-(length:--rule) border-ink bg-surface px-3 font-ui text-body text-ink";

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="mt-5 block">
      <span className="block font-medium">{label}</span>
      {hint ? <span className="block text-small text-ink-soft">{hint}</span> : null}
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

/** A numbered or plain block inside a sub-view, with the hairline head of the article. */
export function Block({ title, meta, children, className = "" }: { title: string; meta?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`px-5 pt-[30px] ${className}`}>
      <div className="flex items-baseline justify-between border-b-(length:--hairline) border-ink pb-[10px]">
        <h2 className="font-display text-head font-black">{title}</h2>
        {meta ? <span className="type-latin text-ink-soft">{meta}</span> : null}
      </div>
      {children}
    </section>
  );
}

const LINK = "-my-[10px] inline-block py-[10px] underline decoration-1 underline-offset-[4px]";

/** A web page becomes a link. A path inside the project is only named. */
export function Source({ source, unverified }: { source: { name: string; url: string }; unverified?: boolean }) {
  const web = /^https?:\/\//.test(source.url);
  return (
    <p className="mt-1 text-small text-ink-soft">
      来源：{web ? <a href={source.url} target="_blank" rel="noreferrer" className={LINK}>{source.name}</a> : source.name}
      {unverified ? <> <StatusMark status="unverified">还没核对</StatusMark></> : null}
    </p>
  );
}


/** Where a picture would be, for a supplement that has none. An empty dashed frame, never a stand-in bottle. */
export function NoPicture({ size = "row", className = "" }: { size?: "row" | "feature"; className?: string }) {
  return <span role="img" aria-label="没有图片" className={`inline-block shrink-0 border-(length:--hairline) border-dashed border-ink-soft ${size === "row" ? "h-[72px] w-[52px]" : "h-[132px] w-[88px]"} ${className}`} />;
}
