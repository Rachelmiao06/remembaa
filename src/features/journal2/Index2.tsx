"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { DayMark, DAY_MARK_LABELS, Highlighter, Sheep, StatusMark } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { ABOUT, dotDate, partsOf, REMIND, zhDate } from "@/features/journal/content";
import { slotsFor } from "@/features/journal/History";
import { NoPicture } from "@/features/journal/parts";
import { Icon, TYPE } from "@/features/today2/calm";
import { C } from "@/features/today2/content";
import { COMBO } from "@/features/planning/content";
import { comboView } from "@/lib/combo";
import { dayOf, isSample, routineItems, UNKNOWN, type RoutineItem } from "@/lib/day";
import { dayStatus, lastDays, slotKey } from "@/lib/intake";
import type { Moment } from "@/lib/schedule";
import type { State } from "@/lib/store";
import { useOnPhone } from "@/native/bridge";
import { J } from "./content";
import type { View2 } from "./view";
import css from "@/features/sheep/sheep.module.css";
import { useOnce } from "@/features/sheep/useOnce";

type Props = { s: State; today: string | null; open: (v: View2) => void };

const ROW = "flex min-h-[3.25rem] w-full items-center gap-3 rounded-flat border-0 bg-transparent p-0 text-left text-ink focus-visible:-outline-offset-2";
const Chevron = () => <span aria-hidden="true" className="shrink-0 text-[1.375rem] leading-none text-ink-soft">›</span>;

function Head({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-(--tap) items-center justify-between">
      <h2 className={TYPE.heading}>{title}</h2>
      {children}
    </div>
  );
}

/** Seven days: weekday, date, today ringed in blue, one small mark for how the day went. A record, not a score. */
function Week({ s, today, open }: Props) {
  const dates = today ? lastDays(today, 7) : [];
  const slots = today ? slotsFor(s, today) : [];
  const done = today ? slots.filter((x) => s.intake[today]?.[slotKey(x.momentId, x.id)]).length : 0;
  const month = today ? partsOf(today).m : 0;
  const calendar = () => open({ name: "calendar" });
  return (
    <section className="pt-4">
      <Head title={J.week}>
        {today ? <span className={`font-brand! ${TYPE.secondary} lining-nums`}>{dotDate(dates[0])} — {dotDate(today)}</span> : null}
      </Head>
      {/* The strip is a tap target for touch; the button under it is the same door for keyboard and screen reader. */}
      <ul onClick={calendar} className="mt-1 grid min-h-[5.5rem] cursor-pointer grid-cols-7 text-center">
        {dates.map((date) => {
          const p = partsOf(date);
          const kind = dayStatus(s.intake, date, slotsFor(s, date));
          const isToday = date === today;
          return (
            <li key={date} aria-current={isToday ? "date" : undefined} aria-label={`${zhDate(date)}，${DAY_MARK_LABELS[kind]}`} className="flex flex-col items-center">
              <span aria-hidden="true" className={`${TYPE.meta} ${isToday ? "text-ink!" : ""}`}>{p.weekday}</span>
              <span aria-hidden="true" className={`relative mt-1 flex size-[2.5rem] items-center justify-center font-brand text-[1.5rem] leading-none lining-nums ${kind === "none" ? "text-ink-soft" : ""}`}>
                {isToday ? (
                  <svg viewBox="0 0 44 44" focusable="false" className="absolute inset-0 size-full overflow-visible">
                    <path d="M31 5.5 C 18 -1, 2 8, 2.5 23 C 3 37, 17 43, 29 40 C 41 37, 45 22, 39 12 C 35.5 6, 27 3, 20 4.5" strokeLinecap="round" className="fill-none stroke-blue stroke-2" />
                  </svg>
                ) : null}
                <span className="relative">{p.d}</span>
              </span>
              <DayMark kind={kind} tone="sage" className="mt-1.5 size-[1rem]" />
            </li>
          );
        })}
      </ul>
      <div className="mt-1 flex min-h-(--tap) items-center justify-between gap-3">
        {today ? <button type="button" aria-label={`${J.seeRecords}，${J.monthAria(month)}`} onClick={calendar} className={`min-h-(--tap) rounded-flat border-0 bg-transparent p-0 ${TYPE.secondary}`}>{J.seeRecords} ›</button> : null}
        <p className={`${TYPE.secondary} lining-nums`}>{today ? (slots.length ? (done ? J.todayRecorded(done, slots.length) : J.todayPlanned(slots.length)) : J.todayNone) : ""}</p>
      </div>
    </section>
  );
}

/** When it is taken, and only what changes that or asks for another look. What is left to check about the bottle stands on Today and on its own page. */
function lineOf(s: State, x: RoutineItem, day: Moment[]): string {
  const parts: string[] = [];
  if (x.lifecycle !== "archived") {
    const when = day.filter((m) => m.entries.some((e) => e.id === x.id)).map((m) => m.label.split("，")[0]);
    if (when.length) parts.push(when.join("、"));
    else if (!x.placed) parts.push(UNKNOWN.unplaced);
  }
  if (x.lifecycle === "paused") parts.push(J.paused);
  if (s.profile.needsReview.includes(x.id)) parts.push(J.review);
  if (!s.items[x.id].sure) parts.push(C.unsure);
  return parts.join(" · ");
}

