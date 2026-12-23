"use client";
import { TimelineEnd, TimelinePeriod } from "@/components/ui/TimelinePeriod";
import { T } from "./content";
import type { DayVM } from "./model";
import { NowItem, Row, type RowActions } from "./Row";

/** What follows a finished period: one line, then at most one extra. */
export type Ack = { periodId: string; extra: { kind: "family"; text: string } | { kind: "tip"; question: string; answer: string; source: string } | null };

export type TimelineProps = {
  day: DayVM;
  /** How many different supplements, for the closing line. */
  kinds: number;
  mode: "today" | "past" | "future";
  confirmKey: string | null;
  ack: Ack | null;
  end: string;
  actions: RowActions;
};

function AckLine({ label, ack }: { label: string; ack: Ack }) {
  return (
    <div role="status" className="relative border-t-(length:--hairline) border-line-soft bg-surface pt-3 pr-5 pb-5 pl-[86px]">
      <p className="font-display text-lede font-black">{T.periodDone(label)}</p>
      {ack.extra?.kind === "family" ? (
        <>
          <span className="type-kicker mt-3 block">{T.familyNote}</span>
          <blockquote className="mt-1 font-display text-lede leading-[1.5]">{ack.extra.text}</blockquote>
        </>
      ) : null}
      {ack.extra?.kind === "tip" ? (
        <>
          <span className="type-kicker mt-3 block">{T.tipKicker}</span>
          <p className="mt-1 font-medium">{ack.extra.question}</p>
          <p>{ack.extra.answer}</p>
          <p className="text-meta text-ink-soft">{T.source}：{ack.extra.source}</p>
        </>
      ) : null}
    </div>
  );
}

export function Timeline({ day, kinds, mode, confirmKey, ack, end, actions }: TimelineProps) {
  if (day.periods.length === 0) return <p className="border-t-(length:--hairline) border-ink px-5 py-8 text-ink-soft">{day.scheduled ? T.empty : T.notScheduled}</p>;
  return (
    <div>
      {day.periods.map((p, i) => {
        const prev = day.periods[i - 1];
        const rule = !(prev && prev.rows[prev.rows.length - 1]?.key === day.focusKey);
        const bandFirst = p.rows[0]?.key === day.focusKey;
        const count = bandFirst ? undefined : p.recorded > 0 ? `${p.recorded} / ${p.rows.length}` : String(p.rows.length);
        return (
          <TimelinePeriod key={p.id} time={p.time} label={p.label} count={count} rule={rule}>
            {p.rows.map((r) =>
              r.key === day.focusKey
                ? <NowItem key={r.key} r={r} past={mode === "past"} actions={actions} />
                : <Row key={r.key} r={r} mode={mode} confirming={confirmKey === r.key} actions={actions} />,
            )}
            {ack?.periodId === p.id ? <AckLine label={p.label} ack={ack} /> : null}
          </TimelinePeriod>
        );
      })}
      <TimelineEnd summary={T.endSummary(kinds, day.periods.length)}>{end}</TimelineEnd>
    </div>
  );
}
