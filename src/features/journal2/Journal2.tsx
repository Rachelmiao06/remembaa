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
import { ContextSection } from "@/features/planning/ContextSection";
import { FamilyPreview, FamilyPreviewLink } from "@/features/planning/FamilyPreview";
import { PlanBlock } from "@/features/planning/PlanBlock";
import { ComboPage } from "@/features/planning/ComboPage";
import { BACK_TO_JOURNAL } from "./content";
import { AddMore } from "@/features/onboarding2/AddMore";
import { Shell2, TYPE } from "@/features/today2/calm";
import { C } from "@/features/today2/content";
import { SavedNotice2 } from "@/features/today2/SavedNotice2";
import { IdentityAsk } from "@/features/today2/Sheets2";
import { SheepSetting } from "@/features/sheep/SheepSetting";
import { TextAction } from "@/components/ui";
import { isKnown, routineItems } from "@/lib/day";
import { useStore } from "@/lib/store";
import { Index2 } from "./Index2";
import { hrefOf, viewOf, type View2 } from "./view";

function Screen({ view, open, back }: { view: View2; open: (v: View2) => void; back: () => void }) {
  const s = useStore();
  const today = useToday();
  const unsure = view.name === "article" && isKnown(view.id) && s.items[view.id].included && !s.items[view.id].sure;
  /* Sent here for one part of a long page: it is opened and brought up. */
  const target = view.name === "article" && view.check && !unsure ? "details#check-bottle" : view.name === "about" && view.part ? `[data-part="${view.part}"] details` : null;
  const place = view.name === "article" ? view.id : view.name;
  useEffect(() => {
    if (!target) return;
    const t = window.setTimeout(() => {
      const el = Array.from(document.querySelectorAll<HTMLDetailsElement>(target)).find((d) => d.getClientRects().length > 0 && !(target.includes("medicines") && !d.querySelector("summary")?.textContent?.startsWith("在吃的药")));
      if (!el) return;
      el.open = true;
      el.scrollIntoView({ block: "start" });
      el.querySelector("summary")?.focus({ preventScroll: true });
    }, 120);
    return () => window.clearTimeout(t);
  }, [target, place]);
  /* One taken off the list keeps its page for the records, and has no plan any more. */
  const planned = view.name === "article" && today !== null && routineItems(s).some((x) => x.id === view.id);
  return (
    <Shell2 tab={view.name === "add" ? null : "journal"}>
      <SavedNotice2 s={s} />
      {view.name === "index" ? <Index2 s={s} today={today} open={open} /> : null}
      {view.name === "article" ? (
        <>
        {/* The shared page ends with its own way back. The plan follows it here, so that line is drawn after the plan instead. */}
        <div className={planned ? "*:pb-0! [&_article>div:last-child]:hidden" : undefined}>
        <Article key={view.id} s={s} id={view.id} today={today} onBack={back} openCalendar={() => open({ name: "calendar" })}
          identity={unsure ? (
            <section aria-label={C.unsure} className="bg-butter px-5 pt-3 pb-3">
              <h2 className={TYPE.name}>{C.unsure}</h2>
              <IdentityAsk id={view.id} onGone={back} />
            </section>
          ) : undefined} />
        </div>
        {planned && today ? (
          <div className="pb-10">
            <PlanBlock key={view.id} s={s} id={view.id} today={today} />
            <div className="mt-[30px] border-t-(length:--rule) border-ink px-5 pt-2"><TextAction onPress={back} underline={false}>{BACK_TO_JOURNAL}</TextAction></div>
          </div>
        ) : null}
        </>
      ) : null}
      {view.name === "calendar" ? <Calendar s={s} today={today} onBack={back} /> : null}
      {view.name === "about" ? (
        <>
          <div data-part="medicines" className="*:pb-0!"><AboutMe s={s} onBack={back} /></div>
          <div className="pb-[30px]"><SheepSetting s={s} /></div>
          {today ? <div data-part="context"><ContextSection s={s} today={today} openReview={() => open({ name: "review" })} /></div> : null}
        </>
      ) : null}
      {view.name === "family" ? (
        <>
          <div className="*:pb-0!"><Family s={s} onBack={back} /></div>
          <FamilyPreviewLink s={s} open={() => open({ name: "family-preview" })} />
        </>
      ) : null}
      {view.name === "family-preview" ? <FamilyPreview s={s} today={today} onBack={back} /> : null}
      {view.name === "review" ? <ComboPage s={s} today={today} onBack={back} openCheck={(id) => open({ name: "article", id, check: true })} openAbout={(part) => open({ name: "about", part })} /> : null}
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