/** Every supplement is one equal row: bottle, name, when, a chevron. */
function List({ s, open }: Pick<Props, "s" | "open">) {
  const all = routineItems(s);
  const day = dayOf(s);
  const shown = all.filter((x) => x.lifecycle !== "archived");
  const archived = all.filter((x) => x.lifecycle === "archived");
  const row = (x: RoutineItem) => {
    const { id } = x;
    const line = lineOf(s, x, day);
    return (
      <li key={id}>
        <button type="button" onClick={() => open({ name: "article", id })} className={`${ROW} min-h-[5rem] gap-3.5!`}>
          {x.known ? <ProductSlot id={id} className="h-[4rem]! w-[3.125rem]!" /> : <NoPicture className="h-[4rem]! w-[3.125rem]!" />}
          <span className="min-w-0 flex-1">
            <span className={`block break-words ${TYPE.item}`}>{x.name}</span>
            {line ? <span className={`mt-0.5 block ${TYPE.meta}`}>{line}</span> : null}
          </span>
          <Chevron />
        </button>
      </li>
    );
  };
  return (
    <section className="pt-5">
      <Head title={J.list}>
        <button type="button" aria-label={J.addAria} onClick={() => open({ name: "add" })} className={`flex min-h-(--tap) items-center gap-1 rounded-flat border-0 bg-transparent p-0 ${TYPE.secondary}`}>
          <Icon name="plus" className="size-[1.125rem]" />{J.add}
        </button>
      </Head>
      {shown.length ? <ul>{shown.map(row)}</ul> : <p className={`py-3 ${TYPE.secondary}`}>{J.empty}</p>}
      {archived.length ? (
        <>
          <h3 className={`pt-3 ${TYPE.meta}`}>{J.archived}</h3>
          <ul>{archived.map(row)}</ul>
        </>
      ) : null}
    </section>
  );
}

/** The way to the whole-routine review: how many things there are to ask, never a verdict. */
function ReviewRow({ s, today, open }: Props) {
  const v = today ? comboView(s, today) : null;
  return (
    <button type="button" onClick={() => open({ name: "review" })} className={ROW}>
      <Icon name="look" />
      <span className={`flex-1 ${TYPE.body}`}>{COMBO.entry}</span>
      <span className={`${TYPE.secondary} lining-nums`}>{v ? (v.findings.length ? COMBO.entryAsks(v.findings.length) : COMBO.entryNone) : ""}</span>
      <Chevron />
    </button>
  );
}

/** One row that says sharing is not available yet. A note that was left stands under it. */
function FamilyRow({ s, open }: Pick<Props, "s" | "open">) {
  const note = s.profile.familyNote.trim();
  return (
    <section>
      <button type="button" onClick={() => open({ name: "family" })} className={ROW}>
        <Icon name="heart" />
        <span className={`flex-1 ${TYPE.body}`}>{J.family}</span>
        <span className={TYPE.secondary}>{J.familySoon}</span>
        <Chevron />
      </button>
      {note ? (
        <figure className="mb-2 border-l-(length:--bar) border-blue pl-3">
          <figcaption className={TYPE.meta}>{J.familyNote}</figcaption>
          <blockquote className={TYPE.body}>{note}</blockquote>
        </figure>
      ) : null}
    </section>
  );
}

export function Index2({ s, today, open }: Props) {
  const onPhone = useOnPhone();
  /* Nothing is planned today: the sheep looks up from its book, once. A planned day with no record gets no such look. */
  const looksUp = useOnce("journal-empty", today !== null && slotsFor(s, today).length === 0);
  return (
    <div className="px-5 pt-[max(env(safe-area-inset-top),0.5rem)]">
      <div className="flex min-h-[1.75rem] items-center justify-end">{isSample(s) ? <StatusMark status="sample">{J.sample}</StatusMark> : null}</div>
      <header className="flex items-end gap-3">
        <h1 tabIndex={-1} className={`${TYPE.masthead} outline-none!`}><Highlighter tone="blue">{J.title}</Highlighter></h1>
        <Sheep pose="read" className={`pointer-events-none h-[5.25rem] w-[4.8rem] shrink-0${looksUp ? ` ${css.lookUp}` : ""}`} />
      </header>
      <Week s={s} today={today} open={open} />
      <List s={s} open={open} />
      <div className="mt-5 pb-6">
        <ReviewRow s={s} today={today} open={open} />
        {onPhone ? (
          <button type="button" onClick={() => open({ name: "reminders" })} className={ROW}>
            <Icon name="bell" />
            <span className={`flex-1 ${TYPE.body}`}>{REMIND.title}</span>
            <span className={TYPE.secondary}>{s.profile.remindersOn ? ABOUT.on : ABOUT.off}</span>
            <Chevron />
          </button>
        ) : (
          <Link href="/alarm-poc" className={`${ROW} no-underline`}>
            <Icon name="bell" />
            <span className={`flex-1 ${TYPE.body}`}>{J.phoneReminder}</span>
            <span className={TYPE.secondary}>{J.phoneReminderHow}</span>
            <Chevron />
          </Link>
        )}
        <FamilyRow s={s} open={open} />
        <button type="button" onClick={() => open({ name: "about" })} className={ROW}>
          <Icon name="person" />
          <span className={`flex-1 ${TYPE.body}`}>{J.about}</span>
          <Chevron />
        </button>
      </div>
    </div>
  );
}
