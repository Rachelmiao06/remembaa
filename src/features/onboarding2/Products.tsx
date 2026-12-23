"use client";
import { useEffect, useRef, useState } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { SUPPLEMENTS, type Supplement } from "@/lib/supplements";
import { updateItem, type State } from "@/lib/store";
import { typedRows } from "./AddedList";
import { AddPanel } from "./AddPanel";
import { COPY, TYPE } from "./content";
import { GroupPhoto } from "./Demo";
import { Manual } from "./Manual";
import { inList, isManual, pending } from "./model";
import { Frame, Icon, Primary, Quiet, Tick } from "./parts";
import css from "./onboarding2.module.css";

const c = COPY.products;
const NAME = `min-h-(--tap) w-full min-w-0 rounded-flat border-0 border-b-(length:--hairline) border-transparent bg-transparent p-0 text-ink focus:border-ink focus:outline-0! ${TYPE.question}`;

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
        <div className={`mb-2 flex flex-wrap items-center justify-between gap-x-4 rounded-card bg-butter/40 px-4 ${TYPE.secondary} text-ink!`}>
          <span className="py-2">{c.uncertain}</span>
          <span className="flex gap-3">
            <Quiet underline className="justify-center font-medium text-ink!" onPress={() => updateItem(x.id, { sure: true })}>{c.yes}</Quiet>
            <Quiet underline className="justify-center text-ink!" onPress={() => { updateItem(x.id, { included: false, verified: false }); onNo(); }}>{c.no}</Quiet>
          </span>
        </div>
      ) : null}
    </>
  );
}

/** Stage 2, by how the list came to be: the demo photo is checked, a list of one's own is built. */
export function Products({ s, back, next, failed }: { s: State; back: () => void; next: () => void; failed: () => void }) {
  return isManual(s) ? <Manual s={s} back={back} next={next} failed={failed} /> : <Check s={s} back={back} next={next} />;
}

/** What the demo photo holds. Confirms which bottles these are; amounts and safety come later, on the routine. */
function Check({ s, back, next }: { s: State; back: () => void; next: () => void }) {
  const [animate, setAnimate] = useState(() => !played);
  const [line, say] = useState("");
  const [adding, setAdding] = useState(false);
  useEffect(() => { played = true; }, []);
  /* The way to add opens at the top of the screen, not behind the footer. */
  const more = useRef<HTMLDivElement>(null);
  useEffect(() => { if (adding) { more.current?.focus({ preventScroll: true }); more.current?.scrollIntoView({ block: "start", behavior: "smooth" }); } }, [adding]);
  const open = pending(s);
  const total = inList(s).length + s.extras.length;
  /* The bottle with an open question comes first, so its question is never under the footer. */
  const samples = [...SUPPLEMENTS].sort((a, b) => Number(open.includes(b)) - Number(open.includes(a)));
  return (
    <Frame stage={2} onBack={back}
      footer={<>
        <p role="status" className={`text-center ${TYPE.secondary} text-ink! ${line ? "mb-2" : ""}`}>{line}</p>
        <Primary dim={total === 0} onPress={() => (total === 0 ? say(c.empty) : next())}>{total === 0 ? c.none : c.next(total, open.length)}</Primary>
      </>}>
      <h1 className={TYPE.h1}>{c.title}</h1>
      <p className={`mt-1 ${TYPE.secondary} lining-nums`}>{c.sub(total)}</p>
      <div className="relative mt-3" onPointerDown={() => setAnimate(false)}>
        {animate ? <GroupPhoto className={`pointer-events-none absolute inset-x-0 top-0 z-10 ${css.photo}`} /> : null}
        <ul>
          {samples.map((x, i) => (
            <li key={x.id} className={`border-b-(length:--hairline) border-line-soft ${animate ? css.row : ""}`} style={animate ? { animationDelay: `${0.3 + i * 0.07}s` } : undefined}>
              <Product s={s} x={x} onNo={() => say(c.removed(s.items[x.id].name))} />
            </li>
          ))}
          {typedRows(s, say)}
        </ul>
      </div>
      <div ref={more} tabIndex={-1} className="mt-3 scroll-mt-4 outline-none!">
        {adding ? <AddPanel s={s} say={say} /> : <Quiet className="text-ink!" onPress={() => setAdding(true)}><Icon name="plus" className="size-5" />{c.add}</Quiet>}
      </div>
    </Frame>
  );
}
