"use client";
// Which days one supplement is planned: the choice, only the fields that choice needs, a month to look at, then a confirmation.
// Nothing is saved before that, no length is filled in or suggested, and nothing changes for the days before today.
import { useState } from "react";
import { css as ui, Button, FieldRow, Picks, Segments, TextButton, TYPE } from "@/features/secondary/controls";
import { planEditOf, planPatch, type PlanEdit } from "@/lib/planning-view";
import { dayState, entryOn, lastDay, problemsOf, turnsOf, withVersion, type ScheduleRule, type ScheduleSource } from "@/lib/plan-schedule";
import { versionsOf } from "@/lib/day";
import { updateProfile, type State } from "@/lib/store";
import { MonthGrid, MonthHead, monthDates, monthName } from "./Month";
import { EDIT, SOURCE_NAME, TURN, WEEK_ORDER, md, ruleText, weekName } from "./words";
import css from "./plan.module.css";

type Kind = ScheduleRule["kind"];
type Draft = { kind: Kind | null; unsure: "long" | "days" | null; days: number[]; start: string; end: string; on: string; off: string; repeat: "endless" | "counted" | null; cycles: string; source: ScheduleSource | null; review: string };

const KINDS = (["daily", "weekdays", "fixed", "cycle", "as-needed", "unknown"] as const).map((id) => ({ id, label: EDIT.kinds[id] }));
const SOURCES = (["me", "clinician", "label"] as const).map((id) => ({ id, label: SOURCE_NAME[id] }));

function draftOf(s: State, id: string, today: string): Draft {
  const now = entryOn(versionsOf(s, id), today);
  const r = now?.rule;
  const open: Draft = { kind: null, unsure: null, days: [], start: today, end: "", on: "", off: "", repeat: null, cycles: "", source: now?.source ?? null, review: planEditOf(s, id).reviewOn?.date ?? "" };
  if (!r) return open;
  if (r.kind === "daily" && r.unsure) return { ...open, kind: "unknown", unsure: "long" };
  if (r.kind === "unknown") return { ...open, kind: "unknown", unsure: "days" };
  if (r.kind === "weekdays") return { ...open, kind: r.kind, days: r.days };
  if (r.kind === "fixed") return { ...open, kind: r.kind, start: r.start, end: r.end };
  if (r.kind === "cycle") return { ...open, kind: r.kind, start: r.start, on: String(r.on), off: String(r.off), repeat: r.cycles === null ? "endless" : "counted", cycles: r.cycles === null ? "" : String(r.cycles) };
  return { ...open, kind: r.kind };
}

const int = (t: string) => (/^\d{1,3}$/.test(t.trim()) ? Number(t) : NaN);

function ruleOf(d: Draft): ScheduleRule | null {
  switch (d.kind) {
    case null: return null;
    case "unknown": return d.unsure === "long" ? { kind: "daily", unsure: true } : d.unsure === "days" ? { kind: "unknown" } : null;
    case "weekdays": return { kind: "weekdays", days: [...d.days].sort() };
    case "fixed": return { kind: "fixed", start: d.start, end: d.end };
    case "cycle": return { kind: "cycle", start: d.start, on: int(d.on), off: int(d.off), cycles: d.repeat === "endless" ? null : int(d.cycles) };
    default: return { kind: d.kind };
  }
}

