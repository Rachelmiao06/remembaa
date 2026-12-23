"use client";
// The long-term plan of one supplement, at the end of its page. The person's own words and dates, and what is known.
import type { ReactNode } from "react";
import { TextAction } from "@/components/ui";
import { Block, Choice, Choices, Field, INPUT, Source } from "@/features/journal/parts";
import { PLAN_KIND_LABEL, type PlanKind, type PlanProvenance } from "@/lib/plan";
import { planEditOf, planPatch, planView, type PlanEdit } from "@/lib/planning-view";
import { WHY_LABEL } from "@/lib/profile";
import { updateProfile, type State } from "@/lib/store";
import { PLAN } from "./content";
import { FOLD, From } from "./parts";

const KINDS = Object.keys(PLAN_KIND_LABEL) as PlanKind[];

function Line({ label, by, children }: { label: string; by?: PlanProvenance; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-x-3 py-1.5">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="min-w-0 break-words">{children} <From by={by} /></dd>
    </div>
  );
}

function DateField({ label, hint, value, onChange }: {
  label: string; hint: string; value: PlanEdit["plannedUntil"]; onChange: (v: PlanEdit["plannedUntil"]) => void;
}) {
  return (
    <>
      <Field label={label} hint={hint}>
        <input type="date" value={value?.date ?? ""} onChange={(e) => onChange(e.target.value ? { date: e.target.value, setBy: value?.setBy ?? "me" } : undefined)} className={`${INPUT} w-[12.5rem]!`} />
      </Field>
      {value ? (
        <>
          <Choices label={`${label}：${PLAN.setBy}`}>
            <Choice on={value.setBy === "me"} onPress={() => onChange({ ...value, setBy: "me" })}>{PLAN.me}</Choice>
            <Choice on={value.setBy === "clinician"} onPress={() => onChange({ ...value, setBy: "clinician" })}>{PLAN.clinician}</Choice>
          </Choices>
          <TextAction onPress={() => onChange(undefined)}>{PLAN.clear}</TextAction>
        </>
      ) : null}
    </>
  );
}

export function PlanBlock({ s, id, today }: { s: State; id: string; today: string }) {
  const v = planView(s, id, today);
  const { plan, longTerm, prompt } = v;
  const edit = planEditOf(s, id);
  const set = (e: PlanEdit) => updateProfile(planPatch(s, id, e));
  /* "suggested-prompt" is a date taken over from a prompt. Nothing on screen makes one, so the two choices are enough. */
  const review = edit.reviewOn ? { date: edit.reviewOn.date, setBy: edit.reviewOn.setBy === "clinician" ? ("clinician" as const) : ("me" as const) } : undefined;
  return (
    <Block title={PLAN.head}>
      <dl className="mt-[10px]">
        <Line label={PLAN.now}>{v.status.split(" · ")[0]} <From by={plan.status === "active" ? plan.provenance.kind : undefined} /></Line>
        <Line label={PLAN.so} by={plan.provenance.started}>{v.duration}</Line>
        <Line label={PLAN.why} by={plan.provenance.why}>{plan.why ? WHY_LABEL[plan.why] : PLAN.noWhy}</Line>
        {plan.recurrenceNote ? <Line label={PLAN.whoSaid} by={plan.provenance.recurrenceNote}>{plan.recurrenceNote}</Line> : null}
      </dl>
      {v.review ? <p className="mt-2 leading-[1.75]">{v.review}</p> : null}
      {v.end ? <p className="mt-2 leading-[1.75]">{v.end}</p> : null}

      <h3 className="mt-[18px] font-display text-lede font-black">{PLAN.sourcesHead}</h3>
      <p className="mt-1 font-medium">{PLAN.noDuration}</p>
      {longTerm ? (
        <>
          <p className="mt-1 text-ink-soft">{PLAN.readNothing}</p>
          <p className="mt-1 leading-[1.75]">{longTerm.text}</p>
          <Source source={longTerm.source} unverified={longTerm.status === "unverified"} />
          {longTerm.status === "source-read" ? <p className="text-small text-ink-soft">{PLAN.checkedOn(longTerm.checkedOn)}</p> : null}
        </>
      ) : <p className="mt-1 leading-[1.75]">{PLAN.nobodyLooked}</p>}

      {prompt ? (
        <div className="mt-[18px] border-l-(length:--bar) border-ink pl-4">
          <h3 className="type-kicker text-ink-soft">{PLAN.promptHead}</h3>
          <p className="mt-1 leading-[1.75]">{prompt.text}</p>
          <p className="mt-1 text-small text-ink-soft">{prompt.basisNote}</p>
          <Source source={prompt.source} />
        </div>
      ) : null}

      {v.missing.length ? <ul className="mt-[18px] text-ink-soft">{v.missing.map((m) => <li key={m.what}>· {m.text}</li>)}</ul> : null}

      <details className="mt-3 border-y-(length:--hairline) border-line-soft">
        <summary className={`${FOLD} underline decoration-1 underline-offset-[5px]`}>{PLAN.edit}</summary>
        <div className="pb-5">
          <p className="text-ink-soft">{PLAN.editNote}{PLAN.startHint}</p>
          <p className="mt-5 font-medium">{PLAN.kind}</p>
          <Choices label={PLAN.kind}>
            {KINDS.map((k) => <Choice key={k} on={plan.kind === k} onPress={() => set({ kind: k })}>{PLAN_KIND_LABEL[k]}</Choice>)}
          </Choices>
          {plan.kind === "clinician-recurring" ? (
            <Field label={PLAN.recurrence}>
              <textarea rows={2} maxLength={80} value={edit.recurrenceNote ?? ""} onChange={(e) => set({ recurrenceNote: e.target.value })} className={`${INPUT} py-2`} />
            </Field>
          ) : null}
          <DateField label={PLAN.review} hint={PLAN.reviewHint} value={review} onChange={(reviewOn) => set({ reviewOn })} />
          <DateField label={PLAN.until} hint={PLAN.untilHint} value={edit.plannedUntil} onChange={(plannedUntil) => set({ plannedUntil })} />
        </div>
      </details>
    </Block>
  );
}
