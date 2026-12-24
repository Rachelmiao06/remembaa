// The two drawings of a reading: the same sheep and the same pen as the rest of the app (src/components/ui/Sheep.tsx).
import { penFilter } from "@/components/ui/PenFilterDefs";
import { SheepHead, SheepWool } from "@/components/ui/Sheep";

const GRAIN = penFilter("grain");
const Line = ({ d }: { d: string }) => <path className="pen-d" d={d} />;
const Spark = ({ at, turn = 0 }: { at: [number, number]; turn?: number }) => (
  <path transform={`translate(${at[0]} ${at[1]}) rotate(${turn})`} d="M-9 -2 l-3 -7 M0 -5 v-8 M9 -2 l4 -6" fill="none" stroke="var(--color-butter)" strokeWidth="3" strokeLinecap="round" />
);

/** Standing: legs, wool, head. The head looks where `head` puts it. */
const Standing = ({ transform, head = "translate(93 37) rotate(4)" }: { transform?: string; head?: string }) => (
  <g transform={transform}>
    <Line d="M25 46 q-8 -3 -7 4 q1 5 6 2" />
    <Line d="M40 66 l-2 20 l5 0 M51 68 l0 19 l5 0 M74 68 l1 19 l5 0 M84 66 l3 20 l5 0" />
    <SheepWool />
    <SheepHead transform={head} />
  </g>
);

const LENS = (
  <>
    <circle cx="0" cy="0" r="15" className="pen-d pen-w" />
    <path className="pen-blue" filter={GRAIN} opacity=".55" d="M-9 5 q-3 -11 7 -14 q4 -1 6 1 q-9 3 -10 14 z" />
    <path className="pen-bar" d="M10.5 11 l10 11" />
  </>
);

/** The sheep with a magnifying glass, on the page of a study. */
export function LensSheep({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 112 92" className={`block h-auto overflow-visible ${className}`} style={{ filter: penFilter("line") }} aria-hidden="true" focusable="false">
        <g transform="matrix(-1 0 0 1 122 4)">
          <Line d="M25 46 q-8 -3 -7 4 q1 5 6 2 M40 66 l-2 18 l5 0 M51 68 l0 17 l5 0 M74 68 l1 17 l5 0 M84 66 l3 18 l5 0" />
          <SheepWool /><SheepHead transform="translate(88 36) rotate(4)" />
        </g>
        <g transform="translate(17 50) scale(.86)">{LENS}</g>
        <Spark at={[12, 26]} turn={-30} />
    </svg>
  );
}

/** The sheep beside the name of a supplement. */
export function TitleSheep({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="8 -2 118 94" className={`block h-auto overflow-visible ${className}`} style={{ filter: penFilter("line") }} aria-hidden="true" focusable="false">
      <Standing /><Spark at={[116, 16]} turn={34} />
    </svg>
  );
}
