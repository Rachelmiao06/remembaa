"use client";
// For /preview only: the two finders with a plain field around them, and what the add screen would receive.
import { useState } from "react";
import { BarcodeFinder, LabelResults, type PickedLabel } from "./Finder";
import { COPY } from "./content";

export function FinderPreview() {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<PickedLabel[]>([]);
  const pick = { onPick: (p: PickedLabel) => setPicked((l) => [...l, p]), isListed: (name: string) => picked.some((p) => p.itemName === name) };
  return (
    <div className="px-5" data-m="finder">
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label={COPY.field} placeholder={COPY.field} autoComplete="off" spellCheck={false} data-m="finder-field"
        className="min-h-[3.25rem] w-full rounded-flat border-(length:--rule) border-ink bg-surface px-3 font-body text-[1.0625rem] text-ink placeholder:text-ink-soft" />
      <LabelResults query={text} {...pick} />
      <div className="mt-6" data-m="finder-barcode"><BarcodeFinder {...pick} /></div>
      <pre data-m="finder-picked" className="mt-4 font-mono text-meta break-all whitespace-pre-wrap">{picked.map((p) => JSON.stringify(p)).join("\n")}</pre>
    </div>
  );
}
