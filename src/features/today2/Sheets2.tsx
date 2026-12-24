"use client";
import { StatusMark, TextAction } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { T } from "@/features/today/content";
import type { SheetRecord } from "@/features/today/ItemSheet";
import type { RowVM } from "@/features/today/model";
import { References } from "@/features/secondary/controls";
import { answers, isKnown } from "@/lib/day";
import { ExplainSheet } from "@/features/explain/ExplainSheet";
import { KindGuide, MixedQuestions, guideOf } from "@/features/explain/KindGuide";
import { EXPLAIN, explanationOf } from "@/lib/explain";
import { sheetFor } from "@/lib/literacy";
import type { Reminder } from "@/lib/reminders";
import { applicableQuestions } from "@/lib/schedule";
import { updateItem, type State } from "@/lib/store";
import { byId } from "@/lib/supplements";
import { DoseCheck } from "@/features/dose/DoseCheck";
import { PHONE } from "@/native/content";
import { C } from "./content";
import { ReadingSheet, readingOf } from "@/features/reading/ReadingSheet";
import { ThisTime } from "./ThisTime";
import { CalmSheet, Icon, Quiet, QuietLink, TYPE } from "./calm";

const PART = "border-t-(length:--hairline) border-line-soft py-3";

/** Brings the open sheet to what to ask a pharmacist, for the "i" beside a name. */
export function showAsk() {
  const part = document.querySelector<HTMLElement>("dialog[open] [data-ask]");
  const sheet = part?.closest("dialog");
  if (!part || !sheet) return;
  sheet.scrollTop += part.getBoundingClientRect().top - sheet.getBoundingClientRect().top;
  part.focus({ preventScroll: true });
}

/**
 * The item's sheet, in the calm type. Same order as the current one: the quieter ways to record this
 * occurrence, what the label says and whether it was checked, the pharmacist questions in full,
 * then the 30-second explanation. A supplement in src/lib/explain.ts starts with its explanation instead,
 * because its precautions stand first.
 */
export function ItemSheet2({ row, state, record, labelled, onVerify, onPhoto, onClose }: {
  row: RowVM | null; /** There is a label to look at for it. */ labelled: boolean; state: State; record: SheetRecord | null; onVerify: (r: RowVM) => void; onPhoto: (id: string) => void; onClose: () => void;
}) {
  const id = row?.id ?? null;
  const known = id !== null && isKnown(id);
  const explained = known && explanationOf(id) !== null;
  const guide = id !== null && !known ? guideOf(state, id) : null;
  const sheet = known && !explained ? sheetFor(id) : null;
  const check = known ? applicableQuestions([byId(id)], answers(state)) : null;
  const confirmed = row?.amountStatus === "confirmed";
  /* The supplements written as a reading open that instead. */
  const reading = id ? readingOf(state, id) : null;
  if (row && reading) return <ReadingSheet key={row.key} {...{ row, reading, state, record, labelled, onVerify, onPhoto, onClose }} />;
  const unread = !confirmed && known && explanationOf(id)?.directionsUnread;
  return (
    <CalmSheet open={id !== null} onClose={onClose} title={id ? state.items[id]?.name ?? "" : ""}>
      {id && known ? (
        <button type="button" aria-label={T.photo(state.items[id].name)} onClick={() => onPhoto(id)} className={`flex cursor-zoom-in items-center gap-3 rounded-flat border-0 bg-transparent p-0 ${TYPE.secondary}`}>
          <ProductSlot id={id} className="h-[4.5rem]! w-[3.5rem]!" />
          <span className="flex items-center gap-1"><Icon name="look" className="size-[1.125rem]" />{C.zoom}</span>
        </button>
      ) : null}
      {id && explained ? <ExplainSheet key={id} id={id} state={state} confirmed={confirmed} /> : id && guide ? <KindGuide s={state} id={id} guide={guide} short /> : row ? <p className={TYPE.secondary}>{row.glance}</p> : null}
      <ThisTime row={row} record={record} />
      {row && !known ? (
        <>
          <section className={PART}>
            <h3 className={TYPE.secondary}>{T.unknownAmount}</h3>
            {confirmed ? <p className="break-words lining-nums">{C.eachTime(row.amountText ?? "", row.how)} <StatusMark status="confirmed" className="ml-1">{C.labelConfirmed}</StatusMark></p>
              : <TextAction onPress={() => onVerify(row)}>{labelled ? C.seeLabel : C.addAmount}</TextAction>}
          </section>
          {guide ? null : (
            <section data-ask tabIndex={-1} className={`${PART} outline-none!`}>
              {row.questions > 0 ? <MixedQuestions s={state} id={row.id} /> : (
                <>
                  <h3 className={TYPE.name}>{T.pharmacistHead}</h3>
                  <p className="mt-1">{T.unknownAsk}。</p>
                  <p className={`mt-1 ${TYPE.secondary}`}>{T.unknownSheet}</p>
                </>
              )}
            </section>
          )}
        </>
      ) : null}
      {row && known ? (
        <section className={`${PART} ${confirmed ? "" : "pb-1"}`}>
          <h3 className={TYPE.secondary}>{C.labelHead}</h3>
          <p className={`lining-nums ${confirmed ? "" : "text-ink-soft"}`}>
            {unread ? EXPLAIN.directionsUnread : (
              <>
                {confirmed ? null : <span className="block">{C.labelUnverified}：</span>}
                {confirmed ? C.amount(row.amount, row.unit, row.how) : row.how}
              </>
            )}
            {row.sure ? null : <StatusMark status="unverified" className="ml-3">{C.unsure}</StatusMark>}
            <StatusMark status={confirmed ? "confirmed" : "unverified"} className="ml-3">{confirmed ? C.labelConfirmed : undefined}</StatusMark>
          </p>
          {confirmed ? null : <TextAction onPress={() => onVerify(row)}>{labelled ? C.seeLabel : C.addAmount}</TextAction>}
        </section>
      ) : null}
      {check ? (
        <section data-ask tabIndex={-1} className={`${PART} outline-none!`}>
          <h3 className={TYPE.name}>{T.pharmacistHead}</h3>
          <p className={`mt-1 ${TYPE.secondary}`}>{check.note}</p>
          <ul>
            {check.questions.map((q) => (
              <li key={q.id} className="mt-3">
                <p>{q.text}</p>
              </li>
            ))}
          </ul>
          {check.questions.length > 0 ? <QuietLink href="/journal?v=review">{C.reviewAll}</QuietLink> : null}
        </section>
      ) : null}
      {sheet ? <section className={PART}>
        <h3 className={TYPE.secondary}>{T.sheetLead}</h3>
        {sheet.items.map((item) => (
          <div key={item.id} className="mt-3">
            <h4 className={TYPE.name}>{item.question}</h4>
            <p className="mt-1">{item.text}</p>
          </div>
        ))}
      </section> : null}
      {known ? <References list={[
        ...(check?.questions ?? []).map((q) => ({ name: q.source, url: q.url, about: T.pharmacistHead, unverified: !q.sourceRead })),
        ...(sheet?.items ?? []).map((i) => ({ ...i.source, about: i.question, unverified: i.status !== "source-read" })),
      ]} /> : null}
      {id && !explained ? <QuietLink href={`/journal?s=${encodeURIComponent(id)}`}>{known || guide ? T.readAll : T.unknownManage}</QuietLink> : null}
    </CalmSheet>
  );
}

