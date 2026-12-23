"use client";
// The long-term plan of one supplement: the person's own answers and dates, and what the sources say about taking it for long.
// Which date is near, due or passed, and when a question is suggested, is decided in src/lib/plan.ts. Only the words are here.
import { useState } from "react";
import { CONTINUE } from "@/features/journal/content";
import { PersonalFields } from "@/features/journal/Manage";
import { Button, css, FieldRow, Fold, Group, InfoRow, Segments, SourceLine, TextButton, TYPE } from "@/features/secondary/controls";
import { longDate, PLAN_NAME, WHY_NAME } from "@/features/secondary/labels";
import { needsSchedule, versionsOf } from "@/lib/day";
import { endState, reviewState, type SupplementPlan } from "@/lib/plan";
import { entryOn } from "@/lib/plan-schedule";
import { planEditOf, planPatch, planView, type PlanEdit } from "@/lib/planning-view";
import { updateProfile, type State } from "@/lib/store";
import { PLAN } from "./content";
import { From } from "./parts";
import { ScheduleEditor } from "./ScheduleEditor";
import { EDIT, REST, SOURCE_NAME, md, ruleText, standing } from "./words";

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
  const versions = versionsOf(s, id);
  const now = entryOn(versions, today);
  const pauses = s.profile.pauses?.[id] ?? [];
  const open = needsSchedule(s, id) || now?.rule.kind === "unknown";
  const active = plan.status !== "paused" && plan.status !== "archived";
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const started = plan.startedOn || plan.startedAbout;
  return (
    <Group title={PLAN.head}>
      <dl className="mt-1">
        <InfoRow label={PLAN.now}>{now ? ruleText(now.rule, today) : by.kind ? PLAN_NAME[plan.kind] : REST.unconfirmed} <From by={by.kind} /></InfoRow>
        {now && now.rule.kind !== "unknown" ? <InfoRow label={EDIT.source}>{SOURCE_NAME[now.source]}</InfoRow> : null}
        <InfoRow label={PLAN.so}>{started ? v.duration : PLAN.empty} <From by={by.started} /></InfoRow>
        <InfoRow label={PLAN.why}>{plan.why ? WHY_NAME[plan.why] : PLAN.empty} <From by={by.why} /></InfoRow>
        {plan.recurrenceNote ? <InfoRow label={PLAN.whoSaid}>{plan.recurrenceNote} <From by={by.recurrenceNote} /></InfoRow> : null}
      </dl>
      {now && active && standing(now.rule, today) ? <p className={`mt-1 ${TYPE.body} lining-nums`}>{standing(now.rule, today)}</p> : null}
      {open ? <p className={`mt-1 ${TYPE.body}`}>{EDIT.confirmFirst}</p> : null}
      {editing ? <ScheduleEditor key={id} s={s} id={id} today={today} onDone={(ok) => { setEditing(false); setSaved(ok); }} /> : (
        <>
          <Button quiet onPress={() => { setEditing(true); setSaved(false); }} className="mt-2 mb-1 w-full">{now ? EDIT.change : EDIT.open}</Button>
          <p role="status" className={TYPE.secondary}>{saved ? EDIT.saved : null}</p>
        </>
      )}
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
        {plan.kind === "clinician-recurring" || edit.recurrenceNote ? <div className="mt-4"><FieldRow wide rows={2} max={80} label={PLAN.recurrence} value={edit.recurrenceNote ?? ""} onChange={(recurrenceNote) => set({ recurrenceNote })} /></div> : null}
        <DateField label={PLAN.review} hint={PLAN.reviewHint} value={review} onChange={(reviewOn) => set({ reviewOn })} />
        {/* A date written before schedules existed. A new one is set as part of the schedule. */}
        {!now && edit.plannedUntil ? <DateField label={PLAN.until} hint={PLAN.untilHint} value={edit.plannedUntil} onChange={(plannedUntil) => set({ plannedUntil })} /> : null}
      </Fold>
      {versions.length || pauses.length ? (
        <Fold title={EDIT.history}>
          <ul className="lining-nums">
            {versions.map((e) => <li key={e.from} className="py-1.5"><span className={`block ${TYPE.meta}`}>{EDIT.since(md(e.from, today))}</span>{ruleText(e.rule, today)}</li>)}
            {pauses.map((p) => <li key={`p${p.from}`} className="py-1.5"><span className={`block ${TYPE.meta}`}>{EDIT.heldSpan(md(p.from, today), p.to && md(p.to, today))}</span>已暂停</li>)}
          </ul>
        </Fold>
      ) : null}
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
