"use client";
// The two marks beside a supplement's name, the same in every list: the book leads to its explanation, the amber "i" to what to ask a pharmacist.
import type { ReactNode } from "react";
import { InfoDot } from "@/components/ui";
import { T } from "@/features/today/content";
import { C } from "@/features/today2/content";
import { Icon } from "@/features/today2/calm";
import type { Marks } from "@/lib/marks";
import { D } from "./content";

/** Where a page of a supplement opens. Nothing: at the top. */
export type DetailAt = "learn" | "ask" | null;

/** The letters of a name lie above the tap areas of the marks, also when those wrap below it. */
export const NameText = ({ children }: { children: ReactNode }) => <span className="relative z-[2]">{children}</span>;

export function NameMarks({ name, marks, onOpen }: { name: string; marks: Marks; onOpen: (at: DetailAt) => void }) {
  if (!marks.learn && marks.questions === 0) return null;
  return (
    /* Both stay together. Where the name leaves no room (large text, a long name) they stand below it, never on top of it. */
    <span className="inline-flex shrink-0 items-end">
      {marks.learn ? (
        /* Drawn at 22px. The tap area is 44px high and reaches up more than down, so the line below keeps its own. */
        <button type="button" data-learn-link aria-haspopup="dialog" aria-label={D.learn(name)} onClick={() => onOpen("learn")}
          className="relative z-[1] shrink-0 rounded-flat border-0 bg-transparent p-0 text-ink after:absolute after:-inset-x-[0.7rem] after:-top-[1.2rem] after:-bottom-[0.2rem] after:content-['']">
          <Icon name="book" />
        </button>
      ) : null}
      {marks.questions > 0 ? <InfoDot label={C.ask(name, T.askPharmacist(marks.questions))} onPress={() => onOpen("ask")} className={`z-[1] mb-[0.1rem] shrink-0 ${marks.learn ? "ml-4" : ""}`} /> : null}
    </span>
  );
}

/** How much each time, or the way to it. In every list it opens the same check, and nothing else does. The tap area reaches down, away from the marks beside the name. */
export function DoseLink({ children, name, onPress }: { children: ReactNode; name: string; onPress: () => void }) {
  return (
    <button type="button" data-dose-link aria-haspopup="dialog" onClick={onPress}
      className="relative z-[1] rounded-flat border-0 bg-transparent p-0 text-left text-inherit after:absolute after:-inset-x-2 after:-top-2.5 after:h-(--tap) after:content-['']">
      {children}<span aria-hidden="true">{"\u00a0›"}</span><span className="sr-only">，{name}</span>
    </button>
  );
}
