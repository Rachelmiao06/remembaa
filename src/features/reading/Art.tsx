// The drawing of a reading: the same sheep and the same pen as the rest of the app (src/components/ui/Sheep.tsx).
import { penFilter } from "@/components/ui/PenFilterDefs";
import { SheepHead, SheepWool } from "@/components/ui/Sheep";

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

/** The sheep beside the name of a supplement. */
export function TitleSheep({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="8 -2 118 94" className={`block h-auto overflow-visible ${className}`} style={{ filter: penFilter("line") }} aria-hidden="true" focusable="false">
      <Standing /><Spark at={[116, 16]} turn={34} />
    </svg>
  );
}
