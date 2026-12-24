"use client";
// The kit of the product's own screens: type scale, pen icons and the shell with its tab bar.
// Sizes are in rem so larger system text scales them. The families behind the roles are tokens in src/app/globals.css.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { Highlighter, Sheet, TAB_LABELS, type SheetProps, type TabId } from "@/components/ui";
import { sheepMoves, textScale } from "@/lib/profile";
import { useStore } from "@/lib/store";

export const TYPE = {
  /** The greeting. */
  hello: "font-brand text-[1.875rem] leading-[1.15] font-bold", // 30px
  /** The title of a page. */
  title: "font-name text-[1.75rem] leading-[1.2] font-medium", // 28px
  /** The day of the month the sheep stands on. */
  date: "font-brand text-[5.5rem] leading-[0.8] font-bold tracking-[-0.04em] lining-nums", // 88px
  /** The name of the Journal, on its own page. */
  masthead: "font-brand text-[2.875rem] leading-[1.1] font-black", // 46px
  /** A section of Today or the Journal. */
  heading: "font-brand text-[1.5rem] leading-[1.3] font-black", // 24px
  section: "font-name text-[1.25rem] leading-[1.3] font-medium", // 20px
  time: "font-numeral text-[1.4375rem] leading-none font-medium lining-nums tabular-nums", // 23px
  /** The time of a group on Today, and of the one on top. */
  slot: "font-brand text-[1.5625rem] leading-[1.3] font-bold lining-nums tabular-nums", // 25px
  slotTop: "font-brand text-[2.125rem] leading-[1.2] font-bold lining-nums tabular-nums", // 34px
  /** A supplement in a list of its own. */
  item: "font-name text-[1.1875rem] leading-[1.3] font-medium", // 19px
  name: "font-name text-[1.125rem] leading-[1.3] font-medium", // 18px
  body: "font-body text-[1.0625rem] leading-[1.5] font-normal", // 17px
  secondary: "font-body text-[0.9375rem] leading-[1.45] font-normal text-ink-soft", // 15px
  meta: "font-body text-[0.875rem] leading-[1.4] font-normal text-ink-soft", // 14px
  /** What the sheep says. */
  voice: "font-voice text-[1.0625rem] leading-none font-medium", // 17px
} as const;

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
  look: "M10.8 17a6.2 6.2 0 100-12.4 6.2 6.2 0 000 12.4z M15.3 15.3l4.7 4.7",
  /** An open book: there is an explanation to read. Used for nothing else. */
  book: "M12 7.2C10.2 5.7 7.6 5.2 4 5.5v12.2c3.5-.3 6.1.2 8 1.7 M12 7.2c1.8-1.5 4.4-2 8-1.7v12.2c-3.5-.3-6.1.2-8 1.7 M12 7.2v12.2",
  person: "M12 12a3.6 3.6 0 100-7.2 3.6 3.6 0 000 7.2z M5 19.5c.8-3.4 3.5-5 7-5s6.2 1.6 7 5",
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "size-[1.375rem]" }: { name: IconName; className?: string }) {
  return <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false" {...PEN}><path d={ICONS[name]} /></svg>;
}

/** A quiet text button, 44px tall. `tight` keeps the tap height without growing the line it sits in; `plain` drops the underline when a chevron follows. */
export function Quiet({ children, onPress, tight, plain, expanded, controls, className = "" }: { children: ReactNode; onPress: () => void; tight?: boolean; plain?: boolean; /** For one that opens a part of the page. */ expanded?: boolean; controls?: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-expanded={expanded}
      aria-controls={controls}
      className={`inline-flex min-h-(--tap) min-w-(--tap) items-center gap-0.5 rounded-flat border-0 bg-transparent p-0 text-ink ${plain ? "" : "underline decoration-1 underline-offset-4"} ${tight ? "-my-3" : ""} ${TYPE.secondary} ${className}`}
    >
      {children}
    </button>
  );
}

/** The same quiet look for a link. It stays inside the app, so nothing kept in memory is lost on the way. */
export function QuietLink({ children, href, onPress, plain, className = "" }: { children: ReactNode; href: string; onPress?: () => void; plain?: boolean; className?: string }) {
  return (
    <Link href={href} onClick={onPress} className={`inline-flex min-h-(--tap) items-center gap-0.5 ${plain ? "" : "underline decoration-1 underline-offset-4"} ${TYPE.secondary} text-ink! ${className}`}>
      {children}
    </Link>
  );
}

/** The shared bottom sheet, with its title in the section size. */
export function CalmSheet({ title, children, ...rest }: SheetProps) {
  return (
    <Sheet {...rest} title={<span className={`block ${TYPE.section}`}>{title}</span>}>
      <div className={TYPE.body}>{children}</div>
    </Sheet>
  );
}

const TABS: { id: TabId; href: string }[] = [
  { id: "today", href: "/" },
  { id: "journal", href: "/journal" },
];

/*
 * The sub-views and sheets borrowed from the earlier screens were drawn with poster-size headings.
 * Inside this shell the size tokens they read are set to the scale of TYPE.
 */
const SCALE = {
  "--text-amount-now": "1.875rem",
  "--text-amount-now--line-height": "1.25",
  "--text-section-no": "3.375rem",
  "--text-amount": "1.75rem",
  "--text-head": "1.25rem",
  "--text-head--line-height": "1.3",
  "--text-tab": "1.0625rem",
  "--text-name": "1.125rem",
  "--text-name--line-height": "1.3",
  "--text-lede": "1.125rem",
} as CSSProperties;

/** Phone-width column with the two tabs: 今天 at /, 我的手记 at /journal. Flows pass tab={null}. */
export function Shell2({ tab, children }: { tab: TabId | null; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  /* 小羊动一动 is off: every decorative motion inside looks for this mark. */
  const { profile } = useStore();
  const still = !sheepMoves(profile);
  /* 文字大小: every size of the screens is in rem, so the root carries it. */
  const scale = textScale(profile);
  useEffect(() => { document.documentElement.style.fontSize = scale === 1 ? "" : `${scale * 100}%`; }, [scale]);
  /*
   * A page that is left stays in the document, hidden. A sheet still open in it would keep the next page
   * from being tapped at all, so leaving closes it (its own close event then resets the page's state).
   */
  useEffect(() => {
    const page = root.current;
    return () => page?.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close());
  }, []);
  return (
    <div ref={root} data-still={still ? "" : undefined} style={SCALE} className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface font-body text-ink">
      <main className="flex-1">{children}</main>
      {tab ? (
        <nav aria-label="主导航" className="sticky bottom-0 z-10 grid grid-cols-2 border-t-(length:--hairline) border-line-soft bg-surface pb-[env(safe-area-inset-bottom)]">
          {TABS.map((t) => {
            const on = t.id === tab;
            return (
              <Link
                key={t.id}
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-[3.75rem] items-center justify-center font-brand text-[1.0625rem] focus-visible:-outline-offset-4 ${on ? "font-black text-ink" : "font-normal text-ink-soft"}`}
              >
                {on ? <Highlighter tone="butter">{TAB_LABELS[t.id]}</Highlighter> : TAB_LABELS[t.id]}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}
