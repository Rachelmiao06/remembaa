"use client";
import { StatusMark } from "@/components/ui";
import { TextButton } from "@/features/secondary/controls";
import { T } from "@/features/today/content";
import type { MomentChoice, UnplacedVM } from "@/features/today/model";
import type { MomentId } from "@/lib/supplements";
import { NameMarks, NameText, type DetailAt } from "@/features/detail/marks";
import type { Marks } from "@/lib/marks";
import { C } from "./content";
import { TYPE } from "./calm";

/** Typed supplements with no time yet, each with the moments it can go to. The app does not pick for the person. */
export function Unplaced2({ items, moments, marks, verified, reason, onOpen, onPlace, onEnough }: { items: UnplacedVM[]; moments: MomentChoice[]; marks: (id: string) => Marks; verified: (id: string) => boolean; /** What is known about its time. */ reason: (id: string) => string | null; onOpen: (id: string, at: DetailAt) => void; onPlace: (id: string, to: MomentId) => void; /** Leave it at the times it has. */ onEnough: (id: string, n: number) => void }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={T.unplaced} className="mx-5 pt-4 pb-4">
      <h2 className={TYPE.heading}>{T.unplaced}</h2>
      <p className={TYPE.secondary}>{T.unplacedLead}</p>
      <ul>
        {items.map((x) => (
          <li key={x.id} className="mt-3">
            <h3 className={`flex flex-wrap items-center gap-2 ${TYPE.item}`}>
              <button type="button" aria-haspopup="dialog" aria-label={C.open(x.name)} onClick={() => onOpen(x.id, null)} className="min-h-(--tap) min-w-0 rounded-flat border-0 bg-transparent p-0 text-left break-words text-ink"><NameText>{x.name}</NameText></button>
              <NameMarks name={x.name} marks={marks(x.id)} onOpen={(at) => onOpen(x.id, at)} />
              {verified(x.id) ? null : <StatusMark status="unverified" className="shrink-0" />}
            </h3>
            {x.perDay > 1 ? <p className={`${TYPE.meta} lining-nums`}>{T.more(x.perDay, x.perDay - x.placed.length)}</p> : null}
            {reason(x.id) ? <p className={TYPE.meta}>{reason(x.id)}</p> : null}
            <div role="group" aria-label={T.place(x.name)} className="mt-2 grid grid-cols-4 gap-2">
              {moments.map((m) => (
                <button key={m.id} type="button" disabled={x.placed.includes(m.id)} aria-pressed={x.placed.length ? x.placed.includes(m.id) : undefined} onClick={() => onPlace(x.id, m.id)}
                  className={`min-h-[3.25rem] rounded-flat border-(length:--hairline) border-ink px-1 text-ink ${x.placed.includes(m.id) ? "bg-butter" : "bg-surface"} ${TYPE.body} leading-[1.25]!`}>
                  <span className="block">{m.label}</span>
                  <span className={`block ${TYPE.meta} lining-nums`}>{m.time}</span>
                </button>
              ))}
            </div>
            {x.placed.length ? <TextButton onPress={() => onEnough(x.id, x.placed.length)}>{T.enough(x.placed.length)}<span className="sr-only">：{x.name}</span></TextButton> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
