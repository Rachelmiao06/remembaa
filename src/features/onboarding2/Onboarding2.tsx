"use client";
// The revised first-time flow: add, check, personalise, then the proposed day.
// The step lives in the URL (?step=), so back works and a reload resumes; every answer lives in the store.
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/features/shell/AppShell";
import { dateKey } from "@/lib/intake";
import { finishOnboarding, update, useStore } from "@/lib/store";
import { isStep, type StepId } from "./content";
import { Add } from "./Add";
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
  const step: StepId = isStep(raw) ? raw : "add";
  const go = (to: StepId) => { pushed += 1; router.push(`/onboarding-2?step=${to}`); };
  /* Back undoes the last step forward, so the system back gesture and the chevron agree. After a reload there is nothing to undo. */
  const back = (to: StepId) => { if (pushed > 0) { pushed -= 1; router.back(); } else router.replace(`/onboarding-2?step=${to}`); };

  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  switch (step) {
    case "add": return <Add next={() => go("products")} failed={() => go("photo")} />;
    case "photo": return <Photo back={() => back("add")} next={() => go("products")} />;
    case "products": return <Products s={s} back={() => back("add")} next={() => go("you")} failed={() => go("photo")} />;
    case "you": return <You s={s} back={() => back("products")} next={() => go("routine")} />;
    case "routine": return <Routine s={s} back={() => back("you")} start={() => { update({ who: s.who ?? "self" }); finishOnboarding(dateKey(new Date())); router.push("/"); }} />;
  }
}

export function Onboarding2() {
  return (
    <AppShell tab={null}>
      <Suspense fallback={null}><Flow /></Suspense>
    </AppShell>
  );
}
