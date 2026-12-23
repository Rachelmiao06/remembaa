"use client";
/* eslint-disable @next/next/no-img-element -- the sample or the person's own photo, shown on this device, never uploaded */
import { useEffect, useState } from "react";
import { StatusMark } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { SAMPLE_PHOTO } from "@/features/onboarding/content";
import { SUPPLEMENTS, type Supplement } from "@/lib/supplements";
import { getOwnPhoto, update, updateItem, type State } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { isManual, pending, removeExtra } from "./model";
import { Frame, Icon, Primary, Quiet, Tick } from "./parts";
import css from "./onboarding2.module.css";

const c = COPY.products;
const NAME = `min-h-(--tap) w-full min-w-0 rounded-flat border-0 border-b-(length:--hairline) border-transparent bg-transparent p-0 text-ink focus:border-ink focus:outline-0 ${TYPE.question}`;

/** The photo turns into the list once per visit, not again on the way back. */
let played = false;

function Product({ s, x, onNo }: { s: State; x: Supplement; onNo: () => void }) {
  const it = s.items[x.id];
  const open = it.included && !it.sure;
  return (
    <>
      <div className={`grid grid-cols-[52px_1fr_48px] items-center gap-x-4 py-2 ${it.included ? "" : "opacity-45"}`}>
        <ProductSlot id={x.id} />
        <div className="min-w-0">
          <input aria-label={c.rename(it.name || x.nameZh)} value={it.name} onChange={(e) => updateItem(x.id, { name: e.target.value })}
            onBlur={(e) => { if (!e.target.value.trim()) updateItem(x.id, { name: x.nameZh }); }} className={NAME} />
          <p className={`-mt-1 line-clamp-2 ${TYPE.meta}`}>{x.nameEn}</p>
        </div>
        <Tick on={it.included} label={it.name || x.nameZh} onLabel={c.inList} offLabel={c.notInList} onPress={() => updateItem(x.id, { included: !it.included })} />
      </div>
      {open ? (
        <div className={`-mx-5 mb-2 flex flex-wrap items-center justify-between gap-x-4 bg-butter px-5 ${TYPE.secondary} text-ink`}>
          <span className="py-2">{c.uncertain}</span>
          <span className="flex gap-3">
            <Quiet underline className="justify-center font-medium text-ink" onPress={() => updateItem(x.id, { sure: true })}>{c.yes}</Quiet>
            <Quiet underline className="justify-center text-ink" onPress={() => { updateItem(x.id, { included: false, verified: false }); onNo(); }}>{c.no}</Quiet>
          </span>
        </div>
      ) : null}
    </>
  );
}

function AddByName({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const [draft, setDraft] = useState("");
  if (!open) return <Quiet className="text-ink" onPress={() => setOpen(true)}><Icon name="plus" className="size-5" />{c.add}</Quiet>;
  return (
    <form className="flex items-end gap-4 py-1" onSubmit={(e) => {
      e.preventDefault();
      const name = draft.trim();
      if (!name) return;
      update((st) => (st.extras.includes(name) ? {} : { extras: [...st.extras, name] }));
      setDraft("");
    }}>
      <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={c.addLabel} placeholder={c.addPlaceholder} maxLength={24}
        className={`min-h-(--tap) w-full min-w-0 rounded-flat border-0 border-b-(length:--hairline) border-ink bg-transparent p-0 placeholder:text-ink-soft focus:outline-0 ${TYPE.body}`} />
      <button type="submit" className={`min-h-(--tap) shrink-0 rounded-flat border-0 bg-transparent p-0 font-medium underline decoration-1 underline-offset-4 ${TYPE.body}`}>{c.addSubmit}</button>
    </form>
  );
}

/**
 * Stage 2. Confirms what the bottles are. Amounts and safety are checked later, on the routine.
 * A typed list holds only what was typed; the demo list says it is one.
 */
export function Products({ s, back, next }: { s: State; back: () => void; next: () => void }) {
  const manual = isManual(s);
  const [animate, setAnimate] = useState(() => !played && !manual);
  const [hint, setHint] = useState(false);
  const [removed, setRemoved] = useState<string | null>(null);
  const [adding, setAdding] = useState(manual);
  const [own, setOwn] = useState<string | null>(null);
  useEffect(() => { played = true; }, []);
  /* The picked photo lives in memory only, so it is read after the first frame. */
  useEffect(() => { const t = setTimeout(() => setOwn(s.photo === "own" ? getOwnPhoto() : null), 0); return () => clearTimeout(t); }, [s.photo]);
  const open = pending(s);
  const total = SUPPLEMENTS.filter((x) => s.items[x.id].included).length + s.extras.length;
  /* The bottle with an open question comes first, so its question is never under the footer. */
  const samples = manual ? [] : [...SUPPLEMENTS].sort((a, b) => Number(open.includes(b)) - Number(open.includes(a)));
  return (
    <Frame stage={2} onBack={back}
      footer={<>
        <p role="status" className={`text-center ${TYPE.secondary}`}>{hint && total === 0 ? c.empty : ""}</p>
        <Primary dim={total === 0} onPress={() => (total === 0 ? setHint(true) : next())}>{total === 0 ? (manual ? c.noneManual : c.none) : c.next(total, open.length)}</Primary>
      </>}>
      <h1 className={TYPE.h1}>{c.title}</h1>
      <p className={`mt-1 ${TYPE.secondary} lining-nums`}>{manual ? c.subManual(total) : c.sub(total)}</p>
      {manual ? null : (
        <div className="mt-2 flex items-center gap-3">
          {own ? <img src={own} alt={c.photoAlt} className="size-(--tap) shrink-0 border-(length:--hairline) border-line-soft object-cover" /> : null}
          <p className={`${TYPE.secondary} text-ink`}><span className="mr-1 font-medium">〔{COPY.demo.tag}〕</span>{s.photo === "own" ? c.demoOwn : c.demoSample}</p>
        </div>
      )}
      <div className="relative mt-3" onPointerDown={() => setAnimate(false)}>
        {animate ? <img src={own ?? SAMPLE_PHOTO} alt="" className={`pointer-events-none absolute inset-x-0 top-0 z-10 aspect-[2/1] w-full object-cover ${css.photo}`} /> : null}
        <ul>
          {samples.map((x, i) => (
            <li key={x.id} className={`border-b-(length:--hairline) border-line-soft ${animate ? css.row : ""}`} style={animate ? { animationDelay: `${0.3 + i * 0.07}s` } : undefined}>
              <Product s={s} x={x} onNo={() => setRemoved(s.items[x.id].name)} />
            </li>
          ))}
          {s.extras.map((name) => (
            <li key={name} className="grid grid-cols-[52px_1fr_auto] items-center gap-x-4 border-b-(length:--hairline) border-line-soft py-2">
              <span aria-hidden="true" className="h-[72px] w-[52px] border-(length:--hairline) border-dashed border-line-soft" />
              <div className="min-w-0">
                <p className={`break-words ${TYPE.question}`}>{name}</p>
                <p className={TYPE.meta}><StatusMark status="unverified" className="mr-2" />{c.typed}</p>
              </div>
              <Quiet underline onPress={() => update((st) => removeExtra(st, name))}>{c.remove}<span className="sr-only">{name}</span></Quiet>
            </li>
          ))}
        </ul>
      </div>
      <p role="status" className={`${TYPE.secondary} ${removed ? "mt-2" : ""}`}>{removed ? c.removed(removed) : ""}</p>
      <div className="mt-1"><AddByName open={adding} setOpen={setAdding} /></div>
    </Frame>
  );
}
