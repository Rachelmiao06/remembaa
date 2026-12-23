"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { DayMark, DAY_MARK_LABELS, Sheep, StatusMark } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { partsOf, zhDate } from "@/features/journal/content";
import { slotsFor } from "@/features/journal/History";
import { NoPicture } from "@/features/journal/parts";
import { Icon, TYPE } from "@/features/today2/calm";
import { C } from "@/features/today2/content";
import { COMBO } from "@/features/planning/content";
import { comboView } from "@/lib/combo";
import { isSample, routineItems, UNKNOWN, type RoutineItem } from "@/lib/day";
import { dayStatus, lastDays, slotKey } from "@/lib/intake";
import type { State } from "@/lib/store";
import { J } from "./content";
import type { View2 } from "./view";
import css from "@/features/sheep/sheep.module.css";
import { useOnce } from "@/features/sheep/useOnce";

type Props = { s: State; today: string | null; open: (v: View2) => void };

const ROW = "flex min-h-[3.5rem] w-full items-center gap-3 rounded-flat border-0 bg-transparent p-0 text-left text-ink focus-visible:-outline-offset-2";
const Chevron = () => <Icon name="right" className="size-[1.25rem] text-ink-soft" />;

function Head({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-(--tap) items-center justify-between">
      <h2 className={TYPE.section}>{title}</h2>
      {children}
    </div>
  );
}

/** Seven days: weekday, date, today ringed, one small pen mark for how the day went. A record, not a score. */
function Week({ s, today, open }: Props) {
  const dates = today ? lastDays(today, 7) : [];
  const slots = today ? slotsFor(s, today) : [];
  const done = today ? slots.filter((x) => s.intake[today]?.[slotKey(x.momentId, x.id)]).length : 0;
  const month = today ? partsOf(today).m : 0;
  const calendar = () => open({ name: "calendar" });
  return (
    <section className="border-b-(length:--hairline) border-line-soft pt-3 pb-4">
      <Head title={J.record}>
        {today ? (
          <button type="button" aria-label={J.monthAria(month)} onClick={calendar} className={`-mr-1 flex min-h-(--tap) items-center gap-1 rounded-flat border-0 bg-transparent p-0 ${TYPE.secondary} lining-nums`}>
            {J.month(month)}<Chevron />
          </button>
        ) : null}
      </Head>
      {/* The strip is a tap target for touch; the month button above is the same door for keyboard and screen reader. */}
      <ul onClick={calendar} className="mt-1 grid min-h-[5.25rem] cursor-pointer grid-cols-7 text-center">
        {dates.map((date) => {
          const p = partsOf(date);
          const kind = dayStatus(s.intake, date, slotsFor(s, date));
          const isToday = date === today;
          return (
            <li key={date} aria-current={isToday ? "date" : undefined} aria-label={`${zhDate(date)}，${DAY_MARK_LABELS[kind]}`} className="flex flex-col items-center">
              <span aria-hidden="true" className={TYPE.meta}>{p.weekday}</span>
              <span aria-hidden="true" className={`mt-1 flex size-[2.25rem] items-center justify-center rounded-dot border-(length:--rule) ${TYPE.body} font-numeral! lining-nums ${isToday ? "border-ink" : "border-transparent"} ${kind === "none" ? "text-ink-soft" : ""}`}>
                {p.d}
              </span>
              <DayMark kind={kind} className="mt-1 size-[0.875rem]" />
            </li>
          );
        })}
      </ul>
      <p className={`mt-2 ${TYPE.secondary} lining-nums`}>{today ? (slots.length ? (done ? J.todayRecorded(done, slots.length) : J.todayPlanned(slots.length)) : J.todayNone) : ""}</p>
    </section>
  );
}

function flagsOf(s: State, x: RoutineItem): string[] {
  const flags: string[] = [];
  if (!s.items[x.id].sure) flags.push(C.unsure);
  if (s.profile.needsReview.includes(x.id)) flags.push(J.review);
  if (!x.known) flags.push(UNKNOWN.purpose);
  else if (!x.verified) flags.push(J.pending);
  if (!x.placed && x.lifecycle === "active") flags.push(UNKNOWN.unplaced);
  if (x.lifecycle === "paused") flags.push(J.paused);
  return flags;
}

