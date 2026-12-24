"use client";
import { wall } from "@/lib/night";
// 我的手记: the week, the plans, every supplement, how they go together, then the person's own details and settings.
// A summary shows what one would otherwise open a page for. About health it says how much is filled in, never what.
import { useState, type ReactNode } from "react";
import { D } from "@/features/detail/content";
import { DoseLink, NameMarks, NameText, type DetailAt } from "@/features/detail/marks";
import { C } from "@/features/today2/content";
import { VerifySheet } from "@/features/today2/Sheets2";
import { marksOf } from "@/lib/marks";
import { DayMark, Sheep, StatusMark } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { ABOUT, MOMENT_LABEL, partsOf, zhDate } from "@/features/journal/content";
import { COMBO } from "@/features/planning/content";
import { MARK_KIND, REST, TURN, md } from "@/features/planning/words";
import { Chevron, css as ui, HEADING, Icon, NavRow, PLAIN, SwitchRow, TITLE, TYPE } from "@/features/secondary/controls";
import { SheepSetting } from "@/features/sheep/SheepSetting";
import { comboView } from "@/lib/combo";
import { answers, dayOf, isSample, needsSchedule, planDayOf, routineItems, slotsOn, UNKNOWN, type RoutineItem } from "@/lib/day";
import { dayStatus, lastDays, slotKey } from "@/lib/intake";
import { CONTEXT_KEYS } from "@/lib/plan";
import { aheadOf } from "@/lib/plan-notices";
import type { Moment } from "@/lib/schedule";
import { updateProfile, type State } from "@/lib/store";
import { byId } from "@/lib/supplements";
import { useOnPhone } from "@/native/bridge";
import { phoneRemindersOn } from "@/native/plan";
import { J } from "./content";
import type { View2 } from "./view";
import css from "./index2.module.css";
import sheep from "@/features/sheep/sheep.module.css";
import { useOnce } from "@/features/sheep/useOnce";

type Props = { s: State; today: string | null; open: (v: View2) => void };

function Section({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`pt-8 ${className}`}>
      <div className="flex min-h-(--tap) items-center justify-between gap-3"><h2 className={HEADING}>{title}</h2>{action}</div>
      {children}
    </section>
  );
}

