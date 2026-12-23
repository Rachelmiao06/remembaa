"use client";
// The sheep that stands on the day of the month with its cup, and lies down on it once the day is complete.
// Local copies of the "wait" and "sleep" poses of the shared Sheep (src/components/ui/Sheep.tsx), in separate parts so
// each can move alone. In "wait" the drawn "早!" is left out, because here the sheep's word is real text in the voice
// typeface, and the legs are shorter, so that at this small size the feet hang onto the top of the digits.
// Every part of a pose is drawn on the same sheet, so together, at rest, they are the original drawing. The pen filter
// stays on the still drawing inside a part and the part around it moves: the wobble is worked out once, not per frame.
import { useEffect, useRef, type ReactNode } from "react";
import { SheepWool } from "@/components/ui/Sheep";
import { penFilter } from "@/components/ui/PenFilterDefs";
import { useMoves } from "@/features/sheep/useMoves";
import type { Motion } from "@/features/sheep/cues";
import { TYPE } from "./calm";
import { PARTS, wakeSheep, type SheepLife, type SheepParts } from "./sheepLife";

const GRAIN = penFilter("grain");
type Sheet = [x: number, y: number, width: number, height: number];
const STAND: Sheet = [20, 30, 100, 96];
const SLEEP: Sheet = [0, 0, 150, 90];
const HEAD = "translate(46 50) rotate(-5)";
const LYING_HEAD = "translate(36 64) rotate(-24)";
const PILLOW = "M12 76 q2 -9 21 -8 q19 0 21 8 q-2 8 -21 7 q-19 0 -21 -7 z";
const EAR_LEFT = "M-9 -4 q-11 -2 -14 5 q7 4 14 -1";
const EAR_RIGHT = "M9 -4 q11 -2 14 5 q-7 4 -14 -1";
const LIDS = "M-6 -1 h4 M3 -1 h4";

const Skull = () => (
  <>
    <path className="pen-d pen-w" d="M0 -13 q10 0 11 11 q1 13 -10 15 q-12 1 -12 -13 q0 -12 11 -13 z" />
    <path className="pen-d pen-w" d="M-7 -10 q-3 -6 3 -7 q3 -5 8 -1 q6 0 3 7" />
  </>
);

type PartProps = {
  /** Its name in sheepLife.ts, when it moves. */
  name?: (typeof PARTS)[number];
  sheet: Sheet;
  /** The point it turns or swells around, in units of the drawing. */
  at?: [number, number];
  /** Holds other parts and is no drawing itself. */
  group?: boolean;
  className?: string;
  children: ReactNode;
};

function Part({ name, sheet: [x, y, width, height], at, group, className = "", children }: PartProps) {
  const origin = at ? { transformOrigin: `${((at[0] - x) / width) * 100}% ${((at[1] - y) / height) * 100}%` } : undefined;
  return (
    <span data-part={name} className={`absolute inset-0 block ${className}`} style={origin}>
      {group ? children : <svg viewBox={`${x} ${y} ${width} ${height}`} className="block size-full overflow-visible" style={{ filter: penFilter("line") }} focusable="false">{children}</svg>}
    </span>
  );
}

export type DateSheepProps = {
  /** Everything of today is recorded: only then it sleeps. */
  done: boolean;
  /** How it answers the latest record (src/features/sheep/cues.ts), and which record that was. */
  motion: Motion | null;
  motionKey: number;
  /** What it says while it stands, or "". */
  word: string;
};

