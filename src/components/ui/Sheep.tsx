import type { ReactNode } from "react";
import { penFilter } from "./PenFilterDefs";

/** 慢慢 (Manman). Each pose has exactly one coloured detail. */
export type SheepPose = "wait" | "peek" | "note" | "read" | "lift" | "sleep";

const GRAIN = penFilter("grain");

/* The sheep is built from one wool shape and one face, then posed. */
export function SheepWool({ transform }: { transform?: string }) {
  return (
    <path
      className="pen-d pen-w"
      transform={transform}
      d="M30 50 q-8 -10 4 -16 q2 -12 16 -9 q8 -10 20 -3 q12 -6 18 5 q12 1 9 13 q8 9 -2 16 q1 11 -12 10 q-8 8 -18 2 q-10 7 -19 -1 q-13 2 -13 -9 q-9 -3 -3 -8 z"
    />
  );
}

function Skull() {
  return (
    <>
      <path className="pen-d pen-w" d="M-9 -4 q-11 -2 -14 5 q7 4 14 -1" />
      <path className="pen-d pen-w" d="M9 -4 q11 -2 14 5 q-7 4 -14 -1" />
      <path className="pen-d pen-w" d="M0 -13 q10 0 11 11 q1 13 -10 15 q-12 1 -12 -13 q0 -12 11 -13 z" />
      <path className="pen-d pen-w" d="M-7 -10 q-3 -6 3 -7 q3 -5 8 -1 q6 0 3 7" />
    </>
  );
}

export function SheepHead({ transform }: { transform?: string }) {
  return (
    <g transform={transform}>
      <Skull />
      <circle className="pen-k" cx="-4.2" cy="-1" r="1.35" />
      <circle className="pen-k" cx="5" cy="-1.2" r="1.35" />
      <path className="pen-d" d="M-1 6 h3.6" />
    </g>
  );
}

/** The walking sheep, with no coloured detail: a part for explanatory figures, inside an <svg>. */
export function SheepWalk({ transform }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path className="pen-d" d="M25 46 q-8 -3 -7 4 q1 5 6 2" />
      <path className="pen-d" d="M40 66 l-2 22 l5 0 M51 68 l0 21 l5 0 M74 68 l1 21 l5 0 M84 66 l3 22 l5 0" />
      <SheepWool />
      <SheepHead transform="translate(93 37) rotate(4)" />
    </g>
  );
}

