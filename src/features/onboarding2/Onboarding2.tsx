"use client";
// The revised first-time flow: add, check, personalise, then the proposed day.
// The step lives in the URL (?step=), so back works and a reload resumes. It is saved too, so that coming back
// later goes on from there; every answer lives in the store.
import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Shell2 } from "@/features/today2/calm";
import { dateKey } from "@/lib/intake";
import { allowedStep, resumeOnboardingHref } from "@/lib/resume";
import { finishOnboarding, isReady, leaveDemo, update, useStore } from "@/lib/store";
import { RestorePage } from "@/features/backup/BackupPage";
import { SavedNotice2 } from "@/features/today2/SavedNotice2";
import { askAfterSetup } from "@/native/setup";
import { COPY, isStep, type StepId } from "./content";
import { Add } from "./Add";
import { AddMore } from "./AddMore";
import { Photo } from "./Photo";
import { Products } from "./Products";
import { You } from "./You";
import { Routine } from "./Routine";

/** Steps pushed in this visit and not yet undone. */
let pushed = 0;

function Flow() {
  const s = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("step");
  const step: StepId = allowedStep(s, isStep(raw) ? raw : "add");
  const adding = params.get("add") === "1";
  const restoring = params.get("restore") === "1";
  const go = (to: StepId) => { pushed += 1; router.push(`/onboarding?step=${to}`); };
  /* Back undoes the last step forward, so the system back gesture and the chevron agree. After a reload there is nothing to undo. */
  const back = (to: StepId) => { if (pushed > 0) { pushed -= 1; router.back(); } else router.replace(`/onboarding?step=${to}`); };

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  /* Entered afresh, for example from Today: nothing of an earlier visit is left to undo. */
  useEffect(() => { pushed = 0; }, []);

  /** False until this visit has been sent to the right place. */
  const arrived = useRef(false);
  /** The screen this tab saved last. Another tab may be elsewhere in setup: only moving here is saved, or the two would answer each other forever. */
  const kept = useRef<StepId | null>(null);
  useEffect(() => () => { arrived.current = false; kept.current = null; }, []);
  useEffect(() => {
    if (adding || !isReady(s)) return;
    if (!arrived.current) {
      /* Coming here from the demo ends it. This runs again with the person's own state. */
      if (s.demo) return leaveDemo();
      arrived.current = true;
      const to = s.onboarded || step === raw ? null : raw === null ? resumeOnboardingHref(s) : "/onboarding";
      if (to && (raw !== null || to !== "/onboarding")) return router.replace(to);
    }
    /* On the way to the demo: nothing of it belongs to this flow. */
    if (s.demo) return;
    if (s.onboarded) return router.replace("/");
    if (kept.current === step) return;
    kept.current = step;
    if (s.setupStep !== step && (s.setupStep || step !== "add")) update({ setupStep: step });
  }, [s, raw, step, adding, router]);

  if (adding) return <AddMore s={s} done={() => router.push("/journal")} />;
  if (!isReady(s) || s.onboarded) return null;
  if (restoring) return <RestorePage s={s} back={COPY.back} onBack={() => back("add")} />;
  const demo = () => router.push("/");

  switch (step) {
    case "add": return <Add next={() => go("products")} failed={() => go("photo")} demo={demo} restore={() => { pushed += 1; router.push("/onboarding?restore=1"); }} />;
    case "photo": return <Photo s={s} back={() => back("add")} next={() => go("products")} demo={demo} />;
    case "products": return <Products s={s} back={() => back("add")} next={() => go("you")} failed={() => go("photo")} />;
    case "you": return <You s={s} back={() => back("products")} next={() => go("routine")} />;
    case "routine": return <Routine s={s} back={() => back("you")} start={() => { update({ who: s.who ?? "self" }); finishOnboarding(dateKey(new Date())); askAfterSetup(s, dateKey(new Date())); }} />;
  }
}

export function Onboarding2() {
  return (
    <Shell2 tab={null}>
      <SavedNotice2 s={useStore()} />
      <Suspense fallback={null}><Flow /></Suspense>
    </Shell2>
  );
}
