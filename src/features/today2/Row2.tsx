"use client";
import type { ReactNode } from "react";
import { InfoDot, PenCheckbox, StatusMark } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { NoPicture } from "@/features/journal/parts";
import { MARK_WORD, T } from "@/features/today/content";
import { clock, type RowVM } from "@/features/today/model";
import type { RowActions } from "@/features/today/Row";
import { NOT_RESEARCHED_SHORT } from "@/lib/schedule";
import { explanationOf } from "@/lib/explain";
import { byId } from "@/lib/supplements";
import { C } from "./content";
import { showAsk } from "./Sheets2";
import { Quiet, TYPE } from "./calm";

export type Row2Actions = RowActions & { onVerify: (r: RowVM) => void };

/** The one thing to do about a row, in its status line. The tap area reaches down, away from the "i" beside the name. */
function Todo({ children, name, onPress, dotted }: { children: ReactNode; name: string; onPress: () => void; dotted?: boolean }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={onPress}
      className="relative z-[1] rounded-flat border-0 bg-transparent p-0 text-left text-inherit after:absolute after:-inset-x-2 after:-top-2.5 after:h-(--tap) after:content-['']">
      <span className={dotted ? "border-b-(length:--rule) border-dotted border-current pb-px" : ""}>{children}</span><span className="sr-only">，{name}</span>{dotted ? null : <span aria-hidden="true"> ›</span>}
    </button>
  );
}

/**
 * One supplement: the bottle, its name with the amount, one line under it, its own checkbox.
 * The line says what it is, and once recorded what was recorded. An amount nobody compared with the bottle says so,
 * is dotted and opens the check; one nobody could read has no number, only the way to check it. A supplement the
 * person typed in has no number at all: their own words, or 照瓶身, stand there. The bottle and the name open the
 * sheet with everything else; the "i" opens it at what to ask a pharmacist.
 */
export function Row2({ r, mode, confirming, actions }: { r: RowVM; mode: "today" | "past" | "future"; confirming: boolean; actions: Row2Actions }) {
  const rec = r.record;
  /* What to ask a pharmacist. For a typed one, and for one nobody researched, that is itself the thing to say. */
  const ask = !r.known ? (!r.kindRead ? T.unknownAsk : r.questions > 0 ? T.askPharmacist(r.questions) : null) : r.questions > 0 ? T.askPharmacist(r.questions) : byId(r.id).questions.length === 0 ? NOT_RESEARCHED_SHORT : null;
  const open = () => actions.onExplain(r);
  const unrecorded = !r.known ? <><span className="break-words">{r.amountText}</span> <StatusMark status="unverified" className="ml-1" /></>
    : !r.sure ? <Todo name={r.name} onPress={() => actions.onVerify(r)}>{C.confirmBottle}</Todo>
    : r.amountStatus !== "confirmed" ? <Todo name={r.name} onPress={() => actions.onVerify(r)} dotted>{explanationOf(r.id)?.directionsUnread ? C.verify : C.unchecked(r.amount, r.unit)}</Todo>
    : C.dose(r.amount, r.unit);
  return (
    <div className="grid grid-cols-[2.75rem_1fr_3rem] items-center gap-x-3 py-2">
      {/* The same door as the name, for a finger only: a screen reader and the keyboard get it once, at the name. */}
      <button type="button" aria-hidden="true" tabIndex={-1} onClick={open} className="flex h-[3.5rem] w-[2.75rem] items-center justify-center rounded-flat border-0 bg-transparent p-0">
        {r.known ? <ProductSlot id={r.id} className="h-[3.5rem]! w-[2.75rem]!" /> : <NoPicture className="h-[3.5rem]! w-[2.75rem]!" />}
      </button>
      <div className="relative min-w-0">
        <div className="flex flex-wrap items-center gap-x-2.5">
        <h3 className={`flex max-w-full items-end gap-2 ${TYPE.name}`}>
          <button type="button" aria-haspopup="dialog" aria-label={C.open(r.name)} onClick={open} className="min-w-0 rounded-flat border-0 bg-transparent p-0 text-left break-words after:absolute after:inset-x-0 after:-inset-y-3 after:content-['']">
            {r.name}
          </button>
          {ask ? <InfoDot label={C.ask(r.name, ask)} onPress={() => { open(); requestAnimationFrame(showAsk); }} className="z-[1] mb-[0.15rem] shrink-0" /> : null}
        </h3>
        <p className={`${TYPE.meta} lining-nums`}>{unrecorded}</p>
        </div>
        {/* What stood here before recording keeps its room, unseen, so the next checkbox does not jump under a finger. */}
        <div className={`mt-0.5 grid ${TYPE.meta} lining-nums`}>
          <p className={`col-start-1 row-start-1 min-w-0 text-balance ${rec ? "invisible" : ""}`}>{r.glance}</p>
          {rec ? (
            <p className="col-start-1 row-start-1">{rec.mark === "taken" ? (rec.edited ? T.edited : <><time>{clock(rec.at)}</time> {C.recorded}</>) : MARK_WORD[rec.mark]}</p>
          ) : null}
        </div>
      </div>
      <PenCheckbox state={rec ? rec.mark : "empty"} write label={r.name} disabled={mode === "future"} onPress={() => actions.onCheck(r)} className="justify-self-end" />
      {confirming && rec ? (
        <div role="group" aria-label={r.name} className={`col-span-2 col-start-2 mt-1 ${TYPE.secondary}`}>
          <p>{rec.mark === "taken" && !rec.edited ? T.undoAskAt(MARK_WORD[rec.mark], clock(rec.at)) : T.undoAsk(MARK_WORD[rec.mark])}</p>
          <Quiet onPress={() => actions.onUndo(r)} className="mr-5">{T.undo}</Quiet>
          {rec.mark !== "taken" ? <Quiet onPress={() => actions.onToTaken(r)} className="mr-5">{T.toTaken}</Quiet> : null}
          <Quiet onPress={actions.onKeep}>{T.keep}</Quiet>
        </div>
      ) : (r.snoozedUntil || r.silentTonight) && !rec ? (
        <p role="status" className={`col-span-2 col-start-2 ${TYPE.secondary} lining-nums`}>{r.snoozedUntil ? T.snoozed(r.snoozedUntil) : T.snoozedTonight}</p>
      ) : null}
    </div>
  );
}
