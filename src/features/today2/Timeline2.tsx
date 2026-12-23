"use client";
import type { ReactNode } from "react";
import { T } from "@/features/today/content";
import type { DayVM, PeriodVM } from "@/features/today/model";
import type { Ack } from "@/features/today/Timeline";
import { C } from "./content";
import { Icon, TYPE } from "./calm";
import { Row2, type Row2Actions } from "./Row2";

export type Timeline2Props = {
  day: DayVM;
  mode: "today" | "past" | "future";
  /** The group shown open on top: what is due now, or what comes first. null: no group is singled out. */
  topId: string | null;
  /** True when something in the top group is due: its node is filled with the day's one accent. */
  topDue: boolean;
  /** Groups the person opened by hand. */
  openIds: string[];
  onToggle: (id: string) => void;
  confirmKey: string | null;
  ack: Ack | null;
  /** Drawn inside the top group, under its rows. */
  topNote?: ReactNode;
  end: string;
  actions: Row2Actions;
};

/* The left gutter: a 2.5rem column that holds the node, on a hairline that runs the length of the list. */
const GUTTER = "grid grid-cols-[2.5rem_1fr]";
const NODE = "size-[0.75rem] justify-self-center rounded-dot border-(length:--rule) border-ink";

function AckLine({ label, ack }: { label: string; ack: Ack }) {
  return (
    <div role="status" className="py-3 pr-5 pl-12">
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

function Rows({ p, mode, confirmKey, note, actions }: { p: PeriodVM; mode: Timeline2Props["mode"]; confirmKey: string | null; note?: ReactNode; actions: Row2Actions }) {
  return (
    <div className="pr-3 pl-12">
      <ul>
        {p.rows.map((r, i) => (
          <li key={r.key} className={i > 0 ? "border-t-(length:--hairline) border-line-soft" : ""}>
            <Row2 r={r} mode={mode} confirming={confirmKey === r.key} actions={actions} />
          </li>
        ))}
      </ul>
      {note}
    </div>
  );
}

const countOf = (p: PeriodVM) => (
  <span className={`shrink-0 ${TYPE.secondary} lining-nums`} aria-label={C.countAria(p.recorded, p.rows.length)}>{C.count(p.recorded, p.rows.length)}</span>
);

/** Where the group on top is found, to bring it into view. */
export const TOP_GROUP = "top-group";

/** A group shown in full: the time at 23px, its label, how many are recorded, then every row. */
function OpenGroup({ p, due, id, after, children }: { p: PeriodVM; due: boolean; id?: string; after?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-label={`${p.time} ${p.label}`} className="relative scroll-mb-[4rem] pb-2">
      <div className={`${GUTTER} min-h-(--tap) items-center pr-5 pl-2`}>
        <span aria-hidden="true" className={`${NODE} ${due ? "bg-butter" : "bg-surface"}`} />
        <h2 className="flex items-baseline gap-3">
          <span className={TYPE.time}>{p.time}</span>
          <span className={`${TYPE.body} text-ink-soft`}>{p.label}</span>
          <span className="ml-auto">{countOf(p)}</span>
        </h2>
      </div>
      {children}
      {after}
    </section>
  );
}

/** A group in one line: time, label, what is in it, a chevron. Opens in place. */
function CompactGroup({ p, open, onToggle, after, children }: { p: PeriodVM; open: boolean; onToggle: () => void; after?: ReactNode; children: ReactNode }) {
  const left = p.rows.filter((r) => !r.record);
  const done = left.length === 0;
  const bodyId = `group-${p.id}`;
  return (
    <section aria-label={`${p.time} ${p.label}`} className="relative">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className={`${GUTTER} min-h-[3.25rem] w-full items-center rounded-flat border-0 bg-transparent py-0 pr-3 pl-2 text-left text-ink focus-visible:-outline-offset-2`}
        >
          <span aria-hidden="true" className={`${NODE} ${done ? "bg-sage" : "bg-surface"}`} />
          <span className="flex min-w-0 items-center gap-3">
            <span className={`shrink-0 ${TYPE.timeSmall}`}>{p.time}</span>
            <span className={`min-w-[2em] shrink-[3] truncate ${TYPE.secondary}`}>{p.label}</span>
            <span className={`ml-auto min-w-[3em] truncate text-right ${done ? TYPE.secondary : TYPE.body}`}>
              {done ? C.allRecorded : left.map((r) => r.name).join("、")}
            </span>
            {!done && p.recorded > 0 ? countOf(p) : null}
            <Icon name={open ? "up" : "down"} className="size-[1.25rem] text-ink-soft" />
            <span className="sr-only">{open ? C.collapse(p.label) : C.expand(p.label)}</span>
          </span>
        </button>
      </h2>
      <div id={bodyId} hidden={!open}>{open ? children : null}</div>
      {after}
    </section>
  );
}

const Sub = ({ children }: { children: ReactNode }) => <p className={`pt-3 pb-1 pl-12 ${TYPE.meta}`}>{children}</p>;

/**
 * Today as one list. What is due now sits on top, open and ready to tick; what comes next and what came
 * earlier are one line each and open in place. A past day shows every group open, for corrections.
 */
export function Timeline2({ day, mode, topId, topDue, openIds, onToggle, confirmKey, ack, topNote, end, actions }: Timeline2Props) {
  if (day.periods.length === 0) return <p className={`px-5 py-8 ${TYPE.body} text-ink-soft`}>{day.scheduled ? T.empty : T.notScheduled}</p>;
  const rows = (p: PeriodVM, note?: ReactNode) => <Rows p={p} mode={mode} confirmKey={confirmKey} note={note} actions={actions} />;
  /* The line that follows a finished group stays in view even when the group folds into one line. */
  const done = (p: PeriodVM) => (ack?.periodId === p.id ? <AckLine label={p.label} ack={ack} /> : null);
  const compact = (p: PeriodVM) => (
    <CompactGroup key={p.id} p={p} open={openIds.includes(p.id)} onToggle={() => onToggle(p.id)} after={done(p)}>{rows(p)}</CompactGroup>
  );
  const at = topId ? day.periods.findIndex((p) => p.id === topId) : -1;
  const top = at >= 0 ? day.periods[at] : null;
  const later = top ? day.periods.slice(at + 1) : [];
  const earlier = top ? day.periods.slice(0, at) : [];
  return (
    <div className="pt-2">
      <div className="relative before:absolute before:top-[1.375rem] before:bottom-[1.625rem] before:left-[1.75rem] before:border-l-(length:--hairline) before:border-line-soft before:content-['']">
        {mode === "past" ? day.periods.map((p) => <OpenGroup key={p.id} p={p} due={false} after={done(p)}>{rows(p)}</OpenGroup>) : null}
        {mode !== "past" && !top ? day.periods.map(compact) : null}
        {mode !== "past" && top ? (
          <>
            <OpenGroup id={TOP_GROUP} p={top} due={topDue} after={done(top)}>{rows(top, topNote)}</OpenGroup>
            {later.length ? <Sub>{C.later}</Sub> : null}
            {later.map(compact)}
            {earlier.length ? <Sub>{C.earlier}</Sub> : null}
            {earlier.map(compact)}
          </>
        ) : null}
      </div>
      <p className={`px-5 pt-4 pb-8 ${TYPE.meta}`}>{end}</p>
    </div>
  );
}
