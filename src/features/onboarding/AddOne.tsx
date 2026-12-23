"use client";
import { useState } from "react";
import { COPY } from "./content";
import { FilePick, Frame, Headline, Primary } from "./parts";
import { PhotoFrame } from "./steps/Photo";
import { AddByName, Waiting } from "./steps/Confirm";
import type { State } from "@/lib/store";

/** `?add=1`: add one more supplement from Journal, then go back there. */
export function AddOne({ s, done }: { s: State; done: () => void }) {
  const c = COPY.add;
  // The picked photo lives in this component only. It is never stored and never uploaded.
  const [src, setSrc] = useState<string | null>(null);
  return (
    <Frame progress={null} onBack={done} footer={<Primary onPress={done}>{c.done}</Primary>}>
      <Headline sub={c.sub}>{c.title}</Headline>
      <PhotoFrame src={src} />
      <p className="mt-3"><FilePick onPick={(f) => setSrc(URL.createObjectURL(f))}>{src ? COPY.photo.again : COPY.photo.pick}</FilePick></p>
      <p className="text-ink-soft">{COPY.photo.local}</p>
      <p className="mt-2 mb-4">{c.honest}</p>
      <AddByName open />
      {s.extras.length > 0 ? (
        <>
          <p className="type-kicker mt-8 mb-2">{c.waitingTitle}</p>
          <ul className="border-b-(length:--hairline) border-ink"><Waiting s={s} /></ul>
        </>
      ) : null}
    </Frame>
  );
}
