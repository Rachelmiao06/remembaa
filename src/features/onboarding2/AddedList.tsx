"use client";
import { useState } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { labelOf } from "@/lib/label";
import { titleOf } from "@/lib/product-search";
import { customIds, isKnown } from "@/lib/day";
import { byId } from "@/lib/supplements";
import { renameItem, update, updateItem, type State } from "@/lib/store";
import { EmptySlot } from "./AddPanel";
import { isKind } from "./catalog";
import { COPY, TYPE } from "./content";
import { isListed, removeExtra } from "./model";
import { Icon } from "./parts";

const c = COPY.manual;
const BTN = "flex size-(--tap) shrink-0 items-center justify-center rounded-flat border-0 bg-transparent";

/** What is known about an item. Never an amount. */
function about(s: State, id: string, name: string): string[] {
  if (isKnown(id)) return [byId(id).nameEn];
  /* Only the label that was chosen. A name that happens to fit one is still just a name. */
  const label = labelOf(s.items[id]);
  if (label) return [titleOf(label.facts), c.labelRow];
  return [isKind(name) ? c.kindRow : c.typedRow];
}

/** One thing the person added: rename it, or take it off again. */
export function AddedRow({ s, id, say }: { s: State; id: string; say: (line: string) => void }) {
  const name = s.items[id].name;
  const [draft, setDraft] = useState<string | null>(null);
  const save = () => {
    const to = draft?.trim() ?? "";
    setDraft(null);
    if (!to || to === name) return;
    if (isListed(s, to)) { say(c.saidListed); return; }
    renameItem(id, to);
    say(c.saidRenamed(to));
  };
  const remove = () => {
    if (isKnown(id)) updateItem(id, { included: false, verified: false, sure: !byId(id).uncertain });
    else update((st) => removeExtra(st, name));
    say(c.saidRemoved(name));
  };
  return (
    <li className="grid grid-cols-[52px_1fr_auto] items-center gap-x-4 border-b-(length:--hairline) border-line-soft py-2">
      {isKnown(id) ? <ProductSlot id={id} /> : <EmptySlot />}
      <div className="min-w-0">
        {draft === null ? <p className={`break-words ${TYPE.name}`}>{name}</p> : (
          <form onSubmit={(e) => { e.preventDefault(); save(); }}>
            <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={save} aria-label={c.renameField} maxLength={40} enterKeyHint="done"
              onKeyDown={(e) => { if (e.key === "Escape") setDraft(null); }}
              className={`min-h-(--tap) w-full min-w-0 rounded-flat border-0 border-b-(length:--rule) border-ink bg-transparent p-0 text-ink focus:outline-0! ${TYPE.name}`} />
          </form>
        )}
        {about(s, id, name).map((line) => <p key={line} className={`break-words ${TYPE.meta}`}>{line}</p>)}
      </div>
      <div className="-mr-2.5 flex">
        <button type="button" aria-label={c.rename(name)} onClick={() => setDraft(name)} className={BTN}><Icon name="pen" className="size-5" /></button>
        <button type="button" aria-label={c.remove(name)} onClick={remove} className={BTN}><Icon name="minus" className="size-6" /></button>
      </div>
    </li>
  );
}

/** Typed items under stable ids, in the order they were added. */
export const typedRows = (s: State, say: (line: string) => void) => customIds(s).map((id) => <AddedRow key={id} s={s} id={id} say={say} />);