/** Every supplement is one equal row: bottle, name, what still wants a look, a chevron. */
function List({ s, open }: Pick<Props, "s" | "open">) {
  const all = routineItems(s);
  const shown = all.filter((x) => x.lifecycle !== "archived");
  const archived = all.filter((x) => x.lifecycle === "archived");
  const row = (x: RoutineItem) => {
    const { id } = x;
    const flags = flagsOf(s, x);
    return (
      <li key={id} className="border-t-(length:--hairline) border-line-soft first:border-t-0">
        <button type="button" onClick={() => open({ name: "article", id })} className={`${ROW} min-h-[4.5rem]`}>
          {x.known ? <ProductSlot id={id} className="h-[3.5rem]! w-[3rem]!" /> : <NoPicture className="h-[3.5rem]! w-[3rem]!" />}
          <span className="min-w-0 flex-1">
            <span className={`block truncate ${TYPE.name}`}>{x.name}</span>
            {flags.length ? <span className={`block truncate ${TYPE.meta}`}>{flags.join(" · ")}</span> : null}
          </span>
          <Chevron />
        </button>
      </li>
    );
  };
  return (
    <section className="border-b-(length:--hairline) border-line-soft pt-3 pb-1">
      <Head title={J.list}>
        <button type="button" aria-label={J.addAria} onClick={() => open({ name: "add" })} className={`flex min-h-(--tap) items-center gap-1 rounded-flat border-0 bg-transparent p-0 ${TYPE.body}`}>
          <Icon name="plus" className="size-[1.125rem]" />{J.add}
        </button>
      </Head>
      {shown.length ? <ul>{shown.map(row)}</ul> : <p className={`py-3 ${TYPE.secondary}`}>{J.empty}</p>}
      {archived.length ? (
        <>
          <h3 className={`border-t-(length:--hairline) border-line-soft pt-3 ${TYPE.meta}`}>{J.archived}</h3>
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
    <section className="border-b-(length:--hairline) border-line-soft">
      <button type="button" onClick={() => open({ name: "review" })} className={`${ROW} min-h-[4rem]`}>
        <Icon name="look" />
        <span className={`flex-1 ${TYPE.body}`}>{COMBO.entry}</span>
        <span className={`${TYPE.secondary} lining-nums`}>{v ? (v.findings.length ? COMBO.entryAsks(v.findings.length) : COMBO.entryNone) : ""}</span>
        <Chevron />
      </button>
    </section>
  );
}

/** One row while nothing is shared and nothing was left. With sharing on, or a note, the row says so and shows the note. */
function FamilyRow({ s, open }: Pick<Props, "s" | "open">) {
  const note = s.profile.familyNote.trim();
  const { on, withName } = s.profile.sharing;
  return (
    <section className="pb-6">
      <button type="button" onClick={() => open({ name: "family" })} className={`${ROW} min-h-[4rem]`}>
        <Icon name="heart" />
        <span className={`flex-1 ${TYPE.body}`}>{J.family}</span>
        <span className={TYPE.secondary}>{on ? J.familyOn(withName.trim() || "家人") : J.familyOff}</span>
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
  /* Nothing is planned today: the sheep looks up from its book, once. A planned day with no record gets no such look. */
  const looksUp = useOnce("journal-empty", today !== null && slotsFor(s, today).length === 0);
  return (
    <div className="px-5 pt-[max(env(safe-area-inset-top),0.5rem)]">
      {/* The sheep leans on the last character of the title: its elbow rests on the top of 记, its feet stand on the title's baseline. */}
      <header className="flex min-h-[5.5rem] items-end justify-between gap-3 pb-2">
        <h1 tabIndex={-1} className={`relative ${TYPE.title} outline-none!`}>
          {J.title}
          <Sheep pose="read" className={`pointer-events-none absolute -bottom-[0.1rem] left-[calc(100%-0.3rem)] h-[4.75rem] w-[4.35rem]${looksUp ? ` ${css.lookUp}` : ""}`} />
        </h1>
        {!isSample(s) ? null : <StatusMark status="sample" className="pb-1.5">{J.sample}</StatusMark>}
      </header>
      <button type="button" onClick={() => open({ name: "about" })} className={`${ROW} border-b-(length:--hairline) border-line-soft`}>
        <Icon name="person" />
        <span className={`flex-1 ${TYPE.body}`}>{J.about}</span>
        <Chevron />
      </button>
      <Link href="/alarm-poc" className={`${ROW} border-b-(length:--hairline)! border-line-soft no-underline`}>
        <Icon name="bell" />
        <span className={`flex-1 ${TYPE.body}`}>{J.phoneReminder}</span>
        <span className={TYPE.secondary}>{J.phoneReminderHow}</span>
        <Chevron />
      </Link>
      <Week s={s} today={today} open={open} />
      <List s={s} open={open} />
      <ReviewRow s={s} today={today} open={open} />
      <FamilyRow s={s} open={open} />
    </div>
  );
}
