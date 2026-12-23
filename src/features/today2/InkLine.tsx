"use client";
// The coloured pen line that runs down the day as the page is scrolled, over the grey one. It only draws: the
// scroll is never held, snapped or lengthened, and nothing here touches a record, a reminder or which group is now.
import { useEffect, useId, useRef } from "react";
import type { HighlightTone } from "@/components/ui";

/** Less than this left to scroll: the page counts as one that does not scroll, and the line is simply there. */
const SCROLLS = 24;
/** How high in the window a group is when it is being read. */
const READING = 0.34;
/** Where the last colour starts to turn into the next, above the next node. */
const TURN = 70;
/** The middle of the gutter, where the nodes sit. */
const X = 27;

const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** Straight down, by a hand that is not quite steady. */
function penPath(from: number, to: number): string {
  let d = `M${X} ${from}`;
  let x = X;
  for (let y = from + 22; y < to + 22; y += 22) {
    const end = Math.min(y, to);
    const next = X + Math.sin(end * 0.071) * 1.1 + Math.sin(end * 0.19) * 0.5;
    d += ` Q ${x + (next - x) * 0.5 + 0.6} ${end - 11} ${next} ${end}`;
    x = next;
  }
  return d;
}

/**
 * Put it first inside the positioned list. It finds the groups by [data-slot], their nodes by [data-node] and the
 * end of the line by [data-end]. `tones` are the colours of the groups, in the order they stand on the page.
 */
export function InkLine({ tones, still, sleepy }: { tones: HighlightTone[]; still: boolean; /** The last group is the evening: a sheep may sleep under it. */ sleepy: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const measure = useRef<() => void>(() => {});
  const id = useId();

  useEffect(() => {
    const el = svg.current;
    const list = el?.parentElement;
    if (!el || !list) return;
    const ink = el.querySelector("path")!;
    const gradient = el.querySelector("linearGradient")!;
    const page = list.closest("main");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let groups: HTMLElement[] = [];
    let nodes: number[] = []; // from the top of the list
    let top = 0; // the list, from the top of the page
    let end = 0;
    let length = 0;
    let frame = 0;

    const draw = (scrolled: boolean) => {
      frame = 0;
      if (nodes.length === 0) return;
      const moving = !still && !reduced.matches;
      const height = window.innerHeight;
      const max = document.documentElement.scrollHeight - height;
      const drives = moving && max > SCROLLS;
      let at = end;
      if (drives) {
        /* The pen is at reading height at the top of the page and at the end of the line at the bottom of it. */
        const start = Math.max(height * READING, top + nodes[0] + 24);
        const y = Math.max(0, Math.min(max, window.scrollY));
        at = y + start + (top + end - max - start) * (y / max) - top;
      }
      ink.style.strokeDashoffset = String(length * (1 - clamp((at - nodes[0]) / (end - nodes[0]))));
      groups.forEach((g, i) => {
        const seen = at >= nodes[i] - 2;
        if (seen && scrolled && moving && !g.hasAttribute("data-seen")) g.setAttribute("data-pop", "");
        g.toggleAttribute("data-seen", seen);
      });
      const endInView = top + end + 40 - window.scrollY < height - 64;
      page?.toggleAttribute("data-asleep", drives && sleepy && endInView && at >= nodes[nodes.length - 1]);
    };

    const lay = () => {
      const box = list.getBoundingClientRect();
      if (box.height === 0) return;
      const middle = (n: Element) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 - box.top; };
      groups = Array.from(list.querySelectorAll<HTMLElement>("[data-slot]"));
      nodes = groups.map((g) => middle(g.querySelector("[data-node]")!));
      const last = list.querySelector("[data-end]");
      if (nodes.length === 0 || !last) return;
      top = box.top + window.scrollY;
      end = last.getBoundingClientRect().top - box.top;
      ink.setAttribute("d", penPath(nodes[0], end));
      length = ink.getTotalLength();
      ink.style.strokeDasharray = String(length);
      gradient.setAttribute("y1", String(nodes[0]));
      gradient.setAttribute("y2", String(end));
      gradient.querySelectorAll("stop").forEach((stop, i) => {
        const n = Math.floor(i / 2);
        const y = i % 2 === 0 ? nodes[n] : Math.max(nodes[n], (nodes[n + 1] ?? end + TURN) - TURN);
        stop.setAttribute("offset", String(clamp((y - nodes[0]) / (end - nodes[0]))));
      });
      draw(false);
    };

    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => draw(true)); };
    const sizes = new ResizeObserver(lay);
    sizes.observe(list);
    sizes.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", lay);
    reduced.addEventListener("change", lay);
    measure.current = lay;
    lay();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", lay);
      reduced.removeEventListener("change", lay);
      measure.current = () => {};
      page?.removeAttribute("data-asleep");
    };
  }, [still, sleepy]);

  /* Another day, a group opened or moved: the nodes may stand elsewhere. */
  useEffect(() => { measure.current(); });

  return (
    <svg ref={svg} aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 size-full overflow-visible">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0">
          {tones.flatMap((tone, i) => [0, 1].map((k) => <stop key={`${i}-${k}`} style={{ stopColor: `var(--color-${tone})` }} />))}
        </linearGradient>
      </defs>
      <path stroke={`url(#${id})`} strokeLinecap="round" className="fill-none stroke-(length:--pen-ink)" />
    </svg>
  );
}