const Key = ({ look, children }: { look: string; children: React.ReactNode }) => <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${css.day} ${look} ${css.first} ${css.last} h-4! w-6!`} />{children}</span>;

/** What the rule makes of the coming months. Days before today are left empty: they do not change. */
export function SchedulePreview({ rule, today, review }: { rule: ScheduleRule; today: string; review?: string }) {
  const [offset, setOffset] = useState(0);
  /* Two months for a cycle: with one, the first pause is often out of sight. */
  const months = rule.kind === "cycle" ? [monthDates(today, offset), monthDates(today, offset + 1)] : [monthDates(today, offset)];
  const last = lastDay(rule);
  const stateOf = (d: string) => (d < today ? null : dayState(rule, d));
  const turns = turnsOf(rule, today, 730).slice(0, 5);
  return (
    <div>
      <MonthHead dates={months[0]} offset={offset} min={0} max={24} onMove={(by) => setOffset(offset + by)} />
      {months.map((dates, n) => {
        const seen = dates.map(stateOf);
        return (
      <div key={dates[0]}>
      {n ? <p className={`mt-3 text-center ${TYPE.name} lining-nums`}>{monthName(dates)}</p> : null}
      <MonthGrid dates={dates} label={monthName(dates)}>
        {(d, i) => {
          const st = seen[i];
          const col = (new Date(`${d}T12:00:00`).getDay() + 6) % 7;
          const shape = `${seen[i - 1] !== st || col === 0 ? css.first : ""} ${seen[i + 1] !== st || col === 6 ? css.last : ""}`;
          const look = d === last && d >= today ? `${css.end} ${css.first} ${css.last}` : st === "active" ? `${css.active} ${shape}` : st === "pause" ? `${css.pause} ${shape}` : "";
          const says = [md(d), d === today ? "今天" : "", st === "active" ? EDIT.legendActive : st === "pause" ? EDIT.legendPause : "", d === last ? EDIT.legendEnd : "", d === review ? EDIT.legendReview : ""].filter(Boolean).join("，");
          return (
            <div className={`${css.day} ${look} ${TYPE.secondary} lining-nums ${st === "active" ? (d === last ? "text-surface!" : "text-ink!") : ""} ${d === today ? "font-bold! underline underline-offset-4" : ""}`}>
              <span aria-hidden="true">{i + 1}</span><span className="sr-only">{says}</span>
              {d === review ? <span aria-hidden="true" className={`${css.ask} absolute! -top-0.5 right-0.5`} /> : null}
            </div>
          );
        }}
      </MonthGrid>
      </div>
        );
      })}
      <p aria-hidden="true" className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 ${TYPE.meta}`}>
        <Key look={css.active}>{EDIT.legendActive}</Key>
        {rule.kind === "cycle" ? <Key look={css.pause}>{EDIT.legendPause}</Key> : null}
        {last ? <Key look={css.end}>{EDIT.legendEnd}</Key> : null}
        {review ? <span className="inline-flex items-center gap-1.5"><span className={css.ask} />{EDIT.legendReview}</span> : null}
      </p>
      {turns.length ? <ul className={`mt-2 ${TYPE.secondary} lining-nums`}>{turns.map((t) => <li key={t.what + t.date}>{md(t.date, today)}：{TURN[t.what]}</li>)}</ul> : null}
    </div>
  );
}

