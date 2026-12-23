"use client";
import { Sheep, type SheepPose } from "@/components/ui/Sheep";
import { StatusMark } from "@/components/ui/StatusMark";
import { TextAction } from "@/components/ui/TextAction";
import { MONTHS, T, WEEKDAYS_EN, WEEKDAYS_ZH } from "./content";

export type HeaderProps = {
  /** YYYY-MM-DD, or "" before the clock is read. */
  date: string;
  isToday: boolean;
  /** Where setting up starts, or picks up again. null once it is done. */
  setupHref: string | null;
  greeting: [string, string];
  sub: string;
  /** Right of the greeting: a small label over a time. */
  next: { label: string; time: string } | null;
  pose: SheepPose;
  /** The waiting sheep says "早!". True only in the morning. */
  morning: boolean;
  onShift: (days: number) => void;
  onToday: () => void;
};

/* Where each pose sits on the numeral. "wait" dangles its legs over it, as in the approved screen. */
const POSE_BOX: Partial<Record<SheepPose, string>> = {
  wait: "left-[152px] top-[17px] h-[161px] w-[150px]",
  note: "left-[150px] top-[14px] h-[100px] w-[150px]",
  sleep: "left-[146px] top-[24px] h-[90px] w-[150px]",
};

/*
 * The word "早!" is drawn into the top-left corner of the waiting pose (src/components/ui/Sheep.tsx).
 * Outside the morning that corner is cut away here, so the same sheep waits without saying it.
 */
const NO_WORD = "[clip-path:polygon(27%_-10%,110%_-10%,110%_110%,-10%_110%,-10%_22%,27%_22%)]";

export function Header({ date, isToday, setupHref, greeting, sub, next, pose, morning, onShift, onToday }: HeaderProps) {
  const [y, m, d] = date ? date.split("-").map(Number) : [0, 0, 0];
  const weekday = date ? new Date(y, m - 1, d).getDay() : 0;
  return (
    <header className="relative px-5 pt-1 pb-6">
      {setupHref ? (
        <p className="flex items-baseline justify-between gap-3">
          <TextAction href={setupHref} className="text-ink-soft">{T.setup}</TextAction>
          <StatusMark status="sample">{T.sampleData}</StatusMark>
        </p>
      ) : null}
      <div className="relative">
        <div className="flex min-h-[24px] items-baseline justify-between">
          <span className="type-kicker">{date ? MONTHS[m - 1] : ""}</span>
          <span className="type-latin">{date ? `${WEEKDAYS_EN[weekday]}, ${y}` : ""}</span>
        </div>
        <nav aria-label={T.dayNav} className="absolute top-[28px] left-0 flex gap-[18px]">
          <TextAction onPress={() => onShift(-1)} className="text-ink-soft">{T.prevDay}</TextAction>
          <TextAction onPress={() => onShift(1)} className="text-ink-soft">{T.nextDay}</TextAction>
        </nav>
        <div className="relative mt-[78px] h-[196px]">
          <time dateTime={date || undefined} className="block">
            <span className="sr-only">{date ? `${m}月${d}日，${WEEKDAYS_ZH[weekday]}` : ""}</span>
            <span aria-hidden="true" className="absolute top-0 -left-3 font-display text-[252px] leading-[196px] font-black tracking-[-0.045em] lining-nums">
              {date ? d : ""}
            </span>
            <span aria-hidden="true" className="absolute top-[22px] right-[2px] font-display text-[27px] leading-none font-black tracking-label [writing-mode:vertical-rl]">
              {date ? WEEKDAYS_ZH[weekday] : ""}
            </span>
          </time>
        </div>
        <Sheep pose={pose} className={`pointer-events-none absolute ${POSE_BOX[pose] ?? POSE_BOX.wait} ${pose === "wait" && !morning ? NO_WORD : ""}`} />
      </div>
      <div className="mt-[26px] grid grid-cols-[1fr_auto] items-end">
        <h1 className="font-display text-[40px] leading-[1.16] font-black tracking-time">
          {greeting[0]}<br />{greeting[1]}
        </h1>
        {isToday ? (
          next ? (
            <p className="pb-1 text-right">
              <span className="type-kicker">{next.label}</span>
              <span className="mt-[6px] block font-display text-time font-black lining-nums">{next.time}</span>
            </p>
          ) : null
        ) : (
          <TextAction onPress={onToday}>{T.backToday}</TextAction>
        )}
      </div>
      <p className="mt-[10px] max-w-[300px]">{sub}</p>
    </header>
  );
}
