"use client";
import type { ReactNode } from "react";
import { PenCheckbox } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { MARK_WORD, T } from "@/features/today/content";
import { clock, type RowVM } from "@/features/today/model";
import type { RowActions } from "@/features/today/Row";
import { D } from "@/features/detail/content";
import { DoseLink, NameMarks, NameText, type DetailAt } from "@/features/detail/marks";
import { C } from "./content";
import { Quiet, TYPE } from "./calm";

export type Row2Actions = Omit<RowActions, "onExplain" | "onPhoto"> & { /** Its page: at the top, at the explanation, or at what to ask a pharmacist. */ onOpen: (r: RowVM, at: DetailAt) => void; onVerify: (r: RowVM) => void };

/**
 * One supplement: the bottle, its name, how much under it, its own checkbox. Once recorded, the same line also says when.
 * Five taps, each always the same: bottle or name → its page; book → its explanation; "i" → what to ask a pharmacist;
 * the line below → how much each time; the box → record or undo. An amount nobody confirmed shows no number, only the way to it.
 */
export function Row2({ r, mode, confirming, quiet, actions }: { r: RowVM; /** The group says for all of them when the reminder comes back. */ quiet?: boolean; mode: "today" | "past" | "future"; confirming: boolean; actions: Row2Actions }) {
  const rec = r.record;
  const open = () => actions.onOpen(r, null);
  const dose = r.sure && r.amountStatus === "confirmed" ? (r.known ? C.dose(r.amount, r.unit) : `每次 ${r.amountText}`) : null;
  const when = rec ? (rec.mark === "taken" ? (rec.edited ? T.edited : <><time>{clock(rec.at)}</time> {C.recorded}</>) : MARK_WORD[rec.mark]) : null;
  const todo = (children: ReactNode) => <DoseLink name={r.name} onPress={() => actions.onVerify(r)}>{children}</DoseLink>;
  const line = dose ? <>{todo(<span className="text-ink">{dose}</span>)}{when ? <span className={TYPE.secondary}> · {when}</span> : r.how ? ` · ${r.how}` : ""}</>
    : <>{when ? <span className={TYPE.secondary}>{when} · </span> : null}{todo(!r.sure ? C.confirmBottle : D.check)}</>;
  return (
    <div className="grid grid-cols-[2.75rem_1fr_3rem] items-center gap-x-3 py-2">
      {/* The same door as the name, for a finger only: a screen reader and the keyboard get it once, at the name. */}
      <button type="button" aria-hidden="true" tabIndex={-1} onClick={open} className="flex h-[3.5rem] w-[2.75rem] items-center justify-center rounded-flat border-0 bg-transparent p-0">
        <ProductSlot id={r.id} className="h-[3.5rem]! w-[2.75rem]!" />
      </button>
      <div className="relative min-w-0">
        <h3 className={`flex max-w-full flex-wrap items-end gap-2 ${TYPE.name}`}>
          <button type="button" aria-haspopup="dialog" aria-label={C.open(r.name)} onClick={open} className="min-w-0 rounded-flat border-0 bg-transparent p-0 text-left break-words after:absolute after:inset-x-0 after:-top-3 after:h-[2.75rem] after:content-['']">
            <NameText>{r.name}</NameText>
          </button>
          <NameMarks name={r.name} marks={r.marks} onOpen={(at) => actions.onOpen(r, at)} />
        </h3>
        {/* The same height recorded or not, so the next checkbox does not jump under a finger. */}
        <p data-dose className={`relative mt-1 ${TYPE.body} text-ink-soft lining-nums`}>{line}</p>
        {r.told ? <p className="mt-0.5 font-body text-[0.875rem] leading-[1.4]"><span className="bg-butter/40 box-decoration-clone px-1">{T.toldAsk}</span></p> : null}
      </div>
      <PenCheckbox state={rec ? rec.mark : "empty"} write label={r.name} disabled={mode === "future"} onPress={() => actions.onCheck(r)} className="justify-self-end" />
      {confirming && rec ? (
        <div role="group" aria-label={r.name} className={`col-span-2 col-start-2 mt-1 ${TYPE.secondary}`}>
          <p>{rec.mark === "taken" && !rec.edited ? T.undoAskAt(MARK_WORD[rec.mark], clock(rec.at)) : T.undoAsk(MARK_WORD[rec.mark])}</p>
          <Quiet onPress={() => actions.onUndo(r)} className="mr-5">{T.undo}</Quiet>
          {rec.mark !== "taken" ? <Quiet onPress={() => actions.onToTaken(r)} className="mr-5">{T.toTaken}</Quiet> : null}
          <Quiet onPress={actions.onKeep}>{T.keep}</Quiet>
        </div>
      ) : !quiet && (r.snoozedUntil || r.silentTonight) && !rec ? (
        <p role="status" className={`col-span-2 col-start-2 ${TYPE.secondary} lining-nums`}>{r.snoozedUntil ? T.snoozed(r.snoozedUntil) : T.snoozedTonight}</p>
      ) : null}
    </div>
  );
}
