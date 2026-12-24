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
import { Frame, Head, Primary, Quiet, QuietFile } from "./parts";
import { Shot } from "./Seen";
import { LookingSheep } from "./Sheeps";

const c = COPY.photo;
const m = COPY.manual;

/** Bottles still without a name leave with the photo they were on: the next one may show them better. */
const dropUnnamed = () => update((s) => customIds(s).filter((id) => s.items[id].seen?.unnamed).reduce<State>((st, id) => ({ ...st, ...removeExtra(st, st.items[id].name) }), s));

/**
 * Step 1. The photo is looked at by itself, and every bottle found is a row at once: the person's own picture, a Chinese name, the maker.
 * Nothing about it is confirmed. The photo then steps back; it is opened again to touch a bottle that was missed, or that one is added by hand; without a photo the same list is built by hand.
 */
export function Products({ s, back, next }: { s: State; back: () => void; next: () => void }) {
  const look = useLook();
  const [line, say] = useState("");
  const own = inList(s);
  const total = own.length + s.extras.length;
  const [byHand, setByHand] = useState(look === null && total === 0);
  const [missed, setMissed] = useState(false);
  const busy = look !== null && (look.is === "fetching" || look.is === "reading");
  const marked = look?.marks.filter((k) => s.items[k.id]?.included).length ?? 0;
  const pictured = look?.marks.some((k) => s.items[k.id]?.included && s.items[k.id].photoId) ?? false;
  const panel = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  /* Opened with the photo and the list above it: brought into view, without the keyboard. */
  const moved = useRef(false);
  useEffect(() => { if (moved.current && byHand) panel.current?.scrollIntoView({ block: "start", behavior: "smooth" }); moved.current = false; }, [byHand]);
  const manual = () => { if (busy) stopLooking(); moved.current = true; setByHand(true); };
  const photo = (file: File) => { say(""); setByHand(false); setMissed(false); dropUnnamed(); void lookAt(URL.createObjectURL(file)); window.scrollTo(0, 0); };
  const tap = async (x: number, y: number) => {
    const id = await addAt(x, y);
    if (!id) return;
    say(here().items[id].seen?.unnamed ? c.tapped : m.saidAdded(here().items[id].name));
    requestAnimationFrame(() => document.getElementById(`row-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };
  const waiting = customIds(s).filter((id) => s.items[id].seen?.unnamed);
  const fromPhoto = customIds(s).some((id) => s.items[id].seen);
  /* Pressed with names still missing: says so and goes to the first empty one. */
  const go = () => {
    const left = customIds(here()).filter((id) => here().items[id].seen?.unnamed);
    if (left.length === 0) { next(); return; }
    say(c.left(left.length));
    document.querySelector<HTMLInputElement>(`#row-${left[0]} input`)?.focus();
  };
  const nothing = look !== null && !busy && marked === 0;
  const title = busy ? c.looking : nothing && look.is !== "stopped" ? (look.is === "failed" || look.is === "unopened" ? c.unread : c.none) : fromPhoto ? c.title : total > 0 || !byHand ? COPY.list.title : m.title;
  const sub = busy ? c.sub : nothing && look.is === "unopened" ? c.unopened : nothing && look.is === "failed" ? c.failed : nothing ? c.tap
    : fromPhoto ? (waiting.length > 0 ? c.some(total - waiting.length, waiting.length) : c.all(total)) : byHand ? m.sub : null;
  const retry = nothing && look.is === "failed" ? <Quiet underline className="ml-2 text-ink!" onPress={() => void lookAt(look.url, true)}>{c.retry}</Quiet> : null;
  const shot = look && look.is !== "unopened" ? <Shot s={s} look={look} onTap={busy ? null : (x, y) => void tap(x, y)} /> : null;
  const large = busy || nothing;
  return (
    <Frame stage={1} onBack={() => { forgetLook(); back(); }}
      footer={<>
        <p role="status" className={`text-center ${TYPE.secondary} text-ink! ${line || look?.lost ? "mb-2" : ""}`}>{line || (look?.lost ? c.lost : "")}</p>
        {busy ? <Primary dim onPress={() => {}}>{c.wait}</Primary>
          : total > 0 ? <Primary dim={waiting.length > 0} onPress={go}>{m.next}</Primary>
          : byHand ? <Primary dim onPress={() => { say(m.empty); field.current?.focus(); }}>{m.none}</Primary>
          : <Primary onPress={manual}>{c.manual}</Primary>}
        {/* One quiet way beside the button. The line is always as tall, so nothing moves under a finger. */}
        {busy || look || !byHand || waiting.length > 0 ? (
          <div className="mt-1 flex justify-center">
            {busy ? <Quiet onPress={manual}>{c.stop}</Quiet>
              : waiting.length > 0 ? <Quiet onPress={next}>{c.skip}</Quiet>
              : <QuietFile onPick={photo}>{look ? (pictured ? c.better : c.again) : COPY.add.primary}</QuietFile>}
          </div>
        ) : null}
      </>}>
      <Head title={title} sub={sub ? <>{sub}{retry}</> : null} sheep={<LookingSheep className="h-[5.75rem] w-[7.1875rem]" />} />
      {large ? shot : null}
      {busy ? (
        <div className="mt-4">
          <p role="status" className={`${TYPE.body} lining-nums`}>{look.is === "fetching" && inIosApp() ? c.opening : (look.is === "fetching" ? c.fetching : c.reading)(Math.floor(look.done * 100))}</p>
          <div aria-hidden="true" className="mt-2 h-(--bar) bg-line-soft"><div className="h-full bg-ink" style={{ width: `${look.done * 100}%` }} /></div>
        </div>
      ) : null}
      {byHand && !look ? <AddPanel s={s} say={say} input={field} onPhoto={photo} /> : null}
      {total > 0 ? (
        <ul className={large || byHand ? "mt-4" : ""}>
          {own.map((x) => <AddedRow key={x.id} s={s} id={x.id} say={say} />)}
          {typedRows(s, say)}
        </ul>
      ) : null}
      {/* The photo steps back once it is read. It comes out again for the bottle that was missed. */}
      {!busy && total > 0 && !(byHand && !look) ? (
        <div className="mt-2">
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            {!large && shot ? <Quiet underline onPress={() => setMissed(!missed)}>{missed ? c.fold : c.missed}</Quiet> : <span />}
            {byHand ? null : <Quiet underline onPress={manual}>{c.manual}</Quiet>}
          </div>
          {!large && missed ? <div className="mt-2"><p className={`mb-2 ${TYPE.secondary}`}>{c.missedTap}</p>{shot}</div> : null}
        </div>
      ) : null}
      {byHand && look ? <div ref={panel} className="mt-6 scroll-mt-4"><AddPanel s={s} say={say} input={field} /></div> : null}
    </Frame>
  );
}
