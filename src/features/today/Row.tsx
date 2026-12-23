"use client";
import type { ReactNode } from "react";
import { Amount } from "@/components/ui/Amount";
import { NowBand } from "@/components/ui/NowBand";
import { PenCheckbox } from "@/components/ui/PenCheckbox";
import { TextAction } from "@/components/ui/TextAction";
import { ProductSlot } from "@/components/ProductSlot";
import { KICKER, KICKER_SNOOZED, MARK_WORD, T } from "./content";
import { clock, type RowVM } from "./model";

export type RowActions = {
  onCheck: (r: RowVM) => void;
  onSkip: (r: RowVM) => void;
  onUnsure: (r: RowVM) => void;
  onLater: (r: RowVM) => void;
  onExplain: (id: string) => void;
  onPhoto: (id: string) => void;
  onUndo: (r: RowVM) => void;
  onToTaken: (r: RowVM) => void;
  onKeep: () => void;
};

const amountOf = (r: RowVM) => ({
  value: r.amount,
  unit: r.unit,
  how: r.how,
  status: r.amountStatus,
  source: r.amountStatus === "unverified" ? T.sourceUnverified : undefined,
});

function Photo({ r, size, onPhoto }: { r: RowVM; size: "row" | "feature"; onPhoto: (id: string) => void }) {
  return (
    <button
      type="button"
      aria-label={T.photo(r.name)}
      onClick={() => onPhoto(r.id)}
      className={`flex cursor-zoom-in items-center justify-center rounded-flat border-0 bg-transparent p-0 ${size === "row" ? "h-[80px] w-[56px]" : "h-[150px] w-[96px]"}`}
    >
      <ProductSlot id={r.id} size={size} className="max-w-full" />
    </button>
  );
}

function Pharmacist({ r, onExplain }: { r: RowVM; onExplain: (id: string) => void }) {
  if (r.questions === 0) return null;
  return <TextAction onPress={() => onExplain(r.id)} className="mr-[18px]">{T.askPharmacist(r.questions)}</TextAction>;
}

/** The item in the butter band. The shared band has two quiet actions; the third and the pharmacist line sit in a strip below it. */
export function NowItem({ r, past, actions }: { r: RowVM; past: boolean; actions: RowActions }) {
  return (
    <div>
      <NowBand
        image={<Photo r={r} size="feature" onPhoto={actions.onPhoto} />}
        name={r.name}
        kicker={KICKER[r.status] ?? T.now}
        purpose={
          <button type="button" onClick={() => actions.onExplain(r.id)} className="rounded-flat border-0 bg-transparent p-0 text-left">
            {r.glance} <span className="whitespace-nowrap underline decoration-1 underline-offset-[5px]">{T.why}</span>
          </button>
        }
        amount={amountOf(r)}
        onTaken={() => actions.onCheck(r)}
        onLater={() => actions.onLater(r)}
        onUnsure={() => actions.onUnsure(r)}
        takenLabel={T.takenLabel}
        laterLabel={T.later}
        unsureLabel={T.unsure}
      />
      <div className="relative -mt-[14px] bg-butter pr-[14px] pb-[6px] pl-[126px]">
        <TextAction onPress={() => actions.onSkip(r)} className="mr-[18px]">{past ? T.skipPast : T.skip}</TextAction>
        <Pharmacist r={r} onExplain={actions.onExplain} />
      </div>
    </div>
  );
}

/** One supplement on the timeline: picture, what it is, what the label says, its own checkbox. */
export function Row({ r, mode, confirming, actions }: { r: RowVM; mode: "today" | "past" | "future"; confirming: boolean; actions: RowActions }) {
  const rec = r.record;
  const done = rec?.mark === "taken";
  const kicker = rec ? null : r.snoozed ? KICKER_SNOOZED : KICKER[r.status] ?? null;
  const open = !rec && mode !== "future";
  const canLater = open && (r.status === "due" || r.status === "overdue") && !r.snoozed;
  const canUnsure = open && r.status !== "upcoming";
  let under: ReactNode = null;
  if (rec) {
    under = rec.mark === "taken" && !rec.edited
      ? <time className="type-latin -mt-0.5 block text-center leading-[1.1]">{clock(rec.at)}</time>
      : <span className="-mt-0.5 block text-center text-meta leading-[1.2] text-ink-soft">{rec.mark === "taken" ? T.edited : MARK_WORD[rec.mark]}</span>;
  }
  return (
    <div className="relative grid grid-cols-[56px_1fr_48px] items-start gap-x-[14px] pt-[14px] pr-3 pb-[22px] pl-4">
      <Photo r={r} size="row" onPhoto={actions.onPhoto} />
      <div className="min-w-0 cursor-pointer" onClick={() => actions.onExplain(r.id)}>
        {kicker ? <span className="type-kicker block">{kicker}</span> : null}
        <h3 className="font-display text-name font-black">
          <button type="button" aria-haspopup="dialog" className="rounded-flat border-0 bg-transparent p-0 text-left">{r.name}</button>
        </h3>
        <p className={`mt-[3px] leading-[1.45] ${done ? "text-ink-soft" : ""}`}>{r.glance}</p>
        <Amount {...amountOf(r)} className="mt-2" />
      </div>
      <div>
        <PenCheckbox state={rec ? rec.mark : "empty"} label={r.name} disabled={mode === "future"} onPress={() => actions.onCheck(r)} />
        {under}
      </div>
      {confirming && rec ? (
        <div role="group" aria-label={r.name} className="col-span-2 col-start-2 mt-2 border-t-(length:--hairline) border-ink pt-2">
          <p>{rec.mark === "taken" && !rec.edited ? T.undoAskAt(MARK_WORD[rec.mark], clock(rec.at)) : T.undoAsk(MARK_WORD[rec.mark])}</p>
          <TextAction onPress={() => actions.onUndo(r)} className="mr-[18px]">{T.undo}</TextAction>
          {rec.mark !== "taken" ? <TextAction onPress={() => actions.onToTaken(r)} className="mr-[18px]">{T.toTaken}</TextAction> : null}
          <TextAction onPress={actions.onKeep}>{T.keep}</TextAction>
        </div>
      ) : (
        <div className="col-span-2 col-start-2 text-ink-soft">
          {r.snoozed && !rec ? <p className="mt-1" role="status">{T.snoozed}</p> : null}
          {canLater ? <TextAction onPress={() => actions.onLater(r)} className="mr-[18px]">{T.later}</TextAction> : null}
          {open ? <TextAction onPress={() => actions.onSkip(r)} className="mr-[18px]">{mode === "past" ? T.skipPast : T.skip}</TextAction> : null}
          {canUnsure ? <TextAction onPress={() => actions.onUnsure(r)} className="mr-[18px]">{T.unsure}</TextAction> : null}
          <Pharmacist r={r} onExplain={actions.onExplain} />
        </div>
      )}
    </div>
  );
}
