// The sheep that sits on the day of the month. A local copy of the "wait" pose of the shared Sheep
// (src/components/ui/Sheep.tsx): the same wool, head and butter cup, with two differences. The drawn
// "早!" is left out, because here the sheep's word is real text in the voice typeface; and the legs are
// shorter, so that at this small size the feet land on the top of the digit instead of its foot.
import { SheepHead, SheepWool } from "@/components/ui/Sheep";
import { penFilter } from "@/components/ui/PenFilterDefs";

const GRAIN = penFilter("grain");

/** 100 by 96 units. The wool rests at y=66; the feet end at y=90. Its motions are classes from src/features/sheep, passed in. */
export function DateSheep({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="20 30 100 96" className={`block overflow-visible ${className}`} style={{ filter: penFilter("line") }} aria-hidden="true" focusable="false">
      <path className="pen-d" d="M100 78 q10 -3 9 4 q-1 5 -7 3" />
      <SheepWool transform="translate(5 30)" />
      <path className="pen-halo" d="M50 95 q-2 12 0 24 l-7 1" />
      <path className="pen-d" d="M50 95 q-2 12 0 24 l-7 1" />
      <path className="pen-halo" d="M72 96 q3 11 1 22 l7 2" />
      <path className="pen-d" d="M72 96 q3 11 1 22 l7 2" />
      <path className="pen-d" d="M84 76 q9 6 17 -2" />
      <path className="pen-d pen-butter" filter={GRAIN} d="M97 60 l2 14 h10 l2 -14 z" />
      <path className="pen-d" d="M97 60 l2 14 h10 l2 -14 z M111 63 q6 1 1 7 M101 54 q-3 -4 0 -8 M106 55 q3 -4 0 -9" />
      <SheepHead transform="translate(46 50) rotate(-5)" />
    </svg>
  );
}
