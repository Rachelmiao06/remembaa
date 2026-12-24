"use client";
import type { ReactNode } from "react";
import { T } from "@/features/today/content";
import type { DayVM, PeriodVM } from "@/features/today/model";
import type { Ack } from "@/features/today/Timeline";
import { C } from "./content";
import { useMoves } from "@/features/sheep/useMoves";
import { TYPE } from "./calm";
import { Button } from "@/features/secondary/controls";
import { InkLine } from "./InkLine";
import { toneOf } from "./slot";
import { Row2, type Row2Actions } from "./Row2";

export type Timeline2Props = {
  day: DayVM;
  mode: "today" | "past" | "future";
  /** The group shown on top: what is due now, or what comes first. null: no group is singled out. */
  topId: string | null;
  confirmKey: string | null;
  ack: Ack | null;
  /** Drawn inside the top group, under its rows. */
  topNote?: ReactNode;
  end: string;
  /** The group with one button for everything still open in it: the one whose time it is, or the one a reminder led to. */
  finish?: { id: string; press: () => void } | null;
  /** Said when the list is empty because the plan has nothing on this day. */
  nothing?: string | null;
  actions: Row2Actions;
};

/* The left gutter: the node on the line that runs the length of the list. The middle of both is 27px from the edge (InkLine.tsx). */
const NODE = "absolute top-1/2 left-[18px] z-[1] -mt-[9px] size-[18px] rounded-dot border-(length:--pen-box) border-ink";
const FILL = { butter: "bg-butter", pink: "bg-pink", blue: "bg-blue", sage: "bg-sage" } as const;
const TEXT = "pr-5 pl-[58px]";

/** The colour of its time of day, also once everything in it is recorded. */
const Node = ({ p }: { p: PeriodVM }) => <span data-node aria-hidden="true" className={`${NODE} ${FILL[toneOf(p)]}`} />;

/** By the clock alone: the time of something in the group is now. Scrolling past a group never puts this on it. */
const isNow = (p: PeriodVM) => p.rows.some((r) => r.status === "due");

const Time = ({ p }: { p: PeriodVM }) => (
  <span className={`inline-block shrink-0 ${TYPE.time}`}>{p.time}</span>
);
const Now = () => (
  <span className={`shrink-0 whitespace-nowrap ${TYPE.meta} text-ink!`}><span aria-hidden="true" className="mr-1.5 inline-block size-1.5 rounded-dot bg-ink align-middle" />{C.now}</span>
);

function AckLine({ label, ack }: { label: string; ack: Ack }) {
  return (
    <div role="status" className={`py-3 ${TEXT}`}>
      <p className={TYPE.voice}>{T.periodDone(label)}</p>
      {ack.extra?.kind === "family" ? (
        <>
          <p className={`mt-2 ${TYPE.meta}`}>{T.familyNote}</p>
          <blockquote className={`border-l-(length:--bar) border-blue pl-3 ${TYPE.body}`}>{ack.extra.text}</blockquote>
        </>
      ) : null}
      {ack.extra?.kind === "tip" ? (
        <>
          <p className={`mt-2 ${TYPE.meta}`}>{T.tipKicker}</p>
          <p className={`${TYPE.body} font-medium`}>{ack.extra.question}</p>
          <p className={TYPE.body}>{ack.extra.answer}</p>
          <p className={TYPE.meta}>{T.source}：{ack.extra.source}</p>
        </>
      ) : null}
    </div>
  );
}

function Rows({ p, mode, confirmKey, note, quiet, actions }: { quiet: boolean; p: PeriodVM; mode: Timeline2Props["mode"]; confirmKey: string | null; note?: ReactNode; actions: Row2Actions }) {
  return (
    <div className="pr-4 pl-[58px]">
      <ul>
        {p.rows.map((r) => (
          <li key={r.key}>
            <Row2 r={r} mode={mode} confirming={confirmKey === r.key} quiet={quiet} actions={actions} />
          </li>
        ))}
      </ul>
      {note}
    </div>
  );
}

