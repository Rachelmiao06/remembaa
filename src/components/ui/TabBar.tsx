import { Sheep } from "./Sheep";

export type TabId = "today" | "journal";

export const TAB_LABELS: Record<TabId, string> = { today: "今天", journal: "我的手记" };

const TABS: TabId[] = ["today", "journal"];

export type TabBarProps = {
  current: TabId;
  onSelect?: (tab: TabId) => void;
  /** The sheep holds the indicator over the current tab, in place of the rule. */
  lifted?: boolean;
  labels?: Partial<Record<TabId, string>>;
  className?: string;
};

/** The only permanent navigation: Today and Journal. */
export function TabBar({ current, onSelect, lifted = false, labels, className = "" }: TabBarProps) {
  return (
    <nav aria-label="主导航" className={`relative grid h-[88px] grid-cols-2 border-t-(length:--rule) border-ink bg-surface ${className}`}>
      {TABS.map((tab) => {
        const on = tab === current;
        return (
          <button
            key={tab}
            type="button"
            aria-current={on ? "page" : undefined}
            onClick={() => onSelect?.(tab)}
            className={`relative flex flex-col items-center justify-start rounded-flat border-0 bg-transparent pt-[18px] text-center font-display text-tab leading-normal focus-visible:-outline-offset-4 ${
              on
                ? `font-black text-ink ${lifted ? "" : "before:absolute before:-top-[3px] before:left-1/2 before:-ml-[32px] before:w-[64px] before:border-t-(length:--bar) before:border-ink before:content-['']"}`
                : "font-normal text-ink-soft"
            }`}
          >
            {labels?.[tab] ?? TAB_LABELS[tab]}
          </button>
        );
      })}
      {lifted ? (
        <Sheep
          pose="lift"
          className={`pointer-events-none absolute bottom-full -mb-1 h-[107px] w-[128px] -translate-x-1/2 ${current === "today" ? "left-1/4" : "left-3/4"}`}
        />
      ) : null}
    </nav>
  );
}
