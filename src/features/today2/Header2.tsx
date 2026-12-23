"use client";
import { StatusMark } from "@/components/ui";
import { MONTHS, T, WEEKDAYS_ZH } from "@/features/today/content";
import { C, WEEKDAY_SHORT } from "./content";
import { Icon, Quiet, QuietLink, TYPE } from "./calm";
import { DateSheep } from "./DateSheep";
import type { Motion } from "@/features/sheep/cues";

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
  /** How the sheep answers the latest record, and which record that was: a new one starts it afresh. */
  motion: Motion | null;
  motionKey: number;
  /** Everything of today is recorded: the sheep lies down. */
  done: boolean;
  /** What the sheep says while it stands ("早!" in the morning), or "" for nothing. */
  word: string;
  onShift: (days: number) => void;
  onToday: () => void;
};

const ARROW = "flex size-(--tap) items-center justify-center rounded-flat border-0 bg-transparent text-ink";

/** The month, weekday and day arrows in one small line; under it the date with the sheep on it, the greeting and the day's progress. */
export function Header2({ date, isToday, setup, sample, greeting, summary, motion, motionKey, done, word, onShift, onToday }: Header2Props) {
  const [y, m, d] = date ? date.split("-").map(Number) : [0, 0, 0];
  const weekday = date ? new Date(y, m - 1, d).getDay() : 0;
  return (
    <header className="relative isolate px-5 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <div className="flex min-h-(--tap) flex-wrap items-center gap-x-2">
        <span aria-hidden="true" className={`whitespace-nowrap ${TYPE.meta} tracking-[0.08em] text-ink!`}>{date ? `${MONTHS[m - 1]} · ${WEEKDAY_SHORT[weekday]}` : ""}</span>
        {sample && (isToday || !date) ? <StatusMark status="sample">{C.sample}</StatusMark> : null}
        <nav aria-label={T.dayNav} className="-mr-3 ml-auto flex items-center">
          {date && !isToday ? <Quiet onPress={onToday} className="mr-1">{T.backToday}</Quiet> : null}
          <button type="button" aria-label={T.prevDay} onClick={() => onShift(-1)} className={ARROW}><Icon name="left" /></button>
          <button type="button" aria-label={T.nextDay} onClick={() => onShift(1)} className={ARROW}><Icon name="right" /></button>
        </nav>
      </div>
      <div className="grid grid-cols-[auto_1fr] items-end gap-x-4">
        <time dateTime={date || undefined} className="relative flex min-h-[7.4rem] min-w-[4rem] items-end">
          <span className="sr-only">{date ? `${m}月${d}日，${WEEKDAYS_ZH[weekday]}` : ""}</span>
          <span className={`relative block ${date ? "" : "min-w-[5.6rem]"}`}>
            <span aria-hidden="true" className={`block ${TYPE.date}`}>{date ? d : ""}</span>
            <DateSheep done={done} motion={motion} motionKey={motionKey} word={word} />
          </span>
        </time>
        <div className="min-w-0">
          <h1 className={`min-h-[2.15rem] ${TYPE.hello}`}>{greeting}</h1>
          <p className={`mt-1 min-h-[1.25rem] ${TYPE.meta} lining-nums`}>{summary}</p>
        </div>
      </div>
      {setup ? <QuietLink href={setup.href} plain className="mt-2 w-full">{setup.label} ›</QuietLink> : null}
    </header>
  );
}
