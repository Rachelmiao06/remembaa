"use client";
import type { ReactNode } from "react";
import { InfoDot, PenCheckbox } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { MARK_WORD, T } from "@/features/today/content";
import { clock, type RowVM } from "@/features/today/model";
import type { RowActions } from "@/features/today/Row";
import { NOT_RESEARCHED_SHORT } from "@/lib/schedule";
import { byId } from "@/lib/supplements";
import { C } from "./content";
import { showAsk } from "./Sheets2";
import { Quiet, TYPE } from "./calm";

export type Row2Actions = RowActions & { onVerify: (r: RowVM) => void; /** Whether there is a label to look at for it. */ labelled: (id: string) => boolean };

/** The one thing to do about a row, in its status line. The tap area reaches down, away from the "i" beside the name. */
function Todo({ children, name, onPress }: { children: ReactNode; name: string; onPress: () => void }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={onPress}
      className="relative z-[1] rounded-flat border-0 bg-transparent p-0 text-left text-inherit after:absolute after:-inset-x-2 after:-top-2.5 after:h-(--tap) after:content-['']">
      {children}<span className="sr-only">，{name}</span><span aria-hidden="true"> ›</span>
    </button>
  );
}

/**
 * One supplement: the bottle, its name, how much under it, its own checkbox. Once recorded, the same line also says when.
 * An amount the person did not confirm shows no number here, only the way to it. What the supplement is stands in its sheet,
 * behind the bottle and the name; the "i" opens that at what to ask a pharmacist.
 */
export function Row2({ r, mode, confirming, quiet, actions }: { r: RowVM; /** The group says for all of them when the reminder comes back. */ quiet?: boolean; mode: "today" | "past" | "future"; confirming: boolean; actions: Row2Actions }) {
  const rec = r.record;
  /* What to ask a pharmacist. For a typed one, and for one nobody researched, that is itself the thing to say. */
  const ask = !r.known ? (r.questions > 0 ? T.askPharmacist(r.questions) : r.kindRead ? null : T.unknownAsk) : r.questions > 0 ? T.askPharmacist(r.questions) : byId(r.id).questions.length === 0 ? NOT_RESEARCHED_SHORT : null;
  const open = () => actions.onExplain(r);
  const dose = r.sure && r.amountStatus === "confirmed" ? (r.known ? C.dose(r.amount, r.unit) : `每次 ${r.amountText}`) : null;
  const when = rec ? (rec.mark === "taken" ? (rec.edited ? T.edited : <><time>{clock(rec.at)}</time> {C.recorded}</>) : MARK_WORD[rec.mark]) : null;
  const line = dose ? <><span className="text-ink">{dose}</span>{when ? <span className={TYPE.secondary}> · {when}</span> : r.how ? ` · ${r.how}` : ""}</>
    : when ? <span className={TYPE.secondary}>{when}</span>
    : <Todo name={r.name} onPress={() => actions.onVerify(r)}>{!r.sure ? C.confirmBottle : actions.labelled(r.id) ? C.seeLabel : C.addAmount}</Todo>;
  return (
    <div className="grid grid-cols-[2.75rem_1fr_3rem] items-center gap-x-3 py-2">
      {/* The same door as the name, for a finger only: a screen reader and the keyboard get it once, at the name. */}
      <button type="button" aria-hidden="true" tabIndex={-1} onClick={open} className="flex h-[3.5rem] w-[2.75rem] items-center justify-center rounded-flat border-0 bg-transparent p-0">
        <ProductSlot id={r.id} className="h-[3.5rem]! w-[2.75rem]!" />
      </button>
      <div className="relative min-w-0">
        <h3 className={`flex max-w-full items-end gap-2 ${TYPE.name}`}>
          <button type="button" aria-haspopup="dialog" aria-label={C.open(r.name)} onClick={open} className="min-w-0 rounded-flat border-0 bg-transparent p-0 text-left break-words after:absolute after:inset-x-0 after:-top-3 after:h-[2.75rem] after:content-['']">
            {r.name}
          </button>
          {ask ? <InfoDot label={C.ask(r.name, ask)} onPress={() => { open(); requestAnimationFrame(showAsk); }} className="z-[1] mb-[0.15rem] shrink-0" /> : null}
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
