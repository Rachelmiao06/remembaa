"use client";
import Link from "next/link";
import { Sheep, StatusMark, type SheepPose } from "@/components/ui";
import { T } from "@/features/today/content";
import { C, WEEKDAY_SHORT } from "./content";
import { Icon, Quiet, TYPE } from "./calm";

export type Header2Props = {
  /** YYYY-MM-DD, or "" before the clock is read. */
  date: string;
  isToday: boolean;
  onboarded: boolean;
  sample: boolean;
  greeting: string;
  summary: string;
  pose: SheepPose;
  /** The waiting sheep says "早!" only in the morning. */
  morning: boolean;
  onShift: (days: number) => void;
  onToday: () => void;
};

const POSE_BOX: Partial<Record<SheepPose, string>> = {
  wait: "h-[5.25rem] w-[4.9rem]",
  note: "h-[4.5rem] w-[6.75rem]",
  sleep: "h-[4rem] w-[6.7rem]",
};

/* "早!" is drawn into the top-left corner of the waiting pose. Outside the morning that corner is cut away. */
const NO_WORD = "[clip-path:polygon(32%_-10%,110%_-10%,110%_110%,-10%_110%,-10%_25%,22%_25%,22%_20.5%,27.5%_20.5%,27.5%_18%,32%_18%)]";

const ARROW = "flex size-(--tap) items-center justify-center rounded-flat border-0 bg-transparent text-ink";

/** One date row, one greeting with the day's progress, one small sheep. */
export function Header2({ date, isToday, onboarded, sample, greeting, summary, pose, morning, onShift, onToday }: Header2Props) {
  const [y, m, d] = date ? date.split("-").map(Number) : [0, 0, 0];
  const weekday = date ? new Date(y, m - 1, d).getDay() : 0;
  return (
    <header className="px-5 pt-[max(env(safe-area-inset-top),0.5rem)]">
      <div className="flex min-h-(--tap) items-center gap-2">
        <Icon name="calendar" className="size-[1.25rem] text-ink-soft" />
        <time dateTime={date || undefined} className={`${TYPE.body} lining-nums`}>{date ? `${m}月${d}日 ${WEEKDAY_SHORT[weekday]}` : ""}</time>
        {sample && (isToday || !date) ? (
          onboarded
            ? <StatusMark status="sample">{C.sample}</StatusMark>
            : <Link href="/onboarding-2" aria-label={T.setup} className="-my-3 flex min-h-(--tap) items-center"><StatusMark status="sample">{C.sample}</StatusMark></Link>
        ) : null}
        <nav aria-label={T.dayNav} className="-mr-3 ml-auto flex items-center">
          {date && !isToday ? <Quiet onPress={onToday} className="mr-1">{T.backToday}</Quiet> : null}
          <button type="button" aria-label={T.prevDay} onClick={() => onShift(-1)} className={ARROW}><Icon name="left" /></button>
          <button type="button" aria-label={T.nextDay} onClick={() => onShift(1)} className={ARROW}><Icon name="right" /></button>
        </nav>
      </div>
      <div className="mt-2 flex min-h-[5.25rem] items-end justify-between gap-3 border-b-(length:--hairline) border-line-soft pb-4">
        <div className="min-w-0">
          <h1 className={TYPE.title}>{greeting}</h1>
          <p className={`mt-1 ${TYPE.secondary} lining-nums`}>{summary}</p>
        </div>
        <Sheep pose={pose} className={`pointer-events-none shrink-0 ${POSE_BOX[pose] ?? POSE_BOX.wait} ${pose === "wait" && !morning ? NO_WORD : ""}`} />
      </div>
    </header>
  );
}
