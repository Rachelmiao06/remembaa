"use client";
// The first-time flow. The step lives in the URL (?step=), so back works and a reload resumes;
// every answer lives in the store.
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/features/shell/AppShell";
import { dateKey } from "@/lib/intake";
import { finishOnboarding, useStore } from "@/lib/store";
import { isStep, progressOf, STEPS, type StepId } from "./content";
import { AddOne } from "./AddOne";
import { Who } from "./steps/Who";
import { Photo } from "./steps/Photo";
import { Confirm } from "./steps/Confirm";
import { Meds, Why } from "./steps/Questions";
import { Handoff, Life } from "./steps/Life";
import { Review } from "./steps/Review";
import { Extras } from "./steps/Extras";

function Flow() {
  const s = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("step");
  const step: StepId = isStep(raw) ? raw : "who";
  const adding = params.get("add") === "1";

  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  if (adding) return <AddOne s={s} done={() => router.push("/old/journal")} />;

  const go = (to: StepId) => router.push(`/old/onboarding?step=${to}`);
  const i = STEPS.indexOf(step);
  const nav = { s, progress: progressOf(step), back: () => go(STEPS[Math.max(0, i - 1)]), next: () => go(STEPS[Math.min(STEPS.length - 1, i + 1)]) };

  switch (step) {
    case "who": return <Who {...nav} />;
    case "photo": return <Photo {...nav} />;
    case "confirm": return <Confirm {...nav} />;
    case "meds": return <Meds {...nav} />;
    case "why": return <Why {...nav} />;
    case "life": return <Life {...nav} />;
    case "handoff": return <Handoff {...nav} />;
    case "review": return <Review {...nav} start={() => { finishOnboarding(dateKey(new Date())); go("extras"); }} />;
    case "extras": return <Extras s={s} done={() => router.push("/old")} />;
  }
}

export function Onboarding() {
  return (
    <AppShell tab={null}>
      <Suspense fallback={null}><Flow /></Suspense>
    </AppShell>
  );
}
