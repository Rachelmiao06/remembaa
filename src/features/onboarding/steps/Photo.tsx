"use client";
/* eslint-disable @next/next/no-img-element -- a local or user-picked photo, shown as it is, never uploaded */
import { useState } from "react";
import { Sheep, TextAction } from "@/components/ui";
import { ALREADY_LISTED, addCustom, getOwnPhoto, setOwnPhoto, update, type State } from "@/lib/store";
import { COPY, SAMPLE_PHOTO } from "../content";
import { FIELD, FilePick, Frame, Headline, Primary } from "../parts";

/** The camera frame, with the sheep looking over its top edge. */
export function PhotoFrame({ src }: { src: string | null }) {
  return (
    <div className="relative mt-[70px]">
      <Sheep pose="peek" className="absolute top-[-60px] right-6" />
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-(length:--rule) border-ink bg-butter">
        {src ? <img src={src} alt="保健品瓶子的合照" className="size-full object-cover" /> : <p className="font-display text-lede font-black">{COPY.photo.frame}</p>}
      </div>
    </div>
  );
}

/** Step 2. A photo (kept in memory), the sample photo, or a name. */
export function Photo({ s, progress, back, next }: { s: State; progress: number; back: () => void; next: () => void }) {
  const c = COPY.photo;
  const [naming, setNaming] = useState(false);
  const [draft, setDraft] = useState("");
  const [twice, setTwice] = useState(false);
  const src = s.photo === "own" ? getOwnPhoto() : s.photo === "sample" ? SAMPLE_PHOTO : null;
  const pick = (file: File) => { setOwnPhoto(URL.createObjectURL(file)); update({ photo: "own" }); };
  const addName = () => {
    if (addCustom(draft).status === "exists") { setTwice(true); return; }
    next();
  };
  return (
    <Frame progress={progress} onBack={back}
      footer={src ? <Primary onPress={next}>{c.next}</Primary> : <FilePick primary onPick={pick}>{c.pick}</FilePick>}>
      <Headline sub={c.sub}>{c.title}</Headline>
      <PhotoFrame src={src} />
      <p className="mt-4 text-ink-soft">{c.local}</p>
      <p className="mt-2">{c.honest}</p>
      <div className="mt-4 flex flex-wrap gap-x-6">
        {src ? <FilePick onPick={pick}>{c.again}</FilePick> : <TextAction onPress={() => update({ photo: "sample" })}>{c.sample}</TextAction>}
        {naming ? null : <TextAction onPress={() => setNaming(true)}>{c.byName}</TextAction>}
      </div>
      {naming ? (
        <form className="mt-4 flex items-end gap-4" onSubmit={(e) => { e.preventDefault(); addName(); }}>
          <input autoFocus value={draft} onChange={(e) => { setDraft(e.target.value); setTwice(false); }} aria-label={COPY.add.name} placeholder={COPY.confirm.addPlaceholder} className={FIELD} />
          <button type="submit" className="min-h-(--tap) shrink-0 rounded-flat border-0 bg-transparent underline decoration-1 underline-offset-[5px]">{COPY.add.submit}</button>
        </form>
      ) : null}
      <p role="status" className="text-ink-soft">{twice ? ALREADY_LISTED : ""}</p>
    </Frame>
  );
}
