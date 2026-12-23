"use client";
import { useEffect, useRef } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { StatusMark } from "@/components/ui/StatusMark";
import { TextAction } from "@/components/ui/TextAction";
import { ProductSlot } from "@/components/ProductSlot";
import type { State } from "@/lib/store";
import { answers, isKnown } from "@/lib/day";
import { historyOf } from "@/lib/intake";
import { KIND_LABEL, LITERACY_STATUS_LABEL, sheetFor } from "@/lib/literacy";
import { applicableQuestions } from "@/lib/schedule";
import { byId, SOURCE_NOT_READ } from "@/lib/supplements";
import { MARK_WORD, T } from "./content";
import { clock, type RowVM } from "./model";

function SourceName({ name, url }: { name: string; url: string }) {
  return url.startsWith("https://")
    ? <a href={url} target="_blank" rel="noreferrer" className="underline decoration-1 underline-offset-[4px]">{name}</a>
    : <span>{name}</span>;
}

/** What can be done about this one occurrence besides ticking it. Each is left out when it does not apply. */
export type SheetRecord = { skipLabel: string; onSkip?: () => void; onUnsure?: () => void; onLater?: () => void;
  /** Only for one that is already recorded. */
  onUndo?: () => void; onToTaken?: () => void };

/**
 * The item's sheet. First the quieter ways to record this occurrence, then the pharmacist questions
 * in full (they are never folded into the explanation), then the 30-second explanation.
 */
export function ExplainSheet({ row, state, record, onClose }: { row: RowVM | null; state: State; record: SheetRecord | null; onClose: () => void }) {
  const id = row?.id ?? null;
  const known = id !== null && isKnown(id);
  const sheet = known ? sheetFor(id) : null;
  const check = known ? applicableQuestions([byId(id)], answers(state)) : null;
  return (
    <Sheet open={id !== null} onClose={onClose} title={id ? state.items[id]?.name ?? "" : ""}>
      {record && (record.onSkip || record.onUnsure || record.onLater) ? (
        <section className="border-t-(length:--rule) border-ink pt-2 pb-2">
          <span className="type-kicker mr-[18px]">{T.thisTime}</span>
          {record.onSkip ? <TextAction onPress={record.onSkip} className="mr-[18px]">{record.skipLabel}</TextAction> : null}
          {record.onUnsure ? <TextAction onPress={record.onUnsure} className="mr-[18px]">{T.unsure}</TextAction> : null}
          {record.onLater ? <TextAction onPress={record.onLater}>{T.later}</TextAction> : null}
        </section>
      ) : null}
      {check ? (
        <section className="border-t-(length:--rule) border-ink pt-3 pb-4">
          <h3 className="font-display text-lede font-black">{T.pharmacistHead}</h3>
          <p className="mt-1 text-ink-soft">{check.note}</p>
          <ul>
            {check.questions.map((q) => (
              <li key={q.id} className="mt-3 border-t-(length:--hairline) border-line-soft pt-3">
                <p>{q.text}</p>
                <p className="mt-1 text-meta text-ink-soft">
                  {T.source}：<SourceName name={q.source} url={q.url} />
                  {!q.sourceRead ? <>　{SOURCE_NOT_READ}</> : q.status !== "confirmed" ? <>　{T.uncheckedSource}</> : null}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {id && !known ? (
        <>
          <section className="border-t-(length:--rule) border-ink pt-3 pb-4">
            <h3 className="font-display text-lede font-black">{T.pharmacistHead}</h3>
            <p className="mt-1">{T.unknownAsk}。</p>
          </section>
          <section className="border-t-(length:--rule) border-ink pt-3 pb-3">
            <h3 className="font-display text-lede font-black">{T.unknownPurpose}</h3>
            <p className="mt-1">{T.unknownSheet}</p>
            <p className="mt-2 text-ink-soft">{T.unknownAmount}：{row?.amountText} <StatusMark status="unverified" className="ml-1" /></p>
          </section>
          <TextAction href={`/old/journal?s=${encodeURIComponent(id)}`} className="mt-1">{T.unknownManage}</TextAction>
        </>
      ) : null}
      {known ? <span className="type-kicker block border-t-(length:--rule) border-ink pt-3">{T.sheetLead}</span> : null}
      {sheet?.items.map((item) => (
        <section key={item.id} className="mt-3 border-b-(length:--hairline) border-line-soft pb-3">
          <h3 className="font-display text-lede font-black">{item.question}</h3>
          <p className="mt-1">{item.text}</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3 text-meta text-ink-soft">
            <span>{KIND_LABEL[item.kind]}</span>
            <span>{T.source}：<SourceName name={item.source.name} url={item.source.url} /></span>
            <StatusMark status={item.status === "source-read" ? "confirmed" : "unverified"}>{LITERACY_STATUS_LABEL[item.status]}</StatusMark>
          </p>
        </section>
      ))}
      {known ? <TextAction href={`/old/journal?s=${encodeURIComponent(id)}`} className="mt-1">{T.readAll}</TextAction> : null}
    </Sheet>
  );
}

function when(date: string, at: string, edited?: boolean) {
  const [, m, d] = date.split("-").map(Number);
  return `${m}月${d}日${edited ? "" : ` ${clock(at)}`}`;
}

/** For "not sure whether I took it": shows the last record and promises not to invent one. Never suggests taking it again. */
export function UnsureSheet({ id, state, onMark, onTaken, onClose }: { id: string | null; state: State; onMark: () => void; onTaken: () => void; onClose: () => void }) {
  const last = id ? historyOf(state.intake, id)[0] : undefined;
  return (
    <Sheet open={id !== null} onClose={onClose} title={T.unsureTitle} closeLabel={T.unsureCancel}>
      {id ? (
        <>
          <p className="font-display text-lede font-black">{state.items[id]?.name}</p>
          <p className="mt-2">
            {last ? <>{T.unsureLast}{when(last.date, last.record.at, last.record.edited)}，{MARK_WORD[last.record.mark]}。</> : T.unsureNone}
          </p>
          <p className="mt-2">{T.unsureBody}</p>
          <p className="mt-2 text-ink-soft">{T.unsureAsk}</p>
          <p className="mt-2 border-t-(length:--hairline) border-ink pt-1">
            <TextAction onPress={onMark} className="mr-[18px] font-medium">{T.unsureMark}</TextAction>
            <TextAction onPress={onTaken}>{T.unsureTaken}</TextAction>
          </p>
        </>
      ) : null}
    </Sheet>
  );
}

/** The bottle, large. Escape or a tap anywhere closes it; focus returns to the picture that opened it. */
export function PhotoOverlay({ id, name, onClose }: { id: string | null; name: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (id && !dialog.open) dialog.showModal();
    else if (!id && dialog.open) dialog.close();
  }, [id]);
  return (
    <dialog
      ref={ref}
      aria-label={name}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClose={() => { if (id) onClose(); }}
      onClick={onClose}
      className="fixed inset-0 m-auto h-dvh max-h-none w-full max-w-[430px] cursor-zoom-out rounded-flat border-0 bg-surface p-0 font-ui text-body text-ink backdrop:bg-ink/40"
    >
      {id ? (
        <div className="flex h-full flex-col items-center justify-center gap-5 px-5">
          <ProductSlot id={id} size="hero" alt={name} />
          <p className="font-display text-head font-black">{name}</p>
          <button type="button" autoFocus onClick={onClose} className="min-h-(--tap) rounded-flat border-0 bg-transparent p-0 text-ink-soft underline decoration-1 underline-offset-[5px]">
            {T.photoClose}
          </button>
        </div>
      ) : null}
    </dialog>
  );
}
