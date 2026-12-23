"use client";
import type { ReactNode } from "react";
import { Amount } from "@/components/ui/Amount";
import { NowBand } from "@/components/ui/NowBand";
import { PenCheckbox } from "@/components/ui/PenCheckbox";
import { TextAction } from "@/components/ui/TextAction";
import { ProductSlot } from "@/components/ProductSlot";
import { KICKER, KICKER_SNOOZED, MARK_WORD, T } from "./content";
import { clock, type RowVM } from "./model";
import { StatusMark } from "@/components/ui/StatusMark";
import { NOT_RESEARCHED_SHORT } from "@/lib/schedule";
import { byId } from "@/lib/supplements";

export type RowActions = {
  onCheck: (r: RowVM) => void;
  onSkip: (r: RowVM) => void;
  onUnsure: (r: RowVM) => void;
  onLater: (r: RowVM) => void;
  /** Opens the item's sheet: the explanation, and the quieter ways to record it. */
  onExplain: (r: RowVM) => void;
  onPhoto: (id: string) => void;
  onUndo: (r: RowVM) => void;
  onToTaken: (r: RowVM) => void;
  onKeep: () => void;
};

/* For a typed supplement there is no number: the person's own words, or "照瓶身", stand where the unit would. */
const amountOf = (r: RowVM) => (r.known ? {
  value: r.amount,
  unit: r.unit,
  how: r.how,
  status: r.amountStatus,
  source: r.amountStatus === "unverified" ? T.sourceUnverified : undefined,
} : { value: null, unit: r.amountText, status: "unverified" as const });

/** Where a picture would be, for a supplement that has none. An empty dashed frame, never a stand-in bottle. */
export function NoPicture({ size }: { size: "row" | "feature" }) {
  return <span role="img" aria-label={T.noPicture} className={`block shrink-0 border-(length:--hairline) border-dashed border-ink-soft ${size === "row" ? "h-[72px] w-[52px]" : "h-[132px] w-[88px]"}`} />;
}

function Photo({ r, size, onPhoto }: { r: RowVM; size: "row" | "feature"; onPhoto: (id: string) => void }) {
  if (!r.known) return <span className={`flex items-center justify-center ${size === "row" ? "h-[80px] w-[56px]" : "h-[150px] w-[96px]"}`}><NoPicture size={size} /></span>;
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

function Pharmacist({ r, onExplain }: { r: RowVM; onExplain: (r: RowVM) => void }) {
  if (!r.known) return <TextAction onPress={() => onExplain(r)} className="mr-[18px]">{T.unknownAsk}</TextAction>;
  const bare = byId(r.id).questions.length === 0;
  if (r.questions === 0 && !bare) return null;
  return <TextAction onPress={() => onExplain(r)} className="mr-[18px]">{r.questions === 0 ? NOT_RESEARCHED_SHORT : T.askPharmacist(r.questions)}</TextAction>;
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
          <button type="button" onClick={() => actions.onExplain(r)} className="rounded-flat border-0 bg-transparent p-0 text-left">
            {r.glance}{r.known ? <> <span className="whitespace-nowrap underline decoration-1 underline-offset-[5px]">{T.why}</span></> : null}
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

/**
 * One supplement on the timeline: picture, what it is, what the label says, its own checkbox.
 * The checkbox is the one visible action. Not this time, unsure, later and the pharmacist's
 * questions are in the sheet that a tap on the row opens.
 */
export function Row({ r, mode, confirming, actions }: { r: RowVM; mode: "today" | "past" | "future"; confirming: boolean; actions: RowActions }) {
  const rec = r.record;
  const done = rec?.mark === "taken";
  const kicker = rec ? null : r.snoozedUntil ? KICKER_SNOOZED : KICKER[r.status] ?? null;
  let under: ReactNode = null;
  if (rec) {
    under = rec.mark === "taken" && !rec.edited
      ? <time className="type-latin -mt-0.5 block text-center leading-[1.1]">{clock(rec.at)}</time>
      : <span className="-mt-0.5 block text-center text-meta leading-[1.2] text-ink-soft">{rec.mark === "taken" ? T.edited : MARK_WORD[rec.mark]}</span>;
  }
  return (
    <div className="relative grid grid-cols-[56px_1fr_48px] items-start gap-x-[14px] pt-[14px] pr-3 pb-[22px] pl-4">
      <Photo r={r} size="row" onPhoto={actions.onPhoto} />
      <div className="min-w-0 cursor-pointer" onClick={() => actions.onExplain(r)}>
        {kicker ? <span className="type-kicker block">{kicker}</span> : null}
        <h3 className="font-display text-name font-black">
          <button type="button" aria-haspopup="dialog" className="rounded-flat border-0 bg-transparent p-0 text-left">{r.name}</button>
        </h3>
        <p className={`mt-[3px] leading-[1.45] ${done ? "text-ink-soft" : ""}`}>{r.glance}</p>
        {r.known
          ? <Amount {...amountOf(r)} className="mt-2" />
          : <p className="mt-2 text-ink-soft">{r.amountText} <StatusMark status="unverified" className="ml-1" /></p>}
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
      ) : (r.snoozedUntil || r.silentTonight) && !rec ? (
        <div className="col-span-2 col-start-2 mt-1 text-ink-soft">
          <p role="status">{r.snoozedUntil ? T.snoozed(r.snoozedUntil) : T.snoozedTonight}</p>
          <TextAction onPress={() => actions.onUnsure(r)} className="mr-[18px]">{T.unsure}</TextAction>
          <TextAction onPress={() => actions.onSkip(r)}>{T.skip}</TextAction>
        </div>
      ) : null}
    </div>
  );
}
