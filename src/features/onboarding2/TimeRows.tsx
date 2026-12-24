"use client";
import { answers, timeRows } from "@/lib/day";
import type { State } from "@/lib/store";
import type { MomentId } from "@/lib/supplements";
import { COPY, TYPE } from "./content";
import { momentMeta, MOMENTS } from "./model";
import { Segments } from "./parts";

const c = COPY.routine;

/** When one supplement is taken: one tap. More than once a day it has a line for each time. `from` is set when a time that was there moves. */
export function TimeRows({ s, id, onPick, onClear }: { s: State; id: string; onPick: (to: MomentId, from?: MomentId) => void; onClear?: () => void }) {
  const rows = timeRows(s.items[id]), a = answers(s), { name } = s.items[id];
  return (
    <>
      {rows.length > 1 ? <p className={TYPE.meta}>{c.times(rows.length)}</p> : null}
      {rows.map((at, i) => (
        <div key={i} className="mt-1.5">
          {rows.length > 1 ? <p className={`mb-1 ${TYPE.meta}`}>{c.nth(i + 1)}</p> : null}
          <Segments<MomentId> label={rows.length > 1 ? `${c.pick(name)}，${c.nth(i + 1)}` : c.pick(name)} value={at}
            options={MOMENTS.filter((m) => m === at || !rows.includes(m)).map((m) => ({ value: m, label: momentMeta(a, m).short }))}
            onPick={(to) => { if (to !== at) onPick(to, at ?? undefined); }} onClear={rows.length === 1 ? onClear : undefined} />
        </div>
      ))}
    </>
  );
}
