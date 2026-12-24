"use client";
import { useRef, useState } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { labelOf } from "@/lib/label";
import { titleOf } from "@/lib/product-search";
import { customIds, isKnown } from "@/lib/day";
import { byId } from "@/lib/supplements";
import { renameItem, update, updateItem, type State } from "@/lib/store";
import { isKind } from "./catalog";
import { COPY, TYPE } from "./content";
import { isListed, removeExtra } from "./model";
import { Icon, Quiet } from "./parts";
import { Packages } from "./Seen";

const c = COPY.manual;
const p = COPY.photo;
const BTN = "flex size-(--tap) shrink-0 items-center justify-center rounded-flat border-0 bg-transparent";
const FIELD = `min-h-(--tap) w-full min-w-0 rounded-flat border-0 border-b-(length:--rule) border-ink bg-transparent p-0 text-ink placeholder:text-ink-soft focus:outline-0! ${TYPE.name}`;

/** A name that is still wanted: the one filled field of the list. */
const WAITING = `min-h-(--tap) w-full min-w-0 rounded-pill border-0 bg-butter/40 px-4 py-0 text-ink placeholder:text-ink-soft ${TYPE.body}`;

/** What is known about an item, in small print. Never an amount. */
function about(s: State, id: string): string[] {
  const { name, seen } = s.items[id];
  if (isKnown(id)) return [byId(id).nameEn];
  /* Only the label that was chosen. A name that happens to fit one is still just a name. */
  const label = labelOf(s.items[id]);
  /* From a photo: the maker, and nothing more. The rest is behind the pen. */
  if (seen) return [[seen.brand && !name.toLowerCase().includes(seen.brand.toLowerCase()) ? seen.brand : null, label ? p.packed : null].filter(Boolean).join(" · ")].filter(Boolean);
  if (label) return [titleOf(label.facts), c.labelRow];
  return [isKind(name) ? c.kindRow : c.typedRow];
}

/** One thing in the list. Behind its pen: another name, the package it is, or taking it off again. A bottle without a name shows its field at once. */
export function AddedRow({ s, id, say }: { s: State; id: string; say: (line: string) => void }) {
  const { name, seen, sure } = s.items[id];
  const unnamed = seen?.unnamed === true;
  const [draft, setDraft] = useState<string | null>(unnamed ? "" : null);
  const [packs, setPacks] = useState(false);
  /* The field of a bottle without a name is there from the start; its pen opens the rest. */
  const [more, setMore] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const close = () => { setDraft(null); setPacks(false); setMore(false); };
  const save = () => {
    const to = draft?.trim() ?? "";
    if (!to || to === name) return true;
    if (isListed(s, to)) { say(c.saidListed); return false; }
    renameItem(id, to);
    say(c.saidRenamed(to));
    return true;
  };
  const remove = () => {
    if (isKnown(id)) updateItem(id, { included: false, verified: false, sure: !byId(id).uncertain });
    else update((st) => removeExtra(st, name));
    say(c.saidRemoved(name));
  };
  const several = !isKnown(id) && !labelOf(s.items[id]) && seen ? seen.ids.length : 0;
  const editing = draft !== null;
  const rest = editing && (!unnamed || more);
  const pen = () => { if (unnamed) { setMore(!more); field.current?.focus(); } else if (editing) close(); else setDraft(name); };
  /* The field keeps the keyboard until the tap has landed: leaving it would close the row under the finger. */
  const stay = (e: { preventDefault: () => void }) => e.preventDefault();
  return (
    <li id={`row-${id}`} className="scroll-mt-4 py-2.5">
      <div className="grid grid-cols-[52px_1fr_auto] items-center gap-x-4">
        <ProductSlot id={id} />
        <div className="min-w-0">
          {!editing ? <p className={`break-words ${TYPE.name}`}>{name}</p> : (
            <form onSubmit={(e) => { e.preventDefault(); if (save() && draft.trim()) close(); }}>
              {/* A bottle without a name waits; it does not take the keyboard by itself. */}
              <input ref={field} autoFocus={!unnamed} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => { if (save() && draft.trim() && several === 0) close(); }} aria-label={unnamed ? p.name : c.renameField} placeholder={unnamed ? p.nameHint : ""} maxLength={40} enterKeyHint="done"
                onKeyDown={(e) => { if (e.key === "Escape" && !unnamed) close(); }} className={unnamed ? WAITING : FIELD} />
            </form>
          )}
          {(unnamed && seen?.words ? [p.words(seen.words)] : about(s, id)).map((line) => <p key={line} className={`break-words ${TYPE.meta}`}>{line}</p>)}
        </div>
        <button type="button" aria-label={c.rename(name)} aria-expanded={rest} onMouseDown={stay} onClick={pen} className={`-mr-2.5 ${BTN}`}><Icon name="pen" className="size-5" /></button>
      </div>
      {rest ? (
        <div className="ml-[68px]" onMouseDown={stay}>
          {several > 0 && !packs ? <Quiet underline onPress={() => setPacks(true)}>{p.packs(several)}</Quiet> : null}
          <button type="button" aria-label={c.remove(name)} onClick={remove} className={`flex min-h-(--tap) items-center gap-1.5 rounded-flat border-0 bg-transparent p-0 ${TYPE.secondary}`}><Icon name="minus" className="size-5" />{c.removeShort}</button>
        </div>
      ) : null}
      {rest && packs ? <Packages s={s} id={id} done={close} /> : null}
      {sure ? null : (
        <div className={`mt-2 flex flex-wrap items-center justify-between gap-x-4 rounded-card bg-butter/40 px-4 ${TYPE.secondary} text-ink!`}>
          <span className="py-2">{COPY.products.uncertain}</span>
          <span className="flex gap-3">
            <Quiet underline className="justify-center font-medium text-ink!" onPress={() => updateItem(id, { sure: true })}>{COPY.products.yes}</Quiet>
            <Quiet underline className="justify-center text-ink!" onPress={remove}>{COPY.products.no}</Quiet>
          </span>
        </div>
      )}
    </li>
  );
}

/** Typed items under stable ids, in the order they were added. */
export const typedRows = (s: State, say: (line: string) => void) => customIds(s).map((id) => <AddedRow key={id} s={s} id={id} say={say} />);
