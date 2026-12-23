"use client";
import { PenCheckbox, StatusMark } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { NoPicture } from "@/features/journal/parts";
import { MARK_WORD, T } from "@/features/today/content";
import { clock, type RowVM } from "@/features/today/model";
import type { RowActions } from "@/features/today/Row";
import { explanationOf } from "@/lib/explain";
import { NOT_RESEARCHED_SHORT } from "@/lib/schedule";
import { byId } from "@/lib/supplements";
import { C } from "./content";
import { Icon, Quiet, TYPE } from "./calm";

export type Row2Actions = RowActions & { onVerify: (r: RowVM) => void };

/**
 * One supplement: the bottle, its name, what the label says, its own checkbox.
 * Only an amount the person checked against the bottle reads as an instruction. Anything else says
 * 用量待核对 with the way to check it. A supplement the person typed in has no number at all: their own
 * words, or 照瓶身, stand there. A tap on the text opens the sheet with everything else.
 */
export function Row2({ r, mode, confirming, actions }: { r: RowVM; mode: "today" | "past" | "future"; confirming: boolean; actions: Row2Actions }) {
  const rec = r.record;
  const explained = r.known ? explanationOf(r.id) : null;
  const confirmed = r.amountStatus === "confirmed";
  /* What to ask a pharmacist. For a typed one, and for one nobody researched, that is itself the thing to say. */
  const ask = !r.known ? T.unknownAsk : r.questions > 0 ? T.askPharmacist(r.questions) : byId(r.id).questions.length === 0 ? NOT_RESEARCHED_SHORT : null;
  const verify = confirmed || !r.known ? null : (
    <Quiet tight plain onPress={() => actions.onVerify(r)} className="relative z-[1] font-medium">
      {C.verify}<span className="sr-only">{r.name}</span><Icon name="right" className="size-[1rem]" />
    </Quiet>
  );
  return (
    <div className="grid grid-cols-[3rem_1fr_3rem] items-center gap-x-3 py-3">
      {r.known ? <button type="button" aria-label={T.photo(r.name)} onClick={() => actions.onPhoto(r.id)} className="flex h-[4rem] w-[3rem] cursor-zoom-in items-center justify-center rounded-flat border-0 bg-transparent p-0">
        <ProductSlot id={r.id} className="h-[4rem]! w-[3rem]!" />
      </button> : <NoPicture className="h-[4rem]! w-[3rem]!" />}
      <div className="relative min-w-0">
        <h3 className={`break-words ${TYPE.name}`}>
          <button type="button" aria-haspopup="dialog" aria-label={C.open(r.name)} onClick={() => actions.onExplain(r)} className="rounded-flat border-0 bg-transparent p-0 text-left after:absolute after:inset-x-0 after:-inset-y-2 after:content-['']">
            {r.name}
          </button>
        </h3>
        {/* Stays after recording, so the row keeps its height and the next checkbox does not jump under a finger. */}
        {explained ? <p className={`mt-0.5 ${TYPE.secondary}`}>{explained.today}</p> : null}
        {rec ? (
          <p className={`mt-0.5 flex flex-wrap items-center gap-x-2 ${TYPE.secondary} lining-nums`}>
            <span>{rec.mark === "taken" ? (rec.edited ? T.edited : <><time>{clock(rec.at)}</time> {C.recorded}</>) : MARK_WORD[rec.mark]}</span>
            {verify}
          </p>
        ) : confirmed ? (
          <p className={`mt-0.5 ${TYPE.body} lining-nums`}>{C.amount(r.amount, r.unit, r.how)}</p>
        ) : r.known ? (
          <p className={`mt-0.5 flex flex-wrap items-center gap-x-2 ${TYPE.secondary}`}>{r.sure ? null : <StatusMark status="unverified">{C.unsure}</StatusMark>}<span>{C.pending}</span>{verify}</p>
        ) : (
          <p className={`mt-0.5 ${TYPE.secondary}`}><span className="break-words">{r.amountText}</span> <StatusMark status="unverified" className="ml-1" /></p>
        )}
        {ask ? <p className={`mt-0.5 flex items-center ${TYPE.meta}`}>{ask}<Icon name="right" className="size-[0.875rem]" /></p> : null}
      </div>
      <PenCheckbox state={rec ? rec.mark : "empty"} label={r.name} disabled={mode === "future"} onPress={() => actions.onCheck(r)} className="justify-self-end" />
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