/** Seven days, each with one mark for how it went, and what comes next in the plans. A record, not a score. */
function Week({ s, today, open }: Props) {
  const dates = today ? lastDays(today, 7) : [];
  const slots = today ? slotsOn(s, today) : [];
  const done = today ? slots.filter((x) => s.intake[today]?.[slotKey(x.momentId, x.id)]).length : 0;
  const month = today ? partsOf(today).m : 0;
  const calendar = () => open({ name: "calendar" });
  const waiting = routineItems(s).filter((x) => x.lifecycle === "active" && (needsSchedule(s, x.id) || (today && planDayOf(s, x.id, today) === "unconfirmed"))).length;
  /* A plan that begins today is no news to the person who just made it. */
  const next = today ? aheadOf(s, today).find((a) => a.what !== "start" || a.date > today) : undefined;
  return (
    <Section title={J.record} className="pt-5!" action={today ? <button type="button" aria-label={J.monthAria(month)} onClick={calendar} className={`${PLAIN} flex min-h-(--tap) items-center gap-0.5 ${TYPE.secondary}`}>{J.month(month)}<Chevron /></button> : null}>
      {/* The strip is a tap target for touch; the button above it is the same door for keyboard and screen reader. */}
      <ul onClick={calendar} className="mt-1 grid min-h-[5rem] cursor-pointer grid-cols-7 text-center">
        {dates.map((d) => {
          const p = partsOf(d);
          const kind = dayStatus(s.intake, d, slotsOn(s, d));
          const now = d === today;
          return (
            <li key={d} aria-current={now ? "date" : undefined} aria-label={`${zhDate(d)}，${MARK_KIND[kind]}`} className="flex flex-col items-center gap-1">
              <span aria-hidden="true" className={TYPE.meta}>{now ? "今天" : p.weekday}</span>
              <span aria-hidden="true" className={`flex h-[2rem] w-[2.25rem] items-center justify-center font-numeral text-[1.125rem] lining-nums ${ui.pill} ${now ? "bg-blue font-medium" : ""}`}>{p.d}</span>
              <DayMark kind={kind} tone="sage" className="size-[0.875rem]" />
            </li>
          );
        })}
      </ul>
      <p className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 ${TYPE.meta} lining-nums`}>
        <span className={`flex-1 whitespace-nowrap ${TYPE.secondary}`}>{today ? (slots.length ? (done ? J.todayRecorded(done, slots.length) : J.todayPlanned(slots.length)) : J.todayNone) : ""}</span>
        <span aria-hidden="true" className="flex items-center gap-1.5"><DayMark kind="complete" tone="sage" className="size-[0.8125rem]" />{J.all}</span>
        <span aria-hidden="true" className="flex items-center gap-1.5"><DayMark kind="partial" tone="sage" className="size-[0.8125rem]" />{J.some}</span>
      </p>
      <div className="mt-2">
        <NavRow label={J.plans} note={next ? `${next.date === today ? "今天" : md(next.date)} ${next.name}：${TURN[next.what]}` : J.plansNone} value={waiting ? J.plansWaiting(waiting) : undefined} onPress={() => open({ name: "plans" })} />
      </div>
    </Section>
  );
}

/** When, and how much, which opens the same check as on Today. An amount nobody compared with the bottle shows no number. */
function Line({ s, x, day, onDose }: { s: State; x: RoutineItem; day: Moment[]; onDose: () => void }) {
  const at = day.filter((m) => m.entries.some((e) => e.id === x.id));
  const when = at.length === 0 ? (x.placed ? null : UNKNOWN.unplaced) : at.length > 1 ? at.map((m) => MOMENT_LABEL[m.id]).join("、") : `${MOMENT_LABEL[at[0].id]} ${wall(at[0].time)}`;
  const less = x.placed && x.missing > 0 ? ` · 还差 ${x.missing} 次` : "";
  const amount = !s.items[x.id].sure ? C.confirmBottle : !x.verified ? D.check : !x.known ? `每次 ${s.items[x.id].amountText}` : `每次 ${s.items[x.id].amount} ${byId(x.id).unit}`;
  return <span className={`mt-0.5 block ${TYPE.meta} lining-nums`}>{when ? <>{when}{less} · </> : null}<DoseLink name={x.name} onPress={onDose}>{amount}</DoseLink></span>;
}

function stateOf(s: State, x: RoutineItem, today: string | null): string | null {
  if (x.lifecycle === "paused") return s.items[x.id].sure ? REST.held : `${REST.held} · ${J.confirm}`;
  if (x.lifecycle === "archived") return null;
  if (!s.items[x.id].sure) return J.confirm;
  const st = today ? planDayOf(s, x.id, today) : "active";
  if (st !== "active" && st !== "off") return REST[st];
  return s.profile.needsReview.includes(x.id) ? J.review : null;
}

function List({ s, today, open }: Props) {
  const [verify, setVerify] = useState<string | null>(null);
  const a = answers(s);
  const all = routineItems(s);
  const day = dayOf(s);
  const shown = all.filter((x) => x.lifecycle !== "archived");
  const archived = all.filter((x) => x.lifecycle === "archived");
  const row = (x: RoutineItem) => {
    const state = stateOf(s, x, today);
    const go = (at: DetailAt) => open({ name: "article", id: x.id, ...(at ? { at } : {}) });
    return (
      <li key={x.id}>
        <div className="flex min-h-[4.5rem] w-full items-center gap-3">
          {/* The picture and the arrow are the same door as the name, for a finger: the keyboard and a screen reader get it once. */}
          <button type="button" aria-hidden="true" tabIndex={-1} onClick={() => go(null)} className={PLAIN}><ProductSlot id={x.id} className="h-[3.5rem]! w-[2.75rem]!" /></button>
          <div className="min-w-0 flex-1">
            <h3 className={`flex flex-wrap items-end gap-2 ${TYPE.name}`}>
              <button type="button" aria-label={C.open(x.name)} onClick={() => go(null)} className={`${PLAIN} relative min-w-0 break-words after:absolute after:inset-x-0 after:-top-3 after:h-[2.75rem] after:content-['']`}><NameText>{x.name}</NameText></button>
              <NameMarks name={x.name} marks={marksOf(x.id, s.items[x.id], a)} onOpen={go} />
            </h3>
            {x.lifecycle === "archived" ? null : <Line s={s} x={x} day={day} onDose={() => setVerify(x.id)} />}
          </div>
          <button type="button" aria-hidden="true" tabIndex={-1} onClick={() => go(null)} className={`${PLAIN} flex min-h-(--tap) min-w-(--tap) shrink-0 items-center justify-end gap-1`}>
            {state ? <span className={`max-w-[6rem] text-right ${TYPE.meta}`}>{state}</span> : null}<Chevron />
          </button>
        </div>
      </li>
    );
  };
  return (
    <Section title={J.list} action={<button type="button" aria-label={J.addAria} onClick={() => open({ name: "add" })} className={`${PLAIN} flex min-h-(--tap) items-center gap-1 ${TYPE.secondary} text-ink!`}><Icon name="plus" className="size-[1.125rem]" />{J.add}</button>}>
      {shown.length ? (
        <p className={`flex flex-wrap items-center gap-x-4 ${TYPE.meta}`}>
          <span className="inline-flex items-center gap-1"><Icon name="book" className="size-[1.125rem]" />{D.legendLearn}</span>
          <span className="inline-flex items-center gap-1"><span aria-hidden="true" className="inline-flex size-[1rem] items-center justify-center rounded-dot border-(length:--pen-box) border-ink bg-butter font-brand text-[0.6875rem] leading-none font-bold text-ink italic">i</span>{D.legendAsk}</span>
        </p>
      ) : null}
      {shown.length ? <ul className="mt-2">{shown.map(row)}</ul> : <p className={`py-3 ${TYPE.secondary}`}>{J.empty}</p>}
      {archived.length ? <><h3 className={`pt-4 ${TYPE.secondary}`}>{J.archived}</h3><ul>{archived.map(row)}</ul></> : null}
      <VerifySheet id={verify} state={s} onClose={() => setVerify(null)} />
    </Section>
  );
}

/** How many things there are to ask and to check. Never a verdict, and never "nothing to worry about". */
function Combo({ s, today, open }: Props) {
  const v = today ? comboView(s, today) : null;
  if (!v) return null;
  return (
    <button type="button" onClick={() => open({ name: "review" })} className={`${css.card} mt-7 flex w-full items-center gap-3 border-0 px-4 py-4 text-left text-ink`}>
      <span className="min-w-0 flex-1">
        <span className={`block ${HEADING}`}>{COMBO.entry}</span>
        <span className={`mt-1.5 flex flex-wrap gap-x-4 gap-y-1 ${TYPE.secondary} text-ink! lining-nums`}>
          {v.findings.length ? <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={css.ask}>!</span>{COMBO.entryAsks(v.findings.length)}</span> : null}
          {v.request ? <span>{COMBO.requestMeta(v.request.ids.length)}</span> : null}
          <span>{COMBO.entryNone}</span>
        </span>
      </span>
      <Chevron />
    </button>
  );
}

function healthSummary(s: State): string {
  if (s.meds === null && CONTEXT_KEYS.every((k) => !s.profile.context[k])) return J.unfilled;
  const open = s.meds === null ? 1 : s.meds === "no" ? 0 : [s.thinner, s.bp].filter((x) => x === null).length;
  return open ? J.toFill(open) : J.filled;
}

export function Index2({ s, today, open }: Props) {
  const onPhone = useOnPhone();
  /* Nothing is planned today: the sheep looks up from its book, once. A planned day with no record gets no such look. */
  const looksUp = useOnce("journal-empty", today !== null && slotsOn(s, today).length === 0);
  const p = s.profile;
  const note = p.familyNote.trim();
  return (
    <div className={`px-5 pt-[max(env(safe-area-inset-top),0.5rem)] pb-8 ${ui.root}`}>
      <div className="flex min-h-[1.5rem] items-center justify-end">{isSample(s) ? <StatusMark status="sample">{J.sample}</StatusMark> : null}</div>
      <header className="flex items-end gap-1">
        <h1 tabIndex={-1} className={`${TITLE} pb-1 outline-none!`}><span className={css.marker}>{J.title}</span></h1>
        <Sheep pose="read" className={`pointer-events-none h-[4.75rem] w-[4.35rem] shrink-0${looksUp ? ` ${sheep.lookUp}` : ""}`} />
      </header>
      <Week s={s} today={today} open={open} />
      <List s={s} today={today} open={open} />
      <Combo s={s} today={today} open={open} />
      <Section title={J.personal}>
        <NavRow label={J.about} value={`${s.who === "other" ? s.callName.trim() || J.family1 : J.self} · ${s.skipsBreakfast ? "" : `${s.breakfast} / `}${s.dinner}`} onPress={() => open({ name: "about" })} />
        <NavRow label={J.health} value={healthSummary(s)} onPress={() => open({ name: "health" })} />
      </Section>
      <Section title={J.settings}>
        <NavRow label={J.reminders} value={onPhone ? (phoneRemindersOn(p) ? ABOUT.on : J.off) : p.remindersOn ? J.inApp : J.off} onPress={() => open({ name: "reminders" })} />
        {onPhone ? null : <NavRow label={J.phoneReminder} value={J.phoneReminderHow} href="/alarm-poc" />}
        <NavRow label={J.family} value={J.familyHow} onPress={() => open({ name: "family" })} />
        {note ? <figure className="mb-2 border-l-(length:--bar) border-blue pl-3"><figcaption className={TYPE.meta}>{J.familyNote}</figcaption><blockquote className={TYPE.body}>{note}</blockquote></figure> : null}
        <NavRow label={J.backup} value={s.backedUpOn ? J.backedUp(s.backedUpOn) : J.notBackedUp} onPress={() => open({ name: "backup" })} />
        <SwitchRow label={J.tips} note={J.tipsNote} on={p.tipsOn} onChange={(tipsOn) => updateProfile({ tipsOn })} />
        <SheepSetting s={s} />
      </Section>
    </div>
  );
}
