"use client";
// The revised first-time flow: add, check, personalise, then the proposed day.
// The step lives in the URL (?step=), so back works and a reload resumes; every answer lives in the store.
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Shell2 } from "@/features/today2/calm";
import { dateKey } from "@/lib/intake";
import { finishOnboarding, update, useStore } from "@/lib/store";
import { isStep, type StepId } from "./content";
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
  const step: StepId = isStep(raw) ? raw : "add";
  const go = (to: StepId) => { pushed += 1; router.push(`/onboarding?step=${to}`); };
  /* Back undoes the last step forward, so the system back gesture and the chevron agree. After a reload there is nothing to undo. */
  const back = (to: StepId) => { if (pushed > 0) { pushed -= 1; router.back(); } else router.replace(`/onboarding?step=${to}`); };

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  /* Entered afresh, for example from Today: nothing of an earlier visit is left to undo. */
  useEffect(() => { pushed = 0; }, []);

  if (params.get("add") === "1") return <AddMore s={s} done={() => router.push("/journal")} />;

  switch (step) {
    case "add": return <Add next={() => go("products")} failed={() => go("photo")} />;
    case "photo": return <Photo back={() => back("add")} next={() => go("products")} />;
    case "products": return <Products s={s} back={() => back("add")} next={() => go("you")} failed={() => go("photo")} />;
    case "you": return <You s={s} back={() => back("products")} next={() => go("routine")} />;
    case "routine": return <Routine s={s} back={() => back("you")} start={() => { update({ who: s.who ?? "self" }); finishOnboarding(dateKey(new Date())); router.replace("/"); }} />;
  }
}

export function Onboarding2() {
  return (
    <Shell2 tab={null}>
      <Suspense fallback={null}><Flow /></Suspense>
    </Shell2>
  );
}
