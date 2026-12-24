"use client";
/* eslint-disable @next/next/no-img-element -- the person's own photo, shown on this device, never uploaded */
// What a photo gave: the photo with a mark on every bottle that is in the list, and the packages one bottle may be.
import { useMemo, type MouseEvent } from "react";
import { Bottle, Note } from "@/features/recognize/Finder";
import { useLabelIndex } from "@/features/recognize/load";
import type { Look } from "@/features/recognize/look";
import { gather } from "@/lib/label-index";
import { relabelItem, type State } from "@/lib/store";
import { COPY } from "./content";

const c = COPY.photo;

/** A bottle without a mark is one that was missed: touching it adds it. */
export function Shot({ s, look, onTap }: { s: State; look: Look; onTap: ((x: number, y: number) => void) | null }) {
  /* A click, not a touch: a scroll that begins on the photo adds nothing. */
  const put = (e: MouseEvent<HTMLDivElement>) => {
    if (!onTap || (e.target as HTMLElement).closest("[data-mark]")) return;
    const r = e.currentTarget.getBoundingClientRect();
    onTap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  return (
    <div className="relative mx-auto w-fit max-w-full touch-manipulation select-none" onClick={put}>
      <img src={look.url} alt={c.alt} draggable={false} className={`block max-w-full bg-paper ${look.is === "fetching" || look.is === "reading" ? "max-h-[48dvh]" : "max-h-[32dvh]"}`} />
      {look.marks.filter((m) => s.items[m.id]?.included).map((m) => (
        <span key={m.id} data-mark role="img" aria-label={c.mark(s.items[m.id].name)} style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}
          className="absolute flex size-9 -translate-1/2 items-center justify-center">
          <span className="flex size-6 items-center justify-center rounded-dot border-(length:--rule) border-ink bg-butter">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
        </span>
      ))}
    </div>
  );
}

/** The packages that fit what was read. Choosing one keeps its record; name, time and amount stay as they are. */
export function Packages({ s, id, done }: { s: State; id: string; done: () => void }) {
  const [state] = useLabelIndex(true);
  const seen = s.items[id].seen;
  const candidates = useMemo(() => (state.is === "ready" && seen ? gather(state.index.packs.filter((p) => seen.ids.includes(p.dsldId))) : []), [state, seen]);
  if (state.is !== "ready") return state.is === "failed" ? <Note>{c.failed}</Note> : null;
  return <Bottle quiet index={state.index} s={{ is: "found", brand: seen?.brand ?? "", candidates, missingCount: null, countOpen: false }}
    onPick={(l) => { relabelItem(id, l.picked, "wrong"); done(); }} onNone={done} />;
}
