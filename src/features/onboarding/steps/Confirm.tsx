"use client";
import { useState } from "react";
import { Amount, PenCheckbox, StatusMark, TextAction } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { FOOD_LABEL, SUPPLEMENTS, type Supplement } from "@/lib/supplements";
import { addCustom, ALREADY_LISTED, update, updateItem, type State } from "@/lib/store";
import { COPY } from "../content";
import { FIELD, FilePick, Frame, Headline, Primary, Stepper } from "../parts";

const c = COPY.confirm;

function Item({ s, x }: { s: State; x: Supplement }) {
  const it = s.items[x.id];
  const [editing, setEditing] = useState(false);
  return (
    <li className="border-t-(length:--hairline) border-ink">
      {!it.sure ? (
        <div className="-mx-5 bg-butter px-5 py-3">
          <p>{c.uncertain}</p>
          <p className="flex flex-wrap gap-x-6">
            <TextAction onPress={() => updateItem(x.id, { sure: true })} className="font-medium">{c.yes}</TextAction>
            <TextAction onPress={() => updateItem(x.id, { included: false })}>不是，{c.remove}</TextAction>
          </p>
          <p>{c.uncertainOk}</p>
        </div>
      ) : null}
      <div className="grid grid-cols-[52px_1fr] gap-x-4 pt-4 pb-3">
        <ProductSlot id={x.id} />
        <div className="min-w-0">
          <input aria-label={`${x.nameEn} 的名字`} value={it.name} onChange={(e) => updateItem(x.id, { name: e.target.value })}
            className="w-full min-w-0 rounded-flat border-0 border-b-(length:--hairline) border-line-soft bg-transparent p-0 font-display text-name font-black focus:border-ink" />
          <p className="type-latin mt-1 truncate text-ink-soft">{x.nameEn}</p>
          <Amount className="mt-2" value={it.amount} unit={x.unit} how={`一天 ${x.perDay} 次，${FOOD_LABEL[it.food]}`}
            status={it.verified ? "confirmed" : "unverified"} source={it.verified ? undefined : c.source} />
          {editing ? (
            <div className="mt-3 border-t-(length:--hairline) border-line-soft pt-3">
              <Stepper label={`${it.name} 每次吃多少`} value={it.amount} unit={x.unit} onChange={(n) => updateItem(x.id, { amount: n })} />
              <label className="mt-2 flex items-center gap-2">
                <PenCheckbox state={it.verified ? "taken" : "empty"} label={c.checked} onPress={() => updateItem(x.id, { verified: !it.verified })} />
                <span>{c.checked}</span>
              </label>
            </div>
          ) : null}
          <p className="mt-1 flex flex-wrap items-center gap-x-5">
            <TextAction onPress={() => setEditing(!editing)}>{editing ? "改好了" : c.edit}</TextAction>
            {it.backPhoto ? <StatusMark status="unverified">{c.backDone}</StatusMark> : <FilePick onPick={() => updateItem(x.id, { backPhoto: true })}>{c.back}</FilePick>}
            {it.sure ? <TextAction onPress={() => updateItem(x.id, { included: false })}>{c.remove}</TextAction> : null}
          </p>
        </div>
      </div>
    </li>
  );
}

/** Add one by name. It waits for a person to check it, and is never scheduled by guesswork. */
export function AddByName({ open: startOpen = false }: { open?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<string | null>(null);
  if (!open) return <TextAction onPress={() => setOpen(true)}>{c.add}</TextAction>;
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const r = addCustom(draft);
      if (r.status === "empty") return;
      if (r.status === "exists") { setNote(ALREADY_LISTED); return; }
      setDraft(""); setNote(null); setOpen(startOpen);
    }}>
      <div className="flex items-end gap-4">
      <input autoFocus={!startOpen} value={draft} onChange={(e) => { setDraft(e.target.value); setNote(null); }} aria-label={COPY.add.name} placeholder={c.addPlaceholder} className={FIELD} />
      <button type="submit" className="min-h-(--tap) shrink-0 rounded-flat border-0 bg-transparent underline decoration-1 underline-offset-[5px]">{COPY.add.submit}</button>
      </div>
      <p aria-live="polite" className="text-ink-soft">{note}</p>
    </form>
  );
}

export function Waiting({ s }: { s: State }) {
  return (
    <>
      {s.extras.map((name, i) => (
        <li key={`${name}-${i}`} className="flex items-center justify-between gap-3 border-t-(length:--hairline) border-ink py-3">
          <div>
            <p className="font-display text-name font-black">{name}</p>
            <p className="text-ink-soft"><StatusMark status="unverified">{c.waiting}</StatusMark>　{c.waitingNote}</p>
          </div>
          <TextAction className="shrink-0" onPress={() => update((st) => ({ extras: st.extras.filter((_, j) => j !== i) }))}>{c.remove}</TextAction>
        </li>
      ))}
    </>
  );
}

/** Step 3. What was recognised, with everything uncertain marked and nothing blocking. */
export function Confirm({ s, progress, back, next }: { s: State; progress: number; back: () => void; next: () => void }) {
  const [hint, setHint] = useState(false);
  const shown = SUPPLEMENTS.filter((x) => s.items[x.id].included);
  const removed = SUPPLEMENTS.filter((x) => !s.items[x.id].included);
  const total = shown.length + s.extras.length;
  return (
    <Frame progress={progress} onBack={back}
      footer={<>
        <p role="status" className="text-center text-ink-soft">{hint && total === 0 ? c.empty : ""}</p>
        <Primary onPress={() => (total === 0 ? setHint(true) : next())}>{c.next}</Primary>
      </>}>
      <Headline sub={c.sub}>确认一下，<br />是这 <span className="lining-nums">{shown.length}</span> 样吗？</Headline>
      <ul className="border-b-(length:--hairline) border-ink">
        {shown.map((x) => <Item key={x.id} s={s} x={x} />)}
        <Waiting s={s} />
      </ul>
      <p className="mt-4 text-ink-soft">{c.backWhy}</p>
      <div className="mt-3"><AddByName /></div>
      {removed.length > 0 ? (
        <p className="mt-2 flex flex-wrap items-center gap-x-5 text-ink-soft">
          <span>拿掉的：</span>
          {removed.map((x) => <TextAction key={x.id} onPress={() => updateItem(x.id, { included: true })}>放回{s.items[x.id].name}</TextAction>)}
        </p>
      ) : null}
    </Frame>
  );
}
