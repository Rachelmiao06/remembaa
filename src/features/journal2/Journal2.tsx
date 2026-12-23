"use client";
// The Journal, at /journal: its own index over the sub-views shared with the earlier Journal (one supplement,
// month, about me, family) and the screen for adding one more. The open view is in the address (?s=<id>, ?v=<view>),
// so the phone's back gesture, a reload and a link from Today all agree with what is on screen.
import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AboutMe } from "@/features/journal/AboutMe";
import { Article } from "@/features/journal/Article";
import { Health } from "@/features/journal/Health";
import { ReminderSettings } from "@/features/journal/ReminderSettings";
import { useToday } from "@/features/journal/parts";
import { SharePage } from "@/features/share/SharePage";
import { BackupPage } from "@/features/backup/BackupPage";
import { ComboPage } from "@/features/planning/ComboPage";
import { Records } from "@/features/planning/Records";
import { AddMore } from "@/features/onboarding2/AddMore";
import { Shell2, TYPE } from "@/features/today2/calm";
import { C } from "@/features/today2/content";
import { SavedNotice2 } from "@/features/today2/SavedNotice2";
import { IdentityAsk } from "@/features/today2/Sheets2";
import { isKnown } from "@/lib/day";
import { useStore } from "@/lib/store";
import { BACK } from "@/features/secondary/labels";
import { J } from "./content";
import { Index2 } from "./Index2";
import { hrefOf, viewOf, type View2 } from "./view";

function Screen({ view, open, swap, back }: { view: View2; open: (v: View2) => void; swap: (v: View2) => void; back: () => void }) {
  const s = useStore();
  const today = useToday();
  const unsure = view.name === "article" && isKnown(view.id) && s.items[view.id].included && !s.items[view.id].sure;
  /* Sent here to check the bottle: that part is opened and brought up. */
  const check = view.name === "article" && !!view.check && !unsure;
  /* 记录 and 计划 are two halves of one page. */
  const records = view.name === "calendar" || view.name === "plans";
  const place = view.name === "article" ? view.id : view.name;
  useEffect(() => {
    if (!check) return;
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLDetailsElement>("details#check-bottle");
      /* The amounts of the facts panel are part of the same errand. */
      const panel = document.querySelector<HTMLDetailsElement>("details#facts-panel");
      if (panel) panel.open = true;
      if (!el) return;
      el.open = true;
      el.scrollIntoView({ block: "start" });
      el.querySelector("summary")?.focus({ preventScroll: true });
    }, 120);
    return () => window.clearTimeout(t);
  }, [check, place]);
  const openItem = (id: string) => open({ name: "article", id });
  return (
    <Shell2 tab={view.name === "add" ? null : "journal"}>
      <SavedNotice2 s={s} />
      {view.name === "index" ? <Index2 s={s} today={today} open={open} /> : null}
      {view.name === "article" ? (
        <Article key={view.id} s={s} id={view.id} today={today} onBack={back} openCalendar={() => open({ name: "calendar" })}
          tab={view.tab ?? "use"} onTab={(t) => swap(t === "learn" ? { name: "article", id: view.id, tab: "learn" } : { name: "article", id: view.id })}
          openHealth={() => open({ name: "health", part: "medicines" })}
          identity={unsure ? (
            <section aria-label={C.unsure} className="-mx-5 mt-5 bg-butter px-5 pt-3 pb-3">
              <h2 className={TYPE.name}>{C.unsure}</h2>
              <IdentityAsk id={view.id} onGone={back} />
            </section>
          ) : undefined} />
      ) : null}
      {records ? <Records s={s} today={today} tab={view.name === "plans" ? "plans" : "records"} onTab={(t) => swap({ name: t === "plans" ? "plans" : "calendar" })} onBack={back} openItem={openItem} openHealth={() => open({ name: "health", part: "context" })} /> : null}
      {view.name === "about" && !view.part ? <AboutMe s={s} onBack={back} open={(name) => open({ name })} openItem={openItem} /> : null}
      {view.name === "health" || (view.name === "about" && view.part) ? <Health s={s} today={today} part={view.part} onBack={back} openReview={() => open({ name: "review" })} openItem={openItem} /> : null}
      {view.name === "reminders" ? <ReminderSettings s={s} onBack={back} /> : null}
      {view.name === "family" ? <SharePage s={s} today={today} back={J.title} onBack={back} /> : null}
      {view.name === "backup" ? <BackupPage s={s} back={BACK} onBack={back} /> : null}
      {view.name === "review" ? <ComboPage s={s} today={today} onBack={back} openCheck={(id) => open({ name: "article", id, check: true })} openAbout={(part) => open({ name: "health", part })} /> : null}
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
  /** The other half of the page already open: not a step to go back over. */
  const swap = (v: View2) => router.replace(hrefOf(v), { scroll: false });
  const back = () => { if (depth.current > 0) router.back(); else router.replace("/journal"); };
  return <Screen view={view} open={open} swap={swap} back={back} />;
}

const nothing = () => {};

export function Journal2() {
  return <Suspense fallback={<Screen view={{ name: "index" }} open={nothing} swap={nothing} back={nothing} />}><Views /></Suspense>;
}
