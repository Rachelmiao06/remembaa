"use client";
// The line that joins the groups of the day, drawn by hand: a faint grey pen line, and over it the same line in
// colour, which runs down the page with the reading position and back up again. It only draws: the scroll is never
// held, snapped or lengthened, and nothing here touches a record, a reminder or which group is now.
import { useEffect, useId, useRef } from "react";
import type { HighlightTone } from "@/components/ui";

/** Less than this left to scroll: the page counts as one that does not scroll, and the whole line is coloured. */
const SCROLLS = 24;
/** How high in the window a group is when it is being read. */
const READING = 0.34;
/** Where the last colour starts to turn into the next, above the next node. */
const TURN = 70;
/** The middle of the gutter, where the nodes sit. */
const X = 27;
/** One movement of the hand. The same at any length: a longer day gets more of them, not longer ones. */
const STROKE = 11;
/** How long the pen takes to catch up with the finger, roughly, in ms. */
const LAG = 90;
/** The pen has to go this far back above a node before the node answers again. */
const AGAIN = 40;

const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** Where a hand that is not quite steady is at height `y`. The three waves never fall together the same way twice. */
const hand = (y: number) => X + Math.sin(y * 0.071) * 1.2 + Math.sin(y * 0.19) * 0.45 + Math.sin(y * 0.0173 + 1) * 0.7;
/** The second time the pen goes over the line it lands a little beside the first, so the line is thicker here and thinner there. */
const beside = (y: number) => hand(y) + Math.sin(y * 0.043 + 2) * 1.05 + Math.sin(y * 0.117) * 0.5;

/** One unbroken line that leaves each point in the direction it arrived in, so there are no corners. */
function penPath(at: (y: number) => number, from: number, to: number): string {
  const lean = (y: number) => (at(y + 1) - at(y - 1)) / 2;
  let d = `M${at(from).toFixed(2)} ${from}`;
  for (let y = from; y < to; y += STROKE) {
    const end = Math.min(y + STROKE, to);
    const third = (end - y) / 3;
    d += ` C ${(at(y) + lean(y) * third).toFixed(2)} ${(y + third).toFixed(2)} ${(at(end) - lean(end) * third).toFixed(2)} ${(end - third).toFixed(2)} ${at(end).toFixed(2)} ${end}`;
  }
  return d;
}

/** One tiny elastic answer of a node. */
const ELASTIC: Keyframe[] = [
  { transform: "scale(1)", easing: "ease-out" },
  { transform: "scale(1.13)", offset: 0.28, easing: "ease-in-out" },
  { transform: "scale(0.965)", offset: 0.56, easing: "ease-in-out" },
  { transform: "scale(1.02)", offset: 0.78, easing: "ease-in-out" },
  { transform: "scale(1)" },
];

/**
 * Put it first inside the positioned list. It finds the nodes by [data-node] and the end of the line by [data-end].
 * `tones` are the colours of the groups, in the order they stand on the page. Without `moves` the whole line is coloured.
 */
