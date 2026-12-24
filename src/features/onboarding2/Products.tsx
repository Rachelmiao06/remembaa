"use client";
import { useEffect, useRef, useState } from "react";
import { inIosApp } from "@/native/bridge";
import { customIds } from "@/lib/day";
import { addAt, forgetLook, lookAt, stopLooking, useLook } from "@/features/recognize/look";
import { here, update, type State } from "@/lib/store";
import { AddedRow, typedRows } from "./AddedList";
import { AddPanel } from "./AddPanel";
import { COPY, TYPE } from "./content";
import { inList, removeExtra } from "./model";
import { Frame, Primary, Quiet, QuietFile } from "./parts";
import { Shot } from "./Seen";

const c = COPY.photo;
const m = COPY.manual;

/** Bottles still without a name leave with the photo they were on: the next one may show them better. */
const dropUnnamed = () => update((s) => customIds(s).filter((id) => s.items[id].seen?.unnamed).reduce<State>((st, id) => ({ ...st, ...removeExtra(st, st.items[id].name) }), s));

/**
 * Step 1. The photo is looked at by itself, and every bottle found is a row at once: the person's own picture, a Chinese name, the maker.
 * Nothing about it is confirmed. A bottle that was missed is touched on the photo, or added by hand; without a photo the same list is built by hand.
 */
export function Products({ s, back, next }: { s: State; back: () => void; next: () => void }) {
  const look = useLook();
  const [line, say] = useState("");
  const own = inList(s);
  const total = own.length + s.extras.length;
  const [byHand, setByHand] = useState(look === null && total === 0);
  const busy = look !== null && (look.is === "fetching" || look.is === "reading");
  const marked = look?.marks.filter((k) => s.items[k.id]?.included).length ?? 0;
  const panel = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  /* Opened with the photo and the list above it: brought into view, without the keyboard. */
  const moved = useRef(false);
  useEffect(() => { if (moved.current && byHand) panel.current?.scrollIntoView({ block: "start", behavior: "smooth" }); moved.current = false; }, [byHand]);
  const manual = () => { if (busy) stopLooking(); moved.current = true; setByHand(true); };
  const photo = (file: File) => { say(""); setByHand(false); dropUnnamed(); void lookAt(URL.createObjectURL(file)); window.scrollTo(0, 0); };
  const tap = async (x: number, y: number) => {
    const id = await addAt(x, y);
    if (!id) return;
    say(here().items[id].seen?.unnamed ? c.tapped : m.saidAdded(here().items[id].name));
    requestAnimationFrame(() => document.getElementById(`row-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };
  const title = !look ? (byHand && total === 0 ? m.title : COPY.list.title) : busy ? c.looking : marked > 0 ? c.found(marked) : look.is === "failed" || look.is === "unopened" ? c.unread : look.is === "stopped" ? COPY.list.title : c.none;
  const sub = !look ? (byHand ? m.sub : null) : busy ? c.sub : look.is === "unopened" ? c.unopened : look.is === "failed" ? c.failed : marked > 0 ? c.check : c.tap;
  return (
    <Frame stage={1} onBack={() => { forgetLook(); back(); }}
      footer={<>
        <p role="status" className={`text-center ${TYPE.secondary} text-ink! ${line || look?.lost ? "mb-2" : ""}`}>{line || (look?.lost ? c.lost : "")}</p>
        {busy ? <Primary dim onPress={() => {}}>{c.wait}</Primary>
          : total > 0 ? <Primary onPress={next}>{m.next(total)}</Primary>
          : byHand ? <Primary dim onPress={() => { say(m.empty); field.current?.focus(); }}>{m.none}</Primary>
          : <Primary onPress={manual}>{c.manual}</Primary>}
        {busy ? <div className="mt-2 flex justify-center"><Quiet onPress={manual}>{c.stop}</Quiet></div> : (look || !byHand) ? (
          <div className={`mt-2 flex items-center justify-center gap-x-10`}>
            <QuietFile onPick={photo} className="text-ink!">{look ? c.again : COPY.add.primary}</QuietFile>
            {total > 0 && !byHand ? <Quiet className="text-ink!" onPress={manual}>{c.manual}</Quiet> : null}
          </div>
        ) : null}
      </>}>
      <h1 className={TYPE.h1}>{title}</h1>
      {sub ? <p className={`mt-1 mb-3 ${TYPE.secondary}`}>{sub}{look?.is === "failed" ? <Quiet underline className="ml-2 text-ink!" onPress={() => void lookAt(look.url, true)}>{c.retry}</Quiet> : null}</p> : null}
      {look && look.is !== "unopened" ? <Shot s={s} look={look} onTap={busy ? null : (x, y) => void tap(x, y)} /> : null}
      {busy ? (
        <div className="mt-4">
          <p role="status" className={`${TYPE.body} lining-nums`}>{look.is === "fetching" && inIosApp() ? c.opening : (look.is === "fetching" ? c.fetching : c.reading)(Math.floor(look.done * 100))}</p>
          <div aria-hidden="true" className="mt-2 h-(--bar) bg-line-soft"><div className="h-full bg-ink" style={{ width: `${look.done * 100}%` }} /></div>
        </div>
      ) : null}
      {byHand && !look ? <AddPanel s={s} say={say} input={field} onPhoto={photo} /> : null}
      {total > 0 ? (
        <ul className={look || byHand ? "mt-4 border-t-(length:--rule) border-ink" : "mt-3"}>
          {own.map((x) => <AddedRow key={x.id} s={s} id={x.id} say={say} />)}
          {typedRows(s, say)}
        </ul>
      ) : null}
      {byHand && look ? <div ref={panel} className="mt-6 scroll-mt-4"><AddPanel s={s} say={say} input={field} /></div> : null}
    </Frame>
  );
}
