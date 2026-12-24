"use client";
// The first screen of a supplement from Today: what was recorded, how much each time, what it does, what it did in people, and what to watch for.
import { ProductSlot } from "@/components/ProductSlot";
import { StatusMark } from "@/components/ui";
import { References, TYPE } from "@/features/secondary/controls";
import { T } from "@/features/today/content";
import type { SheetRecord } from "@/features/today/ItemSheet";
import { clock, type RowVM } from "@/features/today/model";
import { C } from "@/features/today2/content";
import { Icon } from "@/features/today2/calm";
import { ThisTime } from "@/features/today2/ThisTime";
import { answers } from "@/lib/day";
import { questionsNamed } from "@/lib/kind-guide";
import { coversOf, readingFor, sourcesOf, type Reading } from "@/lib/reading";
import { applicableQuestions } from "@/lib/schedule";
import type { State } from "@/lib/store";
import { byId } from "@/lib/supplements";
import { TitleSheep } from "./Art";
import { R } from "./content";
import { CareNotice, MyCare } from "./Parts";
import { OpenAnswers, Reader } from "./Reader";

const LINE = "border-line-soft border-t-(length:--hairline)";

export const readingOf = (s: State, id: string): Reading | null => (s.items[id] ? readingFor(id, s.items[id]) : null);

/**
 * Pharmacist questions about this very bottle that the lines of its kind do not say: vitamin K in a bottle of vitamin D, for one.
 * `mine`: the ones about a medicine the person said they take, or is not sure about.
 */
export function extraCare(s: State, id: string, r: Reading): { mine: string[]; others: string[] } {
  const a = answers(s);
  const all = s.items[id].custom ? questionsNamed(s.items[id]) : applicableQuestions([byId(id as Parameters<typeof byId>[0])], a).questions;
  const left = all.filter((q) => !coversOf(r).includes(q.id));
  const isMine = (q: (typeof left)[number]) => !q.otc && (a[q.ask] === "yes" || a[q.ask] === "unsure");
  return { mine: left.filter(isMine).map((q) => q.text), others: left.filter((q) => !isMine(q)).map((q) => q.text) };
}

function Recorded({ row, onUndo }: { row: RowVM; onUndo?: () => void }) {
  const rec = row.record!;
  return (
    <div className="mt-4 flex min-h-(--tap) items-center gap-3">
      <span className="grid size-[1.625rem] shrink-0 place-items-center rounded-dot bg-blue" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="none" stroke="var(--color-surface)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 12.6l4 4 8-9" /></svg>
      </span>
      <p className="flex-1 lining-nums">{rec.edited ? "" : `${clock(rec.at)} `}{R.recorded}</p>
      {onUndo ? <button type="button" onClick={onUndo} className="min-h-(--tap) min-w-(--tap) rounded-flat border-0 bg-transparent p-0 text-right text-ink">{R.undo}</button> : null}
    </div>
  );
}

function Dose({ row, labelled, onVerify }: { row: RowVM; labelled: boolean; onVerify: (r: RowVM) => void }) {
  const confirmed = row.amountStatus === "confirmed";
  return (
    <div className={`mt-3 flex min-h-[3.75rem] flex-wrap items-center justify-between gap-x-4 py-2 ${LINE}`}>
      <h3 className={TYPE.body}>{R.dose}{row.sure ? null : <StatusMark status="unverified" className="ml-3">{C.unsure}</StatusMark>}</h3>
      {confirmed ? (
        <p className="min-w-0 text-right break-words lining-nums">
          {row.known ? `${row.amount} ${row.unit}` : row.amountText}{row.how ? ` · ${row.how}` : ""}
          <span className={`block ${TYPE.meta}`}>{C.labelConfirmed}</span>
        </p>
      ) : (
        <button type="button" onClick={() => onVerify(row)} className="inline-flex min-h-(--tap) items-center gap-1 rounded-flat border-0 bg-transparent p-0 text-ink">{labelled ? R.check : R.add}<Icon name="right" className="size-[1.125rem]" /></button>
      )}
    </div>
  );
}

export function ReadingSheet({ row, reading, state, record, labelled, onVerify, onPhoto, onClose }: {
  row: RowVM; reading: Reading; state: State; record: SheetRecord | null; labelled: boolean; onVerify: (r: RowVM) => void; onPhoto: (id: string) => void; onClose: () => void;
}) {
  const id = row.id;
  const name = state.items[id].name;
  /* An empty frame says nothing here: a typed supplement without a photo goes without. */
  const pictured = row.known || !!state.items[id].photoId;
  const a = answers(state);
  const extra = extraCare(state, id, reading);
  const picture = <ProductSlot id={id} className="h-[5.5rem]! w-[4rem]!" />;
  return (
    <Reader reading={reading} name={name} onClose={onClose}>
          <div className="mt-2 flex items-end gap-2">
            <h2 className="min-w-0 flex-1 self-center font-brand text-[2.125rem] leading-[1.2] font-black break-words">{name}</h2>
            <TitleSheep className="w-[5.5rem] shrink-0" />
            {row.known ? <button type="button" aria-label={T.photo(name)} onClick={() => onPhoto(id)} className="shrink-0 cursor-zoom-in rounded-flat border-0 bg-transparent p-0">{picture}</button> : pictured ? picture : null}
          </div>
          {row.record?.mark === "taken" ? <Recorded row={row} onUndo={record?.onUndo} /> : <ThisTime row={row} record={record} />}
          <Dose row={row} labelled={labelled} onVerify={onVerify} />
          <MyCare reading={reading} a={a} extra={extra.mine} />
          <OpenAnswers reading={reading} className="mt-5" />
          <CareNotice reading={reading} a={a} extra={extra.others} />
          <References className="mt-4" list={sourcesOf(reading)} />
    </Reader>
  );
}
