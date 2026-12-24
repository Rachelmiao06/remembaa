"use client";
// 记录与计划. 记录: the month with one mark a day, and the day that is chosen under it. 计划: PlanMonth.tsx.
// A day is measured against the plan it had then. A day off is never "not recorded".
import { useState } from "react";
import { DayMark } from "@/components/ui";
import { MARKS, recordTime, zhDate } from "@/features/journal/content";
import { Chevron, css as ui, FieldRow, Page, PLAIN, Segments, TextButton, TIME, TYPE } from "@/features/secondary/controls";
import { needsSchedule, notPlannedOn, scheduledOn, slotsOn } from "@/lib/day";
import { wall } from "@/lib/night";
import { dayStatus, slotKey, type IntakeMark, type IntakeRecord, type Slot } from "@/lib/intake";
import { inPeriod, periodsOf } from "@/lib/plan";
import { monthRows } from "@/lib/plan-notices";
import { contextOf } from "@/lib/planning-view";
import { mark, unmark, type State } from "@/lib/store";
import { MonthGrid, MonthHead, monthDates } from "./Month";
import { PlanMonth } from "./PlanMonth";
import { MARK_KIND, PLANS, REST } from "./words";
import css from "./plan.module.css";

const MARK: Record<IntakeMark, string> = { taken: "已服用", skipped: "未服用", unsure: "不确定" };

function said(date: string, rec: IntakeRecord | undefined): string {
  if (!rec) return MARK_KIND.unrecorded;
  const time = recordTime(date, rec.at);
  return [MARK[rec.mark], rec.mark === "taken" ? time : null, rec.edited ? PLANS.addedLater : null].filter(Boolean).join(" · ");
}

/** One dose of the day: what was recorded, and on a tap the three answers and the time. */
function Dose({ s, slot, date, today }: { s: State; slot: Slot; date: string; today: string }) {
  const [open, setOpen] = useState(false);
  const key = slotKey(slot.momentId, slot.id);
  const rec = s.intake[date]?.[key];
  const name = s.items[slot.id]?.name ?? slot.id;
  const line = (
    <>
      <span className={`w-[3.75rem] shrink-0 ${TIME} text-ink-soft`}>{wall(slot.time)}</span>
      <span className="min-w-0 flex-1"><span className={`block break-words ${TYPE.body}`}>{name}</span><span className={`block ${TYPE.meta} lining-nums`}>{date > today ? PLANS.planned : said(date, rec)}</span></span>
    </>
  );
  if (date > today) return <li className="flex min-h-[3.5rem] items-center gap-3 py-2">{line}</li>;
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`${PLAIN} flex min-h-[3.5rem] w-full items-center gap-3 py-2`}>
        {line}<span aria-hidden="true" className={open ? "rotate-90" : ""}><Chevron /></span>
      </button>
      {open ? (
        <div className="pb-4">
          <Segments label={name} options={MARKS.map((id) => ({ id, label: MARK[id] }))} value={rec?.mark ?? null} onChange={(m) => mark(date, key, m, today)} />
          {rec?.mark === "taken" ? <FieldRow type="time" label={PLANS.time} value={recordTime(date, rec.at) ?? ""} onChange={(t) => mark(date, key, "taken", today, new Date(`${date}T${t}:00`).toISOString())} /> : null}
          {rec ? <TextButton onPress={() => unmark(date, key)}>{PLANS.clear}<span className="sr-only">：{name}</span></TextButton> : null}
        </div>
      ) : null}
    </li>
  );
}

function Day({ s, date, today }: { s: State; date: string; today: string }) {
  const slots = slotsOn(s, date);
  const resting = notPlannedOn(s, date);
  const held = monthRows(s, [date]).filter((r) => r.days[0] === "held");
  const period = inPeriod(periodsOf(contextOf(s)), date, today);
  return (
    <section aria-label={zhDate(date)} className="pt-6">
      <h2 className={`${TYPE.section} lining-nums`}>{date === today ? `今天，${zhDate(date)}` : zhDate(date)}</h2>
      {period ? <p className={`mt-1 flex items-center gap-2 ${TYPE.secondary}`}><span aria-hidden="true" className={css.period} />{PLANS.period}</p> : null}
      {date > today ? <p className={`mt-1 ${TYPE.secondary}`}>{PLANS.futureDay}</p> : null}
      {slots.length ? <ul className="mt-1">{slots.map((x) => <Dose key={slotKey(x.momentId, x.id)} s={s} slot={x} date={date} today={today} />)}</ul>
        : <p className={`mt-2 ${TYPE.secondary}`}>{scheduledOn(s, date) ? PLANS.nothing : PLANS.beforeStart}</p>}
      {resting.length || held.length ? (
        <>
          <h3 className={`mt-4 ${TYPE.secondary}`}>{PLANS.rest}</h3>
          <ul>
            {resting.map((x) => (
              <li key={slotKey(x.momentId, x.id)} className="flex min-h-[3.25rem] items-center justify-between gap-3">
                <span className="min-w-0"><span className={`block break-words ${TYPE.body}`}>{s.items[x.id]?.name}</span><span className={`block ${TYPE.meta}`}>{REST[x.state]}</span></span>
                {date <= today ? <TextButton onPress={() => mark(date, slotKey(x.momentId, x.id), "taken", today)} className="shrink-0">{PLANS.addRecord}<span className="sr-only">：{s.items[x.id]?.name}</span></TextButton> : null}
              </li>
            ))}
            {held.map((x) => <li key={x.id} className="py-2"><span className={`block break-words ${TYPE.body}`}>{x.name}</span><span className={`block ${TYPE.meta}`}>{REST.held}</span></li>)}
          </ul>
        </>
      ) : null}
    </section>
  );
}