export function InkLine({ tones, moves }: { tones: HighlightTone[]; moves: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const measure = useRef<() => void>(() => {});
  const id = useId();

  useEffect(() => {
    const el = svg.current;
    const list = el?.parentElement;
    if (!el || !list) return;
    const [grey, ...inks] = Array.from(el.querySelectorAll("path"));
    const gradient = el.querySelector("linearGradient")!;
    /* Measured when the layout changes, only read while scrolling. Heights are from the top of the list. */
    let nodes: HTMLElement[] = [];
    let ys: number[] = [];
    let passed: boolean[] = [];
    let lengths: number[] = [];
    let drawn = "";
    let top = 0; // the list, from the top of the page
    let end = 0;
    let height = 0;
    let max = 0;
    let at: number | null = null;
    let frame = 0;
    let before = 0;

    const target = () => {
      if (!moves || max <= SCROLLS) return end;
      /* The pen is at reading height at the top of the page and at the end of the line at the bottom of it. */
      const start = Math.max(height * READING, top + ys[0] + 24);
      const y = Math.max(0, Math.min(max, window.scrollY));
      return Math.max(ys[0], Math.min(end, y + start + (top + end - max - start) * (y / max) - top));
    };

    const paint = (y: number, answers: boolean) => {
      const left = 1 - clamp((y - ys[0]) / (end - ys[0]));
      inks.forEach((ink, i) => { ink.style.strokeDashoffset = (lengths[i] * left).toFixed(1); });
      nodes.forEach((node, i) => {
        if (!passed[i] && y >= ys[i] - 2) {
          passed[i] = true;
          if (answers) node.animate(ELASTIC, 640);
        } else if (passed[i] && y < ys[i] - AGAIN) passed[i] = false;
      });
    };

    const step = (time: number) => {
      frame = 0;
      if (at === null) return;
      const goal = target();
      const gone = before ? Math.min(64, time - before) : 16;
      before = time;
      const next = at + (goal - at) * (1 - Math.exp(-gone / LAG));
      at = Math.abs(goal - next) < 0.3 ? goal : next;
      paint(at, true);
      if (at !== goal) frame = requestAnimationFrame(step);
      else before = 0;
    };
    const go = () => { if (!frame) frame = requestAnimationFrame(step); };

    const lay = () => {
      const box = list.getBoundingClientRect();
      const last = list.querySelector("[data-end]");
      const found = Array.from(list.querySelectorAll<HTMLElement>("[data-node]"));
      if (box.height === 0 || !last || found.length === 0) return;
      if (found.length !== nodes.length || found.some((n, i) => n !== nodes[i])) passed = found.map(() => false);
      nodes = found;
      /* By offsets inside its row: those do not see an answer that may be running. */
      ys = found.map((n) => n.parentElement!.getBoundingClientRect().top - box.top + n.offsetTop + n.offsetHeight / 2);
      top = box.top + window.scrollY;
      end = last.getBoundingClientRect().top - box.top;
      height = window.innerHeight;
      max = document.documentElement.scrollHeight - height;
      const shape = [...ys, end].map(Math.round).join();
      if (shape !== drawn) {
        drawn = shape;
        const lines = [hand, beside].map((path) => penPath(path, ys[0], end));
        grey.setAttribute("d", lines[0]);
        lengths = inks.map((ink, i) => {
          ink.setAttribute("d", lines[i]);
          const length = Math.ceil(ink.getTotalLength()) + 1;
          ink.style.strokeDasharray = String(length);
          return length;
        });
        gradient.setAttribute("y1", String(ys[0]));
        gradient.setAttribute("y2", String(end));
        /* Two stops for each group: its colour at the node, and still its colour until just above the next one. */
        gradient.querySelectorAll("stop").forEach((stop, i) => {
          const n = Math.floor(i / 2);
          const y = i % 2 === 0 ? ys[n] : Math.max(ys[n], (ys[n + 1] ?? end + TURN) - TURN);
          stop.setAttribute("offset", String(clamp((y - ys[0]) / (end - ys[0]))));
        });
      }
      if (at === null || !moves) {
        at = target();
        paint(at, false);
      } else {
        paint(at, false);
        go();
      }
    };

    const sizes = new ResizeObserver(lay);
    sizes.observe(list);
    sizes.observe(document.body);
    window.addEventListener("resize", lay);
    if (moves) window.addEventListener("scroll", go, { passive: true });
    measure.current = lay;
    lay();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("resize", lay);
      window.removeEventListener("scroll", go);
      measure.current = () => {};
    };
  }, [moves]);

  /* Another day, a group opened or moved: the nodes may stand elsewhere. */
  useEffect(() => { measure.current(); });

  return (
    <svg ref={svg} data-line aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 size-full overflow-hidden">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0">
          {tones.flatMap((tone, i) => [0, 1].map((k) => <stop key={`${i}-${k}`} style={{ stopColor: `var(--color-${tone})` }} />))}
        </linearGradient>
      </defs>
      <path strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-line-soft stroke-(length:--rule)" />
      <path stroke={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-(length:--pen-ink)" />
      <path stroke={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-(length:--pen-mark)" />
    </svg>
  );
}
