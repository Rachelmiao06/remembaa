"use client";
import type { ReactNode } from "react";
import { Highlighter, Sheep } from "@/components/ui";
import { T } from "@/features/today/content";
import type { DayVM, PeriodVM } from "@/features/today/model";
import type { Ack } from "@/features/today/Timeline";
import { C } from "./content";
import { sheepMoves } from "@/lib/profile";
import { useStore } from "@/lib/store";
import { TYPE } from "./calm";
import { InkLine } from "./InkLine";
import { toneOf } from "./slot";
import css from "./timeline.module.css";
import { Row2, type Row2Actions } from "./Row2";

export type Timeline2Props = {
  day: DayVM;
  mode: "today" | "past" | "future";
  /** The group shown open on top: what is due now, or what comes first. null: no group is singled out. */
  topId: string | null;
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

/* The left gutter: the node on the line that runs the length of the list. The middle of both is 27px from the edge (InkLine.tsx). */
const NODE = `absolute top-1/2 left-[18px] z-[1] -mt-[9px] size-[18px] rounded-dot border-(length:--pen-box) border-ink ${css.node}`;
const FILL = { butter: "bg-butter", pink: "bg-pink", blue: "bg-blue", sage: "bg-sage" } as const;
const TEXT = "pr-5 pl-[58px]";

/** The colour of its time of day, until everything in it is recorded. */
const Node = ({ p }: { p: PeriodVM }) => <span data-node aria-hidden="true" className={`${NODE} ${FILL[p.recorded === p.rows.length ? "sage" : toneOf(p)]}`} />;

const Time = ({ p, top }: { p: PeriodVM; top?: boolean }) => (
  <Highlighter tone={toneOf(p)} markClassName={css.mark} className={`shrink-0 ${top ? TYPE.slotTop : TYPE.slot}`}>{p.time}</Highlighter>
);

/** By the clock alone: the time of something in the group is now. Scrolling past a group never puts this on it. */
const isNow = (p: PeriodVM) => p.rows.some((r) => r.status === "due");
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

function Rows({ p, mode, confirmKey, note, actions }: { p: PeriodVM; mode: Timeline2Props["mode"]; confirmKey: string | null; note?: ReactNode; actions: Row2Actions }) {
  return (
    <div className="pr-4 pl-[58px]">
      <ul>
        {p.rows.map((r) => (
          <li key={r.key}>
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

/** A group shown in full: its time, its label, how many are recorded, then every row. The one on top has the larger time. */
function OpenGroup({ p, id, after, children }: { p: PeriodVM; id?: string; after?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} data-slot aria-label={`${p.time} ${p.label}`} className={`relative scroll-mb-[4rem] pb-3 ${css.group}`}>
      <div className={`relative flex min-h-[3.25rem] items-center ${TEXT}`}>
        <Node p={p} />
        <h2 className="flex min-w-0 flex-1 items-baseline gap-3">
          <Time p={p} top={id !== undefined} />
          <span className={`min-w-0 ${TYPE.secondary}`}>{p.label}</span>
          {isNow(p) ? <Now /> : null}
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
    <section data-slot aria-label={`${p.time} ${p.label}`} className={`relative ${css.group}`}>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className={`relative flex min-h-[3.75rem] w-full items-center rounded-flat border-0 bg-transparent py-0 text-left text-ink focus-visible:-outline-offset-2 ${TEXT}`}
        >
          <Node p={p} />
          <span className="flex min-w-0 flex-1 items-baseline gap-3">
            <Time p={p} />
            <span className={`shrink-0 whitespace-nowrap ${TYPE.secondary}`}>{p.label.split("，")[0]}</span>
            {isNow(p) ? <Now /> : null}
            <span className={`ml-auto min-w-[3em] truncate text-right ${TYPE.secondary}`}>{done ? C.allRecorded : left.map((r) => r.name).join("、")}</span>
            {!done && p.recorded > 0 ? countOf(p) : null}
            <span aria-hidden="true" className={`-ml-1.5 shrink-0 text-ink-soft ${TYPE.body} ${open ? "rotate-90" : ""}`}>›</span>
            <span className="sr-only">{open ? C.collapse(p.label) : C.expand(p.label)}</span>
          </span>
        </button>
      </h2>
      <div id={bodyId} hidden={!open}>{open ? children : null}</div>
      {after}
    </section>
  );
}

const Sub = ({ children }: { children: ReactNode }) => <p className={`pt-2 pb-1 ${TEXT} ${TYPE.meta}`}>{children}</p>;

/**
 * Today as one list. What is due now sits on top, open and ready to tick; what comes next and what came
 * earlier are one line each and open in place. A past day shows every group open, for corrections.
 * A grey line joins the groups; the coloured one over it follows the scroll (InkLine.tsx).
 */
export function Timeline2({ day, mode, topId, openIds, onToggle, confirmKey, ack, topNote, end, actions }: Timeline2Props) {
  const still = !sheepMoves(useStore().profile);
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
  /* As they stand on the page, which is not always the order of the day. */
  const shown = top ? [top, ...later, ...earlier] : day.periods;
  return (
    <div className="pt-3">
      <div className="relative before:absolute before:top-[1.625rem] before:bottom-[3.5rem] before:left-[26px] before:w-0.5 before:bg-line-soft before:content-['']">
        <InkLine tones={shown.map(toneOf)} still={still} sleepy={toneOf(shown[shown.length - 1]) === "blue"} />
        {mode === "past" ? day.periods.map((p) => <OpenGroup key={p.id} p={p} after={done(p)}>{rows(p)}</OpenGroup>) : null}
        {mode !== "past" && !top ? day.periods.map(compact) : null}
        {mode !== "past" && top ? (
          <>
            <OpenGroup id={TOP_GROUP} p={top} after={done(top)}>{rows(top, topNote)}</OpenGroup>
            {later.map(compact)}
            {earlier.length ? <Sub>{C.earlier}</Sub> : null}
            {earlier.map(compact)}
          </>
        ) : null}
        {/* Where the line ends. A sheep sleeps here while the evening is the group in view. */}
        <div data-end className="h-[3.5rem]"><Sheep pose="sleep" className={`pointer-events-none ml-3 h-[3.15rem] w-[5.25rem] ${css.tailSheep}`} /></div>
      </div>
      <p className={`px-5 pt-1 pb-8 ${TYPE.meta}`}>{end}</p>
    </div>
  );
}
