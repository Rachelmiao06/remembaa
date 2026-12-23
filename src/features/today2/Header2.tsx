"use client";
import { Sheep, StatusMark, type SheepPose } from "@/components/ui";
import { T, WEEKDAYS_ZH } from "@/features/today/content";
import { C, WEEKDAY_SHORT } from "./content";
import { Icon, Quiet, QuietLink, TYPE } from "./calm";
import { DateSheep } from "./DateSheep";
import type { Motion } from "@/features/sheep/cues";
import css from "@/features/sheep/sheep.module.css";

export type Header2Props = {
  /** YYYY-MM-DD, or "" before the clock is read. */
  date: string;
  isToday: boolean;
  /** Where setting up starts, or picks up again. null once it is done. */
  setup: { href: string; label: string } | null;
  /** True while what is on screen is the demo set. */
  sample: boolean;
  greeting: string;
  summary: string;
  pose: SheepPose;
  /** How the sheep answers the latest record, and which record that was: a new one starts it afresh. */
  motion: Motion | null;
  motionKey: number;
  /** What the sheep says while it waits ("早!" in the morning), or "" for nothing. */
  word: string;
  onShift: (days: number) => void;
  onToday: () => void;
};

/*
 * Where the sheep sits, measured from the bottom of the numeral's line box, so it follows the numeral
 * when larger system text scales it. "wait" lets its feet hang onto the top of the digit; "note" stands
 * on it; "sleep" lies on it.
 */
const SEAT = "pointer-events-none absolute left-1/2";
const POSE_SEAT: Partial<Record<SheepPose, string>> = {
  note: `${SEAT} bottom-[2.55rem] h-[3rem] w-[4.5rem] -translate-x-[46%]`,
  sleep: `${SEAT} bottom-[2.5rem] h-[2.7rem] w-[4.5rem] -translate-x-[52%]`,
};
const WAIT_SEAT = `${SEAT} bottom-[2.05rem] h-[3.84rem] w-[4rem] -translate-x-[27%]`;

const ARROW = "flex size-(--tap) items-center justify-center rounded-flat border-0 bg-transparent text-ink";

/** The sheep on the date, small; beside it the month and weekday, the day arrows, the greeting and the day's progress. */
export function Header2({ date, isToday, setup, sample, greeting, summary, pose, motion, motionKey, word, onShift, onToday }: Header2Props) {
  const [y, m, d] = date ? date.split("-").map(Number) : [0, 0, 0];
  const weekday = date ? new Date(y, m - 1, d).getDay() : 0;
  const seat = POSE_SEAT[pose];
  const moves = motion ? css[motion] : "";
  return (
    <header className="px-5 pt-[max(env(safe-area-inset-top),0.5rem)]">
      <div className="grid grid-cols-[auto_1fr] items-end gap-x-5 border-b-(length:--hairline) border-line-soft pb-2.5">
        <time dateTime={date || undefined} className="relative ml-1.5 flex min-h-[6.25rem] min-w-[4.25rem] items-end justify-center">
          <span className="sr-only">{date ? `${m}月${d}日，${WEEKDAYS_ZH[weekday]}` : ""}</span>
          <span aria-hidden="true" className={`block ${TYPE.date}`}>{date ? d : ""}</span>
          {seat ? <Sheep key={motionKey} pose={pose} className={`${seat} ${moves}`} /> : <DateSheep key={motionKey} className={`${WAIT_SEAT} ${moves}`} />}
          {!seat && word ? <span aria-hidden="true" className={`absolute bottom-[5.3rem] -left-1 -rotate-6 ${TYPE.voice}`}>{word}</span> : null}
        </time>
        <div className="min-w-0">
          <div className="flex min-h-(--tap) flex-wrap items-center gap-x-2">
            <span aria-hidden="true" className={`whitespace-nowrap ${TYPE.secondary} lining-nums`}>{date ? `${m}月 · ${WEEKDAY_SHORT[weekday]}` : ""}</span>
            {sample && (isToday || !date) ? (
              <StatusMark status="sample" className="[@media(max-width:359px)]:hidden">{C.sample}</StatusMark>
            ) : null}
            <nav aria-label={T.dayNav} className="-mr-3 ml-auto flex items-center">
              {date && !isToday ? <Quiet onPress={onToday} className="mr-1">{T.backToday}</Quiet> : null}
              <button type="button" aria-label={T.prevDay} onClick={() => onShift(-1)} className={ARROW}><Icon name="left" /></button>
              <button type="button" aria-label={T.nextDay} onClick={() => onShift(1)} className={ARROW}><Icon name="right" /></button>
            </nav>
          </div>
          <h1 className={`min-h-[2.1875rem] ${TYPE.hello}`}>{greeting}</h1>
          <p className={`min-h-[1.375rem] ${TYPE.secondary} lining-nums`}>
            {/* On the narrowest phones the first line has no room for the mark. */}
            {sample && (isToday || !date) ? <StatusMark status="sample" className="mr-1 hidden [@media(max-width:359px)]:inline">{C.sample}</StatusMark> : null}
            {summary}
          </p>
        </div>
      </div>
      {setup ? <QuietLink href={setup.href} plain className="w-full justify-between border-b-(length:--hairline) border-line-soft">{setup.label}<Icon name="right" className="size-[1.125rem]" /></QuietLink> : null}
    </header>
  );
}
