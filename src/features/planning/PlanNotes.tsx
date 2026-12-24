"use client";
// What the plans add to Today: the question after a pause by hand, the notices of the day, and what is not planned today.
// They say what was written and when. None of them tells anyone to take, stop or go on.
import Link from "next/link";
import { css, Notice, TextButton, TYPE } from "@/features/secondary/controls";
import { NameMarks, NameText, type DetailAt } from "@/features/detail/marks";
import { C } from "@/features/today2/content";
import { answers, needsSchedule, notPlannedOn, routineItems } from "@/lib/day";
import { marksOf } from "@/lib/marks";
import { slotKey } from "@/lib/intake";
import { askOnPatch, openNotices, resumeQuestions } from "@/lib/plan-notices";
import { mark, updateProfile, type State } from "@/lib/store";
import { TimingNote } from "@/features/timing/Timing";
import { toAsk } from "@/lib/first-day";
import { NOTES, REST, md } from "./words";

const LINK = `inline-flex min-h-(--tap) items-center text-ink underline decoration-1 underline-offset-4 ${TYPE.secondary} text-ink!`;

const CONFIRM = "confirm-days";
/** In use, with no confirmed schedule. */
const waitingOf = (s: State) => routineItems(s).filter((x) => x.lifecycle === "active" && needsSchedule(s, x.id));

export function PlanNotes({ s, today }: { s: State; today: string }) {
  const asks = resumeQuestions(s, today);
  const notes = openNotices(s, today);
  /* Said on top once, to someone who expects reminders. Below the list it stays until it is done. */
  const open = s.profile.remindersOn && !(s.profile.seenNotices ?? []).includes(CONFIRM) ? waitingOf(s).length : 0;
  const timing = toAsk(s) !== null;
  if (!asks.length && !notes.length && !open && !timing) return null;
  return (
    <div className={`mx-5 mt-3 mb-1 flex flex-col gap-3 ${css.root}`}>
      {asks.map((q) => (
        <section key={q.id} aria-label={NOTES.resumeTitle(q.name)}>
          <Notice>
            <h2 className={TYPE.name}>{NOTES.resumeTitle(q.name)}</h2>
            <p className={`mt-0.5 ${TYPE.secondary} text-ink! lining-nums`}>{NOTES.resumeBody(md(q.since, today), md(q.askOn, today))}</p>
            <TextButton onPress={() => updateProfile(askOnPatch(s, q.id, ""))} className="mr-6">{NOTES.stay}<span className="sr-only">：{q.name}</span></TextButton>
            <TextButton onPress={() => updateProfile({ lifecycle: { ...s.profile.lifecycle, [q.id]: "active" } })}>{NOTES.resume}<span className="sr-only">：{q.name}</span></TextButton>
          </Notice>
        </section>
      ))}
      {open ? (
        <section aria-label={NOTES.confirmTitle}>
          <Notice>
            <h2 className={TYPE.name}>{NOTES.confirmTitle}</h2>
            <p className={`mt-0.5 ${TYPE.secondary} text-ink! lining-nums`}>{NOTES.confirmBody(open)}</p>
            <Link href="/journal?v=plans" className={`${LINK} mr-6`}>{NOTES.confirm}</Link>
            <TextButton onPress={() => updateProfile({ seenNotices: [...(s.profile.seenNotices ?? []), CONFIRM].slice(-60) })}>{NOTES.ok}</TextButton>
          </Notice>
        </section>
      ) : null}
      {timing ? <TimingNote s={s} today={today} /> : null}
      {notes.length ? (
        <section aria-label={NOTES.today}>
          <Notice>
            <h2 className={TYPE.name}>{NOTES.today}</h2>
            <ul>{notes.map((n) => <li key={n.id} className={`mt-1 ${TYPE.secondary} text-ink!`}>{n.body} <Link href={`/journal?s=${encodeURIComponent(n.supplementId)}`} className="-my-2.5 inline-block py-2.5 whitespace-nowrap text-ink underline decoration-1 underline-offset-4">{NOTES.see}</Link></li>)}</ul>
            <TextButton onPress={() => updateProfile({ seenNotices: [...(s.profile.seenNotices ?? []), ...notes.map((n) => n.id)].slice(-60) })}>{NOTES.ok}</TextButton>
          </Notice>
        </section>
      ) : null}
    </div>
  );
}

/** Under the list of the day: what is in the routine but not planned today, and why. Only what is taken when needed can be recorded here. */
export function NotToday({ s, date, today, canRecord, onOpen }: { s: State; date: string; today: string; canRecord: boolean; onOpen: (id: string, at: DetailAt) => void }) {
  const rest = notPlannedOn(s, date);
  const waiting = canRecord ? waitingOf(s).length : 0;
  if (!rest.length && !waiting) return null;
  const confirm = (id: string) => <Link href={`/journal?s=${encodeURIComponent(id)}`} className={`${LINK} shrink-0`}>确认日程<span className="sr-only">：{s.items[id].name}</span></Link>;
  return (
    <section aria-label={NOTES.restHead} className="px-5 pb-6">
      {rest.length ? <h2 className={TYPE.secondary}>{canRecord ? NOTES.restHead : "当天不需要记录"}</h2> : null}
      <ul>
        {rest.map((x) => (
          <li key={slotKey(x.momentId, x.id)} className="flex min-h-[3.25rem] items-center justify-between gap-3">
            <span className="min-w-0"><span className="flex flex-wrap items-center gap-2">
              <button type="button" aria-haspopup="dialog" aria-label={C.open(s.items[x.id].name)} onClick={() => onOpen(x.id, null)} className={`-my-2 min-h-(--tap) min-w-0 rounded-flat border-0 bg-transparent p-0 text-left break-words text-ink ${TYPE.body}`}><NameText>{s.items[x.id].name}</NameText></button>
              <NameMarks name={s.items[x.id].name} marks={marksOf(x.id, s.items[x.id], answers(s))} onOpen={(at) => onOpen(x.id, at)} />
            </span><span className={`block ${TYPE.meta}`}>{REST[x.state]}</span></span>
            {canRecord && x.state === "as-needed" ? <TextButton onPress={() => mark(date, slotKey(x.momentId, x.id), "taken", today)} className="shrink-0">{NOTES.recordOnce}<span className="sr-only">：{s.items[x.id].name}</span></TextButton> : null}
            {x.state === "unconfirmed" ? confirm(x.id) : null}
          </li>
        ))}
      </ul>
      {waiting ? <p className={`flex min-h-[3.25rem] items-center justify-between gap-3 ${TYPE.secondary} lining-nums`}>{NOTES.waiting(waiting)}<Link href="/journal?v=plans" className={`${LINK} shrink-0`}>{NOTES.confirm}</Link></p> : null}
    </section>
  );
}
