// The drawings of the reading: the same sheep and the same pen as the rest of the app (src/components/ui/Sheep.tsx), in small scenes.
// Black line on white. Colour is laid on like a crayon, a little uneven, and only on what the piece is about.
import type { ReactNode } from "react";
import { penFilter } from "@/components/ui/PenFilterDefs";
import { SheepHead, SheepWool } from "@/components/ui/Sheep";
import type { ArtId } from "@/lib/reading";

const GRAIN = penFilter("grain");
type Tone = "butter" | "blue" | "pink" | "sage";
const FILL: Record<Tone, string> = { butter: "pen-butter", blue: "pen-blue", pink: "pen-pink", sage: "pen-sage" };

/** A shape filled by hand: white first, so that nothing behind it shows through the crayon, then the colour, then its outline. */
const Fill = ({ d, tone, line = true }: { d: string; tone: Tone; line?: boolean }) => (
  <>
    {line ? <path fill="var(--color-surface)" d={d} /> : null}
    <path className={FILL[tone]} filter={GRAIN} d={d} />
    {line ? <path className="pen-d" d={d} /> : null}
  </>
);
const Line = ({ d }: { d: string }) => <path className="pen-d" d={d} />;
const White = ({ d }: { d: string }) => <path className="pen-d pen-w" d={d} />;
/** Strokes of the crayon that miss a spot: white lines over a filled shape. */
const Strokes = ({ d }: { d: string }) => <path d={d} fill="none" stroke="var(--color-surface)" strokeWidth="1.3" strokeLinecap="round" opacity=".55" />;
const Spark = ({ at, turn = 0 }: { at: [number, number]; turn?: number }) => (
  <path transform={`translate(${at[0]} ${at[1]}) rotate(${turn})`} d="M-9 -2 l-3 -7 M0 -5 v-8 M9 -2 l4 -6" fill="none" stroke="var(--color-butter)" strokeWidth="3" strokeLinecap="round" />
);
const STAR = "M0 -7 l2 4.6 5 .5 -3.8 3.3 1.2 5 -4.4 -2.7 -4.4 2.7 1.2 -5 -3.8 -3.3 5 -.5 z";
const Star = ({ at, size = 1 }: { at: [number, number]; size?: number }) => <g transform={`translate(${at[0]} ${at[1]}) scale(${size})`}><Fill d={STAR} tone="butter" /></g>;

/** The head asleep. */
const Dozing = ({ transform }: { transform?: string }) => (
  <g transform={transform}>
    <White d="M-9 -4 q-11 -2 -14 5 q7 4 14 -1" />
    <White d="M9 -4 q11 -2 14 5 q-7 4 -14 -1" />
    <White d="M0 -13 q10 0 11 11 q1 13 -10 15 q-12 1 -12 -13 q0 -12 11 -13 z" />
    <White d="M-7 -10 q-3 -6 3 -7 q3 -5 8 -1 q6 0 3 7" />
    <Line d="M-7.5 -1.5 q2.2 2.4 4.6 0 M2.6 -1.5 q2.2 2.4 4.6 0 M-1.4 6 h3" />
  </g>
);

/** Standing: legs, wool, head. The head looks where `head` puts it. */
const Standing = ({ transform, head = "translate(93 37) rotate(4)", face }: { transform?: string; head?: string; face?: ReactNode }) => (
  <g transform={transform}>
    <Line d="M25 46 q-8 -3 -7 4 q1 5 6 2" />
    <Line d="M40 66 l-2 20 l5 0 M51 68 l0 19 l5 0 M74 68 l1 19 l5 0 M84 66 l3 20 l5 0" />
    <SheepWool />
    {face ?? <SheepHead transform={head} />}
  </g>
);

const LENS = (
  <>
    <circle cx="0" cy="0" r="15" className="pen-d pen-w" />
    <path className="pen-blue" filter={GRAIN} opacity=".55" d="M-9 5 q-3 -11 7 -14 q4 -1 6 1 q-9 3 -10 14 z" />
    <path className="pen-bar" d="M10.5 11 l10 11" />
  </>
);
const TOOTHY = "M0 0 q26 -24 60 -6 l16 -12 q-4 17 0 32 l-16 -11 q-32 19 -60 -3 z";