/** When everything still open in a group waits for the same reminder, that is said once. */
function waitOf(p: PeriodVM): string | null {
  const open = p.rows.filter((r) => !r.record);
  const [a] = open;
  if (!a || !(a.snoozedUntil || a.silentTonight) || open.some((r) => r.snoozedUntil !== a.snoozedUntil || r.silentTonight !== a.silentTonight)) return null;
  return a.snoozedUntil ? T.snoozed(a.snoozedUntil) : T.snoozedTonight;
}

const countOf = (p: PeriodVM) => (
  <span className={`shrink-0 ${TYPE.secondary} lining-nums`} aria-label={C.countAria(p.recorded, p.rows.length)}>{C.count(p.recorded, p.rows.length)}</span>
);

/** Where the group on top is found, to bring it into view. */
export const TOP_GROUP = "top-group";

/** A group: its time, its label, how many are recorded, then every row. */
function OpenGroup({ p, id, after, children }: { p: PeriodVM; id?: string; after?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} data-slot aria-label={`${p.time} ${p.label}`} className="relative scroll-mb-[4rem] pb-3">
      <div className={`relative flex min-h-[3.25rem] items-center ${TEXT}`}>
        <Node p={p} />
        <h2 className="flex min-w-0 flex-1 items-baseline gap-3">
          <Time p={p} />
          <span className={`min-w-0 ${TYPE.name}`}>{p.label}</span>
          {isNow(p) ? <Now /> : null}
          <span className="ml-auto">{countOf(p)}</span>
        </h2>
      </div>
      {children}
      {after}
    </section>
  );
}

const Sub = ({ children }: { children: ReactNode }) => <p className={`pt-2 pb-1 ${TEXT} ${TYPE.meta}`}>{children}</p>;

/**
 * Today as one list, every group open. What is due now sits on top, then what comes next, then what came earlier.
 * A hand-drawn line joins the groups and takes on their colours with the scroll (InkLine.tsx).
 * The list is a layer of its own, clipped to its own box, so nothing in it can be drawn over the tab bar.
 */
export function Timeline2({ day, mode, topId, confirmKey, ack, topNote, end, finish, actions, nothing }: Timeline2Props) {
  const moves = useMoves();
  if (day.periods.length === 0) return <p className={`px-5 py-8 ${TYPE.body} text-ink-soft`}>{nothing ?? (day.scheduled ? T.empty : T.notScheduled)}</p>;
  const finishOf = (p: PeriodVM) => { const open = p.rows.length - p.recorded; return finish?.id === p.id && open > 0 ? <Button className="mt-2 mb-1 w-full" onPress={finish.press}>{C.allTaken(open)}</Button> : null; };
  const rows = (p: PeriodVM, note?: ReactNode) => {
    const waits = waitOf(p);
    return <Rows p={p} mode={mode} confirmKey={confirmKey} quiet={waits !== null} note={<>{finishOf(p)}{waits ? <p role="status" className={`mt-1 ${TYPE.secondary} lining-nums`}>{waits}</p> : note}</>} actions={actions} />;
  };
  const done = (p: PeriodVM) => (ack?.periodId === p.id ? <AckLine label={p.label} ack={ack} /> : null);
  const group = (p: PeriodVM) => <OpenGroup key={p.id} p={p} after={done(p)}>{rows(p)}</OpenGroup>;
  const at = topId ? day.periods.findIndex((p) => p.id === topId) : -1;
  const top = at >= 0 ? day.periods[at] : null;
  const later = top ? day.periods.slice(at + 1) : [];
  const earlier = top ? day.periods.slice(0, at) : [];
  /* As they stand on the page, which is not always the order of the day. */
  const shown = top ? [top, ...later, ...earlier] : day.periods;
  return (
    <div className="pt-3">
      <div className="relative isolate overflow-clip">
        <InkLine tones={shown.map(toneOf)} moves={moves} />
        {!top ? day.periods.map(group) : null}
        {top ? (
          <>
            <OpenGroup id={TOP_GROUP} p={top} after={done(top)}>{rows(top, topNote)}</OpenGroup>
            {later.map(group)}
            {earlier.length ? <Sub>{C.earlier}</Sub> : null}
            {earlier.map(group)}
          </>
        ) : null}
        {/* Where the line ends. */}
        <div data-end className="h-6" />
      </div>
      <p className={`px-5 pt-1 pb-8 ${TYPE.meta}`}>{end}</p>
    </div>
  );
}
