"use client";
import { useEffect, useState } from "react";
import { PhotoFinder } from "@/features/recognize/PhotoFinder";
import { enterDemo, getOwnPhoto, setOwnPhoto, update, type State } from "@/lib/store";
import { AddedRow } from "./AddedList";
import { COPY, TYPE } from "./content";
import { openManual } from "./model";
import { Frame, Primary, Quiet, QuietFile } from "./parts";

const c = COPY.photo;

/** The photo that lives in memory only, read after the first frame. Gone after a reload. */
export function useOwnPhoto(): [string | null, (file: File) => void] {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { const t = setTimeout(() => setUrl(getOwnPhoto()), 0); return () => clearTimeout(t); }, []);
  return [url, (file) => { const u = URL.createObjectURL(file); setOwnPhoto(u); setUrl(u); }];
}

/**
 * The person's own photo. They touch each bottle, and what can be read of it is offered, one bottle at a time; nothing is added by itself.
 * Every way on stays open: another photo, by hand, or the demo.
 */
export function Photo({ s, back, next, demo }: { s: State; back: () => void; next: () => void; demo: () => void }) {
  const [photo, pick] = useOwnPhoto();
  const [line, say] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const manual = () => { update(openManual); next(); };
  const shown = added.filter((id) => s.items[id]?.included);
  const looking = photo !== null && shown.length === 0;
  return (
    <Frame stage={2} onBack={back}
      footer={<>
        <p role="status" className={`text-center ${TYPE.secondary} text-ink! ${line ? "mb-2" : ""}`}>{line}</p>
        {/* While the photo is being looked at, its own button is the one thing to do. */}
        {looking ? null : <Primary onPress={manual}>{shown.length > 0 ? c.on(shown.length) : c.manual}</Primary>}
        <div className={`grid grid-cols-[1fr_1px_1fr] items-center ${looking ? "" : "mt-2"}`}>
          <QuietFile onPick={pick} className="justify-center text-ink!">{c.again}</QuietFile>
          <span aria-hidden="true" className="h-4 bg-line-soft" />
          {looking
            ? <Quiet className="justify-center text-ink!" onPress={manual}>{c.manual}</Quiet>
            : <Quiet className="justify-center text-ink!" onPress={() => { enterDemo(); demo(); }}>{c.sample}</Quiet>}
        </div>
      </>}>
      <h1 className={TYPE.h1}>{photo ? c.title : c.goneTitle}</h1>
      <p className={`mt-1 mb-3 ${TYPE.secondary}`}>{photo ? c.sub : c.goneSub}</p>
      {photo ? <PhotoFinder key={photo} src={photo} s={s} say={say} onAdded={(id) => setAdded((ids) => [...ids.filter((x) => x !== id), id])} onSelf={manual} /> : <p className={TYPE.secondary}>{c.tip}</p>}
      {shown.length > 0 ? (
        <section className="mt-8">
          <h2 className={`border-b-(length:--rule) border-ink pb-2 ${TYPE.question} lining-nums`}>{COPY.manual.added(shown.length)}</h2>
          <ul>{shown.map((id) => <AddedRow key={id} s={s} id={id} say={say} />)}</ul>
        </section>
      ) : null}
    </Frame>
  );
}
