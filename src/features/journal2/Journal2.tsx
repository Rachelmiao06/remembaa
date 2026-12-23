"use client";
// The Journal, at /journal: its own index over the sub-views shared with the earlier Journal (one supplement,
// month, about me, family) and the screen for adding one more. The open view is in the address (?s=<id>, ?v=<view>),
// so the phone's back gesture, a reload and a link from Today all agree with what is on screen.
import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AboutMe } from "@/features/journal/AboutMe";
import { Article } from "@/features/journal/Article";
import { Family } from "@/features/journal/Family";
import { Calendar } from "@/features/journal/History";
import { useToday } from "@/features/journal/parts";
import { AddMore } from "@/features/onboarding2/AddMore";
import { Shell2, TYPE } from "@/features/today2/calm";
import { C } from "@/features/today2/content";
import { SavedNotice2 } from "@/features/today2/SavedNotice2";
import { IdentityAsk } from "@/features/today2/Sheets2";
import { isKnown } from "@/lib/day";
import { useStore } from "@/lib/store";
import { Index2 } from "./Index2";
import { hrefOf, viewOf, type View2 } from "./view";

function Screen({ view, open, back }: { view: View2; open: (v: View2) => void; back: () => void }) {
  const s = useStore();
  const today = useToday();
  const unsure = view.name === "article" && isKnown(view.id) && s.items[view.id].included && !s.items[view.id].sure;
  return (
    <Shell2 tab={view.name === "add" ? null : "journal"}>
      <SavedNotice2 s={s} />
      {view.name === "index" ? <Index2 s={s} today={today} open={open} /> : null}
      {view.name === "article" ? (
        <Article key={view.id} s={s} id={view.id} today={today} onBack={back} openCalendar={() => open({ name: "calendar" })}
          identity={unsure ? (
            <section aria-label={C.unsure} className="bg-butter px-5 pt-3 pb-3">
              <h2 className={TYPE.name}>{C.unsure}</h2>
              <IdentityAsk id={view.id} onGone={back} />
            </section>
          ) : undefined} />
      ) : null}
      {view.name === "calendar" ? <Calendar s={s} today={today} onBack={back} /> : null}
      {view.name === "about" ? <AboutMe s={s} onBack={back} /> : null}
      {view.name === "family" ? <Family s={s} onBack={back} /> : null}
      {view.name === "add" ? <AddMore s={s} done={back} /> : null}
    </Shell2>
  );
}

function Views() {
  const router = useRouter();
  const params = useSearchParams();
  const view = viewOf(params);
  /** Views opened from inside the Journal and not yet left. None: the way back is the index itself. */
  const depth = useRef(0);
  useEffect(() => {
    /* Runs again whenever the tab is come back to: what was opened before that is no longer one step behind. */
    depth.current = 0;
    const left = () => { depth.current = Math.max(0, depth.current - 1); };
    window.addEventListener("popstate", left);
    return () => window.removeEventListener("popstate", left);
  }, []);
  const open = (v: View2) => { depth.current += 1; router.push(hrefOf(v)); };
  const back = () => { if (depth.current > 0) router.back(); else router.replace("/journal"); };
  return <Screen view={view} open={open} back={back} />;
}

const nothing = () => {};

export function Journal2() {
  return <Suspense fallback={<Screen view={{ name: "index" }} open={nothing} back={nothing} />}><Views /></Suspense>;
}
