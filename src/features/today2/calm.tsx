"use client";
// The calm kit shared by /today-2 and /journal-2: type scale, pen icons and the shell with its own tab bar.
// Sizes are in rem so larger system text scales them. The serif (brand) is for one expressive line a screen.
import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { Sheet, TAB_LABELS, type SheetProps, type TabId } from "@/components/ui";
import { fontQuery, fontSetOf, type FontRole } from "./fonts";

/*
 * One class per type role. Each reads its custom property from the root wrapper (Shell2) and, when the
 * chosen set leaves the role out, falls back to the current stack. The date and the times share
 * --font-numeral; they differ only in what they fall back to. Font families themselves live in fonts.ts.
 */
export const FONT = {
  brand: "font-[family-name:var(--font-brand,var(--font-display))]",
  date: "font-[family-name:var(--font-numeral,var(--font-display))]",
  time: "font-[family-name:var(--font-numeral,var(--font-ui))]",
  name: "font-[family-name:var(--font-name,var(--font-ui))]",
  body: "font-[family-name:var(--font-body,var(--font-ui))]",
  voice: "font-[family-name:var(--font-voice,var(--font-ui))]",
} as const;

export const TYPE = {
  /** The one serif line of a screen: the greeting on Today, the title on Journal. */
  title: `${FONT.brand} text-[1.875rem] leading-[1.2] font-bold`, // 30px
  /** The day of the month the sheep stands on. */
  date: `${FONT.date} text-[3.375rem] leading-none font-black tracking-index lining-nums`, // 54px
  section: `${FONT.body} text-[1.25rem] leading-[1.3] font-medium`, // 20px
  time: `${FONT.time} text-[1.4375rem] leading-none font-medium lining-nums tabular-nums`, // 23px
  /** A time inside a one-line group. */
  timeSmall: `${FONT.time} text-[1.125rem] leading-[1.3] font-medium lining-nums tabular-nums`, // 18px
  name: `${FONT.name} text-[1.125rem] leading-[1.3] font-medium`, // 18px
  body: `${FONT.body} text-[1.0625rem] leading-[1.5] font-normal`, // 17px
  secondary: `${FONT.body} text-[0.9375rem] leading-[1.45] font-normal text-ink-soft`, // 15px
  meta: `${FONT.body} text-[0.875rem] leading-[1.4] font-normal text-ink-soft`, // 14px
  /** What the sheep says. */
  voice: `${FONT.voice} text-[0.9375rem] leading-none font-medium`, // 15px
} as const;

const onUrl = (run: () => void) => { window.addEventListener("popstate", run); return () => window.removeEventListener("popstate", run); };
/** The page's query string. "" on the server and in the first frame, so both draw the same. */
export function useSearch(): string {
  return useSyncExternalStore(onUrl, () => window.location.search, () => "");
}

const ROLES: FontRole[] = ["brand", "numeral", "name", "body", "voice"];

const PEN = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const ICONS = {
  calendar: "M4.5 6.5h15v13h-15z M4.5 10.5h15 M8.5 4v4 M15.5 4v4",
  left: "M14.5 6l-6 6 6 6",
  right: "M9.5 6l6 6-6 6",
  down: "M6 9.5l6 6 6-6",
  up: "M6 14.5l6-6 6 6",
  plus: "M12 5.5v13 M5.5 12h13",
  heart: "M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0112 7.9a3.9 3.9 0 017 2.2c0 5.1-7 9.4-7 9.4z",
  bell: "M6.5 16.5V11a5.5 5.5 0 0111 0v5.5l1.5 2h-14z M10.5 21h3",
  person: "M12 12a3.6 3.6 0 100-7.2 3.6 3.6 0 000 7.2z M5 19.5c.8-3.4 3.5-5 7-5s6.2 1.6 7 5",
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "size-[1.375rem]" }: { name: IconName; className?: string }) {
  return <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false" {...PEN}><path d={ICONS[name]} /></svg>;
}

/** A quiet text button, 44px tall. `tight` keeps the tap height without growing the line it sits in; `plain` drops the underline when a chevron follows. */
export function Quiet({ children, onPress, tight, plain, className = "" }: { children: ReactNode; onPress: () => void; tight?: boolean; plain?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onPress}
      className={`inline-flex min-h-(--tap) min-w-(--tap) items-center gap-0.5 rounded-flat border-0 bg-transparent p-0 text-ink ${plain ? "" : "underline decoration-1 underline-offset-4"} ${tight ? "-my-3" : ""} ${TYPE.secondary} ${className}`}
    >
      {children}
    </button>
  );
}

/** The shared bottom sheet, with its title set in the calm sans. */
export function CalmSheet({ title, children, ...rest }: SheetProps) {
  return (
    <Sheet {...rest} title={<span className={`block ${TYPE.section}`}>{title}</span>}>
      <div className={TYPE.body}>{children}</div>
    </Sheet>
  );
}

const TABS: { id: TabId; href: string }[] = [
  { id: "today", href: "/today-2" },
  { id: "journal", href: "/journal-2" },
];

/** Phone-width column with the calm tab bar: 今天 goes to /today-2, 我的手记 to /journal-2. Flows pass tab={null}. */
export function Shell2({ tab, children }: { tab: TabId | null; children: ReactNode }) {
  const search = useSearch();
  const set = fontSetOf(new URLSearchParams(search).get("font"));
  const keep = fontQuery(search);
  /* The five role properties. Only the roles the set names are written; the rest fall back in FONT. */
  const roles = Object.fromEntries(ROLES.flatMap((r) => (set.stacks[r] ? [[`--font-${r}`, set.stacks[r]]] : []))) as CSSProperties;
  /* Screens borrowed from the current Today and Journal read the shared tokens, so inside the wrapper those follow the set too. */
  const tokens = {
    ...(set.stacks.body ? { "--font-ui": "var(--font-body)" } : {}),
    ...(set.stacks.brand ? { "--font-display": "var(--font-brand)" } : {}),
  } as CSSProperties;
  return (
    <div style={roles} className="contents">
    {set.faces ? <style>{set.faces}</style> : null}
    <div style={tokens} className={`mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface ${FONT.body} text-ink`}>
      <main className="flex-1">{children}</main>
      {tab ? (
        <nav aria-label="主导航" className="sticky bottom-0 z-10 grid grid-cols-2 border-t-(length:--hairline) border-line-soft bg-surface pb-[env(safe-area-inset-bottom)]">
          {TABS.map((t) => {
            const on = t.id === tab;
            return (
              <Link
                key={t.id}
                href={`${t.href}${keep}`}
                aria-current={on ? "page" : undefined}
                className={`relative flex min-h-[3.75rem] items-center justify-center focus-visible:-outline-offset-4 ${TYPE.body} ${
                  on ? "font-medium text-ink after:absolute after:bottom-[0.625rem] after:left-1/2 after:w-8 after:-translate-x-1/2 after:border-t-(length:--rule) after:border-ink after:content-['']" : "text-ink-soft"
                }`}
              >
                {TAB_LABELS[t.id]}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </div>
    </div>
  );
}
