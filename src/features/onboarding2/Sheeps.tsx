// The sheep of this flow, drawn from the shared wool and face. The shared "wait" pose carries a drawn 早!,
// which is wrong at most hours, so this one waits without a word.
import { SheepHead, SheepWool, penFilter } from "@/components/ui";

const GRAIN = penFilter("grain");

/** Standing with a cup, on whatever is under its feet. */
export function WaitingSheep({ className = "" }: { className?: string }) {
  const legs = ["M50 95 q-3 20 0 40 l-7 1", "M72 96 q4 18 1 38 l7 2"];
  const cup = "M97 60 l2 14 h10 l2 -14 z";
  return (
    <svg viewBox="0 0 140 150" className={`block overflow-visible ${className}`} style={{ filter: penFilter("line") }} aria-hidden="true" focusable="false">
      <path className="pen-d" d="M100 78 q10 -3 9 4 q-1 5 -7 3" />
      <SheepWool transform="translate(5 30)" />
      {legs.map((d) => <g key={d}><path className="pen-halo" d={d} /><path className="pen-d" d={d} /></g>)}
      <path className="pen-d" d="M84 76 q9 6 17 -2" />
      <path className="pen-d pen-butter" filter={GRAIN} d={cup} />
      <path className="pen-d" d={`${cup} M111 63 q6 1 1 7 M101 54 q-3 -4 0 -8 M106 55 q3 -4 0 -9`} />
      <SheepHead transform="translate(46 50) rotate(-5)" />
    </svg>
  );
}

/** Leaning on a line with a pencil, keeping the list. y=48 is the line. */
export function NotingSheep({ className = "" }: { className?: string }) {
  const pencil = "M74 14 l8 4 l-13 25 l-8 -4 z";
  return (
    <svg viewBox="0 0 92 52" className={`block overflow-visible ${className}`} style={{ filter: penFilter("line") }} aria-hidden="true" focusable="false">
      <path className="pen-d pen-w" d="M20 48 q-4 -12 8 -17 h22 q12 5 9 17" />
      <SheepHead transform="translate(38 23) rotate(-3)" />
      <path className="pen-d pen-butter" filter={GRAIN} d={pencil} />
      <path className="pen-d pen-w" d="M61 39 l8 4 l-8 6 z" />
      <path className="pen-d" d={pencil} />
      <path className="pen-d pen-w" d="M14 43 q6 -1 7 4 q-1 5 -7 5 q-6 0 -6 -5 q1 -4 6 -4 z M66 27 q7 0 7 5 q-1 5 -7 5 q-6 -1 -6 -5 q1 -5 6 -5 z" />
    </svg>
  );
}

/** Looking closely, over the line under the heading. y=84 is where it stands. */
export function LookingSheep({ className = "" }: { className?: string }) {
  const handle = "M27 58 l5 -3 l9 15 l-5 3 z";
  return (
    <svg viewBox="0 0 110 88" className={`block overflow-visible ${className}`} style={{ filter: penFilter("line") }} aria-hidden="true" focusable="false">
      <path className="pen-d pen-w" d="M40 84 q-8 -10 2 -17 q0 -12 14 -11 q8 -9 19 -3 q13 -3 15 9 q12 6 5 22" />
      <SheepHead transform="translate(58 38) scale(1.25) rotate(-6)" />
      <path className="pen-d" d="M52 72 q-8 4 -14 -3" />
      <path className="pen-d pen-butter" filter={GRAIN} d={handle} />
      <path className="pen-d" d={handle} />
      <circle className="pen-d pen-w" cx="22" cy="44" r="14" />
      <path className="pen-d" d="M14 42 q1 -6 7 -7 M14 14 l-5 -7 M24 10 l0 -8" />
    </svg>
  );
}

/** Ringing the bell, on a wash of blue. */
export function BellSheep({ className = "" }: { className?: string }) {
  const legs = ["M52 121 q-1 18 -3 35 l-8 1", "M80 122 q3 18 2 34 l8 1"];
  const bell = "M112 58 q-2 -20 10 -24 q13 0 15 19 l5 6 l-32 6 z";
  return (
    <svg viewBox="0 0 180 170" className={`block overflow-visible ${className}`} style={{ filter: penFilter("line") }} aria-hidden="true" focusable="false">
      <ellipse className="pen-blue" opacity=".4" filter={GRAIN} cx="80" cy="156" rx="78" ry="12" />
      <path className="pen-d" d="M27 90 q-10 -4 -10 4 q1 6 11 3" />
      <SheepWool transform="translate(-8 38) scale(1.2)" />
      {legs.map((d) => <g key={d}><path className="pen-halo" d={d} /><path className="pen-d" d={d} /></g>)}
      <path className="pen-d" d="M92 92 q18 0 28 -27" />
      <path className="pen-d pen-butter" filter={GRAIN} d={bell} />
      <path className="pen-d" d={`${bell} M124 63 q2 6 7 0 M121 34 q0 -5 4 -5`} />
      <path className="pen-d" d="M128 18 l-3 -13 M144 24 l9 -12 M152 38 l14 -7 M154 52 l14 0" />
      <SheepHead transform="translate(58 62) scale(1.3) rotate(4)" />
    </svg>
  );
}
