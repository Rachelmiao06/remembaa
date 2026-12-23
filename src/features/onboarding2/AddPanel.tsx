"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { NoPicture } from "@/features/journal/parts";
import { useAdder } from "@/features/recognize/Adder";
import { update, updateItem, updateProfile, type State } from "@/lib/store";
import { KINDS, search, type Hit } from "./catalog";
import { COPY, TYPE } from "./content";
import { isListed, removeExtra } from "./model";
import { CHIP, CHIP_OFF, CHIP_ON, Icon, Quiet, QuietFile } from "./parts";
import { Fold } from "@/features/secondary/controls";
import { BarcodeFinder, LabelResults, LabelTextFinder, type PickedLabel } from "@/features/recognize/Finder";

const c = COPY.manual;
const SHOWN = 5;
const LINE = "border-b-(length:--hairline) border-line-soft";

/** Where a picture would be: the same empty frame as on Today and in the Journal. Never a similar bottle. */
export function EmptySlot({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className="flex shrink-0"><NoPicture className={className} /></span>;
}

/** One product from the local data. A tap asks whether it is the person's own bottle before anything is added. */
function Result({ s, hit, open, toggle, add, addKind }: {
  s: State; hit: Hit; open: boolean; toggle: () => void; add: () => void; addKind: (kind: string) => void;
}) {
  const listed = hit.from === "sample" ? s.items[hit.sample.id].included : isListed(s, hit.title);
  const facts = hit.from === "label" ? [c.count(hit.label.count), c.year(hit.label.year), hit.label.offMarket ? c.offMarket : ""].filter(Boolean).join(" · ") : null;
  /* The question is part of the row: opening it brings all of it above the footer. */
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => { if (open) row.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [open]);
  return (
    <li ref={row} className={LINE}>
      <button type="button" disabled={listed} aria-expanded={listed ? undefined : open} onClick={toggle}
        className="grid w-full grid-cols-[52px_1fr_auto] items-center gap-x-4 rounded-flat border-0 bg-transparent px-0 py-2 text-left">
        {hit.from === "sample" ? <ProductSlot id={hit.sample.id} /> : <EmptySlot />}
        <span className="min-w-0">
          <span className={`block break-words ${TYPE.name}`}>{hit.title}</span>
          <span className={`block break-words ${TYPE.meta}`}>{hit.sub}</span>
          {facts ? <span className={`block ${TYPE.meta} lining-nums`}>{facts}</span> : null}
        </span>
        {listed ? <span className={TYPE.meta}>{c.already}</span> : <Icon name={open ? "down" : "plus"} className={`size-6 ${open ? "rotate-180" : ""}`} />}
      </button>
      {open && !listed ? (
        <div className="mb-3 rounded-card bg-butter/40 px-4 pt-3 pb-1">
          <p className={TYPE.body}>{hit.from === "sample" ? c.confirmSample : c.confirmLabel}</p>
          <div className="flex flex-wrap gap-x-5">
            <Quiet underline className="font-medium text-ink!" onPress={add}>{c.yes}</Quiet>
            {hit.kind && !isListed(s, hit.kind) ? <Quiet underline className="text-ink!" onPress={() => addKind(hit.kind!)}>{c.unsure(hit.kind)}</Quiet> : null}
            <Quiet underline className="text-ink!" onPress={toggle}>{c.no}</Quiet>
          </div>
        </div>
      ) : null}
    </li>
  );
}

/**
 * Adding, for any level of knowledge: search the exact product, take a kind, write any name,
 * or (with `onPhoto`) photograph what one cannot name. Only local data; no amount is ever added.
 * `onAdded` makes it a panel that only adds: nothing already in the list can be taken out by a second tap.
 */
export function AddPanel({ s, say, onPhoto, input, onAdded }: {
  s: State; say: (line: string) => void; onPhoto?: (file: File) => void; input?: RefObject<HTMLInputElement | null>; onAdded?: (id: string) => void;
}) {
  const [text, setText] = useState("");
  /* While a Chinese keyboard is composing, the letters are not what the person means yet. */
  const [composing, setComposing] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  /* Text copied from a photo of the label. Kept here, so a search in between does not lose it. */
  const [copied, setCopied] = useState("");
  const local = useRef<HTMLInputElement>(null);
  const field = input ?? local;
  const query = composing ? "" : text.trim();
  const { kinds, products } = search(query);
  const clear = () => { setText(""); setOpenKey(null); };
  /* Something in the list may be the same bottle: then it asks before anything is added. */
  const { add: addName, question } = useAdder({
    s, say, onDone: (a) => {
      if (a.fresh) { say(c.saidAdded(a.name)); onAdded?.(a.id); }
      clear();
    },
  });
  const addHit = (hit: Hit) => {
    if (hit.from === "label") { addName(hit.title); return; }
    /* The person said it is this bottle. That settles which one it is, not how much is in it. */
    updateItem(hit.sample.id, { included: true, sure: true });
    /* Put back after it was put away one day: it starts in use. */
    if (s.profile.lifecycle[hit.sample.id]) updateProfile({ lifecycle: { ...s.profile.lifecycle, [hit.sample.id]: "active" } });
    say(c.saidAdded(s.items[hit.sample.id].name));
    onAdded?.(hit.sample.id);
    clear();
  };
  /* The person said which label is theirs. That names the product and keeps its record; it confirms no amount. */
  const pick = { onPick: (l: PickedLabel) => addName(l.itemName, l.picked), isListed: (n: string) => isListed(s, n), onNone: (n: string) => addName(n) };
  const toggleKind = (name: string) => {
    if (onAdded || !s.extras.includes(name)) { addName(name); return; }
    update((st) => removeExtra(st, name));
    say(c.saidRemoved(name));
  };
  const group = (title: string, list: Hit[]) => (list.length === 0 ? null : (
    <section className="mt-4">
      <h2 className={TYPE.meta}>{title}</h2>
      <ul>
        {list.map((h) => <Result key={h.key} s={s} hit={h} open={openKey === h.key} toggle={() => setOpenKey(openKey === h.key ? null : h.key)} add={() => addHit(h)} addKind={addName} />)}
      </ul>
    </section>
  ));
  const shown = products.slice(0, SHOWN);

  return (
    <div>
      <form role="search" onSubmit={(e) => { e.preventDefault(); field.current?.blur(); }}
        className="flex min-h-[3.25rem] items-center gap-2 rounded-pill bg-paper pr-1 pl-4 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink">
        <Icon name="search" className="size-5" />
        <input ref={field} value={text} onChange={(e) => { setText(e.target.value); setOpenKey(null); }}
          onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
          aria-label={c.search} placeholder={c.search} maxLength={80} enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false}
          className={`min-h-(--tap) w-full min-w-0 rounded-flat border-0 bg-transparent p-0 text-ink placeholder:text-ink-soft focus:outline-0! ${TYPE.body}`} />
        {text ? <button type="button" aria-label={c.clear} onClick={() => { clear(); field.current?.focus(); }} className="flex size-(--tap) shrink-0 items-center justify-center rounded-flat border-0 bg-transparent"><Icon name="close" className="size-5" /></button> : null}
      </form>

      {question}
      {query ? (
        <>
          <ul className="mt-2">
            {kinds.map((k) => {
              const on = isListed(s, k.name);
              return (
                <li key={k.name} className={LINE}>
                  <button type="button" disabled={on} aria-label={on ? `${k.name}，${c.already}` : `${c.addOf(k.name)}，${c.kindSub}`} onClick={() => addName(k.name)}
                    className="flex min-h-[3.75rem] w-full items-center justify-between gap-4 rounded-flat border-0 bg-transparent px-0 py-2 text-left">
                    <span><span className={`block ${TYPE.name}`}>{k.name}</span><span className={`block ${TYPE.meta}`}>{c.kindSub}</span></span>
                    {on ? <span className={TYPE.meta}>{c.already}</span> : <Icon name="plus" />}
                  </button>
                </li>
              );
            })}
          </ul>
          {group(c.samples, shown.filter((h) => h.from === "sample"))}
          <LabelResults query={query} {...pick} />
          {/* Always there for a name, whatever was found or while the label data is still opening: no result has to be hers. */}
          {/^[\d\s-]{7,}$/.test(query) ? null : <Quiet underline className="mt-1 max-w-full text-left break-all text-ink!" onPress={() => addName(query)}>{c.byName(query)}</Quiet>}
        </>
      ) : (
        <>
          {onPhoto ? (
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <QuietFile capture onPick={onPhoto} className="min-h-[3rem]! justify-center rounded-pill! bg-paper! px-3! text-ink!"><Icon name="camera" className="size-5" />{c.help}</QuietFile>
              <QuietFile onPick={onPhoto} className="min-h-[3rem]! justify-center rounded-pill! bg-paper! px-3! text-ink!"><Icon name="image" className="size-5" />{COPY.add.album}</QuietFile>
            </div>
          ) : null}
          <h2 className={`mt-5 [@media(max-height:620px)]:mt-3 ${TYPE.secondary}`}>{c.kinds}</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {KINDS.filter((k) => k.first).map((k) => {
              const on = isListed(s, k.name);
              return (
                <li key={k.name}>
                  <button type="button" aria-pressed={on} onClick={() => toggleKind(k.name)}
                    className={`min-h-(--tap) px-4 ${CHIP} ${on ? CHIP_ON : CHIP_OFF} ${TYPE.body}`}>{k.name}</button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 border-t-(length:--hairline) border-line-soft">
            <Fold title={c.byCode} summary={c.byCodeNote}><BarcodeFinder {...pick} /></Fold>
            <Fold title={c.byText} summary={c.byTextNote} open={copied.trim() !== ""}><LabelTextFinder text={copied} onText={setCopied} {...pick} /></Fold>
          </div>
        </>
      )}
    </div>
  );
}
