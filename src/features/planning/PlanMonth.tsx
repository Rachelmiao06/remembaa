"use client";
// 计划: one month of every supplement as a line, what comes next, and every plan by where it stands.
import { useState } from "react";
import { Button, Chevron, Group, NavRow, PLAIN, TextButton, TextLink, TYPE } from "@/features/secondary/controls";
import { needsSchedule, routineItems, versionsOf, type RoutineItem } from "@/lib/day";
import { inPeriod, periodsOf } from "@/lib/plan";
import { aheadOf, monthRows, type MonthDay } from "@/lib/plan-notices";
import { entryOn, lastDay } from "@/lib/plan-schedule";
import { confirmPatch, contextOf } from "@/lib/planning-view";
import { updateProfile, type State } from "@/lib/store";
import { MonthHead, monthDates } from "./Month";
import { EDIT, PLANS, REST, TURN, md, ruleText, standing } from "./words";
import css from "./plan.module.css";

type Look = "active" | "pause" | "period" | null;
const lookOf = (d: MonthDay): Look => (d === "active" ? "active" : d === "pause" || d === "held" ? "pause" : null);
const LOOK = { active: css.runActive, pause: css.runPause, period: css.runPeriod } as const;

function runsOf(days: Look[]) {
  const out: { look: NonNullable<Look>; from: number; to: number }[] = [];
  days.forEach((look, i) => {
    const last = out.at(-1);
    if (!look) return;
    if (last && last.look === look && last.to === i - 1) last.to = i;
    else out.push({ look, from: i, to: i });
  });
  return out;
}

/** The same picture in words, for a screen reader. */
const spoken = (dates: string[], days: Look[]) =>
  runsOf(days).map((r) => `${md(dates[r.from])}${r.to > r.from ? `至${md(dates[r.to])}` : ""}${r.look === "active" ? EDIT.legendActive : r.look === "pause" ? EDIT.legendPause : PLANS.period}`).join("，");

function Strip({ name, dates, days, today, end, review, onPress }: { name: string; dates: string[]; days: Look[]; today: string; end?: string | null; review?: string | null; onPress: () => void }) {
  const at = (d: string) => dates.indexOf(d) + 1;
  const now = dates.indexOf(today);
  return (
    <li>
      <button type="button" onClick={onPress} className={`${PLAIN} block w-full py-2.5`}>
        <span className={`mb-1.5 block break-words ${TYPE.secondary} text-ink!`}>{name}</span>
        <span aria-hidden="true" className={css.strip} style={{ gridTemplateColumns: `repeat(${dates.length}, minmax(0, 1fr))` }}>
          {runsOf(days).map((r) => <span key={r.from} className={`${css.run} ${LOOK[r.look]}`} style={{ gridColumn: `${r.from + 1} / ${r.to + 2}`, gridRow: 1 }} />)}
          {end ? <span className={css.stop} style={{ gridColumn: at(end), gridRow: 1 }} /> : null}
          {review ? <span className={css.ask} style={{ gridColumn: at(review), gridRow: 1 }} /> : null}
          {now >= 0 ? <span className={css.now} style={{ left: `${((now + 0.5) / dates.length) * 100}%` }} /> : null}
        </span>
        <span className="sr-only">：{spoken(dates, days)}{end ? `，${md(end)}${EDIT.legendEnd}` : ""}{review ? `，${md(review)}${EDIT.legendReview}` : ""}</span>
      </button>
    </li>
  );
}