const POSES: Record<SheepPose, { box: [number, number]; art: ReactNode }> = {
  /* Waiting. Sits on the date with a cup. Detail: butter cup. */
  wait: {
    box: [140, 150],
    art: (
      <>
        <path className="pen-d" d="M100 78 q10 -3 9 4 q-1 5 -7 3" />
        <SheepWool transform="translate(5 30)" />
        <path className="pen-halo" d="M50 95 q-3 20 0 40 l-7 1" />
        <path className="pen-d" d="M50 95 q-3 20 0 40 l-7 1" />
        <path className="pen-halo" d="M72 96 q4 18 1 38 l7 2" />
        <path className="pen-d" d="M72 96 q4 18 1 38 l7 2" />
        <path className="pen-d" d="M84 76 q9 6 17 -2" />
        <path className="pen-d pen-butter" filter={GRAIN} d="M97 60 l2 14 h10 l2 -14 z" />
        <path className="pen-d" d="M97 60 l2 14 h10 l2 -14 z M111 63 q6 1 1 7 M101 54 q-3 -4 0 -8 M106 55 q3 -4 0 -9" />
        <SheepHead transform="translate(46 50) rotate(-5)" />
        <g className="pen-d" transform="translate(4 4) scale(1.15)">
          <path d="M5 3 h13 l.5 9 h-13.5 z M5 7.5 h13 M2 17 h20 M12 12 v12 M27 3 v12 M27 20 v.6" />
        </g>
      </>
    ),
  },
  /* Peeking over the top edge of whatever is due now. y=60 is that edge. Detail: the band it hangs over. */
  peek: {
    box: [90, 68],
    art: (
      <>
        <path className="pen-d pen-w" d="M14 60 q-7 -14 6 -20 q4 -13 18 -10 q12 -7 21 4 q13 2 9 16 q5 5 1 10" />
        <SheepHead transform="translate(42 43) rotate(3)" />
        <path className="pen-d pen-w" d="M17 54 v8 q0 5 5 5 q5 0 5 -5 v-8 M57 54 v8 q0 5 5 5 q5 0 5 -5 v-8" />
      </>
    ),
  },
  /* Noting. Has just drawn the tick. Detail: butter pencil. */
  note: {
    box: [150, 100],
    art: (
      <>
        <SheepWalk />
        <path className="pen-d" d="M100 52 q8 2 12 -4" />
        <path className="pen-d pen-butter" filter={GRAIN} d="M107 26 l8 -3 l17 48 l-8 3 z" />
        <path className="pen-d pen-w" d="M124 74 l8 -3 l0 12 z" />
        <path className="pen-d" d="M107 26 l8 -3 l17 48 l-8 3 z" />
        <path className="pen-d" d="M131 90 l5 6 l12 -17" />
      </>
    ),
  },
  /* Reading. Leans an elbow on a headline. Detail: blue book. */
  read: {
    box: [110, 120],
    art: (
      <>
        <path className="pen-d" d="M58 84 q4 16 10 30 l7 -1 M76 82 q6 16 14 28 l7 -2" />
        <g transform="rotate(-12 60 66)">
          <SheepWool transform="translate(9 24) scale(.9)" />
        </g>
        <path className="pen-d" d="M92 50 q8 -4 9 3 q0 5 -6 4" />
        <path className="pen-d" d="M38 64 q-14 3 -26 -3 l-4 3" />
        <path className="pen-d" d="M44 72 q-8 9 -17 7" />
        <path className="pen-d pen-blue" filter={GRAIN} d="M12 72 l15 -3 l2 12 l-15 3 z" />
        <path className="pen-d" d="M12 72 l15 -3 l2 12 l-15 3 z M19.5 70.5 l2 12" />
        <SheepHead transform="translate(36 42) rotate(-16)" />
      </>
    ),
  },
  /* Lifting. Holds the tab indicator overhead. Detail: blue headband. */
  lift: {
    box: [120, 100],
    art: (
      <>
        <path className="pen-bar" d="M16 12 l88 -2" />
        <path className="pen-d" d="M40 54 q-11 -18 -13 -40 M80 54 q10 -18 13 -42" />
        <path className="pen-d" d="M48 84 v12 h-5 M70 84 v12 h5" />
        <SheepWool transform="translate(8 28) scale(.85)" />
        <SheepHead transform="translate(58 52)" />
        <path className="pen-d pen-blue" filter={GRAIN} d="M47.5 44.5 q10.5 -5 21.5 -.5 l.5 4.5 q-11 -4.5 -22 .5 z" />
        <path className="pen-d" d="M47.5 44.5 q10.5 -5 21.5 -.5 l.5 4.5 q-11 -4.5 -22 .5 z" />
      </>
    ),
  },
  /* Asleep. The day is done. Detail: sage pillow. */
  sleep: {
    box: [150, 90],
    art: (
      <>
        <path className="pen-d" d="M70 76 l-5 6 M92 76 l5 6" />
        <SheepWool transform="translate(22 14)" />
        <path className="pen-d pen-sage" filter={GRAIN} d="M12 76 q2 -9 21 -8 q19 0 21 8 q-2 8 -21 7 q-19 0 -21 -7 z" />
        <path className="pen-d" d="M12 76 q2 -9 21 -8 q19 0 21 8 q-2 8 -21 7 q-19 0 -21 -7 z" />
        <g transform="translate(36 64) rotate(-24)">
          <Skull />
          <path className="pen-d" d="M-6 -1 h4 M3 -1 h4 M-1 6 h3" />
        </g>
        <path className="pen-d" d="M112 20 h7 l-7 8 h7 M126 8 h5 l-5 6 h5 M136 0 h3.5 l-3.5 4 h3.5" />
      </>
    ),
  },
};

export type SheepProps = {
  pose: SheepPose;
  /** Give a title only when the drawing explains something. Without one it is decorative and hidden from screen readers. */
  title?: string;
  /** Size and position. Defaults to the pose's own drawing size. */
  className?: string;
};

export function Sheep({ pose, title, className = "" }: SheepProps) {
  const { box, art } = POSES[pose];
  const a11y = title ? ({ role: "img", "aria-label": title } as const) : ({ "aria-hidden": true } as const);
  return (
    <svg
      viewBox={`0 0 ${box[0]} ${box[1]}`}
      width={box[0]}
      height={box[1]}
      className={`block overflow-visible ${className}`}
      style={{ filter: penFilter("line") }}
      focusable="false"
      {...a11y}
    >
      {title ? <title>{title}</title> : null}
      {art}
    </svg>
  );
}
