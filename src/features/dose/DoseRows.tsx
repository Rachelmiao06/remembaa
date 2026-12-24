"use client";
// Step 2 of setup: how many each time, one short row for each supplement. What the label settles is one tap; everything else opens the sheet.
// None of it has to be done to go on.
import { useState } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { CalmSheet } from "@/features/today2/calm";
import { TextButton, TYPE } from "@/features/secondary/controls";
import { useLabelIndex } from "@/features/recognize/load";
import { countsOf, findFor } from "@/lib/label-directions";
import type { State } from "@/lib/store";
import { D } from "./content";
import { DoseCheck, ShootBack } from "./DoseCheck";
import { useDirections } from "./load";
import { confirmLabel } from "./save";
import { headline, lineNow, needsIndex, notesOf, productOf } from "./view";

const PILL = `inline-flex min-h-(--tap) items-center justify-center rounded-pill border-(length:--rule) border-ink bg-surface px-4 py-0 text-ink ${TYPE.secondary} text-ink! font-medium!`;

export function DoseRows({ s, ids, momentOf }: { s: State; ids: string[]; momentOf: (id: string) => string | null }) {
  const { x, failed, retry } = useDirections(true);
  const found = new Map(ids.map((id) => [id, x ? findFor(x, id, s.items[id]) : null]));
  const [index] = useLabelIndex(ids.some((id) => needsIndex(s, id, found.get(id)!)));
  const [open, setOpen] = useState<{ id: string; photo?: File; start?: "form" } | null>(null);
  const some = [...found.values()].some((f) => f && f.is !== "none");
  return (
    <section>
      <h2 className={TYPE.section}>{D.head}</h2>
      <p role="status" className={`mt-0.5 ${TYPE.secondary}`}>{x ? (some ? D.lead : D.leadNone) : failed ? D.unloaded : D.looking}</p>
      {failed && !x ? <TextButton onPress={retry}>{D.retry}</TextButton> : null}
      <ul>
        {ids.map((id) => {
          const f = found.get(id)!;
          const now = lineNow(s, id);
          const name = s.items[id].name;
          const advice = f?.is === "found" ? f.advice : null;
          const counts = advice ? countsOf(advice) : [];
          const sheet = (more: { photo?: File; start?: "form" } = {}) => () => setOpen({ id, ...more });
          const says = <span className="sr-only">，{name}</span>;
          return (
            <li key={id} data-dose-row={id} className="grid grid-cols-[2.75rem_1fr] gap-x-3 border-b-(length:--hairline) border-line-soft py-3">
              <ProductSlot id={id} className="h-[3.5rem]! w-[2.75rem]!" />
              <div className="min-w-0">
                <p className={`break-words ${TYPE.name}`}>{name}</p>
                {now ? (
                  <p className={`flex flex-wrap items-center justify-between gap-x-3 ${TYPE.body} lining-nums`}><span><span aria-hidden="true">✓ </span>{now}</span><TextButton onPress={sheet()}>{D.change}{says}</TextButton></p>
                ) : advice ? (
                  <>
                    <p className={`break-words ${TYPE.meta}`}>{productOf(s, id, f, index.index)}</p>
                    <p className={`mt-0.5 ${TYPE.body} font-medium! lining-nums`} data-dose>{headline(advice, counts.length === 1)}</p>
                    {notesOf(s, id, advice, counts.length === 1, momentOf(id)).map((t) => <p key={t} className={`${TYPE.meta} lining-nums`}>{t}</p>)}
                    <p className="mt-2 flex flex-wrap items-center gap-x-5">
                      {counts.length === 1 ? <button type="button" onClick={() => confirmLabel(id, advice, counts[0])} className={PILL}>{D.same}{says}</button>
                        : <button type="button" onClick={sheet()} className={PILL}>{D.pickCount}{says}</button>}
                      <TextButton onPress={sheet(counts.length === 1 ? { start: "form" } : {})}>{D.edit}{says}</TextButton>
                    </p>
                  </>
                ) : f?.is === "bottle" ? (
                  <p className="mt-1"><button type="button" onClick={sheet()} className={PILL}>{f.guess ? D.which : D.pick}{says}</button></p>
                ) : x ? (
                  <>
                    <p className={TYPE.meta}>{D.noneRow}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-5">
                      <ShootBack onPick={(photo) => sheet({ photo })()} className={PILL}>{D.shoot}{says}</ShootBack>
                      <TextButton onPress={sheet({ start: "form" })}>{D.byHand}{says}</TextButton>
                    </p>
                  </>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <CalmSheet open={open !== null} onClose={() => setOpen(null)} title={open ? s.items[open.id]?.name ?? "" : ""} closeLabel={D.later}>
        {open ? <DoseCheck key={open.id} id={open.id} state={s} at={momentOf(open.id)} photo={open.photo} start={open.start} later={false} onDone={() => setOpen(null)} /> : null}
      </CalmSheet>
    </section>
  );
}
