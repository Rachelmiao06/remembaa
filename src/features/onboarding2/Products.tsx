"use client";
/* eslint-disable @next/next/no-img-element -- the sample or the person's own photo, shown once, never uploaded */
import { useEffect, useState } from "react";
import { PenCheckbox, StatusMark } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { SAMPLE_PHOTO } from "@/features/onboarding/content";
import { SUPPLEMENTS, type Supplement } from "@/lib/supplements";
import { getOwnPhoto, update, updateItem, type State } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { Frame, Icon, Primary, Quiet } from "./parts";
import css from "./onboarding2.module.css";

const c = COPY.products;
const NAME = `min-h-(--tap) w-full min-w-0 rounded-flat border-0 border-b-(length:--hairline) border-transparent bg-transparent p-0 text-ink focus:border-ink focus:outline-0 ${TYPE.question}`;

/** The photo turns into the list once per visit, not again on the way back. */
let played = false;

function Product({ s, x }: { s: State; x: Supplement }) {
  const it = s.items[x.id];
  return (
    <>
      <div className={`grid grid-cols-[52px_1fr_48px] items-center gap-x-4 py-2 ${it.included ? "" : "opacity-45"}`}>
        <ProductSlot id={x.id} />
        <div className="min-w-0">
          <input aria-label={c.rename(it.name)} value={it.name} onChange={(e) => updateItem(x.id, { name: e.target.value })} className={NAME} />
          <p className={`-mt-2 truncate ${TYPE.meta}`}>{x.nameEn}</p>
        </div>
        <PenCheckbox state={it.included ? "taken" : "empty"} label={it.name} onPress={() => updateItem(x.id, { included: !it.included })} />
      </div>
      {it.included && !it.sure ? (
        <div className={`-mx-5 mb-2 flex flex-wrap items-center justify-between gap-x-4 bg-butter px-5 ${TYPE.secondary} text-ink`}>
          <span className="py-2">{c.uncertain}</span>
          <span className="flex gap-3">
            <Quiet underline className="justify-center font-medium text-ink" onPress={() => updateItem(x.id, { sure: true })}>{c.yes}</Quiet>
            <Quiet underline className="justify-center text-ink" onPress={() => updateItem(x.id, { included: false })}>{c.no}</Quiet>
          </span>
        </div>
      ) : null}
    </>
  );
}

function AddByName({ startOpen }: { startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [draft, setDraft] = useState("");
  if (!open) return <Quiet className="text-ink" onPress={() => setOpen(true)}><Icon name="plus" className="size-5" />{c.add}</Quiet>;
  return (
    <form className="flex items-end gap-4 py-1" onSubmit={(e) => {
      e.preventDefault();
      const name = draft.trim();
      if (!name) return;
      update((st) => ({ extras: [...st.extras, name] }));
      setDraft("");
    }}>
      <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={c.addLabel} placeholder={c.addPlaceholder}
        className={`min-h-(--tap) w-full min-w-0 rounded-flat border-0 border-b-(length:--hairline) border-ink bg-transparent p-0 placeholder:text-ink-soft focus:outline-0 ${TYPE.body}`} />
      <button type="submit" className={`min-h-(--tap) shrink-0 rounded-flat border-0 bg-transparent p-0 font-medium underline decoration-1 underline-offset-4 ${TYPE.body}`}>{c.addSubmit}</button>
    </form>
  );
}

/** Stage 2. Confirms what the bottles are. Amounts and safety are checked later, on the routine. */
export function Products({ s, manual, back, next }: { s: State; manual: boolean; back: () => void; next: () => void }) {
  const [animate, setAnimate] = useState(() => !played && !manual);
  const [hint, setHint] = useState(false);
  useEffect(() => { played = true; }, []);
  const total = SUPPLEMENTS.filter((x) => s.items[x.id].included).length + s.extras.length;
  const photo = s.photo === "own" ? getOwnPhoto() ?? SAMPLE_PHOTO : SAMPLE_PHOTO;
  return (
    <Frame stage={2} onBack={back}
      footer={<>
        <p role="status" className={`text-center ${TYPE.secondary}`}>{hint && total === 0 ? c.empty : ""}</p>
        <Primary onPress={() => (total === 0 ? setHint(true) : next())}>{c.next(total)}</Primary>
      </>}>
      <h1 className={TYPE.h1}>{c.title}</h1>
      <p className={`mt-1 ${TYPE.secondary} lining-nums`}>{c.sub(total)}</p>
      <div className="relative mt-4" onPointerDown={() => setAnimate(false)}>
        {animate ? <img src={photo} alt="" className={`pointer-events-none absolute inset-x-0 top-0 z-10 aspect-[2/1] w-full object-cover ${css.photo}`} /> : null}
        <ul>
          {SUPPLEMENTS.map((x, i) => (
            <li key={x.id} className={`border-b-(length:--hairline) border-line-soft ${animate ? css.row : ""}`} style={animate ? { animationDelay: `${0.3 + i * 0.07}s` } : undefined}>
              <Product s={s} x={x} />
            </li>
          ))}
          {s.extras.map((name, i) => (
            <li key={`${name}-${i}`} className="grid grid-cols-[52px_1fr_auto] items-center gap-x-4 border-b-(length:--hairline) border-line-soft py-2">
              <span aria-hidden="true" className="h-[72px] w-[52px] border-(length:--hairline) border-dashed border-line-soft" />
              <div className="min-w-0">
                <p className={`truncate ${TYPE.question}`}>{name}</p>
                <StatusMark status="unverified">{c.waiting}</StatusMark>
              </div>
              <Quiet underline onPress={() => update((st) => ({ extras: st.extras.filter((_, j) => j !== i) }))}>{c.remove}<span className="sr-only">{name}</span></Quiet>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-1"><AddByName startOpen={manual} /></div>
    </Frame>
  );
}
