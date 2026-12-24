"use client";
import { TextAction } from "@/components/ui";
import { MARK_WORD, T } from "@/features/today/content";
import type { SheetRecord } from "@/features/today/ItemSheet";
import { clock, type RowVM } from "@/features/today/model";
import { TYPE } from "./calm";

/** What can be done about this one occurrence from its sheet: which choices there are is decided in options.ts. */
export function ThisTime({ row, record, bare }: { row: RowVM | null; record: SheetRecord | null; /** What was recorded stands just above it already. */ bare?: boolean }) {
  if (!row || !record) return null;
  const rec = row.record;
  /* One filled in later has no time of its own to show. */
  const said = rec ? `：${rec.mark === "taken" && !rec.edited ? `${clock(rec.at)} ` : ""}${MARK_WORD[rec.mark]}` : "";
  const choices: [string, (() => void) | undefined][] = [
    [T.undo, record.onUndo], [T.toTaken, record.onToTaken],
    [record.skipLabel, record.onSkip], [T.unsure, record.onUnsure], [T.later, record.onLater],
  ];
  return (
    <section aria-label={T.thisTime} className={bare ? "" : "mt-3 border-t-(length:--hairline) border-line-soft pt-3 pb-1"}>
      {bare ? null : <h3 className={`${TYPE.secondary} lining-nums`}>{T.thisTime}{said}</h3>}
      {choices.map(([label, run]) => (run ? <TextAction key={label} onPress={run} className="mr-5">{label}</TextAction> : null))}
    </section>
  );
}