/** Put it inside the numeral's own positioned box: it is placed by the bottom of that box, and larger system text scales both. */
export function DateSheep({ done, motion, motionKey, word }: DateSheepProps) {
  const moves = useMoves();
  const root = useRef<HTMLSpanElement>(null);
  const life = useRef<SheepLife | null>(null);
  const answered = useRef(0);
  const isDone = useRef(done);
  /** A stretch the person could not see, because the sheep was scrolled away. It stands until they are back. */
  const owed = useRef(false);

  /* What each new record, and the day becoming complete or open again, means to it. One answer per record: coming back to the page replays nothing. */
  useEffect(() => {
    isDone.current = done;
    const fresh = motion !== null && motionKey !== answered.current;
    if (fresh) answered.current = motionKey;
    if (!done) root.current?.removeAttribute("data-owed");
    if (!done || !moves) owed.current = false;
    if (!moves) return;
    const completes = fresh && done && motion === "curl";
    if (!life.current) {
      if (completes) {
        owed.current = true;
        root.current?.setAttribute("data-owed", "");
      }
    } else if (completes) life.current.finish();
    else {
      life.current.turn(done);
      if (fresh) life.current.curious();
    }
  }, [motion, motionKey, done, moves]);

  /* It lives only while it can be seen. */
  useEffect(() => {
    const el = root.current;
    if (!moves || !el) return;
    const parts = Object.fromEntries(PARTS.map((name) => [name, el.querySelector(`[data-part="${name}"]`)])) as SheepParts;
    const stop = () => { life.current?.stop(); life.current = null; };
    const seen = new IntersectionObserver((entries) => {
      if (!entries[entries.length - 1].isIntersecting) return stop();
      if (life.current) return;
      life.current = wakeSheep(parts, isDone.current && !owed.current);
      if (owed.current) life.current.finish();
      owed.current = false;
      el.removeAttribute("data-owed");
    }, { threshold: 0.5 });
    seen.observe(parts.standing);
    return () => {
      seen.disconnect();
      stop();
      owed.current = false;
      el.removeAttribute("data-owed");
    };
  }, [moves]);

  const moving = moves ? "will-change-transform" : "";
  return (
    <span ref={root} aria-hidden="true" className="group/sheep pointer-events-none">
      <span className="absolute bottom-[2.9rem] left-1/2 block h-[3.84rem] w-[4rem] -translate-x-[27%]">
        <Part name="standing" sheet={STAND} group className={done ? "opacity-0 group-data-owed/sheep:opacity-100" : ""}>
          <Part name="tail" sheet={STAND} at={[100, 79]}><path className="pen-d" d="M100 78 q10 -3 9 4 q-1 5 -7 3" /></Part>
          <Part name="wool" sheet={STAND} at={[68, 95]} className={moving}><SheepWool transform="translate(5 30)" /></Part>
          <Part sheet={STAND}>
            <path className="pen-halo" d="M50 95 q-2 12 0 24 l-7 1" />
            <path className="pen-d" d="M50 95 q-2 12 0 24 l-7 1" />
            <path className="pen-halo" d="M72 96 q3 11 1 22 l7 2" />
            <path className="pen-d" d="M72 96 q3 11 1 22 l7 2" />
          </Part>
          <Part name="cup" sheet={STAND} className={moving}>
            <path className="pen-d" d="M84 76 q9 6 17 -2" />
            <path className="pen-d pen-butter" filter={GRAIN} d="M97 60 l2 14 h10 l2 -14 z" />
            <path className="pen-d" d="M97 60 l2 14 h10 l2 -14 z M111 63 q6 1 1 7 M101 54 q-3 -4 0 -8 M106 55 q3 -4 0 -9" />
          </Part>
          <Part name="ride" sheet={STAND} group className={moving}>
            <Part name="head" sheet={STAND} at={[50, 62]} group>
              <Part name="earLeft" sheet={STAND} at={[36.7, 46.8]}><path className="pen-d pen-w" transform={HEAD} d={EAR_LEFT} /></Part>
              <Part name="earRight" sheet={STAND} at={[54.6, 45.2]}><path className="pen-d pen-w" transform={HEAD} d={EAR_RIGHT} /></Part>
              <Part sheet={STAND}><g transform={HEAD}><Skull /><path className="pen-d" d="M-1 6 h3.6" /></g></Part>
              <Part name="open" sheet={STAND}>
                <g transform={HEAD}>
                  <circle className="pen-k" cx="-4.2" cy="-1" r="1.35" />
                  <circle className="pen-k" cx="5" cy="-1.2" r="1.35" />
                </g>
              </Part>
              <Part name="shut" sheet={STAND} className="opacity-0"><path className="pen-d" transform={HEAD} d={LIDS} /></Part>
            </Part>
          </Part>
        </Part>
      </span>
      {!done && word ? <span className={`absolute bottom-[6.15rem] left-1.5 -rotate-6 whitespace-nowrap ${TYPE.voice}`}>{word}</span> : null}
      <span className="absolute bottom-[3.95rem] left-1/2 block h-[3.45rem] w-[5.75rem] -translate-x-1/2">
        <Part name="lying" sheet={SLEEP} group className={done ? "group-data-owed/sheep:opacity-0" : "opacity-0"}>
          <Part sheet={SLEEP}><path className="pen-d" d="M70 76 l-5 6 M92 76 l5 6" /></Part>
          <Part name="lyingWool" sheet={SLEEP} at={[88, 79]} className={done ? moving : ""}><SheepWool transform="translate(22 14)" /></Part>
          <Part sheet={SLEEP}>
            <path className="pen-d pen-sage" filter={GRAIN} d={PILLOW} />
            <path className="pen-d" d={PILLOW} />
            <path className="pen-d" d="M112 20 h7 l-7 8 h7 M126 8 h5 l-5 6 h5 M136 0 h3.5 l-3.5 4 h3.5" />
          </Part>
          <Part name="lyingHead" sheet={SLEEP} at={[47, 62]} group>
            <Part name="lyingEar" sheet={SLEEP} at={[42.6, 56.7]}><path className="pen-d pen-w" transform={LYING_HEAD} d={EAR_RIGHT} /></Part>
            <Part sheet={SLEEP}><g transform={LYING_HEAD}><path className="pen-d pen-w" d={EAR_LEFT} /><Skull /><path className="pen-d" d={`${LIDS} M-1 6 h3`} /></g></Part>
          </Part>
        </Part>
      </span>
    </span>
  );
}