function RecordMonth({ s, today }: { s: State; today: string }) {
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<string>(today);
  const dates = monthDates(today, offset);
  const periods = periodsOf(contextOf(s));
  const shown = dates.map((d) => ({ d, kind: dayStatus(s.intake, d, slotsOn(s, d).filter((x) => d <= today || !needsSchedule(s, x.id))), period: inPeriod(periods, d, today) }));
  const kinds = (["complete", "partial", "skipped", "unrecorded", "none"] as const).filter((k) => shown.some((x) => x.kind === k && x.d <= today));
  const day = dates.includes(picked) ? picked : null;
  return (
    <>
      <div className="pt-4"><MonthHead dates={dates} offset={offset} max={12} onMove={(by) => setOffset(offset + by)} /></div>
      <MonthGrid dates={dates}>
        {(d, i) => {
          const { kind, period } = shown[i];
          const later = d > today;
          const word = later ? (kind === "none" ? MARK_KIND.none : PLANS.planned) : MARK_KIND[kind];
          return (
            <button type="button" aria-pressed={d === day} aria-current={d === today ? "date" : undefined} aria-label={`${zhDate(d)}，${word}${period ? `，${PLANS.period}` : ""}`} onClick={() => setPicked(d)} className={css.cell}>
              <span className={`flex h-6 min-w-6 items-center justify-center px-1 ${ui.pill} ${TYPE.body} leading-none! lining-nums ${d === today ? "bg-blue font-medium!" : later ? "text-ink-soft" : ""}`}>{i + 1}</span>
              {later ? <span className={`mt-2 block rounded-full ${kind === "none" ? "" : "size-1 bg-ink-soft"}`} /> : <DayMark kind={kind} tone="sage" className="mt-1 size-[1rem]" />}
              {period ? <span className={`mt-1 ${css.period}`} /> : null}
            </button>
          );
        }}
      </MonthGrid>
      <p aria-hidden="true" className={`mt-2 flex flex-wrap gap-x-3.5 gap-y-1 ${TYPE.meta}`}>
        {kinds.map((k) => <span key={k} className="inline-flex items-center gap-1 whitespace-nowrap"><DayMark kind={k} tone="sage" className="size-[0.9375rem]" />{MARK_KIND[k]}</span>)}
        {shown.some((x) => x.d > today && x.kind !== "none") ? <span className="inline-flex items-center gap-1.5"><span className="size-1 rounded-full bg-ink-soft" />{PLANS.planned}</span> : null}
        {shown.some((x) => x.period) ? <span className="inline-flex items-center gap-1.5"><span className={css.period} />{PLANS.period}</span> : null}
      </p>
      {day ? <Day key={day} s={s} date={day} today={today} /> : <p className={`pt-6 ${TYPE.secondary}`}>{PLANS.pick}</p>}
    </>
  );
}

export type RecordsTab = keyof typeof PLANS.tabs;

export function Records({ s, today, tab, onTab, onBack, openItem, openHealth }: { s: State; today: string | null; tab: RecordsTab; onTab: (t: RecordsTab) => void; onBack: () => void; openItem: (id: string) => void; openHealth: () => void }) {
  return (
    <Page title={PLANS.title} back={PLANS.back} onBack={onBack}>
      <div className="mt-5"><Segments label={PLANS.title} options={[{ id: "records", label: PLANS.tabs.records }, { id: "plans", label: PLANS.tabs.plans }]} value={tab} onChange={onTab} /></div>
      {!today ? null : tab === "plans" ? <PlanMonth s={s} today={today} openItem={openItem} openHealth={openHealth} /> : <RecordMonth s={s} today={today} />}
    </Page>
  );
}
