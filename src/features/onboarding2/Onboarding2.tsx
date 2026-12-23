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
import { Products } from "./Products";
import { You } from "./You";
import { Routine } from "./Routine";

function Flow() {
  const s = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("step");
  const step: StepId = isStep(raw) ? raw : "add";
  const go = (to: StepId, extra = "") => router.push(`/onboarding-2?step=${to}${extra}`);

  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  switch (step) {
    case "add": return <Add next={() => go("products")} nextManual={() => go("products", "&add=1")} />;
    case "products": return <Products s={s} manual={params.get("add") === "1"} back={() => go("add")} next={() => go("you")} />;
    case "you": return <You s={s} back={() => go("products")} next={() => go("routine")} />;
    case "routine": return <Routine s={s} back={() => go("you")} start={() => { update({ who: s.who ?? "self" }); finishOnboarding(dateKey(new Date())); router.push("/"); }} />;
  }
}

export function Onboarding2() {
  return (
    <AppShell tab={null}>
      <Suspense fallback={null}><Flow /></Suspense>
    </AppShell>
  );
}
