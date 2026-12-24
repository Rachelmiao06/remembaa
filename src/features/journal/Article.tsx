"use client";
// The page of one supplement under the Journal: the way back, then the one page every supplement has (src/features/detail/Detail.tsx).
import { Detail } from "@/features/detail/Detail";
import type { DetailAt } from "@/features/detail/marks";
import { css, Icon, Page, PLAIN, TYPE } from "@/features/secondary/controls";
import { routineItem } from "@/lib/day";
import type { State } from "@/lib/store";
import { ITEM, T } from "./content";

export function Article({ s, id, today, onBack, openCalendar, openHealth, at }: {
  s: State; id: string; today: string | null; onBack: () => void; openCalendar: () => void; openHealth?: () => void; at?: DetailAt;
}) {
  if (!s.items[id] || s.items[id].custom && !routineItem(s, id)) return <Page title={ITEM.missing} back={T.title} onBack={onBack} lead={ITEM.missingLead}>{null}</Page>;
  return (
    <div className={`px-5 pt-[env(safe-area-inset-top)] pb-14 ${css.root}`}>
      <button type="button" onClick={onBack} className={`${PLAIN} -ml-1.5 inline-flex min-h-(--tap) min-w-(--tap) items-center ${TYPE.secondary}`}><Icon name="left" className="size-[1.25rem]" />{T.title}</button>
      <Detail as="h1" {...{ s, id, today, at, openCalendar, openHealth }} onGone={onBack} />
    </div>
  );
}
