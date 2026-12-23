"use client";
import { StatusMark } from "@/components/ui/StatusMark";
import type { MomentId } from "@/lib/supplements";
import { T } from "./content";
import type { MomentChoice, UnplacedVM } from "./model";

/**
 * Typed supplements that have no time yet. They are never left out of the day silently: each one is
 * named here with the moments it can go to. The app does not pick for the person.
 */
export function Unplaced({ items, moments, onPlace }: { items: UnplacedVM[]; moments: MomentChoice[]; onPlace: (id: string, to: MomentId) => void }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={T.unplaced} className="border-t-(length:--rule) border-ink px-5 pt-3 pb-5">
      <h2 className="type-kicker">{T.unplaced}</h2>
      <p className="mt-1 text-ink-soft">{T.unplacedLead}</p>
      <ul>
        {items.map((x) => (
          <li key={x.id} className="mt-3 border-t-(length:--hairline) border-line-soft pt-3">
            <h3 className="font-display text-name font-black break-words">{x.name}</h3>
            <p className="text-ink-soft">{T.unknownPurpose} <StatusMark status="unverified" className="ml-1" /></p>
            <div role="group" aria-label={T.place(x.name)} className="mt-2 flex flex-wrap gap-2">
              {moments.map((m) => (
                <button key={m.id} type="button" onClick={() => onPlace(x.id, m.id)}
                  className="min-h-(--tap) rounded-flat border-(length:--rule) border-ink bg-surface px-3 font-ui text-body text-ink">
                  {m.label} <span className="lining-nums text-ink-soft">{m.time}</span>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
