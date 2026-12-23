"use client";
// "你为什么开始服用它？": optional, one line, never in the way. The answer is the same one the supplement's
// page keeps (profile.why); what a goal was about, or that the question was put aside, is on the item.
import { useState } from "react";
import { Quiet, TYPE } from "@/features/today2/calm";
import { css } from "@/features/secondary/controls";
import { WHY_NAME } from "@/features/secondary/labels";
import { EXPLAIN, WHY_OFFERED, WHY_SKIPPED, explanationOf, lensKey } from "@/lib/explain";
import type { WhyStarted } from "@/lib/profile";
import { updateItem, updateProfile, type State } from "@/lib/store";

const CHIP = `${css.pick} ${TYPE.body}`;

export function useLens(s: State, id: string): string | null {
  return lensKey(id, s.profile.why[id], s.items[id]?.whyDetail);
}

export function WhyAsk({ s, id }: { s: State; id: string }) {
  const [step, setStep] = useState<"rest" | "choose" | "goal">("rest");
  const e = explanationOf(id)!;
  const why = s.profile.why[id];
  const key = lensKey(id, why, s.items[id].whyDetail);
  const put = (next: WhyStarted | null, detail: string | undefined) => {
    const all = { ...s.profile.why };
    if (next) all[id] = next; else delete all[id];
    updateProfile({ why: all });
    updateItem(id, { whyDetail: detail });
    setStep("rest");
  };
  if (step === "rest" && key !== null && why) {
    const picked = why === "goal" ? e.goals.find((g) => g.id === key)?.label : WHY_NAME[why];
    return (
      <div role="group" aria-label={EXPLAIN.why} className={`mt-4 flex min-h-[3rem] items-center justify-between gap-3 px-4 py-1 ${css.root} ${css.panel}`}>
        <p aria-live="polite" className="font-medium">{e.answers[key].line}</p>
        <Quiet onPress={() => setStep("choose")} className="shrink-0 justify-end text-ink!">{EXPLAIN.change}<span className="sr-only">，现在选的是{picked}</span></Quiet>
      </div>
    );
  }
  /* Answered "a goal" elsewhere, where nobody asked which: that is the only thing left to ask. */
  const goalOpen = why === "goal" && key === null;
  if (step === "rest" && s.items[id].whyDetail === WHY_SKIPPED) {
    return <div className="mt-3"><Quiet onPress={() => setStep(goalOpen ? "goal" : "choose")} className="text-ink-soft!">{EXPLAIN.later}</Quiet></div>;
  }
  return (
    <div role="group" aria-label={`${EXPLAIN.why}可以跳过`} className={`mt-3 py-1 ${css.root}`}>
      <div className="flex flex-wrap items-center gap-x-4">
        <p className="min-w-[9em] flex-1 font-medium">{step === "goal" || (goalOpen && step === "rest") ? EXPLAIN.goal : EXPLAIN.why}</p>
        {step === "rest" ? <Quiet onPress={() => setStep(goalOpen ? "goal" : "choose")}>{EXPLAIN.pick}</Quiet> : null}
        {step === "goal" ? <Quiet onPress={() => setStep("choose")}>{EXPLAIN.back}</Quiet> : null}
        <Quiet onPress={() => (goalOpen ? put("goal", WHY_SKIPPED) : put(null, WHY_SKIPPED))} className="text-ink-soft!">{why && !goalOpen ? EXPLAIN.clear : EXPLAIN.skip}</Quiet>
      </div>
      {step === "choose" ? (
        <div className={"flex flex-wrap gap-2.5 pt-1 pb-3"}>
          {WHY_OFFERED.map((w) => <button key={w} type="button" className={CHIP} aria-pressed={why === w} onClick={() => (w === "goal" ? setStep("goal") : put(w, undefined))}>{WHY_NAME[w]}</button>)}
        </div>
      ) : null}
      {step === "goal" ? (
        <div className="flex flex-wrap gap-2.5 pt-1 pb-3">
          {e.goals.map((g) => <button key={g.id} type="button" className={CHIP} aria-pressed={key === g.id} onClick={() => put("goal", g.id)}>{g.label}</button>)}
        </div>
      ) : null}
    </div>
  );
}