/** Leafy greens with their white stems, standing on 0. */
const Greens = () => (
  <>
    <Fill tone="sage" d="M-8 -26 q-26 -4 -28 -30 q4 -18 22 -14 q16 10 10 42 z" />
    <Fill tone="sage" d="M8 -26 q26 -4 28 -30 q-4 -18 -22 -14 q-16 10 -10 42 z" />
    <Fill tone="sage" d="M0 -28 q-20 -18 -12 -44 q12 -16 24 0 q9 26 -12 44 z" />
    <White d="M-6 -32 q-14 12 -14 24 q2 9 20 8 q18 1 20 -8 q0 -12 -14 -24 q-2 14 -6 14 q-4 0 -6 -14 z" />
    <Line d="M0 -34 v-32 M-12 -34 q-8 -10 -12 -22 M12 -34 q8 -10 12 -22 M-8 -20 q-2 9 -1 16 M8 -20 q2 9 1 16" />
  </>
);

const SCENES: Record<ArtId | "lens", { box: [number, number]; art: ReactNode }> = {
  bed: { box: [240, 168], art: (
    <>
      <Fill tone="butter" d="M196 14 q22 10 15 32 q-7 17 -27 13 q18 -8 17 -23 q-1 -13 -5 -22 z" />
      <Star at={[66, 44]} size={1.05} /><Star at={[132, 16]} size={1.1} /><Star at={[160, 50]} size={.75} />
      <Line d="M30 160 v-62 q0 -7 6 -7 q6 0 6 7 v62 M204 160 v-46 q0 -7 6 -7 q6 0 6 7 v46 M42 146 h162" />
      <White d="M44 140 q-5 -30 6 -46 q16 -9 34 0 q8 22 4 46 z" />
      <g transform="translate(26 46) scale(1.36)"><SheepWool /></g>
      <Dozing transform="translate(118 90) rotate(9) scale(1.28)" />
      <Fill tone="blue" d="M66 146 q8 -36 58 -40 q50 -5 76 20 q5 12 4 28 q-70 7 -138 0 z" />
      <Strokes d="M84 142 l24 -26 M98 148 l36 -38 M118 148 l36 -38 M138 149 l34 -34 M158 149 l28 -28 M178 149 l18 -18" />
      <White d="M92 119 q-4 -10 5 -11 q10 0 9 9 M142 108 q-2 -10 7 -10 q9 1 7 10" />
    </>
  ) },
  cramp: { box: [240, 150], art: (
    <>
      <Line d="M206 10 v132 M22 142 h200" />
      <Line d="M90 96 q-26 22 -44 42 l-8 -3 M108 100 q10 16 4 40 l9 1" />
      <Fill tone="pink" d="M63 108 q9 -9 17 -4 q0 10 -16 22 q-9 2 -9 -4 z" />
      <g transform="translate(56 36) rotate(-22 56 44) scale(1.12)"><SheepWool /></g>
      <Line d="M146 66 q26 -8 58 -18 M150 80 q26 -4 54 -10" />
      <SheepHead transform="translate(146 42) rotate(10) scale(1.2)" />
      <path d="M42 98 l-9 -5 M48 88 l-6 -8 M38 110 l-10 1" fill="none" stroke="var(--color-pink)" strokeWidth="3" strokeLinecap="round" />
    </>
  ) },
  partners: { box: [240, 128], art: (
    <>
      <Line d="M70 112 l-3 12 h6 M88 112 l3 12 h6 M112 116 l-2 10 h6 M130 116 l2 10 h6 M156 112 l-3 12 h6 M174 112 l3 12 h6" />
      <g transform="translate(24 40) scale(1)"><SheepWool /></g>
      <g transform="translate(104 40) scale(1)"><SheepWool /></g>
      <Fill tone="butter" d="M96 84 q0 -26 26 -26 q26 1 26 27 q-1 27 -26 27 q-26 -1 -26 -28 z" />
      <text x="122" y="94" textAnchor="middle" className="fill-ink font-brand" fontSize="24" fontWeight="700">镁</text>
      <SheepHead transform="translate(66 52) rotate(-6) scale(1.1)" />
      <SheepHead transform="translate(178 52) rotate(6) scale(1.1)" />
      <White d="M86 88 q8 -6 16 0 q-1 8 -9 7 q-7 0 -7 -7 z M142 88 q8 -6 16 0 q-1 8 -9 7 q-7 0 -7 -7 z" />
      <Spark at={[122, 46]} />
    </>
  ) },
  labels: { box: [250, 150], art: (
    <>
      <Line d="M10 142 h232" />
      <Fill tone="blue" d="M24 42 h40 v13 h-40 z" />
      <White d="M20 55 h48 q8 4 8 13 v74 h-64 v-74 q0 -9 8 -13 z" />
      <Line d="M12 78 h64 M12 124 h64 M22 90 h44 M22 100 h30" />
      <ellipse cx="34" cy="113" rx="8" ry="4" className="pen-d pen-w" />
      <Fill tone="butter" d="M184 34 h40 v13 h-40 z" />
      <White d="M180 47 h48 q8 4 8 13 v82 h-64 v-82 q0 -9 8 -13 z" />
      <Line d="M172 72 h64 M172 124 h64 M182 84 h44 M182 94 h30" />
      <ellipse cx="190" cy="111" rx="7" ry="4" className="pen-d pen-w" /><ellipse cx="206" cy="111" rx="7" ry="4" className="pen-d pen-w" /><ellipse cx="222" cy="111" rx="7" ry="4" className="pen-d pen-w" />
      <Line d="M108 122 l-3 20 h7 M136 122 l3 20 h7" />
      <g transform="translate(66 56) scale(1.02)"><SheepWool /></g>
      <SheepHead transform="translate(125 78) rotate(7) scale(1.25)" />
      <path className="pen-d" d="M121 42 q0 -10 9 -9 q8 2 5 10 q-6 4 -6 10 M129 59 v.8" />
    </>
  ) },
  fish: { box: [250, 140], art: (
    <>
      <Standing transform="translate(-14 26) scale(1.18)" face={<SheepHead transform="translate(92 38) rotate(8) scale(1.12)" />} />
      <g transform="translate(158 78) scale(1.04)">
        <Fill tone="blue" d={TOOTHY} />
        <Strokes d="M12 4 l10 -12 M24 8 l14 -18 M38 9 l12 -16" />
        <path className="pen-d pen-w" d="M10 -4 a3.4 3.4 0 1 0 .1 0 z" /><circle className="pen-k" cx="10.5" cy="-.8" r="1.5" />
        <Line d="M20 -9 q5 9 0 17" />
      </g>
      <g transform="translate(164 77)">
        <circle r="24" className="pen-d pen-w" />
        <Fill tone="blue" d="M-19 3 q12 -17 34 -21 a23 23 0 0 1 0 36 q-22 0 -34 -15 z" />
        <circle className="pen-d pen-w" cx="-1" cy="-3" r="7.5" /><circle className="pen-k" cx="0" cy="-2.5" r="3.2" />
        <Line d="M14 -14 q7 14 0 28 M-15 5 q5 3 9 2" />
        <circle r="24" fill="none" className="pen-d" /><path className="pen-bar" d="M-17 18 l-15 15" />
      </g>
      <Line d="M106 92 q10 18 24 17" />
      <Spark at={[168, 42]} turn={0} />
      <Line d="M226 48 a4 4 0 1 0 .1 0 M236 32 a2.6 2.6 0 1 0 .1 0" />
    </>
  ) },
  capsule: { box: [250, 130], art: (
    <>
      <White d="M122 34 h76 q32 2 32 34 q-1 31 -32 33 h-76 q-32 -2 -32 -33 q0 -32 32 -34 z" />
      <Fill tone="butter" d="M118 100 q-27 -4 -28 -31 q6 -5 14 0 q9 6 18 0 q10 -6 18 0 q4 3 8 2 v30 z" />
      <Strokes d="M100 92 l12 -18 M112 97 l14 -22 M126 99 l12 -18" />
      <Line d="M148 34 v67" />
      <Line d="M170 48 h28 q14 3 17 14" />
      <Standing transform="translate(-24 26) scale(1.06)" face={<SheepHead transform="translate(92 40) rotate(8) scale(1.12)" />} />
      <Line d="M10 122 h228" />
      <Spark at={[112, 26]} turn={-10} />
    </>
  ) },
  dinner: { box: [240, 150], art: (
    <>
      <g transform="translate(58 8) scale(1.16)"><SheepWool /></g>
      <SheepHead transform="translate(122 46) rotate(-3) scale(1.3)" />
      <White d="M14 100 h212 l-8 14 h-196 z" />
      <Line d="M36 114 v32 M204 114 v32" />
      <White d="M70 94 q50 -9 102 0 q-5 14 -51 14 q-47 0 -51 -14 z" />
      <g transform="translate(88 88) scale(.88)"><Fill tone="blue" d={TOOTHY} /><circle className="pen-k" cx="11" cy="-1" r="1.6" /><Line d="M20 -9 q5 9 0 17" /></g>
      <Line d="M50 74 l-3 30 M57 74 l-1 30 M190 104 q-2 -16 0 -30 q8 7 2 18" />
      <path d="M104 68 q-4 -5 0 -10 M150 68 q-4 -5 0 -10" className="pen-d" />
    </>
  ) },
  tube: { box: [230, 146], art: (
    <>
      <Standing transform="translate(4 30) scale(1.2)" face={<SheepHead transform="translate(92 36) rotate(6) scale(1.12)" />} />
      <g transform="translate(160 22) rotate(9)">
        <White d="M0 8 h24 v74 q-1 13 -12 13 q-12 0 -12 -13 z" />
        <Fill tone="butter" d="M0 38 q12 -5 24 0 v18 h-24 z" />
        <Fill tone="pink" d="M0 56 h24 v26 q-1 13 -12 13 q-12 0 -12 -13 z" />
        <Fill tone="blue" d="M-4 -4 h32 v13 h-32 z" />
        <Line d="M24 28 h-7 M24 46 h-7 M24 64 h-7" />
      </g>
      <Line d="M126 92 q14 2 24 -8" />
      <Spark at={[196, 18]} turn={24} />
    </>
  ) },
  gate: { box: [250, 150], art: (
    <>
      <Line d="M8 142 h234" />
      <White d="M124 142 v-86 q2 -30 32 -31 q31 1 32 31 v86 z" />
      <Fill tone="butter" d="M188 54 l34 -14 v96 l-34 6 z" />
      <Strokes d="M194 92 l22 -30 M194 114 l24 -32 M200 130 l18 -24" />
      <circle className="pen-k" cx="215" cy="92" r="2.4" />
      <Line d="M206 66 q-14 14 -20 32" />
      {[[22, 124], [50, 126], [78, 124], [106, 126], [150, 126]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i % 2 ? 4 : -5})`}>
          <White d="M-12 -13 q12 -5 24 0 q3 13 0 25 q-12 4 -24 0 q-3 -12 0 -25 z" />
          <text y="5" textAnchor="middle" className="fill-ink font-brand" fontSize="15" fontWeight="700">钙</text>
        </g>
      ))}
      <g transform="translate(140 34) scale(.94)"><SheepWool /></g>
      <Line d="M184 98 l-2 40 h6 M204 98 l2 38 h6" />
      <SheepHead transform="translate(192 62) rotate(-7) scale(1.12)" />
    </>
  ) },
  sun: { box: [250, 150], art: (
    <>
      <Line d="M8 142 h234" />
      <White d="M92 14 h142 v112 h-142 z" />
      <Fill tone="butter" d="M184 50 q0 -18 17 -18 q18 1 18 18 q-1 18 -18 18 q-17 -1 -17 -18 z" />
      <path d="M175 50 h-9 M180 34 l-7 -6 M182 66 l-7 6 M201 77 v9" fill="none" stroke="var(--color-butter)" strokeWidth="4" strokeLinecap="round" />
      <Line d="M163 14 v112 M84 126 h158 v7 h-158 z M104 32 l14 -10 M104 44 l28 -21" />
      <Line d="M34 116 l-3 26 h7 M78 116 l3 26 h7" />
      <g transform="translate(-10 32) scale(1.2)"><SheepWool /></g>
      <SheepHead transform="translate(84 58) rotate(5) scale(1.28)" />
      <White d="M99 92 q8 -7 15 1 q0 9 -9 8 q-7 -1 -6 -9 z" />
      <path className="pen-d" d="M58 24 q0 -10 9 -9 q8 2 5 10 q-6 4 -6 10 M66 41 v.8" />
    </>
  ) },
  bone: { box: [240, 146], art: (
    <>
      <Line d="M84 112 l-3 28 h7 M140 112 l3 28 h7 M10 140 h220" />
      <g transform="translate(46 28) scale(1.24)"><SheepWool /></g>
      <SheepHead transform="translate(116 46) rotate(-3) scale(1.3)" />
      <g transform="rotate(-9 116 92)">
        <Fill tone="butter" d="M46 82 q-14 -14 -2 -21 q12 -5 17 9 q55 5 110 0 q5 -14 17 -9 q12 7 -2 21 q14 14 2 21 q-12 5 -17 -9 q-55 -5 -110 0 q-5 14 -17 9 q-12 -7 2 -21 z" />
        <Strokes d="M70 88 l12 -12 M100 89 l12 -12 M130 89 l12 -12 M158 88 l10 -10" />
      </g>
      <White d="M80 92 q8 -8 16 0 q0 10 -9 9 q-7 0 -7 -9 z M140 82 q8 -8 16 0 q0 10 -9 9 q-7 0 -7 -9 z" />
    </>
  ) },
  sheet: { box: [230, 146], art: (
    <>
      <Line d="M70 114 l-3 26 h7 M112 114 l3 26 h7 M10 140 h210" />
      <g transform="translate(24 30) scale(1.2)"><SheepWool /></g>
      <White d="M128 34 l66 -8 l10 88 l-66 8 z" />
      <Line d="M139 50 l32 -4 M141 64 l28 -3 M184 59 l7 -1 M145 94 l28 -3 M187 90 l7 -1 M146 106 l24 -3 M189 102 l7 -1" />
      <Fill tone="butter" line={false} d="M140 74 l56 -7 l1.6 12 l-56 7 z" />
      <Line d="M143 80 l28 -3 M185 75 l7 -1" />
      <SheepHead transform="translate(100 56) rotate(8) scale(1.28)" />
      <White d="M126 88 q8 -7 15 1 q0 9 -9 8 q-7 -1 -6 -9 z" />
    </>
  ) },
  plaster: { box: [230, 146], art: (
    <>
      <Line d="M78 114 l-3 26 h7 M122 114 l3 26 h7 M10 140 h210" />
      <g transform="translate(34 30) scale(1.22)"><SheepWool /></g>
      <White d="M130 96 q22 -4 34 -24 q-4 -14 8 -17 q14 0 13 15 q-9 34 -46 44 z" />
      <Fill tone="pink" d="M151 78 l16 -14 q4 -3 7 0 l8 9 q3 4 0 7 l-17 13 q-4 3 -7 -1 l-8 -8 q-2 -3 1 -6 z" />
      <Line d="M161 80 l7 -6 M165 84 l6 -5" />
      <SheepHead transform="translate(112 54) rotate(10) scale(1.3)" />
      <Spark at={[192, 48]} turn={30} />
    </>
  ) },
  seesaw: { box: [250, 140], art: (
    <>
      <White d="M125 92 l24 40 h-48 z" />
      <Line d="M8 132 h234" />
      <Line d="M22 86 q104 6 206 8 M22 91 q104 7 206 8" />
      <g transform="translate(44 60)">
        <Fill tone="blue" d="M-20 6 q0 -20 20 -20 q20 1 20 20 q-1 18 -20 18 q-19 0 -20 -18 z" />
        <text y="13" textAnchor="middle" className="fill-ink font-brand" fontSize="21" fontWeight="700">药</text>
      </g>
      <g transform="translate(204 92) scale(.72)"><Greens /></g>
      <g transform="translate(78 4) scale(.88)"><SheepWool /></g>
      <Line d="M114 60 l-3 28 h6 M136 60 l3 28 h6 M102 46 q-14 -8 -20 -20 M150 46 q14 -8 20 -20" />
      <SheepHead transform="translate(126 26) scale(1.1)" />
    </>
  ) },
  greens: { box: [250, 142], art: (
    <>
      <Line d="M8 134 h234" />
      <g transform="translate(44 134) scale(1.14)"><Greens /></g>
      <g transform="translate(204 104)">
        <White d="M-32 -6 h64 l-6 34 h-52 z" />
        <Fill tone="butter" d="M-30 -8 q2 -10 11 -8 q4 -9 13 -4 q7 -7 14 0 q9 -4 12 4 q9 -1 10 8 z" />
        <Line d="M-8 -20 q10 -30 -8 -52 M0 -20 q8 -26 -4 -50 M-24 -74 l28 -8 M-26 -68 l30 -4" />
      </g>
      <Line d="M112 108 l-3 26 h7 M138 108 l3 26 h7" />
      <g transform="translate(66 36) scale(1.06)"><SheepWool /></g>
      <SheepHead transform="translate(126 58) rotate(4) scale(1.25)" />
    </>
  ) },
  steps: { box: [250, 146], art: (
    <>
      <White d="M14 140 v-86 h34 v34 h188 v52 z" />
      <Fill tone="butter" d="M48 88 h94 v52 h-94 z" />
      <Fill tone="blue" d="M142 88 h94 v52 h-94 z" />
      <Strokes d="M60 132 l30 -36 M80 134 l32 -38 M104 134 l28 -34 M154 132 l30 -36 M174 134 l32 -38 M198 134 l28 -34" />
      <Line d="M76 70 l-2 18 h6 M108 70 l2 18 h6 M172 70 l-2 18 h6 M204 70 l2 18 h6" />
      <g transform="translate(46 14) scale(.84)"><SheepWool /></g>
      <g transform="translate(142 14) scale(.84)"><SheepWool /></g>
      <SheepHead transform="translate(100 32) rotate(8) scale(1.08)" />
      <SheepHead transform="translate(182 32) rotate(-8) scale(1.08)" />
    </>
  ) },
  lens: { box: [112, 92], art: (
    <>
      <g transform="matrix(-1 0 0 1 122 4)">
        <Line d="M25 46 q-8 -3 -7 4 q1 5 6 2 M40 66 l-2 18 l5 0 M51 68 l0 17 l5 0 M74 68 l1 17 l5 0 M84 66 l3 18 l5 0" />
        <SheepWool /><SheepHead transform="translate(88 36) rotate(4)" />
      </g>
      <g transform="translate(17 50) scale(.86)">{LENS}</g>
      <Spark at={[12, 26]} turn={-30} />
    </>
  ) },
};

export function Art({ id, title, className = "" }: { id: ArtId | "lens"; title?: string; className?: string }) {
  const { box, art } = SCENES[id];
  const a11y = title ? ({ role: "img", "aria-label": title } as const) : ({ "aria-hidden": true } as const);
  return (
    <svg viewBox={`0 0 ${box[0]} ${box[1]}`} className={`block h-auto w-full overflow-visible ${className}`} style={{ filter: penFilter("line") }} focusable="false" {...a11y}>
      {art}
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

/** A pencil ring drawn around one number. */
export function Ring({ children }: { children: ReactNode }) {
  return (
    <span className="relative mx-1.5 inline-block px-1 font-medium whitespace-nowrap lining-nums">
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-1.5 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+12px)] overflow-visible" aria-hidden="true" focusable="false">
        <path d="M60 4 q-44 -5 -56 20 q-6 25 36 32 q48 4 56 -24 q2 -25 -44 -29" fill="none" stroke="var(--color-butter)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}