export function ScheduleEditor({ s, id, today, onDone }: { s: State; id: string; today: string; onDone: (saved: boolean) => void }) {
  const [d, setD] = useState(() => draftOf(s, id, today));
  const set = (patch: Partial<Draft>) => setD({ ...d, ...patch });
  const rule = ruleOf(d);
  const problems = rule ? problemsOf(rule) : [];
  const dated = d.kind === "fixed" || d.kind === "cycle";
  const openRepeat = d.kind === "cycle" && d.repeat === null;
  const whole = rule !== null && problems.length === 0 && !openRepeat;
  /* Not knowing needs no source. */
  const source = d.kind === "unknown" ? d.source ?? "me" : d.source;
  const missing = !rule ? [] : [...problems.filter((p) => !(openRepeat && p === "cycles")).map((p) => EDIT.problems[p]), ...(openRepeat ? ["请选择循环次数。"] : []), ...(source ? [] : [EDIT.needSource])];
  const save = () => {
    if (!whole || !rule || !source) return;
    const edit: PlanEdit = { schedule: withVersion(versionsOf(s, id), { rule, source }, today), kind: undefined, plannedUntil: undefined };
    if (dated) edit.reviewOn = d.review ? { date: d.review, setBy: source === "clinician" ? "clinician" : "me" } : undefined;
    updateProfile(planPatch(s, id, edit));
    onDone(true);
  };
  return (
    <div className="pt-2 pb-3">
      <h3 className={TYPE.name}>{EDIT.kind}</h3>
      <Picks single label={EDIT.kind} options={KINDS} value={d.kind ? [d.kind] : []} onToggle={(kind) => set({ kind })} />
      {d.kind === "unknown" ? (
        <div className="mt-5">
          <p className={`mb-2 ${TYPE.secondary}`}>{EDIT.unsureAsk}</p>
          <Segments label={EDIT.unsureAsk} options={[{ id: "long", label: EDIT.unsureLong }, { id: "days", label: EDIT.unsureDays }]} value={d.unsure} onChange={(unsure) => set({ unsure })} />
          {d.unsure ? <p className={`mt-2 ${TYPE.secondary}`}>{d.unsure === "long" ? EDIT.unsureLongNote : EDIT.unsureDaysNote}</p> : null}
        </div>
      ) : null}
      {d.kind === "as-needed" ? <p className={`mt-4 ${TYPE.secondary}`}>{EDIT.asNeededNote}</p> : null}
      {d.kind === "weekdays" ? (
        <div role="group" aria-label={EDIT.weekdays} className="mt-5 grid grid-cols-7 gap-1">
          {WEEK_ORDER.map((w) => {
            const on = d.days.includes(w);
            return <button key={w} type="button" aria-pressed={on} aria-label={weekName(w)} onClick={() => set({ days: on ? d.days.filter((x) => x !== w) : [...d.days, w] })} className={`${ui.pick} justify-center px-0! ${TYPE.body}`}>{weekName(w).slice(1)}</button>;
          })}
        </div>
      ) : null}
      {dated ? (
        <div className="mt-4">
          {d.kind === "cycle" ? <p className={`mb-1 ${TYPE.secondary}`}>{EDIT.cycleNote}</p> : null}
          <FieldRow type="date" label={EDIT.start} value={d.start} onChange={(start) => set({ start })} />
          {d.kind === "fixed" ? <FieldRow type="date" label={EDIT.end} value={d.end} onChange={(end) => set({ end })} /> : (
            <>
              <FieldRow number label={EDIT.on} max={3} value={d.on} onChange={(on) => set({ on })} />
              <FieldRow number label={EDIT.off} max={3} value={d.off} onChange={(off) => set({ off })} />
              <p className={`mt-2 mb-2 ${TYPE.body}`}>{EDIT.repeat}</p>
              <Segments label={EDIT.repeat} options={[{ id: "endless", label: EDIT.endless }, { id: "counted", label: EDIT.counted }]} value={d.repeat} onChange={(repeat) => set({ repeat })} />
              {d.repeat === "counted" ? <div className="mt-1.5"><FieldRow number label={EDIT.count} max={2} value={d.cycles} onChange={(cycles) => set({ cycles })} /></div> : null}
            </>
          )}
          <FieldRow type="date" label={EDIT.review} note={EDIT.reviewNote} value={d.review} onChange={(review) => set({ review })} />
        </div>
      ) : null}
      {d.kind && d.kind !== "unknown" ? (
        <div className="mt-4">
          <p className={`mb-2 ${TYPE.body}`}>{EDIT.source}</p>
          <Segments label={EDIT.source} options={SOURCES} value={d.source} onChange={(source) => set({ source })} />
        </div>
      ) : null}
      {rule && rule.kind !== "as-needed" && rule.kind !== "unknown" ? (
        <section aria-label={EDIT.preview} className="mt-6">
          <h3 className={TYPE.name}>{EDIT.preview}</h3>
          {whole ? <><p className={`mt-1 ${TYPE.body} lining-nums`}>{ruleText(rule, today)}</p><SchedulePreview rule={rule} today={today} review={dated ? d.review || undefined : undefined} /></> : <p className={`mt-1 ${TYPE.secondary}`}>{EDIT.previewNone}</p>}
        </section>
      ) : null}
      {rule ? (
        <>
          <p aria-live="polite" className={`mt-5 ${TYPE.secondary}`}>{missing.length ? missing.join("") : EDIT.effect}</p>
          <Button disabled={missing.length > 0} onPress={save} className="mt-3 w-full">{EDIT.save}</Button>
        </>
      ) : null}
      <TextButton onPress={() => onDone(false)} className="mt-1">{EDIT.cancel}</TextButton>
    </div>
  );
}