/**
 * "Is it this bottle?", left open when the supplement was added. The answer is the person's. Taking it
 * off the list keeps every record. Used by the 核对 sheet here and by the supplement's page in the Journal.
 */
export function IdentityAsk({ id, onGone }: { id: string; onGone: () => void }) {
  return (
    <>
      <p>{C.unsureAsk}</p>
      <p>
        <Quiet onPress={() => updateItem(id, { sure: true })} className="mr-5 font-medium!">{C.unsureYes}</Quiet>
        <Quiet onPress={() => { updateItem(id, { included: false, verified: false }); onGone(); }}>{C.unsureNo}</Quiet>
      </p>
      <p className={TYPE.secondary}>{C.unsureNote}</p>
    </>
  );
}

/** How much each time: what the label says to compare with the bottle, or the person's own way. The same as in setup and in the Journal. */
export function VerifySheet({ id, state, onClose }: { id: string | null; state: State; onClose: () => void }) {
  return (
    <CalmSheet open={id !== null} onClose={onClose} title={id ? (state.items[id].sure ? state.items[id].name : `${C.unsureHead} · ${state.items[id].name}`) : ""} closeLabel={C.verifyClose}>
      {id && !state.items[id].sure ? <IdentityAsk id={id} onGone={onClose} /> : null}
      {id && state.items[id].sure ? (
        <>
          <DoseCheck key={id} id={id} state={state} onDone={onClose} />
          <QuietLink href={`/journal?s=${encodeURIComponent(id)}`} className="text-ink-soft!">{C.manage}</QuietLink>
        </>
      ) : null}
    </CalmSheet>
  );
}

/** A reminder for a group further down the page: one line, and what can be done about it. The group itself lists what is in it. */
export function ReminderNote({ reminders, onLater, onClose, className = "" }: {
  reminders: Reminder[]; onLater: (r: Reminder) => void; onClose: (r: Reminder) => void; className?: string;
}) {
  if (reminders.length === 0) return null;
  return (
    <section aria-label={PHONE.on} className={className}>
      {reminders.map((r) => (
        <div key={r.momentId ?? r.id} role="status" className="flex flex-wrap items-center gap-x-5 border-l-(length:--bar) border-butter pl-3">
          <p className={TYPE.body}>{r.momentId ? r.title : `${r.title} ${r.body}`}</p>
          {r.momentId && r.snoozes.length > 0 ? <Quiet onPress={() => onLater(r)}>{C.later}</Quiet> : null}
          <Quiet onPress={() => onClose(r)}>{T.simClose}</Quiet>
        </div>
      ))}
    </section>
  );
}
