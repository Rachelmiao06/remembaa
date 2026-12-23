"use client";
import { StatusMark } from "@/components/ui";
import { T } from "@/features/today/content";
import type { MomentChoice, UnplacedVM } from "@/features/today/model";
import type { MomentId } from "@/lib/supplements";
import { TYPE } from "./calm";

/** Typed supplements with no time yet, each with the moments it can go to. The app does not pick for the person. */
export function Unplaced2({ items, moments, onPlace }: { items: UnplacedVM[]; moments: MomentChoice[]; onPlace: (id: string, to: MomentId) => void }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={T.unplaced} className="mx-5 border-b-(length:--hairline) border-line-soft pt-3 pb-4">
      <h2 className={TYPE.section}>{T.unplaced}</h2>
      <p className={TYPE.secondary}>{T.unplacedLead}</p>
      <ul>
        {items.map((x) => (
          <li key={x.id} className="mt-3">
            <h3 className={`break-words ${TYPE.name}`}>{x.name}<StatusMark status="unverified" className="ml-2" /></h3>
            <div role="group" aria-label={T.place(x.name)} className="mt-2 grid grid-cols-3 gap-2">
              {moments.map((m) => (
                <button key={m.id} type="button" onClick={() => onPlace(x.id, m.id)}
                  className={`min-h-[3.25rem] rounded-flat border-(length:--hairline) border-ink bg-surface px-1 text-ink ${TYPE.body} leading-[1.25]!`}>
                  <span className="block">{m.label}</span>
                  <span className={`block ${TYPE.meta} lining-nums`}>{m.time}</span>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
