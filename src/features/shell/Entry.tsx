"use client";
// The way into the app. Someone with a routine sees the page they asked for; someone without one goes to the
// first-time flow, at the screen they left; the demo shows the page under a line that says it is one.
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Quiet, TYPE } from "@/features/today2/calm";
import { resumeOnboardingHref } from "@/lib/resume";
import { isReady, leaveDemo, useStore } from "@/lib/store";
import { DEMO } from "./content";

export function Entry({ children }: { children: ReactNode }) {
  const s = useStore();
  const router = useRouter();
  const to = isReady(s) && !s.onboarded && !s.demo ? resumeOnboardingHref(s) : null;
  useEffect(() => { if (to) router.replace(to); }, [to, router]);
  /* Until the records are read nothing is shown: never the sample day in place of the person's own. */
  if (!isReady(s) || to) return <div className="mx-auto min-h-dvh w-full max-w-[430px] bg-surface" />;
  if (!s.demo) return children;
  return (
    <>
      <aside aria-label={DEMO.label} className="mx-auto flex w-full max-w-[430px] flex-wrap items-center justify-between gap-x-4 bg-butter px-5 pt-[env(safe-area-inset-top)]">
        <p className={`py-2 ${TYPE.secondary} text-ink!`}>{DEMO.line}</p>
        <Quiet onPress={leaveDemo} className="font-medium">{DEMO.leave}</Quiet>
      </aside>
      {children}
    </>
  );
}