export function PlanMonth({ s, today, openItem, openHealth }: { s: State; today: string; openItem: (id: string) => void; openHealth: () => void }) {
  const [offset, setOffset] = useState(0);
  const dates = monthDates(today, offset);
  const rows = monthRows(s, dates);
  const periods = periodsOf(contextOf(s));
  const period = dates.map((d): Look => (inPeriod(periods, d, today) ? "period" : null));
  const ahead = aheadOf(s, today);
  const items = routineItems(s);
  const ruleOn = (id: string) => entryOn(versionsOf(s, id), today)?.rule ?? null;
  const kindOf = (x: RoutineItem) => {
    if (x.lifecycle !== "active") return x.lifecycle === "paused" ? "held" : "ended";
    const r = ruleOn(x.id);
    if (needsSchedule(s, x.id) || r?.kind === "unknown") return "waiting";
    const last = r && lastDay(r);
    return last && last < today ? "ended" : "current";
  };
  const of = (k: ReturnType<typeof kindOf>) => items.filter((x) => kindOf(x) === k);
  const note = (x: RoutineItem) => {
    const r = ruleOn(x.id);
    if (x.lifecycle === "paused") {
      const p = s.profile.pauses?.[x.id]?.at(-1);
      return p && !p.to ? `${PLANS.heldSince(md(p.from, today))}${p.askOn ? PLANS.askOn(md(p.askOn, today)) : ""}` : REST.held;
    }
    if (x.lifecycle === "archived") return "已停用";
    return r ? [ruleText(r, today), standing(r, today)].filter(Boolean).join(" · ") : "";
  };
  const list = (k: ReturnType<typeof kindOf>, title: string) => {
    const xs = of(k);
    return xs.length ? <Group title={title}>{xs.map((x) => <NavRow key={x.id} label={x.name} note={<span className="lining-nums">{note(x)}</span>} onPress={() => openItem(x.id)} />)}</Group> : null;
  };
  /* Nobody confirmed these days: what lies ahead is left empty, not drawn as planned. */
  const looksOf = (r: (typeof rows)[number]) => r.days.map((d, i) => (needsSchedule(s, r.id) && dates[i] >= today ? null : lookOf(d)));
  const waiting = of("waiting");
  /* 只记录，不提醒 or 暂不确定 was written down for these: they are not swept into "every day" with the rest. */
  const plain = waiting.filter((x) => { const k = s.profile.plans[x.id]?.kind; return needsSchedule(s, x.id) && k !== "as-needed" && k !== "unknown" && k !== "clinician-recurring"; });
  const daily = (ids: string[]) => updateProfile(confirmPatch(s, ids, "daily", today));
  const has = { pause: rows.some((r) => r.days.some((d) => lookOf(d) === "pause")), end: rows.some((r) => r.end), review: rows.some((r) => r.review) };
  return (
    <>
      {waiting.length ? (
        <Group title={PLANS.waiting} note={PLANS.waitingNote}>
          {plain.length > 1 ? <Button quiet onPress={() => daily(plain.map((x) => x.id))} className="mt-3 w-full">{PLANS.allDaily(plain.length)}</Button> : null}
          <ul className="mt-1">
            {[...plain, ...waiting.filter((x) => !plain.includes(x))].map((x) => (
              <li key={x.id} className="flex min-h-[3.25rem] flex-wrap items-center gap-x-5">
                <span className={`min-w-0 flex-1 break-words ${TYPE.body}`}>{x.name}</span>
                <TextButton onPress={() => daily([x.id])}>{PLANS.daily}<span className="sr-only">：{x.name}</span></TextButton>
                <TextButton onPress={() => openItem(x.id)}>{PLANS.other}<span className="sr-only">：{x.name}</span></TextButton>
              </li>
            ))}
          </ul>
        </Group>
      ) : null}
      <section aria-label={PLANS.chart} className="pt-4">
        <MonthHead dates={dates} offset={offset} max={12} onMove={(by) => setOffset(offset + by)} />
        {rows.length || period.some(Boolean) ? (
          <>
            <div aria-hidden="true" className={`mt-1 flex justify-between ${TYPE.meta} lining-nums`}><span>1日</span><span>{Math.ceil(dates.length / 2)}日</span><span>{dates.length}日</span></div>
            <ul>
              {rows.map((r) => <Strip key={r.id} name={r.name} dates={dates} days={looksOf(r)} today={today} end={r.end} review={r.review} onPress={() => openItem(r.id)} />)}
              {period.some(Boolean) ? <Strip name={PLANS.period} dates={dates} days={period} today={today} onPress={openHealth} /> : null}
            </ul>
            <p aria-hidden="true" className={`mt-2 flex flex-wrap gap-x-4 gap-y-1.5 ${TYPE.meta}`}>
              <span className="inline-flex items-center gap-1.5"><span className={`${css.run} ${css.runActive} h-3! w-6`} />{EDIT.legendActive}</span>
              {has.pause ? <span className="inline-flex items-center gap-1.5"><span className={`${css.run} ${css.runPause} h-3! w-6`} />{EDIT.legendPause}</span> : null}
              {has.end ? <span className="inline-flex items-center gap-1.5"><span className={`${css.stop} mt-0! h-4!`} />{EDIT.legendEnd}</span> : null}
              {has.review ? <span className="inline-flex items-center gap-1.5"><span className={css.ask} />{EDIT.legendReview}</span> : null}
              {offset === 0 ? <span className="inline-flex items-center gap-1.5"><span className="h-4 border-l-(length:--rule) border-ink" />今天</span> : null}
            </p>
          </>
        ) : <p className={`py-6 ${TYPE.secondary}`}>{items.length ? PLANS.nothing.replace("这一天", "这个月") : PLANS.empty}</p>}
      </section>
      <Group title={PLANS.ahead}>
        {ahead.length ? (
          <ul className="mt-1">
            {ahead.slice(0, 5).map((a) => (
              <li key={a.supplementId + a.what + a.date}>
                <button type="button" onClick={() => openItem(a.supplementId)} className={`${PLAIN} flex min-h-[3.25rem] w-full items-center gap-4 py-2`}>
                  <span className={`w-[5.5rem] shrink-0 ${TYPE.body} lining-nums`}>{a.date === today ? "今天" : md(a.date)}</span>
                  <span className="min-w-0 flex-1"><span className={`block ${TYPE.body}`}>{TURN[a.what]}</span><span className={`block break-words ${TYPE.meta}`}>{a.name}</span></span>
                  <Chevron />
                </button>
              </li>
            ))}
          </ul>
        ) : <p className={`mt-1 ${TYPE.secondary}`}>{PLANS.aheadNone}</p>}
      </Group>
      {list("current", PLANS.current)}
      {list("held", PLANS.held)}
      {list("ended", PLANS.ended)}
      <div className="pt-6"><TextLink onPress={openHealth}>{PLANS.periodRow}</TextLink><p className={TYPE.meta}>{PLANS.periodNote}</p></div>
    </>
  );
}
