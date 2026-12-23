"use client";
import Link from "next/link";
import { Sheep, StatusMark, type SheepPose } from "@/components/ui";
import { T, WEEKDAYS_ZH } from "@/features/today/content";
import { C, WEEKDAY_SHORT } from "./content";
import { Icon, Quiet, TYPE } from "./calm";
import { DateSheep } from "./DateSheep";

export type Header2Props = {
  /** YYYY-MM-DD, or "" before the clock is read. */
  date: string;
  isToday: boolean;
  onboarded: boolean;
  sample: boolean;
  greeting: string;
  summary: string;
  pose: SheepPose;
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
export function Header2({ date, isToday, onboarded, sample, greeting, summary, pose, word, onShift, onToday }: Header2Props) {
  const [y, m, d] = date ? date.split("-").map(Number) : [0, 0, 0];
  const weekday = date ? new Date(y, m - 1, d).getDay() : 0;
  const seat = POSE_SEAT[pose];
  return (
    <header className="px-5 pt-[max(env(safe-area-inset-top),0.5rem)]">
      <div className="grid grid-cols-[auto_1fr] items-end gap-x-5 border-b-(length:--hairline) border-line-soft pb-2.5">
        <time dateTime={date || undefined} className="relative ml-1.5 flex min-h-[6.25rem] min-w-[4.25rem] items-end justify-center">
          <span className="sr-only">{date ? `${m}月${d}日，${WEEKDAYS_ZH[weekday]}` : ""}</span>
          <span aria-hidden="true" className={`block ${TYPE.date}`}>{date ? d : ""}</span>
          {seat ? <Sheep pose={pose} className={seat} /> : <DateSheep className={WAIT_SEAT} />}
          {!seat && word ? <span aria-hidden="true" className={`absolute bottom-[5.3rem] -left-1 -rotate-6 ${TYPE.voice}`}>{word}</span> : null}
        </time>
        <div className="min-w-0">
          <div className="flex min-h-(--tap) items-center gap-2">
            <span aria-hidden="true" className={`${TYPE.secondary} lining-nums`}>{date ? `${m}月 · ${WEEKDAY_SHORT[weekday]}` : ""}</span>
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
          <h1 className={`min-h-[2.25rem] ${TYPE.title}`}>{greeting}</h1>
          <p className={`min-h-[1.375rem] ${TYPE.secondary} lining-nums`}>{summary}</p>
        </div>
      </div>
    </header>
  );
}
