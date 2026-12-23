"use client";
// The long-term plan of one supplement: the person's own answers and dates, and what the sources say about taking it for long.
// Which date is near, due or passed, and when a question is suggested, is decided in src/lib/plan.ts. Only the words are here.
import { CONTINUE } from "@/features/journal/content";
import { PersonalFields } from "@/features/journal/Manage";
import { css, FieldRow, Fold, Group, InfoRow, Picks, Segments, SourceLine, TextButton, TYPE } from "@/features/secondary/controls";
import { longDate, PLAN_NAME, WHY_NAME } from "@/features/secondary/labels";
import { PLAN_KIND_LABEL, endState, reviewState, type PlanKind, type SupplementPlan } from "@/lib/plan";
import { planEditOf, planPatch, planView, type PlanEdit } from "@/lib/planning-view";
import { updateProfile, type State } from "@/lib/store";
import { PLAN } from "./content";
import { From } from "./parts";

const KINDS = Object.keys(PLAN_KIND_LABEL) as PlanKind[];
const WHO = [{ id: "me", label: PLAN.me }, { id: "clinician", label: PLAN.clinician }] as const;

function reviewText(plan: SupplementPlan, today: string): string | null {
  const st = reviewState(plan, today);
  if (st === "none" || !plan.reviewOn) return null;
  const say = { later: PLAN.reviewLater, upcoming: PLAN.reviewSoon, due: PLAN.reviewDue, passed: PLAN.reviewPassed }[st];
  return say(longDate(plan.reviewOn.date), PLAN.by[plan.reviewOn.setBy]);
}
function endText(plan: SupplementPlan, today: string): string | null {
  const st = endState(plan, today);
  if (st === "none" || !plan.plannedUntil) return null;
  const say = { later: PLAN.endLater, upcoming: PLAN.endSoon, reached: PLAN.endReached }[st];
  return say(longDate(plan.plannedUntil.date), PLAN.by[plan.plannedUntil.setBy]);
}

function DateField({ label, hint, value, onChange }: { label: string; hint: string; value: PlanEdit["plannedUntil"]; onChange: (v: PlanEdit["plannedUntil"]) => void }) {
  return (
    <div className="mt-4">
      <FieldRow type="date" label={label} note={hint} value={value?.date ?? ""} onChange={(date) => onChange(date ? { date, setBy: value?.setBy ?? "me" } : undefined)} />
      {value ? (
        <>
          <div className="mt-1 flex items-center justify-between gap-4">
            <span className={TYPE.secondary}>{PLAN.setBy}</span>
            <div className="w-[11rem]"><Segments label={`${label}：${PLAN.setBy}`} options={WHO} value={value.setBy} onChange={(setBy) => onChange({ ...value, setBy })} /></div>
          </div>
          <TextButton onPress={() => onChange(undefined)}>{PLAN.clear}<span className="sr-only">：{label}</span></TextButton>
        </>
      ) : null}
    </div>
  );
}

export function PlanBlock({ s, id, today }: { s: State; id: string; today: string }) {
  const v = planView(s, id, today);
  const { plan, longTerm, prompt } = v;
  const { provenance: by } = plan;
  const edit = planEditOf(s, id);
  const set = (e: PlanEdit) => updateProfile(planPatch(s, id, e));
  /* "suggested-prompt" is a date taken over from a prompt. Nothing on screen makes one, so the two choices are enough. */
  const review = edit.reviewOn ? { date: edit.reviewOn.date, setBy: edit.reviewOn.setBy === "clinician" ? ("clinician" as const) : ("me" as const) } : undefined;
  const lines = [reviewText(plan, today), endText(plan, today)].filter(Boolean);
  const started = plan.startedOn || plan.startedAbout;
  return (
    <Group title={PLAN.head}>
      <dl className="mt-1">
        <InfoRow label={PLAN.now}>{by.kind ? PLAN_NAME[plan.kind] : PLAN.unset} <From by={by.kind} /></InfoRow>
        <InfoRow label={PLAN.so}>{started ? v.duration : PLAN.empty} <From by={by.started} /></InfoRow>
        <InfoRow label={PLAN.why}>{plan.why ? WHY_NAME[plan.why] : PLAN.empty} <From by={by.why} /></InfoRow>
        {plan.recurrenceNote ? <InfoRow label={PLAN.whoSaid}>{plan.recurrenceNote} <From by={by.recurrenceNote} /></InfoRow> : null}
      </dl>
      {lines.map((l) => <p key={l} className={`mt-2 ${TYPE.body} lining-nums`}>{l}</p>)}
      {prompt ? (
        <div className={`my-3 px-4 py-3.5 ${css.panel}`}>
          <h3 className={TYPE.name}>{PLAN.promptHead}</h3>
          <p className="mt-1">{PLAN.prompt(s.items[id].name)}</p>
          <p className={`mt-1 ${TYPE.meta}`}>{PLAN.promptNote}</p>
          <SourceLine source={prompt.source} />
        </div>
      ) : null}
      <Fold title={PLAN.edit}>
        <p className={TYPE.secondary}>{PLAN.editNote}</p>
        <PersonalFields s={s} id={id} today={today} />
        <h3 className={`mt-4 ${TYPE.name}`}>{PLAN.kind}</h3>
        <Picks single label={PLAN.kind} options={KINDS.map((k) => ({ id: k, label: k === "unknown" ? "暂不确定" : PLAN_NAME[k] }))} value={by.kind ? [plan.kind] : []} onToggle={(kind) => set({ kind })} />
        {plan.kind === "clinician-recurring" ? <div className="mt-4"><FieldRow wide rows={2} max={80} label={PLAN.recurrence} value={edit.recurrenceNote ?? ""} onChange={(recurrenceNote) => set({ recurrenceNote })} /></div> : null}
        <DateField label={PLAN.review} hint={PLAN.reviewHint} value={review} onChange={(reviewOn) => set({ reviewOn })} />
        <DateField label={PLAN.until} hint={PLAN.untilHint} value={edit.plannedUntil} onChange={(plannedUntil) => set({ plannedUntil })} />
      </Fold>
      <Fold title={PLAN.sourcesHead}>
        <p className={TYPE.secondary}>{longTerm ? PLAN.noDuration : PLAN.nobodyLooked}</p>
        {longTerm ? (
          <>
            <p className="mt-2">{longTerm.text}</p>
            <SourceLine source={longTerm.source} unverified={longTerm.status === "unverified"} />
            {longTerm.status === "source-read" ? <p className={`${TYPE.meta} lining-nums`}>{PLAN.checkedOn(longTerm.checkedOn)}</p> : null}
          </>
        ) : null}
      </Fold>
      <Fold title={CONTINUE.head}>
        <p>{CONTINUE.lead}</p>
        <h3 className={`mt-4 ${TYPE.name}`}>{CONTINUE.askHead}</h3>
        <ul className="mt-1 list-disc pl-5">{CONTINUE.ask(s.items[id].name).map((w) => <li key={w} className="mt-1">{w}</li>)}</ul>
        <h3 className={`mt-4 ${TYPE.name}`}>{CONTINUE.whenHead}</h3>
        <ul className="mt-1 list-disc pl-5">{CONTINUE.when.map((w) => <li key={w} className="mt-1">{w}</li>)}</ul>
      </Fold>
    </Group>
  );
}
