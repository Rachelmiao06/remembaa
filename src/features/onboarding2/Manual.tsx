"use client";
/* eslint-disable @next/next/no-img-element -- the person's own photo, shown on this device, never uploaded */
import { useRef, useState } from "react";
import { setOwnPhoto, update, type State } from "@/lib/store";
import { AddedRow, typedRows } from "./AddedList";
import { AddPanel } from "./AddPanel";
import { COPY, TYPE } from "./content";
import { inList, openManual } from "./model";
import { Frame, Primary } from "./parts";
import { useOwnPhoto } from "./Photo";
import { NotingSheep } from "./Sheeps";

const c = COPY.manual;

/** Stage 2 without a photo: the person's own list, from whatever they know. Every addition is in the store at once. */
export function Manual({ s, back, next, failed }: { s: State; back: () => void; next: () => void; failed: () => void }) {
  const [line, say] = useState("");
  const [photo] = useOwnPhoto();
  const field = useRef<HTMLInputElement>(null);
  const own = inList(s);
  const total = own.length + s.extras.length;
  return (
    <Frame stage={2} onBack={back}
      footer={<>
        <p role="status" className={`text-center ${TYPE.secondary} text-ink! ${line ? "mb-2" : ""}`}>{line}</p>
        <Primary dim={total === 0} onPress={() => { if (total > 0) next(); else { say(c.empty); field.current?.focus(); } }}>{total === 0 ? c.none : c.next(total)}</Primary>
      </>}>
      <h1 className={TYPE.h1}>{c.title}</h1>
      <p className={`mt-1 mb-4 ${TYPE.secondary}`}>{c.sub}</p>
      {photo ? (
        <div className="mb-4 flex items-center gap-3">
          <img src={photo} alt={c.photoAlt} className="h-[72px] w-[96px] shrink-0 bg-paper object-contain" />
          <p className={TYPE.secondary}>{c.photoTip}</p>
        </div>
      ) : null}
      <AddPanel s={s} say={say} input={field} onPhoto={(file) => { setOwnPhoto(URL.createObjectURL(file)); update(openManual); failed(); }} />
      {total > 0 ? (
        <section className="mt-8">
          <div className="flex items-end justify-between border-b-(length:--rule) border-ink">
            <h2 className={`pb-2 ${TYPE.question} lining-nums`}>{c.added(total)}</h2>
            <NotingSheep className="mr-3 -mb-[5px] h-[52px] w-[92px]" />
          </div>
          <ul>
            {own.map((x) => <AddedRow key={x.id} s={s} id={x.id} say={say} />)}
            {typedRows(s, say)}
          </ul>
        </section>
      ) : null}
    </Frame>
  );
}
